// Starts the real backend entry (src/index.ts, bundled with the options of scripts/build.mjs) the way the
// desktop app does, on a loopback port with its own data directory.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import { build } from "esbuild";
import { mkdir } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildKindDefine } from "../../../../tools/build-kind.mjs";

const backend = fileURLToPath(new URL("../../", import.meta.url));

export const freePort = () => new Promise((resolve) => {
  const s = net.createServer();
  s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); });
});

export async function buildBackend(outfile, { entry = "src/index.ts", kind = "development" } = {}) {
  await build({
    absWorkingDir: backend,
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node22",
    outfile,
    define: buildKindDefine(kind),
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

/** Resolves once the backend answers /health. */
export async function startBackend({ file, dataDir, site, secretKey = crypto.randomBytes(32).toString("hex"), nodeArgs = [], env = {} }) {
  const port = await freePort();
  const token = crypto.randomBytes(16).toString("hex");
  const workspace = path.join(dataDir, "workspace");
  await mkdir(workspace, { recursive: true });
  const child = spawn(process.execPath, [...nodeArgs, file], {
    cwd: dataDir,
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PORT: String(port),
      FLUXGATE_SITE_ORIGIN: site,
      FLUXGATE_STUDIO_DESKTOP: "1",
      FLUXGATE_STUDIO_DATA_DIR: dataDir,
      SQLITE_PATH: path.join(dataDir, "studio.sqlite3"),
      WORKSPACE_PATH: workspace,
      FRONTEND_DIST: path.resolve(backend, "../frontend/prebuilt"),
      FLUXGATE_STUDIO_API_TOKEN: token,
      FLUXGATE_STUDIO_SECRET_KEY: secretKey,
      FLUXGATE_STUDIO_VERSION: "0.0.0-test",
      FLUXGATE_STUDIO_PACKAGED: "1",
      ...env
    }
  });
  const run = { child, base: `http://127.0.0.1:${port}`, token, output: "", exitCode: null };
  child.stdout.on("data", (d) => { run.output += d; });
  child.stderr.on("data", (d) => { run.output += d; });
  child.on("exit", (code) => { run.exitCode = code; });
  run.stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = new Promise((r) => child.once("exit", r));
    child.kill("SIGKILL");
    await exited;
  };
  run.fetch = (p, init = {}) => fetch(`${run.base}/api/v1${p}`, { ...init, headers: { "X-Studio-Token": token, ...(init.body ? { "content-type": "application/json" } : {}), ...init.headers } });
  /** The `data` of a JSON answer. */
  run.api = async (method, p, body) => {
    const res = await run.fetch(p, { method, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await res.json();
    if (!res.ok) throw new Error(`${method} ${p}: HTTP ${res.status} ${JSON.stringify(json).slice(0, 300)}`);
    return json.data;
  };
  const deadline = Date.now() + 90_000;
  for (;;) {
    try { if ((await fetch(`${run.base}/api/v1/health`)).ok) return run; } catch { /* not listening yet */ }
    if (run.exitCode !== null || Date.now() > deadline) {
      await run.stop();
      throw new Error(`backend never became healthy (exit=${run.exitCode})\n${run.output.slice(-3000)}`);
    }
    await new Promise((r) => setTimeout(r, 200));
  }
}

/** Returns defer(fn): what was started last is cleaned up first (t.after alone runs in order), every step runs. */
export function cleanups(t) {
  const steps = [];
  t.after(async () => {
    const errors = [];
    for (const step of steps.reverse()) try { await step(); } catch (err) { errors.push(err); }
    if (errors.length) throw errors[0];
  });
  return (fn) => steps.push(fn);
}
