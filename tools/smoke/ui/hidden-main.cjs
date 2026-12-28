// Electron entry for hidden UI acceptance runs (tools/smoke/ui/run.mjs starts it; never use it to ship).
// It loads the real desktop main process (apps/desktop/dist/main.js) with three changes:
//   - every BrowserWindow is created hidden and can never be shown, focused or maximized, so nothing
//     appears on the desktop of whoever runs it;
//   - shell.openExternal only records the URL (FLUXGATE_UI_OPEN_EXTERNAL=fail makes it reject, to
//     test the "browser did not open" path); no browser is ever started;
//   - native dialogs (dialog.showOpenDialog / showSaveDialog / showMessageBox / showErrorBox) are never
//     shown: answered as cancelled and recorded; system notifications and the tray icon are never
//     created (recorded);
//   - outbound connections are recorded: the main process and the backend utility process through
//     tools/smoke/outbound-recorder.mjs, renderers through Chromium's net log.
//   - menus that would open at the mouse pointer (Menu.popup) are never shown: recorded in ui.menus, where a
//     scenario can click an item (ui.menus.at(-1).click("Copy"));
//   - nothing is registered with the system: the fluxgate:// protocol, start at login and the jump list are
//     only recorded (a packaged app would register them for the user who runs this).
// With FLUXGATE_UI_PAYLOAD (run.mjs --packaged) the app is the packaged one in that resources directory.
// FLUXGATE_UI_MARKER is written once all of this is in place, before any code of the app runs.
// After the main window has loaded the app, the scenario module (FLUXGATE_UI_SCENARIO) runs in this
// process with a small driver (ui) that sends real input events (sendInputEvent: keyDown, char,
// keyUp, mouseDown, mouseUp) to the hidden window. Results go to FLUXGATE_UI_RESULT as JSON.
"use strict";
const Module = require("node:module");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const repo = path.resolve(__dirname, "../../..");
const resultFile = process.env.FLUXGATE_UI_RESULT;
const scenarioFile = process.env.FLUXGATE_UI_SCENARIO;
const opened = [];
const revealed = [];
// What openPath was called with; `pick.openPath` is the text it fails with.
const launched = [];
const dialogs = [];
// What a dialog said: { name, options }.
const dialogCalls = [];
const menus = [];
/** The folder the next folder dialog answers with (ui.pickFolder); without one it is cancelled. */
let nextFolder = null;
// What dialogs answer: ui.pick.path, the chosen folder from now on; ui.pick.button, the number of the button.
const ui_pick = { openPath: "", path: null, button: 0, notifications: false };
/** Tray icons and system notifications the app asked for (none is ever shown). */
const trays = [], notifications = [];
/** System-wide key combinations of the app: never registered here. ui.shortcuts.press runs one; `taken` belong to "another program". */
const shortcuts = { held: new Map(), taken: new Set(), log: [], press: (key) => { const run = shortcuts.held.get(key); run?.(); return !!run; } };
const openFails = process.env.FLUXGATE_UI_OPEN_EXTERNAL === "fail";
const recorder = pathToFileURL(path.join(repo, "tools/smoke/outbound-recorder.mjs")).href;
// The backend loads the harness's own Electron-ABI better-sqlite3 (run.mjs, sqlite-redirect.mjs).
const backendPreload = pathToFileURL(path.join(repo, "tools/smoke/ui/backend-preload.mjs")).href;
const payload = process.env.FLUXGATE_UI_PAYLOAD || null;
const packagedAsar = payload && path.join(payload, "app.asar");
const shellUi = [];

