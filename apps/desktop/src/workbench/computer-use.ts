// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";

import * as import_node_crypto2 from "node:crypto";
import * as import_node_http from "node:http";
/* ---- */
var CU_OPEN_SETTINGS = "studio:workbench:computer-use:open-settings";
var API = "/api/v1/workbench/computer-use";
var CU_SETTINGS_TARGETS = {
  win32: { privacy: "ms-settings:privacy" },
  darwin: {
    screen_capture: "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture",
    input_control: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility"
  }
};
var COPY = {
  zh: {
    controlling: (app3) => `\u6B63\u5728\u64CD\u4F5C\u300C${app3}\u300D`,
    viewing: (app3) => `\u6B63\u5728\u67E5\u770B\u300C${app3}\u300D`,
    opening: (app3) => `\u6B63\u5728\u6253\u5F00\u300C${app3}\u300D`,
    escHint: "\u6309 Esc \u505C\u6B62",
    stop: "\u505C\u6B62",
    ask: (app3) => `\u5141\u8BB8 Fluxgate \u64CD\u4F5C\u300C${app3}\u300D\u5417\uFF1F`,
    allow: "\u5141\u8BB8\u672C\u6B21\u4F1A\u8BDD",
    deny: "\u62D2\u7EDD",
    level: { view: "\u4EC5\u67E5\u770B", click: "\u4EC5\u70B9\u51FB\u548C\u6EDA\u52A8", full: "\u5B8C\u5168\u63A7\u5236" },
    broad: "\u6B64\u5E94\u7528\u6743\u9650\u8303\u56F4\u5F88\u5E7F"
  },
  en: {
    controlling: (app3) => `Controlling ${app3}`,
    viewing: (app3) => `Viewing ${app3}`,
    opening: (app3) => `Opening ${app3}`,
    escHint: "Press Esc to stop",
    stop: "Stop",
    ask: (app3) => `Allow Fluxgate to control ${app3}?`,
    allow: "Allow for this session",
    deny: "Deny",
    level: { view: "View only", click: "Click and scroll only", full: "Full control" },
    broad: "This app has broad reach"
  }
};
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}
function clip(s, max) {
  const chars = [...s];
  return chars.length > max ? `${chars.slice(0, max - 1).join("")}\u2026` : s;
}
function clipStart(s, max) {
  const chars = [...s];
  return chars.length > max ? `\u2026${chars.slice(chars.length - (max - 1)).join("")}` : s;
}
var INDICATOR_SIZE = { width: 460, height: 74, promptHeight: 130 };
function indicatorHtml(snap, nonce, locale) {
  const t = COPY[locale];
  const prompt = snap.pendingAccess[0] ?? null;
  const active = snap.active;
  const line = active ? active.action === "screenshot" ? t.viewing(clip(active.appName, 40)) : active.action === "open" ? t.opening(clip(active.appName, 40)) : t.controlling(clip(active.appName, 40)) : "";
  const sub = active ? clip(active.windowTitle, 60) : "";
  const activePath = active?.exePath ? clipStart(active.exePath, 64) : "";
  const link = (action, extra = "") => `fluxgate-cu://${action}/${nonce}${extra ? `/${encodeURIComponent(extra)}` : ""}`;
  const promptHtml = prompt ? `
    <div class="prompt">
      <div class="q">${escapeHtml(t.ask(clip(prompt.appName, 40)))} <span class="lvl">${escapeHtml(t.level[prompt.level])}</span>${prompt.broadReach ? ` <span class="warn">${escapeHtml(t.broad)}</span>` : ""}</div>
      ${prompt.exePath ? `<div class="path">${escapeHtml(clipStart(prompt.exePath, 64))}${prompt.signer ? ` \xB7 ${escapeHtml(clip(prompt.signer, 40))}` : ""}</div>` : ""}
      <div class="actions"><a class="btn primary" href="${link("allow", prompt.requestId)}">${escapeHtml(t.allow)}</a><a class="btn" href="${link("deny", prompt.requestId)}">${escapeHtml(t.deny)}</a></div>
    </div>` : "";
  return `<!doctype html><html lang="${locale === "zh" ? "zh-CN" : "en"}"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<style>
  html,body{margin:0;height:100%;background:transparent;font:13px/1.35 "Segoe UI","Microsoft YaHei",system-ui,sans-serif;-webkit-user-select:none;user-select:none;overflow:hidden}
  .card{box-sizing:border-box;height:100%;padding:8px 12px;border-radius:12px;background:#111827;color:#f9fafb;border:1px solid #374151;display:flex;flex-direction:column;justify-content:center;gap:6px}
  .row{display:flex;align-items:center;gap:10px}
  .dot{width:8px;height:8px;border-radius:50%;background:#f59e0b;flex:none}
  .main{flex:1;min-width:0}
  .title{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .sub{color:#9ca3af;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hint{color:#9ca3af;font-size:12px;white-space:nowrap}
  .btn{display:inline-block;padding:4px 10px;border-radius:999px;border:1px solid #4b5563;color:#f9fafb;text-decoration:none;font-size:12px;white-space:nowrap}
  .btn.primary{background:#f9fafb;color:#111827;border-color:#f9fafb}
  .btn.stop{border-color:#ef4444;color:#fecaca}
  .prompt{display:flex;flex-direction:column;gap:6px}
  .actions{display:flex;gap:8px}
  .lvl{color:#93c5fd}.warn{color:#fbbf24}
  .path{color:#9ca3af;font:11px/1.3 Consolas,"Cascadia Mono",monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style></head><body><div class="card">
  ${active ? `<div class="row"><span class="dot"></span><div class="main"><div class="title">${escapeHtml(line)}</div>${sub ? `<div class="sub">${escapeHtml(sub)}</div>` : ""}${activePath ? `<div class="path">${escapeHtml(activePath)}</div>` : ""}</div><span class="hint">${escapeHtml(t.escHint)}</span><a class="btn stop" href="${link("stop")}">${escapeHtml(t.stop)}</a></div>` : ""}
  ${promptHtml}
</div></body></html>`;
}
function createBackendClient(opts) {
  const call = (method, pathname, body, timeoutMs) => new Promise((resolve4, reject) => {
    const port = opts.getPort();
    if (!port) {
      reject(new Error("backend not ready"));
      return;
    }
    const payload = body === void 0 ? void 0 : Buffer.from(JSON.stringify(body));
    const req = import_node_http.default.request({
      host: "127.0.0.1",
      port,
      path: pathname,
      method,
      timeout: timeoutMs,
      headers: {
        "X-Studio-Token": opts.getToken(),
        Accept: "application/json",
        ...payload ? { "Content-Type": "application/json", "Content-Length": String(payload.length) } : {}
      }
    }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        try {
          const json = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          if (res.statusCode !== 200 || json.ok !== true) {
            reject(new Error(`computer use request failed: ${res.statusCode}`));
            return;
          }
          resolve4(json.data);
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on("timeout", () => req.destroy(new Error("computer use request timed out")));
    req.on("socket", (socket) => {
      socket.unref();
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
  return {
    get: (pathname, timeoutMs) => call("GET", pathname, void 0, timeoutMs),
    post: (pathname, body, timeoutMs = 5e3) => call("POST", pathname, body ?? {}, timeoutMs)
  };
}
function macPermission(raw) {
  if (raw === "granted") return "granted";
  if (raw === "denied" || raw === "restricted") return "denied";
  return "not_determined";
}
function registerComputerUse(ctx) {
  const platform = ctx.platform ?? process.platform;
  const log = (line) => {
    try {
      ctx.log?.(line);
    } catch {
    }
  };
  let disposed = false;
  let seq2 = 0;
  let win = null;
  let nonce = (0, import_node_crypto2.randomBytes)(16).toString("hex");
  let shownHtml = "";
  let escRegistered = false;
  const ackedKeys = /* @__PURE__ */ new Set();
  const ackedSuspends = /* @__PURE__ */ new Set();
  let lastSnap = null;
  let lastMacReport = 0;
  const post = (pathname, body) => ctx.backend.post(`${API}${pathname}`, body).catch((err) => {
    log(`computer use: ${pathname} failed: ${String(err?.message ?? err)}`);
    return null;
  });
  const stop = (source) => {
    void post("/stop", { source });
  };
  const registerEsc = () => {
    if (escRegistered) return;
    try {
      escRegistered = ctx.globalShortcut.register("Escape", () => stop("hotkey"));
    } catch {
      escRegistered = false;
    }
    if (!escRegistered) log("computer use: global Esc could not be registered (another app owns it); the Stop button still works");
  };
  const unregisterEsc = () => {
    if (!escRegistered) return;
    try {
      ctx.globalShortcut.unregister("Escape");
    } catch {
    }
    escRegistered = false;
  };
  const onNavigate = (event, url) => {
    event.preventDefault();
    const m = /^fluxgate-cu:\/\/(stop|allow|deny)\/([0-9a-f]{32})(?:\/([^/]+))?$/.exec(url);
    if (!m || m[2] !== nonce) return;
    const [, action, , arg] = m;
    if (action === "stop") {
      stop("indicator");
      return;
    }
    const requestId = arg ? decodeURIComponent(arg) : "";
    if (!/^[0-9a-f-]{36}$/.test(requestId)) return;
    void post(`/access/${requestId}`, { decision: action === "allow" ? "allow_session" : "deny" });
  };
  const ensureWindow = () => {
    if (win && !win.isDestroyed()) return win;
    win = ctx.createIndicatorWindow({
      width: INDICATOR_SIZE.width,
      height: INDICATOR_SIZE.height,
      show: false,
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      focusable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      hasShadow: false,
      title: "Fluxgate",
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: false, webgl: false, spellcheck: false }
    });
    win.setAlwaysOnTop(true, "screen-saver");
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", onNavigate);
    shownHtml = "";
    return win;
  };
  const showIndicator = async (snap) => {
    const w = ensureWindow();
    const html = indicatorHtml(snap, nonce, ctx.getLocale?.() ?? "zh");
    const height = snap.pendingAccess.length > 0 ? snap.active ? INDICATOR_SIZE.promptHeight + 56 : INDICATOR_SIZE.promptHeight : INDICATOR_SIZE.height;
    const area = ctx.workArea();
    w.setBounds({ x: Math.round(area.x + (area.width - INDICATOR_SIZE.width) / 2), y: area.y + 12, width: INDICATOR_SIZE.width, height });
    if (html !== shownHtml) {
      shownHtml = html;
      await w.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    }
    if (disposed || w.isDestroyed()) return;
    if (!w.isVisible()) w.showInactive();
    const key = snap.active?.key;
    if (key && !ackedKeys.has(key) && lastSnap?.active?.key === key) {
      ackedKeys.add(key);
      void post("/indicator/ack", { key });
    }
  };
  const hideIndicator = () => {
    if (win && !win.isDestroyed() && win.isVisible()) win.hide();
    ackedKeys.clear();
  };
  const reportMac = async () => {
    if (platform !== "darwin" || !ctx.systemPreferences) return;
    if (Date.now() - lastMacReport < 3e4) return;
    lastMacReport = Date.now();
    try {
      const screen2 = macPermission(ctx.systemPreferences.getMediaAccessStatus("screen"));
      const accessibility = ctx.systemPreferences.isTrustedAccessibilityClient(false) ? "granted" : "denied";
      await post("/system-permissions", { screen_capture: screen2, input_control: accessibility });
    } catch {
    }
  };
  const apply = async (snap) => {
    lastSnap = snap;
    const suspendId = snap.hotkey.suspendId;
    if (snap.hotkey.armed && !suspendId) registerEsc();
    else unregisterEsc();
    if (suspendId && !ackedSuspends.has(suspendId)) {
      ackedSuspends.add(suspendId);
      void post("/hotkey/ack", { suspendId });
    }
    if (snap.active || snap.pendingAccess.length > 0) await showIndicator(snap);
    else hideIndicator();
    if (snap.enabled) void reportMac();
  };
  const loop = async () => {
    const wait = ctx.pollWaitMs ?? 25e3;
    while (!disposed) {
      try {
        const snap = await ctx.backend.get(`${API}/activity?after=${seq2}&waitMs=${wait}`, wait + 5e3);
        if (disposed) break;
        if (snap && typeof snap.seq === "number") {
          seq2 = snap.seq;
          await apply(snap);
        }
      } catch {
        if (disposed) break;
        await new Promise((r) => {
          setTimeout(r, ctx.retryMs ?? 2e3).unref?.();
        });
      }
    }
  };
  void loop();
  ctx.ipcMain.handle(CU_OPEN_SETTINGS, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    const target = args[0];
    const table = platform === "darwin" ? CU_SETTINGS_TARGETS.darwin : platform === "win32" ? CU_SETTINGS_TARGETS.win32 : {};
    if (args.length !== 1 || typeof target !== "string" || !Object.hasOwn(table, target)) return { ok: false, error: "INVALID_ARGUMENT" };
    try {
      await ctx.shell.openExternal(table[target]);
      return { ok: true };
    } catch {
      return { ok: false, error: "OPEN_FAILED" };
    }
  });
  return () => {
    disposed = true;
    unregisterEsc();
    ctx.ipcMain.removeHandler(CU_OPEN_SETTINGS);
    if (win && !win.isDestroyed()) win.destroy();
    win = null;
    nonce = (0, import_node_crypto2.randomBytes)(16).toString("hex");
  };
}

export { API, COPY, CU_OPEN_SETTINGS, CU_SETTINGS_TARGETS, INDICATOR_SIZE, clip, clipStart, createBackendClient, escapeHtml, indicatorHtml, macPermission, registerComputerUse };
