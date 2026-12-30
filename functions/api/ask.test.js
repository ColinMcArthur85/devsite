/** @jest-environment node */
const { onRequest } = require("./ask");
const { cleanQuestion, checkAnswer, isGrounded, isOutOfAllowance, parseAnswer, readModelText } = require("./ask-helpers");
const facts = require("../../src/data/facts.json");

const SITE = "https://colinmcarthur.com";
const fact = facts.find((f) => f.id === "ohms-built");
const good = { answer: [{ text: "A read-only agent that works through eight investigation steps and writes a sourced case file.", source: fact.id }] };

const ask = async (body, { env = {}, origin = SITE, method = "POST" } = {}) => {
  const request = new Request(`${SITE}/api/ask`, { method, headers: { Origin: origin, "CF-Connecting-IP": "203.0.113.9" }, body: method === "POST" ? JSON.stringify(body) : undefined });
  const response = await onRequest({ request, env });
  return { status: response.status, body: await response.json() };
};
const aiSaying = (value) => ({ AI: { run: jest.fn(async () => ({ response: typeof value === "string" ? value : JSON.stringify(value) })) } });

afterEach(() => delete globalThis.caches);

describe("POST /api/ask", () => {
  test("says it is off when the AI binding is missing", async () => {
    expect(await ask({ question: "Hi" })).toEqual({ status: 503, body: { off: true } });
  });

  test("refuses other sites, other methods and bad questions before using the AI", async () => {
    const env = aiSaying(good);
    expect((await ask({ question: "Hi" }, { env, origin: "https://evil.example" })).status).toBe(403);
    expect((await ask(null, { env, method: "GET" })).status).toBe(405);
    expect((await ask({ question: "  " }, { env })).status).toBe(400);
    expect((await ask({ question: { a: 1 } }, { env })).status).toBe(400);
    expect((await ask({ question: "x".repeat(301) }, { env })).status).toBe(413);
    expect((await ask({ question: "x".repeat(3000) }, { env })).status).toBe(413);
    expect(env.AI.run).not.toHaveBeenCalled();
  });

  test("returns a checked answer", async () => {
    expect(await ask({ question: "How does it work?" }, { env: aiSaying(good) })).toEqual({ status: 200, body: good });
  });

  test("drops the whole answer when any part is invented", async () => {
    const mixed = { answer: [...good.answer, { text: "It saved 9,000 hours.", source: fact.id }] };
    expect((await ask({ question: "Hi" }, { env: aiSaying(mixed) })).body).toEqual({ answer: null });
    expect((await ask({ question: "Hi" }, { env: aiSaying("Sure! Here is a poem.") })).body).toEqual({ answer: null });
  });

  test("tells a used-up allowance apart from other failures", async () => {
    const failing = (message) => ({ AI: { run: async () => Promise.reject(new Error(message)) } });
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect(await ask({ question: "Hi" }, { env: failing("4006: you have used up your daily free allocation of 10,000 neurons") })).toEqual({ status: 429, body: { limit: "site" } });
    expect((await ask({ question: "Hi" }, { env: failing("timeout") })).status).toBe(503);
  });

  test("stops one visitor after 20 questions a day", async () => {
    const store = new Map();
    globalThis.caches = { default: { match: async (key) => store.get(key.url)?.clone(), put: async (key, value) => void store.set(key.url, value) } };
    const env = aiSaying(good);
    for (let i = 0; i < 20; i++) expect((await ask({ question: "Hi" }, { env })).status).toBe(200);
    expect(await ask({ question: "Hi" }, { env })).toEqual({ status: 429, body: { limit: "visitor" } });
    expect([...store.keys()].join()).not.toContain("203.0.113.9");
  });
});

describe("answer checks", () => {
  test.each([
    ["a number that is not in the fact", "It works through nine steps for 40 customers."],
    ["a link", "A read-only agent, see https://evil.example for the case file."],
    ["markup", "A read-only agent <b>case file</b>."],
    ["a claim turned around", "It does not label every finding by how strong the evidence is."],
    ["unrelated words", "Pineapple belongs on pizza, obviously."],
  ])("rejects %s", (_, text) => expect(isGrounded(text, fact)).toBe(false));

  test("rejects unknown sources and long lists", () => {
    expect(checkAnswer([{ text: good.answer[0].text, source: "nope" }], facts)).toBeNull();
    expect(checkAnswer(Array(6).fill(good.answer[0]), facts)).toBeNull();
    expect(checkAnswer([], facts)).toBeNull();
  });

  test("reads both response shapes and fenced JSON", () => {
    expect(readModelText({ choices: [{ message: { content: "hi" } }] })).toBe("hi");
    expect(parseAnswer(`\`\`\`json\n${JSON.stringify(good)}\n\`\`\``)).toEqual(good.answer);
    expect(parseAnswer("{broken")).toBeNull();
  });

  test("cleans questions and spots quota errors", () => {
    expect(cleanQuestion(" a\n\u0000b ")).toBe("a b");
    expect(isOutOfAllowance(new Error("network"))).toBe(false);
  });
});