const load = Module._load;
let wrapped = null;
Module._load = function (request, ...rest) {
  const mod = load.call(this, request, ...rest);
  if (request !== "electron" || !mod || !mod.BrowserWindow) return mod;
  if (wrapped) return wrapped;
  // Named BrowserWindow: Electron's getAllWindows() keeps only windows whose constructor has that name.
  const HiddenWindow = class BrowserWindow extends mod.BrowserWindow {
    constructor(opts = {}) {
      super({ ...opts, ...(process.platform === "darwin" ? { enableLargerThanScreen: true } : {}), show: false, paintWhenInitiallyHidden: true, webPreferences: { ...(opts.webPreferences || {}), backgroundThrottling: false } });
      // A hidden window produces no frames, so CSS animations / transitions never end and closing
      // dialogs stay in the DOM (animationend never fires). Animations are not under test: zero them.
      this.webContents.on("did-finish-load", () => {
        if (process.env.FLUXGATE_UI_NO_ANIM !== "0") this.webContents.insertCSS("*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}").catch(() => {});
      });
    }
    show() { shellUi.push("window.show"); }
    showInactive() {}
    focus() {}
    maximize() {}
    moveTop() {}
    flashFrame() {}
    setAlwaysOnTop() {}
  };
  const shell = new Proxy(mod.shell, {
    get(t, k) {
      if (k === "openExternal") return async (url) => { opened.push(String(url)); if (openFails) throw new Error("ui harness: openExternal set to fail"); };
      // Would open an Explorer / Finder window on the desktop: only recorded.
      if (k === "showItemInFolder") return (file) => { revealed.push(String(file)); };
      if (k === "openPath") return async (file) => { launched.push(String(file)); if (!ui_pick.openPath) revealed.push(String(file)); return ui_pick.openPath; };
      const v = t[k];
      return typeof v === "function" ? v.bind(t) : v;
    }
  });
  const utilityProcess = new Proxy(mod.utilityProcess, {
    get(t, k) {
      // Electron's utility process ignores --import in execArgv; NODE_OPTIONS in its environment works.
      if (k === "fork") return (file, args, opts = {}) => {
        const env = { ...(opts.env || process.env) };
        if (packagedAsar) return t.fork(path.join(__dirname, "packaged", "backend.mjs"), args, { ...opts, env: { ...env, FLUXGATE_UI_PACKAGED_BACKEND: file } });
        // Computer use never sees the real desktop here: the fake one with made-up windows and apps.
        env.FLUXGATE_WORKBENCH_CU_DRIVER = "fake";
        env.FLUXGATE_STUDIO_PACKAGED = "0";
        env.NODE_OPTIONS = `${env.NODE_OPTIONS ? `${env.NODE_OPTIONS} ` : ""}--import=${backendPreload}`;
        return t.fork(file, args, { ...opts, env });
      };
      const v = t[k];
      return typeof v === "function" ? v.bind(t) : v;
    }
  });
  // Native dialogs (folder / file pickers, message boxes) would appear on the desktop: never shown,
  // answered as cancelled, and recorded.
  const stub = (fn) => Object.assign(fn, { __fluxgateDialogStub: true });
  const stubs = {
    showOpenDialog: stub(async () => { dialogs.push("showOpenDialog"); const dir = nextFolder ?? ui_pick.path; nextFolder = null; return { canceled: !dir, filePaths: dir ? [dir] : [] }; }),
    showSaveDialog: stub(async () => { dialogs.push("showSaveDialog"); return { canceled: true, filePath: undefined }; }),
    showOpenDialogSync: stub(() => { dialogs.push("showOpenDialogSync"); return undefined; }),
    showSaveDialogSync: stub(() => { dialogs.push("showSaveDialogSync"); return undefined; }),
    showMessageBox: stub(async () => { dialogs.push("showMessageBox"); return { response: ui_pick.button, checkboxChecked: false }; }),
    showMessageBoxSync: stub(() => { dialogs.push("showMessageBoxSync"); return 0; }),
    showErrorBox: stub(() => { dialogs.push("showErrorBox"); }),
    showCertificateTrustDialog: stub(async () => { dialogs.push("showCertificateTrustDialog"); })
  };
  for (const [name, fn] of Object.entries(stubs)) stubs[name] = stub((...args) => {
    dialogCalls.push({ name, options: name === "showErrorBox" ? { title: args[0], message: args[1] } : args.find((a) => a && typeof a === "object" && !(a instanceof mod.BrowserWindow)) ?? null });
    return fn(...args);
  });
  const popup = function () {
    const item = (i) => ({ label: i.label, type: i.type, enabled: i.enabled });
    menus.push({ items: this.items.map(item), click: (label) => {
      const hit = this.items.find((i) => i.label === label);
      if (!hit?.enabled) throw new Error(`no such menu item: ${label}`);
      hit.click();
    } });
  };
  mod.Menu.prototype.popup = popup;
  if (mod.Menu.prototype.popup !== popup) { process.stderr.write("ui harness: Menu.popup not intercepted: refusing to start\n"); process.exit(3); }
  const dialog = new Proxy(mod.dialog, {
    get(t, k) {
      if (Object.prototype.hasOwnProperty.call(stubs, k)) return stubs[k];
      const v = t[k];
      return typeof v === "function" ? v.bind(t) : v;
    }
  });
  // System notifications and the tray icon would appear on the desktop: never created, recorded.
  const inert = (label) => new Proxy(function () {}, { get: (_t, p) => (p === "then" ? undefined : p === "isDestroyed" ? () => false : (..._a) => { shellUi.push(`${label}.${String(p)}`); return inert(label); }) });
  const Notification = class Notification { constructor(o) { notifications.push({ title: o?.title, body: o?.body }); shellUi.push(`notification: ${String(o?.title ?? "").slice(0, 40)}`); } static isSupported() { return ui_pick.notifications; } show() { shellUi.push("notification.show"); } close() {} on() { return this; } once() { return this; } removeAllListeners() { return this; } };
  // The icon's menu and click handlers are kept, so that a scenario can use them (ui.trays).
  const Tray = function Tray() {
    shellUi.push("tray");
    const icon = { handlers: {}, menu: null }, rest = inert("tray");
    trays.push(icon);
    return new Proxy(rest, { get: (t, p) => p === "on" ? (name, fn) => { (icon.handlers[name] ??= []).push(fn); } : p === "setContextMenu" ? (menu) => { icon.menu = menu; } : t[p] });
  };
  // The app takes Esc system-wide while it operates an app, and the combination of the settings: the owner's keyboard is
  // not touched.
  const globalShortcut = {
    register(key, run) { const ok = !shortcuts.held.has(key) && !shortcuts.taken.has(key); shortcuts.log.push(`${ok ? "register" : "refused"} ${key}`); if (ok) shortcuts.held.set(key, run); return ok; },
    registerAll(keys, run) { for (const key of keys) this.register(key, run); },
    unregister(key) { shortcuts.log.push(`unregister ${key}`); shortcuts.held.delete(key); },
    unregisterAll() { shortcuts.held.clear(); },
    isRegistered: (key) => shortcuts.held.has(key)
  };
  wrapped = new Proxy(mod, {
    get(t, k) {
      if (k === "Notification") return Notification;
      if (k === "Tray") return Tray;
      if (k === "dialog") return dialog;
      if (k === "globalShortcut") return globalShortcut;
      if (k === "BrowserWindow") return HiddenWindow;
      if (k === "shell") return shell;
      if (k === "utilityProcess") return utilityProcess;
      if (k === "safeStorage" && process.env.FLUXGATE_UI_NO_SAFE_STORAGE) return { isEncryptionAvailable: () => false };
      return t[k];
    }
  });
  return wrapped;
};

