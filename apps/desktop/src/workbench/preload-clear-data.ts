// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createClearDataPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    plan: () => ipcRenderer2.invoke("studio:workbench:clear-data:plan"),
    stopAll: () => ipcRenderer2.invoke("studio:workbench:clear-data:stop-all"),
    run: (confirm) => ipcRenderer2.invoke("studio:workbench:clear-data:run", { confirm: typeof confirm === "string" ? confirm : "" })
  });
}
function createDesktopPrefsPreloadBridge(ipcRenderer2) {
  return () => {
    ipcRenderer2.send("studio:workbench:desktop-prefs-changed");
  };
}

export { createClearDataPreloadBridge, createDesktopPrefsPreloadBridge };
