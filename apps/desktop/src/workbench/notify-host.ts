// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";
import { REMOTE_ATTENTION_EVENT_KINDS, createRemoteAttention } from "./remote-attention";
import { PROJECT_UNREAD_CHANGED, createNotificationStore, registerProjectNotifications } from "./windows";

var VISIBLE_SESSION_CHANNEL = "studio:workbench:visible-session";
var OPEN_SESSION_CHANNEL = "studio:workbench:open-session";
var NOTIFY_STATUS_CHANNEL = "studio:workbench:notify-status";
var NOTIFY_RETRY_CHANNEL = "studio:workbench:notify-retry";
var NOTIFY_PENDING_CHANNEL = "studio:workbench:notify-pending";
var MAX_NOTICE_KEY = 1024;
var MAX_VISIBLE_SESSIONS = 4;
var NOTIFY_EVENT_KINDS = ["turn.completed", "session.state", "session.renamed", "permission.requested", "permission.resolved", "schedule.run.started", ...REMOTE_ATTENTION_EVENT_KINDS];
function parseNotificationPrefs(machine) {
  const on = (key) => machine?.[key] !== false;
  return { enabled: on("notifications.enabled"), taskDone: on("notifications.taskDone"), approvalNeeded: on("notifications.approvalNeeded"), scheduledResult: on("notifications.scheduledResult") };
}
var SESSION_ID_RE2 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isPlainObject2(v) {
  return !!v && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
}
function createNotifyHost(ctx) {
  const log = (line) => {
    try {
      ctx.log?.(`[workbench-notify] ${line}`);
    } catch {
    }
  };
  let account = null;
  let prefs = { enabled: true, taskDone: true, approvalNeeded: true, scheduledResult: true };
  let visibleSessionIds = [];
  let disposed = false;
  const sessions = /* @__PURE__ */ new Map();
  const projectTitles = /* @__PURE__ */ new Map();
  const listeners = /* @__PURE__ */ new Set();
  let chain = Promise.resolve();
  const store = ctx.store ?? createNotificationStore(ctx.ledgerPath, ctx.storeOptions);
  const stats = store.stats();
  if (stats.recovered) log(`notification store: ${stats.recovered} unreadable record(s) skipped or the file was quarantined`);
  const parseVisible = (arg) => {
    if (!isPlainObject2(arg)) return null;
    const keys = Object.keys(arg);
    if (keys.length !== 1) return null;
    if (keys[0] === "sessionId") {
      const id = arg.sessionId;
      if (id === null) return [];
      return typeof id === "string" && SESSION_ID_RE2.test(id) ? [id] : null;
    }
    if (keys[0] === "sessionIds") {
      const ids = arg.sessionIds;
      if (!Array.isArray(ids) || ids.length > MAX_VISIBLE_SESSIONS || !ids.every((id) => typeof id === "string" && SESSION_ID_RE2.test(id))) return null;
      return [...new Set(ids)];
    }
    return null;
  };
  const onVisible = (event, arg) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return;
    const ids = parseVisible(arg);
    if (ids) visibleSessionIds = ids;
  };
  ctx.ipcMain.on(VISIBLE_SESSION_CHANNEL, onVisible);
  const usableWindow = () => {
    try {
      const win = ctx.getWindow();
      return win && !win.isDestroyed() && !win.webContents.isDestroyed() ? win : null;
    } catch {
      return null;
    }
  };
  const showsApp = (win) => {
    try {
      return new URL(win.webContents.getURL()).origin === new URL(ctx.getAppOrigin()).origin;
    } catch {
      return false;
    }
  };
  const sendToMain = (channel, payload) => {
    const win = usableWindow();
    if (!win || !showsApp(win)) return;
    try {
      win.webContents.send(channel, payload);
    } catch {
    }
  };
  const isSessionVisible = (accountId, sessionId) => {
    if (accountId !== account) return false;
    try {
      if (ctx.windows?.focusedChildSessions(accountId).includes(sessionId)) return true;
    } catch {
    }
    if (!visibleSessionIds.includes(sessionId)) return false;
    const win = usableWindow();
    if (!win) return false;
    try {
      return win.isVisible() && win.isFocused() && !win.isMinimized();
    } catch {
      return false;
    }
  };
  const focusSession = (accountId, sessionId) => {
    if (accountId !== account) return;
    try {
      if (ctx.windows?.focusChild(accountId, sessionId)) return;
    } catch {
    }
    const win = usableWindow();
    if (!win) return;
    try {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
      if (showsApp(win)) win.webContents.send(OPEN_SESSION_CHANNEL, { sessionId });
    } catch (err) {
      log(`focus failed: ${err.message}`);
    }
  };
  const supported = () => {
    try {
      return ctx.isSupported();
    } catch {
      return false;
    }
  };
  const notifications = registerProjectNotifications({
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getAccountId: () => account,
    getSession: (accountId, sessionId) => {
      const s = accountId === account ? sessions.get(sessionId) : void 0;
      return s ? { title: s.title, archived: s.archived, scheduled: s.scheduled === true } : null;
    },
    getProject: (accountId, sessionId) => {
      const projectId = accountId === account ? sessions.get(sessionId)?.projectId : null;
      return projectId ? { projectId, title: projectTitles.get(projectId) ?? "" } : null;
    },
    isSessionVisible,
    focusSession,
    isSupported: supported,
    systemAllowed: () => {
      try {
        return ctx.systemAllowed?.() ?? true;
      } catch {
        return false;
      }
    },
    createNotification: (options) => ctx.createNotification(options),
    store,
    getLocale: () => ctx.getLocale(),
    enabled: () => prefs.enabled,
    kindEnabled: (kind) => prefs[kind] !== false,
    onStatus: (notice) => {
      if (notice.accountId !== account) return;
      sendToMain(NOTIFY_STATUS_CHANNEL, { ...notice });
    },
    onUnreadChanged: (accountId) => {
      const unread = store.list(accountId);
      if (ctx.windows) ctx.windows.broadcast(accountId, PROJECT_UNREAD_CHANGED, unread);
      else if (accountId === account) sendToMain(PROJECT_UNREAD_CHANGED, unread);
    },
    onError: (error, { attempt }) => log(`notification write failed (attempt ${attempt}, kept for a retry): ${error?.message ?? error}`),
    onLedgerError: (error) => log(`notification claim not written (deduplicated in memory): ${error?.message ?? error}`)
  });
  const attention = createRemoteAttention({
    getAccountId: () => account,
    getSession: (accountId, sessionId) => {
      const s = accountId === account ? sessions.get(sessionId) : void 0;
      return s ? { title: s.title, archived: s.archived } : null;
    },
    isSessionVisible,
    focusSession,
    isSupported: supported,
    createNotification: (options) => ctx.createNotification(options),
    getLocale: () => ctx.getLocale(),
    enabled: () => prefs.enabled && prefs.approvalNeeded !== false,
    groupWindowMs: ctx.attentionWindowMs,
    log
  });
  const flushStore = async () => {
    try {
      await notifications.flush();
    } catch (err) {
      log(`notification flush failed: ${err?.message ?? err}`);
    }
  };
  async function refreshAccount() {
    let next;
    try {
      next = await ctx.getAccountId();
    } catch {
      next = null;
    }
    if (account !== null && next !== account) {
      await flushStore();
      visibleSessionIds = [];
    }
    account = next;
  }
  ctx.ipcMain.handle(NOTIFY_RETRY_CHANNEL, (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    const arg = args[0];
    if (args.length !== 1 || !isPlainObject2(arg) || Object.keys(arg).length !== 1 || typeof arg.key !== "string" || !arg.key || arg.key.length > MAX_NOTICE_KEY) {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    const key = arg.key;
    if (!notifications.pendingNotices().some((n) => n.key === key)) return { ok: true, retried: false };
    return { ok: true, retried: notifications.retryNotice(key) };
  });
  ctx.ipcMain.handle(NOTIFY_PENDING_CHANNEL, (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length > 1 || args.length === 1 && (!isPlainObject2(args[0]) || Object.keys(args[0]).length !== 0)) return { ok: false, error: "INVALID_ARGUMENT" };
    return { ok: true, notices: notifications.pendingNotices() };
  });
  async function lookupSession(sessionId) {
    try {
      const s = await ctx.getSession(sessionId);
      if (!s) {
        sessions.delete(sessionId);
        return;
      }
      sessions.set(sessionId, s);
      const projectId = s.projectId;
      if (projectId && account && store.mode(account, projectId) === "project" && ctx.getProjectTitle) {
        try {
          const title = await ctx.getProjectTitle(projectId);
          if (typeof title === "string") projectTitles.set(projectId, title);
        } catch (err) {
          log(`project lookup failed: ${err.message}`);
        }
      }
    } catch (err) {
      log(`session lookup failed: ${err.message}`);
    }
  }
  async function handle(event) {
    if (disposed) return;
    if (event.accountId !== account) {
      await refreshAccount();
      sessions.clear();
      projectTitles.clear();
      if (event.accountId !== account) return;
    }
    const payload = event.payload;
    if (event.kind === "session.renamed") {
      const cached = sessions.get(event.sessionId);
      if (cached && typeof payload.title === "string") cached.title = payload.title;
      return;
    }
    if (event.kind === "session.state") {
      const cached = sessions.get(event.sessionId);
      if (cached && typeof payload.state === "string") cached.archived = payload.state === "archived";
    }
    if (event.kind === "turn.completed" || event.kind === "permission.requested" || event.kind === "schedule.run.started" || event.kind === "remote.attention") {
      if (event.kind !== "remote.attention" || !sessions.has(event.sessionId)) await lookupSession(event.sessionId);
      try {
        prefs = ctx.notificationPrefs ? await ctx.notificationPrefs() : { enabled: await ctx.notificationsEnabled(), taskDone: true, approvalNeeded: true, scheduledResult: true };
      } catch {
      }
    }
    if (disposed) return;
    attention.onEvent(event);
    for (const listener of [...listeners]) {
      try {
        listener(event, "live");
      } catch (err) {
        log(`notify failed: ${err.message}`);
      }
    }
  }
  return {
    onHostEvent(event) {
      chain = chain.then(() => handle(event)).catch((err) => log(`event failed: ${err.message}`));
    },
    onConnected() {
      chain = chain.then(refreshAccount);
    },
    idle: () => chain.then(() => attention.settle()),
    flush: flushStore,
    health: () => notifications.health(),
    store,
    notifications,
    attention,
    dispose() {
      disposed = true;
      ctx.ipcMain.removeListener(VISIBLE_SESSION_CHANNEL, onVisible);
      try {
        ctx.ipcMain.removeHandler(NOTIFY_RETRY_CHANNEL);
      } catch {
      }
      try {
        ctx.ipcMain.removeHandler(NOTIFY_PENDING_CHANNEL);
      } catch {
      }
      notifications.dispose();
      attention.dispose();
      listeners.clear();
      sessions.clear();
      projectTitles.clear();
    }
  };
}

export { MAX_NOTICE_KEY, MAX_VISIBLE_SESSIONS, NOTIFY_EVENT_KINDS, NOTIFY_PENDING_CHANNEL, NOTIFY_RETRY_CHANNEL, NOTIFY_STATUS_CHANNEL, OPEN_SESSION_CHANNEL, SESSION_ID_RE2, VISIBLE_SESSION_CHANNEL, createNotifyHost, isPlainObject2, parseNotificationPrefs };
