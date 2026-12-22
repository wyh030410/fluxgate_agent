// The local key proxy and the gateway's 401 / 403 answers.
//
// The engine retries a 401 ten times with backoff (~3 minutes) unless `x-should-retry: false` tells it not
// to. The gateway answers 401 both when it refuses the user's key at its entry ({"code":…,"message":…})
// and when a model request failed behind it ({"type":"error",…}). Only the entry error is about the key: it
// is reported once and ends the turn, unless the user connected with another key meanwhile. Anything else
// keeps the key and is passed on as 502. The proxy never fetches a key.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import http, { createServer } from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import zlib from "node:zlib";
import { bundle } from "./helpers/integration.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/keyproxy-"));
  mod = await import(pathToFileURL(await bundle("test/keyproxy-401-entry.ts", dir)).href);
});
test.after(() => rm(dir, { recursive: true, force: true }));

const entry = (code) => JSON.stringify({ code, message: "refused" });
const RELAY_401 = JSON.stringify({ type: "error", error: { type: "authentication_error", message: "upstream: invalid x-api-key" } });
const OLD = "sk-old-key-000000001", NEW = "sk-new-key-000000002";

/** A proxy in front of a gateway that answers `status` + `body` to every key in `bad`, 200 to others. */
async function setup(t, { mode = "fluxgate", status = 401, body = entry("INVALID_API_KEY"), bad = [OLD], encoding = null, onKeyRefused = () => false }) {
  const seen = [], refused = [], logs = [], state = { key: OLD };
  const server = createServer(async (req, res) => {
    for await (const _ of req);
    const key = String(req.headers.authorization || req.headers["x-api-key"] || "").replace(/^Bearer /, "");
    seen.push({ key, acceptEncoding: req.headers["accept-encoding"] ?? null });
    if (!bad.includes(key)) return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ type: "message", content: [] }));
    res.writeHead(status, { "content-type": "application/json", "x-should-retry": "true", ...(encoding ? { "content-encoding": encoding } : {}) });
    for (const part of [body].flat()) { res.write(part); if (Array.isArray(body)) await new Promise((r) => setTimeout(r, 2)); }
    res.end();
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const proxy = mod.createKeyProxy({
    packaged: false,
    modes: ["fluxgate", "anthropic_key"],
    log: (l) => logs.push(l),
    resolveCredential: async () => ({ baseUrl: `http://127.0.0.1:${server.address().port}`, credential: mode === "fluxgate" ? { kind: "bearer", token: state.key } : { kind: "api_key", key: state.key } }),
    onKeyRefused: async (key, code) => { refused.push([key, code]); return onKeyRefused(state); }
  });
  t.after(async () => { await proxy.close(); server.closeAllConnections(); await new Promise((r) => server.close(r)); });
  const { lease, token } = await proxy.issue({ sessionId: "11111111-1111-4111-8111-111111111111", accountId: `fluxgate:${"a".repeat(32)}`, mode });
  // Raw requests (no automatic decompression): exactly what the engine receives.
  const call = (p = "/v1/messages", method = "POST") => new Promise((resolve, reject) => {
    const u = new URL(lease.baseUrl + p);
    const req = http.request({ host: u.hostname, port: u.port, path: u.pathname, method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "accept-encoding": "gzip, deflate, br" } }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, retry: res.headers["x-should-retry"] ?? null, encoding: res.headers["content-encoding"] ?? null, body: Buffer.concat(chunks) }));
    });
    req.on("error", reject);
    req.end(method === "GET" ? undefined : "{}");
  });
  return { call, seen, refused, logs };
}

for (const [code, status] of [["INVALID_API_KEY", 401], ["API_KEY_DISABLED", 401], ["USER_NOT_FOUND", 401], ["USER_INACTIVE", 401], ["API_KEY_EXPIRED", 403]]) {
  test(`${code}: reported once with the key, the turn ends at once`, async (t) => {
    const s = await setup(t, { status, body: entry(code) });
    const r = await s.call();
    assert.deepEqual([r.status, r.retry, r.body.toString()], [401, "false", entry(code)], "the gateway's answer as a 401, without retry");
    assert.deepEqual(s.refused, [[OLD, code]]);
    assert.equal(s.seen.length, 1, "no request of the proxy's own");
    assert.doesNotMatch(s.logs.join("\n"), /sk-/, "keys never reach the log");
  });
}

test("the user connected with another key meanwhile: the engine retries once and gets the new key", async (t) => {
  const s = await setup(t, { onKeyRefused: (state) => { state.key = NEW; return true; } });
  assert.equal((await s.call()).retry, "true");
  assert.equal((await s.call()).status, 200);
  assert.deepEqual(s.seen.map((r) => r.key), [OLD, NEW]);
});

test("API_KEY_REQUIRED says nothing about the key: not reported, no retry", async (t) => {
  const s = await setup(t, { body: entry("API_KEY_REQUIRED") });
  const r = await s.call();
  assert.deepEqual([r.status, r.retry], [401, "false"]);
  assert.deepEqual(s.refused, []);
});

