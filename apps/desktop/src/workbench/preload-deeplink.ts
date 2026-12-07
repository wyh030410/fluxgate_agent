// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var DEEPLINK_CONSUME_CHANNEL = "studio:workbench:deeplink:consume";
var DEEPLINK_PEEK_CHANNEL = "studio:workbench:deeplink:peek";
var DEEPLINK_PUSH_CHANNEL = "studio:workbench:deeplink:received";
function createDeepLinkPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    peekDeepLink: () => ipcRenderer2.invoke(DEEPLINK_PEEK_CHANNEL),
    consumeDeepLink: () => ipcRenderer2.invoke(DEEPLINK_CONSUME_CHANNEL),
    onDeepLink: (cb) => {
      if (!ipcRenderer2.on || !ipcRenderer2.removeListener) return () => {
      };
      const listener = (_event, payload) => cb(payload);
      ipcRenderer2.on(DEEPLINK_PUSH_CHANNEL, listener);
      return () => ipcRenderer2.removeListener?.(DEEPLINK_PUSH_CHANNEL, listener);
    }
  });
}

export { DEEPLINK_CONSUME_CHANNEL, DEEPLINK_PEEK_CHANNEL, DEEPLINK_PUSH_CHANNEL, createDeepLinkPreloadBridge };
