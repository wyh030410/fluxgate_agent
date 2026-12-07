// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var OPEN_SESSION_WINDOW = "studio:workbench:open-session-window";
var CONTENT_READ_MARK = "studio:workbench:content-read:mark";
var CONTENT_READ_SNAPSHOT = "studio:workbench:content-read:snapshot";
var CONTENT_READ_CHANGED = "studio:workbench:content-read:changed";
var PROJECT_UNREAD_LIST = "studio:workbench:project-unread:list";
var PROJECT_UNREAD_ACK = "studio:workbench:project-unread:ack";
var PROJECT_UNREAD_SHOWN = "studio:workbench:project-unread:shown";
var PROJECT_UNREAD_CHANGED = "studio:workbench:project-unread:changed";
var PROJECT_MODE_SET = "studio:workbench:project-mode:set";
var WORKBENCH_OPEN_IN = "studio:workbench:open-in";
var REVEAL_LOGS = "studio:workbench:reveal-logs";
var WINDOW_PRELOAD_CHANNELS = Object.freeze({
  OPEN_SESSION_WINDOW,
  CONTENT_READ_MARK,
  CONTENT_READ_SNAPSHOT,
  CONTENT_READ_CHANGED,
  PROJECT_UNREAD_LIST,
  PROJECT_UNREAD_ACK,
  PROJECT_UNREAD_SHOWN,
  PROJECT_UNREAD_CHANGED,
  PROJECT_MODE_SET,
  WORKBENCH_OPEN_IN,
  REVEAL_LOGS
});
function subscribe(ipcRenderer2, channel, cb) {
  if (typeof cb !== "function") return () => {
  };
  const listener = (_event, payload) => {
    cb(payload);
  };
  ipcRenderer2.on(channel, listener);
  return () => {
    ipcRenderer2.removeListener(channel, listener);
  };
}
function createWindowsPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    /** -> { ok: true } | { ok: false, error: FORBIDDEN | INVALID_ARGUMENT | NOT_FOUND | ACCOUNT_CHANGED | LOAD_FAILED | UNAVAILABLE } */
    openSessionWindow: (sessionId) => ipcRenderer2.invoke(OPEN_SESSION_WINDOW, sessionId),
    openPanelWindow: (sessionId, panel) => ipcRenderer2.invoke("studio:workbench:open-panel-window", sessionId, panel),
    dockPanelWindow: (sessionId, panel) => ipcRenderer2.invoke("studio:workbench:dock-panel-window", sessionId, panel),
    panelWindowState: (sessionId) => ipcRenderer2.invoke("studio:workbench:panel-window-state", sessionId),
    onPanelDetached: (cb) => subscribe(ipcRenderer2, "studio:workbench:panel-detached", cb),
    onPanelDocked: (cb) => subscribe(ipcRenderer2, "studio:workbench:panel-docked", cb),
    desktopPreview: Object.freeze({
      list: (sessionId) => ipcRenderer2.invoke("studio:workbench:preview-windows", sessionId),
      frame: (sessionId, id) => ipcRenderer2.invoke("studio:workbench:preview-frame", sessionId, id)
    }),
    contentRead: Object.freeze({
      /** -> { ok: true, cursor } (the stored cursor may be newer than the request) */
      mark: (sessionId, kind, seq, hash) => ipcRenderer2.invoke(CONTENT_READ_MARK, sessionId, kind, seq, hash),
      /** -> { ok: true, cursors: { [sessionId]: { plan, tasks } } } */
      snapshot: (sessionIds) => ipcRenderer2.invoke(CONTENT_READ_SNAPSHOT, sessionIds),
      /** cb({ sessionId, kind, cursor }) after any window of this account advanced a cursor */
      onChanged: (cb) => subscribe(ipcRenderer2, CONTENT_READ_CHANGED, cb)
    }),
    projectUnread: Object.freeze({
      /** -> { ok: true, unread: ProjectUnread[] } for the current account */
      list: () => ipcRenderer2.invoke(PROJECT_UNREAD_LIST),
      /** -> { ok: true } | { ok: false, error } */
      ack: (keys) => ipcRenderer2.invoke(PROJECT_UNREAD_ACK, keys),
      /** The session's surface is visible with its content loaded: -> { ok: true, acknowledged } */
      shown: (sessionId) => ipcRenderer2.invoke(PROJECT_UNREAD_SHOWN, sessionId),
      /** cb(unread: ProjectUnread[]) whenever the account's unread rows change */
      onChanged: (cb) => subscribe(ipcRenderer2, PROJECT_UNREAD_CHANGED, cb)
    }),
    projectMode: Object.freeze({
      /** -> { ok: true } | { ok: false, error } */
      set: (projectId, mode) => ipcRenderer2.invoke(PROJECT_MODE_SET, projectId, mode)
    }),
    /** W4-FILES-OS: one fixed request object -> OpenInResult */
    openIn: (request) => ipcRenderer2.invoke(WORKBENCH_OPEN_IN, request),
    /** W4-HELP-DIAG: -> { ok: true } | { ok: false, error: FORBIDDEN | OPEN_FAILED } */
    revealLogs: () => ipcRenderer2.invoke(REVEAL_LOGS)
  });
}

export { CONTENT_READ_CHANGED, CONTENT_READ_MARK, CONTENT_READ_SNAPSHOT, OPEN_SESSION_WINDOW, PROJECT_MODE_SET, PROJECT_UNREAD_ACK, PROJECT_UNREAD_CHANGED, PROJECT_UNREAD_LIST, PROJECT_UNREAD_SHOWN, REVEAL_LOGS, WINDOW_PRELOAD_CHANNELS, WORKBENCH_OPEN_IN, createWindowsPreloadBridge, subscribe };
