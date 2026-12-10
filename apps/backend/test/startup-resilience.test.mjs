// End-to-end: a logged-in user restarts the app while the Fluxgate gateway is unreachable
// (offline laptop, DNS failure, gateway outage). Session restore fails, but the backend must
// still start listening and serve the app instead of crashing on the failed top-level await.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import { build } from "esbuild";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const generated = path.resolve("test/.generated/startup-resilience");
const freePort = () => new Promise((resolve) => {
  const s = net.createServer();
  s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

async function buildBackend(outfile) {
  // Same options as scripts/build.mjs, written to a test-local path.
  await build({
    absWorkingDir: path.resolve("."),
    entryPoints: ["src/index.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node22",
    outfile,
    external: ["better-sqlite3", "sharp", "@img/*", "electron"],
    banner: { js: [
      "import { createRequire as __hbCreateRequire } from 'module'",
      "import __hbPath from 'path'",
      "import { fileURLToPath as __hbFileURLToPath } from 'url'",
      "const require = __hbCreateRequire(import.meta.url)",
      "var __filename = __hbFileURLToPath(import.meta.url)",
      "var __dirname = __hbPath.dirname(__filename)"
    ].join("\n") },
    logLevel: "error",
    legalComments: "none"
  });
}

test("backend starts with a stored session while the gateway is unreachable", { timeout: 180_000 }, async () => {
  await mkdir(generated, { recursive: true });
  const dataDir = await mkdtemp(path.join(os.tmpdir(), "fluxgate-startup-"));
  const sqlitePath = path.join(dataDir, "studio.sqlite3");
  const secretKey = crypto.randomBytes(32).toString("hex");
  const prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH, secret: process.env.FLUXGATE_STUDIO_SECRET_KEY };
  const gateway = await startMockGateway();
  let child;
  try {
    // 1. Log in against the mock gateway so an encrypted session is stored on disk.
    process.env.FLUXGATE_SITE_ORIGIN = gateway.base;
    process.env.SQLITE_PATH = sqlitePath;
    process.env.FLUXGATE_STUDIO_SECRET_KEY = secretKey;
    const integrationOut = path.join(generated, "integration.mjs");
    await build({ entryPoints: ["test/integration-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: integrationOut, target: "node20", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
    const integration = await import(`${pathToFileURL(integrationOut).href}?${Date.now()}`);
    const login = await integration.startLogin();
    const authorize = new URL(login.authorize_url);
    await fetch(`${authorize.searchParams.get("redirect_uri")}?state=${login.state}&code=ok`);
    assert.equal(integration.pollLogin(login.state).status, "done");
    integration.db.$client.pragma("wal_checkpoint(TRUNCATE)");
    integration.db.$client.close();
    await gateway.close();

    // 2. Restart the backend pointing at a port nothing listens on.
    const backendOut = path.join(generated, "backend.mjs");
    await buildBackend(backendOut);
    const deadGatewayPort = await freePort();
    const port = await freePort();
    const token = crypto.randomBytes(16).toString("hex");
    const workspace = path.join(dataDir, "workspace");
    await mkdir(workspace, { recursive: true });
    // Preload (test-only, not part of the bundle): SIGUSR2 creates a promise rejection nobody
    // handles, so the test can prove the production entry's installProcessGuards() keeps the
    // real backend process alive (Node's default would exit with code 1).
    const preload = path.join(generated, "reject-on-signal.mjs");
    await writeFile(preload, 'process.on("SIGUSR2", () => { Promise.reject(new Error("probe-unhandled-rejection")); });\n');
    child = spawn(process.execPath, ["--import", pathToFileURL(preload).href, backendOut], {
      cwd: dataDir,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        PORT: String(port),
        FLUXGATE_SITE_ORIGIN: `http://127.0.0.1:${deadGatewayPort}`,
        FLUXGATE_STUDIO_DESKTOP: "1",
        FLUXGATE_STUDIO_DATA_DIR: dataDir,
        SQLITE_PATH: sqlitePath,
        WORKSPACE_PATH: workspace,
        FRONTEND_DIST: path.resolve("../frontend/prebuilt"),
        FLUXGATE_STUDIO_API_TOKEN: token,
        FLUXGATE_STUDIO_SECRET_KEY: secretKey,
        FLUXGATE_STUDIO_VERSION: "0.0.0-test",
        FLUXGATE_STUDIO_PACKAGED: "1"
      }
    });
    let output = "";
    child.stdout.on("data", (d) => { output += d; });
    child.stderr.on("data", (d) => { output += d; });
    let exitCode = null;
    child.on("exit", (code) => { exitCode = code; });

    const base = `http://127.0.0.1:${port}`;
    const deadline = Date.now() + 90_000;
    let healthy = false;
    while (!healthy && exitCode === null && Date.now() < deadline) {
      try { healthy = (await fetch(`${base}/api/v1/health`)).ok; } catch {}
      if (!healthy) await new Promise((r) => setTimeout(r, 300));
    }
    assert.equal(healthy, true, `backend never became healthy (exit=${exitCode})\n${output.slice(-3000)}`);
    assert.match(output, /restore-start/, "a stored session was found and restore was attempted");
    const status = await fetch(`${base}/api/v1/integration/status`, { headers: { "X-Studio-Token": token } });
    assert.equal(status.status, 200, "integration status still answers");

    // Production app.onError: a real route that throws on malformed JSON (director PUT /projects/:id
    // calls c.req.json() unguarded; POST /projects is retired with media creation and answers 410)
    // must yield the generic JSON 500, not Hono's default text body and not the raw SyntaxError message.
    const bad = await fetch(`${base}/api/v1/director/projects/1`, { method: "PUT", headers: { "X-Studio-Token": token, "content-type": "application/json", "x-request-id": "probe-req-1" }, body: "{not json" });
    assert.equal(bad.status, 500);
    assert.match(bad.headers.get("content-type") || "", /application\/json/, "handled by handleAppError, not Hono's default");
    assert.deepEqual(await bad.json(), { code: 500, message: "Internal Server Error", request_id: "probe-req-1" });
    await new Promise((r) => setTimeout(r, 200));
    assert.match(output, /\[ERROR\].*PUT \/api\/v1\/director\/projects\/1 500 request_id=probe-req-1 SyntaxError/);
    assert.doesNotMatch(output, /\n\s+at .*\.mjs:\d+/, "no stack traces in backend logs");

    // Production installProcessGuards: an unhandled rejection is logged and the process survives.
    if (process.platform !== "win32") {
      child.kill("SIGUSR2");
      const logged = await new Promise((resolve) => {
        const t0 = Date.now();
        const tick = () => /unhandled promise rejection: Error: probe-unhandled-rejection/.test(output) ? resolve(true) : exitCode !== null || Date.now() - t0 > 10_000 ? resolve(false) : setTimeout(tick, 50);
        tick();
      });
      assert.equal(logged, true, `rejection not logged (exit=${exitCode})\n${output.slice(-2000)}`);
      await new Promise((r) => setTimeout(r, 300));
      assert.equal(exitCode, null, "backend survives an unhandled rejection");
      assert.equal((await fetch(`${base}/api/v1/health`)).ok, true, "and still serves requests");
    }
  } finally {
    if (child && child.exitCode === null) {
      const exited = new Promise((r) => child.once("exit", r));
      child.kill("SIGKILL");
      await exited;
    }
    for (const [k, v] of [["FLUXGATE_SITE_ORIGIN", prior.site], ["SQLITE_PATH", prior.sqlite], ["FLUXGATE_STUDIO_SECRET_KEY", prior.secret]])
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    await gateway.close().catch(() => {});
    await rm(generated, { recursive: true, force: true });
    await rm(dataDir, { recursive: true, force: true });
  }
});
