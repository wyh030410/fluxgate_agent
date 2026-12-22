// PR #32 review N4: the hidden UI harness (tools/smoke/ui) may only write below a scratch root, never
// into the real app data or an installed app; seed-history needs an explicit profile; the shared
// better-sqlite3 binary is not replaced; notifications and the tray icon are intercepted.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repo = path.resolve(import.meta.dirname, "../../..");
const ui = path.join(repo, "tools/smoke/ui");
const { assertScratchPath } = await import(pathToFileURL(path.join(ui, "paths.mjs")).href);
const { profileProblem } = await import(pathToFileURL(path.join(ui, "profile.mjs")).href);
// The test makes its own scratch root and its own denied folders (a fake home whose AppData is denied, fake
// APPDATA / LOCALAPPDATA), so it passes wherever the repository is checked out (PR #33 review item 5: a copy
// under %LOCALAPPDATA%Temp failed because the real home AppData is denied).
const gen = path.join(import.meta.dirname, ".generated");
fs.mkdirSync(gen, { recursive: true });
const root = fs.mkdtempSync(path.join(gen, "ui-root-"));
const env = { ...process.env, FLUXGATE_UI_ALLOWED_ROOT: root, APPDATA: path.join(root, "appdata-real"), LOCALAPPDATA: path.join(root, "localappdata-real") };
const home = path.join(root, "fake-home");
const opts = { home };
test.after(() => fs.rmSync(root, { recursive: true, force: true }));

test("profiles only below the scratch root; real app data and the root itself are refused", () => {
  assert.equal(assertScratchPath(path.join(root, "p1"), "--user-data", env, opts), path.join(fs.realpathSync.native(root), "p1"));
  for (const bad of [root, path.join(root, "appdata-real", "FluxgateAgent"), path.join(root, "localappdata-real", "x"), path.join(home, "AppData", "Roaming", "FluxgateAgent"), path.dirname(root), gen]) {
    assert.throws(() => assertScratchPath(bad, "--user-data", env, opts), /refusing to start/, bad);
  }
  assert.throws(() => assertScratchPath(null, "--user-data", env, opts), /required/);
  // The real home AppData stays denied for the scripts (no options).
  assert.throws(() => assertScratchPath(path.join(os.homedir(), "AppData", "Roaming", "FluxgateAgent"), "--user-data", env), /refusing to start/);
  if (process.platform === "win32") {
    assert.throws(() => assertScratchPath(path.win32.resolve("F:/fluxgate/data"), "--user-data", { ...env, FLUXGATE_UI_ALLOWED_ROOT: path.win32.resolve("F:/") }, opts), /installed app/);
  }
});

// PR #33 review L1: UNC / administrative-share roots and paths are refused.
test("UNC and administrative-share roots and paths are refused", () => {
  const share = "\\\\localhost\\c$\\Users\\someone";
  assert.throws(() => assertScratchPath(share + "\\AppData\\Roaming\\FluxgateAgent", "--user-data", { ...env, FLUXGATE_UI_ALLOWED_ROOT: share }, opts), /UNC/);
  assert.throws(() => assertScratchPath(path.join(root, "p2"), "--user-data", { ...env, FLUXGATE_UI_ALLOWED_ROOT: share }, opts), /UNC/);
  assert.throws(() => assertScratchPath("\\\\server\\share\\p", "--user-data", env, opts), /UNC/);
  assert.throws(() => assertScratchPath("//server/share/p", "--user-data", env, opts), /UNC/);
});

test("a junction out of the scratch root is resolved and refused", { skip: process.platform !== "win32" && "junctions are Windows" }, () => {
  const outside = fs.mkdtempSync(path.join(gen, "ui-outside-"));
  try {
    fs.symlinkSync(outside, path.join(root, "escape"), "junction");
    assert.throws(() => assertScratchPath(path.join(root, "escape", "p"), "--user-data", env, opts), /not a directory below the scratch root/);
  } finally { fs.rmSync(outside, { recursive: true, force: true }); }
});

test("a run starts only on a new profile, or with --reuse-profile on one whose data stays inside it", () => {
  const dir = fs.mkdtempSync(path.join(root, "profile-")), data = path.join(dir, "data"), outside = fs.mkdtempSync(path.join(root, "elsewhere-"));
  fs.mkdirSync(data);
  const pointer = path.join(dir, "data-location.txt"), config = path.join(dir, "storage-config.json");
  const point = (to, encoding = "utf16le") => fs.writeFileSync(pointer, Buffer.from(`\uFEFF${to}`, encoding));
  assert.equal(profileProblem(path.join(dir, "not-there-yet")), null);
  assert.equal(profileProblem(dir), null);
  for (const encoding of ["utf16le", "utf8"]) {
    point(data, encoding);
    assert.match(profileProblem(dir), /data-location\.txt exists/);
    assert.equal(profileProblem(dir, { reuse: true }), null);
  }
  assert.match(profileProblem(dir, { packaged: true }), /data-location\.txt exists/);
  assert.match(profileProblem(dir, { packaged: true, reuse: true }), /not for a packaged app/);
  for (const to of [outside, dir, root, path.join(data, "missing"), "data", ""]) { point(to); assert.match(profileProblem(dir, { reuse: true }) ?? "accepted", /does not point to a folder in this profile/, to); }
  if (process.platform === "win32") {
    fs.symlinkSync(outside, path.join(dir, "link"), "junction");
    point(path.join(dir, "link"));
    assert.match(profileProblem(dir, { reuse: true }) ?? "accepted", /does not point/, "a junction out of the profile");
  }
  point(data);
  fs.writeFileSync(config, "{}");
  for (const o of [{}, { reuse: true }, { packaged: true }]) assert.match(profileProblem(dir, o), /storage-config\.json exists/);
  // run.mjs itself, stopped before it writes anything.
  const r = spawnSync(process.execPath, [path.join(ui, "run.mjs"), "--user-data", dir], { env: { ...env, FLUXGATE_SITE_ORIGIN: "" }, encoding: "utf8", timeout: 60_000 });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /^refusing to start: .*storage-config\.json exists/);
  assert.equal(fs.existsSync(`${dir}-run`), false);
});

