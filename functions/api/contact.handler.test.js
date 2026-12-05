// jsdom lacks Web Crypto and fetch primitives; the Workers runtime has them natively.
const { webcrypto } = require("node:crypto");
const { TextEncoder } = require("node:util");
if (!globalThis.crypto || !globalThis.crypto.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
}
if (!globalThis.TextEncoder) globalThis.TextEncoder = TextEncoder;
if (!globalThis.Response) {
  globalThis.Response = class {
    constructor(body, init = {}) {
      this.status = init.status;
      this._body = body;
    }
    async text() {
      return this._body;
    }
  };
}

const { onRequest } = require("./contact");
const { createFormToken } = require("./contact-helpers");

const URL_ = "https://colinmcarthur.com/api/contact";
const env = { RESEND_API_KEY: "re_test" };

function req({ method = "POST", origin = "https://colinmcarthur.com", body } = {}) {
  const headers = new Map([["content-type", "application/json"]]);
  if (origin) headers.set("origin", origin);
  return {
    method,
    url: URL_,
    headers: { get: (k) => headers.get(k.toLowerCase()) ?? null },
    json: async () => body,
  };
}

async function call(r) {
  const res = await onRequest({ request: r, env });
  return { status: res.status, body: JSON.parse(await res.text()) };
}

const ok = { name: "Ada", email: "ada@example.com", message: "Hello Colin" };
const oldToken = () => createFormToken(env.RESEND_API_KEY, Date.now() - 10_000);

beforeEach(() => {
  global.fetch = jest.fn(async () => ({ ok: true }));
});

function sentEmail() {
  return JSON.parse(global.fetch.mock.calls[0][1].body);
}

test("GET issues a token", async () => {
  const r = await call(req({ method: "GET" }));
  expect(r.status).toBe(200);
  expect(r.body.token).toMatch(/^\d{13}\.[0-9a-f]{64}$/);
});

test("delivers a clean message with a valid token, unlabelled", async () => {
  const r = await call(req({ body: { ...ok, token: await oldToken() } }));
  expect(r.status).toBe(200);
  expect(sentEmail().subject).toBe("Website message from Ada");
});

test("rejects a POST with no Origin", async () => {
  expect((await call(req({ origin: null, body: ok }))).status).toBe(403);
  expect(global.fetch).not.toHaveBeenCalled();
});

test("silently drops own-domain senders and too-fast tokens", async () => {
  const fresh = await createFormToken(env.RESEND_API_KEY);
  for (const body of [
    { ...ok, email: "will@colinmcarthur.com", token: await oldToken() },
    { ...ok, token: fresh },
  ]) {
    const r = await call(req({ body }));
    expect(r).toEqual({ status: 200, body: { ok: true } });
  }
  expect(global.fetch).not.toHaveBeenCalled();
});

test.each([
  ["no token", undefined],
  ["a forged token", `${Date.now() - 10_000}.${"0".repeat(64)}`],
])("delivers but labels a message with %s", async (_, token) => {
  await call(req({ body: { ...ok, token } }));
  expect(sentEmail().subject).toBe("[Likely spam] Website message from Ada");
});
