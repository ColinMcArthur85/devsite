// jsdom lacks Web Crypto; the Workers runtime has it natively.
const { webcrypto } = require("node:crypto");
const { TextEncoder } = require("node:util");
if (!globalThis.crypto || !globalThis.crypto.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
}
if (!globalThis.TextEncoder) globalThis.TextEncoder = TextEncoder;

const { validateSubmission, isSameOrigin, buildEmail, scoreSpam, createFormToken, checkFormToken, LIMITS, MIN_FILL_MS, MAX_TOKEN_AGE_MS } = require("./contact-helpers");

describe("validateSubmission", () => {
  const ok = { name: "Ada", email: "ada@example.com", message: "Hello" };

  test("accepts a valid submission and trims fields", () => {
    const r = validateSubmission({ name: "  Ada ", email: " ada@example.com ", message: " Hi " });
    expect(r).toEqual({ valid: true, data: { name: "Ada", email: "ada@example.com", message: "Hi" } });
  });

  test("rejects missing fields", () => {
    expect(validateSubmission({ ...ok, message: "" }).valid).toBe(false);
    expect(validateSubmission(null).valid).toBe(false);
  });

  test("rejects invalid email and header injection", () => {
    expect(validateSubmission({ ...ok, email: "nope" }).valid).toBe(false);
    expect(validateSubmission({ ...ok, email: "a@b.com\r\nBcc: x@y.com" }).valid).toBe(false);
  });

  test("collapses newlines in name so it is safe in the subject", () => {
    const r = validateSubmission({ ...ok, name: "Ada\r\nBcc: x@y.com" });
    expect(r.data.name).not.toMatch(/[\r\n]/);
  });

  test("enforces length limits", () => {
    expect(validateSubmission({ ...ok, message: "x".repeat(LIMITS.message + 1) }).valid).toBe(false);
    expect(validateSubmission({ ...ok, name: "x".repeat(LIMITS.name + 1) }).valid).toBe(false);
  });

  test("flags a filled honeypot as spam", () => {
    const r = validateSubmission({ ...ok, website: "http://spam" });
    expect(r.valid).toBe(false);
    expect(r.spam).toBe(true);
  });

  test("flags senders on my own domain as spam", () => {
    expect(validateSubmission({ ...ok, email: "will@colinmcarthur.com" }).spam).toBe(true);
    expect(validateSubmission({ ...ok, email: "x@mail.ColinMcArthur.com" }).spam).toBe(true);
    expect(validateSubmission({ ...ok, email: "a@notcolinmcarthur.com" }).valid).toBe(true);
  });
});

describe("isSameOrigin", () => {
  test("allows a matching origin", () => {
    expect(isSameOrigin("https://colinmcarthur.com", "https://colinmcarthur.com/api/contact")).toBe(true);
  });

  test("rejects a missing origin", () => {
    expect(isSameOrigin(null, "https://colinmcarthur.com/api/contact")).toBe(false);
    expect(isSameOrigin("", "https://colinmcarthur.com/api/contact")).toBe(false);
  });

  test("rejects other origins and garbage", () => {
    expect(isSameOrigin("https://evil.example", "https://colinmcarthur.com/api/contact")).toBe(false);
    expect(isSameOrigin("not a url", "https://colinmcarthur.com/api/contact")).toBe(false);
  });
});

describe("buildEmail", () => {
  test("uses defaults and sets reply_to to the visitor", () => {
    const e = buildEmail({ name: "Ada", email: "ada@example.com", message: "Hi" });
    expect(e.to).toEqual(["hello@colinmcarthur.com"]);
    expect(e.from).toContain("@colinmcarthur.com");
    expect(e.reply_to).toBe("ada@example.com");
    expect(e.text).toContain("Hi");
    expect(e).not.toHaveProperty("html");
  });

  test("respects env overrides", () => {
    const e = buildEmail({ name: "A", email: "a@b.co", message: "m" }, { CONTACT_TO: "me@colinmcarthur.com", CONTACT_FROM: "x <x@colinmcarthur.com>" });
    expect(e.to).toEqual(["me@colinmcarthur.com"]);
    expect(e.from).toBe("x <x@colinmcarthur.com>");
  });
});

describe("form token", () => {
  const secret = "test-secret";
  const t0 = 1_760_000_000_000;

  test("accepts a token older than the minimum fill time", async () => {
    const token = await createFormToken(secret, t0);
    expect(await checkFormToken(token, secret, t0 + MIN_FILL_MS + 1)).toBe("ok");
  });

  test("reports too fast, expired, missing and forged tokens", async () => {
    const token = await createFormToken(secret, t0);
    expect(await checkFormToken(token, secret, t0 + 500)).toBe("too_fast");
    expect(await checkFormToken(token, secret, t0 + MAX_TOKEN_AGE_MS + 1)).toBe("expired");
    expect(await checkFormToken(undefined, secret, t0)).toBe("missing");
    expect(await checkFormToken("garbage", secret, t0)).toBe("invalid");
    expect(await checkFormToken(token, "other-secret", t0 + 5000)).toBe("invalid");
    const [, sig] = token.split(".");
    expect(await checkFormToken(`${t0 - 60000}.${sig}`, secret, t0 + 5000)).toBe("invalid");
  });
});

describe("scoreSpam", () => {
  test("flags the video-pitch spam", () => {
    const message =
      "I just visited colinmcarthur.com and wondered if you've ever considered an impactful video to advertise your business? Our videos are just $195 USD / £145 for a 30-second video.";
    const r = scoreSpam({ message });
    expect(r.likelySpam).toBe(true);
  });

  test("flags the product-promo spam", () => {
    const message = "Grab it today at a fantastic 60% OFF: https://medicopostura.com Plus, enjoy FREE shipping for today only!";
    expect(scoreSpam({ message }).likelySpam).toBe(true);
  });

  test("does not flag ordinary messages, even with one link or a salary", () => {
    expect(scoreSpam({ message: "Hi Colin, loved your portfolio. Are you open to a frontend role? Details: https://jobs.example.com/123" }).likelySpam).toBe(false);
    expect(scoreSpam({ message: "We have a contract role at $90/hour, interested?" }).likelySpam).toBe(false);
  });

  test("a missing token alone is enough to flag", () => {
    expect(scoreSpam({ message: "Hello" }, "missing").likelySpam).toBe(true);
    expect(scoreSpam({ message: "Hello" }, "ok").likelySpam).toBe(false);
  });
});

describe("buildEmail spam label", () => {
  const data = { name: "Ada", email: "ada@example.com", message: "Hi" };

  test("prefixes subject and lists reasons when flagged", () => {
    const e = buildEmail(data, {}, { likelySpam: true, score: 3, reasons: ["links (3)"] });
    expect(e.subject).toBe("[Likely spam] Website message from Ada");
    expect(e.text).toContain("links (3)");
  });

  test("leaves clean mail unlabelled", () => {
    const e = buildEmail(data, {}, { likelySpam: false, score: 0, reasons: [] });
    expect(e.subject).toBe("Website message from Ada");
  });
});
