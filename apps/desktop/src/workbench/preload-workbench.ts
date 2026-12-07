// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createWorkbenchPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    pickFolder: () => ipcRenderer2.invoke("studio:workbench:pick-folder"),
    getDiagnostics: () => ipcRenderer2.invoke("studio:workbench:diagnostics")
  });
}

export { createWorkbenchPreloadBridge };
