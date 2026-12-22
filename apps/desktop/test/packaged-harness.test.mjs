// A packaged app is started for tests only when nothing but the hidden entry can be started, and a qa build keeps away
// from an installed Fluxgate. Nothing in this file starts a packaged app.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildKindDefine } from "../../../tools/build-kind.mjs";
import { entryFiles, fuses, guardLinks, inspect, payloadOf, prepare, runningApps, searchOrder } from "../../../tools/smoke/ui/packaged/prepare.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "packaged-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const electronExe = path.join(repo, "node_modules/electron/dist/electron.exe");
const noExe = !fs.existsSync(electronExe) && "needs the Windows Electron binary";

/** A minimal app.asar with these files. */
function asar(file, files) {
  const tree = { files: {} }, bodies = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const parts = name.split("/"), leaf = parts.pop(), body = Buffer.from(text);
    const dir = parts.reduce((t, p) => (t.files[p] ??= { files: {} }), tree);
    dir.files[leaf] = { size: body.length, offset: String(offset) };
    offset += body.length;
    bodies.push(body);
  }
  const json = Buffer.from(JSON.stringify(tree)), padded = Math.ceil(json.length / 4) * 4, head = Buffer.alloc(16 + padded);
  head.writeUInt32LE(4, 0); head.writeUInt32LE(8 + padded, 4); head.writeUInt32LE(4 + padded, 8); head.writeUInt32LE(json.length, 12);
  json.copy(head, 16);
  fs.writeFileSync(file, Buffer.concat([head, ...bodies]));
}
let n = 0;
/** Like win-unpacked, with the real Electron exe where there is one. */
function unpacked(kind = "qa") {
  const dir = path.join(root, `app-${++n}`), res = path.join(dir, "resources");
  fs.mkdirSync(res, { recursive: true });
  const bundle = `var BUILD_KIND = true ? "${kind}" : "development";${kind === "release" ? "" : "process.env.FLUXGATE_SITE_ORIGIN"}`;
  asar(path.join(res, "app.asar"), { "package.json": JSON.stringify({ name: "fluxgate", productName: "Fluxgate", version: "0.0.0" }), "dist/main.js": bundle, "build/backend.mjs": bundle });
  fs.writeFileSync(path.join(res, "default_app.asar"), "x");
  if (noExe) fs.writeFileSync(path.join(dir, "Fluxgate.exe"), "not an exe");
  else fs.linkSync(electronExe, path.join(dir, "Fluxgate.exe"));
  return dir;
}

test("Electron's order is read from the exe itself: app.asar comes before app", { skip: noExe }, () => {
  assert.deepEqual(searchOrder(electronExe), ["app.asar", "app", "default_app.asar"]);
  assert.match(fuses(electronExe), /^[0-9r]{6,}$/);
});

test("a prepared copy has the hidden entry and nothing else to start", { skip: noExe }, () => {
  const dir = unpacked();
  prepare(dir);
  const { problems, evidence } = inspect(dir);
  assert.deepEqual(problems, []);
  assert.deepEqual([evidence.resources, evidence.main, evidence.kind], [["app/"], "index.cjs", "qa"]);
  assert.throws(() => prepare(dir), /prepared already/);
});

test("anything else is refused, before a process exists", () => {
  const cases = {
    "never prepared (the accident of 2026-12-22)": [(dir) => { fs.mkdirSync(path.join(dir, "resources", "app")); }, /only hold the hidden entry/, { raw: true }],
    "app.asar is back": [(dir) => fs.copyFileSync(path.join(payloadOf(dir), "app.asar"), path.join(dir, "resources", "app.asar")), /found: app\/, app\.asar/],
    "app.asar is back as a link": [(dir) => fs.symlinkSync(payloadOf(dir), path.join(dir, "resources", "app.asar"), "junction"), /app\.asar \(link\)/],
    "default_app.asar is back": [(dir) => fs.writeFileSync(path.join(dir, "resources", "default_app.asar"), ""), /default_app\.asar/],
    "no entry": [(dir) => fs.rmSync(path.join(dir, "resources", "app"), { recursive: true }), /found: nothing/],
    "another main": [(dir) => fs.writeFileSync(path.join(dir, "resources", "app", "package.json"), JSON.stringify({ name: "x", main: "../../payload/app.asar/dist/main.js" })), /package\.json is not the hidden entry/],
    "a changed entry": [(dir) => fs.appendFileSync(path.join(dir, "resources", "app", "index.cjs"), "\n"), /index\.cjs is not the hidden entry/],
    "a release build": [() => {}, /this is a release build/, { kind: "release" }],
    "an exe whose order is unknown": [(dir) => { fs.rmSync(path.join(dir, "Fluxgate.exe")); fs.writeFileSync(path.join(dir, "Fluxgate.exe"), "MZ"); }, /Fluxgate\.exe|exe:/]
  };
  for (const [name, [change, expected, { raw, kind } = {}]] of Object.entries(cases)) {
    const dir = unpacked(kind);
    if (!raw) prepare(dir);
    change(dir);
    assert.match(inspect(dir).problems.join("\n"), expected, name);
  }
});

