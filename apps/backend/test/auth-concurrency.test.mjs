// Controlled-concurrency tests for the desktop auth state machine (integration/fluxgate.ts):
// the background restore retry interleaved with regular refresh, login and logout, late gateway
// responses, refresh-token rotation, staged gateway failures, and retry cancellation.
//
// The scripted gateway rotates refresh tokens like the real one (a used refresh token is revoked;
// reusing it returns 401; /revoke with access-N revokes the session whose refresh token is
// refresh-N) and can hold any request until the test releases it, either before processing it or
// after processing it but before answering (the server already rotated, the client does not know
// yet), so interleavings are deterministic instead of timing-dependent.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/auth-concurrency");

function deferred() {
  let resolve;
  const p = new Promise((r) => { resolve = r; });
  return { p, resolve };
}

const ROUTES = {
  "/api/v1/desktop/me": "me",
  "/api/v1/desktop/studio/catalog": "catalog",
  "/api/v1/desktop/keys/ensure": "ensure",
  "/api/v1/desktop/revoke": "revoke"
};

async function startScriptedGateway() {
  const g = { requests: [], valid: new Set(), issued: 0, fail: {}, holds: {}, user: { id: "u1", username: "Ada", email: "a***@example.test" } };
  g.hold = (name, { after = false } = {}) => {
    const h = { arrived: deferred(), release: deferred(), after };
    (g.holds[name] ||= []).push(h);
    return h;
  };
  g.count = (name) => g.requests.filter((r) => r.name === name).length;
  const issue = () => {
    g.issued += 1;
    const refresh = `refresh-${g.issued}`;
    g.valid.add(refresh);
    return { access_token: `access-${g.issued}`, refresh_token: refresh, access_expires_at: new Date(Date.now() + 3_600_000).toISOString(), session_expires_at: new Date(Date.now() + 86_400_000).toISOString(), user: g.user };
  };
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    const url = new URL(req.url, "http://gw.invalid");
    const name = url.pathname === "/api/v1/desktop/token" ? (body.grant_type === "refresh_token" ? "refresh" : "code") : ROUTES[url.pathname] || "other";
    g.requests.push({ name, body, auth: req.headers.authorization ?? null });
    const hold = g.holds[name]?.shift();
    if (hold && !hold.after) { hold.arrived.resolve(body); await hold.release.p; }
    const mode = typeof g.fail[name] === "function" ? g.fail[name](body) : g.fail[name];
    if (mode === "down") return req.socket.destroy();
    const send = async (data, status = 200) => {
      if (hold?.after) { hold.arrived.resolve(body); await hold.release.p; }
      res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(status < 400 ? { data } : data));
    };
    if (mode === "500") return send({ reason: "INTERNAL" }, 500);
    if (mode === "401") return send({ reason: "DESKTOP_SESSION_REVOKED" }, 401);
    if (name === "code") return send(issue());
    if (name === "refresh") {
      if (!g.valid.has(body.refresh_token)) return send({ reason: "invalid_grant" }, 401);
      g.valid.delete(body.refresh_token);
      return send(issue());
    }
    if (name === "me") return send({ user: g.user });
    if (name === "catalog") return send({ version: "1", enabled: true, platform_text_enabled: true, gateway_base_url: `http://${req.headers.host}`, platform_text: [{ id: "claude-a", protocol: "anthropic", client_kind: "studio_claude", model: "claude-a" }] });
    if (name === "ensure") return send({ key: `key-${g.issued}`, key_id: `kid-${g.issued}` });
    if (name === "revoke") {
      const n = /^Bearer access-(\d+)$/.exec(req.headers.authorization || "")?.[1];
      if (!n) return send({ reason: "unauthorized" }, 401);
      g.valid.delete(`refresh-${n}`);
      return send({ ok: true });
    }
    return send({ error: "not_found" }, 404);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  g.base = `http://127.0.0.1:${server.address().port}`;
  g.close = () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); };
  return g;
}

