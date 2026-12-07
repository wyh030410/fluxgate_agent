// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createComputerUsePreloadBridge(ipcRenderer2) {
  return Object.freeze({
    /** Open the fixed system settings page for a permission (the wizard's "Open System Settings"). */
    openSystemSettings: (target) => ipcRenderer2.invoke("studio:workbench:computer-use:open-settings", target)
  });
}

export { createComputerUsePreloadBridge };
