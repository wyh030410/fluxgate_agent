// A qa build's data directory cannot be sent to an installed Fluxgate by the profile's storage-config.json, nor moved
// or adopted there in the settings (security review-agent-pr39.md, M1). Release builds are as before. Synthetic
// directories only; loadStorageConfig is the one of main.ts, taken out of it (the module itself starts the app).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildKindDefine } from "../../../tools/build-kind.mjs";

const src = path.resolve(import.meta.dirname, "../src");
fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.realpathSync.native(fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "qa-data-")));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const appData = path.join(root, "Roaming"), installed = path.join(appData, "FluxgateAgent"), program = path.join(root, "test program");
for (const d of [installed, program]) fs.mkdirSync(d, { recursive: true });

const main = fs.readFileSync(path.join(src, "main.ts"), "utf8").replaceAll("\r\n", "\n");
const taken = (name) => { const text = new RegExp(`^function ${name}\\(.*?^}$`, "ms").exec(main)?.[0]; assert.ok(text, name); return text; };
const entry = `import * as fs18 from "node:fs"; import * as path24 from "node:path";
import { allowedDataDir, applyQaRules } from ${JSON.stringify(path.join(src, "qa-build.ts"))};
export { adoptDataDir, migrateDataDir } from ${JSON.stringify(path.join(src, "workbench/data-dir.ts"))};
export { applyQaRules };
const STORAGE_CONFIG_FILE = "storage-config.json";
export const host = { userData: "" };
const import_electron2 = { app: { getPath: () => host.userData } };
${["storageConfigPath", "loadStorageConfig", "writeStorageConfig"].map(taken).join("\n")}
export { loadStorageConfig, storageConfigPath, writeStorageConfig };`;

let n = 0;
async function app(kind) {
  const outfile = path.join(root, `${kind}-${++n}.mjs`), profile = path.join(root, `profile-${n}`);
  await build({ stdin: { contents: entry, resolveDir: src, loader: "ts" }, bundle: true, platform: "node", format: "esm", outfile, define: buildKindDefine(kind), logLevel: "error" });
  const m = await import(pathToFileURL(outfile).href), env = { FLUXGATE_STUDIO_USER_DATA: profile };
  m.applyQaRules({ env, execPath: path.join(program, "Fluxgate.exe"), app: { getPath: () => appData, setPath() {} }, crashReporter: { start() {} }, refuse: (why) => assert.fail(why) });
  fs.mkdirSync(profile, { recursive: true });
  m.host.userData = profile;
  return { ...m, profile, config: (dataDir) => fs.writeFileSync(path.join(profile, "storage-config.json"), JSON.stringify({ version: 1, dataDir })) };
}
/** What the settings need from the app; `calls` tells what was done. */
function deps(a, current) {
  const calls = [];
  return { calls, getDataDir: () => current, setDataDir: (d) => calls.push(["use", d]), isBackendAlive: () => true, stopWriters: async () => { calls.push(["stop"]); return { ok: true }; }, startBackend: () => calls.push(["start"]), waitHealthy: async () => {}, writeConfig: (d) => { calls.push(["config", d]); a.writeStorageConfig(d); }, readConfigRaw: () => null, restoreConfigRaw() {}, userDataDir: a.profile, installDir: program, appVersion: "0.0.0", locale: "en" };
}
const dataFolder = (dir) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "studio.sqlite3"), "db"); return dir; };
const link = (name, to) => { const at = path.join(root, name); fs.symlinkSync(to, at, "junction"); return at; };
const untouched = () => assert.deepEqual(fs.readdirSync(installed), [], "nothing was made in the installed app's folder");
const forbidden = { "the real data": path.join(installed, "data"), "through a link": path.join(link("to-real", installed), "data"), "above it": appData, "the program's folder": path.join(program, "data") };

test("a qa build does not start when storage-config.json names an installed Fluxgate", async () => {
  const a = await app("qa");
  for (const [name, dir] of Object.entries(forbidden)) {
    a.config(dir);
    assert.throws(() => a.loadStorageConfig(), /this is a test build: its data directory/, name);
    untouched();
  }
  assert.equal(fs.existsSync(path.join(program, "data")), false);
});

