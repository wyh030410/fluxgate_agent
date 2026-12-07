// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_crypto from "node:crypto";
import * as import_promises from "node:fs/promises";
import * as import_node_path from "node:path";
var PICK_WORKBENCH_FOLDER = "studio:workbench:pick-folder";
var FOLDER_HANDLE_TTL_MS = 10 * 60 * 1e3;
function isWorkbenchSender(event, ctx) {
  try {
    const win = ctx.getWindow();
    if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return false;
    if (event.sender !== win.webContents || !event.senderFrame || event.senderFrame !== win.webContents.mainFrame) return false;
    const expected = new URL(ctx.getAppOrigin());
    if (expected.protocol !== "http:" || expected.hostname !== "127.0.0.1" || !expected.port || expected.username || expected.password) return false;
    const actual = new URL(event.senderFrame.url);
    return actual.origin === expected.origin && !actual.username && !actual.password;
  } catch {
    return false;
  }
}
function isLocalAbsolutePath(value) {
  return import_node_path.default.isAbsolute(value) && (process.platform !== "win32" || /^[a-z]:[\\/]/i.test(value)) && !/[\x00-\x1f]/.test(value) && !/^(?:\\\\|\/\/)/.test(value);
}
function createFolderHandleIssuer(options = {}) {
  const { privateKey, publicKey } = (0, import_node_crypto.generateKeyPairSync)("ed25519");
  const now = options.now ?? Date.now;
  return {
    publicKey: publicKey.export({ type: "spki", format: "pem" }).toString(),
    async issue(selectedPath, accountId) {
      if (!isLocalAbsolutePath(selectedPath) || !accountId || accountId.length > 256) throw new Error("Invalid folder selection");
      const rootPath = await (0, import_promises.realpath)(selectedPath);
      if (!isLocalAbsolutePath(rootPath)) throw new Error("Local folders only");
      const info = await (0, import_promises.stat)(rootPath, { bigint: true });
      if (!info.isDirectory()) throw new Error("Not a directory");
      const issuedAt = now();
      const expiresAt = issuedAt + FOLDER_HANDLE_TTL_MS;
      const payload = Buffer.from(JSON.stringify({
        v: 1,
        purpose: "workbench.project.create",
        accountId,
        rootPath,
        dev: String(info.dev),
        ino: String(info.ino),
        issuedAt,
        expiresAt,
        nonce: (0, import_node_crypto.randomBytes)(32).toString("base64url")
      })).toString("base64url");
      return { ok: true, folderHandle: `${payload}.${(0, import_node_crypto.sign)(null, Buffer.from(payload), privateKey).toString("base64url")}`, displayPath: rootPath, expiresAt };
    }
  };
}
function registerFolders(ctx) {
  let picking = false;
  let disposed = false;
  ctx.ipcMain.handle(PICK_WORKBENCH_FOLDER, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length) return { ok: false, error: "INVALID_ARGUMENT" };
    if (picking) return { ok: false, error: "BUSY" };
    picking = true;
    try {
      const accountId = await ctx.getAccountId();
      if (disposed || !isWorkbenchSender(event, ctx) || typeof accountId !== "string" || !accountId || accountId.length > 256) return { ok: false, error: "FORBIDDEN" };
      const win = ctx.getWindow();
      if (!win) return { ok: false, error: "FORBIDDEN" };
      const result = await ctx.dialog.showOpenDialog(win, {
        title: ctx.getLocale?.() === "zh" ? "\u9009\u62E9\u9879\u76EE\u6587\u4EF6\u5939" : "Choose project folder",
        properties: ["openDirectory"]
      });
      const accountAfterDialog = await ctx.getAccountId();
      if (disposed || !isWorkbenchSender(event, ctx) || accountId !== accountAfterDialog) return { ok: false, error: "FORBIDDEN" };
      if (result.canceled || result.filePaths.length === 0) return { ok: false, canceled: true };
      if (result.filePaths.length !== 1) return { ok: false, error: "FOLDER_UNAVAILABLE" };
      const selection = await ctx.issuer.issue(result.filePaths[0], accountId);
      const accountAfterIssue = await ctx.getAccountId();
      if (disposed || !isWorkbenchSender(event, ctx) || accountId !== accountAfterIssue) return { ok: false, error: "FORBIDDEN" };
      return selection;
    } catch {
      return { ok: false, error: "FOLDER_UNAVAILABLE" };
    } finally {
      picking = false;
    }
  });
  return () => {
    disposed = true;
    ctx.ipcMain.removeHandler(PICK_WORKBENCH_FOLDER);
  };
}

export { FOLDER_HANDLE_TTL_MS, PICK_WORKBENCH_FOLDER, createFolderHandleIssuer, isLocalAbsolutePath, isWorkbenchSender, registerFolders };
