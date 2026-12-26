// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { parseEmulation, sendColorScheme } from "./browser-emulation";
import { isWorkbenchSender } from "./folders";
import { NETWORK_EVENTS, slimNetworkEvent } from "./preview-network";

import * as import_node_crypto14 from "node:crypto";
import * as import_node_path14 from "node:path";
var PREVIEW_BRIDGE_CHANNEL = "fluxgate.workbench.preview.v1";
var PREVIEW_CDP_METHODS = [
  "Page.enable",
  "Page.getFrameTree",
  // Not one of the browser: the app asks the pages inside the frames, also those of other sites.
  "Page.evaluateInFrames",
  "Page.getLayoutMetrics",
  "Page.captureScreenshot",
  "Page.createIsolatedWorld",
  "Page.handleJavaScriptDialog",
  "Page.bringToFront",
  "Runtime.enable",
  "Runtime.evaluate",
  "Runtime.callFunctionOn",
  "Runtime.releaseObject",
  "Runtime.releaseObjectGroup",
  "Log.enable",
  "Input.dispatchMouseEvent",
  "Input.dispatchKeyEvent",
  "Input.insertText",
  // Drags stay inside the page: with interception on, Chromium never starts a drag of the operating system.
  "Input.setInterceptDrags",
  "Input.dispatchDragEvent",
  "DOM.setFileInputFiles",
  "Network.enable",
  "Network.getResponseBody"
];
var PREVIEW_CDP_EVENTS = [
  "Runtime.consoleAPICalled",
  "Runtime.exceptionThrown",
  "Runtime.executionContextCreated",
  "Runtime.executionContextDestroyed",
  "Runtime.executionContextsCleared",
  "Log.entryAdded",
  "Page.frameNavigated",
  "Page.loadEventFired",
  "Page.domContentEventFired",
  "Page.navigatedWithinDocument",
  "Page.javascriptDialogOpening",
  "Input.dragIntercepted",
  ...NETWORK_EVENTS
];
var PREVIEW_PICK_ELEMENT = "studio:workbench:preview:pick-element";
var PREVIEW_CANCEL_PICK = "studio:workbench:preview:cancel-pick";
var PREVIEW_VALIDATE_ELEMENT = "studio:workbench:preview:validate-element";
var PICKER_WORLD_ID = 1873;
var MAX_URL = 8192;
/** Every embedded frame, also those of other sites: they run in processes of their own, which the debugger leaves out. */
/** What the page in each frame answers to a script; a frame that does not answer in time is left out. */
async function askFrames(wc, expression) {
  const ask = (frame) => Promise.race([frame.executeJavaScript(expression), new Promise((resolve) => setTimeout(resolve, 1500, null).unref?.())]).catch(() => null);
  return (await Promise.all((wc.mainFrame?.frames ?? []).slice(0, 40).map(ask))).filter((v) => typeof v === "string" && v.length < 1e5);
}
function frameUrls(wc) {
  try {
    return (wc.mainFrame?.framesInSubtree ?? []).filter((f) => f !== wc.mainFrame && f.parent).slice(0, 100).map((f) => f.url).filter((url) => typeof url === "string" && url);
  } catch {
    return [];
  }
}
function previewPaneFromBrowser(getManager) {
  const unavailable = { ok: false, error: "UNAVAILABLE" };
  return {
    open: (sessionId, url, opts) => getManager()?.open(sessionId, url, { reuse: opts.reuse === true, activate: opts.activate !== false }) ?? unavailable,
    list: (sessionId) => getManager()?.list(sessionId) ?? unavailable,
    navigate: (sessionId, tabId, url) => getManager()?.navigate(sessionId, tabId, url) ?? unavailable,
    command: (sessionId, tabId, op) => getManager()?.command(sessionId, tabId, op) ?? unavailable,
    webContentsOf: (sessionId, tabId) => getManager()?.webContentsOf(sessionId, tabId) ?? null,
    emulate: (sessionId, tabId, emulation, leaving) => getManager()?.emulate(sessionId, tabId, emulation, leaving) ?? unavailable,
    drawnScale: (wc) => getManager()?.drawnScale(wc) ?? 1,
    atFullSize: (wc, run) => getManager()?.atFullSize(wc, run) ?? run(),
    isShown: (wc) => getManager()?.isShown(wc) ?? false
  };
}
var SESSION_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var TAB_RE = /^[A-Za-z0-9_-]{1,128}$/;
function isPlain(v) {
  return !!v && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
}
/** Files for a file field that the backend checked and the user allowed: full local paths, nothing else. */
function isFileGift(p) {
  return isPlain(p) && Object.keys(p).sort().join() === "files,objectId" && typeof p.objectId === "string" && p.objectId.length > 0 && p.objectId.length <= 200 && Array.isArray(p.files) && p.files.length >= 1 && p.files.length <= 10 && p.files.every((f) => typeof f === "string" && f.length <= 32e3 && !f.includes("\0") && !/^[\\/]{2}/.test(f) && import_node_path14.isAbsolute(f));
}
function httpUrl(v) {
  if (typeof v !== "string" || v.length > MAX_URL) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "http:" && u.protocol !== "https:" || u.username || u.password) return null;
    return u.href;
  } catch {
    return null;
  }
}
/** A page that the panel has never shown has no size, and Claude's clicks would miss: it gets that of a usual window. */
async function giveSize(wc, isShown, draw) {
  if (isShown(wc)) return;
  const width = (await wc.debugger.sendCommand("Runtime.evaluate", { expression: "innerWidth", returnByValue: true }))?.result?.value;
  if (width === 0 && !isShown(wc)) await wc.debugger.sendCommand("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 0, mobile: false });
  // Chromium drops clicks on a page that was never drawn; a picture draws it.
  if (draw) await Promise.race([wc.debugger.sendCommand("Page.captureScreenshot", { format: "jpeg", quality: 1 }), new Promise((resolve) => setTimeout(resolve, 1500))]);
}
/**
 * Chromium answers with the next frame it draws, and a window nobody sees draws none while the page stands still: then
 * the colour behind the page (not its own) goes back and forth by one step of 255 until the picture is there.
 */
async function takePicture(wc, params) {
  let step = 0;
  const behind = (color) => wc.debugger.sendCommand("Emulation.setDefaultBackgroundColorOverride", color ? { color } : {}).catch(() => {
  });
  const timer = setInterval(() => void behind({ r: 255, g: 255, b: 254 + ++step % 2, a: 1 }), 150);
  try {
    return await Promise.race([wc.debugger.sendCommand("Page.captureScreenshot", params), new Promise((_, reject) => setTimeout(() => reject(new Error("the page was not drawn in time")), 12e3).unref?.())]);
  } finally {
    clearInterval(timer);
    if (step > 0 && !wc.isDestroyed()) await behind(null);
  }
}
/**
 * A picture of a page that the panel draws smaller than its size. Asked for with a clip, Chromium now and then keeps
 * the small drawing in a corner of the picture; so the page is drawn at its size for the moment, without a clip.
 */
async function capture(wc, params, opts) {
  if (!opts.resizePng || (opts.pane.drawnScale?.(wc) ?? 1) === 1) return takePicture(wc, params);
  const { clip, ...rest } = params;
  const shot = await opts.pane.atFullSize(wc, () => takePicture(wc, rest));
  if (!clip || !shot?.data) return shot;
  // The part of the page, as shares of what the picture shows (a clip counts from the top of the document).
  const metrics = await wc.debugger.sendCommand("Page.getLayoutMetrics").catch(() => null), seen = metrics?.cssVisualViewport;
  const part = seen?.clientWidth > 0 && (clip.width < seen.clientWidth - 1 || clip.height < seen.clientHeight - 1) ? { x: (clip.x - seen.pageX) / seen.clientWidth, y: (clip.y - seen.pageY) / seen.clientHeight, width: clip.width / seen.clientWidth, height: clip.height / seen.clientHeight } : null;
  // Without a detour Chromium multiplies a clip by the pixel density of the screen.
  const times = clip.scale * (part ? metrics.layoutViewport?.clientWidth / metrics.cssLayoutViewport?.clientWidth || 1 : 1);
  return { data: opts.resizePng(shot.data, Math.round(clip.width * times), Math.round(clip.height * times), ...part ? [part] : []) };
}
function createPreviewAutomationHost(opts) {
  const attachments = /* @__PURE__ */ new Map();
  const shares = /* @__PURE__ */ new Map();
  const log = (line) => {
    try {
      opts.log?.(`[workbench-preview] ${line}`);
    } catch {
    }
  };
  const send = (child, msg) => {
    try {
      child.postMessage({ ch: PREVIEW_BRIDGE_CHANNEL, ...msg });
    } catch {
    }
  };
  const dropAttachment = (attachId, reason) => {
    const a = attachments.get(attachId);
    if (!a) return;
    attachments.delete(attachId);
    if (reason !== null) send(a.child, { kind: "detached", attachId, reason });
    const share = shares.get(a.wc);
    if (!share) return;
    share.attachIds.delete(attachId);
    if (share.attachIds.size === 0) {
      // Without the tools the page has the size of the panel again.
      if (!a.wc.isDestroyed()) void Promise.resolve(opts.pane.emulate?.(a.sessionId, a.tabId, null, true)).catch(() => {
      });
      shares.delete(a.wc);
      try {
        if (!a.wc.isDestroyed()) a.wc.setBackgroundThrottling?.(true);
      } catch {
      }
      try {
        a.wc.debugger.removeListener("message", share.onMessage);
      } catch {
      }
      try {
        a.wc.debugger.removeListener("detach", share.onDetach);
      } catch {
      }
      try {
        if (!a.wc.isDestroyed() && a.wc.debugger.isAttached()) a.wc.debugger.detach();
      } catch {
      }
    }
  };
  const shareFor = (wc) => {
    const existing = shares.get(wc);
    if (existing) return existing;
    if (wc.debugger.isAttached()) throw Object.assign(new Error("the page is being debugged by something else (DevTools open?)"), { code: "BUSY" });
    wc.debugger.attach("1.3");
    try {
      wc.setBackgroundThrottling?.(false);
    } catch {
    }
    const share = {
      wc,
      attachIds: /* @__PURE__ */ new Set(),
      onMessage: (_e, method, params) => {
        if (!PREVIEW_CDP_EVENTS.includes(method)) return;
        for (const id of share.attachIds) {
          const a = attachments.get(id);
          if (a) send(a.child, { kind: "event", attachId: id, method, params: slimNetworkEvent(method, params) });
        }
      },
      onDetach: (_e, reason) => {
        for (const id of [...share.attachIds]) dropAttachment(id, `debugger detached: ${reason}`);
      }
    };
    wc.debugger.on("message", share.onMessage);
    wc.debugger.on("detach", share.onDetach);
    wc.once("destroyed", () => {
      for (const id of [...share.attachIds]) dropAttachment(id, "tab closed");
    });
    shares.set(wc, share);
    return share;
  };
  const fail = (code, message) => ({ ok: false, error: { code, message } });
  async function handle(child, m) {
    const sessionId = m.sessionId;
    const tabId = m.tabId;
    const needSession = () => typeof sessionId === "string" && SESSION_RE.test(sessionId);
    const needTab = () => typeof tabId === "string" && TAB_RE.test(tabId);
    switch (m.op) {
      case "open": {
        const url = m.url === "about:blank" ? m.url : httpUrl(m.url);
        if (!needSession() || !url) return fail("INVALID_ARGUMENT", "open needs a session id and an http(s) URL");
        const r = opts.pane.open(sessionId, url, { reuse: m.reuse === true, activate: m.activate !== false });
        return r.ok ? { ok: true, result: { tabId: r.tab.tabId, url: r.tab.url } } : fail(r.error, r.reason ? `${r.error}: ${r.reason}` : r.error);
      }
      case "active": {
        if (!needSession()) return fail("INVALID_ARGUMENT", "active needs a session id");
        const r = opts.pane.list(sessionId);
        if (!r.ok) return fail(r.error, r.error);
        const tab = r.tabs.find((t) => t.tabId === r.activeTabId) ?? null;
        return { ok: true, result: tab ? { tabId: tab.tabId, url: tab.url } : null };
      }
      case "navigate": {
        const url = httpUrl(m.url);
        if (!needSession() || !needTab() || !url) return fail("INVALID_ARGUMENT", "navigate needs a session, a tab and an http(s) URL");
        const r = opts.pane.navigate(sessionId, tabId, url);
        return r.ok ? { ok: true, result: { tabId: r.tab.tabId, url: r.tab.url } } : fail(r.error, r.reason ? `${r.error}: ${r.reason}` : r.error);
      }
      case "history": {
        if (!needSession() || !needTab() || !["back", "forward", "reload"].includes(m.action)) return fail("INVALID_ARGUMENT", "history needs a session, a tab and back / forward / reload");
        const r = opts.pane.command(sessionId, tabId, m.action);
        return r.ok ? { ok: true, result: null } : fail(r.error, r.error);
      }
      case "tabs": {
        if (!needSession()) return fail("INVALID_ARGUMENT", "tabs needs a session id");
        const r = opts.pane.list(sessionId);
        return r.ok ? { ok: true, result: { activeTabId: r.activeTabId, tabs: r.tabs.map((t) => ({ tabId: t.tabId, url: t.url, title: t.title })) } } : fail(r.error, r.error);
      }
      case "tab": {
        if (!needSession() || !needTab() || !["activate", "close"].includes(m.action)) return fail("INVALID_ARGUMENT", "tab needs a session, a tab and activate / close");
        const r = opts.pane.command(sessionId, tabId, m.action);
        return r.ok ? { ok: true, result: null } : fail(r.error, r.error);
      }
      case "emulate": {
        const a = typeof m.attachId === "string" ? attachments.get(m.attachId) : void 0;
        if (!a || a.child !== child || a.wc.isDestroyed()) return fail("NOT_FOUND", "unknown page channel");
        const emulation = m.size === void 0 ? void 0 : parseEmulation(m.size);
        if (m.size !== void 0 && emulation === void 0 || m.colorScheme !== void 0 && !["light", "dark"].includes(m.colorScheme)) return fail("INVALID_ARGUMENT", "not a valid page size or colour scheme");
        if (emulation !== void 0) {
          const r = await opts.pane.emulate(a.sessionId, a.tabId, emulation);
          if (!r.ok) return fail(r.error, r.error);
        }
        if (m.colorScheme) await sendColorScheme(a.wc, m.colorScheme);
        return { ok: true, result: null };
      }
      case "cdp.attach": {
        if (!needSession() || !needTab()) return fail("INVALID_ARGUMENT", "attach needs a session and a tab");
        const wc = opts.pane.webContentsOf(sessionId, tabId);
        if (!wc || wc.isDestroyed()) return fail("NOT_FOUND", "no such tab in this session");
        let share;
        try {
          share = shareFor(wc);
        } catch (err) {
          return fail(err.code === "BUSY" ? "BUSY" : "UNAVAILABLE", String(err?.message ?? err));
        }
        const attachId = (0, import_node_crypto14.randomUUID)();
        attachments.set(attachId, { attachId, sessionId, tabId, wc, child });
        share.attachIds.add(attachId);
        return { ok: true, result: { attachId } };
      }
      case "cdp.send": {
        const a = typeof m.attachId === "string" ? attachments.get(m.attachId) : void 0;
        if (!a || a.child !== child) return fail("NOT_FOUND", "unknown page channel");
        if (typeof m.method !== "string" || !PREVIEW_CDP_METHODS.includes(m.method)) return fail("FORBIDDEN", `method not allowed: ${String(m.method)}`);
        if (m.method === "DOM.setFileInputFiles" && !isFileGift(m.params)) return fail("INVALID_ARGUMENT", "a file field takes a few files of this computer");
        if (m.params !== void 0 && !isPlain(m.params)) return fail("INVALID_ARGUMENT", "params must be an object");
        if (a.wc.isDestroyed()) {
          dropAttachment(a.attachId, "tab closed");
          return fail("NOT_FOUND", "tab closed");
        }
        try {
          if (/^(Runtime\.evaluate|Runtime\.callFunctionOn|Input\.dispatchMouseEvent|Page\.captureScreenshot)$/.test(m.method)) await giveSize(a.wc, (wc) => opts.pane.isShown?.(wc) ?? true, m.params?.type === "mouseMoved").catch(() => {
          });
          if (m.method === "Page.evaluateInFrames") return { ok: true, result: { values: await askFrames(a.wc, String(m.params?.expression ?? "")) } };
          if (m.method === "Page.captureScreenshot") return { ok: true, result: await capture(a.wc, m.params ?? {}, opts) };
          const scale = /^Input\.dispatch(Mouse|Drag)Event$/.test(m.method) ? opts.pane.drawnScale?.(a.wc) ?? 1 : 1;
          const params = scale === 1 ? m.params ?? {} : { ...m.params, x: m.params.x * scale, y: m.params.y * scale };
          const result = await a.wc.debugger.sendCommand(m.method, params);
          return { ok: true, result: m.method === "Page.getFrameTree" ? { ...result, otherFrames: frameUrls(a.wc) } : result };
        } catch (err) {
          return fail("CDP_ERROR", String(err?.message ?? err).slice(0, 500));
        }
      }
      case "cdp.detach": {
        const a = typeof m.attachId === "string" ? attachments.get(m.attachId) : void 0;
        if (a && a.child === child) dropAttachment(a.attachId, null);
        return { ok: true, result: null };
      }
      default:
        return fail("INVALID_ARGUMENT", "unknown operation");
    }
  }
  return {
    /** Listen to one backend process; returns the function that stops listening and drops its channels. */
    attach(child) {
      const listener = (raw) => {
        if (!isPlain(raw) || raw.ch !== PREVIEW_BRIDGE_CHANNEL || raw.kind !== "req" || !Number.isSafeInteger(raw.id)) return;
        const id = raw.id;
        void handle(child, raw).then(
          (r) => send(child, r.ok ? { kind: "res", id, ok: true, result: r.result } : { kind: "res", id, ok: false, error: r.error }),
          (err) => {
            log(`request failed: ${String(err?.message ?? err)}`);
            send(child, { kind: "res", id, ok: false, error: { code: "UNAVAILABLE", message: "internal error" } });
          }
        );
      };
      child.on("message", listener);
      return () => {
        child.removeListener("message", listener);
        for (const a of [...attachments.values()]) if (a.child === child) dropAttachment(a.attachId, null);
      };
    },
    /** For tests / diagnostics. */
    attachmentCount: () => attachments.size,
    dispose() {
      for (const id of [...attachments.keys()]) dropAttachment(id, null);
    }
  };
}
var PICKER_SCRIPT = String.raw`(() => new Promise((resolve) => {
  if (window.__fluxgatePick) window.__fluxgatePick.cancel();
  const clip = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const unique = (sel) => { try { return document.querySelectorAll(sel).length === 1; } catch (e) { return false; } };
  const selectorOf = (el) => {
    if (el.id && unique('#' + CSS.escape(el.id))) return '#' + CSS.escape(el.id);
    for (const attr of ['data-testid', 'data-test', 'name', 'aria-label']) {
      const v = el.getAttribute(attr);
      if (v) { const s = el.tagName.toLowerCase() + '[' + attr + '="' + v.replace(/"/g, '\\"') + '"]'; if (unique(s)) return s; }
    }
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement) {
      if (node.id && unique('#' + CSS.escape(node.id))) { parts.unshift('#' + CSS.escape(node.id)); break; }
      const tag = node.tagName.toLowerCase();
      const parent = node.parentElement;
      if (!parent) { parts.unshift(tag); break; }
      const same = [...parent.children].filter(c => c.tagName === node.tagName);
      parts.unshift(same.length > 1 ? tag + ':nth-of-type(' + (same.indexOf(node) + 1) + ')' : tag);
      const sel = parts.join(' > ');
      if (unique(sel)) return sel;
      node = parent;
    }
    return parts.join(' > ');
  };
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid #4f7cff;background:rgba(79,124,255,.14);border-radius:3px;left:0;top:0;width:0;height:0;';
  document.documentElement.appendChild(box);
  let current = null;
  const place = (el) => { const r = el.getBoundingClientRect(); box.style.left = r.left + 'px'; box.style.top = r.top + 'px'; box.style.width = r.width + 'px'; box.style.height = r.height + 'px'; };
  const target = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el !== box ? el : null; };
  const stop = (e) => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
  const onMove = (e) => { const el = target(e); if (el) { current = el; place(el); } };
  const onDown = (e) => stop(e);
  const onClick = (e) => {
    stop(e);
    const el = target(e) || current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const attributes = {};
    for (const a of ['id', 'class', 'name', 'type', 'href', 'role', 'aria-label', 'placeholder', 'data-testid']) { const v = el.getAttribute(a); if (v) attributes[a] = clip(v, 200); }
    done({ selector: selectorOf(el), tagName: el.tagName.toLowerCase(), role: el.getAttribute('role'), text: clip(el.innerText || el.textContent || el.value || '', 200),
      attributes, html: clip(el.outerHTML, 1000), rect: { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) },
      url: location.href, documentToken: String(performance.timeOrigin) });
  };
  const onKey = (e) => { if (e.key === 'Escape') { stop(e); done(null); } };
  let finished = false;
  const done = (value) => {
    if (finished) return;
    finished = true;
    window.removeEventListener('mousemove', onMove, true);
    window.removeEventListener('mousedown', onDown, true);
    window.removeEventListener('mouseup', onDown, true);
    window.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('click', onClick, true);
    window.removeEventListener('keydown', onKey, true);
    box.remove();
    clearTimeout(timer);
    window.__fluxgatePick = null;
    resolve(value);
  };
  window.addEventListener('mousemove', onMove, true);
  window.addEventListener('mousedown', onDown, true);
  window.addEventListener('mouseup', onDown, true);
  window.addEventListener('pointerdown', onDown, true);
  window.addEventListener('click', onClick, true);
  window.addEventListener('keydown', onKey, true);
  const timer = setTimeout(() => done(null), 120000);
  window.__fluxgatePick = { cancel: () => done(null) };
}))()`;
var CANCEL_PICK_SCRIPT = "(() => { if (window.__fluxgatePick) window.__fluxgatePick.cancel(); return true })()";
function validateScript(ref) {
  return String.raw`(() => {
  if (String(performance.timeOrigin) !== ${JSON.stringify(ref.documentToken)}) return { valid: false, reason: 'navigated' };
  let el = null;
  try { el = document.querySelector(${JSON.stringify(ref.selector)}); } catch (e) { el = null; }
  return el ? { valid: true } : { valid: false, reason: 'missing' };
})()`;
}
function isElementRefLike(v) {
  if (!isPlain(v)) return false;
  return v.v === 1 && typeof v.sessionId === "string" && typeof v.tabId === "string" && typeof v.documentToken === "string" && v.documentToken.length <= 64 && typeof v.selector === "string" && v.selector.length > 0 && v.selector.length <= 2e3 && typeof v.url === "string";
}
function registerPreviewElementPicker(ctx) {
  let disposed = false;
  const picking = /* @__PURE__ */ new Map();
  const guard = (event, args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return null;
    return args.length === 1 && isPlain(args[0]) ? args[0] : null;
  };
  const activeWc = (sessionId) => {
    const r = ctx.pane.list(sessionId);
    if (!r.ok || !r.activeTabId) return null;
    const wc = ctx.pane.webContentsOf(sessionId, r.activeTabId);
    return wc && !wc.isDestroyed() ? { wc, tabId: r.activeTabId } : null;
  };
  ctx.ipcMain.handle(PREVIEW_PICK_ELEMENT, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    const a = guard(event, args);
    if (!a || typeof a.sessionId !== "string" || !SESSION_RE.test(a.sessionId) || Object.keys(a).length !== 1) return { ok: false, error: "INVALID_ARGUMENT" };
    const sessionId = a.sessionId;
    if (picking.has(sessionId)) return { ok: false, error: "BUSY" };
    const target = activeWc(sessionId);
    if (!target) return { ok: false, error: "NO_PAGE" };
    picking.set(sessionId, target.wc);
    try {
      const picked = await target.wc.executeJavaScriptInIsolatedWorld(PICKER_WORLD_ID, [{ code: PICKER_SCRIPT }], true);
      if (!picked) return { ok: false, canceled: true };
      if (!isPlain(picked) || typeof picked.selector !== "string") return { ok: false, error: "UNAVAILABLE" };
      const ref = {
        v: 1,
        sessionId,
        tabId: target.tabId,
        url: String(picked.url ?? target.wc.getURL()).slice(0, MAX_URL),
        documentToken: String(picked.documentToken ?? ""),
        selector: String(picked.selector).slice(0, 2e3),
        tagName: String(picked.tagName ?? ""),
        role: typeof picked.role === "string" ? picked.role : null,
        text: String(picked.text ?? "").slice(0, 200),
        attributes: isPlain(picked.attributes) ? Object.fromEntries(Object.entries(picked.attributes).filter(([, v]) => typeof v === "string").slice(0, 12)) : {},
        html: String(picked.html ?? "").slice(0, 1e3),
        rect: isPlain(picked.rect) ? { x: Number(picked.rect.x) || 0, y: Number(picked.rect.y) || 0, width: Number(picked.rect.width) || 0, height: Number(picked.rect.height) || 0 } : { x: 0, y: 0, width: 0, height: 0 },
        pickedAt: Date.now()
      };
      return { ok: true, ref };
    } catch {
      return { ok: false, error: "UNAVAILABLE" };
    } finally {
      picking.delete(sessionId);
    }
  });
  ctx.ipcMain.handle(PREVIEW_CANCEL_PICK, async (event, ...args) => {
    const a = guard(event, args);
    if (!a || typeof a.sessionId !== "string" || !SESSION_RE.test(a.sessionId)) return { ok: false, error: isWorkbenchSender(event, ctx) ? "INVALID_ARGUMENT" : "FORBIDDEN" };
    const wc = picking.get(a.sessionId);
    if (wc && !wc.isDestroyed()) await wc.executeJavaScriptInIsolatedWorld(PICKER_WORLD_ID, [{ code: CANCEL_PICK_SCRIPT }], false).catch(() => void 0);
    return { ok: true, canceled: Boolean(wc) };
  });
  ctx.ipcMain.handle(PREVIEW_VALIDATE_ELEMENT, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    const a = guard(event, args);
    if (!a || !isElementRefLike(a.ref) || a.sessionId !== a.ref.sessionId) return { ok: false, error: "INVALID_ARGUMENT" };
    const ref = a.ref;
    const wc = ctx.pane.webContentsOf(ref.sessionId, ref.tabId);
    if (!wc || wc.isDestroyed()) return { ok: true, valid: false, reason: "tab_closed" };
    try {
      const r = await wc.executeJavaScriptInIsolatedWorld(PICKER_WORLD_ID, [{ code: validateScript(ref) }], false);
      if (isPlain(r) && r.valid === true) return { ok: true, valid: true };
      return { ok: true, valid: false, reason: isPlain(r) && r.reason === "missing" ? "missing" : "navigated" };
    } catch {
      return { ok: true, valid: false, reason: "tab_closed" };
    }
  });
  return () => {
    if (disposed) return;
    disposed = true;
    for (const ch of [PREVIEW_PICK_ELEMENT, PREVIEW_CANCEL_PICK, PREVIEW_VALIDATE_ELEMENT]) ctx.ipcMain.removeHandler(ch);
    for (const wc of picking.values()) if (!wc.isDestroyed()) void wc.executeJavaScriptInIsolatedWorld(PICKER_WORLD_ID, [{ code: CANCEL_PICK_SCRIPT }], false).catch(() => void 0);
    picking.clear();
  };
}

export { CANCEL_PICK_SCRIPT, MAX_URL, PICKER_SCRIPT, PICKER_WORLD_ID, PREVIEW_BRIDGE_CHANNEL, PREVIEW_CANCEL_PICK, PREVIEW_CDP_EVENTS, PREVIEW_CDP_METHODS, PREVIEW_PICK_ELEMENT, PREVIEW_VALIDATE_ELEMENT, SESSION_RE, TAB_RE, createPreviewAutomationHost, httpUrl, isElementRefLike, isPlain, previewPaneFromBrowser, registerPreviewElementPicker, validateScript };
