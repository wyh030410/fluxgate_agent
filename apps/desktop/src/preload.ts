// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createBrowserPreloadBridge } from "./workbench/preload-browser";
import { createClearDataPreloadBridge, createDesktopPrefsPreloadBridge } from "./workbench/preload-clear-data";
import { createComputerUsePreloadBridge } from "./workbench/preload-computer-use";
import { createDeepLinkPreloadBridge } from "./workbench/preload-deeplink";
import { createGlobalShortcutPreloadBridge } from "./workbench/preload-global-shortcut";
import { createExtensionBridgePreload } from "./workbench/preload-extension-bridge";
import { createNotifyPreloadBridge } from "./workbench/preload-notify";
import { createPreviewAutomationPreloadBridge } from "./workbench/preload-preview-automation";
import { createPreviewPreloadBridge } from "./workbench/preload-preview";
import { createWindowsPreloadBridge } from "./workbench/preload-windows";
import { createWorkbenchPreloadBridge } from "./workbench/preload-workbench";

import * as import_electron from "electron";
/* ---- */
function readApiToken() {
  try {
    const loc = globalThis.location;
    if (!loc || loc.protocol !== "http:" || loc.hostname !== "127.0.0.1" || !loc.port) return "";
    if (/^\/(?:static[^/]*|api)(?:\/|$)/i.test(loc.pathname ?? "/")) return "";
    const token = import_electron.ipcRenderer.sendSync("studio:api-token");
    return typeof token === "string" && /^[0-9a-f]{64}$/.test(token) ? token : "";
  } catch {
    return "";
  }
}
var apiToken = readApiToken();
import_electron.contextBridge.exposeInMainWorld("studioDesktop", {
  /** 本次启动随机口令，前端请求带 X-Studio-Token 头（§12.1）；只读字符串 */
  apiToken,
  /** 弹原生目录选择框；返回 { ok, path?, freeBytes?, error?, canceled? } */
  pickDirectory: () => import_electron.ipcRenderer.invoke("studio:pick-directory"),
  /** 弹原生目录选择框选导出文件夹（对话「图库」多选导出）；返回 { ok, path?, error?, canceled? } */
  pickExportDirectory: () => import_electron.ipcRenderer.invoke("studio:pick-export-directory"),
  /** 触发存储迁移；返回 { ok } 或 reject（错误信息见进度事件/异常） */
  startMigration: (opts) => import_electron.ipcRenderer.invoke("studio:start-migration", opts),
  /** 订阅迁移进度；返回取消订阅函数 */
  onMigrateProgress: (cb) => {
    const listener = (_event, progress) => cb(progress);
    import_electron.ipcRenderer.on("studio:migrate-progress", listener);
    return () => import_electron.ipcRenderer.removeListener("studio:migrate-progress", listener);
  },
  /**
   * 重装后可接回的保留数据目录（带标记、不是当前目录）；返回
   * { ok: true, dirs: [{ dir, createdAt, appVersion, hasDatabase, bytes }] } 或 { ok: false, error }（W3-RUNTIME-DATA data-dir.ts）
   */
  listRetainedDataDirs: () => import_electron.ipcRenderer.invoke("studio:data-dir:retained"),
  /** 接回一个保留的数据目录（不复制；停后端 → 切换 → 重启）；返回 { ok: true, dataDir }，失败 reject 或 { ok: false, error } */
  adoptDataDir: (dir) => import_electron.ipcRenderer.invoke("studio:data-dir:adopt", typeof dir === "string" ? dir : ""),
  // ---- 应用内更新 ----
  /** 获取当前更新状态；更新功能未启用时返回 { status:'idle', disabled:true, currentVersion } */
  getUpdateState: () => import_electron.ipcRenderer.invoke("studio:update-state"),
  checkUpdate: () => import_electron.ipcRenderer.invoke("studio:update-check"),
  downloadUpdate: () => import_electron.ipcRenderer.invoke("studio:update-download"),
  applyUpdate: () => import_electron.ipcRenderer.invoke("studio:update-apply"),
  /** Opens the official download page (fixed https URL, chosen by the main process) in the system browser */
  openUpdateDownloadPage: () => import_electron.ipcRenderer.invoke("studio:update-open-download-page"),
  /** 订阅更新下载进度（0-100）；返回取消订阅函数 */
  onUpdateProgress: (cb) => {
    const listener = (_event, percent) => cb(percent);
    import_electron.ipcRenderer.on("studio:update-progress", listener);
    return () => import_electron.ipcRenderer.removeListener("studio:update-progress", listener);
  },
  /** 订阅更新状态推送；返回取消订阅函数 */
  onUpdateState: (cb) => {
    const listener = (_event, next) => cb(next);
    import_electron.ipcRenderer.on("studio:update-state", listener);
    return () => import_electron.ipcRenderer.removeListener("studio:update-state", listener);
  },
  // ---- 关闭前保存（flush）----
  /** 注册关闭前保存回调；主进程在关窗前发 studio:flush-request；返回取消注册函数 */
  onFlushRequest: (cb) => {
    const listener = (_event) => cb();
    import_electron.ipcRenderer.on("studio:flush-request", listener);
    return () => import_electron.ipcRenderer.removeListener("studio:flush-request", listener);
  },
  /** 通知主进程保存完毕，主进程最多等 2 秒后关窗 */
  flushDone: () => import_electron.ipcRenderer.send("studio:flush-done"),
  // ---- 等本轮结束后退出（W6-FOLLOWUPS；通道与 workbench/exit.ts 的 QUIT_* 常量相同） ----
  /** 订阅「本轮结束后将退出」状态 { pending }；返回取消订阅函数 */
  onQuitPending: (cb) => {
    const listener = (_event, state) => cb({ pending: state?.pending === true });
    import_electron.ipcRenderer.on("studio:quit-pending", listener);
    return () => import_electron.ipcRenderer.removeListener("studio:quit-pending", listener);
  },
  /** 当前是否在等本轮结束后退出（页面重新加载后恢复横幅）；返回 { ok, pending? } */
  quitPending: () => import_electron.ipcRenderer.invoke("studio:quit-pending:get"),
  /** 取消等待中的退出；返回 { ok, cancelled? } */
  cancelPendingQuit: () => import_electron.ipcRenderer.invoke("studio:quit-cancel"),
  // ---- 应用信息 ----
  /** 获取应用信息 { version, dataDir, platform } */
  getAppInfo: () => import_electron.ipcRenderer.invoke("studio:app-info"),
  // ---- 桌面壳扩展（§19.1） ----
  /** 当前平台（同步，主进程通过 additionalArguments 注入 --studio-platform=） */
  platform: (() => {
    const a = process.argv.find((x) => x.startsWith("--studio-platform="));
    return a ? a.slice("--studio-platform=".length) : process.platform;
  })(),
  /** 设置标题栏叠加主题与窗口底色（Windows/Linux 更新 overlay，全平台同步底色） */
  setTitleBarTheme: (theme, mode) => import_electron.ipcRenderer.send("studio:titlebar-theme", theme, mode),
  /** 界面语言（主进程记住，原生对话框、托盘、菜单和通知跟随） */
  setUiLocale: (locale) => import_electron.ipcRenderer.send("studio:ui-locale", locale),
  /** 正常结束会话后重新启动应用 */
  restartApp: () => import_electron.ipcRenderer.invoke("studio:restart-app"),
  /** Brings the window of this page to the front (signing in was completed in the browser) */
  showWindow: () => import_electron.ipcRenderer.invoke("studio:show-window"),
  /** 设置窗口界面缩放比例（0.5–2.0，经主进程 webContents.setZoomFactor 应用） */
  setZoomFactor: (factor) => import_electron.ipcRenderer.invoke("studio:set-zoom-factor", factor),
  /** 在系统浏览器中打开外链（主进程白名单：https + 官网域名或子域名） */
  openExternal: (url) => import_electron.ipcRenderer.invoke("studio:open-external", url),
  /** 在文件管理器中显示文件（主进程路径白名单：数据目录内） */
  showItemInFolder: (absPath) => {
    void import_electron.ipcRenderer.invoke("studio:show-item-in-folder", absPath);
  },
  // ---- S1/S2: 工具下载（Git / ffmpeg 按需下载） ----
  /** 获取当前 Git 状态 { source, version, path, ok } */
  getGitStatus: () => import_electron.ipcRenderer.invoke("studio:git-status"),
  /**
   * 下载工具（'git-win-x64' | 'ffmpeg-win-x64'）；
   * 进度通过 onToolDownloadProgress 推送；返回 { ok, primaryExe?, error? }
   */
  downloadTool: (toolId) => import_electron.ipcRenderer.invoke("studio:download-tool", toolId),
  /** 取消进行中的工具下载 */
  cancelDownload: (toolId) => import_electron.ipcRenderer.invoke("studio:cancel-download", toolId),
  /** 清除已保存的 Git 状态并立即重新检测系统 Git；返回新的 GitStatusResult */
  resetGit: () => import_electron.ipcRenderer.invoke("studio:reset-git"),
  /** 订阅工具下载进度；返回取消订阅函数 */
  onToolDownloadProgress: (cb) => {
    const listener = (_event, p) => cb(p);
    import_electron.ipcRenderer.on("studio:tool-download-progress", listener);
    return () => import_electron.ipcRenderer.removeListener("studio:tool-download-progress", listener);
  },
  // ---- AI 工作台（W1-DESKTOP；第 2 波 W2-INTEG） ----
  /**
   * pickFolder()：原生选目录，返回签名的 folderHandle（给 project.create）；getDiagnostics()：本机 node / npm / git 诊断；
   * openPreview / readPreview / revokePreview：输出文件预览句柄（W2-PREVIEW，fluxgate-preview://）；
   * setVisibleSession / onOpenSession / onNotifyStatus：系统通知（W2-PANELS-UI）；
   * preview.pickElement / cancelPick / validateElement：在浏览器标签里选元素带进输入框（W3-PREVIEW-SERVERS BROWSER-16）；
   * openSessionWindow / contentRead / projectUnread / projectMode / openIn / revealLogs：会话窗口、内容已读、项目未读与通知模式、
   * 打开方式、显示日志（W4-INTEG；只转发，不收路径 / 账号）
   */
  workbench: Object.freeze({
    ...createWorkbenchPreloadBridge(import_electron.ipcRenderer),
    ...createDeepLinkPreloadBridge(import_electron.ipcRenderer),
    extension: createExtensionBridgePreload(import_electron.ipcRenderer),
    ...createPreviewPreloadBridge(import_electron.ipcRenderer),
    ...createNotifyPreloadBridge(import_electron.ipcRenderer),
    ...createWindowsPreloadBridge(import_electron.ipcRenderer),
    preview: createPreviewAutomationPreloadBridge(import_electron.ipcRenderer),
    computerUse: createComputerUsePreloadBridge(import_electron.ipcRenderer),
    /** Privacy 「清除本机数据」 (POLISH-3-DESK): plan / stopAll / run({ confirm }) — app window only. */
    clearData: createClearDataPreloadBridge(import_electron.ipcRenderer),
    /** Settings saved desktop.launchOnStartup / minimizeToTray: main applies them now. */
    desktopPrefsChanged: createDesktopPrefsPreloadBridge(import_electron.ipcRenderer),
    globalShortcut: createGlobalShortcutPreloadBridge(import_electron.ipcRenderer),
    /** kind: authority | certificate | key. { ok, path? } */
    pickCertificate: (kind) => import_electron.ipcRenderer.invoke("studio:pick-certificate", kind)
  }),
  /** 内置浏览器面板（W2-BROWSER）：标签、导航、原生视图位置、事件订阅 */
  workbenchBrowser: createBrowserPreloadBridge(import_electron.ipcRenderer)
});

export { apiToken, readApiToken };
