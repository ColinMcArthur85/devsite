/**
 * Chat endpoint
 *
 * POST /api/ask { question }
 *   200 { answer: [{ text, source }] }  every part checked against src/data/facts.json
 *   200 { answer: null }                not in the notes, so no answer
 *   429 { limit: "visitor" | "site" }   this visitor, or the free allowance, is used up for today
 *   503 { off: true }                   the AI binding is not turned on
 *
 * Needs a Workers AI binding named AI (Cloudflare Pages > Settings > Bindings).
 * The site works without it: the written answers cover the common questions.
 */

const helpers = require("./ask-helpers");
const { isSameOrigin } = require("./contact-helpers");
const facts = require("../../src/data/facts.json");

const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_BODY_BYTES = 2000;
const MAX_TOKENS = 400;
const QUESTIONS_PER_DAY = 20;
const DAY_SECONDS = 86400;

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { Allow: "POST" });
  if (!isSameOrigin(request.headers.get("Origin"), request.url)) return json({ error: "Forbidden" }, 403);
  if (!env.AI) return json({ off: true }, 503);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "Question is too long" }, 413);
  let question;
  try {
    question = helpers.cleanQuestion(JSON.parse(raw)?.question);
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  if (!question) return json({ error: "Ask a question first" }, 400);
  if (question.length > helpers.MAX_QUESTION) return json({ error: "Question is too long" }, 413);

  if (!(await countQuestion(request))) return json({ limit: "visitor" }, 429);

  try {
    const result = await env.AI.run(MODEL, { messages: helpers.buildMessages(question, facts), max_tokens: MAX_TOKENS, temperature: 0.1 });
    const parts = helpers.parseAnswer(helpers.readModelText(result));
    return json({ answer: helpers.checkAnswer(parts, facts) }, 200);
  } catch (error) {
    if (helpers.isOutOfAllowance(error)) return json({ limit: "site" }, 429);
    console.error("AI answer failed:", error?.message);
    return json({ off: true }, 503);
  }
}

/**
 * Counts a visitor's questions for today in Cloudflare's cache, under a hash of
 * their IP. Best effort: it is per data centre, and the free allowance is the real cap.
 */
async function countQuestion(request) {
  const cache = globalThis.caches?.default;
  if (!cache) return true;
  try {
    const day = new Date().toISOString().slice(0, 10);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${day}:${ip}`));
    const visitor = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const key = new Request(new URL(`/__ask-count/${day}/${visitor}`, request.url));
    const seen = Number(await (await cache.match(key))?.text()) || 0;
    if (seen >= QUESTIONS_PER_DAY) return false;
    await cache.put(key, new Response(String(seen + 1), { headers: { "Cache-Control": `max-age=${DAY_SECONDS}` } }));
  } catch {
    /* A cache problem should not block a question. */
  }
  return true;
}

function json(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", ...extraHeaders },
  });
}
