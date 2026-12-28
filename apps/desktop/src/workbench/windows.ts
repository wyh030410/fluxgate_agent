// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { ready } from "../runtime-resources";
import { guardAppWindowNavigation, guardAppWindowPopups } from "./app-window-guard";
import { isWorkbenchSender } from "./folders";
import { registerNotify, turnNotice } from "./notify";

import * as nodeFs from "node:fs";
import * as import_node_path11 from "node:path";
/* ---- */
var OPEN_PANEL_WINDOW = "studio:workbench:open-panel-window";
var DOCK_PANEL_WINDOW = "studio:workbench:dock-panel-window";
var PANEL_WINDOW_STATE = "studio:workbench:panel-window-state";
var OPEN_SESSION_WINDOW = "studio:workbench:open-session-window";
var CONTENT_READ_MARK = "studio:workbench:content-read:mark";
var CONTENT_READ_SNAPSHOT = "studio:workbench:content-read:snapshot";
var CONTENT_READ_CHANGED = "studio:workbench:content-read:changed";
var PROJECT_UNREAD_LIST = "studio:workbench:project-unread:list";
var PROJECT_UNREAD_ACK = "studio:workbench:project-unread:ack";
var PROJECT_UNREAD_SHOWN = "studio:workbench:project-unread:shown";
var PROJECT_UNREAD_CHANGED = "studio:workbench:project-unread:changed";
var PROJECT_MODE_SET = "studio:workbench:project-mode:set";
var NEWLINE = String.fromCharCode(10);
var UUID = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
function registerWindows(ctx) {
  const children = /* @__PURE__ */ new Map();
  let disposed = false;
  const senderContext = (win) => ({ getWindow: () => win, getAppOrigin: () => ctx.getAppOrigin() });
  function isGuest(event) {
    const sender = event.sender;
    try {
      return !!sender.hostWebContents || ["webview", "backgroundPage"].includes(sender.getType?.() ?? "window");
    } catch {
      return true;
    }
  }
  function isManagedSender(event) {
    if (disposed || isGuest(event)) return false;
    const main = ctx.getMainWindow();
    if (main && isWorkbenchSender(event, senderContext(main))) return true;
    const account = ctx.getAccountId();
    for (const child of children.values()) {
      if (child.account === account && !child.win.isDestroyed() && isWorkbenchSender(event, senderContext(child.win))) return true;
    }
    return false;
  }
  function publish(detached, account, sessionId, panel) {
    try {
      if (detached) ctx.onPanelDetached?.(account, sessionId, panel);
      else ctx.onPanelDocked?.(account, sessionId, panel);
    } catch {
    }
  }
  async function authorize(event, id) {
    if (disposed) return { error: "UNAVAILABLE" };
    if (!isManagedSender(event)) return { error: "FORBIDDEN" };
    if (typeof id !== "string" || !UUID.test(id)) return { error: "INVALID_ARGUMENT" };
    const account = ctx.getAccountId();
    if (!account) return { error: "FORBIDDEN" };
    let owned = false;
    try {
      owned = await ctx.ownsSession(account, id);
    } catch {
    }
    if (!owned) return { error: "NOT_FOUND" };
    if (disposed) return { error: "UNAVAILABLE" };
    if (account !== ctx.getAccountId()) return { error: "ACCOUNT_CHANGED" };
    if (!isManagedSender(event)) return { error: "FORBIDDEN" };
    return { account };
  }
  async function open(event, id, panel) {
    const auth = await authorize(event, id);
    if ("error" in auth) return { ok: false, error: auth.error };
    const { account } = auth;
    const sessionId = id;
    const key = JSON.stringify([account, sessionId, panel ?? null]);
    let entry = children.get(key);
    if (!entry || entry.win.isDestroyed()) {
      const origin = new URL(ctx.getAppOrigin()).origin;
      const win2 = ctx.createWindow({
        show: false,
        width: 1080,
        height: 800,
        backgroundColor: "#ffffff",
        ...process.platform === "darwin" ? { titleBarStyle: "hiddenInset", trafficLightPosition: { x: 16, y: 16 } } : {
          titleBarStyle: "hidden",
          titleBarOverlay: { color: "#ffffff", symbolColor: "#171717", height: 48 }
        },
        webPreferences: {
          preload: ctx.preload,
          additionalArguments: ctx.additionalArguments().filter((a) => !/^--studio-token=/i.test(a)),
          nodeIntegration: false,
          contextIsolation: true,
          sandbox: true,
          webviewTag: false
        }
      });
      win2.once("closed", () => {
        if (children.get(key)?.win !== win2) return;
        children.delete(key);
        if (panel && !disposed && account === ctx.getAccountId()) {
          void Promise.resolve().then(() => ctx.ownsSession(account, sessionId)).then((owned) => {
            if (owned && !disposed && account === ctx.getAccountId()) publish(false, account, sessionId, panel);
          }).catch(() => void 0);
        }
      });
      guardAppWindowPopups(win2.webContents, (url2) => ctx.openExternal?.(url2));
      guardAppWindowNavigation(win2.webContents, {
        getAppOrigin: () => ctx.getAppOrigin(),
        openExternal: (target) => {
          try {
            ctx.openExternal?.(target);
          } catch {
          }
        },
        log: (message) => {
          try {
            ctx.log?.(`session window: ${message}`);
          } catch {
          }
        }
      });
      const url = new URL(origin);
      url.searchParams.set("workbenchSession", sessionId);
      if (panel) url.searchParams.set("workbenchPanel", panel);
      entry = { win: win2, account, sessionId, panel, ready: Promise.resolve().then(() => win2.loadURL(url.href)) };
      children.set(key, entry);
      if (panel) publish(true, account, sessionId, panel);
    }
    const { win, ready: ready2 } = entry;
    try {
      await ready2;
    } catch {
      if (!win.isDestroyed()) win.destroy();
      return { ok: false, error: "LOAD_FAILED" };
    }
    if (disposed || win.isDestroyed()) return { ok: false, error: "UNAVAILABLE" };
    if (account !== ctx.getAccountId()) {
      win.destroy();
      return { ok: false, error: "ACCOUNT_CHANGED" };
    }
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    return { ok: true };
  }
  function accountChanged() {
    const account = ctx.getAccountId();
    for (const [key, child] of children) {
      if (child.account === account) continue;
      children.delete(key);
      if (!child.win.isDestroyed()) child.win.destroy();
    }
  }
  function broadcast(account, channel, payload) {
    const targets = [];
    const main = ctx.getMainWindow();
    if (main && account === ctx.getAccountId()) targets.push(main);
    for (const child of children.values()) if (child.account === account) targets.push(child.win);
    for (const win of targets) {
      try {
        if (!win.isDestroyed() && !win.webContents.isDestroyed()) win.webContents.send(channel, payload);
      } catch {
      }
    }
  }
  const liveChildren = (account) => [...children.values()].filter((child) => child.account === account && !child.win.isDestroyed());
  const inFront = (win) => {
    try {
      return win.isVisible() && win.isFocused() && !win.isMinimized();
    } catch {
      return false;
    }
  };
  ctx.ipcMain.handle(OPEN_SESSION_WINDOW, (event, id) => open(event, id));
  ctx.ipcMain.handle(OPEN_PANEL_WINDOW, (event, id, panel) => panel === "terminal" || panel === "diff" ? open(event, id, panel) : { ok: false, error: "INVALID_ARGUMENT" });
  ctx.ipcMain.handle(DOCK_PANEL_WINDOW, async (event, id, panel) => {
    const auth = await authorize(event, id);
    if ("error" in auth) return { ok: false, error: auth.error };
    if (panel !== "terminal" && panel !== "diff") return { ok: false, error: "INVALID_ARGUMENT" };
    const child = children.get(JSON.stringify([auth.account, id, panel]));
    if (!child || child.win.isDestroyed()) return { ok: false, error: "NOT_FOUND" };
    if (!isWorkbenchSender(event, senderContext(child.win))) return { ok: false, error: "FORBIDDEN" };
    child.win.destroy();
    return { ok: true };
  });
  ctx.ipcMain.handle(PANEL_WINDOW_STATE, async (event, id) => {
    const auth = await authorize(event, id);
    if ("error" in auth) return [];
    return ["terminal", "diff"].filter((panel) => {
      const child = children.get(JSON.stringify([auth.account, id, panel]));
      return !!child && !child.win.isDestroyed();
    });
  });
  return {
    isManagedSender,
    accountChanged,
    broadcast,
    /**
     * S-39: windows whose main frame may receive the per-launch API token besides the main window
     * (app-window-guard.ts apiTokenForSender): live children of the current account only.
     */
    tokenWindows() {
      const account = ctx.getAccountId();
      if (disposed || !account) return [];
      return liveChildren(account).map((child) => child.win);
    },
    /** Session ids shown in child windows of the account (for isSessionVisible). */
    childSessions: (account) => liveChildren(account).map((child) => child.sessionId),
    /** Session ids of the account's child windows that are in front (shown, focused, not minimized). */
    focusedChildSessions: (account) => liveChildren(account).filter((child) => inFront(child.win)).map((child) => child.sessionId),
    /** Bring the account's child window of this session to the front; false when there is none. */
    focusChild(account, sessionId) {
      const child = liveChildren(account).find((entry) => entry.sessionId === sessionId);
      if (!child || disposed) return false;
      try {
        if (child.win.isMinimized()) child.win.restore();
        child.win.show();
        child.win.focus();
        return true;
      } catch {
        return false;
      }
    },
    dispose() {
      disposed = true;
      ctx.ipcMain.removeHandler(OPEN_SESSION_WINDOW);
      ctx.ipcMain.removeHandler(OPEN_PANEL_WINDOW);
      ctx.ipcMain.removeHandler(DOCK_PANEL_WINDOW);
      ctx.ipcMain.removeHandler(PANEL_WINDOW_STATE);
      for (const { win } of children.values()) if (!win.isDestroyed()) win.destroy();
      children.clear();
    }
  };
}
var isRow = (row) => !!row && typeof row === "object" && ["key", "accountId", "projectId", "sessionId", "eventId"].every((k) => typeof row[k] === "string");
var isMode = (value) => value === "off" || value === "session" || value === "project";
function createNotificationStore(path25, options = {}) {
  const fs19 = { ...nodeFs, ...options.fs };
  const maxKeys = options.maxKeys ?? 2e4;
  const maxUnread = options.maxUnreadPerAccount ?? 500;
  const ttl = options.unreadTtlMs ?? 30 * 24 * 36e5;
  const now = options.now ?? Date.now;
  let keys = /* @__PURE__ */ new Set();
  let rows = [];
  let modes = /* @__PURE__ */ new Map();
  let lines = 0;
  let recovered = 0;
  let writes = 0;
  let lastError = null;
  let openLine = false;
  const modeKey = (account, project) => JSON.stringify([account, project]);
  function trimKeys() {
    while (keys.size > maxKeys) keys.delete(keys.values().next().value);
  }
  function trim() {
    trimKeys();
    const cutoff = now() - ttl;
    const perAccount = /* @__PURE__ */ new Map();
    const kept = [];
    for (let i = rows.length - 1; i >= 0; i--) {
      const row = rows[i];
      if ((row.at ?? now()) < cutoff) continue;
      const count = perAccount.get(row.accountId) ?? 0;
      if (count >= maxUnread) continue;
      perAccount.set(row.accountId, count + 1);
      kept.push(row);
    }
    rows = kept.reverse();
  }
  function apply(record) {
    if (record.v === 2) {
      keys = new Set(Array.isArray(record.keys) ? record.keys.filter((k) => typeof k === "string") : []);
      rows = Array.isArray(record.unread) ? record.unread.filter(isRow) : [];
      modes = new Map(Array.isArray(record.modes) ? record.modes.filter((m) => Array.isArray(m) && isMode(m[2])).map((m) => [modeKey(m[0], m[1]), m[2]]) : []);
      return;
    }
    if (typeof record.c === "string") {
      keys.add(record.c);
      if (Array.isArray(record.u)) {
        for (const row of record.u) if (isRow(row) && !rows.some((r) => r.key === row.key)) rows.push(row);
      }
      return;
    }
    if (typeof record.a === "string" && Array.isArray(record.k)) {
      const selected = new Set(record.k);
      rows = rows.filter((row) => row.accountId !== record.a || !selected.has(row.key));
      return;
    }
    if (Array.isArray(record.s) && record.s.length === 2) {
      const [account, session2] = record.s;
      rows = rows.filter((row) => row.accountId !== account || row.sessionId !== session2);
      return;
    }
    if (Array.isArray(record.m) && record.m.length === 3 && isMode(record.m[2])) modes.set(modeKey(String(record.m[0]), String(record.m[1])), record.m[2]);
  }
  function load() {
    if (!fs19.existsSync(path25)) return;
    let text;
    try {
      text = fs19.readFileSync(path25, "utf8");
    } catch {
      quarantine();
      return;
    }
    let valid = 0;
    let legacy = false;
    openLine = text.length > 0 && !text.endsWith(NEWLINE);
    const parts = text.split(NEWLINE);
    for (let i = 0; i < parts.length; i++) {
      const line = parts[i].trim();
      if (!line) continue;
      try {
        const record = JSON.parse(line);
        if (typeof record === "string") {
          keys.add(record);
          legacy = true;
        } else if (Array.isArray(record) && !valid) {
          for (const item of record) {
            if (typeof item === "string") keys.add(item);
            else if (isRow(item)) {
              if (!rows.some((r) => r.key === item.key)) rows.push({ ...item, at: item.at ?? now() });
              keys.add(item.key);
            }
          }
          legacy = true;
        } else if (record && typeof record === "object" && !Array.isArray(record)) {
          apply(record);
        } else throw new Error("bad record");
        valid++;
        lines++;
      } catch {
        recovered++;
      }
    }
    if (!valid && recovered) {
      quarantine();
      return;
    }
    trim();
    if (recovered || legacy) {
      try {
        compact();
      } catch {
      }
    }
  }
  function quarantine() {
    try {
      fs19.renameSync(path25, `${path25}.corrupt-${now()}`);
    } catch {
    }
    keys = /* @__PURE__ */ new Set();
    rows = [];
    modes = /* @__PURE__ */ new Map();
    lines = 0;
    recovered++;
  }
  const message = (error) => error instanceof Error ? error.message : String(error);
  function append(record) {
    try {
      fs19.mkdirSync((0, import_node_path11.dirname)(path25), { recursive: true });
      fs19.appendFileSync(path25, (openLine ? NEWLINE : "") + JSON.stringify(record) + NEWLINE, { encoding: "utf8", mode: 384 });
    } catch (error) {
      lastError = message(error);
      throw error;
    }
    openLine = false;
    lines++;
    writes++;
    lastError = null;
  }
  function compact() {
    const snapshot = { v: 2, keys: [...keys], unread: rows, modes: [...modes].map(([k, m]) => [...JSON.parse(k), m]) };
    try {
      fs19.mkdirSync((0, import_node_path11.dirname)(path25), { recursive: true });
      fs19.writeFileSync(`${path25}.tmp`, JSON.stringify(snapshot) + "\n", { encoding: "utf8", mode: 384 });
      fs19.renameSync(`${path25}.tmp`, path25);
    } catch (error) {
      lastError = message(error);
      throw error;
    }
    lines = 1;
    openLine = false;
    writes++;
  }
  function maybeCompact() {
    if (lines <= Math.max(2e3, (keys.size + rows.length) * 2)) return;
    trim();
    try {
      compact();
    } catch {
    }
  }
  function commit(record, mutate) {
    append(record);
    mutate();
    maybeCompact();
  }
  function acknowledgeSession(account, session2) {
    const removed = rows.filter((row) => row.accountId === account && row.sessionId === session2).map((row) => row.key);
    if (!removed.length) return [];
    commit({ s: [account, session2] }, () => {
      rows = rows.filter((row) => row.accountId !== account || row.sessionId !== session2);
    });
    return removed;
  }
  load();
  return {
    /** NotificationLedger: claim without unread (session mode, replay, foreground). */
    claim(key) {
      if (keys.has(key)) return false;
      commit({ c: key }, () => {
        keys.add(key);
      });
      trimKeys();
      return true;
    },
    /** Claim an event and add its unread rows in one write. False if already claimed. */
    consume(key, unread = []) {
      if (keys.has(key)) return false;
      const fresh = unread.filter((row) => !rows.some((r) => r.key === row.key)).map((row) => ({ ...row, at: row.at ?? now() }));
      commit(fresh.length ? { c: key, u: fresh } : { c: key }, () => {
        keys.add(key);
        rows.push(...fresh);
      });
      trimKeys();
      if (fresh.length && rows.filter((row) => row.accountId === fresh[0].accountId).length > maxUnread) trim();
      return true;
    },
    has: (key) => keys.has(key),
    list: (account) => rows.filter((row) => row.accountId === account && (row.at ?? now()) >= now() - ttl).map((row) => ({ ...row })),
    acknowledge(account, ack) {
      const selected = new Set(ack);
      const removed = rows.filter((row) => row.accountId === account && selected.has(row.key)).map((row) => row.key);
      if (!removed.length) return [];
      commit({ a: account, k: removed }, () => {
        rows = rows.filter((row) => row.accountId !== account || !selected.has(row.key));
      });
      return removed;
    },
    /** Acknowledge every unread row of one session (it is now really on screen). */
    acknowledgeSession,
    clearSessionUnread: (account, session2) => acknowledgeSession(account, session2).length > 0,
    mode: (account, project) => modes.get(modeKey(account, project)) ?? null,
    setMode(account, project, mode) {
      if (!isMode(mode)) throw new Error("Invalid delivery mode");
      if (modes.get(modeKey(account, project)) === mode) return;
      commit({ m: [account, project, mode] }, () => {
        modes.set(modeKey(account, project), mode);
      });
    },
    stats: () => ({ keys: keys.size, unread: rows.length, lines, recovered }),
    /**
     * NotificationLedger.flush for the quit sequence / account switch. Every mutation was
     * written before it returned, so there is nothing to wait for: resolves immediately and
     * never rejects. (Failed project events wait in the router's outbox: ProjectNotifications.flush.)
     */
    flush: () => Promise.resolve(),
    /** NotificationLedger.health: pending is always 0 (no write buffer); lastError clears on the next successful append. */
    health: () => ({ pending: 0, entries: keys.size, lastError, writes })
  };
}
function registerProjectNotifications(ctx) {
  let sessionDelivery;
  const session2 = registerNotify({
    ...ctx,
    ledger: ctx.store,
    isSupported: () => ctx.systemAllowed() && ctx.isSupported(),
    subscribe(listener) {
      sessionDelivery = listener;
      return () => {
        sessionDelivery = void 0;
      };
    }
  });
  const delays = ctx.retryDelaysMs ?? [1e3, 5e3, 3e4, 12e4];
  const batches = /* @__PURE__ */ new Map();
  const active = /* @__PURE__ */ new Set();
  const outbox = /* @__PURE__ */ new Map();
  let retryTimer;
  let disposed = false;
  const modeOf = (account, project) => ctx.mode?.(account, project) ?? ctx.store.mode(account, project) ?? "session";
  const valid = (row) => {
    const current2 = ctx.getSession(row.accountId, row.sessionId);
    return ctx.getAccountId() === row.accountId && !!current2 && !current2.archived && ctx.getProject(row.accountId, row.sessionId)?.projectId === row.projectId;
  };
  function status(notice, next) {
    notice.status = next;
    try {
      ctx.onStatus?.({ ...notice });
    } catch {
    }
  }
  function changed(account) {
    try {
      ctx.onUnreadChanged?.(account);
    } catch {
    }
  }
  function report(error, key, attempt) {
    try {
      ctx.onError?.(error, { key, attempt });
    } catch {
    }
  }
  function scheduleRetry() {
    if (retryTimer || disposed || !outbox.size) return;
    const attempt = Math.min(...[...outbox.values()].map((item) => item.attempt));
    retryTimer = setTimeout(() => {
      retryTimer = void 0;
      flushOutbox();
    }, delays[Math.min(attempt - 1, delays.length - 1)] ?? 12e4);
    retryTimer?.unref?.();
  }
  function flushOutbox() {
    for (const item of [...outbox.values()]) {
      try {
        const rows = item.rows.filter((row) => valid(row) && !ctx.isSessionVisible(row.accountId, row.sessionId));
        ctx.store.consume(item.key, rows);
        outbox.delete(item.key);
        if (rows.length) changed(rows[0].accountId);
      } catch (error) {
        item.attempt++;
        report(error, item.key, item.attempt);
      }
    }
    scheduleRetry();
  }
  function toast(rows) {
    const last = rows.at(-1);
    if (!last) return false;
    const project = ctx.getProject(last.accountId, last.sessionId);
    if (!project) return false;
    const notice = {
      key: "project:" + JSON.stringify([last.accountId, last.projectId, rows[0].key]),
      accountId: last.accountId,
      sessionId: last.sessionId,
      title: project.title,
      kind: "projectDone",
      status: "sending"
    };
    if (!ctx.systemAllowed() || !ctx.isSupported()) {
      status(notice, "unavailable");
      return false;
    }
    let entry;
    try {
      const count = new Set(rows.map((row) => row.sessionId)).size;
      const title = ctx.getLocale() === "zh" ? count + " \u4E2A\u4F1A\u8BDD\u5DF2\u5B8C\u6210" : count + (count === 1 ? " session completed" : " sessions completed");
      const native = ctx.createNotification({ title, body: project.title.replace(/[\x00-\x1f\x7f]/g, " ").slice(0, 200), silent: false });
      const current2 = { rows, toast: native, notice };
      entry = current2;
      active.add(current2);
      native.on("show", () => {
        if (active.has(current2)) status(notice, "sent");
      });
      native.on("failed", () => {
        if (active.delete(current2)) status(notice, "failed");
      });
      native.on("close", () => {
        active.delete(current2);
      });
      native.on("click", () => {
        if (!active.delete(current2)) return;
        const target = current2.rows.filter(valid).at(-1);
        status(notice, "processed");
        if (target) ctx.focusSession(target.accountId, target.sessionId);
      });
      status(notice, "sending");
      native.show();
      return true;
    } catch {
      if (entry) active.delete(entry);
      status(notice, "failed");
      return false;
    }
  }
  function flush(key) {
    const batch = batches.get(key);
    batches.delete(key);
    const rows = batch?.rows.filter((row) => valid(row) && !ctx.isSessionVisible(row.accountId, row.sessionId) && ctx.store.list(row.accountId).some((r) => r.key === row.key)) ?? [];
    const last = rows.at(-1);
    if (!last || ctx.enabled?.(last.accountId) === false || modeOf(last.accountId, last.projectId) !== "project") return;
    toast(rows);
  }
  function dropSession(accountId, sessionId) {
    for (const entry of active) {
      entry.rows = entry.rows.filter((row) => row.accountId !== accountId || row.sessionId !== sessionId);
      if (!entry.rows.length) {
        active.delete(entry);
        status(entry.notice, "processed");
        try {
          entry.toast.close();
        } catch {
        }
      }
    }
    for (const batch of batches.values()) batch.rows = batch.rows.filter((row) => row.accountId !== accountId || row.sessionId !== sessionId);
  }
  const stop = ctx.subscribe((event, delivery) => {
    if (disposed || !event || event.v !== 1 || event.accountId !== ctx.getAccountId() || !event.sessionId || !event.id || !Number.isSafeInteger(event.seq) || event.seq < 1) return;
    if (outbox.size) flushOutbox();
    const { accountId, sessionId } = event;
    if (event.kind === "session.state" && event.payload?.state === "archived") {
      try {
        if (ctx.store.clearSessionUnread(accountId, sessionId)) changed(accountId);
      } catch (error) {
        report(error, "archive:" + sessionId, 1);
      }
      dropSession(accountId, sessionId);
      sessionDelivery?.(event, delivery);
      return;
    }
    if (event.kind === "permission.requested" || event.kind === "permission.resolved" || event.kind === "schedule.run.started") {
      sessionDelivery?.(event, delivery);
      return;
    }
    if (event.kind !== "turn.completed") return;
    const project = ctx.getProject(accountId, sessionId);
    const mode = project ? modeOf(accountId, project.projectId) : "session";
    // A turn that failed or hit its limit is no part of "n tasks finished": it is announced on its own.
    if (!project || mode === "session" || mode === "project" && ["stopped", "limited"].includes(turnNotice(event.payload))) {
      sessionDelivery?.(event, delivery);
      return;
    }
    const key = JSON.stringify([accountId, sessionId, event.id]);
    const row = { key, accountId, sessionId, projectId: project.projectId, eventId: event.id };
    const kind = ctx.getSession(accountId, sessionId)?.scheduled ? "scheduledResult" : "taskDone";
    let kindOn = true;
    try {
      kindOn = ctx.kindEnabled?.(kind, accountId) !== false;
    } catch {
      kindOn = true;
    }
    const eligible = mode === "project" && delivery === "live" && event.payload?.stopReason === "end_turn" && valid(row) && ctx.enabled?.(accountId) !== false && kindOn && !ctx.isSessionVisible(accountId, sessionId);
    let consumed;
    try {
      consumed = ctx.store.consume(key, eligible ? [row] : []);
    } catch (error) {
      if (!outbox.has(key)) outbox.set(key, { key, rows: eligible ? [row] : [], attempt: 1 });
      report(error, key, 1);
      scheduleRetry();
      return;
    }
    if (!consumed || !eligible) return;
    changed(accountId);
    const group = JSON.stringify([accountId, project.projectId]);
    const batch = batches.get(group);
    if (batch) batch.rows.push(row);
    else batches.set(group, { rows: [row], timer: setTimeout(() => flush(group), 250) });
  });
  return {
    /**
     * The session's surface is visible with its content loaded (main window, split pane
     * or child window). Only then are its unread rows acknowledged; other sessions in the
     * same aggregated toast stay unread.
     */
    sessionShown(accountId, sessionId) {
      if (disposed || accountId !== ctx.getAccountId()) return 0;
      const removed = ctx.store.acknowledgeSession(accountId, sessionId);
      dropSession(accountId, sessionId);
      if (removed.length) changed(accountId);
      return removed.length;
    },
    /** Re-show the system notification for the project's current unread rows. */
    retryNative(accountId, projectId) {
      if (disposed || accountId !== ctx.getAccountId()) return false;
      return toast(ctx.store.list(accountId).filter((row) => row.projectId === projectId && valid(row)));
    },
    pendingWrites: () => outbox.size,
    /** W2 per-session notices: explicit retry of a failed / unavailable native notice (notify-retry IPC). */
    retryNotice: (key) => !disposed && session2.retryNotice(key),
    /** W2 per-session notices still waiting for an explicit retry (notify-pending IPC). */
    pendingNotices: () => disposed ? [] : session2.pendingNotices(),
    /**
     * Quit sequence / account switch: one immediate retry pass over the outbox (events whose
     * claim + unread write failed), then the store's flush. Resolves after that single pass;
     * it does not wait for a failing disk to recover (anything left stays in health().pending
     * and was reported through onError). Never rejects.
     */
    async flush() {
      if (outbox.size && !disposed) {
        if (retryTimer) {
          clearTimeout(retryTimer);
          retryTimer = void 0;
        }
        try {
          flushOutbox();
        } catch {
        }
      }
      try {
        await ctx.store.flush();
      } catch {
      }
    },
    /** Store health with the outbox as `pending` (writes that failed and wait for a retry). */
    health: () => ({ ...ctx.store.health(), pending: outbox.size }),
    dispose() {
      disposed = true;
      stop();
      session2.dispose();
      if (retryTimer) clearTimeout(retryTimer);
      for (const batch of batches.values()) clearTimeout(batch.timer);
      batches.clear();
      for (const entry of [...active]) {
        active.delete(entry);
        try {
          entry.toast.close();
        } catch {
        }
      }
    }
  };
}
function createContentCursorStore(path25, options = {}) {
  const fs19 = { ...nodeFs, ...options.fs };
  const maxEntries = options.maxEntries ?? 2e4;
  let cursors = /* @__PURE__ */ new Map();
  let dirty = false;
  let timer;
  const key = (account, session2, kind) => JSON.stringify([account, session2, kind]);
  if (fs19.existsSync(path25)) {
    try {
      const value = JSON.parse(fs19.readFileSync(path25, "utf8"));
      if (!Array.isArray(value)) throw new Error("bad cursors");
      for (const entry of value) {
        if (Array.isArray(entry) && typeof entry[0] === "string" && Number.isSafeInteger(entry[1]) && typeof entry[2] === "string") cursors.set(entry[0], { seq: entry[1], hash: entry[2] });
      }
    } catch {
      try {
        fs19.renameSync(path25, `${path25}.corrupt-${Date.now()}`);
      } catch {
      }
    }
  }
  function persist() {
    timer = void 0;
    if (!dirty) return;
    try {
      fs19.mkdirSync((0, import_node_path11.dirname)(path25), { recursive: true });
      fs19.writeFileSync(`${path25}.tmp`, JSON.stringify([...cursors].map(([k, c]) => [k, c.seq, c.hash])), { encoding: "utf8", mode: 384 });
      fs19.renameSync(`${path25}.tmp`, path25);
      dirty = false;
    } catch {
      timer = setTimeout(persist, 5e3);
    }
  }
  return {
    get: (account, session2, kind) => cursors.get(key(account, session2, kind)) ?? null,
    /** Atomic max by seq. Returns the stored cursor (which may be newer than the request). */
    mark(account, session2, kind, cursor) {
      const k = key(account, session2, kind);
      const previous = cursors.get(k);
      if (previous && previous.seq >= cursor.seq) return previous;
      const next = { seq: cursor.seq, hash: cursor.hash };
      cursors.delete(k);
      cursors.set(k, next);
      if (cursors.size > maxEntries) cursors = new Map([...cursors].slice(cursors.size - maxEntries));
      dirty = true;
      timer ??= setTimeout(persist, 250);
      return next;
    },
    flush: () => {
      if (timer) clearTimeout(timer);
      persist();
    }
  };
}
function registerWindowBridges(ctx) {
  const forbidden = { ok: false, error: "FORBIDDEN" };
  const invalid = { ok: false, error: "INVALID_ARGUMENT" };
  const account = (event) => ctx.windows.isManagedSender(event) ? ctx.getAccountId() : null;
  const unreadChanged = (id) => ctx.windows.broadcast(id, PROJECT_UNREAD_CHANGED, ctx.store.list(id));
  const isKind = (value) => value === "plan" || value === "tasks";
  const handlers = {
    [CONTENT_READ_MARK](event, sessionId, kind, seq2, hash) {
      const id = account(event);
      if (!id) return forbidden;
      if (typeof sessionId !== "string" || !UUID.test(sessionId) || !isKind(kind) || !Number.isSafeInteger(seq2) || seq2 < 0 || typeof hash !== "string" || hash.length > 64) return invalid;
      const cursor = ctx.cursors.mark(id, sessionId, kind, { seq: seq2, hash });
      ctx.windows.broadcast(id, CONTENT_READ_CHANGED, { sessionId, kind, cursor });
      return { ok: true, cursor };
    },
    [CONTENT_READ_SNAPSHOT](event, sessionIds) {
      const id = account(event);
      if (!id) return forbidden;
      if (!Array.isArray(sessionIds) || sessionIds.length > 200 || !sessionIds.every((s) => typeof s === "string" && UUID.test(s))) return invalid;
      return { ok: true, cursors: Object.fromEntries(sessionIds.map((s) => [s, { plan: ctx.cursors.get(id, s, "plan"), tasks: ctx.cursors.get(id, s, "tasks") }])) };
    },
    [PROJECT_UNREAD_LIST](event) {
      const id = account(event);
      return id ? { ok: true, unread: ctx.store.list(id) } : forbidden;
    },
    [PROJECT_UNREAD_ACK](event, keys) {
      const id = account(event);
      if (!id) return forbidden;
      if (!Array.isArray(keys) || keys.length > 500 || !keys.every((k) => typeof k === "string")) return invalid;
      try {
        if (ctx.store.acknowledge(id, keys).length) unreadChanged(id);
      } catch {
        return { ok: false, error: "WRITE_FAILED" };
      }
      return { ok: true };
    },
    [PROJECT_UNREAD_SHOWN](event, sessionId) {
      const id = account(event);
      if (!id) return forbidden;
      if (typeof sessionId !== "string" || !UUID.test(sessionId)) return invalid;
      try {
        return { ok: true, acknowledged: ctx.notifications.sessionShown(id, sessionId) };
      } catch {
        return { ok: false, error: "WRITE_FAILED" };
      }
    },
    [PROJECT_MODE_SET](event, projectId, mode) {
      const id = account(event);
      if (!id) return forbidden;
      if (typeof projectId !== "string" || !projectId || projectId.length > 200 || !isMode(mode)) return invalid;
      try {
        ctx.store.setMode(id, projectId, mode);
      } catch {
        return { ok: false, error: "WRITE_FAILED" };
      }
      return { ok: true };
    }
  };
  for (const [channel, handler] of Object.entries(handlers)) ctx.ipcMain.handle(channel, handler);
  return () => {
    for (const channel of Object.keys(handlers)) ctx.ipcMain.removeHandler(channel);
  };
}
var PREVIEW_WINDOWS = "studio:workbench:preview-windows";
var PREVIEW_FRAME = "studio:workbench:preview-frame";
function registerDesktopPreview(ctx) {
  const sources = /* @__PURE__ */ new Map();
  let disposed = false;
  ctx.ipcMain.handle(PREVIEW_WINDOWS, (event, session2) => {
    const account = typeof session2 === "string" && ctx.authorize(event, session2);
    if (disposed || !account) throw new Error("Preview unavailable");
    return [...sources].filter(([, row]) => row.account === account && row.session === session2).map(([id, row]) => ({ id, title: row.source.title }));
  });
  ctx.ipcMain.handle(PREVIEW_FRAME, async (event, session2, id) => {
    const account = typeof session2 === "string" && ctx.authorize(event, session2);
    const row = sources.get(id);
    if (disposed || !account || !row || row.account !== account || row.session !== session2) throw new Error("Preview unavailable");
    row.capture ??= Promise.resolve().then(() => {
      if (disposed || sources.get(id) !== row) throw new Error("Preview unavailable");
      return row.source.capturePng();
    }).finally(() => {
      row.capture = void 0;
    });
    let bytes;
    try {
      bytes = await row.capture;
    } catch {
      throw new Error("Preview unavailable");
    }
    const signature = [137, 80, 78, 71, 13, 10, 26, 10];
    if (disposed || sources.get(id) !== row || ctx.authorize(event, session2) !== account || !(bytes instanceof Uint8Array) || bytes.length < signature.length || bytes.length > 16 * 1024 * 1024 || !signature.every((byte, index) => bytes[index] === byte)) throw new Error("Preview unavailable");
    return "data:image/png;base64," + Buffer.from(bytes).toString("base64");
  });
  return {
    /** Runner calls the returned release on window destruction or process exit. */
    track(account, session2, source) {
      if (disposed) throw new Error("Preview disposed");
      const id = crypto.randomUUID();
      sources.set(id, { account, session: session2, source });
      return () => {
        sources.delete(id);
      };
    },
    dispose() {
      disposed = true;
      sources.clear();
      ctx.ipcMain.removeHandler(PREVIEW_WINDOWS);
      ctx.ipcMain.removeHandler(PREVIEW_FRAME);
    }
  };
}

export { CONTENT_READ_CHANGED, CONTENT_READ_MARK, CONTENT_READ_SNAPSHOT, DOCK_PANEL_WINDOW, NEWLINE, OPEN_PANEL_WINDOW, OPEN_SESSION_WINDOW, PANEL_WINDOW_STATE, PREVIEW_FRAME, PREVIEW_WINDOWS, PROJECT_MODE_SET, PROJECT_UNREAD_ACK, PROJECT_UNREAD_CHANGED, PROJECT_UNREAD_LIST, PROJECT_UNREAD_SHOWN, UUID, createContentCursorStore, createNotificationStore, isMode, isRow, registerDesktopPreview, registerProjectNotifications, registerWindowBridges, registerWindows };
