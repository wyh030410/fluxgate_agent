// QA f783566 F3: a gateway that comes back is noticed quickly. The restore backoff is capped at 60 s
// with jitter, and retryRestoreNow() (network back, window focus, user retry) starts the pending
// retry at once without letting triggers turn into a burst of gateway requests.
// Loopback mock gateway behind a proxy that can drop connections; synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const generated = path.resolve("test/.generated/restore-retry-now");

async function startFlakyProxy(target) {
  const state = { mode: "up", refreshes: 0 };
  const server = createServer(async (req, res) => {
    if (req.url.startsWith("/api/v1/desktop/token")) state.refreshes++;
    if (state.mode === "down") return req.socket.destroy();
    let body = "";
    for await (const chunk of req) body += chunk;
    const upstream = await fetch(`${target}${req.url}`, { method: req.method, headers: { "content-type": "application/json", host: req.headers.host, ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: body || undefined });
    res.writeHead(upstream.status, { "content-type": "application/json" });
    res.end(await upstream.text());
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { state, base: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); } };
}
async function until(fn, ms = 10_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await new Promise((r) => setTimeout(r, 20)); }
  return false;
}

let integration;
test.before(async () => {
  await mkdir(generated, { recursive: true });
  const out = path.join(generated, "integration.mjs");
  await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: out, target: "node20", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
  process.env.SQLITE_PATH = ":memory:";
});
test.after(() => rm(generated, { recursive: true, force: true }));

test("backoff: 5 s, 15 s, 30 s, then 60 s at most, each shortened by up to 20 % at random", async () => {
  const proxyless = await import(`${pathToFileURL(path.join(generated, "integration.mjs")).href}?delays`);
  proxyless.setRestoreRetryRandom(() => 0);
  assert.deepEqual([1, 2, 3, 4, 5, 9, 50].map((a) => proxyless.restoreRetryDelayMs(a)), [5000, 15000, 30000, 60000, 60000, 60000, 60000]);
  proxyless.setRestoreRetryRandom(() => 1);
  assert.deepEqual([1, 4, 50].map((a) => proxyless.restoreRetryDelayMs(a)), [4000, 48000, 48000]);
  proxyless.setRestoreRetryRandom(Math.random);
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const d = proxyless.restoreRetryDelayMs(10);
    assert.ok(d >= 48000 && d <= 60000, `jittered delay ${d} within 48..60 s`);
    seen.add(d);
  }
  assert.ok(seen.size > 20, "delays differ between installations / attempts");
});

test("network back / focus / retry start the pending restore at once; concurrent triggers send one refresh", { timeout: 60_000 }, async () => {
  const gateway = await startMockGateway();
  const proxy = await startFlakyProxy(gateway.base);
  const prior = process.env.FLUXGATE_SITE_ORIGIN;
  const saved = console.log;
  const lines = [];
  try {
    process.env.FLUXGATE_SITE_ORIGIN = proxy.base;
    integration = await import(`${pathToFileURL(path.join(generated, "integration.mjs")).href}?now`);
    console.log = (...a) => lines.push(a.join(" "));
    const login = await integration.startLogin();
    const authorize = new URL(login.authorize_url);
    await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${login.state}&code=ok`);
    assert.equal(integration.pollLogin(login.state).status, "done");

    assert.equal(integration.retryRestoreNow("focus").reason, "not-restoring", "signed in: nothing to retry");

    // Restart while the gateway is down: the restore fails and a (long) retry is scheduled.
    integration.setRestoreRetryDelays([60_000]);
    integration.setRestoreNowMinGap(300);
    proxy.state.mode = "down";
    integration.simulateRestartForTest();
    await integration.tryRestoreSession();
    assert.equal(integration.getFluxgateStatus().restoring, true);
    assert.equal(integration.isRestoreRetryPending(), true);

    // Still down: right after a failed attempt a trigger is "too soon"; later one attempt runs and the
    // backoff continues (still capped).
    assert.equal(integration.retryRestoreNow("online").reason, "too-soon");
    // Focus / network back wait longer than the user's retry button.
    integration.setRestoreNowMinGap(100, 600);
    await new Promise((r) => setTimeout(r, 250));
    assert.equal(integration.retryRestoreNow("focus").reason, "too-soon", "focus waits the longer gap");
    assert.equal(integration.retryRestoreNow("user").started, true, "the retry button may go after the short gap");
    assert.ok(await until(() => !integration.isRestoreInflight() && integration.isRestoreRetryPending()), "failed attempt reschedules");
    integration.setRestoreNowMinGap(300);
    await new Promise((r) => setTimeout(r, 350));
    proxy.state.refreshes = 0;
    const burst = Array.from({ length: 20 }, (_, i) => integration.retryRestoreNow(i % 2 ? "focus" : "online"));
    assert.equal(burst.filter((r) => r.started).length, 1, "20 concurrent triggers start one attempt");
    assert.ok(burst.slice(1).every((r) => r.reason === "inflight"));
    assert.ok(await until(() => !integration.isRestoreInflight() && integration.isRestoreRetryPending()), "failed attempt reschedules");
    assert.equal(proxy.state.refreshes, 1, "one refresh request reached the gateway");
    assert.ok(lines.some((l) => /restore-retry-now/.test(l)));

    // Gateway back: the next trigger restores at once instead of waiting for the 60 s timer.
    proxy.state.mode = "up";
    await new Promise((r) => setTimeout(r, 350));
    const t0 = Date.now();
    assert.equal(integration.retryRestoreNow("user").started, true);
    assert.ok(await until(() => integration.getFluxgateStatus().logged_in, 5000), "restored after the trigger");
    assert.ok(Date.now() - t0 < 5000, "well before the scheduled retry");
    assert.equal(integration.isRestoreRetryPending(), false, "no retry after success");
    assert.equal(integration.retryRestoreNow("focus").reason, "not-restoring");
  } finally {
    console.log = saved;
    integration?.cancelRestoreRetry();
    integration?.cancelPendingLogins?.();
    if (prior === undefined) delete process.env.FLUXGATE_SITE_ORIGIN; else process.env.FLUXGATE_SITE_ORIGIN = prior;
    await proxy.close();
    await gateway.close();
  }
});

test("window focus / network back wait 10 s between attempts; the retry button 3 s", async () => {
  const m = await import(`${pathToFileURL(path.join(generated, "integration.mjs")).href}?gaps`);
  const src = (await import("node:fs")).readFileSync("src/integration/fluxgate.ts", "utf8");
  assert.match(src, /RESTORE_NOW_MIN_GAP_MS = 3e3, RESTORE_NOW_AUTO_GAP_MS = 1e4/, "defaults: 3 s (user), 10 s (focus / online)");
  assert.match(src, /reason === "user" \? RESTORE_NOW_MIN_GAP_MS : RESTORE_NOW_AUTO_GAP_MS/);
  assert.equal(typeof m.setRestoreNowMinGap, "function");
});
