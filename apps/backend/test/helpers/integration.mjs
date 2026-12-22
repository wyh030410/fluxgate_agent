// Loads src/integration (bundled) against a gateway and a fresh database, the way the backend does.
import { build } from "esbuild";
import { randomBytes } from "node:crypto";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { buildBackend } from "./backend-process.mjs";
import { fileURLToPath, pathToFileURL } from "node:url";

const backend = fileURLToPath(new URL("../../", import.meta.url));

/** Build `entry` (relative to apps/backend) into `dir` and return the file. */
export async function bundle(entry, dir, name = path.basename(entry).replace(/\.ts$/, ".mjs")) {
  const outfile = path.join(dir, name);
  await build({ absWorkingDir: backend, entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile, target: "node22", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
  return outfile;
}

let copies = 0;
/**
 * { m: exports of `entry`, restart(): a second copy on the same database (as after an app restart), dir }.
 * Everything is removed after the test; the environment is put back.
 */
export async function loadIntegration(t, gateway, { entry = "test/integration-entry.ts", secret = randomBytes(32).toString("hex"), full = false } = {}) {
  // Below test/ so that the bundle's external packages resolve from the repository.
  await mkdir(path.join(backend, "test/.generated"), { recursive: true });
  const dir = await mkdtemp(path.join(backend, "test/.generated/run-"));
  const env = { FLUXGATE_SITE_ORIGIN: gateway.base, SQLITE_PATH: path.join(dir, "studio.sqlite3"), FLUXGATE_STUDIO_SECRET_KEY: secret };
  const before = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  const setEnv = (values) => { for (const [k, v] of Object.entries(values)) if (v == null) delete process.env[k]; else process.env[k] = v; };
  // full: with the options of the real backend build, for entries that pull in most of the backend.
  const file = full ? path.join(dir, "entry.mjs") : await bundle(entry, dir);
  if (full) await buildBackend(file, { entry });
  const loaded = [];
  setEnv(env);
  const load = async () => {
    const m = await import(`${pathToFileURL(file).href}?copy=${++copies}`);
    loaded.push(m);
    return m;
  };
  t.after(async () => {
    setEnv(before);
    for (const m of loaded) m.db.$client.close();
    await rm(dir, { recursive: true, force: true });
  });
  return { m: await load(), restart: load, dir, secret, sqlite: env.SQLITE_PATH };
}

export async function waitFor(what, read, timeout = 10_000) {
  const end = Date.now() + timeout;
  for (;;) {
    const value = await read();
    if (value) return value;
    if (Date.now() > end) throw new Error(`timeout: ${what}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}
