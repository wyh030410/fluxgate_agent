// The workbench key ran out (sleep / offline) and the desktop access token also needs a refresh. The
// desktop refresh (integration/fluxgate.ts refreshAccessToken) ends the sign-in only on a 401 (it clears
// the session and the account); offline, timeouts and 5xx leave the user signed in. The workbench key
// manager used to record every "no access token" as not_signed_in, so a temporary refresh failure showed
// the sign-in card. These tests run the real login + refresh against a synthetic gateway, the production
// key wiring and WorkbenchAuthManager.resolve/overview, and render the chat and Settings cards from the
// shipped SPA bundle.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadSpaCards } from "./helpers/spa-cards.mjs";

const generated = path.resolve("test/.generated/workbench-key-refresh");
const HOUR = 3600e3;

/** Synthetic Fluxgate gateway. fail.refresh / fail.issue: "down" (connection dropped), "500", "401". */
async function startGateway() {
  const g = { n: 0, fail: {}, count: {} };
  const user = { id: 7, username: "Ada", email: "a***@example.test" };
  const tokens = () => {
    g.n += 1;
    // Short access-token lifetime (< the 60 s refresh margin) so every getAccessToken() refreshes.
    return { access_token: `access-${g.n}`, refresh_token: `refresh-${g.n}`, access_expires_at: new Date(Date.now() + 30e3).toISOString(), session_expires_at: new Date(Date.now() + 24 * HOUR).toISOString(), user };
  };
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const p = new URL(req.url, "http://gw.invalid").pathname;
    const name = p === "/api/v1/desktop/token" ? (body.grant_type === "refresh_token" ? "refresh" : "code") : p === "/api/v1/desktop/workbench/keys" ? "issue" : p;
    g.count[name] = (g.count[name] ?? 0) + 1;
    const send = (status, payload) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(payload)); };
    const mode = g.fail[name];
    if (mode === "down") return req.socket.destroy();
    if (mode === "500") return send(500, { success: false, reason: "DESKTOP_INTERNAL_ERROR", message: "internal error" });
    if (mode === "401") return send(401, { success: false, reason: "DESKTOP_SESSION_REVOKED", error: "invalid_grant", message: "refresh token is invalid or the desktop session has ended" });
    if (name === "code" || name === "refresh") return send(200, { success: true, data: tokens() });
    if (name === "/api/v1/desktop/me") return send(200, { success: true, data: { user } });
    if (name === "/api/v1/desktop/studio/catalog") return send(200, { success: true, data: { version: "1", enabled: true, platform_text_enabled: true, gateway_base_url: `http://${req.headers.host}`, platform_text: [{ id: "claude-a", protocol: "anthropic", client_kind: "studio_claude", model: "claude-a" }] } });
    if (name === "/api/v1/desktop/keys/ensure") return send(200, { success: true, data: { key: `key-${g.n}`, key_id: `kid-${g.n}`, client_kind: "studio_claude" } });
    if (name === "issue") {
      const now = Date.now();
      return send(200, { success: true, data: { key: `wk-${g.n}`, key_id: `${100 + g.n}`, user_id: 7, purpose: "model_gateway", audience: "fluxgate-gateway:workbench", issued_at: new Date(now).toISOString(), expires_at: new Date(now + 12 * HOUR).toISOString(), models: [] } });
    }
    return send(404, { success: false, reason: "NOT_FOUND" });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  g.base = `http://127.0.0.1:${server.address().port}`;
  g.close = () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); };
  return g;
}

let gw, fx, cards, savedLog;
const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH, dev: process.env.FLUXGATE_WORKBENCH_DEV_GATEWAY };

