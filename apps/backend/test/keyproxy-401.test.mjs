// QA r3 D7: when the model gateway answered 401 the engine retried the same workbench key ten times
// with backoff (~3 minutes) before showing "authentication failed", and the key was never refreshed.
// The engine honours `x-should-retry` on a 401 (verified against Claude Code 2.1.x: "false" ends the
// turn at once). The local key proxy now replaces the temporary workbench key on the first 401 and
// lets the engine retry once; a 401 again right after, a failed refresh, or the user's own Anthropic
// key ends the turn immediately. The platform key is never part of this.
// QA f783566 F4: that applies only to the gateway's entry rejection of the workbench key on POST
// /v1/messages (structure {"error":{"type":"new_api_error","code":"",…}}, no top-level type). A relayed
// upstream 401 or any unknown 401 keeps the key and is passed on as 502 without retry.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/keyproxy-401");
let mod;
test.before(async () => {
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "keyproxy-401.mjs");
  await build({ entryPoints: ["test/keyproxy-401-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true }));

// QA f783566 F4: the gateway's entry rejection of a workbench key (fluxgate-server TokenAuth) vs. a
// relayed upstream failure; only the first one may replace the key.
const ENTRY_REJECTION = JSON.stringify({ error: { type: "new_api_error", code: "", message: "无效的令牌 (request id: 2026121012000000000000)" } });
const RELAY_401 = JSON.stringify({ type: "error", error: { type: "authentication_error", message: "upstream: invalid x-api-key" } });

/** Upstream that answers 401 (body `body401`) for keys in `bad`, 200 otherwise; records the bearer it saw. */
async function upstream(bad, body401 = ENTRY_REJECTION) {
  const seen = [];
  const server = createServer(async (req, res) => {
    for await (const _ of req);
    const key = String(req.headers.authorization || req.headers["x-api-key"] || "").replace(/^Bearer /, "");
    seen.push(key);
    if (bad.has(key)) {
      const body = typeof body401 === "function" ? body401() : body401;
      res.writeHead(401, { "content-type": "application/json", "x-should-retry": "true" });
      if (Array.isArray(body)) { for (const part of body) { res.write(part); await new Promise((r) => setTimeout(r, 5)); } return res.end(); }
      return res.end(body);
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ type: "message", content: [] }));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`, seen, close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) };
}

async function setup({ mode = "fluxgate", bad, refresh, body401, path: callPath = "/v1/messages", method = "POST" }) {
  const up = await upstream(bad, body401);
  const state = { key: "wbk-1", refreshCalls: [] };
  const logs = [];
  const proxy = mod.createKeyProxy({
    packaged: false,
    modes: ["fluxgate", "anthropic_key"],
    log: (l) => logs.push(l),
    resolveCredential: async () => ({ baseUrl: up.base, credential: mode === "fluxgate" ? { kind: "bearer", token: state.key } : { kind: "api_key", key: state.key } }),
    onUpstreamAuthRejected: async (lease, token) => { state.refreshCalls.push(token); return refresh(state, token); }
  });
  const { lease, token } = await proxy.issue({ sessionId: "11111111-1111-4111-8111-111111111111", accountId: "fluxgate:7", mode });
  const call = () => fetch(`${lease.baseUrl}${callPath}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: method === "GET" ? undefined : "{}" })
    .then(async (r) => ({ status: r.status, retry: r.headers.get("x-should-retry"), body: await r.text() }));
  return { up, state, proxy, call, logs, close: async () => { await proxy.close(); await up.close(); } };
}

test("first 401: the workbench key is replaced and the engine may retry; the retry uses the new key", async () => {
  const t = await setup({ bad: new Set(["wbk-1"]), refresh: (s) => { s.key = "wbk-2"; return true; } });
  try {
    const first = await t.call();
    assert.equal(first.status, 401);
    assert.equal(first.retry, "true", "engine retries once");
    assert.deepEqual(t.state.refreshCalls, ["wbk-1"], "refresh asked for the rejected key only");
    const second = await t.call();
    assert.equal(second.status, 200);
    assert.deepEqual(t.up.seen, ["wbk-1", "wbk-2"]);
    assert.ok(!t.logs.join("\n").includes("wbk-"), "keys never reach the log");
  } finally { await t.close(); }
});

test("401 again right after a refresh ends the turn at once (no 3-minute retry loop)", async () => {
  const t = await setup({ bad: new Set(["wbk-1", "wbk-2"]), refresh: (s) => { s.key = "wbk-2"; return true; } });
  try {
    assert.equal((await t.call()).retry, "true");
    const again = await t.call();
    assert.equal(again.status, 401);
    assert.equal(again.retry, "false", "upstream's x-should-retry: true is overridden");
    assert.equal(again.body, ENTRY_REJECTION, "the gateway's error body is passed through");
    assert.equal(t.state.refreshCalls.length, 1, "one refresh per window");
  } finally { await t.close(); }
});

test("a refresh that cannot produce a new key ends the turn at once", async () => {
  const t = await setup({ bad: new Set(["wbk-1"]), refresh: () => false });
  try {
    const r = await t.call();
    assert.equal(r.status, 401);
    assert.equal(r.retry, "false");
  } finally { await t.close(); }
});

test("the user's own Anthropic key: nothing to refresh, no retry", async () => {
  const t = await setup({ mode: "anthropic_key", bad: new Set(["wbk-1"]), refresh: () => { throw new Error("must not be called"); } });
  try {
    const r = await t.call();
    assert.equal(r.status, 401);
    assert.equal(r.retry, "false");
    assert.equal(t.state.refreshCalls.length, 0);
  } finally { await t.close(); }
});

test("a success in between re-arms the one-time refresh", async () => {
  const bad = new Set(["wbk-1"]);
  const t = await setup({ bad, refresh: (s) => { s.key = s.key === "wbk-1" ? "wbk-2" : "wbk-3"; return true; } });
  try {
    assert.equal((await t.call()).retry, "true");
    assert.equal((await t.call()).status, 200);
    bad.add("wbk-2");
    assert.equal((await t.call()).retry, "true", "a later, separate key failure is refreshed again");
    assert.equal((await t.call()).status, 200);
  } finally { await t.close(); }
});

// QA f783566 F4: anything that is not the gateway's entry rejection keeps the key and the sign-in.
for (const [name, body401] of [
  ["relayed upstream failure (top-level type:error envelope)", RELAY_401],
  ["relay envelope with an unusual inner type", JSON.stringify({ type: "error", error: { type: "new_api_error", code: "", message: "x" } })],
  ["empty body", ""],
  ["not JSON", "<html>401 Unauthorized</html>"],
  ["other JSON shape", JSON.stringify({ message: "unauthorized" })],
  ["entry-like but a code is set", JSON.stringify({ error: { type: "new_api_error", code: "invalid_key", message: "x" } })],
  ["entry-like with an extra top-level field", JSON.stringify({ error: { type: "new_api_error", code: "", message: "x" }, request_id: "r" })]
]) {
  test(`401 ${name}: key kept, passed on as 502 without retry, body unchanged`, async () => {
    const t = await setup({ bad: new Set(["wbk-1"]), body401, refresh: () => { throw new Error("must not replace the key"); } });
    try {
      for (let i = 0; i < 3; i++) {
        const r = await t.call();
        assert.equal(r.status, 502, "reported as an upstream error, not as a sign-in problem");
        assert.equal(r.retry, "false", "the engine does not loop on it");
        assert.equal(r.body, body401, "the body reaches the engine unchanged");
      }
      assert.equal(t.state.refreshCalls.length, 0, "no workbench key issued or replaced");
      assert.deepEqual(t.up.seen, ["wbk-1", "wbk-1", "wbk-1"], "the same key stays in use");
    } finally { await t.close(); }
  });
}

test("entry rejection that persists: replaced once, then the authentication failure (401, no retry)", async () => {
  const t = await setup({ bad: new Set(["wbk-1", "wbk-2", "wbk-3"]), refresh: (s) => { s.key = `wbk-${Number(s.key.slice(4)) + 1}`; return true; } });
  try {
    const a = await t.call(), b = await t.call(), c = await t.call();
    assert.deepEqual([a.status, a.retry], [401, "true"]);
    assert.deepEqual([b.status, b.retry], [401, "false"], "within the window: the auth failure card, no second replacement");
    assert.deepEqual([c.status, c.retry], [401, "false"]);
    assert.equal(t.state.refreshCalls.length, 1, "one key issued");
  } finally { await t.close(); }
});

test("the entry rule is only for POST /v1/messages: count_tokens / models 401s keep the key", async () => {
  for (const [p, m] of [["/v1/messages/count_tokens", "POST"], ["/v1/models", "GET"]]) {
    const t = await setup({ bad: new Set(["wbk-1"]), path: p, method: m, refresh: () => { throw new Error("must not replace the key"); } });
    try {
      const r = await t.call();
      assert.equal(r.status, 502, p);
      assert.equal(r.retry, "false");
      assert.equal(t.state.refreshCalls.length, 0);
    } finally { await t.close(); }
  }
});

test("a long or streamed 401 body is read only up to the limit and forwarded intact", async () => {
  const parts = Array.from({ length: 40 }, (_, i) => `{"chunk":${i},"pad":"${"x".repeat(1000)}"}\n`);
  const t = await setup({ bad: new Set(["wbk-1"]), body401: parts, refresh: () => { throw new Error("must not replace the key"); } });
  try {
    const r = await t.call();
    assert.equal(r.status, 502);
    assert.equal(r.body, parts.join(""), "nothing lost or reordered");
    assert.equal(t.state.refreshCalls.length, 0);
  } finally { await t.close(); }
});

test("the user's own Anthropic key: relay-style 401 stays a 401 without retry (key invalid)", async () => {
  const t = await setup({ mode: "anthropic_key", bad: new Set(["wbk-1"]), body401: RELAY_401, refresh: () => { throw new Error("must not be called"); } });
  try {
    const r = await t.call();
    assert.deepEqual([r.status, r.retry, r.body], [401, "false", RELAY_401]);
  } finally { await t.close(); }
});

test("what the engine reports for those 502s is an upstream error, not the sign-in card", () => {
  // The engine reports "API Error: <status> <body>"; runners/error-map decides the card.
  assert.equal(mod.mapEngineError({ text: `API Error: 502 ${RELAY_401}`, assistantError: "authentication_failed" }).code, "UPSTREAM_ERROR");
  assert.equal(mod.mapEngineError({ text: "API Error: 502 <html>401 Unauthorized</html>" }).code, "UPSTREAM_ERROR");
  assert.equal(mod.mapEngineError({ text: `API Error: 401 ${ENTRY_REJECTION}` }).code, "AUTH_INVALID", "a persisting entry rejection still shows the authentication failure card");
});

test("withShouldRetry replaces any upstream value", () => {
  assert.deepEqual(mod.withShouldRetry(["Content-Type", "a", "X-Should-Retry", "true"], false), ["Content-Type", "a", "x-should-retry", "false"]);
});

// The key manager side: replaceRejectedKey drops only the rejected workbench key (no revoke call) and
// issues a new one with the desktop session; it never revokes anything.
test("replaceRejectedKey issues a fresh workbench key without revoking", async () => {
  const calls = [];
  let n = 0;
  const grant = (k) => ({ key: k, keyId: `id-${k}`, userId: 7, expiresAt: new Date(Date.now() + 3600e3).toISOString(), issuedAt: new Date().toISOString(), renewAfter: null, models: [] });
  const client = {
    issue: async () => { calls.push("issue"); return { ok: true, value: grant(`wbk-${++n}`) }; },
    revoke: async () => { calls.push("revoke"); return { ok: true }; },
    renew: async () => { calls.push("renew"); return { ok: true, value: {} }; },
    fetchModels: async () => null
  };
  const session = { accessToken: async () => "desktop-access", account: async () => ({ id: 7, emailMasked: "u***" }) };
  const m = new mod.FluxgateWorkbenchKeyManager({ client, session, installId: () => "inst", tickMs: 0 });
  const first = await m.getToken();
  assert.equal(first.token, "wbk-1");
  assert.equal(await m.replaceRejectedKey("wbk-1"), true);
  assert.equal((await m.getToken()).token, "wbk-2");
  assert.equal(await m.replaceRejectedKey("wbk-1"), true, "a stale report reuses the already replaced key");
  assert.deepEqual(calls, ["issue", "issue"], "no revoke, no extra issue");
  // the 401 path never calls workbench/keys/revoke, not even later in the background
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(!calls.includes("revoke"), "no late revoke that could mark the re-issued binding");
  m.dispose();
});

// PR #32 review N1: a gateway, nginx or CDN that compresses the 401 must not hide the entry rejection.
import zlib from "node:zlib";
import http from "node:http";
async function compressingUpstream(encode, encoding, body) {
  const seen = [];
  const server = createServer(async (req, res) => {
    for await (const _ of req);
    const key = String(req.headers.authorization || "").replace(/^Bearer /, "");
    seen.push({ key, acceptEncoding: req.headers["accept-encoding"] ?? null });
    if (key === "wbk-1") {
      const buf = encode(Buffer.from(body));
      res.writeHead(401, { "content-type": "application/json", "content-encoding": encoding, "content-length": buf.length });
      return res.end(buf);
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ type: "message", content: [] }));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`, seen, close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) };
}
// Raw request (no automatic decompression) so the test sees exactly what the engine receives.
function rawCall(baseUrl, token, extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(`${baseUrl}/v1/messages`);
    const req = http.request({ host: u.hostname, port: u.port, path: u.pathname, method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "accept-encoding": "gzip, deflate, br", ...extraHeaders } }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on("error", reject);
    req.end("{}");
  });
}
for (const [encoding, encode] of [["gzip", zlib.gzipSync], ["br", zlib.brotliCompressSync], ["deflate", zlib.deflateSync]]) {
  test(`${encoding}-compressed entry rejection: recognized, key replaced once; the engine gets the original bytes`, async () => {
    const up = await compressingUpstream(encode, encoding, ENTRY_REJECTION);
    const state = { key: "wbk-1", refreshCalls: [] };
    const proxy = mod.createKeyProxy({ packaged: false, modes: ["fluxgate"], log: () => {}, resolveCredential: async () => ({ baseUrl: up.base, credential: { kind: "bearer", token: state.key } }), onUpstreamAuthRejected: async (_l, t) => { state.refreshCalls.push(t); state.key = "wbk-2"; return true; } });
    try {
      const { lease, token } = await proxy.issue({ sessionId: "11111111-1111-4111-8111-111111111111", accountId: "fluxgate:7", mode: "fluxgate" });
      const r = await rawCall(lease.baseUrl, token);
      assert.equal(r.status, 401);
      assert.equal(r.headers["x-should-retry"], "true", "entry rejection recognized");
      assert.equal(r.headers["content-encoding"], encoding, "original header forwarded");
      assert.deepEqual(r.body, encode(Buffer.from(ENTRY_REJECTION)), "original compressed bytes forwarded");
      assert.deepEqual(state.refreshCalls, ["wbk-1"]);
      assert.equal(up.seen[0].acceptEncoding, "identity", "the proxy asks /v1/messages for an uncompressed answer");
    } finally { await proxy.close(); await up.close(); }
  });
}
test("compressed relay 401 stays an upstream error (502, key kept)", async () => {
  const up = await compressingUpstream(zlib.gzipSync, "gzip", RELAY_401);
  const state = { key: "wbk-1", refreshCalls: [] };
  const proxy = mod.createKeyProxy({ packaged: false, modes: ["fluxgate"], log: () => {}, resolveCredential: async () => ({ baseUrl: up.base, credential: { kind: "bearer", token: state.key } }), onUpstreamAuthRejected: async () => { throw new Error("must not replace"); } });
  try {
    const { lease, token } = await proxy.issue({ sessionId: "11111111-1111-4111-8111-111111111111", accountId: "fluxgate:7", mode: "fluxgate" });
    const r = await rawCall(lease.baseUrl, token);
    assert.equal(r.status, 502);
    assert.deepEqual(r.body, zlib.gzipSync(Buffer.from(RELAY_401)));
    assert.equal(state.refreshCalls.length, 0);
  } finally { await proxy.close(); await up.close(); }
});
test("classification decoding is bounded and only for known encodings", () => {
  const big = zlib.gzipSync(Buffer.alloc(100_000, 0x20));
  assert.throws(() => mod.decodeForClassification("gzip", big), "output above 16 KB is refused");
  assert.throws(() => mod.decodeForClassification("zstd", Buffer.from("x")));
  assert.equal(mod.decodeForClassification("identity", Buffer.from("a")).toString(), "a");
  assert.deepEqual(mod.withIdentityEncoding(["Accept-Encoding", "gzip", "x-a", "1"]), ["x-a", "1", "accept-encoding", "identity"]);
});
