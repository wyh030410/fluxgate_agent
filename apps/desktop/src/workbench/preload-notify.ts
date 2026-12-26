// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var VISIBLE_SESSION_CHANNEL = "studio:workbench:visible-session";
var OPEN_SESSION_CHANNEL = "studio:workbench:open-session";
var NOTIFY_STATUS_CHANNEL = "studio:workbench:notify-status";
var NOTIFY_RETRY_CHANNEL = "studio:workbench:notify-retry";
var NOTIFY_PENDING_CHANNEL = "studio:workbench:notify-pending";
function createNotifyPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    setVisibleSession: (sessionId) => {
      if (Array.isArray(sessionId)) {
        ipcRenderer2.send(VISIBLE_SESSION_CHANNEL, { sessionIds: sessionId.filter((id) => typeof id === "string").slice(0, 4) });
        return;
      }
      ipcRenderer2.send(VISIBLE_SESSION_CHANNEL, { sessionId: typeof sessionId === "string" ? sessionId : null });
    },
    onOpenSession: (cb) => {
      const listener = (_event, payload) => {
        const id = payload && typeof payload === "object" ? payload.sessionId : null;
        if (typeof id === "string") cb(id);
      };
      ipcRenderer2.on(OPEN_SESSION_CHANNEL, listener);
      return () => {
        ipcRenderer2.removeListener(OPEN_SESSION_CHANNEL, listener);
      };
    },
    onNotifyStatus: (cb) => {
      const listener = (_event, payload) => {
        if (!payload || typeof payload !== "object") return;
        const n = payload;
        if (typeof n.key !== "string" || typeof n.sessionId !== "string" || typeof n.status !== "string") return;
        cb({ key: n.key, accountId: String(n.accountId ?? ""), sessionId: n.sessionId, title: String(n.title ?? ""), status: n.status, kind: typeof n.kind === "string" ? n.kind : "taskDone" });
      };
      ipcRenderer2.on(NOTIFY_STATUS_CHANNEL, listener);
      return () => {
        ipcRenderer2.removeListener(NOTIFY_STATUS_CHANNEL, listener);
      };
    },
    /** -> { ok: true, retried } | { ok: false, error } (main checks the key against its pending list). */
    retryNotice: (key) => ipcRenderer2.invoke?.(NOTIFY_RETRY_CHANNEL, { key: typeof key === "string" ? key : "" }) ?? Promise.resolve({ ok: false, error: "UNAVAILABLE" }),
    /** -> { ok: true, notices: NotifyStatusNotice[] } for the current account. */
    pendingNotices: () => ipcRenderer2.invoke?.(NOTIFY_PENDING_CHANNEL, {}) ?? Promise.resolve({ ok: false, error: "UNAVAILABLE" })
  });
}

export { NOTIFY_PENDING_CHANNEL, NOTIFY_RETRY_CHANNEL, NOTIFY_STATUS_CHANNEL, OPEN_SESSION_CHANNEL, VISIBLE_SESSION_CHANNEL, createNotifyPreloadBridge };
