// Offline recovery: a stored session whose restore fails because the gateway is unreachable
// (fetch rejects) must still run the failure cleanup (platform rows disabled, auth state dropped)
// and must retry with backoff until the gateway is back, instead of failing silently forever.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const generated = path.resolve("test/.generated/restore-retry");

// Sits in front of the mock gateway: "up" forwards, "down" drops the connection (fetch rejects
// like an offline laptop), "401" rejects the refresh token.
async function startFlakyProxy(target) {
  const state = { mode: "up" };
  const server = createServer(async (req, res) => {
    if (state.mode === "down") return req.socket.destroy();
    let body = "";
    for await (const chunk of req) body += chunk;
    if (state.mode === "401" && req.url.startsWith("/api/v1/desktop/token")) {
      res.writeHead(401, { "content-type": "application/json" });
      return res.end(JSON.stringify({ reason: "DESKTOP_SESSION_REVOKED" }));
    }
    const upstream = await fetch(`${target}${req.url}`, { method: req.method, headers: { "content-type": "application/json", host: req.headers.host }, body: body || undefined });
    res.writeHead(upstream.status, { "content-type": "application/json" });
    res.end(await upstream.text());
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { state, base: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); } };
}

async function until(fn, ms = 10_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await new Promise((r) => setTimeout(r, 25)); }
  return false;
}

test("offline restore cleans up, retries with backoff, and recovers when the gateway returns", { timeout: 60_000 }, async () => {
  const gateway = await startMockGateway();
  const proxy = await startFlakyProxy(gateway.base);
  const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH };
  const saved = console.log;
  const lines = [];
  let integration;
  try {
    process.env.FLUXGATE_SITE_ORIGIN = proxy.base;
    process.env.SQLITE_PATH = ":memory:";
    await mkdir(generated, { recursive: true });
    const out = path.join(generated, "integration.mjs");
    await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: out, target: "node20", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
    integration = await import(`${pathToFileURL(out).href}?${Date.now()}`);
    const { db, schema_exports } = integration;
    const activePlatformRows = async () => (await db.select().from(schema_exports.aiServiceConfigs)).filter((r) => r.isActive && JSON.parse(r.settings || "{}").platform === true).length;
    console.log = (...a) => lines.push(a.join(" "));

    const login = await integration.startLogin();
    const authorize = new URL(login.authorize_url);
    await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${login.state}&code=ok`);
    assert.equal(integration.pollLogin(login.state).status, "done");
    assert.equal(await activePlatformRows(), 1);

    // Gateway unreachable: refresh throws inside restore. Cleanup must still run.
    integration.setRestoreRetryDelays([50, 100, 200]);
    integration.setRestoreRetryRandom(() => 0); // no jitter: exact delays for the log assertions
    proxy.state.mode = "down";
    integration.simulateRestartForTest(); // app restarted with a stored session
    await integration.tryRestoreSession(); // must not reject
    assert.equal(await activePlatformRows(), 0, "platform rows disabled after a thrown restore failure");
    assert.equal(integration.getFluxgateStatus().logged_in, false, "half-restored auth state is dropped");
    assert.equal(integration.isRestoreRetryPending(), true, "a retry is scheduled while the session is still stored");
    assert.ok(lines.some((l) => /restore-error/.test(l) && /TypeError/.test(l)), "the failure is logged");
    assert.ok(await until(() => lines.filter((l) => /restore-retry-scheduled/.test(l)).length >= 3), "backoff keeps retrying while offline");
    assert.ok(await until(() => lines.some((l) => /restore-retry-scheduled.*attempt=4 delayMs=200/.test(l))), "delay is capped at the last backoff step");

    // Gateway back: the next retry restores the session and re-enables the platform row.
    proxy.state.mode = "up";
    assert.ok(await until(() => integration.getFluxgateStatus().logged_in), "session restored by a retry");
    assert.ok(await until(async () => (await activePlatformRows()) === 1), "platform row re-enabled");
    assert.equal(integration.isRestoreRetryPending(), false, "no retry after success");

    // A rejected refresh token (401) clears the session: cleanup runs and no retry is scheduled.
    proxy.state.mode = "401";
    integration.simulateRestartForTest();
    await integration.tryRestoreSession();
    assert.equal(await activePlatformRows(), 0);
    assert.equal(integration.isRestoreRetryPending(), false, "401 is terminal, no retry");
    assert.ok(lines.some((l) => /restore-no-retry/.test(l)));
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
