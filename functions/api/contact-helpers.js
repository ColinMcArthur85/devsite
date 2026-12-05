/**
 * Contact form helpers
 *
 * Pure functions so validation and email building can be tested
 * outside the Cloudflare runtime.
 */

const LIMITS = { name: 100, email: 254, message: 5000 };

// Nobody legitimately writes to me from my own domain; spammers fake it.
const OWN_DOMAINS = ["colinmcarthur.com"];

// Time trap: a form token must be at least this old when the form is sent.
const MIN_FILL_MS = 3000;
const MAX_TOKEN_AGE_MS = 24 * 60 * 60 * 1000;

// A message scoring this much or more is delivered with a "[Likely spam]" subject.
const SPAM_THRESHOLD = 2;

const SPAM_PHRASES = [
  /\bi (just )?(visited|came across|found) your (web)?site\b/i,
  /\b(advertise|grow|promote) your (business|brand|website)\b/i,
  /\b(seo|search engine optimi[sz]ation|backlinks?|first page of google|rank(ing)? higher)\b/i,
  /\b(explainer|promo(tional)?|marketing) videos?\b/i,
  /\b(free shipping|limited time|today only|don'?t miss|act now|grab (it|yours))\b/i,
  /\b(lead generation|more leads|more traffic|boost your sales)\b/i,
  /\b(unsubscribe|opt[- ]out|reply (with )?["']?(stop|no|remove))\b/i,
  /\b(crypto(currency)?|bitcoin|forex|casino|viagra|cbd)\b/i,
];
const PRICE_RE = /([$£€]\s?\d)|(\b\d+\s?(usd|gbp|eur)\b)|(\b\d{1,2}\s?% off\b)/i;
const LINK_RE = /\b(https?:\/\/|www\.)\S+/gi;
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

function clean(value) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/**
 * Validates a contact submission.
 * Returns { valid, data } or { valid: false, error }.
 * A filled honeypot ("website") is reported as spam so the caller can
 * pretend success without sending anything.
 */
function validateSubmission(body) {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid request" };
  }

  if (clean(body.website) !== "") {
    return { valid: false, spam: true, error: "Invalid request" };
  }

  const name = clean(body.name).replace(/[\r\n]+/g, " ");
  const email = clean(body.email);
  const message = clean(body.message);

  if (!name || !email || !message) {
    return { valid: false, error: "Name, email and message are required" };
  }
  if (name.length > LIMITS.name) {
    return { valid: false, error: `Name is too long (max ${LIMITS.name} characters)` };
  }
  if (email.length > LIMITS.email || !EMAIL_RE.test(email) || /[\r\n]/.test(email)) {
    return { valid: false, error: "Please enter a valid email address" };
  }
  if (isOwnDomain(email)) {
    return { valid: false, spam: true, error: "Invalid request" };
  }
  if (message.length > LIMITS.message) {
    return { valid: false, error: `Message is too long (max ${LIMITS.message} characters)` };
  }

  return { valid: true, data: { name, email, message } };
}

function isOwnDomain(email) {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return OWN_DOMAINS.some((own) => domain === own || domain.endsWith(`.${own}`));
}

/**
 * True only when the request carries an Origin header matching the
 * function's own origin. Browsers always send Origin on a fetch POST,
 * so a missing header means a script posting directly.
 */
function isSameOrigin(originHeader, requestUrl) {
  if (!originHeader) return false;
  try {
    return new URL(originHeader).origin === new URL(requestUrl).origin;
  } catch {
    return false;
  }
}

/**
 * Scores a valid submission for spam signals. Never blocks: the caller
 * uses the score only to label the email, so a false positive still arrives.
 * `tokenStatus` comes from checkFormToken.
 */
function scoreSpam({ message }, tokenStatus = "ok") {
  const reasons = [];

  const phraseHits = SPAM_PHRASES.filter((re) => re.test(message)).length;
  if (phraseHits) reasons.push(`sales phrases (${phraseHits})`);

  if (PRICE_RE.test(message)) reasons.push("prices or discounts");

  const links = (message.match(LINK_RE) || []).length;
  if (links) reasons.push(`links (${links})`);

  if (tokenStatus === "missing") reasons.push("no form token");
  if (tokenStatus === "invalid") reasons.push("invalid form token");
  if (tokenStatus === "expired") reasons.push("expired form token");

  const score =
    phraseHits +
    (PRICE_RE.test(message) ? 1 : 0) +
    (links >= 3 ? 2 : links) +
    (tokenStatus === "missing" || tokenStatus === "invalid" ? 2 : 0) +
    (tokenStatus === "expired" ? 1 : 0);

  return { score, likelySpam: score >= SPAM_THRESHOLD, reasons };
}

/* ---------- Signed time-trap token ---------- */

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sign(value, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(`contact-form-token:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}

/** Returns "<issued-at ms>.<hmac>" */
async function createFormToken(secret, now = Date.now()) {
  const issued = String(now);
  return `${issued}.${await sign(issued, secret)}`;
}

/**
 * Checks a form token.
 * Returns "ok", "missing", "invalid" (forged or malformed),
 * "too_fast" (sent within MIN_FILL_MS) or "expired".
 */
async function checkFormToken(token, secret, now = Date.now()) {
  if (!token || typeof token !== "string") return "missing";
  const match = /^(\d{13})\.([0-9a-f]{64})$/.exec(token);
  if (!match) return "invalid";

  const [, issued, sig] = match;
  const expected = await sign(issued, secret);
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  if (diff !== 0) return "invalid";

  const age = now - Number(issued);
  if (age < MIN_FILL_MS) return "too_fast";
  if (age > MAX_TOKEN_AGE_MS) return "expired";
  return "ok";
}

/**
 * Builds the Resend API payload. Plain text only, so nothing the visitor
 * types is ever rendered as HTML. A spam verdict from scoreSpam labels
 * the subject and lists the reasons at the bottom.
 */
function buildEmail({ name, email, message }, env = {}, spam = null) {
  const flagged = spam && spam.likelySpam;
  const footer = flagged ? `\n---\nFlagged as likely spam (score ${spam.score}): ${spam.reasons.join(", ")}\n` : "";
  return {
    from: env.CONTACT_FROM || "Website contact form <form@colinmcarthur.com>",
    to: [env.CONTACT_TO || "hello@colinmcarthur.com"],
    reply_to: email,
    subject: `${flagged ? "[Likely spam] " : ""}Website message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}\n${footer}`,
  };
}

module.exports = {
  validateSubmission,
  isSameOrigin,
  scoreSpam,
  createFormToken,
  checkFormToken,
  buildEmail,
  LIMITS,
  MIN_FILL_MS,
  MAX_TOKEN_AGE_MS,
};
