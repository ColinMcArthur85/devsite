/**
 * Contact form endpoint
 *
 * GET  /api/contact  -> { token }  signed time-trap token, fetched on page load
 * POST /api/contact  { name, email, message, website (honeypot), token }
 * Sends the message to Colin by email through the Resend API.
 *
 * Spam handling:
 *   Dropped silently (fake 200): filled honeypot, sender on my own domain,
 *     or form sent under 3s after the token was issued.
 *   Rejected (403): missing or foreign Origin header.
 *   Delivered with "[Likely spam]" subject: messages scoring high in scoreSpam.
 *
 * Env vars (Cloudflare Pages > Settings > Variables, or .dev.vars locally):
 *   RESEND_API_KEY  required
 *   CONTACT_TO      optional, defaults to hello@colinmcarthur.com
 *   CONTACT_FROM    optional, defaults to form@colinmcarthur.com
 *                   (colinmcarthur.com is verified in Resend)
 *   CONTACT_FORM_SECRET optional, signs form tokens; falls back to RESEND_API_KEY
 */

const helpers = require("./contact-helpers");

const MAX_BODY_BYTES = 20000;

export async function onRequest(context) {
  const { request, env } = context;

  const secret = env.CONTACT_FORM_SECRET || env.RESEND_API_KEY;

  if (request.method === "GET") {
    return jsonResponse({ token: secret ? await helpers.createFormToken(secret) : null }, 200);
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "GET, POST" });
  }

  if (!helpers.isSameOrigin(request.headers.get("Origin"), request.url)) {
    return jsonResponse({ error: "Forbidden" }, 403);
  }

  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Message is too large" }, 413);
  }

  let body;
  try {
    const contentType = request.headers.get("Content-Type") || "";
    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      body = Object.fromEntries((await request.formData()).entries());
    }
  } catch {
    return jsonResponse({ error: "Invalid request" }, 400);
  }

  const result = helpers.validateSubmission(body);
  if (result.spam) {
    // Pretend success so bots get no signal.
    return jsonResponse({ ok: true }, 200);
  }
  if (!result.valid) {
    return jsonResponse({ error: result.error }, 400);
  }

  if (!env.RESEND_API_KEY) {
    return jsonResponse({ error: "Contact form is not configured yet. Please email me directly." }, 503);
  }

  const tokenStatus = await helpers.checkFormToken(body.token, secret);
  if (tokenStatus === "too_fast") {
    return jsonResponse({ ok: true }, 200);
  }
  const spam = helpers.scoreSpam(result.data, tokenStatus);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(helpers.buildEmail(result.data, env, spam)),
    });

    if (!response.ok) {
      return jsonResponse({ error: "Unable to send right now. Please email me directly." }, 502);
    }
    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ error: "Unable to send right now. Please email me directly." }, 502);
  }
}

function jsonResponse(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
