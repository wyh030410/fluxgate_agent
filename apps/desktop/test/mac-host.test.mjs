// What the desktop part does differently on a Mac: search path, Git, menu bar picture, full screen, browser extension,
// data folder and the keys of the package. Nothing here needs a Mac; the login shell itself needs a POSIX system.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildKindDefine } from "../../../tools/build-kind.mjs";
import { MINIMUM_MACOS } from "../../../tools/package-mac/installer.mjs";

const src = path.resolve(import.meta.dirname, "../src"), generated = path.join(import.meta.dirname, ".generated");
fs.mkdirSync(generated, { recursive: true });
const dir = fs.mkdtempSync(path.join(generated, "mac-host-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const out = path.join(dir, "entry.mjs");
const names = ["login-path", "workbench/tool-state", "workbench/desktop-prefs", "workbench/extension-bridge", "workbench/data-dir"];
await build({ stdin: { contents: names.map((n) => `export * from ${JSON.stringify(path.join(src, `${n}.ts`))};`).join("\n"), resolveDir: src }, bundle: true, platform: "node", format: "esm", outfile: out, external: ["electron"], define: buildKindDefine("release"), logLevel: "error" });
const m = await import(pathToFileURL(out).href);

test("search path: the shell's folders, those of the app, then the usual ones that exist, each once", () => {
  const there = (d) => d !== "/usr/local/bin";
  assert.equal(m.mergeMacPath("/usr/bin:/bin", "/Users/a/.nvm/bin:/opt/homebrew/bin:/usr/bin", "/Users/a", there), "/Users/a/.nvm/bin:/opt/homebrew/bin:/usr/bin:/bin:/Users/a/.local/bin");
  assert.equal(m.mergeMacPath("/usr/bin:/bin", null, "/Users/a", there), "/usr/bin:/bin:/opt/homebrew/bin:/Users/a/.local/bin");
  assert.equal(m.mergeMacPath(undefined, ".::bin:~/bin:/ok", "/Users/a", () => false), "/ok", "no folder that depends on where a program runs");
});

test("login shell: PATH between other output; a slow, broken or missing shell gives null", { skip: process.platform === "win32" }, async () => {
  let n = 0;
  const shell = (body) => { const f = path.join(dir, `sh-${++n}`); fs.writeFileSync(f, `#!/bin/sh\n${body}\n`, { mode: 0o755 }); return f; };
  const ask = async (body, ms = 5000) => { const from = Date.now(); return [await m.readLoginShellPath({ PATH: "/usr/bin:/bin", SHELL: body && shell(body) || path.join(dir, "missing") }, ms), Date.now() - from]; };
  assert.equal((await ask('echo welcome; PATH="/my tools:$PATH"; export PATH; eval "$2"; echo bye'))[0], "/my tools:/usr/bin:/bin");
  const [held, took] = await ask('sleep 4 & eval "$2"');
  assert.equal(held, "/usr/bin:/bin");
  assert.ok(took < 3000, "a program the profile left running is not waited for");
  assert.equal((await ask("exit 3"))[0], null);
  assert.equal((await ask(""))[0], null);
  const pid = path.join(dir, "pid"), [slow, waited] = await ask(`sleep 60 & echo $! > '${pid}'; wait`, 500);
  assert.equal(slow, null);
  assert.ok(waited < 3000);
  await new Promise((r) => setTimeout(r, 200));
  // Gone, or a zombie nobody has collected yet.
  const { spawnSync } = await import("node:child_process");
  assert.match(spawnSync("ps", ["-o", "stat=", "-p", fs.readFileSync(pid, "utf8").trim()], { encoding: "utf8" }).stdout, /^\s*(Z.*)?$/, "what it started ended with it");
});

test("Git: Apple's /usr/bin/git counts only with the developer tools; a Git that is too old gives way to a newer one", () => {
  const PATH = "relative:/usr/bin:/opt/homebrew/bin";
  const look = (files, appleReady, versions = {}) => { const ran = []; const r = m.detectMacGit(PATH, { isFile: (f) => files.includes(f), appleReady: () => appleReady, versionOf: (f) => { ran.push(f); return versions[f] ?? "2.45.0"; } }); return [r.gitExe, ran]; };
  const apple = "/usr/bin/git", brew = "/opt/homebrew/bin/git";
  assert.deepEqual(look([apple, brew], true), [apple, [apple]]);
  assert.deepEqual(look([apple, brew], false), [brew, [brew]]);
  assert.deepEqual(look([apple], false), [null, []], "it is not started: that would open Apple's dialog");
  assert.equal(look([apple, brew], true, { [apple]: "2.20.1" })[0], brew);
  assert.equal(look([apple], true, { [apple]: "2.20.1" })[0], apple);
  assert.equal(look(["/usr/local/bin/git"], false)[0], "/usr/local/bin/git", "installed while the app runs, not in its PATH");
});

test("Git on a Mac: looked for at each start, handed on without Git Bash, forgotten when it no longer works", () => {
  const git = path.join(dir, "git"), state = { schema: 1 };
  fs.writeFileSync(git, "");
  m.refreshGitRecord(state, () => ({ found: true, gitExe: git, bashExe: null, version: "2.39.5" }), "darwin");
  assert.deepEqual(m.envFromToolsState(state, "darwin"), { FLUXGATE_WORKBENCH_GIT_EXE: git });
  const { ok, source, path: shown } = m.currentGitStatus(state);
  assert.deepEqual([ok, source, shown], [true, "system", git]);
  assert.equal(m.gitRecordStale(state, "darwin"), true);
  m.refreshGitRecord(state, () => ({ found: false }), "darwin");
  assert.equal(state.git, undefined);
});

test("menu bar picture: 18 points, with twice the pixels for Retina", () => {
  const added = [];
  const nativeImage = {
    createFromPath: (file) => ({ resize: ({ width, height }) => ({ toPNG: () => `${file} ${width}x${height}` }) }),
    createEmpty: () => ({ addRepresentation: (r) => added.push(r) })
  };
  m.macTrayImage(nativeImage, "icon.png");
  assert.deepEqual(added, [{ scaleFactor: 1, buffer: "icon.png 18x18" }, { scaleFactor: 2, buffer: "icon.png 36x36" }]);
});

test("a window in full screen leaves it before it is hidden, on a Mac only", () => {
  const window = (full) => { const calls = []; return Object.assign(new EventEmitter(), { calls, isFullScreen: () => full, isDestroyed: () => false, hide: () => calls.push("hide"), setFullScreen: (v) => calls.push(v) }); };
  const mac = window(true);
  m.hideWindow(mac, "darwin");
  assert.deepEqual(mac.calls, [false]);
  mac.emit("leave-full-screen");
  assert.deepEqual(mac.calls, [false, "hide"]);
  for (const [full, platform] of [[false, "darwin"], [true, "win32"]]) { const w = window(full); m.hideWindow(w, platform); assert.deepEqual(w.calls, ["hide"]); }
});

test("browsers are found in both Applications folders", () => {
  const look = (...apps) => m.detectInstalledBrowsers({ HOME: "/Users/a" }, (f) => apps.includes(f), "darwin");
  assert.deepEqual(look("/Applications/Google Chrome.app"), { chrome: true, edge: false });
  assert.deepEqual(look("/Users/a/Applications/Microsoft Edge.app"), { chrome: false, edge: true });
  assert.deepEqual(m.detectInstalledBrowsers({}, () => true, "linux"), { chrome: false, edge: false });
});

test("the button shows the extension folder itself on a Mac, its manifest on Windows", async () => {
  const folder = path.join(dir, "shown"), origin = "http://127.0.0.1:1";
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, "manifest.json"), '{"manifest_version":3}');
  const frame = { url: `${origin}/` }, webContents = { mainFrame: frame, isDestroyed: () => false }, shown = [];
  for (const platform of ["darwin", "win32"]) {
    const handlers = {};
    m.registerExtensionBridge({ platform, ipcMain: { handle: (name, fn) => { handlers[name] = fn; } }, shell: { showItemInFolder: (f) => shown.push(f) }, extensionDir: () => folder, getAppOrigin: () => origin, getWindow: () => ({ isDestroyed: () => false, webContents }) });
    assert.deepEqual(await handlers[m.EXTENSION_REVEAL]({ sender: webContents, senderFrame: frame }), { ok: true });
  }
  assert.deepEqual(shown, [folder, path.join(folder, "manifest.json")]);
});

