// QA r3 D8: a short gateway outage (5xx / unreachable) at start-up made a signed-in profile look
// signed out (integration/status logged_in:false -> Sign up / Log in page), and when the background
// retry restored the session the UI stayed on that page because nothing re-read the status.
// Backend: integration/status says `restoring: true` while a stored session is being restored.
// Frontend (tools/media-retire/login-recovery-edits.json): re-poll while restoring, hold the splash
// for up to 15 s instead of the welcome page, enter home once restored. Both are exercised here.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const generated = path.resolve("test/.generated/login-restore-status");
const until = async (fn, ms = 10_000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await new Promise((r) => setTimeout(r, 25)); } return false; };

// In front of the mock gateway: "up" forwards, "502" answers every /api call with 502, "401" rejects the refresh token.
async function startFlakyProxy(target) {
  const state = { mode: "up" };
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    if (state.mode === "502") { res.writeHead(502, { "content-type": "application/json" }); return res.end("{}"); }
    if (state.mode === "401" && req.url.startsWith("/api/v1/desktop/token")) { res.writeHead(401, { "content-type": "application/json" }); return res.end(JSON.stringify({ reason: "DESKTOP_SESSION_REVOKED" })); }
    const upstream = await fetch(`${target}${req.url}`, { method: req.method, headers: { "content-type": "application/json", host: req.headers.host }, body: body || undefined });
    res.writeHead(upstream.status, { "content-type": "application/json" });
    res.end(await upstream.text());
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { state, base: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); } };
}

test("integration/status reports restoring while a stored session waits for the gateway", { timeout: 60_000 }, async () => {
  const gateway = await startMockGateway();
  const proxy = await startFlakyProxy(gateway.base);
  const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH };
  const saved = console.log;
  let integration;
  try {
    process.env.FLUXGATE_SITE_ORIGIN = proxy.base;
    process.env.SQLITE_PATH = ":memory:";
    await mkdir(generated, { recursive: true });
    const out = path.join(generated, "integration.mjs");
    await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: out, target: "node20", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
    integration = await import(`${pathToFileURL(out).href}?${Date.now()}`);
    console.log = () => {};
    assert.equal(integration.getFluxgateStatus().restoring, false, "no session: not restoring");
    const login = await integration.startLogin();
    const authorize = new URL(login.authorize_url);
    await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${login.state}&code=ok`);
    assert.equal(integration.pollLogin(login.state).status, "done");
    assert.deepEqual([integration.getFluxgateStatus().logged_in, integration.getFluxgateStatus().restoring], [true, false]);

    // restart while the gateway answers 502: not signed in yet, but restoring (not "signed out")
    integration.setRestoreRetryDelays([150, 300]);
    proxy.state.mode = "502";
    integration.simulateRestartForTest();
    await integration.tryRestoreSession();
    let st = integration.getFluxgateStatus();
    assert.equal(st.logged_in, false);
    assert.equal(st.restoring, true, "a transient failure is reported as restoring");

    // gateway back: the retry restores, restoring clears
    proxy.state.mode = "up";
    assert.ok(await until(() => integration.getFluxgateStatus().logged_in), "restored by the retry");
    assert.equal(integration.getFluxgateStatus().restoring, false);

    // a rejected session (401) is a real sign-out: not restoring
    proxy.state.mode = "401";
    integration.simulateRestartForTest();
    await integration.tryRestoreSession();
    st = integration.getFluxgateStatus();
    assert.deepEqual([st.logged_in, st.restoring], [false, false], "revoked session shows the sign-in page");
  } finally {
    console.log = saved;
    integration?.cancelRestoreRetry();
    for (const [k, v] of [["FLUXGATE_SITE_ORIGIN", prior.site], ["SQLITE_PATH", prior.sqlite]])
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    integration?.cancelPendingLogins?.();
    await proxy.close();
    await gateway.close();
    await rm(generated, { recursive: true, force: true });
  }
});

// ---- frontend: run the patched code straight out of the shipped bundle ----------------------------
const bundle = fs.readFileSync(path.resolve("../frontend/prebuilt/_nuxt/qfC2JFMx.js"), "utf8");
function slice(startMarker, endMarker) {
  const a = bundle.indexOf(startMarker);
  assert.ok(a >= 0, `marker not found: ${startMarker}`);
  const b = bundle.indexOf(endMarker, a);
  assert.ok(b > a, `end marker not found: ${endMarker}`);
  return bundle.slice(a, b + endMarker.length);
}

test("splash decision: restoring holds the splash, signed in enters home, otherwise the welcome page", () => {
  const IW = vm.runInNewContext(`(${slice("function IW(e){", '"wait-status"}').replace("function IW", "function")})`);
  assert.equal(IW({ statusLoaded: true, loggedIn: false, statusWaitTimedOut: true, skippedWelcome: false, restoring: true }), "wait-status");
  assert.equal(IW({ statusLoaded: true, loggedIn: true, statusWaitTimedOut: true, skippedWelcome: false, restoring: false }), "enter-home");
  assert.equal(IW({ statusLoaded: true, loggedIn: false, statusWaitTimedOut: true, skippedWelcome: false, restoring: false }), "show-welcome");
  assert.equal(IW({ statusLoaded: true, loggedIn: false, statusWaitTimedOut: false, skippedWelcome: true, restoring: true }), "enter-home", "offline entry still works");
  assert.match(bundle, /Oe\(\[E,a,s,P,j,__fgHold\],\(\)=>\{ie\(\)\}\)/, "the splash re-decides when the hold ends");
});

test("status polling: while restoring the status is re-read until signed in, then overview and plans load", async () => {
  const code = slice("const __fgHold=L(!1)", "__fgPolls>0&&__fgRestoring({restoring:!0})}}");
  const responses = [{ logged_in: false, restoring: true }, { logged_in: false, restoring: true }, { logged_in: true, restoring: false, account: { id: 1 } }];
  const calls = { status: 0, overview: 0, plans: 0 };
  const timers = [];
  const ctx = {
    L: (v) => ({ value: v }),
    pa: { value: false }, Tm: { value: null }, Vf: { value: false }, qf: { value: false }, ud: { value: false }, wo: { value: false }, ko: { value: null }, pd: { value: false }, fd: true,
    xe: { get: async () => { calls.status++; return responses[Math.min(calls.status - 1, responses.length - 1)]; } },
    Em: async () => { calls.overview++; }, bu: async () => { calls.plans++; },
    Date, Math, Promise,
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, clearTimeout: () => {}
  };
  vm.runInNewContext(`${code};this.xm=xm;this.hold=__fgHold;`, ctx);
  await ctx.xm();
  assert.equal(ctx.pa.value, false);
  assert.equal(ctx.pd.value, false, "no session-expired dialog for a restore in progress");
  assert.equal(ctx.hold.value, true, "splash held while restoring (within 15 s of start)");
  const poll = () => { const i = timers.findIndex((t) => t.ms === 2000); assert.ok(i >= 0, "a 2 s re-poll is scheduled"); return timers.splice(i, 1)[0].fn(); };
  await poll();
  assert.equal(calls.status, 2);
  await poll();
  assert.equal(calls.status, 3);
  assert.equal(ctx.pa.value, true, "UI state flips to signed in");
  assert.equal(ctx.hold.value, false);
  assert.deepEqual([calls.overview, calls.plans], [1, 1], "overview and plans load after the restore");
  assert.ok(!timers.some((t) => t.ms === 2000), "polling stops once signed in");
});