test.before(async () => {
  gw = await startGateway();
  process.env.FLUXGATE_SITE_ORIGIN = gw.base;
  process.env.SQLITE_PATH = ":memory:";
  delete process.env.FLUXGATE_WORKBENCH_DEV_GATEWAY;
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const out = path.join(generated, "bundle.mjs");
  await build({ entryPoints: ["test/workbench-key-refresh-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: out, target: "node20", external: ["better-sqlite3", "dotenv"], packages: "external", logLevel: "error" });
  fx = await import(`${pathToFileURL(out).href}?${Date.now()}`);
  cards = await loadSpaCards();
  savedLog = console.log;
  console.log = () => {};
});

test.after(async () => {
  console.log = savedLog;
  fx?.cancelRestoreRetry?.();
  fx?.cancelPendingLogins?.();
  for (const [k, v] of [["FLUXGATE_SITE_ORIGIN", prior.site], ["SQLITE_PATH", prior.sqlite], ["FLUXGATE_WORKBENCH_DEV_GATEWAY", prior.dev]])
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  await gw?.close();
  await rm(generated, { recursive: true, force: true });
});

async function login() {
  const started = await fx.startLogin();
  const authorize = new URL(started.authorize_url);
  await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${started.state}&code=ok`);
  return fx.pollLogin(started.state).status;
}

/**
 * Signed in, then the laptop slept: the workbench key expired by the clock and the desktop access token
 * is due for a refresh. Uses the production key wiring and auth manager.
 */
async function signedInAfterSleep() {
  gw.fail = {};
  if (!fx.getFluxgateStatus().logged_in) assert.equal(await login(), "done");
  assert.equal(fx.getFluxgateStatus().logged_in, true);
  const keys = fx.createFluxgateWorkbenchKeyManager({ getAccessToken: fx.getAccessToken, getFluxgateStatus: fx.getFluxgateStatus, getGatewayBase: fx.getGatewayBase, installationId: () => "install-1" }, { tickMs: 0 });
  const now = Date.now();
  keys.grant = { keyId: "99", key: "wk-old", userId: 7, issuedAt: new Date(now - 13 * HOUR).toISOString(), expiresAt: new Date(now - HOUR).toISOString(), renewAfter: null, models: [], smallModelForNonClaude: null, group: null };
  const auth = new fx.WorkbenchAuthManager({ fluxgateKeys: keys, dataRoot: generated, official: { isLoggedIn: async () => false } });
  return { keys, auth };
}
async function resolveError(auth) {
  try {
    await auth.resolve("fluxgate", { accountId: "fluxgate:7", model: null });
  } catch (err) {
    return err;
  }
  assert.fail("resolve should have failed");
}
const fluxgateStatus = async (auth) => (await auth.overview("fluxgate:7", "fluxgate")).modes.find((m) => m.mode === "fluxgate");

for (const [label, mode] of [["offline (connection dropped)", "down"], ["gateway 5xx", "500"]]) {
  test(`expired key + access-token refresh ${label}: stays signed in, key-expired/network card, no sign-in prompt`, async () => {
    const { keys, auth } = await signedInAfterSleep();
    gw.fail.refresh = mode;
    const refreshes = gw.count.refresh ?? 0;

    const err = await resolveError(auth); // next message starts the engine
    assert.ok((gw.count.refresh ?? 0) > refreshes, "the real access-token refresh ran");
    assert.equal(fx.getFluxgateStatus().logged_in, true, "temporary refresh failure keeps the sign-in");
    assert.ok(fx.loadSession(), "stored session kept");
    assert.equal(err.code, "NETWORK_ERROR");
    assert.equal(err.hint, "workbench_key_expired_offline");

    const card = cards.chatCard(err);
    assert.equal(card.title, "网络连接失败");
    assert.match(card.reason, /工作台密钥已过期/);
    assert.match(card.reason, /无需重新登录/);
    assert.ok(!["login", "relogin"].includes(card.action), `button ${card.action}`);
    assert.equal(card.button, "网络诊断");

    const st = await fluxgateStatus(auth);
    await keys.issuing;
    assert.equal(st.reason, "workbench_key_expired_offline");
    assert.equal(cards.settingsLine(st), "密钥已过期，等待网络恢复后重新连接");
    auth.dispose();
  });
}

test("back online after a temporary refresh failure: next message refreshes and re-issues, no new sign-in", async () => {
  const { keys, auth } = await signedInAfterSleep();
  gw.fail.refresh = "down";
  await resolveError(auth);
  const logins = gw.count.code ?? 0;
  gw.fail = {};
  const ok = await auth.resolve("fluxgate", { accountId: "fluxgate:7", model: null });
  assert.match(ok.credential.token, /^wk-\d+$/);
  assert.equal(gw.count.code ?? 0, logins, "no new authorization-code sign-in");
  assert.equal(keys.keyExpired, null);
  const st = await fluxgateStatus(auth);
  assert.equal(st.ready, true);
  assert.equal(cards.settingsLine(st), "已连接");
  auth.dispose();
});

test("access-token refresh answered 401 (session ended): signed out, sign-in card", async () => {
  const { auth } = await signedInAfterSleep();
  gw.fail.refresh = "401";
  const err = await resolveError(auth);
  assert.equal(fx.getFluxgateStatus().logged_in, false, "401 ends the desktop session");
  assert.equal(fx.loadSession(), null);
  assert.equal(err.code, "AUTH_REQUIRED");
  assert.equal(err.hint, "not_signed_in");
  const card = cards.chatCard(err);
  assert.equal(card.title, "需要登录");
  assert.equal(card.button, "登录");
  const st = await fluxgateStatus(auth);
  assert.equal(cards.settingsLine(st), "未登录");
  auth.dispose();
});
