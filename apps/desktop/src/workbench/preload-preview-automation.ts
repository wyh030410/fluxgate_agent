// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createPreviewAutomationPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    /** Hover + click in the session's active browser tab; Esc cancels. */
    pickElement: (sessionId) => ipcRenderer2.invoke("studio:workbench:preview:pick-element", { sessionId }),
    cancelPick: (sessionId) => ipcRenderer2.invoke("studio:workbench:preview:cancel-pick", { sessionId }),
    /** Before sending: is the reference still on the same document and present? */
    validateElement: (sessionId, ref) => ipcRenderer2.invoke("studio:workbench:preview:validate-element", { sessionId, ref })
  });
}

export { createPreviewAutomationPreloadBridge };
