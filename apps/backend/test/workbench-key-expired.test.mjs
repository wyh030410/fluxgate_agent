// fluxgate-server answers an expired workbench key with HTTP 410 and
// {"success":false,"reason":"WORKBENCH_KEY_EXPIRED","message":"workbench key has expired"}
// (service/desktop_auth.go RenewDesktopWorkbenchKey, middleware.WriteDesktopError). The agent used to
// map every 410 to AUTH_INVALID, so an expired key read as a lost Fluxgate session and the recovery
// card asked the user to sign in again. These tests drive the real client/manager with synthetic
// gateway responses: only 410 + WORKBENCH_KEY_EXPIRED is a key expiry (session kept); 401 and any
// other 410 keep the original session-invalid path.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/workbench-key-expired");
let mod;

test.before(async () => {
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "workbench-key-expired.mjs");
  await build({ entryPoints: ["test/workbench-key-expired-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true }));

const EXPIRED_BODY = { success: false, reason: "WORKBENCH_KEY_EXPIRED", message: "workbench key has expired" };
const SESSION_BODY = { success: false, reason: "DESKTOP_TOKEN_EXPIRED", error: "invalid_token", message: "desktop access token has expired" };

function jsonResponse(status, body) {
  return new Response(body === undefined ? "" : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

/** Client whose every gateway call answers with the given status/body; records the calls. */
function stubClient(status, body) {
  const calls = [];
  const client = new mod.FluxgateWorkbenchKeyClient({
    baseUrl: () => "http://127.0.0.1:9",
    packaged: false,
    fetch: async (url, init) => { calls.push({ url: String(url), method: init?.method }); return jsonResponse(status, body); }
  });
  return { client, calls };
}

/** Desktop session stub: signed in as user `id` (7) until `signedIn` is cleared. */
function stubSession() {
  const s = { signedIn: true, id: 7 };
  s.session = {
    accessToken: async () => (s.signedIn ? "desktop-access-token" : null),
    account: async () => (s.signedIn ? { id: s.id, emailMasked: "u***@example.com" } : null)
  };
  return s;
}

function manager(client, session, extra = {}) {
  return new mod.FluxgateWorkbenchKeyManager({ client, session: session.session, installId: () => "install-1", tickMs: 0, ...extra });
}

const fluxgateRecovery = (status, code = "AUTH_INVALID") => mod.buildAuthRecovery({ mode: "fluxgate", code }, status);

test("errorCodeFor: only 410 + WORKBENCH_KEY_EXPIRED is a key expiry", () => {
  assert.equal(mod.errorCodeFor(410, "WORKBENCH_KEY_EXPIRED"), "WORKBENCH_KEY_EXPIRED");
  // Fallbacks keep the original mapping.
  assert.equal(mod.errorCodeFor(410), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(410, null), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(410, "SOMETHING_ELSE"), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(410, "workbench_key_expired"), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(401, "WORKBENCH_KEY_EXPIRED"), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(404, "WORKBENCH_KEY_EXPIRED"), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(401), "AUTH_INVALID");
  assert.equal(mod.errorCodeFor(403, "WORKBENCH_KEY_REVOKED"), "GATEWAY_FORBIDDEN");
});

test("client: 410 WORKBENCH_KEY_EXPIRED from issue/renew is a key-expired error, not AUTH_INVALID", async () => {
  const { client } = stubClient(410, EXPIRED_BODY);
  const issued = await client.issue("desktop-access-token", { installId: "install-1" });
  assert.deepEqual(issued, { ok: false, error: { code: "WORKBENCH_KEY_EXPIRED", status: 410, reason: "WORKBENCH_KEY_EXPIRED" } });
  const renewed = await client.renew("desktop-access-token", "42");
  assert.deepEqual(renewed, { ok: false, error: { code: "WORKBENCH_KEY_EXPIRED", status: 410, reason: "WORKBENCH_KEY_EXPIRED" } });
  assert.equal(mod.statusReasonFor(issued.error), "workbench_key_expired");
});

test("410 WORKBENCH_KEY_EXPIRED: key expired, session kept, reconnect prompt (no sign-in dialog)", async () => {
  const sess = stubSession();
  const { client, calls } = stubClient(410, EXPIRED_BODY);
  const m = manager(client, sess);

  assert.equal(await m.ensureGrantReady(), null);
  const status = await m.status();
  assert.equal(status.ready, false);
  assert.equal(status.reason, "workbench_key_expired");
  assert.equal(status.identity, "u***@example.com", "still signed in to Fluxgate");
  assert.equal(m.blocked, null, "an expired key does not block the channel");
  assert.equal(sess.signedIn, true);
  assert.ok(calls.every((c) => !c.url.includes("/desktop/revoke")), "the desktop session is never revoked");

  const rec = fluxgateRecovery(status);
  assert.equal(rec.platformDialog, false, "must not open the Fluxgate sign-in dialog");
  assert.equal(rec.hint, "workbench_key_expired");
  assert.equal(rec.reason, "workbench_key_expired");
  assert.ok(!rec.actions.includes("fluxgate_sign_in"), `actions: ${rec.actions}`);
  assert.equal(rec.actions[0], "fluxgate_reconnect");
  assert.equal(rec.sessionKept, true);
  m.dispose();
});

test("410 WORKBENCH_KEY_EXPIRED on renew drops only the key and stays unblocked", async () => {
  const sess = stubSession();
  const { client } = stubClient(410, EXPIRED_BODY);
  const events = [];
  const m = manager(client, sess);
  m.onEvent((e) => events.push(e.type));
  const now = Date.now();
  m.grant = { keyId: "42", key: "wk-live", userId: 7, issuedAt: new Date(now - 3600e3).toISOString(), expiresAt: new Date(now + 3600e3).toISOString(), renewAfter: null, models: [], smallModelForNonClaude: null, group: null };
  await m.renewIfDue(true);
  assert.equal(m.grant, null);
  assert.deepEqual(events, ["expired"]);
  assert.equal(m.blocked, null);
  assert.equal(sess.signedIn, true);
  m.dispose();
});

test("real session loss (401) keeps the original session-invalid path", async () => {
  const sess = stubSession();
  const { client } = stubClient(401, SESSION_BODY);
  const m = manager(client, sess);
  assert.equal(await m.ensureGrantReady(), null);
  const status = await m.status();
  assert.equal(m.lastError.error.code, "AUTH_INVALID");
  assert.equal(status.reason, "fluxgate_session_invalid");
  const rec = fluxgateRecovery(status);
  assert.equal(rec.platformDialog, true);
  assert.deepEqual(rec.actions, ["fluxgate_sign_in", "diagnose", "switch_mode"]);
  m.dispose();
});

for (const [label, body] of [
  ["no body", undefined],
  ["no reason", { success: false, message: "gone" }],
  ["another reason", { success: false, reason: "DESKTOP_SESSION_REVOKED", message: "gone" }],
  ["malformed reason", { success: false, reason: "WORKBENCH KEY EXPIRED!", message: "gone" }]
]) {
  test(`410 with ${label} falls back to the original AUTH_INVALID path`, async () => {
    const sess = stubSession();
    const { client } = stubClient(410, body);
    const m = manager(client, sess);
    await m.ensureGrantReady();
    const status = await m.status();
    assert.equal(m.lastError.error.code, "AUTH_INVALID");
    assert.equal(status.reason, "fluxgate_session_invalid");
    assert.equal(fluxgateRecovery(status).platformDialog, true);
    m.dispose();
  });
}

// ---- Production recovery path: engine reports AUTH_INVALID -> WorkbenchAuthManager.recovery() ->
// checkRevocation() -> renew (synthetic gateway answer) -> status() -> buildAuthRecovery().

/** Client routing synthetic gateway answers by endpoint; records the paths it was asked for. */
function routedClient(routes) {
  const calls = [];
  const client = new mod.FluxgateWorkbenchKeyClient({
    baseUrl: () => "http://127.0.0.1:9",
    packaged: false,
    fetch: async (url) => {
      const p = new URL(String(url)).pathname;
      calls.push(p);
      const [status, body] = routes[p] ?? [500, { success: false, reason: "UNEXPECTED" }];
      return jsonResponse(status, body);
    }
  });
  return { client, calls };
}

function liveGrant(now = Date.now()) {
  return { keyId: "42", key: "wk-live", userId: 7, issuedAt: new Date(now - 3600e3).toISOString(), expiresAt: new Date(now + 3600e3).toISOString(), renewAfter: null, models: [], smallModelForNonClaude: null, group: null };
}

function authManager(keys) {
  return new mod.WorkbenchAuthManager({ fluxgateKeys: keys, dataRoot: generated, official: { isLoggedIn: async () => false } });
}

const ISSUE_UNAVAILABLE = [503, { success: false, reason: "DESKTOP_INTERNAL_ERROR", message: "internal error" }];

test("recovery: engine AUTH_INVALID + renew 410 WORKBENCH_KEY_EXPIRED -> expired hint, reconnect, still signed in", async () => {
  const sess = stubSession();
  const { client, calls } = routedClient({
    "/api/v1/desktop/workbench/keys/renew": [410, EXPIRED_BODY],
    "/api/v1/desktop/workbench/keys": ISSUE_UNAVAILABLE
  });
  const keys = manager(client, sess);
  keys.grant = liveGrant();
  const closed = [];
  const auth = authManager(keys);
  auth.onChannelClosed((e) => closed.push(e.reason));

  const rec = await auth.recovery("acct-1", { mode: "fluxgate", code: "AUTH_INVALID" });
  await keys.issuing; // status() kicks a background re-issue; let it settle

  assert.ok(calls.includes("/api/v1/desktop/workbench/keys/renew"), `renew was called: ${calls}`);
  assert.ok(!calls.some((p) => p.endsWith("/desktop/revoke")), "desktop session never revoked");
  assert.equal(keys.grant, null, "expired key dropped");
  assert.equal(keys.blocked, null, "expiry does not block the channel");
  assert.equal(sess.signedIn, true);
  assert.deepEqual(closed, ["expired"]);

  assert.equal(rec.reason, "workbench_key_expired");
  assert.equal(rec.hint, "workbench_key_expired");
  assert.equal(rec.platformDialog, false, "no sign-in dialog for an expired key");
  assert.equal(rec.actions[0], "fluxgate_reconnect");
  assert.ok(!rec.actions.includes("fluxgate_sign_in"), `actions: ${rec.actions}`);
  assert.equal(rec.identity, "u***@example.com");
  assert.equal(rec.sessionKept, true);
  auth.dispose();
});

test("recovery: expiry notice outlasts a failed re-issue back-off and is dropped on account switch", async () => {
  const sess = stubSession();
  const routes = { "/api/v1/desktop/workbench/keys/renew": [410, EXPIRED_BODY], "/api/v1/desktop/workbench/keys": ISSUE_UNAVAILABLE };
  const { client } = routedClient(routes);
  let t = Date.now();
  const keys = manager(client, sess, { now: () => t });
  keys.grant = liveGrant(t);
  await keys.checkRevocation();
  assert.equal((await keys.status()).reason, "workbench_key_expired");
  await keys.issuing;
  // The failed re-issue shows its own error during the back-off, then the expiry notice again.
  assert.equal((await keys.status()).reason, "workbench_key_unavailable");
  t += 31e3;
  assert.equal((await keys.status()).reason, "workbench_key_expired");
  await keys.issuing;
  // Account switch drops the notice.
  sess.id = 8;
  t += 31e3;
  assert.equal((await keys.status()).reason, "workbench_key_pending");
  await keys.issuing;
  keys.dispose();
});

test("recovery: real session loss still asks to sign in (issue 401, or desktop sign-in gone)", async () => {
  // Key already gone and the gateway rejects the desktop session.
  const sess = stubSession();
  const { client } = routedClient({
    "/api/v1/desktop/workbench/keys/renew": [401, SESSION_BODY],
    "/api/v1/desktop/workbench/keys": [401, SESSION_BODY]
  });
  const keys = manager(client, sess);
  const auth = authManager(keys);
  await auth.recovery("acct-1", { mode: "fluxgate", code: "AUTH_INVALID" });
  await keys.issuing;
  const rec = await auth.recovery("acct-1", { mode: "fluxgate", code: "AUTH_INVALID" });
  assert.equal(keys.keyExpired, null);
  assert.equal(rec.reason, "fluxgate_session_invalid");
  assert.equal(rec.platformDialog, true);
  assert.deepEqual(rec.actions, ["fluxgate_sign_in", "diagnose", "switch_mode"]);

  // Desktop sign-in ended (session cleared) after a key expiry: sign-in wins over the expiry notice.
  const sess2 = stubSession();
  const { client: c2 } = routedClient({ "/api/v1/desktop/workbench/keys/renew": [410, EXPIRED_BODY], "/api/v1/desktop/workbench/keys": ISSUE_UNAVAILABLE });
  const keys2 = manager(c2, sess2);
  keys2.grant = liveGrant();
  await keys2.checkRevocation();
  sess2.signedIn = false;
  const auth2 = authManager(keys2);
  const rec2 = await auth2.recovery("acct-1", { mode: "fluxgate", code: "AUTH_INVALID" });
  assert.equal(rec2.reason, "not_signed_in");
  assert.equal(rec2.platformDialog, true);
  assert.equal(keys2.keyExpired, null, "notice dropped with the sign-in");
  auth.dispose();
  auth2.dispose();
});