for (const [name, body] of [
  ["relayed upstream failure", RELAY_401],
  ["empty body", ""],
  ["not JSON", "<html>401 Unauthorized</html>"],
  ["other JSON shape", JSON.stringify({ message: "unauthorized" })],
  ["unknown code", entry("SOMETHING_NEW")],
  ["code of another status", entry("API_KEY_EXPIRED")],
  ["retired gateway's format", JSON.stringify({ error: { type: "new_api_error", code: "", message: "x" } })]
]) {
  test(`401 ${name}: key kept, passed on as 502 without retry, body unchanged`, async (t) => {
    const s = await setup(t, { body });
    for (let i = 0; i < 2; i++) {
      const r = await s.call();
      assert.deepEqual([r.status, r.retry, r.body.toString()], [502, "false", body]);
    }
    assert.deepEqual(s.refused, []);
  });
}

test("403 that is not about the key is passed on unchanged", async (t) => {
  const body = entry("INSUFFICIENT_BALANCE");
  const s = await setup(t, { status: 403, body });
  const r = await s.call();
  assert.deepEqual([r.status, r.body.toString()], [403, body]);
  assert.deepEqual(s.refused, []);
});

test("the entry check covers every /v1 route", async (t) => {
  const s = await setup(t, {});
  for (const [p, method] of [["/v1/messages/count_tokens", "POST"], ["/v1/models", "GET"]]) assert.equal((await s.call(p, method)).status, 401, p);
  assert.equal(s.refused.length, 2);
});

test("a long or streamed 401 body is read only up to the limit and forwarded intact", async (t) => {
  const parts = Array.from({ length: 40 }, (_, i) => `{"chunk":${i},"pad":"${"x".repeat(1000)}"}\n`);
  const s = await setup(t, { body: parts });
  const r = await s.call();
  assert.equal(r.status, 502);
  assert.equal(r.body.toString(), parts.join(""), "nothing lost or reordered");
});

test("the user's own Anthropic key: a 401 stays a 401, no retry, nothing reported", async (t) => {
  for (const body of [RELAY_401, entry("INVALID_API_KEY")]) {
    const s = await setup(t, { mode: "anthropic_key", body });
    const r = await s.call();
    assert.deepEqual([r.status, r.retry, r.body.toString()], [401, "false", body]);
    assert.deepEqual(s.refused, []);
  }
});

for (const [encoding, encode] of [["gzip", zlib.gzipSync], ["br", zlib.brotliCompressSync], ["deflate", zlib.deflateSync]]) {
  test(`${encoding}-compressed answers are classified; the engine gets the original bytes`, async (t) => {
    const refusal = encode(Buffer.from(entry("INVALID_API_KEY")));
    const s = await setup(t, { body: refusal, encoding });
    const r = await s.call();
    assert.deepEqual([r.status, r.retry, r.encoding], [401, "false", encoding]);
    assert.deepEqual(r.body, refusal);
    assert.equal(s.refused.length, 1);
    assert.equal(s.seen[0].acceptEncoding, "identity", "the proxy asks for an uncompressed answer");
    const relay = await setup(t, { body: encode(Buffer.from(RELAY_401)), encoding });
    assert.equal((await relay.call()).status, 502);
    assert.deepEqual(relay.refused, []);
  });
}

test("classification decoding is bounded and only for known encodings", () => {
  assert.throws(() => mod.decodeForClassification("gzip", zlib.gzipSync(Buffer.alloc(100_000, 0x20))), "output above 16 KB is refused");
  assert.throws(() => mod.decodeForClassification("zstd", Buffer.from("x")));
  assert.equal(mod.decodeForClassification("identity", Buffer.from("a")).toString(), "a");
  assert.deepEqual(mod.withIdentityEncoding(["Accept-Encoding", "gzip", "x-a", "1"]), ["x-a", "1", "accept-encoding", "identity"]);
  assert.deepEqual(mod.withShouldRetry(["Content-Type", "a", "X-Should-Retry", "true"], false), ["Content-Type", "a", "x-should-retry", "false"]);
});

test("the card shown: upstream error for the 502s, connect again for a refused key", () => {
  assert.equal(mod.mapEngineError({ text: `API Error: 502 ${RELAY_401}`, assistantError: "authentication_failed" }).code, "UPSTREAM_ERROR");
  assert.equal(mod.mapEngineError({ text: "API Error: 502 <html>401 Unauthorized</html>" }).code, "UPSTREAM_ERROR");
  assert.equal(mod.mapEngineError({ text: `API Error: 401 ${entry("INVALID_API_KEY")}` }).code, "AUTH_INVALID");
  assert.equal(mod.mapEngineError({ text: "API Error: 429 api key 额度已用完" }).code, "INSUFFICIENT_BALANCE", "the key's own quota is used up: waiting does not help");
  assert.equal(mod.mapEngineError({ text: `API Error: 403 ${entry("INSUFFICIENT_BALANCE")}` }).code, "INSUFFICIENT_BALANCE");
  const recovery = mod.buildAuthRecovery({ mode: "fluxgate", code: "AUTH_INVALID" }, { ready: false, reason: "personal_key_refused" });
  assert.equal(recovery.platformDialog, true);
  assert.equal(recovery.actions[0], "fluxgate_sign_in");
});