test("the extension is copied out of the app, anew with each version of the app", () => {
  const app = path.join(dir, "app"), copy = path.join(dir, "profile", "extension");
  const write = (text) => { fs.mkdirSync(path.join(app, "lib"), { recursive: true }); fs.writeFileSync(path.join(app, "manifest.json"), '{"manifest_version":3}'); fs.writeFileSync(path.join(app, "lib", "a.js"), text); };
  const read = () => fs.readFileSync(path.join(copy, "lib", "a.js"), "utf8");
  fs.mkdirSync(path.dirname(copy));
  write("one");
  assert.equal(m.extensionOutsideApp(app, copy, "1.0.0"), copy);
  fs.writeFileSync(path.join(copy, "old.js"), "");
  write("two");
  m.extensionOutsideApp(app, copy, "1.0.0");
  assert.equal(read(), "one");
  m.extensionOutsideApp(app, copy, "1.0.1");
  assert.deepEqual([read(), fs.existsSync(path.join(copy, "old.js"))], ["two", false]);
  fs.rmSync(path.join(copy, "manifest.json"));
  m.extensionOutsideApp(app, copy, "1.0.1");
  assert.ok(fs.existsSync(path.join(copy, "manifest.json")), "a damaged copy is replaced");
  assert.equal(m.extensionOutsideApp(app, path.join(dir, "no", "such", "\0"), "1"), app, "without a copy the original is named");
});