const electron = require("electron");
const { app } = electron;
for (const name of ["setAsDefaultProtocolClient", "removeAsDefaultProtocolClient", "setLoginItemSettings", "setJumpList", "setUserTasks", "relaunch"]) {
  const recorded = () => { shellUi.push(`app.${name}`); return true; };
  app[name] = recorded;
  if (app[name] !== recorded) { process.stderr.write(`ui harness: app.${name} not intercepted: refusing to start\n`); process.exit(3); }
}
if (packagedAsar) {
  if (!app.isPackaged) { process.stderr.write("ui harness: not a packaged app: refusing to start\n"); process.exit(3); }
  app.setAppPath(packagedAsar);
  Object.defineProperty(process, "resourcesPath", { value: payload, configurable: true, enumerable: true });
}
// Refuse to start unless every native dialog entry point is intercepted (nothing may appear on the
// desktop of whoever runs this). Checked before the app's main process is loaded.
const DIALOG_ENTRY_POINTS = ["showOpenDialog", "showSaveDialog", "showOpenDialogSync", "showSaveDialogSync", "showMessageBox", "showMessageBoxSync", "showErrorBox", "showCertificateTrustDialog"];
const unguarded = DIALOG_ENTRY_POINTS.filter((k) => require("electron").dialog?.[k]?.__fluxgateDialogStub !== true);
if (unguarded.length) {
  process.stderr.write(`ui harness: native dialogs not intercepted (${unguarded.join(", ")}): refusing to start
`);
  if (resultFile) fs.writeFileSync(resultFile, JSON.stringify({ ok: false, checks: [], error: `dialog interception missing: ${unguarded.join(", ")}` }));
  process.exit(3);
}
// Chromium would fetch spell-check dictionaries from Google for new sessions; keep the run on loopback.
app.on("session-created", (ses) => {
  // Links of a scenario that names sites (FLUXGATE_UI_SERVE_HTTPS): their pages are made here, before the network is asked.
  if (process.env.FLUXGATE_UI_SERVE_HTTPS) ses.protocol.handle("https", (q) => new Response(`<!doctype html><title>${new URL(q.url).hostname}</title><h1>${new URL(q.url).hostname}</h1>`, { headers: { "content-type": "text/html" } }));
  try { ses.setSpellCheckerEnabled(false); ses.setSpellCheckerDictionaryDownloadURL("http://127.0.0.1:9/"); } catch {}
});
// The net log and the switches that keep Chromium itself quiet come on the command line (run.mjs).
if (!app.commandLine.hasSwitch("log-net-log")) { process.stderr.write("ui harness: no net log: refusing to start\n"); process.exit(3); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function driver() {
  const BW = electron.BrowserWindow;
  const ui = {
    opened,
    revealed,
    launched,
    dialogs,
    dialogCalls,
    menus,
    pick: ui_pick,
    trays,
    shortcuts,
    notifications,
    shellUi,
    pickFolder(dir) { nextFolder = dir; },
    sleep,
    windows: () => BW.getAllWindows(),
    // The app window: the one showing the backend origin.
    // The app window: served by the backend on loopback, and not a page of the (mock) site.
    win() {
      const site = (process.env.FLUXGATE_SITE_ORIGIN || "").replace(/\/+$/, "");
      // The main window is created first, so the lowest id among the candidates is the app.
      return BW.getAllWindows().filter((w) => {
        if (w.isDestroyed()) return false;
        const url = w.webContents.getURL();
        return /^http:\/\/127\.0\.0\.1:\d+\//.test(url) && !(site && url.startsWith(site + "/"));
      }).sort((a, b) => a.id - b.id)[0] || null;
    },
    async js(code, w = ui.win(), timeout = 20000) {
      if (!w) throw new Error("no app window");
      let timer;
      try {
        return await Promise.race([
          w.webContents.executeJavaScript(code, true),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`executeJavaScript timed out: ${code.slice(0, 80)}`)), timeout); })
        ]);
      } finally { clearTimeout(timer); }
    },
    async waitFor(code, { timeout = 20000, every = 100, w } = {}) {
      const end = Date.now() + timeout;
      let last;
      while (Date.now() < end) {
        try { last = await ui.js(`(async () => (${code}))()`, w || ui.win()); if (last) return last; } catch (e) { last = String(e); }
        await sleep(every);
      }
      throw new Error(`timeout waiting for ${code} (last: ${JSON.stringify(last)})`);
    },
    focus(w = ui.win()) { w.webContents.focus(); },
    // One physical key press as Windows delivers it: keyDown, char (Enter, Space, printable), keyUp.
    async press(keyCode, { w = ui.win(), modifiers = [], gap = 15 } = {}) {
      const wc = w.webContents;
      if (process.platform === "darwin" && modifiers.includes("control") && keyCode !== "Tab") {
        // The same combination on a Mac. Selecting and undoing are done by the Edit menu there, unless the page did it.
        const menu = { a: "selectAll", z: "undo" }[keyCode.toLowerCase()], keys = modifiers.map((m) => (m === "control" ? "meta" : m));
        if (menu) await ui.js(`(window.__uiKey = null, addEventListener("keydown", (e) => { window.__uiKey = e; }, { once: true, capture: true }), true)`, w);
        wc.sendInputEvent({ type: "keyDown", keyCode, modifiers: keys });
        await sleep(gap * 4);
        if (menu && !(await ui.js(`!!window.__uiKey?.defaultPrevented`, w))) wc[menu]();
        wc.sendInputEvent({ type: "keyUp", keyCode, modifiers: keys });
        return sleep(gap * 4);
      }
      wc.sendInputEvent({ type: "keyDown", keyCode, modifiers });
      await sleep(gap);
      const ch = keyCode === "Enter" || keyCode === "Return" ? "\r" : keyCode === "Space" ? " " : keyCode.length === 1 ? keyCode : null;
      if (ch) { wc.sendInputEvent({ type: "char", keyCode: ch, modifiers }); await sleep(gap); }
      wc.sendInputEvent({ type: "keyUp", keyCode, modifiers });
      await sleep(gap * 4);
    },
    // Text typed as Windows delivers it to a focused field: one char event per character.
    async type(text, { w = ui.win(), gap = 8 } = {}) {
      for (const ch of text) { w.webContents.sendInputEvent({ type: "char", keyCode: ch }); await sleep(gap); }
      await sleep(80);
    },
    async rect(selector, w = ui.win()) {
      return ui.js(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, visible: !!(r.width && r.height) && getComputedStyle(el).visibility !== "hidden", onTop: (() => { const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (el.contains(t) || t.contains(el)); })() }; })()`, w);
    },
    async rightClick(selector, w = ui.win()) {
      const r = await ui.rect(selector, w);
      if (!r?.visible) throw new Error(`not clickable: ${selector}`);
      const at = { x: Math.round(r.x + r.w / 2), y: Math.round(r.y + r.h / 2), button: "right", clickCount: 1 };
      w.webContents.sendInputEvent({ type: "mouseDown", ...at });
      await sleep(30);
      w.webContents.sendInputEvent({ type: "mouseUp", ...at });
      await sleep(250);
    },
    async clickAt(x, y, { w = ui.win(), modifiers = [] } = {}) {
      const wc = w.webContents;
      x = Math.round(x); y = Math.round(y);
      wc.sendInputEvent({ type: "mouseMove", x, y });
      wc.sendInputEvent({ type: "mouseDown", x, y, button: "left", clickCount: 1, modifiers });
      await sleep(30);
      wc.sendInputEvent({ type: "mouseUp", x, y, button: "left", clickCount: 1, modifiers });
      await sleep(120);
    },
    async click(selector, opts = {}) {
      const end = Date.now() + (opts.timeout ?? 8000), uncovered = Date.now() + 3000;
      let r = null;
      // Visible, at rest and on top: an entrance animation or a re-render can still move, replace or cover it.
      for (let last = null; ; ) {
        const now = await ui.rect(selector, opts.w);
        if (now?.visible && last && now.x === last.x && now.y === last.y && (now.onTop || Date.now() > uncovered)) { r = now; break; }
        if (!now?.visible && Date.now() > end) throw new Error(`not clickable: ${selector}`);
        if (now?.visible && Date.now() > end + 4000) throw new Error(`keeps moving: ${selector}`);
        last = now?.visible ? now : null;
        await sleep(opts.settle ?? 150);
      }
      await ui.clickAt(r.x + r.w / 2, r.y + r.h / 2, opts);
    },
    async api(pathname, init = {}) {
      return ui.js(`(async () => { const r = await fetch(${JSON.stringify(pathname)}, { ...${JSON.stringify(init)}, headers: { "Content-Type": "application/json", "X-Studio-Token": window.studioDesktop?.apiToken || "", ...(${JSON.stringify(init.headers || {})}) } }); let body = null; try { body = await r.json(); } catch {} return { status: r.status, body }; })()`);
    },
    /** DevTools protocol, for input that sendInputEvent has no form of (files dragged from the system). */
    async cdp(method, params = {}, w = ui.win()) {
      const d = w.webContents.debugger;
      if (!d.isAttached()) d.attach("1.3");
      return d.sendCommand(method, params);
    },
    /** Drag `files` over the element and, unless `drop` is false, drop them. */
    async dropFiles(selector, files, { drop = true } = {}) {
      const r = await ui.rect(selector), at = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      const data = { items: [], files, dragOperationsMask: 1 };
      await ui.cdp("Input.dispatchDragEvent", { type: "dragEnter", ...at, data });
      await ui.cdp("Input.dispatchDragEvent", { type: "dragOver", ...at, data });
      await sleep(250);
      if (drop) await ui.cdp("Input.dispatchDragEvent", { type: "drop", ...at, data });
    },
    async screenshot(file, w = ui.win()) {
      const img = await w.webContents.capturePage();
      fs.writeFileSync(file, img.toPNG());
    }
  };
  return ui;
}

async function runScenario() {
  const ui = driver();
  const result = { ok: false, checks: [], opened, dialogs, shellUi };
  ui.check = (name, pass, detail) => { result.checks.push({ name, pass: !!pass, ...(detail === undefined ? {} : { detail }) }); };
  try {
    const end = Date.now() + 60000;
    while (!ui.win() && Date.now() < end) await sleep(200);
    if (!ui.win()) throw new Error(`app window did not load (windows: ${JSON.stringify(ui.windows().map((w) => w.webContents.getURL()))})`);
    await ui.waitFor(`document.readyState === "complete" && !!document.getElementById("__nuxt")`);
    await require(scenarioFile)(ui);
    result.ok = result.checks.length > 0 && result.checks.every((c) => c.pass);
  } catch (e) {
    result.error = String(e && e.stack || e);
    if (resultFile) await ui.screenshot(`${resultFile}.error.png`).catch(() => {});
  }
  if (resultFile) fs.writeFileSync(resultFile, JSON.stringify(result, null, 1));
  // ui.quit = true: leave as a user does (the app ends its sessions first); otherwise the process just ends.
  if (ui.quit) {
    process.exitCode = result.ok ? 0 : 1;
    setTimeout(() => app.exit(process.exitCode), 15000);
    app.quit();
    return;
  }
  app.exit(result.ok ? 0 : 1);
}

(async () => {
  await import(recorder);
  fs.writeFileSync(process.env.FLUXGATE_UI_MARKER, String(process.pid));
  require(packagedAsar ? path.join(packagedAsar, "dist", "main.js") : path.join(repo, "apps/desktop/dist/main.js"));
  if (scenarioFile) app.whenReady().then(() => setTimeout(runScenario, 500));
})().catch((err) => { process.stderr.write(`ui harness: ${err?.stack ?? err}\n`); process.exit(3); });