test("run.mjs refuses a used profile unless --reuse-profile is given", () => {
  const dir = fs.mkdtempSync(path.join(root, "used-"));
  fs.mkdirSync(path.join(dir, "data"));
  fs.writeFileSync(path.join(dir, "data-location.txt"), Buffer.from(`\uFEFF${path.join(dir, "data")}`, "utf16le"));
  // The site is one that run.mjs refuses right after the profile check: the app is not started even if that check fails.
  const run = (...args) => spawnSync(process.execPath, [path.join(ui, "run.mjs"), "--user-data", dir, ...args], { env: { ...env, FLUXGATE_SITE_ORIGIN: "https://site.invalid" }, encoding: "utf8", timeout: 60_000 });
  const r = run();
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /^refusing to start: .*data-location\.txt exists/);
  const reused = run("--reuse-profile");
  assert.equal(reused.status, 1, reused.stdout + reused.stderr);
  assert.match(reused.stderr, /site\.invalid is not a loopback address/);
  assert.equal(fs.existsSync(`${dir}-run`), false);
});

test("run.mjs and seed-history.mjs refuse to start without an allowed profile, and do not fall back to the current directory", () => {
  const cwd = fs.mkdtempSync(path.join(root, "cwd-"));
  const seed = spawnSync(process.execPath, [path.join(ui, "seed-history.mjs")], { cwd, env, encoding: "utf8" });
  assert.equal(seed.status, 2, seed.stderr);
  assert.match(seed.stderr, /--user-data is required/);
  assert.deepEqual(fs.readdirSync(cwd), [], "nothing written to the current directory");
  const run = spawnSync(process.execPath, [path.join(ui, "run.mjs"), "--user-data", path.join(os.homedir(), "AppData", "Roaming", "FluxgateAgent")], { cwd, env, encoding: "utf8" });
  assert.equal(run.status, 2, run.stderr);
  assert.match(run.stderr, /refusing to start/);
});

test("the harness never replaces the shared better-sqlite3 binary and intercepts notifications / tray", () => {
  const run = fs.readFileSync(path.join(ui, "run.mjs"), "utf8");
  assert.ok(!/copyFileSync\([^)]*nativeFile/.test(run) && !run.includes(".node-abi"), "no in-place swap of node_modules/better-sqlite3");
  assert.ok(run.includes("sqlite-electron"), "own copy under the work directory");
  const main = fs.readFileSync(path.join(ui, "hidden-main.cjs"), "utf8");
  assert.ok(main.includes('if (k === "Notification") return Notification;') && main.includes('if (k === "Tray") return Tray;'));
  assert.ok(main.includes("backend-preload.mjs") && fs.readFileSync(path.join(ui, "backend-preload.mjs"), "utf8").includes("sqlite-redirect.mjs"));
});

// PR #33 review L3: a run counts the backend as recorded only for a marker written by the backend itself.
test("the backend recorder marker must come from the spawned backend utility process", () => {
  const run = fs.readFileSync(path.join(ui, "run.mjs"), "utf8");
  assert.ok(run.includes('e.process === "utility" && e.entry === "backend.mjs" && backendPids.has(e.pid)'));
  assert.ok(run.includes("backend spawned pid="), "backend pid taken from the app's startup log");
  const rec = fs.readFileSync(path.join(repo, "tools/smoke/outbound-recorder.mjs"), "utf8");
  assert.ok(rec.includes('kind: "recorder-loaded", process: process.type || "node"'));
  const smoke = fs.readFileSync(path.join(repo, "tools/smoke/backend.mjs"), "utf8");
  assert.ok(smoke.includes('e.kind === "recorder-loaded" && e.pid === child.pid'), "smoke:backend tells no traffic from no recorder");
});

// PR #33 review L5: the old visible-window smoke needs the owner's explicit consent; docs warn at every entry.
test("smoke:electron refuses to start without the owner's consent; entry docs warn", () => {
  const env2 = { ...process.env };
  delete env2.FLUXGATE_SMOKE_ELECTRON_OWNER_OK;
  const r = spawnSync(process.execPath, [path.join(repo, "tools/smoke/electron.mjs")], { env: env2, encoding: "utf8", timeout: 20000 });
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stderr, /owner's explicit consent/);
  for (const f of ["README.md", "docs/TESTING.md", "CLAUDE.md"]) {
    const t = fs.readFileSync(path.join(repo, f), "utf8");
    assert.match(t, /smoke:electron[\s\S]{0,400}(owner's explicit consent|owner consent required)/, f);
    assert.ok(t.includes("tools/smoke/ui/all.mjs"), `${f} points to the hidden harness`);
  }
});
