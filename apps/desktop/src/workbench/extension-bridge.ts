// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isWorkbenchSender } from "./folders";

import * as import_node_crypto3 from "node:crypto";
import * as import_node_fs from "node:fs";
import * as import_node_os from "node:os";
import * as import_node_path3 from "node:path";
var EXTENSION_INFO = "studio:workbench:extension:info";
var EXTENSION_REVEAL = "studio:workbench:extension:reveal";
function resolveExtensionDir(opts) {
  const exists2 = opts.exists ?? import_node_fs.default.existsSync;
  const dir = opts.isPackaged ? import_node_path3.default.join(opts.resourcesPath, "extension") : import_node_path3.default.resolve(opts.appPath, "..", "extension");
  return exists2(import_node_path3.default.join(dir, "manifest.json")) ? dir : null;
}
/** macOS: a browser cannot choose a folder inside an .app, so it gets a copy, made anew with each version of the app. */
function extensionOutsideApp(source, target, appVersion) {
  const stamp = `${target}-version.txt`;
  try {
    if (import_node_fs.default.readFileSync(stamp, "utf8") === appVersion && readExtensionManifest(target)) return target;
  } catch {
  }
  const next = `${target}.new`;
  try {
    import_node_fs.default.rmSync(next, { recursive: true, force: true });
    import_node_fs.default.cpSync(source, next, { recursive: true });
    import_node_fs.default.rmSync(target, { recursive: true, force: true });
    import_node_fs.default.renameSync(next, target);
    import_node_fs.default.writeFileSync(stamp, appVersion);
    return target;
  } catch {
    return source;
  }
}
function extensionIdFromKey(keyBase64) {
  try {
    const der = Buffer.from(keyBase64, "base64");
    if (der.length < 64) return null;
    return [...(0, import_node_crypto3.createHash)("sha256").update(der).digest("hex").slice(0, 32)].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join("");
  } catch {
    return null;
  }
}
function readExtensionManifest(dir) {
  try {
    const m = JSON.parse(import_node_fs.default.readFileSync(import_node_path3.default.join(dir, "manifest.json"), "utf8"));
    if (m.manifest_version !== 3) return null;
    return { extensionId: typeof m.key === "string" ? extensionIdFromKey(m.key) : null, version: typeof m.version === "string" ? m.version : null };
  } catch {
    return null;
  }
}
function detectInstalledBrowsers(env = process.env, exists2 = import_node_fs.default.existsSync, platform = process.platform) {
  if (platform === "darwin") {
    const installed = (name) => ["/Applications", import_node_path3.default.posix.join(env.HOME || import_node_os.default.homedir(), "Applications")].some((dir) => exists2(`${dir}/${name}.app`));
    return { chrome: installed("Google Chrome"), edge: installed("Microsoft Edge") };
  }
  if (platform !== "win32") return { chrome: false, edge: false };
  const pf = env["ProgramFiles"] ?? "C:\\Program Files";
  const pf86 = env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)";
  const local = env.LOCALAPPDATA ?? "";
  const chrome = [import_node_path3.default.join(pf, "Google", "Chrome", "Application", "chrome.exe"), import_node_path3.default.join(pf86, "Google", "Chrome", "Application", "chrome.exe"), ...local ? [import_node_path3.default.join(local, "Google", "Chrome", "Application", "chrome.exe")] : []];
  const edge = [import_node_path3.default.join(pf86, "Microsoft", "Edge", "Application", "msedge.exe"), import_node_path3.default.join(pf, "Microsoft", "Edge", "Application", "msedge.exe")];
  return { chrome: chrome.some((p) => exists2(p)), edge: edge.some((p) => exists2(p)) };
}
function registerExtensionBridge(ctx) {
  let disposed = false;
  const detect = ctx.detectBrowsers ?? (() => detectInstalledBrowsers());
  ctx.ipcMain.handle(EXTENSION_INFO, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length) return { ok: false, error: "INVALID_ARGUMENT" };
    try {
      const folder = ctx.extensionDir();
      const manifest = folder ? readExtensionManifest(folder) : null;
      return { ok: true, folder: manifest ? folder : null, extensionId: manifest?.extensionId ?? null, version: manifest?.version ?? null, browsers: detect() };
    } catch {
      return { ok: false, error: "UNAVAILABLE" };
    }
  });
  ctx.ipcMain.handle(EXTENSION_REVEAL, async (event, ...args) => {
    if (disposed || !isWorkbenchSender(event, ctx)) return { ok: false, error: "FORBIDDEN" };
    if (args.length) return { ok: false, error: "INVALID_ARGUMENT" };
    const folder = ctx.extensionDir();
    if (!folder || !readExtensionManifest(folder)) return { ok: false, error: "UNAVAILABLE" };
    // On a Mac the folder itself is selected, to be dragged into the browser: the copy lies in the hidden Library folder.
    ctx.shell.showItemInFolder((ctx.platform ?? process.platform) === "darwin" ? folder : import_node_path3.default.join(folder, "manifest.json"));
    return { ok: true };
  });
  return () => {
    disposed = true;
    ctx.ipcMain.removeHandler(EXTENSION_INFO);
    ctx.ipcMain.removeHandler(EXTENSION_REVEAL);
  };
}

export { EXTENSION_INFO, EXTENSION_REVEAL, detectInstalledBrowsers, extensionIdFromKey, extensionOutsideApp, readExtensionManifest, registerExtensionBridge, resolveExtensionDir };
