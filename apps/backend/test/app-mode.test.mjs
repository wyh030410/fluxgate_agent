// Chat or Code at the start of the app: what is remembered, and what decides while nothing is (module of the interface).
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const src = path.resolve("../frontend/src"), KEY = "fluxgate-agent:app-mode", store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k) };
let dir, starts = 0;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/app-mode-"));
  const { build } = await import("esbuild");
  await build({
    entryPoints: [path.join(src, "sidebar/lib/appMode.js")], alias: { "@": src }, bundle: true, format: "esm", platform: "node", outfile: path.join(dir, "lib.mjs"), logLevel: "error",
    // The app's own folders are told apart by this one function; the rest of its module needs a page.
    plugins: [{ name: "own-folders", setup: (b) => { b.onLoad({ filter: /newSessionDraft\.js$/ }, () => ({ contents: "export const fn_la = (p) => /workbench-scratch/.test(p);" })); } }]
  });
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
/** The app started with this remembered. */
const start = (stored) => {
  store.clear();
  if (stored) store.set(KEY, stored);
  return import(`${pathToFileURL(path.join(dir, "lib.mjs")).href}?${++starts}`);
};
const chat = { id: "c", noFolder: true }, folder = { id: "f" };

test("a new computer starts in chat, and nothing is stored by that", async () => {
  const m = await start();
  assert.equal(m.appMode.value, "chat");
  m.settleAppMode([], []);
  assert.deepEqual([m.appMode.value, store.has(KEY)], ["chat", false]);
});

test("what is stored wins; an unknown value counts as nothing", async () => {
  let m = await start("code");
  m.settleAppMode([chat], []);
  assert.equal(m.appMode.value, "code");
  m = await start("chat");
  m.settleAppMode([folder], []);
  assert.equal(m.appMode.value, "chat");
  m = await start("other");
  m.settleAppMode([folder], []);
  assert.equal(m.appMode.value, "code");
});

test("who works with folders comes to Code, who only chats stays in chat", async () => {
  let m = await start();
  m.settleAppMode([chat, folder], []);
  assert.deepEqual([m.appMode.value, store.get(KEY)], ["code", "code"]);
  m = await start();
  m.settleAppMode([], [{ rootPath: "C:\\shop" }]);
  assert.equal(store.get(KEY), "code");
  m = await start();
  m.settleAppMode([chat], [{ rootPath: "C:\\x", noFolder: true }, { rootPath: "C:\\data\\workbench-scratch\\1" }]);
  assert.deepEqual([m.appMode.value, store.get(KEY)], ["chat", "chat"]);
  // Decided once: a folder session made later in the same run changes nothing by itself.
  m.settleAppMode([chat, folder], []);
  assert.equal(m.appMode.value, "chat");
});

test("a click before the lists arrive wins, also on the mode that is open", async () => {
  const m = await start();
  m.setAppMode("chat");
  assert.equal(store.get(KEY), "chat");
  m.settleAppMode([folder], []);
  assert.equal(m.appMode.value, "chat");
});
