// Native parts of the shell: which Git the app hands on, the right-click menu for text, errors while the app runs,
// the system proxy, the language of native texts, and links for a session on this computer.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test/.generated/shell-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const entry = path.join(dir, "entry.ts"), out = path.join(dir, "entry.mjs");
const names = ["workbench/tool-state", "text-menu", "runtime-errors", "system-proxy", "ui-locale", "native-texts", "workbench/deeplink", "workbench/deeplink-local", "workbench/folders"];
fs.writeFileSync(entry, names.map((n) => `export * from ${JSON.stringify(path.resolve("src", `${n}.ts`))};`).join("\n"));
await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error", external: ["electron"] });
const m = await import(pathToFileURL(out).href);
const file = (...p) => { const f = path.join(dir, ...p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, ""); return f; };

test("a system Git brings its Git Bash along, also with only Git\\cmd in PATH", { skip: process.platform !== "win32" }, () => {
  const git = file("Git", "cmd", "git.exe"), bash = file("Git", "bin", "bash.exe"), inner = file("Git", "mingw64", "bin", "git.exe");
  assert.equal(m.bashBeside(git), bash);
  assert.equal(m.bashBeside(inner), bash);
  const state = { schema: 1 };
  assert.equal(m.gitRecordStale(state), true);
  const r = m.refreshGitRecord(state, () => ({ found: true, gitExe: git, bashExe: bash, version: "2.45.0", source: "path" }));
  assert.deepEqual([r.changed, r.usable, m.gitRecordStale(state)], [true, true, false]);
  assert.deepEqual(m.applyToolsEnv({ FLUXGATE_WORKBENCH_SHELL: "powershell" }, state), { FLUXGATE_WORKBENCH_SHELL: "bash:system", FLUXGATE_WORKBENCH_GIT_EXE: git, FLUXGATE_WORKBENCH_GIT_BASH_PATH: bash });
});

test("a Git that was removed or moved is looked for again; what it left in the environment goes away", () => {
  const git = file("Moved", "cmd", "git.exe"), bash = file("Moved", "bin", "bash.exe");
  const state = { schema: 1, git: { source: "system", primaryExe: path.join(dir, "gone", "git.exe"), secondaryExe: path.join(dir, "gone", "bash.exe") } };
  assert.equal(m.gitRecordStale(state), true);
  m.refreshGitRecord(state, () => ({ found: true, gitExe: git, bashExe: bash, version: "2.45.0" }));
  assert.equal(state.git.primaryExe, git);
  fs.rmSync(path.join(dir, "Moved"), { recursive: true });
  m.refreshGitRecord(state, () => ({ found: false }));
  assert.equal(state.git, undefined);
  assert.deepEqual(m.applyToolsEnv({ FLUXGATE_WORKBENCH_SHELL: "bash:system", FLUXGATE_WORKBENCH_GIT_EXE: git, FLUXGATE_WORKBENCH_GIT_BASH_PATH: bash }, state), { FLUXGATE_WORKBENCH_SHELL: "powershell" });
});

test("a downloaded Git that is still there stays; one that is too old is not taken", () => {
  const bash = file("dl", "bin", "bash.exe"), git = file("dl", "cmd", "git.exe"), state = { schema: 1, git: { source: "downloaded", primaryExe: bash, secondaryExe: git } };
  assert.equal(m.gitRecordStale(state, "win32"), false);
  const old = { schema: 1 };
  assert.equal(m.refreshGitRecord(old, () => ({ found: true, gitExe: git, bashExe: bash, version: "2.20.1" })).usable, false);
  assert.equal(old.git, undefined);
});

test("right click: the text actions that are possible, in the language of the interface; nothing elsewhere", () => {
  const calls = [], target = new Proxy({}, { get: (_t, k) => () => calls.push(k) });
  const flags = { canUndo: false, canCut: true, canCopy: true, canPaste: true, canSelectAll: true };
  const menu = m.textMenuTemplate({ isEditable: true, selectionText: "a", editFlags: flags }, target, "en");
  assert.deepEqual(menu.filter((i) => i.label).map((i) => [i.label, i.enabled]), [["Undo", false], ["Cut", true], ["Copy", true], ["Paste", true], ["Select all", true]]);
  menu.find((i) => i.label === "Paste").click();
  assert.deepEqual(calls, ["paste"]);
  assert.deepEqual(m.textMenuTemplate({ isEditable: false, selectionText: "abc", editFlags: flags }, target, "zh").map((i) => i.label), ["复制"]);
  assert.equal(m.textMenuTemplate({ isEditable: false, selectionText: " ", editFlags: flags }, target, "zh"), null);
});

test("errors nobody caught: fatal while starting; later a rejection is logged and an exception asks once", async () => {
  let running = false, answer, restarts = 0;
  const fatal = [], log = [], asked = [];
  const e = m.createRuntimeErrors({ running: () => running, fatal: (x) => fatal.push(x.message), log: (l) => log.push(l), ask: (x) => { asked.push(x.message); return new Promise((r) => { answer = r; }); }, restart: () => restarts++ });
  e.onRejection(new Error("early")), e.onException(new Error("early too"));
  assert.deepEqual(fatal, ["early", "early too"]);
  running = true;
  e.onRejection(new Error("late"));
  assert.deepEqual([fatal.length, asked.length], [2, 0]);
  assert.match(log[0], /unhandled rejection: Error: late/);
  e.onException(new Error("one")), e.onException(new Error("two"));
  assert.deepEqual(asked, ["one"], "one question at a time");
  answer(false);
  await new Promise(setImmediate);
  assert.equal(restarts, 0);
  e.onException(new Error("three"));
  answer(true);
  await new Promise(setImmediate);
  assert.deepEqual([asked, restarts], [["one", "three"], 1]);
});