test("run.mjs refuses such a copy without creating a process", { skip: process.platform !== "win32" && "Windows" }, () => {
  const dir = unpacked();
  prepare(dir);
  fs.writeFileSync(path.join(dir, "resources", "app.asar"), "");
  // The process list and the links of this computer are only read here.
  const r = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/run.mjs"), "--packaged", dir, "--user-data", path.join(root, "profile"), "--work", path.join(root, "work")], { env: { ...process.env, FLUXGATE_UI_ALLOWED_ROOT: root, FLUXGATE_SITE_ORIGIN: "" }, encoding: "utf8", timeout: 60_000 });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stdout, /refusing to start: (resources\/ may only|Fluxgate\.exe is already running)/);
  assert.deepEqual(fs.readdirSync(path.join(root, "work")).filter((f) => /^(electron|marker|netlog|outbound)-/.test(f)), [], "nothing ran");
  assert.deepEqual(fs.readdirSync(path.join(root, "profile")), []);
});

test("the entry ends the process at once when it cannot load the harness", () => {
  const dir = path.join(root, "entry");
  fs.mkdirSync(dir);
  // Under plain Node the harness cannot work: there is no Electron app object.
  fs.writeFileSync(path.join(dir, "index.cjs"), entryFiles({})["index.cjs"]);
  const r = spawnSync(process.execPath, [path.join(dir, "index.cjs")], { encoding: "utf8", timeout: 20_000 });
  assert.equal(r.status, 3, r.stderr);
  assert.match(r.stderr, /ui harness: /);
});

test("the fluxgate:// links are put back when a run changed them", () => {
  // A stand-in for reg.exe: the real registration is not touched by tests.
  const registry = (value) => {
    const calls = [];
    const run = (verb, _key, file) => {
      calls.push(verb);
      if (verb === "delete") value = null;
      if (verb === "import") value = fs.readFileSync(_key, "utf8");
      if (verb === "export" && value !== null) fs.writeFileSync(file, value);
      return { status: value === null && (verb === "export" || verb === "query") ? 1 : 0 };
    };
    return { run, calls, set: (v) => { value = v; }, get: () => value };
  };
  const file = path.join(root, "links.reg");
  for (const before of ["F:\\fluxgate\\Fluxgate.exe", null]) {
    const r = registry(before);
    const changed = guardLinks(file, r.run);
    assert.equal(changed(), false);
    assert.equal(r.calls.includes("delete") || r.calls.includes("import"), false, "nothing is written when nothing changed");
    r.set("F:\\test\\Fluxgate.exe");
    assert.equal(changed(), true);
    assert.equal(r.get(), before);
    assert.equal(changed(), false, "a second call has nothing to do");
  }
});

test("a running Fluxgate is noticed by its name; other programs are not", () => {
  const list = (stdout) => () => ({ status: 0, stdout });
  assert.equal(runningApps(list('"node.exe","1"\r\n"Fluxgate.exe","2","Console"\r\n')).apps.length, 1);
  assert.equal(runningApps(list('"node.exe","1"\r\n"not Fluxgate.exe","2"\r\n')).apps.length, 0);
  assert.throws(() => runningApps(() => ({ status: 1 })), /refusing to start/);
});

test("a qa build starts only on a data directory of its own and keeps its crash dumps there; other builds are as before", async () => {
  const load = async (kind) => {
    const outfile = path.join(root, `qa-${kind}.mjs`);
    await build({ entryPoints: [path.join(repo, "apps/desktop/src/qa-build.ts")], bundle: true, platform: "node", format: "esm", outfile, define: buildKindDefine(kind), logLevel: "error" });
    return (await import(pathToFileURL(outfile).href)).applyQaRules;
  };
  const appData = path.join(root, "appdata"), own = path.join(root, "own");
  const run = (rules, dir) => {
    const calls = [], env = { CHROME_CRASHPAD_PIPE_NAME: "parent", ...(dir === undefined ? {} : { FLUXGATE_STUDIO_USER_DATA: dir }) };
    rules({ env, app: { getPath: () => appData, setPath: (name, to) => calls.push([name, to]) }, crashReporter: { start: (o) => calls.push(["start", o]) }, refuse: (why) => calls.push(["refuse", why]) });
    return { calls, pipe: env.CHROME_CRASHPAD_PIPE_NAME };
  };
  const qa = await load("qa");
  assert.deepEqual(run(qa, own), { calls: [["crashDumps", path.join(own, "crashDumps")], ["start", { uploadToServer: false }]], pipe: undefined });
  for (const dir of [undefined, " ", "relative", path.join(appData, "FluxgateAgent"), path.join(appData, "FluxgateAgent", "data")]) {
    const { calls } = run(qa, dir);
    assert.equal(calls.length === 1 && calls[0][0] === "refuse", true, String(dir));
  }
  assert.deepEqual(run(await load("release"), undefined), { calls: [], pipe: "parent" });
});
