// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function createPreviewPreloadBridge(ipcRenderer2) {
  return Object.freeze({
    openPreview: (req) => {
      if (!req || typeof req !== "object") {
        return Promise.resolve({ ok: false, error: "INVALID_ARGUMENT" });
      }
      const payload = {
        workspaceRoot: typeof req.workspaceRoot === "string" ? req.workspaceRoot : "",
        targetPath: typeof req.targetPath === "string" ? req.targetPath : "",
        ...typeof req.sessionId === "string" ? { sessionId: req.sessionId } : {},
        ...typeof req.projectId === "string" ? { projectId: req.projectId } : {},
        ...typeof req.allowSubresources === "boolean" ? { allowSubresources: req.allowSubresources } : {},
        ...typeof req.remoteRestricted === "boolean" ? { remoteRestricted: req.remoteRestricted } : {},
        ...typeof req.disableScripts === "boolean" ? { disableScripts: req.disableScripts } : {}
      };
      return ipcRenderer2.invoke("studio:workbench:preview-open", payload);
    },
    readPreview: (req) => {
      if (!req || typeof req !== "object") {
        return Promise.resolve({ ok: false, error: "INVALID_ARGUMENT" });
      }
      const payload = {
        handleId: typeof req.handleId === "string" ? req.handleId : "",
        ...typeof req.offset === "number" ? { offset: req.offset } : {},
        ...typeof req.length === "number" ? { length: req.length } : {}
      };
      return ipcRenderer2.invoke("studio:workbench:preview-read", payload);
    },
    revokePreview: (handleId) => {
      return ipcRenderer2.invoke(
        "studio:workbench:preview-revoke",
        typeof handleId === "string" ? handleId : ""
      );
    }
  });
}

export { createPreviewPreloadBridge };
