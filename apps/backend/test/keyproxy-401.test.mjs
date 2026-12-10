// QA r3 D7: when the model gateway answered 401 the engine retried the same workbench key ten times
// with backoff (~3 minutes) before showing "authentication failed", and the key was never refreshed.
// The engine honours `x-should-retry` on a 401 (verified against Claude Code 2.1.x: "false" ends the
// turn at once). The local key proxy now replaces the temporary workbench key on the first 401 and
// lets the engine retry once; a 401 again right after, a failed refresh, or the user's own Anthropic
// key ends the turn immediately. The platform key is never part of this.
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

/** Upstream that answers 401 for keys in `bad`, 200 otherwise; records the bearer it saw. */
async function upstream(bad) {
  const seen = [];
  const server = createServer(async (req, res) => {
    for await (const _ of req);
    const key = String(req.headers.authorization || req.headers["x-api-key"] || "").replace(/^Bearer /, "");
    seen.push(key);
    if (bad.has(key)) {
      res.writeHead(401, { "content-type": "application/json", "x-should-retry": "true" });
      return res.end(JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid key" } }));
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ type: "message", content: [] }));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`, seen, close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) };
}

async function setup({ mode = "fluxgate", bad, refresh }) {
  const up = await upstream(bad);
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
  const call = () => fetch(`${lease.baseUrl}/v1/messages`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: "{}" })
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
    assert.match(again.body, /authentication_error/, "the gateway's error body is passed through");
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

test("withShouldRetry replaces any upstream value", () => {
  assert.deepEqual(mod.withShouldRetry(["Content-Type", "a", "X-Should-Retry", "true"], false), ["Content-Type", "a", "x-should-retry", "false"]);
});

// The key manager side: replaceRejectedKey drops the rejected workbench key, issues a new one with
// the desktop session, and revokes the dropped key in the background (Security follow-up item 5).
function keyManager(revokeImpl) {
  const calls = [];
  let n = 0;
  const grant = (k) => ({ key: k, keyId: `id-${k}`, userId: 7, expiresAt: new Date(Date.now() + 3600e3).toISOString(), issuedAt: new Date().toISOString(), renewAfter: null, models: [] });
  const client = {
    issue: async () => { calls.push("issue"); return { ok: true, value: grant(`wbk-${++n}`) }; },
    revoke: async (bearer, keyId, reason) => { calls.push(`revoke:${bearer}:${keyId}:${reason}`); return revokeImpl(bearer); },
    renew: async () => { calls.push("renew"); return { ok: true, value: {} }; },
    fetchModels: async () => null
  };
  const session = { accessToken: async () => "desktop-access", account: async () => ({ id: 7, emailMasked: "u***" }) };
  return { calls, m: new mod.FluxgateWorkbenchKeyManager({ client, session, installId: () => "inst", tickMs: 0 }) };
}

test("replaceRejectedKey issues a fresh workbench key and revokes the rejected one", async () => {
  const { calls, m } = keyManager(async () => ({ ok: true }));
  const first = await m.getToken();
  assert.equal(first.token, "wbk-1");
  assert.equal(await m.replaceRejectedKey("wbk-1"), true);
  assert.equal(await m.lastRevoke, true);
  assert.equal((await m.getToken()).token, "wbk-2");
  assert.equal(await m.replaceRejectedKey("wbk-1"), true, "a stale report reuses the already replaced key");
  assert.deepEqual(calls, ["issue", "revoke:wbk-1:id-wbk-1:invalid_grant", "issue"], "the rejected key is revoked once, with itself; no extra issue");
  m.dispose();
});

test("revoking the rejected key falls back to the access token; failures never block the replacement", async () => {
  // the gateway refuses the rejected key for revocation too: retry with the desktop access token
  let r = keyManager(async (bearer) => (bearer === "desktop-access" ? { ok: true } : { ok: false, error: { code: "AUTH_REQUIRED", status: 401 } }));
  await r.m.getToken();
  assert.equal(await r.m.replaceRejectedKey("wbk-1"), true);
  assert.equal(await r.m.lastRevoke, true);
  assert.deepEqual(r.calls.filter((c) => c.startsWith("revoke")), ["revoke:wbk-1:id-wbk-1:invalid_grant", "revoke:desktop-access:id-wbk-1:invalid_grant"]);
  r.m.dispose();
  // the revoke endpoint is down (throws / never answers): the new key is still ready at once, and the log has no key
  const warnings = [];
  const savedWarn = console.warn;
  console.warn = (...a) => warnings.push(a.join(" "));
  try {
    let release;
    r = keyManager((bearer) => (bearer === "wbk-1" ? new Promise((res) => { release = () => res({ ok: false }); }) : Promise.reject(new Error("network down"))));
    await r.m.getToken();
    assert.equal(await r.m.replaceRejectedKey("wbk-1"), true, "replacement does not wait for the revoke");
    assert.equal((await r.m.getToken()).token, "wbk-2");
    release();
    assert.equal(await r.m.lastRevoke, false);
    assert.ok(warnings.some((w) => /revoking the rejected workbench key failed/.test(w)));
    assert.ok(!warnings.join(" | ").includes("wbk-") && !warnings.join(" | ").includes("desktop-access"), "no key or token in the log");
    r.m.dispose();
  } finally {
    console.warn = savedWarn;
  }
});