test("only the files Finder leaves behind do not count in a new data folder, on a Mac only", () => {
  assert.deepEqual([".DS_Store", ".localized", ".git", "a.txt"].map((f) => m.isFinderFile(f, "darwin")), [true, true, false, false]);
  assert.equal(m.isFinderFile(".DS_Store", "win32"), false);
});

test("a data folder moves into one that Finder has opened", { skip: process.platform !== "darwin" }, async () => {
  for (const strategy of ["rename", "copy"]) {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(dir, "move-"))), from = path.join(root, "from"), to = path.join(root, "to");
    for (const d of [from, to]) { fs.mkdirSync(d); fs.writeFileSync(path.join(d, ".DS_Store"), d); }
    fs.writeFileSync(path.join(from, "studio.sqlite3"), "db");
    let current = from;
    await m.migrateDataDir({ strategy, getDataDir: () => current, setDataDir: (d) => { current = d; }, isBackendAlive: () => false, stopWriters: async () => ({ ok: true }), startBackend() {}, waitHealthy: async () => {}, writeConfig() {}, readConfigRaw: () => null, restoreConfigRaw() {}, userDataDir: path.join(root, "profile"), installDir: null, appVersion: "0.0.0", locale: "en" }, { targetDir: to, migrateFiles: true });
    assert.equal(current, to, strategy);
    assert.equal(fs.readFileSync(path.join(to, "studio.sqlite3"), "utf8"), "db");
  }
});

test("the package declares fluxgate:// except in a qa build, and the oldest macOS of the installer", () => {
  const text = fs.readFileSync(path.resolve(import.meta.dirname, "../../../tools/package-mac/build.mjs"), "utf8");
  assert.match(MINIMUM_MACOS, /^\d+$/);
  assert.match(text, /minimumSystemVersion: `\$\{MINIMUM_MACOS\}\.0`/);
  assert.match(text, /\.\.\.\(kind === "qa" \? \{\} : \{ protocols: \[\{ name: "Fluxgate", schemes: \["fluxgate"\] \}\] \}\)/);
});

test("the installer never puts a letter outside ASCII right after $name: the shell of macOS takes it for a part of the name", () => {
  for (const name of ["install.sh", "qa/install-test.sh"]) {
    const text = fs.readFileSync(path.resolve(import.meta.dirname, "../../../tools/package-mac", name), "utf8");
    assert.deepEqual(text.match(/\$\w+[^\x00-\x7f]/g) ?? [], [], name);
  }
});