async function until(fn, ms = 10_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await new Promise((r) => setTimeout(r, 10)); }
  return false;
}

let gw, fx, lines, savedLog;
const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH };

test.before(async () => {
  gw = await startScriptedGateway();
  process.env.FLUXGATE_SITE_ORIGIN = gw.base;
  process.env.SQLITE_PATH = ":memory:";
  await mkdir(generated, { recursive: true });
  const out = path.join(generated, "integration.mjs");
  await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: out, target: "node20", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
  fx = await import(`${pathToFileURL(out).href}?${Date.now()}`);
  fx.setRestoreRetryDelays([40, 80]);
  savedLog = console.log;
  lines = [];
  console.log = (...a) => lines.push(a.join(" "));
});

test.after(async () => {
  console.log = savedLog;
  fx?.cancelRestoreRetry();
  fx?.cancelPendingLogins?.();
  for (const [k, v] of [["FLUXGATE_SITE_ORIGIN", prior.site], ["SQLITE_PATH", prior.sqlite]])
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  await gw?.close();
  await rm(generated, { recursive: true, force: true });
});

const activeRows = async () => (await fx.db.select().from(fx.schema_exports.aiServiceConfigs)).filter((r) => r.isActive && JSON.parse(r.settings || "{}").platform === true).length;
const storedRefresh = () => fx.loadSession()?.refreshToken ?? null;
const logged = (re) => lines.some((l) => re.test(l));