test("a qa build does not start when its own data folder is a link to an installed Fluxgate", async () => {
  const a = await app("qa");
  fs.symlinkSync(installed, path.join(a.profile, "data"), "junction");
  assert.throws(() => a.loadStorageConfig(), /this is a test build/);
  a.config("relative"); // unusable: the default folder is taken instead
  assert.throws(() => a.loadStorageConfig(), /this is a test build/);
  untouched();
});

test("a qa build uses its default folder, and another free one by its resolved path", async () => {
  const a = await app("qa"), free = path.join(root, "free");
  assert.equal(a.loadStorageConfig(), path.join(a.profile, "data"));
  a.config(path.join(link("to-root", root), "free"));
  assert.equal(a.loadStorageConfig(), free);
  assert.ok(fs.statSync(free).isDirectory());
});

test("a qa build does not move its data into an installed Fluxgate, or adopt that one's", async () => {
  const a = await app("qa"), current = dataFolder(path.join(a.profile, "data"));
  for (const migrateFiles of [true, false]) {
    const d = deps(a, current);
    await assert.rejects(a.migrateDataDir(d, { targetDir: path.join(installed, "moved"), migrateFiles }), /a test build cannot use/);
    assert.deepEqual(d.calls.filter(([what]) => what !== "use"), [], "refused before the backend is stopped");
    untouched();
  }
  const real = dataFolder(path.join(appData, "FluxgateAgent", "data"));
  try {
    fs.writeFileSync(path.join(real, ".fluxgate-data.json"), await markerOf(a));
    const d = deps(a, current);
    await assert.rejects(a.adoptDataDir(d, real), /a test build cannot use/);
    assert.deepEqual(d.calls, []);
  } finally { fs.rmSync(real, { recursive: true }); }
  assert.equal(fs.existsSync(a.storageConfigPath()), false, "no setting was written");
  assert.ok(fs.existsSync(path.join(current, "studio.sqlite3")), "the data stayed");
  const d = deps(a, current), to = path.join(root, "qa-moved");
  await a.migrateDataDir(d, { targetDir: to, migrateFiles: true });
  assert.ok(fs.existsSync(path.join(to, "studio.sqlite3")), "a move to a free folder still works");
  assert.equal(a.loadStorageConfig(), to);
});

/** The marker the app itself writes, from a move of a throw-away folder. */
async function markerOf(a) {
  const from = dataFolder(path.join(root, `marker-from-${++n}`)), to = path.join(root, `marker-to-${n}`);
  await a.migrateDataDir({ ...deps(a, from), writeConfig() {} }, { targetDir: to, migrateFiles: true });
  return fs.readFileSync(path.join(to, ".fluxgate-data.json"));
}

test("other builds use what storage-config.json and the settings say, as written", async () => {
  for (const kind of ["release", "development"]) {
    const a = await app(kind), real = path.join(installed, kind), viaLink = path.join(link(`link-${kind}`, installed), `${kind}-link`);
    assert.equal(a.loadStorageConfig(), path.join(a.profile, "data"), "default");
    for (const dir of [real, viaLink]) { a.config(dir); assert.equal(a.loadStorageConfig(), dir); assert.ok(fs.statSync(dir).isDirectory()); }
    a.config("relative");
    assert.equal(a.loadStorageConfig(), path.join(a.profile, "data"), "unusable: default");
    const current = dataFolder(path.join(a.profile, "data")), target = path.join(installed, `${kind}-moved`), d = deps(a, current);
    await a.migrateDataDir(d, { targetDir: target, migrateFiles: true });
    assert.ok(fs.existsSync(path.join(target, "studio.sqlite3")), `${kind}: moved`);
    const again = dataFolder(path.join(a.profile, "data"));
    assert.deepEqual(await a.adoptDataDir(deps(a, again), target), { ok: true, dataDir: target }, `${kind}: adopted`);
    for (const name of fs.readdirSync(installed)) fs.rmSync(path.join(installed, name), { recursive: true });
  }
});
