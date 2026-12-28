// The system-wide key combination, and the authorities for the downloads of the main process. Nothing is registered
// on this computer: the test plays Windows.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "shortcut-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const load = async (rel, name = path.basename(rel)) => {
  const outfile = path.join(root, `${name}.mjs`);
  await build({ entryPoints: [path.resolve(import.meta.dirname, "../../..", rel)], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error", alias: { "@": path.resolve(import.meta.dirname, "../../frontend/src") } });
  return import(pathToFileURL(outfile).href);
};
const desktop = await load("apps/desktop/src/workbench/global-shortcut.ts");
const page = await load("apps/frontend/src/shared/lib/globalShortcutRule.js");
const { isGlobalShortcut: backendRule } = await load("apps/backend/src/workbench/contracts/settings.ts");
const { createOwnAuthorities } = await load("apps/desktop/src/workbench/own-authorities.ts");

function windows() {
  const held = new Map(), others = new Set(), calls = [];
  return { held, others, calls, register(k, run) { calls.push(`+${k}`); if (others.has(k) || held.has(k)) return false; held.set(k, run); return true; }, unregister(k) { calls.push(`-${k}`); held.delete(k); } };
}

test("page, backend and main process agree on what a combination is", () => {
  const good = ["Ctrl+Alt+Space", "Ctrl+Shift+K", "Alt+Shift+9", "Ctrl+Alt+Shift+F12", "Ctrl+Cmd+J", "Shift+Cmd+A"];
  const bad = ["", null, 7, "Space", "Ctrl+C", "Shift+A", "Alt+Ctrl+A", "Ctrl+Ctrl+A", "Ctrl+Alt+", "Ctrl+Alt", "Ctrl+Alt+a", "Ctrl+Alt+Delete", "Ctrl+Alt+F13", "Ctrl+Alt+Space\n", "CommandOrControl+Shift+A"];
  for (const rule of [desktop.isGlobalShortcut, page.isGlobalShortcut, backendRule]) {
    assert.deepEqual(good.filter((v) => !rule(v)), []);
    assert.deepEqual(bad.filter((v) => rule(v)), []);
  }
});

test("registered only when chosen; changing, switching off and quitting give it back, and nothing else", () => {
  const w = windows();
  let pressed = 0;
  const s = desktop.createGlobalShortcut({ api: w, onPressed: () => pressed++ });
  w.register("Escape", () => {});
  assert.deepEqual([s.apply(null).state, s.apply("Ctrl+C").state, w.calls.length], ["off", "off", 1]);
  assert.equal(s.apply("Ctrl+Alt+Space").state, "on");
  s.apply("Ctrl+Alt+Space");
  assert.equal(w.calls.length, 2, "asked once");
  const old = w.held.get("Ctrl+Alt+Space");
  old();
  assert.equal(s.apply("Ctrl+Shift+K").state, "on");
  old();
  w.held.get("Ctrl+Shift+K")();
  assert.deepEqual([[...w.held.keys()], pressed >= 2], [["Escape", "Ctrl+Shift+K"], true]);
  s.apply(null);
  assert.deepEqual([...w.held.keys()], ["Escape"]);
  s.apply("Ctrl+Alt+Space"), s.dispose(), s.dispose();
  assert.deepEqual([...w.held.keys()], ["Escape"]);
});

test("a combination another program has is said, and ours as soon as it is free", () => {
  const w = windows(), s = desktop.createGlobalShortcut({ api: w, onPressed() {} });
  w.others.add("Ctrl+Alt+Space");
  assert.equal(s.apply("Ctrl+Alt+Space").state, "taken");
  s.dispose();
  assert.ok(!w.calls.includes("-Ctrl+Alt+Space"), "the other program's is left alone");
  s.apply("Ctrl+Alt+Space");
  w.others.clear();
  assert.equal(s.apply("Ctrl+Alt+Space").state, "on");
  const broken = desktop.createGlobalShortcut({ api: { register() { throw new Error("no"); }, unregister() {} }, onPressed() {} });
  assert.equal(broken.apply("Ctrl+Alt+Space").state, "taken");
});

test("while a new one is recorded the old one does not fire", () => {
  const w = windows(), s = desktop.createGlobalShortcut({ api: w, onPressed() {} });
  s.apply("Ctrl+Alt+Space");
  s.pause(true);
  assert.equal(w.held.size, 0);
  s.apply("Ctrl+Alt+Space");
  assert.equal(w.held.size, 0, "also when the settings are read meanwhile");
  assert.deepEqual([s.pause(false).state, w.held.size], ["on", 1]);
});

test("downloads trust this computer's authorities and the company's copy, and only while it is there", () => {
  const sets = [], api = { getCACertificates: (t) => (t === "system" ? ["SYS"] : ["NODE"]), setDefaultCACertificates: (l) => sets.push(l) }, file = path.join(root, "workbench", "network", "company-ca.pem");
  const refresh = createOwnAuthorities({ dataDir: () => root, api });
  refresh();
  const own = "-----BEGIN CERTIFICATE-----\nAA==\n-----END CERTIFICATE-----";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${own}\n`);
  refresh(), refresh();
  fs.rmSync(file);
  refresh();
  assert.deepEqual(sets, [["NODE", "SYS"], ["NODE", "SYS", own], ["NODE", "SYS"]]);
  createOwnAuthorities({ dataDir: () => root, api: {} })();
});

test("a Mac has its own default and signs, and its chords of the app are known in any order", () => {
  assert.deepEqual(["win", "mac"].map(page.defaultShortcut), ["Ctrl+Alt+Space", "Alt+Shift+Space"]);
  assert.ok(page.isGlobalShortcut(page.defaultShortcut("mac")));
  assert.deepEqual(["win", "mac"].map((p) => ["Ctrl", "Alt", "Shift", "Cmd", "K"].map((k) => page.keyLabel(k, p)).join("")), ["CtrlAltShiftCmdK", "⌃⌥⇧⌘K"]);
  const press = (platform, code, key, ...mods) => page.readShortcut({ code, key, ctrlKey: mods.includes("c"), altKey: mods.includes("a"), shiftKey: mods.includes("s"), metaKey: mods.includes("m") }, platform);
  assert.deepEqual(press("mac", "Space", "\u00a0", "a", "s"), { value: "Alt+Shift+Space" });
  for (const taken of [press("mac", "KeyD", "D", "s", "m"), press("mac", "KeyW", "w", "c", "m"), press("win", "KeyD", "D", "c", "s"), press("win", "KeyW", "w", "c", "a")]) assert.deepEqual(taken, { problem: "inUse" });
  assert.deepEqual([press("mac", "KeyD", "D", "c", "s"), press("win", "KeyJ", "j", "c", "a")], [{ value: "Ctrl+Shift+D" }, { value: "Ctrl+Alt+J" }]);
});