async function login() {
  const started = await fx.startLogin();
  const authorize = new URL(started.authorize_url);
  await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${started.state}&code=ok`);
  return fx.pollLogin(started.state).status;
}

// Clean slate: logged in once (session + active platform row stored), then a simulated restart.
async function storedSessionAfterRestart() {
  gw.fail = {};
  gw.holds = {};
  await fx.logout();
  await fx.lastRevoke();
  assert.equal(await login(), "done");
  assert.equal(await activeRows(), 1);
  fx.simulateRestartForTest();
  lines.length = 0;
}

test("restore and a regular refresh share one refresh request (no rotation race, no 401, session kept)", async () => {
  await storedSessionAfterRestart();
  const before = storedRefresh();
  const refreshesBefore = gw.count("refresh");
  const hold = gw.hold("refresh");
  const restore = fx.restoreStoredSession(0);
  await hold.arrived.p;
  const regular = fx.getAccessToken(); // e.g. an API request needing a token while restore runs
  const regular2 = fx.refreshAccessTokenShared();
  hold.release.resolve();
  const [restored, token, again] = await Promise.all([restore, regular, regular2]);
  assert.equal(restored, true);
  assert.equal(gw.count("refresh") - refreshesBefore, 1, "exactly one refresh request on the rotating token");
  assert.match(token, /^access-/);
  assert.equal(again, true);
  assert.notEqual(storedRefresh(), before, "rotated refresh token was saved");
  assert.ok(gw.valid.has(storedRefresh()), "stored refresh token is the live one");
  assert.equal(fx.getFluxgateStatus().logged_in, true);
  assert.equal(fx.isRestoreRetryPending(), false);
});

test("a superseded refresh never clears the session, even when its late response is a 401 (token rotated elsewhere)", async () => {
  await storedSessionAfterRestart();
  const hold = gw.hold("refresh");
  gw.fail.refresh = "401";
  const pending = fx.refreshAccessTokenShared();
  await hold.arrived.p;
  // Meanwhile the stored session rotated (another flow saved a newer refresh token).
  fx.saveSession({ refreshToken: "refresh-newer", sessionExpiry: new Date(Date.now() + 86_400_000).toISOString() });
  hold.release.resolve();
  assert.equal(await pending, false);
  assert.equal(storedRefresh(), "refresh-newer", "late 401 for the old token did not clear the newer session");
  assert.ok(logged(/refresh-superseded/));
});

test("logout while a restore is in flight: local cleanup completes first, the late success is discarded", async () => {
  await storedSessionAfterRestart();
  const hold = gw.hold("refresh");
  const restore = fx.restoreStoredSession(0);
  await hold.arrived.p;
  await fx.logout(); // resolves although the gateway is still holding the refresh
  assert.equal(fx.loadSession(), null, "session cleared before the gateway answered");
  assert.equal(await activeRows(), 0);
  hold.release.resolve(); // late successful refresh with rotated tokens
  assert.equal(await restore, false);
  await fx.lastRevoke();
  assert.equal(fx.loadSession(), null, "late refresh did not resurrect the session");
  assert.equal(fx.getFluxgateStatus().logged_in, false);
  assert.equal(await activeRows(), 0, "late result did not re-enable platform rows");
  assert.equal(fx.isRestoreRetryPending(), false, "no retry after logout");
  assert.ok(logged(/refresh-superseded/));
});

test("logout while catalog sync is in flight: the late sync cannot re-enable platform rows or save keys", async () => {
  await storedSessionAfterRestart();
  const hold = gw.hold("ensure");
  const restore = fx.restoreStoredSession(0);
  await hold.arrived.p;
  await fx.logout();
  hold.release.resolve();
  assert.equal(await restore, false);
  assert.equal(await activeRows(), 0);
  assert.deepEqual(fx.loadClientKeys(), {}, "late key ensure did not write keys back");
  assert.equal(fx.loadSession(), null);
  assert.ok(logged(/client-key-superseded|catalog-sync-superseded|restore-superseded/));
});

test("offline logout finishes local cleanup and never rejects", async () => {
  await storedSessionAfterRestart(); // no access token in memory, like an offline restart
  gw.fail = { refresh: "down", revoke: "down" };
  await assert.doesNotReject(fx.logout());
  assert.equal(fx.loadSession(), null);
  assert.equal(await activeRows(), 0);
  assert.equal(fx.getFluxgateStatus().logged_in, false);
  assert.equal(await fx.lastRevoke(), false, "best-effort revoke failed quietly");
  assert.ok(logged(/logout-complete/));
  assert.ok(logged(/revoke-failed/));
  // Online logout with a live access token revokes it.
  gw.fail = {};
  assert.equal(await login(), "done");
  const revokes = gw.count("revoke");
  await fx.logout();
  assert.equal(await fx.lastRevoke(), true);
  assert.equal(gw.count("revoke") - revokes, 1);
});

test("login while a restore retry is in flight: the late restore result does not overwrite the login", async () => {
  await storedSessionAfterRestart();
  const holdMe = gw.hold("me");
  const restore = fx.restoreStoredSession(0);
  await holdMe.arrived.p;
  gw.user = { id: "u2", username: "Grace", email: "g***@example.test" };
  assert.equal(await login(), "done");
  const loginRefresh = storedRefresh();
  gw.user = { id: "u1", username: "Ada", email: "a***@example.test" }; // late /me answers as the old user
  holdMe.release.resolve();
  assert.equal(await restore, false);
  assert.equal(fx.getFluxgateStatus().account.id, "u2", "account from the login is kept");
  assert.equal(storedRefresh(), loginRefresh, "session from the login is kept");
  assert.equal(await activeRows(), 1);
  assert.equal(fx.isRestoreRetryPending(), false);
  assert.ok(logged(/restore-superseded/));
});

test("a refresh response that arrives after a login is discarded (no token/session overwrite)", async () => {
  await storedSessionAfterRestart();
  const hold = gw.hold("refresh");
  const late = fx.refreshAccessTokenShared();
  await hold.arrived.p;
  assert.equal(await login(), "done");
  const loginRefresh = storedRefresh();
  const loginToken = await fx.getAccessToken();
  hold.release.resolve();
  assert.equal(await late, true, "superseded refresh reports the current (login) state");
  assert.equal(storedRefresh(), loginRefresh);
  assert.equal(await fx.getAccessToken(), loginToken);
});

test("a pending retry timer is cancelled by login and by logout; cancel also stops an in-flight attempt from rescheduling", async () => {
  await storedSessionAfterRestart();
  gw.fail = { refresh: "down" };
  await fx.restoreStoredSession(0);
  assert.equal(fx.isRestoreRetryPending(), true);
  gw.fail = {};
  assert.equal(await login(), "done");
  assert.equal(fx.isRestoreRetryPending(), false, "login cancels the retry");

  fx.simulateRestartForTest();
  gw.fail = { refresh: "down" };
  await fx.restoreStoredSession(0);
  assert.equal(fx.isRestoreRetryPending(), true);
  await fx.logout();
  assert.equal(fx.isRestoreRetryPending(), false, "logout cancels the retry");
  await fx.lastRevoke();

  await storedSessionAfterRestart();
  const hold = gw.hold("refresh");
  gw.fail = { refresh: "down" };
  const attempt = fx.restoreStoredSession(0);
  await hold.arrived.p;
  fx.cancelRestoreRetry();
  hold.release.resolve();
  assert.equal(await attempt, false);
  assert.equal(fx.isRestoreRetryPending(), false, "cancelled attempt did not reschedule");
  assert.ok(logged(/restore-no-retry.*reason=cancelled/));

  // Concurrent restore calls are serialized into one attempt.
  gw.fail = {};
  const a = fx.restoreStoredSession(0), b = fx.restoreStoredSession(0);
  assert.equal(a, b);
  assert.equal(await a, true);
});

test("staged gateway failures: /me failing, then catalog failing, keep retrying until fully restored", async () => {
  await storedSessionAfterRestart();
  // Offline first: rows get disabled.
  gw.fail = { refresh: "down" };
  await fx.restoreStoredSession(0);
  assert.equal(await activeRows(), 0);
  // Gateway back, token + /me fine, catalog sync failing: degraded (not success), rows stay off.
  gw.fail = { catalog: "500" };
  assert.ok(await until(() => logged(/restore-degraded.*me=true synced=false/)), "sync failure is not success");
  assert.equal(await activeRows(), 0);
  assert.equal(fx.isRestoreRetryPending() || fx.isRestoreInflight(), true, "still retrying after a sync failure");
  // Catalog back, /me failing: the sync re-enables the row, but restore is still degraded and retries.
  gw.fail = { me: "500" };
  assert.ok(await until(() => logged(/restore-degraded.*me=false synced=true/)), "/me failure is not success");
  assert.ok(await until(async () => (await activeRows()) === 1), "sync re-enabled the row without waiting for the hourly poll");
  assert.equal(fx.isRestoreRetryPending() || fx.isRestoreInflight(), true, "still retrying after /me failure");
  // All healthy: the retry restores the platform row well before the hourly catalog poll.
  gw.fail = {};
  assert.ok(await until(() => logged(/restore-complete/)), "restore completes once everything works");
  assert.ok(await until(async () => (await activeRows()) === 1), "platform row re-enabled by the retry");
  assert.equal(fx.isRestoreRetryPending(), false);
  assert.equal(fx.getFluxgateStatus().logged_in, true);
});

test("login: logout while /me is held — the late /me never triggers a catalog sync with the old token or re-enables rows", async () => {
  await storedSessionAfterRestart();
  await fx.logout();
  await fx.lastRevoke();
  assert.equal(await activeRows(), 0);
  const holdMe = gw.hold("me");
  const started = await fx.startLogin();
  const callback = fetch(`${new URL(started.authorize_url).searchParams.get("redirect_uri")}?state=${started.state}&code=ok`);
  const meBody = await holdMe.arrived.p;
  const oldAuth = gw.requests.filter((r) => r.name === "me").at(-1).auth;
  assert.match(oldAuth, /^Bearer access-/);
  const seen = gw.requests.length;
  await fx.logout();
  assert.equal(await activeRows(), 0);
  holdMe.release.resolve();
  await callback;
  await fx.lastRevoke();
  assert.equal(fx.pollLogin(started.state).status, "failed", "superseded login reports failure");
  const after = gw.requests.slice(seen);
  assert.deepEqual(after.filter((r) => r.name === "catalog" || r.name === "ensure"), [], "no catalog/key request after logout");
  assert.equal(gw.requests.filter((r) => (r.name === "catalog" || r.name === "ensure") && r.auth === oldAuth).length, 0, "old token never used for sync");
  assert.equal(await activeRows(), 0, "platform rows stay disabled");
  assert.deepEqual(fx.loadClientKeys(), {});
  assert.equal(fx.loadSession(), null);
  assert.equal(fx.getFluxgateStatus().logged_in, false);
  assert.ok(logged(/login-superseded.*stage=me/));
  void meBody;
});

test("handoff: logout while /me is held — no catalog sync with the old token, rows stay disabled", async () => {
  await storedSessionAfterRestart();
  await fx.logout();
  await fx.lastRevoke();
  const holdMe = gw.hold("me");
  const redeem = fx.redeemHandoffCode("handoff-code-1");
  await holdMe.arrived.p;
  const seen = gw.requests.length;
  await fx.logout();
  holdMe.release.resolve();
  const result = await redeem;
  await fx.lastRevoke();
  assert.equal(result.ok, false);
  assert.deepEqual(gw.requests.slice(seen).filter((r) => r.name === "catalog" || r.name === "ensure"), []);
  assert.equal(await activeRows(), 0);
  assert.equal(fx.loadSession(), null);
});

test("offline-token logout during an in-flight refresh: the revoke waits for the rotation and revokes the live token", async () => {
  await storedSessionAfterRestart(); // no access token in memory: logout must revoke via the session
  const captured = storedRefresh();
  // The server rotates the refresh token, but its answer is held: the client still only knows `captured`.
  const hold = gw.hold("refresh", { after: true });
  const inflight = fx.getAccessToken();
  await hold.arrived.p;
  const live = `refresh-${gw.issued}`;
  assert.notEqual(live, captured);
  assert.ok(gw.valid.has(live) && !gw.valid.has(captured), "server already rotated");
  const refreshes = gw.count("refresh"), revokes = gw.count("revoke");
  await fx.logout();
  assert.equal(fx.loadSession(), null, "local cleanup did not wait for the gateway");
  // The revoke must not race the rotation with the stale refresh token.
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(gw.count("refresh"), refreshes, "no second refresh with the rotated-away token");
  hold.release.resolve();
  await inflight;
  assert.equal(await fx.lastRevoke(), true, "server-side revoke succeeded");
  const revoke = gw.requests.filter((r) => r.name === "revoke").slice(revokes);
  assert.equal(revoke.length, 1);
  assert.equal(revoke[0].auth, `Bearer access-${live.slice("refresh-".length)}`, "revoked the token issued by the live rotation");
  assert.equal(gw.valid.has(live), false, "the live session is revoked on the server");
  assert.equal(fx.loadSession(), null, "late refresh did not resurrect the session");
  assert.equal(await activeRows(), 0);
  assert.ok(logged(/revoke-after-inflight-refresh/));
});

test("an old generation's refresh finally does not clear the newer generation's single-flight", async () => {
  await storedSessionAfterRestart();
  const holdA = gw.hold("refresh");
  const pA = fx.refreshAccessTokenShared();
  await holdA.arrived.p;
  await fx.logout();
  assert.equal(await login(), "done");
  const holdB = gw.hold("refresh");
  const pB = fx.refreshAccessTokenShared();
  assert.notEqual(pA, pB, "a new generation never joins the old flight");
  await holdB.arrived.p;
  holdA.release.resolve();
  await pA;
  assert.equal(fx.refreshAccessTokenShared(), pB, "old flight's finally left the newer flight in place");
  const refreshes = gw.count("refresh");
  holdB.release.resolve();
  assert.equal(await pB, true);
  assert.equal(gw.count("refresh"), refreshes, "no duplicate refresh on the rotating token");
  assert.ok(gw.valid.has(storedRefresh()), "stored refresh token is the live one");
  assert.equal(fx.getFluxgateStatus().logged_in, true);
  await fx.lastRevoke();
});
