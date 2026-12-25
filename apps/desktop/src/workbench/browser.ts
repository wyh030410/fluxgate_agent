// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { drawAtSize, fitEmulation, parseUserSize, readIcon, sendEmulation, sendMetrics, userHeight } from "./browser-emulation";
import { isWorkbenchSender } from "./folders";

import * as import_node_crypto7 from "node:crypto";
import * as import_node_fs5 from "node:fs";
import * as import_node_path8 from "node:path";
var BROWSER_PARTITION = "workbench-browser";
var PERSIST_PREFIX = "persist:";
var BROWSER_EVENT_CHANNEL = "studio:workbench:browser:event";
var BROWSER_CHANNELS = Object.freeze({
  open: "studio:workbench:browser:open",
  navigate: "studio:workbench:browser:navigate",
  back: "studio:workbench:browser:back",
  forward: "studio:workbench:browser:forward",
  reload: "studio:workbench:browser:reload",
  stop: "studio:workbench:browser:stop",
  close: "studio:workbench:browser:close",
  activate: "studio:workbench:browser:activate",
  resetSize: "studio:workbench:browser:reset-size",
  setSize: "studio:workbench:browser:set-size",
  list: "studio:workbench:browser:list",
  setBounds: "studio:workbench:browser:set-bounds",
  closeSession: "studio:workbench:browser:close-session",
  // W3-BROWSER-2
  openExternal: "studio:workbench:browser:open-external",
  popup: "studio:workbench:browser:popup",
  getSettings: "studio:workbench:browser:get-settings",
  setSettings: "studio:workbench:browser:set-settings",
  clearData: "studio:workbench:browser:clear-data"
});
var MAX_TABS_PER_SESSION = 12;
var MAX_TABS_TOTAL = 48;
var MAX_URL_LENGTH = 8192;
var POPUP_LIMIT = Object.freeze({ count: 3, windowMs: 1e4 });
var MAX_POPUP_WINDOWS_PER_SESSION = 2;
var POPUP_GESTURE_WINDOW_MS = 5e3;
var POPUP_MAX_SHARE = 0.8;
var POPUP_DEFAULT_SIZE = Object.freeze({ width: 600, height: 700 });
var GESTURE_INPUT_TYPES = /* @__PURE__ */ new Set(["mouseDown", "mouseUp", "rawKeyDown", "keyDown", "char", "touchStart", "touchEnd", "gestureTap", "gestureTapDown", "gestureLongPress"]);
var EXTERNAL_OPEN_LIMIT = Object.freeze({ count: 5, windowMs: 1e4 });
var KEPT_SESSION_COOKIE_SECONDS = 7 * 24 * 60 * 60;
var ALLOWED_PERMISSIONS = /* @__PURE__ */ new Set(["clipboard-sanitized-write"]);
var OPEN_LINKS_IN = ["ask", "builtin", "system"];
var DEFAULT_BROWSER_SETTINGS = Object.freeze({ enabled: true, keepCookies: false, openLinksIn: "ask" });
function parseWindowFeatures(features) {
  const out = {};
  if (typeof features !== "string" || features.length > 2e3) return out;
  for (const part of features.split(/[,;]/)) {
    const m = /^\s*(width|innerwidth|height|innerheight)\s*=\s*(\d{1,5})\s*$/i.exec(part);
    if (!m) continue;
    const n = Number(m[2]);
    if (/width/i.test(m[1])) out.width = n;
    else out.height = n;
  }
  return out;
}
function popupBounds(host, features) {
  const asked = parseWindowFeatures(features);
  if (!host || !(host.width > 0) || !(host.height > 0)) {
    return { width: Math.min(asked.width ?? POPUP_DEFAULT_SIZE.width, 1200), height: Math.min(asked.height ?? POPUP_DEFAULT_SIZE.height, 1e3), center: true };
  }
  const maxW = Math.max(1, Math.floor(host.width * POPUP_MAX_SHARE));
  const maxH = Math.max(1, Math.floor(host.height * POPUP_MAX_SHARE));
  const width = Math.min(Math.max(asked.width ?? POPUP_DEFAULT_SIZE.width, Math.min(320, maxW)), maxW);
  const height = Math.min(Math.max(asked.height ?? POPUP_DEFAULT_SIZE.height, Math.min(240, maxH)), maxH);
  return { x: Math.round(host.x + (host.width - width) / 2), y: Math.round(host.y + (host.height - height) / 2), width, height };
}
function guestWebPreferences(partition = BROWSER_PARTITION) {
  return {
    partition,
    contextIsolation: true,
    nodeIntegration: false,
    nodeIntegrationInSubFrames: false,
    nodeIntegrationInWorker: false,
    sandbox: true,
    webSecurity: true,
    allowRunningInsecureContent: false,
    webviewTag: false,
    experimentalFeatures: false,
    navigateOnDragDrop: false,
    // Spellcheck would download dictionaries from Google servers (unreachable in mainland China).
    spellcheck: false,
    safeDialogs: true,
    devTools: false,
    autoplayPolicy: "document-user-activation-required",
    enableWebSQL: false
  };
}
function disableSpellcheckDownloads(ses) {
  try {
    ses?.setSpellCheckerLanguages?.([]);
  } catch {
  }
}
var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var SESSION_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
var CONTROL_RE = /[\u0000-\u001f\u007f]/;
var MAX_COORD = 1e5;
function isSessionId(value) {
  return typeof value === "string" && SESSION_ID_RE.test(value);
}
function isTabId(value) {
  return typeof value === "string" && UUID_RE.test(value);
}
function isLoopbackHost(hostname) {
  const h = hostname.toLowerCase().replace(/\.$/, "");
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (h === "[::1]" || h === "[::]" || h === "0.0.0.0") return true;
  if (/^\[::ffff:7f[0-9a-f]{2}:[0-9a-f]{1,4}\]$/.test(h) || /^\[::ffff:127\.\d+\.\d+\.\d+\]$/.test(h)) return true;
  if (/^\[::ffff:0:0\]$/.test(h)) return true;
  return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h);
}
function effectivePort(u) {
  if (u.port) return u.port;
  if (u.protocol === "http:" || u.protocol === "ws:") return "80";
  if (u.protocol === "https:" || u.protocol === "wss:") return "443";
  return "";
}
function buildHostPolicy(appOrigin, extraOrigins = []) {
  const ports = /* @__PURE__ */ new Set();
  let known = false;
  for (const [i, origin] of [appOrigin, ...extraOrigins].entries()) {
    try {
      const u = new URL(origin);
      if ((u.protocol === "http:" || u.protocol === "https:") && isLoopbackHost(u.hostname) && effectivePort(u)) {
        ports.add(effectivePort(u));
        if (i === 0) known = true;
      }
    } catch {
    }
  }
  return { hostOwnedPorts: ports, known };
}
function isHostOwned(u, policy) {
  if (!isLoopbackHost(u.hostname)) return false;
  if (!policy.known) return true;
  return policy.hostOwnedPorts.has(effectivePort(u));
}
function classifyNavigation(raw, policy, opts = { mainFrame: true }) {
  if (typeof raw !== "string" || raw.length === 0) return { ok: false, reason: "invalid" };
  if (raw.length > MAX_URL_LENGTH) return { ok: false, reason: "too_long" };
  if (raw === "about:blank") return { ok: true, url: raw };
  let u;
  try {
    u = new URL(raw);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (u.protocol === "http:" || u.protocol === "https:") {
    if (u.username || u.password) return { ok: false, reason: "credentials" };
    if (isHostOwned(u, policy)) return { ok: false, reason: "host_owned" };
    return { ok: true, url: u.href };
  }
  if (!opts.mainFrame && (u.protocol === "data:" || u.protocol === "blob:" || u.href === "about:srcdoc" || u.href === "about:blank")) {
    return { ok: true, url: u.href };
  }
  return { ok: false, reason: "scheme" };
}
function shouldCancelRequest(raw, policy) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return true;
  }
  switch (u.protocol) {
    case "http:":
    case "https:":
    case "ws:":
    case "wss:":
      return isHostOwned(u, policy);
    case "file:":
      return true;
    default:
      return false;
  }
}
var BLOCKED_TYPED_SCHEMES = /^(?:javascript|vbscript|data|file|blob|about|chrome|chrome-extension|devtools|view-source|filesystem|ws|wss|ftp|mailto|ms-[a-z-]+|studio[a-z-]*):/i;
function normalizeAddress(input, policy) {
  if (typeof input !== "string") return { ok: false, reason: "invalid" };
  const value = input.trim();
  if (!value || CONTROL_RE.test(value)) return { ok: false, reason: "invalid" };
  if (value.length > MAX_URL_LENGTH) return { ok: false, reason: "too_long" };
  if (value === "about:blank") return { ok: true, url: value };
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) return classifyNavigation(value, policy);
  if (BLOCKED_TYPED_SCHEMES.test(value)) return { ok: false, reason: "scheme" };
  if (/\s/.test(value)) return { ok: false, reason: "invalid" };
  const hostPort = value.split(/[/?#]/, 1)[0] ?? "";
  const host = hostPort.startsWith("[") ? hostPort.slice(0, hostPort.indexOf("]") + 1) : hostPort.replace(/:\d*$/, "");
  if (!host) return { ok: false, reason: "invalid" };
  const plainHttp = isLoopbackHost(host) || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || /\.(?:local|test|internal|lan)$/i.test(host);
  if (!plainHttp && !host.includes(".")) return { ok: false, reason: "invalid" };
  return classifyNavigation(`${plainHttp ? "http" : "https"}://${value}`, policy);
}
function sanitizeUserAgent(ua) {
  const parts = ua.match(/\([^)]*\)|\S+/g) ?? [];
  const kept = parts.filter((part) => part.startsWith("(") || /^(?:Mozilla|AppleWebKit|Chrome|Safari)\//.test(part));
  return kept.join(" ");
}
function scaleBoundsForZoom(bounds, zoomFactor) {
  const factor = Number.isFinite(zoomFactor) && zoomFactor > 0 ? zoomFactor : 1;
  if (factor === 1) return bounds;
  return { x: bounds.x * factor, y: bounds.y * factor, width: bounds.width * factor, height: bounds.height * factor };
}
function clampBounds(bounds, container) {
  const x = Math.max(0, Math.floor(bounds.x));
  const y = Math.max(0, Math.floor(bounds.y));
  const width = Math.max(0, Math.min(Math.floor(bounds.width), container.width - x));
  const height = Math.max(0, Math.min(Math.floor(bounds.height), container.height - y));
  return { x, y, width, height };
}
function liesAboveOrLeftOfWindow(bounds) {
  return bounds.x + bounds.width <= 0 || bounds.y + bounds.height <= 0;
}
function resolveBrowserShortcut(input, platform) {
  if (input.type !== "keyDown" || typeof input.key !== "string") return null;
  const mac = platform === "darwin";
  const mod = mac ? !!input.meta : !!input.control;
  const key = input.key.length === 1 ? input.key.toLowerCase() : input.key;
  if (key === "F5") return "reload";
  if (mod && key === "r") return input.shift ? "hard-reload" : "reload";
  if (!mac && input.alt && key === "ArrowLeft") return "back";
  if (!mac && input.alt && key === "ArrowRight") return "forward";
  if (mac && input.meta && key === "[") return "back";
  if (mac && input.meta && key === "]") return "forward";
  if (input.control && key === "Tab") return input.shift ? "prev-tab" : "next-tab";
  if (mod && !input.shift && key === "l") return "focus-address";
  if (mod && !input.shift && key === "w") return "close-tab";
  if (mod && !input.shift && key === "t") return "new-tab";
  if (mod && input.shift && key === "b") return "toggle-browser";
  if (mod && input.shift && !input.alt && key === "s") return "pick-element";
  return null;
}
function noticeUrl(raw) {
  if (typeof raw !== "string") return "";
  let text = raw;
  try {
    const u = new URL(raw);
    if (u.username || u.password) {
      u.username = "";
      u.password = "";
      text = u.href;
    }
  } catch {
  }
  return text.length > 512 ? `${text.slice(0, 509)}...` : text;
}
function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function hasOnlyKeys(value, required, optional = []) {
  const keys = Object.keys(value);
  return required.every((k) => keys.includes(k)) && keys.every((k) => required.includes(k) || optional.includes(k));
}
function parseBounds(value) {
  if (value === null) return null;
  if (!isPlainObject(value) || !hasOnlyKeys(value, ["x", "y", "width", "height"])) return void 0;
  const { x, y, width, height } = value;
  const finite = (n, min) => typeof n === "number" && Number.isFinite(n) && n >= min && n <= MAX_COORD;
  if (!finite(x, -MAX_COORD) || !finite(y, -MAX_COORD) || !finite(width, 0) || !finite(height, 0)) return void 0;
  return { x, y, width, height };
}
function classifyExternalUrl(raw, policy) {
  if (typeof raw !== "string" || raw.length === 0) return { ok: false, reason: "invalid" };
  if (raw.length > MAX_URL_LENGTH) return { ok: false, reason: "too_long" };
  if (CONTROL_RE.test(raw)) return { ok: false, reason: "invalid" };
  let u;
  try {
    u = new URL(raw.trim());
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return { ok: false, reason: "scheme" };
  if (u.username || u.password) return { ok: false, reason: "credentials" };
  if (isHostOwned(u, policy)) return { ok: false, reason: "host_owned" };
  return { ok: true, url: u.href };
}
function popupWindowTitle(url, title, openerUrl) {
  const hostOf = (raw) => {
    try {
      const u = new URL(raw);
      return u.protocol === "http:" || u.protocol === "https:" ? u.host : "";
    } catch {
      return "";
    }
  };
  const host = hostOf(url) || hostOf(openerUrl) || "about:blank";
  const clean = String(title ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  return clean && clean !== host ? `${host} \u2014 ${clean}` : host;
}
function parseSettingsPatch(value) {
  if (!isPlainObject(value) || !hasOnlyKeys(value, [], ["enabled", "keepCookies", "openLinksIn"])) return void 0;
  const patch = {};
  if ("enabled" in value) {
    if (typeof value.enabled !== "boolean") return void 0;
    patch.enabled = value.enabled;
  }
  if ("keepCookies" in value) {
    if (typeof value.keepCookies !== "boolean") return void 0;
    patch.keepCookies = value.keepCookies;
  }
  if ("openLinksIn" in value) {
    if (!OPEN_LINKS_IN.includes(value.openLinksIn)) return void 0;
    patch.openLinksIn = value.openLinksIn;
  }
  return Object.keys(patch).length ? patch : void 0;
}
function readBrowserState(file) {
  const fallback = { v: 1, ...DEFAULT_BROWSER_SETTINGS, persistentMayHoldData: false };
  if (!file) return fallback;
  try {
    const raw = JSON.parse(import_node_fs5.default.readFileSync(file, "utf8"));
    const patch = parseSettingsPatch({ enabled: raw.enabled, keepCookies: raw.keepCookies, openLinksIn: raw.openLinksIn });
    return { ...fallback, ...patch ?? {}, persistentMayHoldData: raw.persistentMayHoldData === true };
  } catch {
    return import_node_fs5.default.existsSync(file) ? { ...fallback, persistentMayHoldData: true } : fallback;
  }
}
function writeBrowserState(file, state2) {
  if (!file) return;
  try {
    import_node_fs5.default.mkdirSync(import_node_path8.default.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    import_node_fs5.default.writeFileSync(tmp, JSON.stringify(state2));
    import_node_fs5.default.renameSync(tmp, file);
  } catch {
  }
}
function cookieSetDetails(cookie, opts = {}) {
  const domain = (cookie.domain ?? "").replace(/^\./, "");
  if (!domain || !cookie.name) return null;
  const host = domain.includes(":") && !domain.startsWith("[") ? `[${domain}]` : domain;
  const details = {
    url: `${cookie.secure ? "https" : "http"}://${host}${cookie.path || "/"}`,
    name: cookie.name,
    value: cookie.value,
    path: cookie.path || "/",
    secure: !!cookie.secure,
    httpOnly: !!cookie.httpOnly,
    sameSite: cookie.sameSite ?? "unspecified"
  };
  if (!cookie.hostOnly) details.domain = cookie.domain;
  if (typeof cookie.expirationDate === "number" && !cookie.session) details.expirationDate = cookie.expirationDate;
  else if (opts.sessionLifetimeSeconds) details.expirationDate = Math.floor((opts.now ?? Date.now()) / 1e3) + opts.sessionLifetimeSeconds;
  return details;
}
function createBrowserManager(ctx) {
  const memoryPartition = ctx.partition ?? BROWSER_PARTITION;
  if (!memoryPartition || memoryPartition.startsWith(PERSIST_PREFIX)) throw new Error("Workbench browser partition must be in-memory");
  const persistentPartition = `${PERSIST_PREFIX}${memoryPartition}`;
  const platform = ctx.platform ?? process.platform;
  const tabs = /* @__PURE__ */ new Map();
  const popups = /* @__PURE__ */ new Map();
  const sessions = /* @__PURE__ */ new Map();
  let visible = null;
  let attached = null;
  const guestSessions = /* @__PURE__ */ new Map();
  let localProfile = null;
  let destroyed = false;
  const hookedWindows = /* @__PURE__ */ new Map();
  const pendingPopups = /* @__PURE__ */ new Map();
  let externalTimes = [];
  let state2 = readBrowserState(ctx.statePath);
  let startupCleanup = null;
  let startupChecked = false;
  const log = (line) => {
    try {
      ctx.log?.(`[workbench-browser] ${line}`);
    } catch {
    }
  };
  const policy = () => buildHostPolicy(safeCall(ctx.getAppOrigin, ""), safeCall(() => ctx.getHostOwnedOrigins?.() ?? [], []));
  const settings = () => ({ enabled: state2.enabled, keepCookies: state2.keepCookies, openLinksIn: state2.openLinksIn });
  const saveState = () => writeBrowserState(ctx.statePath, state2);
  function usableWindow() {
    try {
      const win = ctx.getWindow();
      if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return null;
      return win;
    } catch {
      return null;
    }
  }
  function emit(event) {
    const win = usableWindow();
    if (!win) return;
    try {
      const expected = new URL(ctx.getAppOrigin());
      if (new URL(win.webContents.mainFrame.url).origin !== expected.origin) return;
      win.webContents.send(BROWSER_EVENT_CHANNEL, event);
    } catch {
    }
  }
  function snapshot(tab) {
    const s = tab.state;
    return { ...s, error: s.error ? { ...s.error } : null };
  }
  function popupSnapshot(popup) {
    const s = popup.state;
    return { ...s, error: s.error ? { ...s.error } : null };
  }
  function emitTab(tab) {
    if (!tab.closed) emit({ type: "tab", sessionId: tab.sessionId, tab: snapshot(tab) });
  }
  function emitPopup(popup) {
    if (!popup.closed) emit({ type: "popup", sessionId: popup.sessionId, popup: popupSnapshot(popup) });
  }
  function emitBlocked(sessionId, tabId, reason, url) {
    log(`blocked ${reason}`);
    emit({ type: "blocked", sessionId, tabId, reason, url: noticeUrl(url) });
  }
  function partitionSession(partition) {
    const ses = ctx.electron.session.fromPartition(partition);
    disableSpellcheckDownloads(ses);
    return ses;
  }
  function hardenedSession(partition) {
    const existing = guestSessions.get(partition);
    if (existing) return existing;
    const ses = partitionSession(partition);
    ses.setPermissionRequestHandler((_wc, permission, callback) => callback(ALLOWED_PERMISSIONS.has(permission)));
    ses.setPermissionCheckHandler((_wc, permission) => ALLOWED_PERMISSIONS.has(permission));
    ses.setDevicePermissionHandler?.(() => false);
    ses.setBluetoothPairingHandler?.((_details, callback) => callback({ confirmed: false }));
    ses.on?.("select-hid-device", (event, _details, callback) => {
      event.preventDefault();
      callback();
    });
    ses.on?.("select-usb-device", (event, _details, callback) => {
      event.preventDefault();
      callback();
    });
    ses.on?.("select-serial-port", (event, _ports, _wc, callback) => {
      event.preventDefault();
      callback("");
    });
    ses.setSpellCheckerEnabled?.(false);
    if (ctx.userAgent) ses.setUserAgent(sanitizeUserAgent(ctx.userAgent));
    let lastCancelLog = 0;
    ses.webRequest.onBeforeRequest((details, callback) => {
      const cancel = shouldCancelRequest(details.url, policy());
      if (cancel && Date.now() - lastCancelLog > 2e3) {
        lastCancelLog = Date.now();
        log(`request cancelled (${details.resourceType ?? "unknown"})`);
      }
      callback({ cancel });
    });
    ses.webRequest.onBeforeSendHeaders((details, callback) => {
      const requestHeaders = { ...details.requestHeaders };
      for (const name of Object.keys(requestHeaders)) if (name.toLowerCase() === "x-studio-token") delete requestHeaders[name];
      callback({ requestHeaders });
    });
    ses.on("will-download", (event, item, wc) => {
      event.preventDefault();
      const owner = wc ? ownerOf(wc) : null;
      emitBlocked(owner?.sessionId ?? "", owner?.tabId ?? null, "download", safeCall(() => item.getURL(), ""));
    });
    guestSessions.set(partition, ses);
    return ses;
  }
  function partitionFor(s) {
    if (s.remote) return memoryPartition;
    if (!localProfile) {
      localProfile = state2.keepCookies ? "persistent" : "memory";
      log(`profile ${localProfile}`);
    }
    if (localProfile === "persistent") {
      if (!state2.persistentMayHoldData) {
        state2.persistentMayHoldData = true;
        saveState();
      }
      return persistentPartition;
    }
    return memoryPartition;
  }
  function cleanupAtStartup() {
    if (startupChecked) return;
    startupChecked = true;
    if (state2.keepCookies || !state2.persistentMayHoldData) return;
    startupCleanup = clearSession(partitionSession(persistentPartition)).then(() => {
      if (!state2.keepCookies && localProfile !== "persistent") {
        state2.persistentMayHoldData = false;
        saveState();
      }
      log("persistent profile cleared at startup");
    }, () => log("persistent profile cleanup failed"));
  }
  async function clearSession(ses) {
    await ses.clearStorageData();
    await ses.clearCache();
    await safeAsync(() => ses.clearAuthCache());
    await safeAsync(() => ses.clearHostResolverCache());
  }
  async function copyCookies(from, to, keepSession) {
    const list = await from.cookies.get({});
    let copied = 0;
    for (const cookie of list) {
      const details = cookieSetDetails(cookie, keepSession ? { sessionLifetimeSeconds: KEPT_SESSION_COOKIE_SECONDS } : {});
      if (!details) continue;
      try {
        await to.cookies.set(details);
        copied++;
      } catch {
      }
    }
    return copied;
  }
  function ownerOf(wc) {
    for (const tab of tabs.values()) if (!tab.closed && tab.view.webContents === wc) return { sessionId: tab.sessionId, tabId: tab.id };
    for (const popup of popups.values()) if (!popup.closed && safeCall(() => popup.window.webContents, null) === wc) return { sessionId: popup.sessionId, tabId: popup.openerTabId };
    return null;
  }
  function hookWindow(win) {
    if (hookedWindows.has(win)) return;
    const onClosed = () => {
      hookedWindows.delete(win);
      destroyAll();
    };
    const onHostNavigation = (details, ...rest) => {
      const isMainFrame = typeof details?.isMainFrame === "boolean" ? details.isMainFrame : rest[2] === true;
      const isSameDocument = typeof details?.isSameDocument === "boolean" ? details.isSameDocument : rest[1] === true;
      if (isMainFrame && !isSameDocument) resetVisibility();
    };
    const onHostGone = () => resetVisibility();
    win.once("closed", onClosed);
    win.webContents.on("did-start-navigation", onHostNavigation);
    win.webContents.on("render-process-gone", onHostGone);
    hookedWindows.set(win, () => {
      try {
        win.removeListener("closed", onClosed);
      } catch {
      }
      try {
        win.webContents.removeListener("did-start-navigation", onHostNavigation);
      } catch {
      }
      try {
        win.webContents.removeListener("render-process-gone", onHostGone);
      } catch {
      }
    });
  }
  function resetVisibility() {
    const hadView = attached !== null || visible !== null;
    visible = null;
    layout();
    if (hadView) emit({ type: "reset" });
  }
  function detachCurrent() {
    if (!attached) return;
    const { tab, win } = attached;
    attached = null;
    let hadFocus = false;
    try {
      hadFocus = !tab.view.webContents.isDestroyed() && tab.view.webContents.isFocused();
    } catch {
    }
    try {
      if (!win.isDestroyed()) win.contentView.removeChildView(tab.view);
    } catch {
    }
    if (hadFocus) try {
      if (!win.isDestroyed()) win.webContents.focus();
    } catch {
    }
  }
  /** It works on a page that is drawn, and the page takes the new size only when its bounds change after that. */
  async function dropGivenSize(tab) {
    if (tab.emulation) return;
    try {
      await tab.view.webContents.debugger.sendCommand("Emulation.clearDeviceMetricsOverride");
      if (attached?.tab !== tab) return;
      const bounds = tab.view.getBounds();
      tab.view.setBounds({ ...bounds, width: Math.max(1, bounds.width - 1) });
      setTimeout(layout, 50);
    } catch {
    }
  }
  function layout() {
    const win = usableWindow();
    const session2 = visible ? sessions.get(visible.sessionId) : void 0;
    const desired = win && visible && session2?.activeTabId ? tabs.get(session2.activeTabId) ?? null : null;
    if (attached && (attached.tab !== desired || attached.win !== win)) detachCurrent();
    if (!desired || !win || !visible) return;
    let zoom = 1;
    try {
      zoom = win.webContents.getZoomFactor();
    } catch {
    }
    const scaled = scaleBoundsForZoom(visible.bounds, zoom);
    if (liesAboveOrLeftOfWindow(scaled)) {
      detachCurrent();
      return;
    }
    const [cw = 0, ch = 0] = safeCall(() => win.getContentSize(), [0, 0]);
    const clamped = clampBounds(scaled, { width: cw, height: ch });
    if (clamped.width === 0 || clamped.height === 0) {
      detachCurrent();
      return;
    }
    if (!attached) {
      hookWindow(win);
      win.contentView.addChildView(desired.view);
      attached = { tab: desired, win };
      // The panel gives the size now, not the one that Claude's tools gave the hidden page.
      if (safeCall(() => desired.view.webContents.debugger.isAttached(), false)) setTimeout(() => dropGivenSize(desired), 100);
    }
    // A page of a given size has round corners, one that fills the panel has none.
    safeCall(() => desired.view.setBorderRadius?.(desired.emulation ? Math.round(8 * zoom) : 0), void 0);
    if (!desired.emulation) return desired.view.setBounds(clamped);
    const height = desired.emulation.preset ? userHeight(desired.emulation, clamped) : desired.emulation.height;
    const resized = height !== desired.emulation.height;
    if (resized) desired.emulation = { ...desired.emulation, height };
    const { scale, bounds } = fitEmulation(desired.emulation, clamped);
    desired.view.setBounds(bounds);
    if (desired.emulationScale !== scale || resized) {
      desired.emulationScale = scale;
      void applyEmulation(desired).catch(() => {
      });
      showSize(desired);
      emitTab(desired);
    }
  }
  function showSize(tab) {
    const e = tab.emulation;
    tab.state.viewport = e ? { width: e.width, height: e.height, scale: tab.emulationScale, preset: e.preset ?? null } : null;
  }
  /** A size the user chose works without the debugger, which stays free for Claude's tools. */
  async function applyEmulation(tab) {
    const wc = tab.view.webContents;
    if (wc.isDestroyed()) return;
    if (wc.debugger.isAttached()) await sendEmulation(wc, tab.emulation, tab.emulationScale);
    else if (tab.emulation?.preset) drawAtSize(wc, tab.emulation, tab.emulationScale);
  }
  /** A page size chosen by Claude's tools; `null` gives the page the size of the panel again. */
  async function setEmulation(tab, emulation) {
    if (!emulation && !tab.emulation) return;
    const byUser = !!tab.emulation?.preset;
    tab.emulation = emulation;
    tab.emulationScale = 1;
    showSize(tab);
    const wc = tab.view.webContents;
    if (byUser && !wc.isDestroyed()) safeCall(() => wc.disableDeviceEmulation(), void 0);
    if (!wc.isDestroyed() && wc.debugger.isAttached()) await sendEmulation(wc, emulation).catch((err) => {
      if (emulation) throw err;
    });
    emitTab(tab);
    if (attached?.tab !== tab) return;
    layout();
    if (emulation?.preset) await applyEmulation(tab);
    if (!emulation) await dropGivenSize(tab);
  }
  function sessionRecord(sessionId, remote = false) {
    let s = sessions.get(sessionId);
    if (!s) {
      s = { order: [], activeTabId: null, remote };
      sessions.set(sessionId, s);
    }
    return s;
  }
  function refreshNav(tab) {
    const wc = tab.view.webContents;
    try {
      const history = wc.navigationHistory;
      tab.state.canGoBack = history.canGoBack();
      tab.state.canGoForward = history.canGoForward();
    } catch {
    }
  }
  function load(tab, url) {
    tab.state.error = null;
    tab.state.crashed = false;
    tab.state.url = url;
    tab.view.webContents.loadURL(url).catch(() => {
    });
  }
  function guardContents(wc, owner) {
    wc.on("will-frame-navigate", (details) => {
      const verdict = classifyNavigation(details.url, policy(), { mainFrame: details.isMainFrame });
      if (verdict.ok) return;
      details.preventDefault();
      emitBlocked(owner().sessionId, owner().tabId, verdict.reason, details.url);
    });
    wc.on("will-redirect", (details) => {
      const verdict = classifyNavigation(details.url, policy(), { mainFrame: details.isMainFrame });
      if (verdict.ok) return;
      details.preventDefault();
      emitBlocked(owner().sessionId, owner().tabId, verdict.reason, details.url);
    });
    wc.on("will-attach-webview", (event) => event.preventDefault());
    wc.on("select-client-certificate", (event, _url, _list, callback) => {
      event.preventDefault();
      callback();
    });
    wc.on("select-bluetooth-device", (event, _devices, callback) => {
      event.preventDefault();
      callback("");
    });
  }
  function takePopupSlot(tab, url) {
    const now = Date.now();
    tab.popupTimes = tab.popupTimes.filter((t) => now - t < POPUP_LIMIT.windowMs);
    if (tab.popupTimes.length >= POPUP_LIMIT.count) {
      emitBlocked(tab.sessionId, tab.id, "popup_limit", url);
      return false;
    }
    tab.popupTimes.push(now);
    return true;
  }
  function popupWindowCount(sessionId) {
    const now = Date.now();
    const pending = (pendingPopups.get(sessionId) ?? []).filter((t) => now - t < 5e3);
    pendingPopups.set(sessionId, pending);
    let open = 0;
    for (const p of popups.values()) if (!p.closed && p.sessionId === sessionId) open++;
    return open + pending.length;
  }
  function popupAsTab(tab, url, disposition) {
    setImmediate(() => {
      if (destroyed || tab.closed || !state2.enabled) return;
      const result = createTab(tab.sessionId, url, disposition !== "background-tab");
      if (!result.ok) emitBlocked(tab.sessionId, tab.id, "tab_limit", url);
    });
  }
  function popupWindowOptions(tab, features) {
    const host = usableWindow();
    const bounds = popupBounds(host ? safeCall(() => host.getBounds(), null) : null, features);
    return {
      ...host ? { parent: host } : {},
      ...bounds,
      show: ctx.showPopupWindows !== false,
      autoHideMenuBar: true,
      fullscreenable: false,
      backgroundColor: "#ffffff",
      minWidth: Math.min(320, bounds.width),
      minHeight: Math.min(240, bounds.height),
      // Final say over the page's window features: the exact hardened preferences of a tab.
      webPreferences: guestWebPreferences(tab.partition)
    };
  }
  function wireGuest(tab) {
    const wc = tab.view.webContents;
    const update = () => emitTab(tab);
    wc.on("did-start-loading", () => {
      tab.state.loading = true;
      update();
    });
    wc.on("did-stop-loading", () => {
      tab.state.loading = false;
      refreshNav(tab);
      update();
    });
    wc.on("did-navigate", (_e, url) => {
      // Pages of one site share their icon: it stays until the new one is there.
      if (safeCall(() => new URL(url).origin, "") !== tab.iconSite) tab.state.favicon = null;
      tab.iconOf = null;
      tab.state.url = url;
      tab.state.title = "";
      tab.state.error = null;
      tab.state.crashed = false;
      refreshNav(tab);
      update();
      // Another process may draw the new page: it gets the size again.
      if (tab.emulation?.preset) void applyEmulation(tab).catch(() => {
      });
    });
    wc.on("page-favicon-updated", (_e, icons) => {
      const icon = Array.isArray(icons) ? icons.find((u) => typeof u === "string" && u.length <= MAX_URL_LENGTH) : null;
      if (!icon || icon === tab.iconOf) return;
      tab.iconOf = icon;
      void readIcon(wc.session, icon).then((data) => {
        if (tab.closed || tab.iconOf !== icon) return;
        tab.state.favicon = data;
        tab.iconSite = safeCall(() => new URL(tab.state.url).origin, "");
        update();
      });
    });
    wc.on("did-navigate-in-page", (_e, url, isMainFrame) => {
      if (isMainFrame) {
        tab.state.url = url;
        refreshNav(tab);
        update();
      }
    });
    wc.on("page-title-updated", (_e, title) => {
      tab.state.title = String(title).slice(0, 300);
      update();
    });
    wc.on("did-fail-load", (_e, code, description, validatedURL, isMainFrame) => {
      if (!isMainFrame || code === -3) return;
      tab.state.error = { code, description: String(description || "Navigation failed").slice(0, 200) };
      if (validatedURL) tab.state.url = validatedURL;
      tab.state.loading = false;
      update();
    });
    wc.on("render-process-gone", () => {
      tab.state.crashed = true;
      tab.state.loading = false;
      update();
    });
    guardContents(wc, () => ({ sessionId: tab.sessionId, tabId: tab.id }));
    wc.on("input-event", (_event, input) => {
      if (GESTURE_INPUT_TYPES.has(String(input?.type ?? ""))) tab.lastInputAt = Date.now();
    });
    wc.on("before-input-event", (event, input) => {
      const action = resolveBrowserShortcut(input, platform);
      if (!action) return;
      event.preventDefault();
      runShortcut(tab, action);
    });
    wc.setWindowOpenHandler(({ url, disposition, features }) => {
      const verdict = classifyNavigation(url, policy());
      if (!verdict.ok) {
        emitBlocked(tab.sessionId, tab.id, verdict.reason, url);
        return { action: "deny" };
      }
      if (!state2.enabled || tab.closed) return { action: "deny" };
      if (disposition === "new-window") {
        if (!tab.lastInputAt || Date.now() - tab.lastInputAt > POPUP_GESTURE_WINDOW_MS) {
          log("popup window without recent user input: opened as a tab");
          if (verdict.url === "about:blank") return { action: "deny" };
          if (!takePopupSlot(tab, url)) return { action: "deny" };
          popupAsTab(tab, verdict.url, "foreground-tab");
          return { action: "deny" };
        }
        if (popupWindowCount(tab.sessionId) >= MAX_POPUP_WINDOWS_PER_SESSION) {
          emitBlocked(tab.sessionId, tab.id, "popup_limit", url);
          return { action: "deny" };
        }
        if (!takePopupSlot(tab, url)) return { action: "deny" };
        tab.lastInputAt = 0;
        pendingPopups.get(tab.sessionId).push(Date.now());
        return { action: "allow", outlivesOpener: false, overrideBrowserWindowOptions: popupWindowOptions(tab, features) };
      }
      if (verdict.url === "about:blank") return { action: "deny" };
      if (!takePopupSlot(tab, url)) return { action: "deny" };
      popupAsTab(tab, verdict.url, disposition);
      return { action: "deny" };
    });
    wc.on("did-create-window", (child, details) => adoptPopup(tab, child, typeof details?.url === "string" ? details.url : ""));
    wc.once("destroyed", () => removeTab(tab.id, true));
  }
  function popupIsSafe(tab, child) {
    try {
      const cwc = child.webContents;
      if (cwc.session !== tab.view.webContents.session) return false;
      const p = cwc.getLastWebPreferences?.();
      if (!p) return false;
      return p.contextIsolation === true && p.sandbox === true && p.nodeIntegration !== true && p.nodeIntegrationInSubFrames !== true && p.webviewTag !== true && !p.preload;
    } catch {
      return false;
    }
  }
  function adoptPopup(tab, child, requestedUrl) {
    const pending = pendingPopups.get(tab.sessionId);
    if (pending?.length) pending.shift();
    if (destroyed || tab.closed || !state2.enabled || !popupIsSafe(tab, child)) {
      log("popup window refused");
      try {
        child.destroy();
      } catch {
      }
      return;
    }
    const cwc = child.webContents;
    const popup = {
      id: (0, import_node_crypto7.randomUUID)(),
      sessionId: tab.sessionId,
      openerTabId: tab.id,
      window: child,
      closed: false,
      state: { popupId: "", sessionId: tab.sessionId, openerTabId: tab.id, url: safeCall(() => cwc.getURL(), "") || requestedUrl.slice(0, MAX_URL_LENGTH) || "about:blank", title: "", loading: true, error: null }
    };
    popup.state.popupId = popup.id;
    popups.set(popup.id, popup);
    const update = () => emitPopup(popup);
    guardContents(cwc, () => ({ sessionId: popup.sessionId, tabId: popup.openerTabId }));
    cwc.on("did-start-loading", () => {
      popup.state.loading = true;
      update();
    });
    cwc.on("did-stop-loading", () => {
      popup.state.loading = false;
      update();
    });
    cwc.on("did-navigate", (_e, url) => {
      popup.state.url = url;
      popup.state.title = "";
      popup.state.error = null;
      update();
    });
    cwc.on("page-title-updated", (_e, title) => {
      popup.state.title = String(title).slice(0, 300);
      update();
    });
    cwc.on("did-fail-load", (_e, code, description, validatedURL, isMainFrame) => {
      if (!isMainFrame || code === -3) return;
      popup.state.error = { code, description: String(description || "Navigation failed").slice(0, 200) };
      if (validatedURL) popup.state.url = validatedURL;
      popup.state.loading = false;
      update();
    });
    cwc.on("render-process-gone", () => {
      popup.state.error = { code: 0, description: "RENDERER_GONE" };
      popup.state.loading = false;
      update();
    });
    cwc.on("content-bounds-updated", (event) => {
      event.preventDefault();
    });
    cwc.on("before-input-event", (event, input) => {
      const action = resolveBrowserShortcut(input, platform);
      if (action === "close-tab") {
        event.preventDefault();
        closePopup(popup);
      } else if (action === "reload" || action === "hard-reload") {
        event.preventDefault();
        retryPopup(popup);
      }
    });
    cwc.setWindowOpenHandler(({ url, disposition }) => {
      const verdict = classifyNavigation(url, policy());
      if (!verdict.ok) {
        emitBlocked(popup.sessionId, popup.openerTabId, verdict.reason, url);
        return { action: "deny" };
      }
      const opener = tabs.get(popup.openerTabId);
      if (!opener || verdict.url === "about:blank" || !state2.enabled || !takePopupSlot(opener, url)) return { action: "deny" };
      popupAsTab(opener, verdict.url, disposition);
      return { action: "deny" };
    });
    const applyTitle = () => {
      try {
        if (!child.isDestroyed()) child.setTitle(popupWindowTitle(popup.state.url, popup.state.title, tab.state.url));
      } catch {
      }
    };
    child.on("page-title-updated", (event, title) => {
      event.preventDefault();
      popup.state.title = String(title).slice(0, 300);
      applyTitle();
    });
    cwc.on("did-navigate", applyTitle);
    applyTitle();
    child.once("closed", () => removePopup(popup.id));
    log(`popup window opened (${safeCall(() => new URL(popup.state.url).origin, "about:blank")})`);
    update();
  }
  function removePopup(popupId) {
    const popup = popups.get(popupId);
    if (!popup || popup.closed) return;
    popup.closed = true;
    popups.delete(popupId);
    if (!destroyed) emit({ type: "popup-closed", sessionId: popup.sessionId, popupId });
  }
  function closePopup(popup) {
    try {
      if (!popup.window.isDestroyed()) popup.window.destroy();
    } catch {
    }
    removePopup(popup.id);
  }
  function retryPopup(popup) {
    const wc = safeCall(() => popup.window.webContents, null);
    if (!wc || safeCall(() => wc.isDestroyed(), true)) return;
    if (popup.state.error || !safeCall(() => wc.getURL(), "")) {
      const verdict = classifyNavigation(popup.state.url, policy());
      if (!verdict.ok) return;
      popup.state.error = null;
      wc.loadURL(verdict.url).catch(() => {
      });
    } else {
      wc.reload();
    }
  }
  function closePopupsWhere(match) {
    for (const popup of [...popups.values()]) if (match(popup)) closePopup(popup);
  }
  function createTab(sessionId, url, activate2, remote = false) {
    if (destroyed) return { ok: false, error: "UNAVAILABLE" };
    if (!state2.enabled) return { ok: false, error: "DISABLED" };
    const s = sessionRecord(sessionId, remote);
    if (s.order.length >= MAX_TABS_PER_SESSION || tabs.size >= MAX_TABS_TOTAL) return { ok: false, error: "LIMIT_REACHED" };
    cleanupAtStartup();
    const partition = partitionFor(s);
    hardenedSession(partition);
    const host = usableWindow();
    if (host) hookWindow(host);
    const view = new ctx.electron.WebContentsView({ webPreferences: guestWebPreferences(partition) });
    try {
      view.setBackgroundColor("#ffffff");
    } catch {
    }
    const tab = {
      id: (0, import_node_crypto7.randomUUID)(),
      sessionId,
      view,
      partition,
      popupTimes: [],
      lastInputAt: 0,
      closed: false,
      state: { tabId: "", sessionId, url, title: "", loading: true, canGoBack: false, canGoForward: false, error: null, crashed: false, viewport: null, favicon: null },
      iconOf: null,
      iconSite: "",
      emulation: null,
      emulationScale: 1
    };
    tab.state.tabId = tab.id;
    tabs.set(tab.id, tab);
    s.order.push(tab.id);
    wireGuest(tab);
    const becameActive = activate2 || !s.activeTabId;
    if (becameActive) s.activeTabId = tab.id;
    load(tab, url);
    log(`tab opened (${safeCall(() => new URL(url).origin, "about:blank")})`);
    emitTab(tab);
    if (becameActive) emit({ type: "active", sessionId, activeTabId: tab.id });
    layout();
    return { ok: true, tab: snapshot(tab) };
  }
  function removeTab(tabId, alreadyDestroyed = false) {
    const tab = tabs.get(tabId);
    if (!tab || tab.closed) return false;
    tab.closed = true;
    if (attached?.tab === tab) detachCurrent();
    tabs.delete(tabId);
    closePopupsWhere((p) => p.openerTabId === tabId);
    const s = sessions.get(tab.sessionId);
    let activeChanged = false;
    if (s) {
      const index = s.order.indexOf(tabId);
      if (index >= 0) s.order.splice(index, 1);
      if (s.activeTabId === tabId) {
        s.activeTabId = s.order[Math.min(Math.max(index, 0), s.order.length - 1)] ?? null;
        activeChanged = true;
      }
    }
    if (!alreadyDestroyed) {
      try {
        if (!tab.view.webContents.isDestroyed()) tab.view.webContents.close();
      } catch {
      }
    }
    if (!destroyed) {
      emit({ type: "tab-closed", sessionId: tab.sessionId, tabId });
      if (activeChanged) emit({ type: "active", sessionId: tab.sessionId, activeTabId: s?.activeTabId ?? null });
      layout();
    }
    return true;
  }
  function activate(sessionId, tabId) {
    const tab = tabs.get(tabId);
    const s = sessions.get(sessionId);
    if (!tab || tab.sessionId !== sessionId || !s) return false;
    if (s.activeTabId !== tabId) {
      s.activeTabId = tabId;
      emit({ type: "active", sessionId, activeTabId: tabId });
    }
    layout();
    return true;
  }
  function runShortcut(tab, action) {
    const wc = tab.view.webContents;
    switch (action) {
      case "reload":
        wc.reload();
        break;
      case "hard-reload":
        wc.reloadIgnoringCache();
        break;
      case "back":
        if (wc.navigationHistory.canGoBack()) wc.navigationHistory.goBack();
        break;
      case "forward":
        if (wc.navigationHistory.canGoForward()) wc.navigationHistory.goForward();
        break;
      case "close-tab":
        removeTab(tab.id);
        break;
      case "next-tab":
      case "prev-tab": {
        const s = sessions.get(tab.sessionId);
        if (!s || s.order.length < 2) break;
        const index = s.order.indexOf(tab.id);
        const next = s.order[(index + (action === "next-tab" ? 1 : -1) + s.order.length) % s.order.length];
        activate(tab.sessionId, next);
        break;
      }
      default: {
        emit({ type: "shortcut", sessionId: tab.sessionId, action });
        const win = usableWindow();
        try {
          win?.webContents.focus();
        } catch {
        }
      }
    }
  }
  function tabOf(sessionId, tabId) {
    const tab = tabs.get(tabId);
    return tab && !tab.closed && tab.sessionId === sessionId ? tab : null;
  }
  function destroyAll() {
    visible = null;
    detachCurrent();
    closePopupsWhere(() => true);
    for (const id of [...tabs.keys()]) removeTab(id);
  }
  async function flushProfiles() {
    if (startupCleanup) await startupCleanup.catch(() => {
    });
    if (state2.keepCookies) {
      const persistent = partitionSession(persistentPartition);
      const memory = localProfile === "memory" ? guestSessions.get(memoryPartition) : void 0;
      if (memory) await copyCookies(memory, persistent, true);
      if (localProfile === "persistent" || memory) {
        const own = (await persistent.cookies.get({})).filter((c) => c.session);
        for (const cookie of own) {
          const details = cookieSetDetails(cookie, { sessionLifetimeSeconds: KEPT_SESSION_COOKIE_SECONDS });
          if (details) await persistent.cookies.set(details).catch(() => {
          });
        }
        await safeAsync(() => persistent.cookies.flushStore());
        state2.persistentMayHoldData = true;
      }
    } else if (state2.persistentMayHoldData) {
      await clearSession(partitionSession(persistentPartition));
      state2.persistentMayHoldData = false;
      log("persistent profile cleared at quit");
    }
    saveState();
  }
  return {
    partition: memoryPartition,
    persistentPartition,
    policy,
    open(sessionId, rawUrl, options = {}) {
      if (destroyed) return { ok: false, error: "UNAVAILABLE" };
      if (!state2.enabled) return { ok: false, error: "DISABLED" };
      const p = policy();
      if (!p.known) return { ok: false, error: "UNAVAILABLE" };
      const verdict = normalizeAddress(rawUrl, p);
      if (!verdict.ok) return { ok: false, error: "URL_NOT_ALLOWED", reason: verdict.reason };
      if (options.reuse && verdict.url !== "about:blank") {
        const origin = new URL(verdict.url).origin;
        const s = sessions.get(sessionId);
        const existing = s?.order.map((id) => tabs.get(id)).find((t) => t && safeCall(() => new URL(t.state.url).origin, "") === origin);
        if (existing) {
          if (existing.state.url !== verdict.url) load(existing, verdict.url);
          if (options.activate !== false) activate(sessionId, existing.id);
          emitTab(existing);
          return { ok: true, tab: snapshot(existing) };
        }
      }
      return createTab(sessionId, verdict.url, options.activate !== false, options.remote === true);
    },
    navigate(sessionId, tabId, rawUrl) {
      const tab = tabOf(sessionId, tabId);
      if (!tab) return { ok: false, error: "NOT_FOUND" };
      const verdict = normalizeAddress(rawUrl, policy());
      if (!verdict.ok) return { ok: false, error: "URL_NOT_ALLOWED", reason: verdict.reason };
      load(tab, verdict.url);
      emitTab(tab);
      return { ok: true, tab: snapshot(tab) };
    },
    command(sessionId, tabId, op) {
      const tab = tabOf(sessionId, tabId);
      if (!tab) return { ok: false, error: "NOT_FOUND" };
      const wc = tab.view.webContents;
      switch (op) {
        case "back":
          if (wc.navigationHistory.canGoBack()) wc.navigationHistory.goBack();
          break;
        case "forward":
          if (wc.navigationHistory.canGoForward()) wc.navigationHistory.goForward();
          break;
        case "reload":
          if (tab.state.error || tab.state.crashed || !wc.getURL()) load(tab, tab.state.url);
          else wc.reload();
          break;
        case "stop":
          wc.stop();
          break;
        case "close":
          removeTab(tab.id);
          break;
        case "activate":
          activate(sessionId, tab.id);
          break;
        case "resetSize":
          void setEmulation(tab, null).catch(() => {
          });
          break;
      }
      return { ok: true };
    },
    list(sessionId) {
      const s = sessions.get(sessionId);
      const list = (s?.order ?? []).map((id) => tabs.get(id)).filter((t) => !!t).map(snapshot);
      const own = [...popups.values()].filter((p) => !p.closed && p.sessionId === sessionId).map(popupSnapshot);
      return { ok: true, tabs: list, activeTabId: s?.activeTabId ?? null, popups: own };
    },
    /** `null` hides this session's view; a rect shows it and hides every other session. */
    setBounds(sessionId, bounds) {
      if (bounds === null) {
        if (visible?.sessionId === sessionId) visible = null;
      } else {
        visible = { sessionId, bounds };
      }
      layout();
      return { ok: true };
    },
    closeSession(sessionId) {
      const s = sessions.get(sessionId);
      const ids = s ? [...s.order] : [];
      if (visible?.sessionId === sessionId) visible = null;
      closePopupsWhere((p) => p.sessionId === sessionId);
      for (const id of ids) removeTab(id);
      sessions.delete(sessionId);
      layout();
      return { ok: true, closed: ids.length };
    },
    /** Pane controls for a sign-in popup window: bring it to front, retry a failed load, cancel. */
    popup(sessionId, popupId, action) {
      const popup = popups.get(popupId);
      if (!popup || popup.closed || popup.sessionId !== sessionId) return { ok: false, error: "NOT_FOUND" };
      if (action === "close") closePopup(popup);
      else if (action === "retry") retryPopup(popup);
      else {
        try {
          if (popup.window.isMinimized()) popup.window.restore();
          if (ctx.showPopupWindows !== false) popup.window.show();
          popup.window.focus();
        } catch {
        }
      }
      return { ok: true };
    },
    /** BROWSER-03: hand a link to the system browser. */
    async openExternal(rawUrl) {
      if (destroyed || !ctx.openExternal) return { ok: false, error: "UNAVAILABLE" };
      const verdict = classifyExternalUrl(rawUrl, policy());
      if (!verdict.ok) return { ok: false, error: "URL_NOT_ALLOWED", reason: verdict.reason };
      const now = Date.now();
      externalTimes = externalTimes.filter((t) => now - t < EXTERNAL_OPEN_LIMIT.windowMs);
      if (externalTimes.length >= EXTERNAL_OPEN_LIMIT.count) return { ok: false, error: "LIMIT_REACHED" };
      externalTimes.push(now);
      try {
        await ctx.openExternal(verdict.url);
        log(`opened in system browser (${safeCall(() => new URL(verdict.url).origin, "")})`);
        return { ok: true };
      } catch {
        return { ok: false, error: "UNAVAILABLE" };
      }
    },
    getSettings() {
      return { ok: true, settings: settings(), profile: localProfile };
    },
    setSettings(patch) {
      const before = settings();
      state2 = { ...state2, ...patch };
      saveState();
      if (before.enabled && !state2.enabled) {
        destroyAll();
        log("browser turned off");
      }
      if (!before.keepCookies && state2.keepCookies && localProfile === "memory") {
        const memory = guestSessions.get(memoryPartition);
        if (memory) {
          state2.persistentMayHoldData = true;
          saveState();
          void copyCookies(memory, partitionSession(persistentPartition), true).catch(() => log("cookie copy failed"));
        }
      }
      const next = settings();
      emit({ type: "settings", settings: next });
      return { ok: true, settings: next };
    },
    /** BROWSER-06: cookies, site storage, caches and HTTP auth of every profile; tabs stay open. */
    async clearData() {
      if (destroyed) return { ok: false, error: "UNAVAILABLE" };
      const cleared = [];
      try {
        if (startupCleanup) await startupCleanup.catch(() => {
        });
        const memory = guestSessions.get(memoryPartition);
        if (memory) {
          await clearSession(memory);
          cleared.push("memory");
        }
        if (guestSessions.has(persistentPartition) || state2.persistentMayHoldData) {
          await clearSession(guestSessions.get(persistentPartition) ?? partitionSession(persistentPartition));
          cleared.push("persistent");
        }
      } catch {
        return { ok: false, error: "UNAVAILABLE" };
      }
      log(`browsing data cleared (${cleared.join(",") || "nothing"})`);
      return { ok: true, cleared };
    },
    /**
     * The tab's WebContents for the preview tools bridge (W3-PREVIEW-SERVERS IR-1), only when the
     * tab exists, is open and belongs to that session; otherwise null. Never exposed over IPC.
     */
    webContentsOf(sessionId, tabId) {
      if (destroyed) return null;
      const tab = tabOf(sessionId, tabId);
      if (!tab) return null;
      const wc = safeCall(() => tab.view.webContents, null);
      return wc && !safeCall(() => wc.isDestroyed(), true) ? wc : null;
    },
    /** preview_resize: a page size for this tab, or `null` for the size of the panel. Never exposed over IPC. */
    async emulate(sessionId, tabId, emulation, leaving = false) {
      const tab = tabOf(sessionId, tabId);
      if (!tab) return { ok: false, error: "NOT_FOUND" };
      if (leaving && tab.emulation?.preset) {
        // The tools take only their own size with them; what the user chose is drawn again without their debugger.
        setTimeout(() => void (tab.closed || applyEmulation(tab).catch(() => {
        })), 60);
        return { ok: true };
      }
      await setEmulation(tab, emulation);
      return { ok: true };
    },
    /** A page width that the user chose above the page, or `null` for the size of the panel. */
    setSize(sessionId, tabId, size) {
      const tab = tabOf(sessionId, tabId);
      if (!tab) return { ok: false, error: "NOT_FOUND" };
      void setEmulation(tab, size).catch(() => {
      });
      return { ok: true };
    },
    /** How much smaller than its size the page is drawn: input goes to the drawn place. */
    drawnScale(wc) {
      for (const tab of tabs.values()) if (tab.emulation && safeCall(() => tab.view.webContents === wc, false)) return tab.emulationScale;
      return 1;
    },
    /** Runs `run` while the page is drawn at its own size instead of made to fit the panel. */
    async atFullSize(wc, run) {
      const tab = [...tabs.values()].find((t) => t.emulation && safeCall(() => t.view.webContents === wc, false));
      if (!tab || tab.emulationScale === 1) return run();
      await sendMetrics(wc, tab.emulation, 1);
      try {
        return await run();
      } finally {
        if (tab.emulation && !wc.isDestroyed()) await sendMetrics(wc, tab.emulation, tab.emulationScale).catch(() => {
        });
      }
    },
    /** Whether the panel shows this page right now. */
    isShown(wc) {
      return !!attached && safeCall(() => attached.tab.view.webContents === wc, false);
    },
    /** For tests and diagnostics: which tab is attached to the window right now. */
    attachedTabId() {
      return attached?.tab.id ?? null;
    },
    tabCount() {
      return tabs.size;
    },
    popupCount() {
      return popups.size;
    },
    destroy() {
      if (destroyed) return;
      destroyAll();
      destroyed = true;
      for (const unhook of hookedWindows.values()) unhook();
      hookedWindows.clear();
      sessions.clear();
    },
    /** Quit-time profile handling; call after destroy() (see registerBrowser's disposer). */
    flush: () => flushProfiles()
  };
}
function safeCall(fn, fallback) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
async function safeAsync(fn) {
  try {
    await fn();
  } catch {
  }
}
var FORBIDDEN = { ok: false, error: "FORBIDDEN" };
var INVALID = { ok: false, error: "INVALID_ARGUMENT" };
function registerBrowser(ctx) {
  const manager = createBrowserManager(ctx);
  let disposed = null;
  const handle = (channel, fn) => {
    ctx.ipcMain.handle(channel, async (event, ...args) => {
      if (disposed || !isWorkbenchSender(event, ctx)) return FORBIDDEN;
      if (args.length !== 1 || !isPlainObject(args[0])) return INVALID;
      try {
        return await fn(args[0]);
      } catch {
        return { ok: false, error: "UNAVAILABLE" };
      }
    });
  };
  handle(BROWSER_CHANNELS.open, (a) => {
    if (!hasOnlyKeys(a, ["sessionId", "url"], ["activate", "reuse", "remote"]) || !isSessionId(a.sessionId) || typeof a.url !== "string") return INVALID;
    for (const key of ["activate", "reuse", "remote"]) if (a[key] !== void 0 && typeof a[key] !== "boolean") return INVALID;
    return manager.open(a.sessionId, a.url, { activate: a.activate, reuse: a.reuse, remote: a.remote });
  });
  handle(BROWSER_CHANNELS.navigate, (a) => {
    if (!hasOnlyKeys(a, ["sessionId", "tabId", "url"]) || !isSessionId(a.sessionId) || !isTabId(a.tabId) || typeof a.url !== "string") return INVALID;
    return manager.navigate(a.sessionId, a.tabId, a.url);
  });
  for (const op of ["back", "forward", "reload", "stop", "close", "activate", "resetSize"]) {
    handle(BROWSER_CHANNELS[op], (a) => {
      if (!hasOnlyKeys(a, ["sessionId", "tabId"]) || !isSessionId(a.sessionId) || !isTabId(a.tabId)) return INVALID;
      return manager.command(a.sessionId, a.tabId, op);
    });
  }
  handle(BROWSER_CHANNELS.setSize, (a) => {
    if (!hasOnlyKeys(a, ["sessionId", "tabId", "size"]) || !isSessionId(a.sessionId) || !isTabId(a.tabId)) return INVALID;
    const size = parseUserSize(a.size);
    return size === void 0 ? INVALID : manager.setSize(a.sessionId, a.tabId, size);
  });
  handle(BROWSER_CHANNELS.list, (a) => {
    if (!hasOnlyKeys(a, ["sessionId"]) || !isSessionId(a.sessionId)) return INVALID;
    return manager.list(a.sessionId);
  });
  handle(BROWSER_CHANNELS.setBounds, (a) => {
    if (!hasOnlyKeys(a, ["sessionId", "bounds"]) || !isSessionId(a.sessionId)) return INVALID;
    const bounds = parseBounds(a.bounds);
    if (bounds === void 0) return INVALID;
    return manager.setBounds(a.sessionId, bounds);
  });
  handle(BROWSER_CHANNELS.closeSession, (a) => {
    if (!hasOnlyKeys(a, ["sessionId"]) || !isSessionId(a.sessionId)) return INVALID;
    return manager.closeSession(a.sessionId);
  });
  handle(BROWSER_CHANNELS.openExternal, (a) => {
    if (!hasOnlyKeys(a, ["url"]) || typeof a.url !== "string") return INVALID;
    return manager.openExternal(a.url);
  });
  handle(BROWSER_CHANNELS.popup, (a) => {
    if (!hasOnlyKeys(a, ["sessionId", "popupId", "action"]) || !isSessionId(a.sessionId) || !isTabId(a.popupId)) return INVALID;
    if (a.action !== "focus" && a.action !== "retry" && a.action !== "close") return INVALID;
    return manager.popup(a.sessionId, a.popupId, a.action);
  });
  handle(BROWSER_CHANNELS.getSettings, (a) => hasOnlyKeys(a, []) ? manager.getSettings() : INVALID);
  handle(BROWSER_CHANNELS.setSettings, (a) => {
    const patch = parseSettingsPatch(a);
    return patch ? manager.setSettings(patch) : INVALID;
  });
  handle(BROWSER_CHANNELS.clearData, (a) => hasOnlyKeys(a, []) ? manager.clearData() : INVALID);
  const dispose = () => {
    if (disposed) return disposed;
    for (const channel of Object.values(BROWSER_CHANNELS)) ctx.ipcMain.removeHandler(channel);
    manager.destroy();
    disposed = manager.flush().catch(() => {
      try {
        ctx.log?.("[workbench-browser] profile flush failed");
      } catch {
      }
    });
    return disposed;
  };
  return Object.assign(dispose, { manager });
}

export { ALLOWED_PERMISSIONS, BLOCKED_TYPED_SCHEMES, BROWSER_CHANNELS, BROWSER_EVENT_CHANNEL, BROWSER_PARTITION, CONTROL_RE, DEFAULT_BROWSER_SETTINGS, EXTERNAL_OPEN_LIMIT, FORBIDDEN, GESTURE_INPUT_TYPES, INVALID, KEPT_SESSION_COOKIE_SECONDS, MAX_COORD, MAX_POPUP_WINDOWS_PER_SESSION, MAX_TABS_PER_SESSION, MAX_TABS_TOTAL, MAX_URL_LENGTH, OPEN_LINKS_IN, PERSIST_PREFIX, POPUP_DEFAULT_SIZE, POPUP_GESTURE_WINDOW_MS, POPUP_LIMIT, POPUP_MAX_SHARE, SESSION_ID_RE, UUID_RE, buildHostPolicy, clampBounds, classifyExternalUrl, classifyNavigation, cookieSetDetails, createBrowserManager, disableSpellcheckDownloads, effectivePort, guestWebPreferences, hasOnlyKeys, isHostOwned, isLoopbackHost, isPlainObject, isSessionId, isTabId, liesAboveOrLeftOfWindow, normalizeAddress, noticeUrl, parseBounds, parseSettingsPatch, parseWindowFeatures, popupBounds, popupWindowTitle, readBrowserState, registerBrowser, resolveBrowserShortcut, safeAsync, safeCall, sanitizeUserAgent, scaleBoundsForZoom, shouldCancelRequest, writeBrowserState };
