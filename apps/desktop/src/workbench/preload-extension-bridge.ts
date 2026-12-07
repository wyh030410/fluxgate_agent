// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createExtensionBridgePreload(ipcRenderer2) {
  return Object.freeze({
    getExtensionInfo: () => ipcRenderer2.invoke("studio:workbench:extension:info"),
    revealExtensionFolder: () => ipcRenderer2.invoke("studio:workbench:extension:reveal")
  });
}

export { createExtensionBridgePreload };
