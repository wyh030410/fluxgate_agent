// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var CHANNEL = Object.freeze({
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
  openExternal: "studio:workbench:browser:open-external",
  popup: "studio:workbench:browser:popup",
  getSettings: "studio:workbench:browser:get-settings",
  setSettings: "studio:workbench:browser:set-settings",
  clearData: "studio:workbench:browser:clear-data"
});
var EVENT_CHANNEL = "studio:workbench:browser:event";
function createBrowserPreloadBridge(ipcRenderer2) {
  const text = (value) => typeof value === "string" ? value : "";
  const field = (args, key) => args && typeof args === "object" ? args[key] : void 0;
  const tabArgs = (args) => ({ sessionId: text(field(args, "sessionId")), tabId: text(field(args, "tabId")) });
  const call = (channel, payload) => ipcRenderer2.invoke(channel, payload);
  return Object.freeze({
    open: (args) => {
      const payload = { sessionId: text(field(args, "sessionId")), url: text(field(args, "url")) };
      for (const key of ["activate", "reuse", "remote"]) if (typeof field(args, key) === "boolean") payload[key] = field(args, key);
      return call(CHANNEL.open, payload);
    },
    navigate: (args) => call(CHANNEL.navigate, { ...tabArgs(args), url: text(field(args, "url")) }),
    back: (args) => call(CHANNEL.back, tabArgs(args)),
    forward: (args) => call(CHANNEL.forward, tabArgs(args)),
    reload: (args) => call(CHANNEL.reload, tabArgs(args)),
    stop: (args) => call(CHANNEL.stop, tabArgs(args)),
    close: (args) => call(CHANNEL.close, tabArgs(args)),
    activate: (args) => call(CHANNEL.activate, tabArgs(args)),
    /** Undo a page size that Claude chose. */
    resetSize: (args) => call(CHANNEL.resetSize, tabArgs(args)),
    /** A page width chosen above the page: "phone", "tablet", "desktop", or null for the size of the panel. */
    setSize: (args) => call(CHANNEL.setSize, { ...tabArgs(args), size: typeof field(args, "size") === "string" ? field(args, "size") : null }),
    list: (args) => call(CHANNEL.list, { sessionId: text(field(args, "sessionId")) }),
    setBounds: (args) => {
      const b = field(args, "bounds");
      const bounds = b && typeof b === "object" ? { x: Number(field(b, "x")), y: Number(field(b, "y")), width: Number(field(b, "width")), height: Number(field(b, "height")) } : null;
      return call(CHANNEL.setBounds, { sessionId: text(field(args, "sessionId")), bounds });
    },
    closeSession: (args) => call(CHANNEL.closeSession, { sessionId: text(field(args, "sessionId")) }),
    /** BROWSER-03: open an http(s) link in the system browser. */
    openExternal: (args) => call(CHANNEL.openExternal, { url: text(field(args, "url")) }),
    /** BROWSER-02: bring a sign-in popup window to front, retry its failed load, or cancel it. */
    popup: (args) => call(CHANNEL.popup, { sessionId: text(field(args, "sessionId")), popupId: text(field(args, "popupId")), action: text(field(args, "action")) }),
    getSettings: () => call(CHANNEL.getSettings, {}),
    setSettings: (patch) => {
      const payload = {};
      for (const key of ["enabled", "keepCookies"]) if (typeof field(patch, key) === "boolean") payload[key] = field(patch, key);
      if (typeof field(patch, "openLinksIn") === "string") payload.openLinksIn = field(patch, "openLinksIn");
      return call(CHANNEL.setSettings, payload);
    },
    /** BROWSER-06: clear cookies, site storage and caches of the browser profile. */
    clearData: () => call(CHANNEL.clearData, {}),
    /** Subscribe to tab / visibility events; the IPC event object is never handed to the page. */
    onEvent: (callback) => {
      if (typeof callback !== "function") return () => {
      };
      const listener = (_event, payload) => {
        callback(payload);
      };
      ipcRenderer2.on(EVENT_CHANNEL, listener);
      return () => {
        ipcRenderer2.removeListener(EVENT_CHANNEL, listener);
      };
    }
  });
}

export { CHANNEL, EVENT_CHANNEL, createBrowserPreloadBridge };
