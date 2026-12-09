// A signed-in user whose workbench key ran out by the local clock (laptop asleep / long offline) used to
// get the chat card "需要登录：当前没有登录账号。登录后再试。" with a 登录 button: the local-expiry branches
// dropped the key without recording why, and DefaultAuthResolver.resolve threw AUTH_REQUIRED for every
// key status reason. These tests drive the real key client/manager and WorkbenchAuthManager.resolve with
// synthetic gateway answers and a controllable clock, then render what the shipped SPA shows: the chat
// error card (WorkbenchErrorCard: errors[code] + errorHints[hint] + registry action button) and the
// Settings provider status line, using the strings and registry inside the prebuilt bundle itself.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/workbench-key-local-expiry");
const SPA_BUNDLE = path.resolve("../frontend/prebuilt/_nuxt/qfC2JFMx.js");
let mod;
let spa;

/** The JSON object `"key":{firstEntry...}` in the SPA bundle (first occurrence = zh-CN locale). */
function objectAt(src, key, firstEntry) {
  const at = src.indexOf(`"${key}":{${firstEntry}`);
  assert.ok(at >= 0, `"${key}" table not found in SPA bundle`);
  const start = at + key.length + 3;
  let depth = 0, inStr = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (inStr) { if (ch === "\\") i++; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return JSON.parse(src.slice(start, i + 1));
  }
  throw new Error(`unbalanced "${key}" table`);
}