test("the system proxy: told at the start and again only when it changed", async () => {
  let answer = "PROXY 127.0.0.1:7890", timer;
  const changes = [], logs = [];
  const p = m.createSystemProxy({ gatewayUrl: "https://gateway.test", resolveProxy: async (url) => { if (answer === null) throw new Error("no answer"); return url.includes("gateway.test") ? answer : "DIRECT"; }, onChange: (v) => changes.push(v), log: (l) => logs.push(l), setTimer: (fn) => { timer = fn; } });
  await p.start();
  assert.deepEqual(p.current(), { gateway: "PROXY 127.0.0.1:7890", general: "DIRECT" });
  await p.check();
  assert.equal(changes.length, 1);
  answer = null;
  await p.check(), await p.check();
  assert.equal(p.current().gateway, "PROXY 127.0.0.1:7890", "a failed look keeps the last answer");
  assert.equal(logs.filter((l) => /not resolved/.test(l)).length, 1);
  answer = "DIRECT";
  timer();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(changes.at(-1).gateway, "DIRECT");
  assert.doesNotMatch(logs.join("\n"), /7890/, "the address is not logged");
});

test("native texts follow the language of the interface, before that the system's", () => {
  const data = path.join(dir, "locale");
  fs.mkdirSync(data);
  const store = () => m.createUiLocale({ dir: () => data, systemLocale: () => "de-DE" });
  const a = store();
  assert.equal(a.get(), "en");
  assert.equal(a.set("zh"), true);
  assert.equal(a.set("fr"), false);
  assert.deepEqual([a.get(), store().get()], ["zh", "zh"], "remembered for the next start");
  fs.writeFileSync(path.join(data, m.UI_LOCALE_FILE), "{");
  assert.equal(store().get(), "en");
});

test("a link for this computer: folder and message are taken only when harmless", () => {
  const p = (q) => m.parseLocalDeepLink(`fluxgate://code/new?${q}`, "win32");
  assert.deepEqual(p(`folder=${encodeURIComponent("C:\\work\\app")}&q=Hi%0Athere`), { ok: true, folder: "C:\\work\\app", promptDraft: "Hi\nthere" });
  assert.deepEqual(p("folder=C:/work/app"), { ok: true, folder: "C:\\work\\app", promptDraft: null });
  assert.deepEqual(p("prompt=Hi"), { ok: true, folder: null, promptDraft: "Hi" });
  for (const folder of ["\\\\server\\share", "//server/share", "\\\\?\\C:\\x", "C:\\a\\..\\b", "C:rel", "rel", "\\a", "C:\\a\u0000", "C:\\a:stream", "", "C:\\" + "a".repeat(1200)]) assert.equal(p(`folder=${encodeURIComponent(folder)}`).errorCode, "folder_invalid", folder);
  assert.equal(p(`q=${"a".repeat(14_000)}`).ok, true);
  assert.equal(p(`q=${"a".repeat(14_001)}`).errorCode, "prompt_too_long");
  assert.equal(p("q=a%1Bb").errorCode, "prompt_invalid");
  assert.equal(p("q=a&prompt=b").errorCode, "duplicate_parameter");
  assert.equal(p("q=a&q=b").errorCode, "duplicate_parameter");
  assert.equal(p("q=a&permissionMode=bypass").errorCode, "unknown_parameter");
  // A folder of this computer never goes with an SSH host: the SSH rules refuse it.
  assert.equal(p("ssh_host=h&folder=C%3A%5Ca"), null);
  assert.equal(m.evaluateSshDeepLink("fluxgate://code/new?ssh_host=h&folder=C%3A%5Ca", { signedIn: true, sshDisabled: false, dialogOpen: false, connections: [] }).errorCode, "unknown_parameter");
});

test("a link's folder is opened only for the shown link, once, after the user agreed", async () => {
  const handlers = new Map(), issued = [], sent = [];
  const frame = { url: "http://127.0.0.1:1/" }, contents = { mainFrame: frame, isDestroyed: () => false, getURL: () => frame.url, send: (_c, v) => sent.push(v) }, win = { isDestroyed: () => false, webContents: contents };
  const links = m.registerDeepLinks({ ipcMain: { handle: (c, f) => handlers.set(c, f), removeHandler: (c) => handlers.delete(c) }, getWindow: () => win, getAppOrigin: () => "http://127.0.0.1:1", isManagedSender: () => true, getGate: async () => ({ signedIn: true, dialogOpen: false, sshDisabled: false, connections: [] }), issueFolder: async (f) => { issued.push(f); return { ok: true, folderHandle: "h", displayPath: f }; } });
  const evaluation = await links.handleUrl("fluxgate://code/new?folder=C%3A%5Cwork");
  const confirm = (id, event = { sender: contents, senderFrame: frame }) => handlers.get("studio:workbench:deeplink:confirm-local")(event, id);
  if (process.platform !== "win32") return assert.equal(evaluation.errorCode, "folder_invalid");
  assert.equal(evaluation.status, "confirm_local");
  assert.equal(sent.length, 1);
  assert.deepEqual(issued, [], "nothing before the answer");
  assert.equal((await confirm("other")).error, "LINK_EXPIRED");
  assert.equal((await confirm(evaluation.linkId, { sender: {}, senderFrame: {} })).error, "FORBIDDEN");
  assert.deepEqual(await confirm(evaluation.linkId), { ok: true, folderHandle: "h", displayPath: "C:\\work" });
  assert.equal((await confirm(evaluation.linkId)).error, "LINK_EXPIRED");
  assert.deepEqual(issued, ["C:\\work"]);
  links.dispose();
  assert.equal(handlers.size, 0);
});