test.before(async () => {
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "bundle.mjs");
  await build({ entryPoints: ["test/workbench-key-local-expiry-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);

  const src = await readFile(SPA_BUNDLE, "utf8");
  const statusList = src.match(/s=(\["not_signed_in"[^\]]*\])/);
  const providerStatus = src.match(/providerStatus:\{(signedOut:"[^"]*"(?:,[A-Za-z_]+:"[^"]*")*)\}/);
  spa = {
    errors: objectAt(src, "errors", '"AUTH_REQUIRED":{"title"'),
    hints: objectAt(src, "errorHints", '"managed_settings_override"'),
    labels: objectAt(src, "recovery", '"none":""'),
    actionOf(code) {
      const m = src.match(new RegExp(`[{,]${code}:\\{http:\\d+,retryable:!?[01],action:"([a-z_]+)"`));
      assert.ok(m, `SPA error registry has no entry for ${code}`);
      return m[1];
    },
    settingsReasons: JSON.parse(statusList[1]),
    providerStatus: Object.fromEntries(providerStatus[1].split(/,(?=[A-Za-z_]+:")/).map((kv) => { const i = kv.indexOf(":"); return [kv.slice(0, i), JSON.parse(kv.slice(i + 1))]; }))
  };
});
test.after(() => rm(generated, { recursive: true, force: true }));

/** What WorkbenchErrorCard renders (zh-CN) for an error item, per the SPA's own logic. */
function chatCard({ code, hint }) {
  const e = spa.errors[code];
  const action = spa.actionOf(code);
  return {
    title: e?.title ?? code,
    reason: (hint && spa.hints[hint]) || e?.reason,
    next: e?.next ?? "",
    button: action === "none" ? null : spa.labels[action],
    action
  };
}
/** What the Settings provider card shows (zh-CN) for the fluxgate status. */
function settingsLine(status) {
  if (status.ready) return spa.providerStatus.connected;
  const key = status.reason && spa.settingsReasons.includes(status.reason) ? status.reason : "signedOut";
  return spa.providerStatus[key];
}

const HOUR = 3600e3;
const SESSION_BODY = { success: false, reason: "DESKTOP_TOKEN_EXPIRED", error: "invalid_token", message: "desktop access token has expired" };

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}
function grantBody(keyId = "43") {
  const now = Date.now();
  return {
    success: true, message: "",
    data: {
      key: `wk-new-${keyId}`, key_id: keyId, user_id: 7, purpose: "model_gateway", audience: "fluxgate-gateway:workbench",
      issued_at: new Date(now).toISOString(), expires_at: new Date(now + 12 * HOUR).toISOString(), models: []
    }
  };
}

/** Gateway double: `mode` is "offline" (fetch throws), "online" (issue returns a fresh key) or "session_invalid". */
function gateway(initial) {
  const g = { mode: initial, calls: [] };
  g.client = new mod.FluxgateWorkbenchKeyClient({
    baseUrl: () => "http://127.0.0.1:9",
    packaged: false,
    fetch: async (url) => {
      const p = new URL(String(url)).pathname;
      g.calls.push(p);
      if (g.mode === "offline") throw new TypeError("fetch failed");
      if (g.mode === "session_invalid") return json(401, SESSION_BODY);
      if (p === "/api/v1/desktop/workbench/keys") return json(200, grantBody());
      if (p === "/api/v1/desktop/workbench/keys/renew") return json(200, { success: true, data: { key_id: "42", expires_at: new Date(Date.now() + 12 * HOUR).toISOString() } });
      return json(404, { success: false, reason: "NOT_FOUND" });
    }
  });
  return g;
}

/** Signed in as user 7 with a key that expires one hour from now; `clock.t` is the manager's clock. */
function setup(mode) {
  const sess = { signedIn: true };
  const session = {
    accessToken: async () => (sess.signedIn ? "desktop-access-token" : null),
    account: async () => (sess.signedIn ? { id: 7, emailMasked: "u***@example.com" } : null)
  };
  const gw = gateway(mode);
  const clock = { t: Date.now() };
  const keys = new mod.FluxgateWorkbenchKeyManager({ client: gw.client, session, installId: () => "install-1", tickMs: 0, now: () => clock.t });
  keys.grant = { keyId: "42", key: "wk-old", userId: 7, issuedAt: new Date(clock.t - HOUR).toISOString(), expiresAt: new Date(clock.t + HOUR).toISOString(), renewAfter: null, models: [], smallModelForNonClaude: null, group: null };
  const events = [];
  keys.onEvent((e) => events.push(e.type));
  const auth = new mod.WorkbenchAuthManager({ fluxgateKeys: keys, dataRoot: generated, official: { isLoggedIn: async () => false } });
  const sleep = (ms) => { clock.t += ms; };
  return { sess, gw, clock, keys, auth, events, sleep };
}

async function resolveError(auth) {
  try {
    await auth.resolve("fluxgate", { accountId: "fluxgate:7", model: null });
  } catch (err) {
    return err;
  }
  assert.fail("resolve should have failed");
}
async function settingsStatus(auth) {
  const overview = await auth.overview("fluxgate:7", "fluxgate");
  return overview.modes.find((m) => m.mode === "fluxgate");
}

test("asleep past expiry, still offline: key-expired + network card with a non-login button; still signed in", async () => {
  const { sess, keys, auth, events, sleep } = setup("offline");
  sleep(3 * HOUR); // laptop asleep; the key's expiry passes by the local clock

  const err = await resolveError(auth); // the next message starts the engine
  assert.equal(err.code, "NETWORK_ERROR");
  assert.equal(err.hint, "workbench_key_expired_offline");
  assert.equal(sess.signedIn, true);
  assert.equal(keys.blocked, null);
  assert.equal(keys.keyExpired?.error.reason, "local_clock");
  assert.deepEqual(events, ["expired"]);

  const card = chatCard(err);
  assert.equal(card.title, "网络连接失败");
  assert.match(card.reason, /工作台密钥已过期/);
  assert.match(card.reason, /无需重新登录/);
  assert.doesNotMatch(card.reason, /没有登录账号/);
  assert.ok(!["login", "relogin"].includes(card.action), `button action ${card.action}`);
  assert.equal(card.button, "网络诊断"); // opens Settings > workbench, where the Fluxgate card reconnects

  const st = await settingsStatus(auth);
  await keys.issuing;
  assert.equal(st.ready, false);
  assert.equal(st.reason, "workbench_key_expired_offline");
  assert.equal(st.identity, "u***@example.com");
  assert.equal(settingsLine(st), "密钥已过期，等待网络恢复后重新连接");
  auth.dispose();
});

test("offline then back online: the next message re-issues a key silently", async () => {
  const { gw, keys, auth, sleep } = setup("offline");
  sleep(3 * HOUR);
  await resolveError(auth);
  gw.mode = "online";
  const ok = await auth.resolve("fluxgate", { accountId: "fluxgate:7", model: null });
  assert.equal(ok.credential.token, "wk-new-43");
  assert.equal(keys.keyExpired, null, "notice cleared by the new key");
  assert.equal(keys.lastError, null);
  const st = await settingsStatus(auth);
  assert.equal(st.ready, true);
  assert.equal(settingsLine(st), "已连接");
  auth.dispose();
});

test("asleep past expiry, online: silent re-issue, no card, no sign-in", async () => {
  const { sess, gw, keys, auth, events, sleep } = setup("online");
  sleep(3 * HOUR);
  const ok = await auth.resolve("fluxgate", { accountId: "fluxgate:7", model: null });
  assert.equal(ok.credential.token, "wk-new-43");
  assert.deepEqual(events, ["expired", "issued"]);
  assert.ok(gw.calls.includes("/api/v1/desktop/workbench/keys"));
  assert.equal(keys.keyExpired, null);
  assert.equal(sess.signedIn, true);
  auth.dispose();
});

test("wake-up tick finds the key expired: Settings says key expired, not signed out", async () => {
  const { keys, auth, sleep } = setup("offline");
  sleep(3 * HOUR);
  await keys.tick(); // background timer right after wake-up
  assert.equal(keys.grant, null);
  assert.equal(keys.keyExpired?.error.reason, "local_clock");
  const first = await settingsStatus(auth); // kicks a background re-issue (offline)
  assert.equal(first.reason, "workbench_key_expired");
  assert.equal(settingsLine(first), "密钥已过期，等待重新连接");
  await keys.issuing;
  const second = await settingsStatus(auth);
  assert.equal(second.reason, "workbench_key_expired_offline");
  auth.dispose();
});

test("keyproxy: an expired key while offline is a retryable credential error, not 'signed out'", async () => {
  const { auth, sleep } = setup("offline");
  sleep(3 * HOUR);
  const resolveCredential = mod.credentialResolverFromAuth(auth);
  await assert.rejects(resolveCredential({ mode: "fluxgate", accountId: "fluxgate:7" }), (err) => err.code === "NETWORK_ERROR");
  auth.dispose();
});

test("really signed out: still the sign-in card", async () => {
  const { sess, auth, sleep } = setup("offline");
  sleep(3 * HOUR);
  sess.signedIn = false;
  const err = await resolveError(auth);
  assert.equal(err.code, "AUTH_REQUIRED");
  assert.equal(err.hint, "not_signed_in");
  const card = chatCard(err);
  assert.equal(card.title, "需要登录");
  assert.equal(card.button, "登录");
  const st = await settingsStatus(auth);
  assert.equal(settingsLine(st), "未登录");
  auth.dispose();
});

test("desktop session rejected by the gateway (401): still asks to sign in", async () => {
  const { auth, sleep } = setup("session_invalid");
  sleep(3 * HOUR);
  const err = await resolveError(auth);
  assert.equal(err.code, "AUTH_REQUIRED");
  assert.equal(err.hint, "fluxgate_session_invalid");
  assert.equal(chatCard(err).button, "登录");
  auth.dispose();
});

test("SPA bundle: every non-login reason the resolver can emit has card copy and a non-login button", () => {
  for (const [hint, code] of [["workbench_key_expired_offline", "NETWORK_ERROR"], ["network_error", "NETWORK_ERROR"], ["workbench_key_expired", "UPSTREAM_ERROR"], ["workbench_key_unavailable", "UPSTREAM_ERROR"]]) {
    assert.ok(spa.hints[hint], `errorHints.${hint} missing`);
    assert.doesNotMatch(spa.hints[hint], /没有登录账号/);
    assert.ok(!["login", "relogin"].includes(spa.actionOf(code)), `${code} -> ${spa.actionOf(code)}`);
  }
  for (const reason of ["workbench_key_expired", "workbench_key_expired_offline", "network_error"]) {
    assert.ok(spa.settingsReasons.includes(reason), `Settings does not render ${reason}`);
    assert.ok(spa.providerStatus[reason], `providerStatus.${reason} missing`);
  }
});
