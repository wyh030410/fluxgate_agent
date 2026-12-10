// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { buildMenuTemplate, resolveShortcut } from "./app-menu";
import { FLUXGATE_SITE_HOST, FLUXGATE_SITE_ORIGIN } from "./fluxgate-site";
import { createLoginWindowController } from "./login-window";
import { resolveRuntimeResources } from "./runtime-resources";
import { createStartupLog, redactStartupLog, waitForBackend } from "./startup";
import { markQuitting, registerUpdater } from "./updater";
import { isOnScreen, readWindowState, writeWindowState } from "./window-state";
import { resolveWindowThemeColors } from "./window-theme";
import { installAppCsp } from "./workbench/app-csp";
import { APP_PORT_FILE, chooseAppPort, probeLocalPort } from "./workbench/app-port";
import { API_TOKEN_CHANNEL, apiTokenForSender, guardAppWindowNavigation, guardAppWindowPopups } from "./workbench/app-window-guard";
import { disableSpellcheckDownloads, registerBrowser } from "./workbench/browser";
import { BACKEND_CLEAR_CONFIRM, defaultKnownFolders, finishPendingClear, newClearRequest, readClearResult, registerClearData, runPendingClear, writeClearRequest } from "./workbench/clear-data";
import { createBackendClient, registerComputerUse } from "./workbench/computer-use";
import { ensureDataMarker, registerDataDir, repairMovedWorktrees, writeUninstallPointer } from "./workbench/data-dir";
import { createDeepLinkGate, createDeepLinkInbox, deepLinkRegistrarFor } from "./workbench/deeplink-host";
import { registerDeepLinks } from "./workbench/deeplink";
import { handoffCodeFromArgv } from "./workbench/handoff-arg";
import { applyLaunchOnStartup, closeAction, createTrayController, parseDesktopPrefs } from "./workbench/desktop-prefs";
import { registerDiagnostics, registerRevealLogs } from "./workbench/diagnostics";
import { QUIT_CANCEL_CHANNEL, QUIT_PENDING_CHANNEL, QUIT_PENDING_GET_CHANNEL, createExitCoordinator, decideQuit, exitGuidance, openTaskManager } from "./workbench/exit";
import { registerExtensionBridge, resolveExtensionDir } from "./workbench/extension-bridge";
import { createFolderHandleIssuer, isWorkbenchSender, registerFolders } from "./workbench/folders";
import { FRONTEND_INTEGRITY_CACHE_FILE, checkFrontendIntegrity } from "./workbench/frontend-integrity";
import { startHostEventStream } from "./workbench/host-events";
import { createKeepAwakeFetcher, registerKeepAwake } from "./workbench/keep-awake";
import { refuseDebugLaunch } from "./workbench/launch-guard";
import { createLaunchRecovery, createLaunchWatchdog, launchDeadlineMs, watchRenderer } from "./workbench/launch-recovery";
import { NOTIFY_EVENT_KINDS, createNotifyHost, parseNotificationPrefs } from "./workbench/notify-host";
import { registerOpenIn } from "./workbench/open-in";
import { createPreviewAutomationHost, previewPaneFromBrowser, registerPreviewElementPicker } from "./workbench/preview-automation";
import { createPreviewHandleStore, registerPreviewProtocol, registerPreviewSchemeAsPrivileged } from "./workbench/preview-protocol";
import { RUNTIME_CHECK_CACHE_FILE, checkWorkbenchRuntime, runtimeEnvForBackend } from "./workbench/runtime-manifest";
import { TOOL_FFMPEG_WIN_X64, TOOL_GIT_WIN_X64 } from "./workbench/tool-constants";
import { allowToolSourceOverrideForTests, downloadTool } from "./workbench/tool-downloader";
import { currentGitStatus, detectSystemGit, envFromToolsState, gitVersionOk, loadToolsState, saveToolsState } from "./workbench/tool-state";
import { createUnloadGuard } from "./workbench/unload-guard";
import { FRONTEND_CACHE_STAMP_FILE, clearStaleFrontendCache, installFrontendRevalidation } from "./workbench/frontend-cache";
import { registerVoicePermissions } from "./workbench/voice-permissions";
import { PROJECT_UNREAD_CHANGED, createContentCursorStore, createNotificationStore, registerDesktopPreview, registerWindowBridges, registerWindows } from "./workbench/windows";
import { syncWorkspaceTemplate } from "./workspace-template";

/* ---- */
import * as import_electron2 from "electron";
/* ---- */
import * as crypto11 from "crypto";
import * as http5 from "http";
import * as net2 from "net";
import * as fs18 from "fs";
import * as fsp9 from "fs/promises";
import * as path24 from "path";
import { resolveWindowsKnownFolder } from "../../backend/src/workbench/known-folders";
/* ---- */
var studioApiToken = crypto11.randomBytes(32).toString("hex");
var workbenchFolderIssuer = createFolderHandleIssuer();
var studioSecretKey = "";
var handoffCode = handoffCodeFromArgv(process.argv);
var DESKTOP_ROOT = path24.resolve(__dirname, "..");
// Monorepo layout (dev): <repo>/apps/desktop/dist/main.js, <repo>/apps/backend/build/backend.mjs,
// <repo>/apps/frontend/prebuilt, <repo>/apps/remote-host, <repo>/resources/*.
// Packaged builds resolve everything from process.resourcesPath instead.
var REPO_ROOT = path24.resolve(DESKTOP_ROOT, "..", "..");
var BACKEND_BUNDLE = path24.join(REPO_ROOT, "apps", "backend", "build", "backend.mjs");
var backendBundle = BACKEND_BUNDLE;
var runtimeResourcesDir = "";
var machinePolicyFile = "";
var STORAGE_CONFIG_FILE = "storage-config.json";
var mainWindow2 = null;
var backend = null;
var quitting = false;
var backendRestarting = false;
var backendPort = 0;
var currentDataDir = "";
var backendReady = false;
var fatalReported = false;
var backendStartupTail = "";
var workbenchRuntime = null;
var workbenchRuntimeEnv = {};
var WORKBENCH_RUNTIME_ENV_KEYS = [
  "FLUXGATE_WORKBENCH_RUNTIME_STATE",
  "FLUXGATE_WORKBENCH_RUNTIME_PROBLEM",
  "FLUXGATE_WORKBENCH_ENGINE_VERSION",
  "FLUXGATE_WORKBENCH_GIT_BASH_PATH",
  "FLUXGATE_WORKBENCH_GIT_EXE",
  "FLUXGATE_WORKBENCH_SHELL"
];
var toolsState = { schema: 1 };
var activeDownloads = /* @__PURE__ */ new Map();
function uiLocale() {
  try {
    return import_electron2.app.getLocale().toLowerCase().startsWith("zh") ? "zh" : "en";
  } catch {
    return "zh";
  }
}
var flushPromise = null;
var quitSequence = null;
var quitWait = null;
var quitPending = false;
function setQuitPending(pending) {
  quitPending = pending;
  try {
    const win = mainWindow2;
    if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) win.webContents.send(QUIT_PENDING_CHANNEL, { pending });
  } catch {
  }
}
function startFlush() {
  if (flushPromise) return flushPromise;
  flushPromise = new Promise((resolve4) => {
    const win = mainWindow2;
    if (!win || win.isDestroyed()) {
      resolve4();
      return;
    }
    let finished = false;
    const finish = (why) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      import_electron2.ipcMain.removeListener("studio:flush-done", onDone);
      startupLog.write(`flush: ${why}`);
      resolve4();
    };
    const timer = setTimeout(() => finish("timeout (2s)"), 2e3);
    const onDone = () => finish("flush-done received");
    import_electron2.ipcMain.once("studio:flush-done", onDone);
    win.webContents.send("studio:flush-request");
  }).finally(() => {
    flushPromise = null;
  });
  return flushPromise;
}
var userDataDir = process.env.FLUXGATE_STUDIO_USER_DATA || path24.join(
  import_electron2.app.getPath("appData"),
  import_electron2.app.isPackaged ? "FluxgateAgent" : "FluxgateAgent-Dev"
);
try {
  fs18.mkdirSync(userDataDir, { recursive: true });
  import_electron2.app.setPath("userData", userDataDir);
} catch (error) {
  import_electron2.dialog.showErrorBox("Fluxgate Agent \u542F\u52A8\u5931\u8D25", `\u65E0\u6CD5\u51C6\u5907\u7528\u6237\u76EE\u5F55\uFF1A${userDataDir}
${error.message}`);
  import_electron2.app.exit(1);
}
var startupLog = createStartupLog(path24.join(import_electron2.app.getPath("userData"), "logs"));
startupLog.write(`launch version=${import_electron2.app.getVersion()} platform=${process.platform} arch=${process.arch} electron=${process.versions.electron} pid=${process.pid}`);
var debugLaunchRefused = refuseDebugLaunch({
  packaged: import_electron2.app.isPackaged,
  argv: process.argv,
  hasSwitch: (name) => import_electron2.app.commandLine.hasSwitch(name),
  platform: process.platform,
  log: (m) => startupLog.write(m),
  exit: (code) => {
    import_electron2.app.exit(code);
    process.exit(code);
  }
});
if (handoffCode) {
  startupLog.write(`fluxgate-handoff received: code length=${handoffCode.length}`);
}
function failStartup(error) {
  if (fatalReported || quitting) return;
  fatalReported = true;
  const message = redactStartupLog(error instanceof Error ? error.message : error);
  startupLog.write(`fatal: ${error instanceof Error ? error.stack : error}`);
  showMainWindow();
  import_electron2.dialog.showErrorBox("Fluxgate Agent \u542F\u52A8\u5931\u8D25", `${message}

\u542F\u52A8\u65E5\u5FD7\uFF1A${startupLog.file}
\u8BF7\u5C06\u6B64\u65E5\u5FD7\u53D1\u7ED9\u6280\u672F\u652F\u6301\uFF0C\u65E0\u9700\u5220\u9664\u9879\u76EE\u6570\u636E\u3002`);
  import_electron2.app.quit();
}
process.on("uncaughtException", failStartup);
process.on("unhandledRejection", failStartup);
import_electron2.app.on("child-process-gone", (_event, details) => {
  startupLog.write(`child-process-gone: ${JSON.stringify(details)}`);
});
function showMainWindow() {
  if (!mainWindow2 || mainWindow2.isDestroyed()) return;
  if (mainWindow2.isMinimized()) mainWindow2.restore();
  mainWindow2.show();
  mainWindow2.focus();
}
function revealForQuestion() {
  try {
    if (mainWindow2 && !mainWindow2.isDestroyed() && !mainWindow2.isVisible()) showMainWindow();
  } catch {
  }
}
var sessionEnding = false;
var lastPrefsSync = 0;
var desktopPrefs = null;
async function readDesktopPrefs(timeoutMs = 1500) {
  try {
    const settings = await workbenchBackendGet("/api/v1/workbench/settings", timeoutMs);
    return parseDesktopPrefs(settings);
  } catch {
    return null;
  }
}
async function syncDesktopPrefs() {
  lastPrefsSync = Date.now();
  const prefs = await readDesktopPrefs();
  if (!prefs) return;
  desktopPrefs = prefs;
  applyLaunchOnStartup(import_electron2.app, prefs.launchOnStartup, { platform: process.platform, log: (m) => startupLog.write(m) });
  try {
    if (!prefs.minimizeToTray && mainWindow2 && !mainWindow2.isDestroyed() && mainWindow2.isVisible()) trayController.destroy();
  } catch {
  }
}
function trayIconPath() {
  return path24.join(__dirname, process.platform === "win32" ? "tray-icon.ico" : "tray-icon.png");
}
var trayController = createTrayController({
  createTray: () => new import_electron2.Tray(trayIconPath()),
  buildMenu: (template) => import_electron2.Menu.buildFromTemplate(template),
  locale: uiLocale,
  show: showMainWindow,
  quit: () => requestQuit("tray"),
  log: (m) => startupLog.write(m)
});
function closeMainWindow() {
  const win = mainWindow2;
  if (win && !win.isDestroyed() && closeAction({ prefs: desktopPrefs, sessionEnding }) === "tray" && trayController.ensure()) {
    startupLog.write("window close: hidden to the tray");
    win.hide();
    return;
  }
  requestQuit("window close");
}
import_electron2.ipcMain.on("studio:workbench:desktop-prefs-changed", (event) => {
  try {
    if (!workbenchWindows.isManagedSender(event)) return;
  } catch {
    return;
  }
  void syncDesktopPrefs();
});
var exitCoordinator = createExitCoordinator({ getBackend: () => backend, log: (m) => startupLog.write(m) });
var launchTranslated = import_electron2.app.runningUnderARM64Translation === true;
var launchDeadline = launchDeadlineMs({ platform: process.platform, translated: launchTranslated });
var launchWatchdog = createLaunchWatchdog({
  deadlineMs: launchDeadline,
  onProblem: (problem, detail) => showRecovery(problem, detail),
  // unref: the deadline never keeps a process alive by itself (the app's lifetime is Electron's)
  setTimer: (fn, ms) => {
    const t = setTimeout(fn, ms);
    t.unref?.();
    return t;
  }
});
if (launchTranslated) startupLog.write(`launch: running under ARM64 translation (Rosetta); startup deadline ${Math.round(launchDeadline / 1e3)} s`);
var launchRecovery = createLaunchRecovery({
  getWebContents: () => mainWindow2 && !mainWindow2.isDestroyed() ? mainWindow2.webContents : null,
  showWindow: showMainWindow,
  startupLogFile: startupLog.file,
  locale: uiLocale,
  deadlineMs: launchDeadline,
  retry: (problem) => retryLaunch(problem),
  // S-56: select the log file in Explorer (never openPath on a folder)
  showItemInFolder: (file) => import_electron2.shell.showItemInFolder(file),
  quit: () => import_electron2.app.quit(),
  log: (m) => startupLog.write(m)
});
var unloadGuard = createUnloadGuard({
  ask: (question) => {
    if (!mainWindow2 || mainWindow2.isDestroyed()) return import_electron2.dialog.showMessageBoxSync(question);
    revealForQuestion();
    return import_electron2.dialog.showMessageBoxSync(mainWindow2, question);
  },
  locale: uiLocale,
  log: (m) => startupLog.write(m),
  setTimer: (fn, ms) => {
    const t = setTimeout(fn, ms);
    t.unref?.();
    return t;
  }
});
function showRecovery(problem, detail) {
  if (quitting) return;
  void launchRecovery.show(problem, detail).catch((err) => startupLog.write(`launch recovery: ${err?.message ?? err}`));
}
process.stdout.on("error", () => {
});
process.stderr.on("error", () => {
});
if (debugLaunchRefused) {
} else if (!import_electron2.app.requestSingleInstanceLock()) {
  startupLog.write("second launch: handing off to existing instance");
  import_electron2.app.quit();
} else {
  import_electron2.app.on("second-instance", (_event, argv) => {
    startupLog.write("second-instance: showing existing window");
    showMainWindow();
    receiveDeepLinkArgv(argv);
    const code = handoffCodeFromArgv(argv);
    if (code && backendPort && backendReady) {
      const url = `http://127.0.0.1:${backendPort}/api/v1/integration/handoff`;
      const body = JSON.stringify({ code });
      try {
        const req = http5.request(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(body),
            "X-Studio-Token": studioApiToken
          }
        }, (res) => {
          startupLog.write(`second-instance handoff POST: ${res.statusCode}`);
          res.resume();
        });
        req.on("error", (e) => startupLog.write(`second-instance handoff error: ${e.message}`));
        req.write(body);
        req.end();
      } catch (e) {
        startupLog.write(`second-instance handoff: ${e.message}`);
      }
    }
  });
  import_electron2.app.on("activate", showMainWindow);
  import_electron2.app.whenReady().then(() => {
    watchUserReturn();
    return bootstrap();
  }).catch(failStartup);
}
function watchUserReturn() {
  const wake = () => {
    try {
      backend?.postMessage({ channel: "workbench.remote", action: "user-active" });
    } catch {
    }
  };
  try {
    import_electron2.powerMonitor.on("resume", wake);
    import_electron2.powerMonitor.on("unlock-screen", wake);
  } catch (err) {
    startupLog.write(`power events unavailable: ${err?.message ?? err}`);
  }
}
function getFreePort() {
  return new Promise((resolve4, reject) => {
    const srv = net2.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      srv.close(() => resolve4(addr.port));
    });
    srv.on("error", reject);
  });
}
async function waitHealthy(port, timeoutMs = 6e4) {
  await waitForBackend(port, timeoutMs, () => quitting || fatalReported);
  backendReady = true;
  void refreshHostOwnedPorts();
}
var hostOwnedPorts = [];
function parseHostOwnedPorts(value) {
  if (!Array.isArray(value)) return null;
  const ports = value.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535);
  return ports.length === value.length ? [...new Set(ports)] : null;
}
async function refreshHostOwnedPorts() {
  try {
    const info = await workbenchBackendGet("/api/v1/workbench/info");
    const ports = parseHostOwnedPorts(info?.hostOwnedPorts);
    if (ports) hostOwnedPorts = ports;
    else startupLog.write("host-owned ports: backend gave no valid list; the backend port alone is host-owned");
  } catch (err) {
    startupLog.write(`host-owned ports: ${err.message}`);
  }
}
function storageConfigPath() {
  return path24.join(import_electron2.app.getPath("userData"), STORAGE_CONFIG_FILE);
}
function loadStorageConfig() {
  const fallback = path24.join(import_electron2.app.getPath("userData"), "data");
  const file = storageConfigPath();
  if (!fs18.existsSync(file)) return fallback;
  try {
    const parsed = JSON.parse(fs18.readFileSync(file, "utf8"));
    const dir = parsed?.dataDir;
    if (typeof dir !== "string" || !path24.isAbsolute(dir)) throw new Error("dataDir \u975E\u7EDD\u5BF9\u8DEF\u5F84");
    fs18.mkdirSync(dir, { recursive: true });
    return dir;
  } catch (err) {
    console.warn(`[main] ${STORAGE_CONFIG_FILE} \u8BFB\u53D6\u5931\u8D25\uFF0C\u56DE\u9000\u9ED8\u8BA4\u6570\u636E\u76EE\u5F55: ${err.message}`);
    return fallback;
  }
}
function writeStorageConfig(dataDir) {
  const file = storageConfigPath();
  const tmp = `${file}.tmp`;
  fs18.writeFileSync(tmp, JSON.stringify({ version: 1, dataDir }, null, 2));
  fs18.renameSync(tmp, file);
}
function normCase(p) {
  return process.platform === "win32" ? p.toLowerCase() : p;
}
function syncWorkspaceTemplate2(templateDir, destDir) {
  const r = syncWorkspaceTemplate(templateDir, destDir, import_electron2.app.getVersion());
  if (!r.skipped) {
    startupLog.write(`workspace template: copied=${r.copied.length} updated=${r.updated.length} kept_user_edits=${r.keptUserEdits.length}`);
  }
}
function resolveResourceDir() {
  return import_electron2.app.isPackaged ? process.resourcesPath : REPO_ROOT;
}
function stopBackend(reason = "restart") {
  backendRestarting = true;
  return exitCoordinator.run(reason);
}
function startBackend() {
  backendReady = false;
  hostOwnedPorts = [];
  backendStartupTail = "";
  const resources = runtimeResourcesDir || resolveResourceDir();
  const env = {
    ...process.env,
    PORT: String(backendPort),
    FLUXGATE_STUDIO_DESKTOP: "1",
    // 数据目录单一来源：重启/迁移后只需改 currentDataDir
    FLUXGATE_STUDIO_DATA_DIR: currentDataDir,
    SQLITE_PATH: path24.join(currentDataDir, "studio.sqlite3"),
    WORKSPACE_PATH: currentWorkspaceDir,
    FRONTEND_DIST: currentFrontendDist,
    // 本次启动随机口令（§12.1）；后端校验 X-Studio-Token 请求头
    FLUXGATE_STUDIO_API_TOKEN: studioApiToken,
    // 应用加密密钥（§19.1）；用于后端加密 Fluxgate Agent 会话 token
    FLUXGATE_STUDIO_SECRET_KEY: studioSecretKey,
    // 应用版本（供后端日志/兼容检查）
    FLUXGATE_STUDIO_VERSION: import_electron2.app.getVersion(),
    // 本次启动的交接码（首次启动时可能非空）
    ...handoffCode ? { FLUXGATE_STUDIO_HANDOFF_CODE: handoffCode } : {},
    // 工作台选目录授权的公钥（总是覆盖继承来的值；只有主进程能签发句柄）
    FLUXGATE_WORKBENCH_FOLDER_PUBLIC_KEY: workbenchFolderIssuer.publicKey,
    // Empty (not inherited) when unresolved: the backend then runs its own Shell32 lookup and fails closed.
    FLUXGATE_WORKBENCH_MACHINE_POLICY_PATH: machinePolicyFile,
    FLUXGATE_WORKBENCH_CU_HELPER_PATH: import_electron2.app.isPackaged ? path24.join(resources, "workbench-w5", "fluxgate-cu-helper.ps1") : path24.join(REPO_ROOT, "resources", "workbench-w5", "fluxgate-cu-helper.ps1"),
    FLUXGATE_WORKBENCH_VOICE_HELPER_PATH: import_electron2.app.isPackaged ? path24.join(resources, "workbench-w5", "recognize-windows.ps1") : path24.join(REPO_ROOT, "resources", "workbench-w5", "recognize-windows.ps1"),
    // W6-SSH-REMOTE: the remote helper bundle (built next to backend.mjs; packaged: extraResources fluxgate-remote-host).
    FLUXGATE_WORKBENCH_REMOTE_HELPER: import_electron2.app.isPackaged ? path24.join(resources, "fluxgate-remote-host", "host.mjs") : path24.join(REPO_ROOT, "apps", "remote-host", "host.mjs"),
    FLUXGATE_WORKBENCH_SSH_ASKPASS_PATH: import_electron2.app.isPackaged && process.platform === "win32" ? path24.join(resources, "workbench-w5", "fluxgate-ssh-askpass.exe") : ""
  };
  if (import_electron2.app.isPackaged || true) {
    delete env.FLUXGATE_STUDIO_DEV_UNLOCK;
    delete env.FLUXGATE_STUDIO_GATEWAY;
    for (const key of ["FLUXGATE_WORKBENCH_RUNNER", "FLUXGATE_WORKBENCH_ALLOW_RAW_PATHS", "FLUXGATE_WORKBENCH_DEV_GATEWAY", "FLUXGATE_WORKBENCH_DEV_TOKEN", "FLUXGATE_WORKBENCH_DEV_ISSUE", "FLUXGATE_WORKBENCH_SPIKE", "FLUXGATE_WORKBENCH_CLAUDE_BIN"]) delete env[key];
    env.FLUXGATE_STUDIO_PACKAGED = "1";
  }
  if (import_electron2.app.isPackaged) {
    for (const key of WORKBENCH_RUNTIME_ENV_KEYS) delete env[key];
  }
  Object.assign(env, workbenchRuntimeEnv);
  delete env.FLUXGATE_WORKBENCH_CLEAR_DATA;
  if (pendingClear) env.FLUXGATE_WORKBENCH_CLEAR_DATA = pendingClear.request.id;
  backend = import_electron2.utilityProcess.fork(backendBundle, [], {
    env,
    serviceName: "studio-backend",
    stdio: "pipe",
    cwd: currentDataDir
  });
  const child = backend;
  let detachPreview = () => {
  };
  try {
    detachPreview = previewHost.attach(child);
  } catch (err) {
    startupLog.write(`workbench preview tools: attach failed: ${err.message}`);
  }
  startupLog.write(`backend forked from ${backendBundle}`);
  child.on("spawn", () => startupLog.write(`backend spawned pid=${child.pid}`));
  child.stdout?.on("data", (chunk) => {
    process.stdout.write(`[backend] ${chunk}`);
    if (!backendReady) startupLog.write(`[backend] ${chunk}`);
  });
  child.stderr?.on("data", (chunk) => {
    process.stderr.write(`[backend] ${chunk}`);
    if (!backendReady) {
      const safe = redactStartupLog(String(chunk));
      backendStartupTail = (backendStartupTail + safe).slice(-3e3);
      startupLog.write(`[backend stderr] ${safe}`);
    }
  });
  child.on("exit", (code) => {
    try {
      detachPreview();
    } catch {
    }
    const current2 = backend === child;
    if (current2) backend = null;
    startupLog.write(`backend exited code=${code} restarting=${backendRestarting}`);
    if (!current2 || quitting || backendRestarting) return;
    if (!backendReady) {
      launchWatchdog.fail("backend_exited", backendStartupTail || `code ${code}`);
      return;
    }
    backendReady = false;
    showRecovery("backend_exited", `code ${code}`);
  });
}
function setupMenu() {
  const tmpl = buildMenuTemplate(process.platform, "Fluxgate Agent");
  if (tmpl === null) {
    import_electron2.Menu.setApplicationMenu(null);
  } else {
    import_electron2.Menu.setApplicationMenu(import_electron2.Menu.buildFromTemplate(tmpl));
  }
}
var WINDOW_STATE_FILE = "window-state.json";
function windowStatePath() {
  return path24.join(import_electron2.app.getPath("userData"), WINDOW_STATE_FILE);
}
function flushWindowState() {
  const win = mainWindow2;
  if (!win || win.isDestroyed() || win.isMinimized()) return;
  const isMax = win.isMaximized();
  const bounds = win.getNormalBounds();
  writeWindowState(windowStatePath(), {
    maximized: isMax,
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height
  });
}
var _winStateTimer = null;
function scheduleWindowStatePersist() {
  if (_winStateTimer !== null) clearTimeout(_winStateTimer);
  _winStateTimer = setTimeout(() => {
    _winStateTimer = null;
    flushWindowState();
  }, 400);
}
function workbenchPreloadArguments() {
  return [`--studio-platform=${process.platform}`];
}
function attachWindowShortcuts(win) {
  win.webContents.on("before-input-event", (event, input) => {
    const action = resolveShortcut(input, import_electron2.app.isPackaged, process.platform);
    if (!action || win.isDestroyed()) return;
    event.preventDefault();
    if (action === "fullscreen") win.setFullScreen(!win.isFullScreen());
    else if (action === "devtools") win.webContents.toggleDevTools();
  });
}
function createWindow() {
  const savedState = readWindowState(windowStatePath());
  const displays = import_electron2.screen.getAllDisplays();
  const onScreen = isOnScreen(savedState, displays);
  const initialColors = resolveWindowThemeColors(import_electron2.nativeTheme?.shouldUseDarkColors ? "dark" : "light", "code");
  const winOpts = {
    width: onScreen ? savedState.width : 1440,
    height: onScreen ? savedState.height : 900,
    title: "Fluxgate Agent",
    // 先隐藏，maximize 后再显示，避免闪小窗（§18.8）
    show: false,
    backgroundColor: initialColors.backgroundColor,
    // 自定义标题栏（§19.1）：
    // macOS: hiddenInset（保留交通灯按钮，向右留 inset 空间）
    // Windows/Linux: hidden + titleBarOverlay（系统绘制控制按钮，高度 48px）
    ...process.platform === "darwin" ? { titleBarStyle: "hiddenInset" } : {
      titleBarStyle: "hidden",
      titleBarOverlay: { color: initialColors.titleBarColor, symbolColor: initialColors.symbolColor, height: initialColors.height }
    },
    webPreferences: {
      preload: path24.join(__dirname, "preload.js"),
      // Security review S-39: the per-launch API token is NOT on the renderer's command line any more;
      // the preload asks once over IPC (studio:api-token, answered only to an app window's main frame on
      // an application route). Session windows (windows.ts) get the same preload arguments and hardening.
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webviewTag: false,
      additionalArguments: workbenchPreloadArguments()
    }
  };
  if (onScreen && !savedState.maximized) {
    winOpts.x = savedState.x;
    winOpts.y = savedState.y;
  }
  mainWindow2 = new import_electron2.BrowserWindow(winOpts);
  if (savedState.maximized || !onScreen) {
    mainWindow2.maximize();
  }
  mainWindow2.show();
  mainWindow2.on("resize", scheduleWindowStatePersist);
  mainWindow2.on("move", scheduleWindowStatePersist);
  mainWindow2.on("maximize", scheduleWindowStatePersist);
  mainWindow2.on("unmaximize", scheduleWindowStatePersist);
  mainWindow2.on("close", flushWindowState);
  mainWindow2.on("focus", () => {
    void refreshWorkbenchAccount();
  });
  mainWindow2.webContents.on("did-navigate", () => {
    void refreshWorkbenchAccount();
  });
  mainWindow2.webContents.on("did-navigate-in-page", () => {
    void refreshWorkbenchAccount();
  });
  attachWindowShortcuts(mainWindow2);
  mainWindow2.webContents.on("render-process-gone", (_event, details) => {
    startupLog.write(`renderer gone: ${details.reason} (${details.exitCode})`);
    if (quitting) return;
    if (launchWatchdog.state === "ok") showRecovery("renderer_gone", `${details.reason} (${details.exitCode})`);
  });
  mainWindow2.webContents.on("unresponsive", () => startupLog.write("renderer unresponsive"));
  watchRenderer(mainWindow2.webContents, {
    watchdog: launchWatchdog,
    appOrigin: () => `http://127.0.0.1:${backendPort}`,
    log: (m) => startupLog.write(m)
  });
  mainWindow2.on("page-title-updated", (e) => e.preventDefault());
  mainWindow2.on("closed", () => {
    mainWindow2 = null;
  });
  const isAppUrl = (url) => {
    try {
      return new URL(url).origin === `http://127.0.0.1:${backendPort}`;
    } catch {
      return false;
    }
  };
  guardAppWindowPopups(mainWindow2.webContents, (url) => {
    if (/^https?:\/\//i.test(url) && !isAppUrl(url)) void import_electron2.shell.openExternal(url);
  });
  guardAppWindowNavigation(mainWindow2.webContents, {
    getAppOrigin: () => `http://127.0.0.1:${backendPort}`,
    openExternal: (url) => {
      void import_electron2.shell.openExternal(url);
    },
    log: (m) => startupLog.write(m)
  });
  mainWindow2.on("close", (e) => {
    if (quitSequence) {
      if (unloadGuard.nativeCloseAllowed) return;
      e.preventDefault();
      return;
    }
    if (quitting) return;
    e.preventDefault();
    closeMainWindow();
  });
  mainWindow2.on("session-end", () => {
    sessionEnding = true;
  });
  mainWindow2.on("blur", () => {
    if (backendReady && Date.now() - lastPrefsSync > 2e3) void syncDesktopPrefs();
  });
  mainWindow2.webContents.on("will-prevent-unload", (event) => unloadGuard.onWillPreventUnload(event));
  return loadStartingPage(mainWindow2);
}
async function loadStartingPage(win) {
  try {
    const html = fs18.readFileSync(path24.join(__dirname, "starting.html"), "utf8");
    await win.loadURL(`data:text/html;charset=utf-8;base64,${Buffer.from(html, "utf8").toString("base64")}`);
  } catch (err) {
    startupLog.write(`starting page: ${err?.message ?? err}`);
  }
}
var currentWorkspaceDir = "";
var currentFrontendDist = "";
function initSecretKey() {
  const secretFile = path24.join(import_electron2.app.getPath("userData"), "secret.bin");
  const plaintextFallbackFile = path24.join(import_electron2.app.getPath("userData"), "secret-fallback.txt");
  if (import_electron2.safeStorage.isEncryptionAvailable()) {
    if (fs18.existsSync(secretFile)) {
      try {
        const encrypted = fs18.readFileSync(secretFile);
        return import_electron2.safeStorage.decryptString(encrypted);
      } catch (err) {
        startupLog.write(`secret key: decrypt failed, regenerating: ${err.message}`);
      }
    }
    const key2 = crypto11.randomBytes(32).toString("hex");
    try {
      const encrypted = import_electron2.safeStorage.encryptString(key2);
      fs18.writeFileSync(secretFile, encrypted);
      startupLog.write("secret key: generated and encrypted with safeStorage");
    } catch (err) {
      startupLog.write(`secret key: safeStorage encrypt failed, using in-memory key: ${err.message}`);
    }
    return key2;
  }
  startupLog.write("secret key: safeStorage unavailable, falling back to plaintext file");
  if (fs18.existsSync(plaintextFallbackFile)) {
    try {
      const key2 = fs18.readFileSync(plaintextFallbackFile, "utf8").trim();
      if (key2.length === 64) return key2;
    } catch {
    }
  }
  const key = crypto11.randomBytes(32).toString("hex");
  try {
    fs18.writeFileSync(plaintextFallbackFile, key, "utf8");
    startupLog.write("secret key: wrote plaintext fallback key (safeStorage unavailable)");
  } catch (err) {
    startupLog.write(`secret key: failed to write fallback: ${err.message}`);
  }
  return key;
}
async function bootstrap() {
  try {
    studioSecretKey = initSecretKey();
    disableSpellcheckDownloads(import_electron2.session?.defaultSession);
    try {
      installAppCsp(import_electron2.session.defaultSession, {
        getAppOrigin: () => backendPort ? `http://127.0.0.1:${backendPort}` : "",
        getFrontendDist: () => currentFrontendDist,
        log: (m) => startupLog.write(m)
      });
    } catch (err) {
      startupLog.write(`app CSP: not installed: ${err.message}`);
    }
    try {
      // Frontend files always revalidate, so no cached copy from another version is replayed.
      installFrontendRevalidation(import_electron2.session.defaultSession, () => backendPort ? `http://127.0.0.1:${backendPort}` : "");
    } catch (err) {
      startupLog.write(`frontend cache: revalidation not installed: ${err.message}`);
    }
    registerWorkbenchPreview();
    setupMenu();
    await createWindow();
    const splashShownAt = Date.now();
    if (quitting) return;
    const userData = import_electron2.app.getPath("userData");
    const portChoice = await chooseAppPort({
      file: path24.join(userData, APP_PORT_FILE),
      probe: probeLocalPort,
      random: getFreePort,
      log: (m) => startupLog.write(m)
    });
    backendPort = portChoice.port;
    startupLog.write(`port=${backendPort} (${portChoice.source}) userData=${userData}`);
    currentDataDir = loadStorageConfig();
    fs18.mkdirSync(currentDataDir, { recursive: true });
    ensureDataMarker(currentDataDir, import_electron2.app.getVersion(), { defaultDir: path24.join(userData, "data"), log: (m) => startupLog.write(m) });
    try {
      writeUninstallPointer(userData, currentDataDir);
    } catch (err) {
      startupLog.write(`data dir: uninstall pointer not written: ${err.message}`);
    }
    try {
      pendingClear = runPendingClear({
        dataDir: currentDataDir,
        userDataDir: userData,
        defaultDataDir: path24.join(userData, "data"),
        knownFolders: clearKnownFolders(),
        log: (m) => startupLog.write(m)
      });
    } catch (err) {
      startupLog.write(`clear local data: start-up step failed: ${err?.message ?? err}`);
      pendingClear = null;
    }
    const resources = resolveResourceDir();
    runtimeResourcesDir = import_electron2.app.isPackaged ? await resolveRuntimeResources(resources, {
      platform: process.platform,
      version: import_electron2.app.getVersion(),
      userDataDir: userData,
      log: (message) => startupLog.write(message)
    }) : resources;
    if (quitting) return;
    launchWatchdog.start();
    if (import_electron2.app.isPackaged) backendBundle = path24.join(runtimeResourcesDir, "app.asar", "build", "backend.mjs");
    if (process.platform === "win32") {
      try {
        machinePolicyFile = path24.win32.join(await resolveWindowsKnownFolder("programData"), "Fluxgate", "workbench-policy.json");
      } catch (err) {
        startupLog.write(`machine policy: known folder unavailable: ${err.message}`);
      }
    }
    const templateDir = import_electron2.app.isPackaged ? path24.join(runtimeResourcesDir, "workspace-template") : path24.join(REPO_ROOT, "resources", "workspace-template");
    currentWorkspaceDir = import_electron2.app.isPackaged ? path24.join(userData, "workspace") : templateDir;
    startupLog.write("preparing workspace");
    if (import_electron2.app.isPackaged) syncWorkspaceTemplate2(templateDir, currentWorkspaceDir);
  currentFrontendDist = import_electron2.app.isPackaged ? path24.join(runtimeResourcesDir, "frontend") : path24.join(REPO_ROOT, "apps", "frontend", "prebuilt");
    if (!import_electron2.app.isPackaged) allowToolSourceOverrideForTests(true);
    const r2Opts = {
      resourcesPath: runtimeResourcesDir,
      cacheFile: path24.join(userData, FRONTEND_INTEGRITY_CACHE_FILE),
      packaged: import_electron2.app.isPackaged,
      log: (m) => startupLog.write(m)
    };
    const frontendIntegrity = await checkFrontendIntegrity({ ...r2Opts, skipFullHashPass: true });
    if (!frontendIntegrity.ok) {
      launchWatchdog.fail("resources_tampered", `frontend integrity check failed: ${frontendIntegrity.problemCode}${frontendIntegrity.problemFile ? ` (${frontendIntegrity.problemFile})` : ""}`);
      return;
    }
    if (frontendIntegrity.fullHashPending) {
      checkFrontendIntegrity(r2Opts).then((result) => {
        if (!result.ok && !quitting && !fatalReported) {
          import_electron2.dialog.showErrorBox(
            "Fluxgate Agent",
            `\u542F\u52A8\u65F6\u68C0\u6D4B\u5230\u5B89\u88C5\u6587\u4EF6\u5DF2\u88AB\u7BE1\u6539 (${result.problemCode})\uFF0C\u8BF7\u91CD\u65B0\u5B89\u88C5\u540E\u4F7F\u7528\u3002

\u6D89\u53CA\u6587\u4EF6\uFF1A${result.problemFile ?? "\u672A\u77E5"}`
          );
          import_electron2.app.quit();
        }
      }).catch((err) => {
        startupLog.write(`frontend-integrity background check error: ${err.message}`);
      });
    }
    workbenchRuntime = await checkWorkbenchRuntime({
      resourcesPath: runtimeResourcesDir,
      originalResourcesPath: process.resourcesPath,
      cacheFile: path24.join(userData, RUNTIME_CHECK_CACHE_FILE),
      packaged: import_electron2.app.isPackaged,
      log: (m) => startupLog.write(m),
      // S1: Portable Git is no longer bundled; fall back to system Git gracefully.
      gitPolicy: "degrade"
    });
    workbenchRuntimeEnv = runtimeEnvForBackend(workbenchRuntime);
    toolsState = loadToolsState(userData);
    if (!toolsState.git) {
      const sysGit = detectSystemGit();
      if (sysGit.found && sysGit.gitExe && gitVersionOk(sysGit.version)) {
        toolsState.git = { source: "system", primaryExe: sysGit.gitExe, secondaryExe: sysGit.bashExe ?? void 0, version: sysGit.version ?? void 0 };
        saveToolsState(userData, toolsState);
        startupLog.write(`S1: system git found at ${sysGit.gitExe} v${sysGit.version}`);
      } else if (sysGit.found && sysGit.gitExe) {
        startupLog.write(`S1: system git found at ${sysGit.gitExe} v${sysGit.version} but version < 2.30, ignoring`);
      } else {
        startupLog.write("S1: no system git found; download will be prompted on first project creation");
      }
    }
    Object.assign(workbenchRuntimeEnv, envFromToolsState(toolsState));
    if (quitting) return;
    await launchApplication(splashShownAt);
  } catch (err) {
    failStartup(err);
  }
}
async function launchApplication(splashShownAt) {
  if (!fs18.existsSync(backendBundle)) {
    launchWatchdog.fail("resources_missing", "build/backend.mjs");
    return;
  }
  if (!fs18.existsSync(path24.join(currentFrontendDist, "index.html"))) {
    launchWatchdog.fail("resources_missing", "frontend/index.html");
    return;
  }
  if (quitting) return;
  if (!backend) startBackend();
  try {
    await waitForBackend(backendPort, launchWatchdog.remainingMs(), () => quitting || fatalReported || launchWatchdog.state === "failed");
  } catch (err) {
    if (!quitting && !fatalReported && launchWatchdog.state !== "failed") launchWatchdog.fail("backend_timeout", redactStartupLog(err.message));
    return;
  }
  backendReady = true;
  deepLinkInbox.backendReady();
  if (pendingClear) {
    const done = pendingClear;
    pendingClear = null;
    const result = finishPendingClear(import_electron2.app.getPath("userData"), done);
    startupLog.write(`clear local data: finished (${result.ok ? "complete" : `${result.problems.length} problem(s)`}; ${result.keptWorktrees.length} worktree(s) kept)`);
  }
  launchWatchdog.backendHealthy();
  void refreshHostOwnedPorts();
  if (quitting || fatalReported || !mainWindow2 || mainWindow2.isDestroyed()) return;
  void refreshWorkbenchAccount(true);
  startWorkbenchHostEvents();
  startWorkbenchKeepAwake();
  void syncDesktopPrefs();
  if (splashShownAt !== null) {
    const splashElapsed = Date.now() - splashShownAt;
    if (splashElapsed < 1500) {
      await new Promise((resolve4) => setTimeout(resolve4, 1500 - splashElapsed));
    }
  }
  if (quitting || fatalReported || launchWatchdog.state === "failed" || !mainWindow2 || mainWindow2.isDestroyed()) return;
  startupLog.write("backend healthy, loading application");
  // A changed bundled frontend must not be shadowed by chunks cached from the previous version.
  await clearStaleFrontendCache({
    frontendDir: currentFrontendDist,
    appVersion: import_electron2.app.getVersion(),
    stampFile: path24.join(import_electron2.app.getPath("userData"), FRONTEND_CACHE_STAMP_FILE),
    clearCache: () => import_electron2.session.defaultSession.clearCache(),
    log: (line) => startupLog.write(line)
  });
  if (quitting || fatalReported || launchWatchdog.state === "failed" || !mainWindow2 || mainWindow2.isDestroyed()) return;
  try {
    await mainWindow2.loadURL(`http://127.0.0.1:${backendPort}`);
  } catch (err) {
    const e = err;
    if (e?.code === "ERR_ABORTED" || e?.errno === -3) {
      startupLog.write("application load superseded");
      return;
    }
    if (!quitting) launchWatchdog.fail("page_load_failed", redactStartupLog(e?.message ?? String(err)));
    return;
  }
  showMainWindow();
  startupLog.write("application loaded");
}
async function retryLaunch(problem) {
  if (quitting) return;
  startupLog.write(`launch retry (${problem})`);
  launchWatchdog.start();
  if (backend && (problem === "backend_timeout" || problem === "backend_exited")) {
    await stopBackend("restart");
    backendReady = false;
  }
  backendRestarting = false;
  await launchApplication(null);
}
async function assertWritable(dir) {
  const probe = path24.join(dir, `.studio-probe-${Date.now()}`);
  await fsp9.writeFile(probe, "probe");
  await fsp9.rm(probe);
}
var pickedDataDirs = /* @__PURE__ */ new Set();
import_electron2.ipcMain.handle("studio:pick-directory", async (event) => {
  if (!mainWindow2) return { ok: false, error: "\u7A97\u53E3\u672A\u5C31\u7EEA" };
  if (!isWorkbenchSender(event, workbenchSender)) return { ok: false, error: "FORBIDDEN" };
  const res = await import_electron2.dialog.showOpenDialog(mainWindow2, {
    title: "\u9009\u62E9\u6570\u636E\u5B58\u50A8\u76EE\u5F55",
    properties: ["openDirectory", "createDirectory"]
  });
  if (res.canceled || !res.filePaths[0]) return { ok: false, canceled: true };
  const target = path24.resolve(res.filePaths[0]);
  pickedDataDirs.add(normCase(target));
  const a = normCase(path24.resolve(currentDataDir));
  const b = normCase(target);
  if (b === a) return { ok: false, error: "\u4E0D\u80FD\u9009\u62E9\u5F53\u524D\u6570\u636E\u76EE\u5F55" };
  if (b.startsWith(a + path24.sep)) return { ok: false, error: "\u76EE\u6807\u76EE\u5F55\u5728\u5F53\u524D\u6570\u636E\u76EE\u5F55\u5185\u90E8" };
  if (a.startsWith(b + path24.sep)) return { ok: false, error: "\u76EE\u6807\u76EE\u5F55\u662F\u5F53\u524D\u6570\u636E\u76EE\u5F55\u7684\u4E0A\u7EA7\u76EE\u5F55" };
  try {
    await assertWritable(target);
  } catch {
    return { ok: false, error: "\u76EE\u6807\u76EE\u5F55\u4E0D\u53EF\u5199" };
  }
  let freeBytes = null;
  try {
    const st = await fsp9.statfs(target);
    freeBytes = st.bavail * st.bsize;
  } catch {
  }
  return { ok: true, path: target, freeBytes };
});
var pickedExportDirs = /* @__PURE__ */ new Set();
import_electron2.ipcMain.handle("studio:pick-export-directory", async () => {
  if (!mainWindow2) return { ok: false, error: "\u7A97\u53E3\u672A\u5C31\u7EEA" };
  const res = await import_electron2.dialog.showOpenDialog(mainWindow2, {
    title: "\u9009\u62E9\u5BFC\u51FA\u6587\u4EF6\u5939",
    properties: ["openDirectory", "createDirectory"]
  });
  if (res.canceled || !res.filePaths[0]) return { ok: false, canceled: true };
  const target = path24.resolve(res.filePaths[0]);
  const dataDir = normCase(path24.resolve(currentDataDir));
  const picked = normCase(target);
  if (picked === dataDir || picked.startsWith(dataDir + path24.sep)) {
    return { ok: false, error: "\u4E0D\u80FD\u5BFC\u51FA\u5230\u5E94\u7528\u7684\u6570\u636E\u76EE\u5F55\u91CC\uFF0C\u8BF7\u53E6\u9009\u4E00\u4E2A\u6587\u4EF6\u5939" };
  }
  try {
    await assertWritable(target);
  } catch {
    return { ok: false, error: "\u76EE\u6807\u6587\u4EF6\u5939\u4E0D\u53EF\u5199" };
  }
  pickedExportDirs.add(picked);
  return { ok: true, path: target };
});
import_electron2.ipcMain.handle("studio:app-info", () => ({
  version: import_electron2.app.getVersion(),
  dataDir: currentDataDir,
  platform: process.platform
}));
import_electron2.ipcMain.handle(QUIT_PENDING_GET_CHANNEL, (event) => {
  if (!isWorkbenchSender(event, workbenchSender)) return { ok: false, error: "FORBIDDEN" };
  return { ok: true, pending: quitPending };
});
import_electron2.ipcMain.handle(QUIT_CANCEL_CHANNEL, (event, ...args) => {
  if (!isWorkbenchSender(event, workbenchSender)) return { ok: false, error: "FORBIDDEN" };
  if (args.length > 0) return { ok: false, error: "INVALID_ARGUMENT" };
  const wait = quitWait;
  if (!wait) return { ok: true, cancelled: false };
  startupLog.write("quit: pending quit cancelled from the main window");
  wait.cancel();
  return { ok: true, cancelled: true };
});
import_electron2.ipcMain.on("studio:flush-done", () => {
});
import_electron2.ipcMain.on("studio:titlebar-theme", (event, theme, mode) => {
  let allowed = false;
  try {
    allowed = workbenchWindows.isManagedSender(event);
  } catch {
    allowed = false;
  }
  if (!allowed && (!mainWindow2 || mainWindow2.isDestroyed() || event.sender !== mainWindow2.webContents)) return;
  const target = import_electron2.BrowserWindow.fromWebContents(event.sender) ?? mainWindow2;
  if (!target || target.isDestroyed()) return;
  const colors = resolveWindowThemeColors(theme, mode);
  try {
    target.setBackgroundColor(colors.backgroundColor);
  } catch (err) {
    startupLog.write(`window-bg-theme: ${err.message}`);
  }
  if (process.platform === "darwin") return;
  try {
    target.setTitleBarOverlay({
      color: colors.titleBarColor,
      symbolColor: colors.symbolColor,
      height: colors.height
    });
  } catch (err) {
    startupLog.write(`titlebar-theme: ${err.message}`);
  }
});
import_electron2.ipcMain.handle("studio:set-zoom-factor", (event, factor) => {
  let allowed = false;
  try {
    allowed = workbenchWindows.isManagedSender(event);
  } catch {
    allowed = false;
  }
  const isMainSender = Boolean(mainWindow2 && !mainWindow2.isDestroyed() && event.sender === mainWindow2.webContents);
  if (!allowed && !isMainSender) {
    return { ok: false, error: "FORBIDDEN" };
  }
  if (event.senderFrame && event.sender?.mainFrame && event.senderFrame !== event.sender.mainFrame) {
    return { ok: false, error: "FORBIDDEN" };
  }
  if (typeof factor !== "number" || !Number.isFinite(factor) || factor < 0.5 || factor > 2) {
    return { ok: false, error: "INVALID_ZOOM_FACTOR" };
  }
  const normalized = Math.round(factor * 100) / 100;
  const target = import_electron2.BrowserWindow.fromWebContents?.(event.sender) ?? (isMainSender ? mainWindow2 : null);
  const wc = target && !target.isDestroyed() ? target.webContents : event.sender;
  if (!wc || typeof wc.setZoomFactor !== "function") {
    return { ok: false, error: "UNAVAILABLE" };
  }
  try {
    wc.setZoomFactor(normalized);
    return { ok: true, zoomFactor: normalized };
  } catch (err) {
    startupLog.write(`set-zoom-factor: ${err.message}`);
    return { ok: false, error: "FAILED" };
  }
});
import_electron2.ipcMain.handle("studio:open-external", async (_event, url) => {
  try {
    const u = new URL(url);
    const allowed = u.protocol === "https:" && u.username === "" && u.password === "" && (u.hostname === FLUXGATE_SITE_HOST || u.hostname.endsWith(`.${FLUXGATE_SITE_HOST}`));
    if (!allowed) {
      startupLog.write(`open-external rejected: ${url}`);
      return { ok: false, error: "URL not allowed" };
    }
    await import_electron2.shell.openExternal(url);
    return { ok: true };
  } catch (err) {
    const message = err?.message || String(err);
    startupLog.write(`open-external failed: ${message}`);
    return { ok: false, error: message };
  }
});
function loginSiteOrigin() {
  const release = true;
  const dev = process.env.FLUXGATE_STUDIO_GATEWAY?.trim();
  if (!import_electron2.app.isPackaged && !release && dev && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(dev)) {
    try {
      return new URL(dev).origin;
    } catch {
    }
  }
  return FLUXGATE_SITE_ORIGIN;
}
var loginWindows = createLoginWindowController({
  createWindow: (options) => new import_electron2.BrowserWindow(options),
  getSession: (partition) => import_electron2.session.fromPartition(partition),
  openExternal: (url) => {
    try {
      const u = new URL(url);
      if (u.protocol === "https:" && (u.hostname === FLUXGATE_SITE_HOST || u.hostname.endsWith(`.${FLUXGATE_SITE_HOST}`))) void import_electron2.shell.openExternal(url);
      else startupLog.write(`login window: system browser skipped for ${u.origin}`);
    } catch {
    }
  },
  siteOrigin: loginSiteOrigin,
  appVersion: import_electron2.app.getVersion(),
  maxHeight: () => {
    try {
      return mainWindow2 && !mainWindow2.isDestroyed() ? import_electron2.screen.getDisplayMatching(mainWindow2.getBounds()).workArea.height - 40 : null;
    } catch {
      return null;
    }
  },
  devTools: !import_electron2.app.isPackaged,
  log: (m) => startupLog.write(m)
});
import_electron2.ipcMain.handle("studio:open-login-window", async (event, url, options) => {
  if (!isWorkbenchSender(event, { getWindow: () => mainWindow2, getAppOrigin: () => `http://127.0.0.1:${backendPort}` })) {
    return { ok: false, error: "unavailable" };
  }
  const locale = options?.locale === "en" ? "en" : options?.locale === "zh" ? "zh" : uiLocale();
  const backgroundColor = resolveWindowThemeColors(options?.theme === "dark" ? "dark" : "light", "code").backgroundColor;
  try {
    return await loginWindows.open(url, { parent: mainWindow2 ?? void 0, locale, backgroundColor });
  } catch (err) {
    startupLog.write(`login window: failed: ${err?.message ?? err}`);
    return { ok: false, error: "unavailable" };
  }
});
// "取消登录" in the app closes the sign-in window too (QA r3 D10: it stayed open after the cancel).
import_electron2.ipcMain.handle("studio:close-login-window", (event) => {
  if (!isWorkbenchSender(event, { getWindow: () => mainWindow2, getAppOrigin: () => `http://127.0.0.1:${backendPort}` })) {
    return { ok: false, error: "unavailable" };
  }
  loginWindows.close();
  return { ok: true };
});
import_electron2.ipcMain.handle("studio:show-item-in-folder", (_event, absPath) => {
  try {
    const dataDir = normCase(path24.resolve(currentDataDir));
    const target = normCase(path24.resolve(absPath));
    const inDataDir = target.startsWith(dataDir + path24.sep) || target === dataDir;
    const inPickedExportDir = [...pickedExportDirs].some((dir) => target === dir || target.startsWith(dir + path24.sep));
    if (!inDataDir && !inPickedExportDir) {
      startupLog.write(`show-item-in-folder rejected: ${absPath}`);
      return;
    }
    import_electron2.shell.showItemInFolder(absPath);
  } catch (err) {
    startupLog.write(`show-item-in-folder error: ${err.message}`);
  }
});
import_electron2.ipcMain.handle("studio:git-status", () => {
  return currentGitStatus(toolsState);
});
import_electron2.ipcMain.handle("studio:download-tool", async (_event, toolId) => {
  if (typeof toolId !== "string" || toolId !== TOOL_GIT_WIN_X64 && toolId !== TOOL_FFMPEG_WIN_X64) {
    return { ok: false, error: `unknown toolId: ${toolId}` };
  }
  if (activeDownloads.has(toolId)) return { ok: false, error: "download_already_running" };
  const userData = import_electron2.app.getPath("userData");
  const installBase = path24.join(userData, "tools");
  const ac = new AbortController();
  activeDownloads.set(toolId, ac);
  try {
    const result = await downloadTool({
      toolId,
      installBase,
      signal: ac.signal,
      onProgress: (p) => {
        try {
          mainWindow2?.webContents.send("studio:tool-download-progress", p);
        } catch {
        }
      }
    });
    if (toolId === TOOL_GIT_WIN_X64) {
      const version = (() => {
        try {
          const { execFileSync: execFileSync2 } = require("node:child_process");
          const out = execFileSync2(result.secondaryExe ?? result.primaryExe, ["--version"], { encoding: "utf8", timeout: 5e3, windowsHide: true });
          const m = /git version (\d+\.\d+(?:\.\d+)?)/.exec(out);
          return m ? m[1] : void 0;
        } catch {
          return void 0;
        }
      })();
      toolsState.git = { source: "downloaded", primaryExe: result.primaryExe, secondaryExe: result.secondaryExe, version, installedAt: (/* @__PURE__ */ new Date()).toISOString() };
    } else {
      toolsState.ffmpeg = { source: "downloaded", primaryExe: result.primaryExe, secondaryExe: result.secondaryExe, installedAt: (/* @__PURE__ */ new Date()).toISOString() };
    }
    saveToolsState(userData, toolsState);
    Object.assign(workbenchRuntimeEnv, envFromToolsState(toolsState));
    if (backendReady) {
      startupLog.write(`S1/S2: tool ${toolId} downloaded, restarting backend`);
      await stopBackend();
      startBackend();
    }
    return { ok: true, primaryExe: result.primaryExe, secondaryExe: result.secondaryExe };
  } catch (err) {
    const msg = err?.message || String(err);
    startupLog.write(`S1/S2: tool download ${toolId} failed: ${msg}`);
    return { ok: false, error: msg };
  } finally {
    activeDownloads.delete(toolId);
  }
});
import_electron2.ipcMain.handle("studio:cancel-download", (_event, toolId) => {
  if (typeof toolId !== "string") return;
  activeDownloads.get(toolId)?.abort();
});
import_electron2.ipcMain.handle("studio:reset-git", async () => {
  const userData = import_electron2.app.getPath("userData");
  toolsState.git = void 0;
  saveToolsState(userData, toolsState);
  const sysGit = detectSystemGit();
  if (sysGit.found && sysGit.gitExe && gitVersionOk(sysGit.version)) {
    toolsState.git = { source: "system", primaryExe: sysGit.gitExe, secondaryExe: sysGit.bashExe ?? void 0, version: sysGit.version ?? void 0 };
    saveToolsState(userData, toolsState);
  }
  Object.assign(workbenchRuntimeEnv, envFromToolsState(toolsState));
  return currentGitStatus(toolsState);
});
registerUpdater(() => mainWindow2, (m) => startupLog.write(m), { quitForUpdate: (launch) => quitForUpdate2(launch) });
var WORKBENCH_READ_PATH = /^\/api\/v1\/workbench\/(?:info|ssh\/provision\/overview|diagnostics|settings|projects|(?:sessions|projects)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
function workbenchBackendGet(pathname, timeoutMs = 5e3) {
  return new Promise((resolve4, reject) => {
    if (!WORKBENCH_READ_PATH.test(pathname)) {
      reject(new Error("workbench query path not allowed"));
      return;
    }
    if (!backendPort || !backendReady) {
      reject(new Error("backend not ready"));
      return;
    }
    const req = http5.request({
      host: "127.0.0.1",
      port: backendPort,
      path: pathname,
      method: "GET",
      headers: { "X-Studio-Token": studioApiToken, Accept: "application/json" },
      timeout: timeoutMs
    }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          if (res.statusCode !== 200 || !body || body.ok !== true) {
            reject(new Error(`workbench query failed: ${res.statusCode}`));
            return;
          }
          resolve4(body.data);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on("timeout", () => req.destroy(new Error("workbench query timed out")));
    req.on("error", reject);
    req.end();
  });
}
var workbenchSender = {
  getWindow: () => mainWindow2,
  getAppOrigin: () => `http://127.0.0.1:${backendPort}`
};
import_electron2.ipcMain.on(API_TOKEN_CHANNEL, (event) => {
  event.returnValue = apiTokenForSender(event, {
    ...workbenchSender,
    token: studioApiToken,
    getChildWindows: () => {
      try {
        return workbenchWindows.tokenWindows();
      } catch {
        return [];
      }
    }
  });
});
var deepLinks = registerDeepLinks({
  ...workbenchSender,
  ipcMain: import_electron2.ipcMain,
  registerProtocolClient: deepLinkRegistrarFor(import_electron2.app, process.execPath, (line) => startupLog.write(line)),
  getGate: createDeepLinkGate({
    accountId: workbenchAccountId,
    overview: () => workbenchBackendGet("/api/v1/workbench/ssh/provision/overview"),
    // A link never interrupts an open dialog, nor a link the renderer has not taken yet.
    dialogOpen: () => !mainWindow2 || mainWindow2.isDestroyed() || !mainWindow2.isEnabled() || !!deepLinks.peekPending()
  })
});
var deepLinkInbox = createDeepLinkInbox((url) => deepLinks.handleUrl(url), process.argv);
function receiveDeepLinkArgv(argv) {
  deepLinkInbox.fromArgv(argv);
}
import_electron2.app.on("open-url", (event, url) => {
  event.preventDefault();
  deepLinkInbox.receive(url);
});
var disposeExtension = registerExtensionBridge({
  ...workbenchSender,
  ipcMain: import_electron2.ipcMain,
  shell: import_electron2.shell,
  extensionDir: () => resolveExtensionDir({ isPackaged: import_electron2.app.isPackaged, resourcesPath: process.resourcesPath, appPath: import_electron2.app.getAppPath() })
});
registerFolders({
  ...workbenchSender,
  ipcMain: import_electron2.ipcMain,
  dialog: import_electron2.dialog,
  issuer: workbenchFolderIssuer,
  // 账号只从已鉴权的后端取，从不让渲染进程传
  getAccountId: async () => {
    const info = await workbenchBackendGet("/api/v1/workbench/info");
    const id = info && typeof info.accountId === "string" ? info.accountId : "";
    if (!id) throw new Error("no workbench account");
    return id;
  },
  getLocale: () => import_electron2.app.getLocale().toLowerCase().startsWith("zh") ? "zh" : "en"
});
registerDiagnostics({ ...workbenchSender, ipcMain: import_electron2.ipcMain, collect: () => workbenchBackendGet("/api/v1/workbench/diagnostics") });
async function repairWorktreesAfterMove(oldDir, newDir) {
  const gitExe = workbenchRuntimeEnv.FLUXGATE_WORKBENCH_GIT_EXE || (import_electron2.app.isPackaged ? "" : "git");
  if (!gitExe) {
    startupLog.write("worktree repair: skipped (no verified bundled git)");
    return;
  }
  await repairMovedWorktrees({ dataDir: newDir, oldDataDir: oldDir, gitExe, log: (m) => startupLog.write(m) });
}
registerDataDir({
  ipcMain: import_electron2.ipcMain,
  isTrustedSender: (event) => isWorkbenchSender(event, workbenchSender),
  // S-53: the migration target must be a folder the user picked in the native dialog this run
  isPickedTarget: (dir) => pickedDataDirs.has(normCase(path24.resolve(dir))),
  deps: () => ({
    getDataDir: () => currentDataDir,
    setDataDir: (d) => {
      currentDataDir = d;
    },
    // Every writer stops first: graceful backend shutdown (engines + their process trees, database closed).
    stopWriters: async () => {
      const r = await stopBackend("migrate");
      return { ok: r.ok, detail: r.leftovers.map((p) => `${p.name} (PID ${p.pid})`).join(", ") };
    },
    isBackendAlive: () => backend !== null,
    startBackend,
    waitHealthy: (ms) => waitHealthy(backendPort, ms),
    markRestartingFalse: () => {
      backendRestarting = false;
    },
    writeConfig: writeStorageConfig,
    readConfigRaw: () => fs18.existsSync(storageConfigPath()) ? fs18.readFileSync(storageConfigPath(), "utf8") : null,
    restoreConfigRaw: (raw) => {
      if (raw === null) fs18.rmSync(storageConfigPath(), { force: true });
      else fs18.writeFileSync(storageConfigPath(), raw);
    },
    userDataDir: import_electron2.app.getPath("userData"),
    installDir: import_electron2.app.isPackaged ? path24.dirname(process.execPath) : null,
    appVersion: import_electron2.app.getVersion(),
    locale: uiLocale(),
    report: (p) => {
      try {
        mainWindow2?.webContents.send("studio:migrate-progress", p);
      } catch {
      }
    },
    log: (m) => startupLog.write(m),
    afterMigrate: ({ oldDir, newDir }) => repairWorktreesAfterMove(oldDir, newDir)
  })
});
async function workbenchAccountId() {
  const info = await workbenchBackendGet("/api/v1/workbench/info");
  const id = info && typeof info.accountId === "string" ? info.accountId : "";
  if (!id) throw new Error("no workbench account");
  return id;
}
var samePath2 = (a, b) => {
  const norm = (p) => path24.resolve(p).replace(/[\\/]+$/, "");
  return process.platform === "win32" ? norm(a).toLowerCase() === norm(b).toLowerCase() : norm(a) === norm(b);
};
async function previewRootAuthorized(accountId, root, sessionId) {
  try {
    if (accountId !== await workbenchAccountId()) return false;
    if (sessionId) {
      const s = await workbenchBackendGet(`/api/v1/workbench/sessions/${sessionId}`);
      if (!s) return false;
      return [s.cwd, s.worktreePath, ...s.additionalDirectories ?? []].some((p) => typeof p === "string" && p && samePath2(p, root));
    }
    const projects = await workbenchBackendGet("/api/v1/workbench/projects");
    return Array.isArray(projects) && projects.some((p) => typeof p.rootPath === "string" && samePath2(p.rootPath, root));
  } catch {
    return false;
  }
}
var workbenchBrowser = null;
try {
  workbenchBrowser = registerBrowser({
    ipcMain: import_electron2.ipcMain,
    electron: { WebContentsView: import_electron2.WebContentsView, session: import_electron2.session },
    ...workbenchSender,
    userAgent: import_electron2.app.userAgentFallback,
    log: (line) => startupLog.write(line),
    // BROWSER-03: links the user sends to the system browser (browser.ts checks scheme / host / rate first)
    openExternal: (url) => import_electron2.shell.openExternal(url),
    // BROWSER-05 / 07: settings mirror read before the first tab picks its partition
    statePath: path24.join(import_electron2.app.getPath("userData"), "workbench-browser.json"),
    // S-44: every local listener of the app (key proxy, extension bridge, ...) besides the backend
    getHostOwnedOrigins: () => hostOwnedPorts.filter((port) => port !== backendPort).map((port) => `http://127.0.0.1:${port}`)
  });
} catch (err) {
  startupLog.write(`workbench browser: registration failed: ${err.message}`);
}
async function bounded(p, ms) {
  let timer = null;
  try {
    await Promise.race([p.catch(() => void 0), new Promise((resolve4) => {
      timer = setTimeout(resolve4, ms);
    })]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
async function flushWorkbenchBrowser() {
  const dispose = workbenchBrowser;
  if (!dispose) return;
  let timer = null;
  try {
    await Promise.race([
      Promise.resolve().then(() => dispose()),
      new Promise((resolve4) => {
        timer = setTimeout(resolve4, 3e3);
      })
    ]);
  } catch (err) {
    startupLog.write(`workbench browser: dispose failed: ${err?.message ?? err}`);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
var workbenchPreviewPane = previewPaneFromBrowser(() => workbenchBrowser?.manager ?? null);
var previewHost = createPreviewAutomationHost({ pane: workbenchPreviewPane, log: (line) => startupLog.write(line) });
var disposePreviewPicker = null;
try {
  disposePreviewPicker = registerPreviewElementPicker({ ...workbenchSender, ipcMain: import_electron2.ipcMain, pane: workbenchPreviewPane });
} catch (err) {
  startupLog.write(`workbench preview picker: registration failed: ${err.message}`);
}
try {
  registerPreviewSchemeAsPrivileged(import_electron2.protocol);
} catch (err) {
  startupLog.write(`workbench preview: scheme registration failed: ${err.message}`);
}
var workbenchPreviewStore = createPreviewHandleStore({
  // 本次口令绝不能出现在任何预览 URL 里
  getForbiddenTokens: () => [studioApiToken],
  isWorkspaceAuthorized: previewRootAuthorized
});
var disposeWorkbenchPreview = null;
function registerWorkbenchPreview() {
  if (disposeWorkbenchPreview) return;
  try {
    disposeWorkbenchPreview = registerPreviewProtocol({
      ...workbenchSender,
      ipcMain: import_electron2.ipcMain,
      protocol: import_electron2.protocol,
      store: workbenchPreviewStore,
      getAccountId: workbenchAccountId,
      // W4-INTEG: session windows preview their session's files too (session-scoped, account-checked)
      verifySender: (event) => workbenchWindows.isManagedSender(event)
    });
  } catch (err) {
    startupLog.write(`workbench preview: protocol registration failed: ${err.message}`);
  }
}
var workbenchAccount = null;
var workbenchAccountRefresh = null;
var workbenchAccountCheckedAt = 0;
function noteWorkbenchAccount(id) {
  if (id === workbenchAccount) return;
  const known = workbenchAccount !== null;
  workbenchAccount = id;
  if (known) startupLog.write("workbench account changed: session windows of the previous account are closed");
  try {
    workbenchWindows.accountChanged();
  } catch (err) {
    startupLog.write(`workbench windows: account change failed: ${err.message}`);
  }
}
function refreshWorkbenchAccount(force = false) {
  if (workbenchAccountRefresh) return workbenchAccountRefresh;
  if (!backendReady || !force && Date.now() - workbenchAccountCheckedAt < 1e3) return Promise.resolve();
  const run = (async () => {
    let info;
    try {
      info = await workbenchBackendGet("/api/v1/workbench/info");
    } catch {
      return;
    }
    workbenchAccountCheckedAt = Date.now();
    noteWorkbenchAccount(info && typeof info.accountId === "string" && info.accountId ? info.accountId : null);
  })();
  workbenchAccountRefresh = run.catch(() => void 0).finally(() => {
    workbenchAccountRefresh = null;
  });
  return workbenchAccountRefresh;
}
async function currentWorkbenchAccount() {
  const id = await workbenchAccountId();
  noteWorkbenchAccount(id);
  return id;
}
var SESSION_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function workbenchSessionOf(account, sessionId) {
  if (!account || !SESSION_UUID.test(sessionId)) return null;
  const s = await workbenchBackendGet(`/api/v1/workbench/sessions/${sessionId}`);
  if (!s || s.id !== sessionId) return null;
  if (s.accountId !== account) {
    void refreshWorkbenchAccount(true);
    return null;
  }
  return s;
}
async function openInSessionOf(sessionId, accountId) {
  let s;
  try {
    s = await workbenchSessionOf(accountId, sessionId);
  } catch {
    return null;
  }
  if (!s || typeof s.cwd !== "string" || !path24.isAbsolute(s.cwd)) return null;
  const runner = typeof s.runnerKind === "string" ? s.runnerKind.toLowerCase() : "";
  const kind = runner.includes("wsl") ? "wsl" : runner.includes("ssh") || runner.includes("remote") ? "ssh" : "local";
  const candidates = [s.cwd, ...Array.isArray(s.additionalDirectories) ? s.additionalDirectories : [], s.worktreePath];
  const authorizedRoots = [];
  for (const candidate of candidates) {
    if (typeof candidate !== "string" || !path24.isAbsolute(candidate)) continue;
    const root = path24.resolve(candidate);
    if (authorizedRoots.some((known) => samePath2(known, root))) continue;
    try {
      if (path24.relative(root, await fsp9.realpath(root)) !== "") continue;
    } catch {
      continue;
    }
    authorizedRoots.push(root);
  }
  return { sessionId, accountId, kind, cwd: path24.resolve(s.cwd), authorizedRoots, branch: typeof s.branch === "string" && s.branch ? s.branch : null };
}
var workbenchWindows = registerWindows({
  ipcMain: import_electron2.ipcMain,
  getMainWindow: () => mainWindow2,
  getAppOrigin: () => `http://127.0.0.1:${backendPort}`,
  getAccountId: () => workbenchAccount,
  ownsSession: async (account, sessionId) => await workbenchSessionOf(account, sessionId) !== null,
  onPanelDetached: (account, sessionId, panel) => workbenchWindows.broadcast(account, "studio:workbench:panel-detached", { sessionId, panel }),
  onPanelDocked: (account, sessionId, panel) => workbenchWindows.broadcast(account, "studio:workbench:panel-docked", { sessionId, panel }),
  preload: path24.join(__dirname, "preload.js"),
  additionalArguments: workbenchPreloadArguments,
  log: (m) => startupLog.write(m),
  // Links opened from a session window go to the system browser, like the main window's.
  openExternal: (url) => {
    let appUrl = false;
    try {
      appUrl = new URL(url).origin === `http://127.0.0.1:${backendPort}`;
    } catch {
      return;
    }
    if (!appUrl && /^https?:\/\//i.test(url)) void import_electron2.shell.openExternal(url);
  },
  createWindow: (options) => {
    const initialColors = resolveWindowThemeColors(import_electron2.nativeTheme?.shouldUseDarkColors ? "dark" : "light", "code");
    const win = new import_electron2.BrowserWindow({ backgroundColor: initialColors.backgroundColor, ...options });
    attachWindowShortcuts(win);
    const guard = createUnloadGuard({
      ask: (question) => win.isDestroyed() ? import_electron2.dialog.showMessageBoxSync(question) : import_electron2.dialog.showMessageBoxSync(win, question),
      locale: uiLocale,
      log: (m) => startupLog.write(`session window: ${m}`)
    });
    win.webContents.on("will-prevent-unload", (event) => guard.onWillPreventUnload(event));
    return win;
  }
});
var desktopPreviews = registerDesktopPreview({
  ipcMain: import_electron2.ipcMain,
  authorize(event, sessionId) {
    if (!event.senderFrame || !workbenchWindows.isManagedSender(event) || !workbenchAccount) return null;
    try {
      const shown = new URL(event.senderFrame.url).searchParams.get("workbenchSession");
      return shown === sessionId && workbenchWindows.childSessions(workbenchAccount).includes(sessionId) ? workbenchAccount : null;
    } catch {
      return null;
    }
  }
});
var WORKBENCH_NOTIFY_STORE = path24.join(import_electron2.app.getPath("userData"), "workbench", "notify-ledger.json");
var workbenchNotifyStore = null;
try {
  workbenchNotifyStore = createNotificationStore(WORKBENCH_NOTIFY_STORE);
  const stats = workbenchNotifyStore.stats();
  if (stats.recovered) startupLog.write(`workbench notify: ${stats.recovered} unreadable record(s) skipped or the file was quarantined`);
} catch (err) {
  startupLog.write(`workbench notify: store unavailable: ${err.message}`);
}
var workbenchContentCursors = null;
try {
  workbenchContentCursors = createContentCursorStore(path24.join(import_electron2.app.getPath("userData"), "workbench", "content-read.json"));
} catch (err) {
  startupLog.write(`workbench content cursors: unavailable: ${err.message}`);
}
var disposeWindowBridges = null;
if (workbenchNotifyStore && workbenchContentCursors) {
  const store = workbenchNotifyStore;
  try {
    disposeWindowBridges = registerWindowBridges({
      ipcMain: import_electron2.ipcMain,
      windows: workbenchWindows,
      getAccountId: () => workbenchAccount,
      store,
      cursors: workbenchContentCursors,
      notifications: {
        sessionShown: (accountId, sessionId) => {
          if (workbenchNotify) return workbenchNotify.notifications.sessionShown(accountId, sessionId);
          if (accountId !== workbenchAccount) return 0;
          const removed = store.acknowledgeSession(accountId, sessionId);
          if (removed.length) workbenchWindows.broadcast(accountId, PROJECT_UNREAD_CHANGED, store.list(accountId));
          return removed.length;
        }
      }
    });
  } catch (err) {
    startupLog.write(`workbench window bridges: registration failed: ${err.message}`);
  }
}
var disposeOpenIn = null;
try {
  disposeOpenIn = registerOpenIn({
    ...workbenchSender,
    ipcMain: import_electron2.ipcMain,
    shell: import_electron2.shell,
    clipboard: import_electron2.clipboard,
    getAccountId: currentWorkbenchAccount,
    resolveSession: openInSessionOf,
    verifySender: (event) => workbenchWindows.isManagedSender(event)
  });
} catch (err) {
  startupLog.write(`workbench open-in: registration failed: ${err.message}`);
}
var disposeRevealLogs = null;
try {
  disposeRevealLogs = registerRevealLogs({
    ipcMain: import_electron2.ipcMain,
    verifySender: (event) => workbenchWindows.isManagedSender(event),
    logFile: startupLog.file,
    exists: (file) => fs18.existsSync(file),
    shell: import_electron2.shell
  });
} catch (err) {
  startupLog.write(`workbench reveal logs: registration failed: ${err.message}`);
}
var disposeComputerUse = null;
var disposeVoicePermissions = null;
var workbenchKeepAwake = null;
function startWorkbenchKeepAwake() {
  if (workbenchKeepAwake || quitting) return;
  try {
    disposeComputerUse ??= registerComputerUse({
      ipcMain: import_electron2.ipcMain,
      getWindow: () => mainWindow2,
      getAppOrigin: () => `http://127.0.0.1:${backendPort}`,
      backend: createBackendClient({ getPort: () => backendPort, getToken: () => studioApiToken }),
      globalShortcut: import_electron2.globalShortcut,
      createIndicatorWindow: (options) => new import_electron2.BrowserWindow(options),
      workArea: () => import_electron2.screen.getPrimaryDisplay().workArea,
      shell: import_electron2.shell,
      systemPreferences: import_electron2.systemPreferences,
      getLocale: uiLocale,
      log: (line) => startupLog.write(line)
    });
  } catch (err) {
    startupLog.write(`computer use: not registered: ${err.message}`);
  }
  try {
    disposeVoicePermissions ??= registerVoicePermissions(import_electron2.session.defaultSession, () => `http://127.0.0.1:${backendPort}`, (wc) => workbenchWindows.isManagedSender({ sender: wc, senderFrame: wc.mainFrame }));
  } catch (err) {
    startupLog.write(`voice permissions: not registered: ${err.message}`);
  }
  try {
    workbenchKeepAwake = registerKeepAwake({
      powerSaveBlocker: import_electron2.powerSaveBlocker,
      fetchState: createKeepAwakeFetcher({ port: () => backendPort, token: () => studioApiToken, ready: () => backendReady }),
      log: (m) => startupLog.write(m)
    });
  } catch (err) {
    startupLog.write(`workbench keep awake: disabled: ${err.message}`);
  }
}
function closeWorkbenchWindows() {
  try {
    workbenchWindows.dispose();
  } catch {
  }
}
function flushWorkbenchCursors() {
  try {
    workbenchContentCursors?.flush();
  } catch (err) {
    startupLog.write(`workbench content cursors: flush failed: ${err.message}`);
  }
}
var workbenchHostEvents = null;
var workbenchNotify = null;
function startWorkbenchHostEvents() {
  if (workbenchHostEvents) return;
  try {
    workbenchNotify = createNotifyHost({
      ...workbenchSender,
      ipcMain: import_electron2.ipcMain,
      ledgerPath: WORKBENCH_NOTIFY_STORE,
      store: workbenchNotifyStore ?? void 0,
      windows: workbenchWindows,
      getAccountId: currentWorkbenchAccount,
      getSession: async (sessionId) => {
        const s = await workbenchBackendGet(`/api/v1/workbench/sessions/${sessionId}`);
        if (!s) return null;
        return {
          title: typeof s.title === "string" ? s.title : "",
          archived: Boolean(s.archivedAt) || s.live?.state === "archived",
          projectId: typeof s.projectId === "string" ? s.projectId : null,
          scheduled: !!s.scheduleTrigger
        };
      },
      getProjectTitle: async (projectId) => {
        if (!SESSION_UUID.test(projectId)) return null;
        const p = await workbenchBackendGet(`/api/v1/workbench/projects/${projectId}`);
        return p && typeof p.title === "string" ? p.title : null;
      },
      notificationsEnabled: async () => {
        const settings = await workbenchBackendGet("/api/v1/workbench/settings");
        return settings?.machine?.["notifications.enabled"] !== false;
      },
      // POLISH-3-DESK: task done / approval needed / scheduled result switches, read at each event
      // (W6-FOLLOWUPS SSH machine notices use the approval switch too).
      notificationPrefs: async () => {
        const settings = await workbenchBackendGet("/api/v1/workbench/settings");
        return parseNotificationPrefs(settings?.machine);
      },
      isSupported: () => import_electron2.Notification.isSupported(),
      // Windows has no API to query the notification permission: Electron's support check is all
      // there is; a toast the OS suppresses ends as 'failed' / never 'sent' and stays in the inbox.
      systemAllowed: () => import_electron2.Notification.isSupported(),
      createNotification: (options) => new import_electron2.Notification(options),
      getLocale: () => import_electron2.app.getLocale().toLowerCase().startsWith("zh") ? "zh" : "en",
      log: (line) => startupLog.write(line)
    });
  } catch (err) {
    startupLog.write(`workbench notify: disabled: ${err.message}`);
    workbenchNotify = null;
  }
  try {
    workbenchHostEvents = startHostEventStream({
      getPort: () => backendPort,
      token: studioApiToken,
      kinds: [...NOTIFY_EVENT_KINDS],
      isReady: () => backendReady,
      onEvent: (event) => {
        if (event.kind === "session.state" && event.payload.state === "archived") workbenchPreviewStore.revokeBySession(event.sessionId);
        workbenchNotify?.onHostEvent(event);
      },
      onConnected: () => workbenchNotify?.onConnected(),
      log: (line) => startupLog.write(line)
    });
  } catch (err) {
    startupLog.write(`workbench host events: disabled: ${err.message}`);
  }
}
function disposeWorkbenchHost() {
  try {
    trayController.destroy();
  } catch {
  }
  try {
    void workbenchNotify?.flush();
  } catch {
  }
  try {
    workbenchKeepAwake?.dispose();
  } catch {
  }
  workbenchKeepAwake = null;
  try {
    disposeComputerUse?.();
    disposeVoicePermissions?.();
    desktopPreviews.dispose();
  } catch {
  }
  disposeComputerUse = null;
  disposeVoicePermissions = null;
  closeWorkbenchWindows();
  flushWorkbenchCursors();
  try {
    disposeWindowBridges?.();
  } catch {
  }
  disposeWindowBridges = null;
  try {
    disposeOpenIn?.();
  } catch {
  }
  disposeOpenIn = null;
  try {
    disposeRevealLogs?.();
  } catch {
  }
  disposeRevealLogs = null;
  try {
    workbenchHostEvents?.stop();
  } catch {
  }
  workbenchHostEvents = null;
  try {
    workbenchNotify?.dispose();
  } catch {
  }
  workbenchNotify = null;
  try {
    previewHost.dispose();
  } catch {
  }
  try {
    disposePreviewPicker?.();
  } catch {
  }
  disposePreviewPicker = null;
  try {
    void workbenchBrowser?.()?.catch?.(() => void 0);
  } catch {
  }
  workbenchBrowser = null;
  try {
    disposeWorkbenchPreview?.();
  } catch {
  }
  disposeWorkbenchPreview = null;
}
import_electron2.app.on("will-quit", () => {
  deepLinks.dispose();
  disposeExtension();
  disposeWorkbenchHost();
  try {
    disposeClearData?.();
  } catch {
  }
});
var pendingClear = null;
var clearRunning = false;
function clearKnownFolders() {
  const extra = [];
  for (const name of ["home", "appData", "desktop", "documents", "downloads", "music", "pictures", "videos"]) {
    try {
      extra.push(import_electron2.app.getPath(name));
    } catch {
    }
  }
  return defaultKnownFolders({ extra });
}
var LOCAL_DATA_PATHS = /* @__PURE__ */ new Set(["/api/v1/workbench/local-data", "/api/v1/workbench/local-data/stop-all", "/api/v1/workbench/local-data/prepare"]);
function localDataRequest(method, pathname, body, timeoutMs) {
  return new Promise((resolve4, reject) => {
    if (!LOCAL_DATA_PATHS.has(pathname)) {
      reject(new Error("local data path not allowed"));
      return;
    }
    if (!backendPort || !backendReady) {
      reject(new Error("backend not ready"));
      return;
    }
    const payload = method === "POST" ? JSON.stringify(body ?? {}) : "";
    const req = http5.request({
      host: "127.0.0.1",
      port: backendPort,
      path: pathname,
      method,
      timeout: timeoutMs,
      headers: { "X-Studio-Token": studioApiToken, Accept: "application/json", ...method === "POST" ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } : {} }
    }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          if (res.statusCode !== 200 || !parsed || parsed.ok !== true) {
            reject(Object.assign(new Error(`local data request failed: ${res.statusCode}`), { code: parsed?.error?.code, hint: parsed?.error?.hint }));
            return;
          }
          resolve4(parsed.data);
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on("timeout", () => req.destroy(new Error("local data request timed out")));
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}
function runningOf(value) {
  const r = value && typeof value === "object" ? value : {};
  const n = (v) => Number.isSafeInteger(v) && v >= 0 ? v : 0;
  return { sessions: n(r.sessions), terminals: n(r.terminals), previews: n(r.previews) };
}
var isRunning = (r) => r.sessions > 0 || r.terminals > 0 || r.previews > 0;
async function clearDataPlan() {
  try {
    const data = await localDataRequest("GET", "/api/v1/workbench/local-data", null, 15e3);
    const worktrees = Array.isArray(data?.worktrees) ? data.worktrees : [];
    return {
      ok: true,
      plan: {
        running: runningOf(data?.running),
        projects: Number(data?.projects) || 0,
        sessions: Number(data?.sessions) || 0,
        worktrees: worktrees.filter((w) => typeof w.path === "string").map((w) => ({ path: String(w.path), branch: String(w.branch ?? "") })),
        last: readClearResult(import_electron2.app.getPath("userData"))
      }
    };
  } catch (err) {
    startupLog.write(`clear local data: plan failed: ${err?.message ?? err}`);
    return { ok: false, error: "UNAVAILABLE" };
  }
}
async function clearDataStopAll() {
  try {
    const data = await localDataRequest("POST", "/api/v1/workbench/local-data/stop-all", {}, 3e4);
    return { ok: true, running: runningOf(data?.running) };
  } catch (err) {
    startupLog.write(`clear local data: stop all failed: ${err?.message ?? err}`);
    return { ok: false, error: "FAILED" };
  }
}
async function clearDataRun() {
  if (clearRunning || quitSequence || quitting) return { ok: false, error: "BUSY" };
  const plan = await clearDataPlan();
  if (!plan.ok) return { ok: false, error: plan.error };
  if (isRunning(plan.plan.running)) return { ok: false, error: "RUNNING", running: plan.plan.running };
  clearRunning = true;
  try {
    let prepared = false;
    const outcome = await startQuitSequence("clear-data", {
      skipAsk: true,
      beforeBackendStop: async () => {
        const data = await localDataRequest("POST", "/api/v1/workbench/local-data/prepare", { confirm: BACKEND_CLEAR_CONFIRM }, 6e4);
        const sweep = data?.worktrees ?? {};
        writeClearRequest(import_electron2.app.getPath("userData"), newClearRequest({
          dataDir: currentDataDir,
          protectedPaths: Array.isArray(data?.protectedPaths) ? data.protectedPaths.filter((p) => typeof p === "string") : [],
          keptWorktrees: Array.isArray(sweep.kept) ? sweep.kept.map((w) => ({ path: String(w.path ?? ""), branch: String(w.branch ?? ""), reason: "kept" })) : [],
          signedOut: Array.isArray(data?.signedOut) ? data.signedOut.map(String) : []
        }));
        prepared = true;
        startupLog.write("clear local data: prepared; the data is deleted when the app starts again");
      },
      beforeExit: () => {
        if (!prepared) startupLog.write("clear local data: not prepared; restarting without clearing");
        try {
          import_electron2.app.relaunch();
        } catch (err) {
          startupLog.write(`clear local data: relaunch failed: ${err?.message ?? err}`);
        }
      }
    });
    return outcome === "cancelled" ? { ok: false, error: "CANCELLED" } : { ok: true };
  } finally {
    clearRunning = false;
  }
}
var disposeClearData = null;
try {
  disposeClearData = registerClearData({
    ipcMain: import_electron2.ipcMain,
    // The app window's main frame only (no session window, no guest, no sub-frame).
    isTrustedSender: (event) => isWorkbenchSender(event, workbenchSender),
    plan: clearDataPlan,
    stopAll: clearDataStopAll,
    run: () => clearDataRun()
  });
} catch (err) {
  startupLog.write(`clear local data: registration failed: ${err.message}`);
}
function requestQuit(source) {
  if (quitWait) {
    quitWait.wake();
    return;
  }
  if (quitSequence) return;
  void startQuitSequence(source);
}
function startQuitSequence(source, opts = {}) {
  const run = runQuitSequence(source, opts).catch((err) => {
    startupLog.write(`quit sequence failed: ${err?.stack ?? err}`);
    try {
      backend?.kill();
    } catch {
    }
    import_electron2.app.exit(0);
    return "exited";
  });
  quitSequence = run.then(() => void 0).finally(() => {
    quitSequence = null;
  });
  return run;
}
async function quitForUpdate2(launch) {
  if (quitSequence || quitting) {
    startupLog.write("update: another quit is already running; installer not started");
    return false;
  }
  const outcome = await startQuitSequence("update", { beforeExit: launch });
  return outcome !== "cancelled";
}
async function runQuitSequence(source, opts = {}) {
  const win = mainWindow2 && !mainWindow2.isDestroyed() ? mainWindow2 : null;
  if (backendReady && win) {
    if (!opts.skipAsk) {
      const decision = await decideQuit({
        status: () => exitCoordinator.status(),
        ask: async (q) => {
          revealForQuestion();
          const answer = await import_electron2.dialog.showMessageBox(win, {
            type: "question",
            title: q.title,
            message: q.message,
            detail: q.detail,
            buttons: q.buttons,
            defaultId: q.defaultId,
            cancelId: q.cancelId,
            noLink: true
          });
          return answer.response;
        },
        wait: (ms) => new Promise((resolve4) => {
          const timer = setTimeout(() => {
            quitWait = null;
            resolve4("timeout");
          }, ms);
          quitWait = {
            wake: () => {
              clearTimeout(timer);
              quitWait = null;
              resolve4("woken");
            },
            cancel: () => {
              clearTimeout(timer);
              quitWait = null;
              resolve4("cancelled");
            }
          };
        }),
        onWaiting: (waiting) => setQuitPending(waiting),
        locale: uiLocale(),
        log: (line) => startupLog.write(`${source}: ${line}`)
      });
      if (decision === "cancel") {
        startupLog.write(`${source}: quit cancelled (sessions running)`);
        return "cancelled";
      }
    }
    if (!win.isDestroyed()) {
      await startFlush();
      const outcome = await unloadGuard.closeWithBeforeUnload(win, 5e3);
      if (outcome === "stayed") {
        startupLog.write(`${source}: quit cancelled (unsaved changes kept)`);
        return "cancelled";
      }
      if (outcome === "timeout") startupLog.write(`${source}: the page did not close in time; closing it`);
    }
  }
  quitting = true;
  markQuitting();
  try {
    if (win && !win.isDestroyed()) win.hide();
  } catch {
  }
  closeWorkbenchWindows();
  try {
    workbenchKeepAwake?.dispose();
  } catch {
  }
  workbenchKeepAwake = null;
  if (desktopPrefs) applyLaunchOnStartup(import_electron2.app, desktopPrefs.launchOnStartup, { platform: process.platform, log: (m) => startupLog.write(m) });
  if (backendReady && opts.beforeBackendStop) {
    try {
      await opts.beforeBackendStop();
    } catch (err) {
      startupLog.write(`${source}: before-backend-stop step failed: ${err?.message ?? err}`);
    }
  }
  let report = null;
  if (backendReady) report = await exitCoordinator.run("quit");
  try {
    backend?.kill();
  } catch {
  }
  startupLog.write(`${source}: backend ${report ? report.ok ? "stopped cleanly" : "stop incomplete" : "ended (not ready)"}`);
  await flushWorkbenchBrowser();
  await bounded(workbenchNotify?.flush() ?? Promise.resolve(), 2e3);
  flushWorkbenchCursors();
  disposeWorkbenchHost();
  const guidance = report ? exitGuidance(report, uiLocale()) : null;
  if (guidance) {
    try {
      const answer = await import_electron2.dialog.showMessageBox({
        type: "warning",
        title: guidance.title,
        message: guidance.message,
        detail: guidance.detail,
        buttons: guidance.buttons,
        defaultId: 0,
        cancelId: 1,
        noLink: true
      });
      if (answer.response === 0) openTaskManager();
    } catch {
    }
  }
  if (opts.beforeExit) {
    try {
      await opts.beforeExit();
    } catch (err) {
      startupLog.write(`${source}: before-exit step failed: ${err?.message ?? err}`);
    }
  }
  try {
    if (win && !win.isDestroyed()) win.destroy();
  } catch {
  }
  import_electron2.app.exit(0);
  return "exited";
}
import_electron2.app.on("before-quit", (e) => {
  if (quitSequence) {
    e?.preventDefault?.();
    quitWait?.wake();
    return;
  }
  if (quitting) return;
  const win = mainWindow2;
  if (!win || win.isDestroyed() || !backendReady) {
    quitting = true;
    markQuitting();
    try {
      backend?.kill();
    } catch {
    }
    return;
  }
  e?.preventDefault?.();
  requestQuit("before-quit");
});
import_electron2.app.on("window-all-closed", () => {
  import_electron2.app.quit();
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  normCase,
  writeStorageConfig
});

export { BACKEND_BUNDLE, DESKTOP_ROOT, LOCAL_DATA_PATHS, REPO_ROOT, SESSION_UUID, STORAGE_CONFIG_FILE, WINDOW_STATE_FILE, WORKBENCH_NOTIFY_STORE, WORKBENCH_READ_PATH, WORKBENCH_RUNTIME_ENV_KEYS, _winStateTimer, activeDownloads, assertWritable, attachWindowShortcuts, backend, backendBundle, backendPort, backendReady, backendRestarting, backendStartupTail, bootstrap, bounded, clearDataPlan, clearDataRun, clearDataStopAll, clearKnownFolders, clearRunning, closeMainWindow, closeWorkbenchWindows, createWindow, currentDataDir, currentFrontendDist, currentWorkbenchAccount, currentWorkspaceDir, debugLaunchRefused, deepLinkInbox, deepLinks, desktopPrefs, desktopPreviews, disposeClearData, disposeComputerUse, disposeExtension, disposeOpenIn, disposePreviewPicker, disposeRevealLogs, disposeVoicePermissions, disposeWindowBridges, disposeWorkbenchHost, disposeWorkbenchPreview, exitCoordinator, failStartup, fatalReported, flushPromise, flushWindowState, flushWorkbenchBrowser, flushWorkbenchCursors, getFreePort, handoffCode, hostOwnedPorts, initSecretKey, isRunning, lastPrefsSync, launchApplication, launchRecovery, launchWatchdog, loadStartingPage, loadStorageConfig, localDataRequest, loginSiteOrigin, loginWindows, machinePolicyFile, mainWindow2, normCase, noteWorkbenchAccount, openInSessionOf, parseHostOwnedPorts, pendingClear, pickedDataDirs, pickedExportDirs, previewHost, previewRootAuthorized, quitForUpdate2, quitPending, quitSequence, quitWait, quitting, readDesktopPrefs, receiveDeepLinkArgv, refreshHostOwnedPorts, refreshWorkbenchAccount, registerWorkbenchPreview, repairWorktreesAfterMove, requestQuit, resolveResourceDir, retryLaunch, revealForQuestion, runQuitSequence, runningOf, runtimeResourcesDir, samePath2, scheduleWindowStatePersist, sessionEnding, setQuitPending, setupMenu, showMainWindow, showRecovery, startBackend, startFlush, startQuitSequence, startWorkbenchHostEvents, startWorkbenchKeepAwake, startupLog, stopBackend, storageConfigPath, studioApiToken, studioSecretKey, syncDesktopPrefs, syncWorkspaceTemplate2, toolsState, trayController, trayIconPath, uiLocale, unloadGuard, userDataDir, waitHealthy, watchUserReturn, windowStatePath, workbenchAccount, workbenchAccountCheckedAt, workbenchAccountId, workbenchAccountRefresh, workbenchBackendGet, workbenchBrowser, workbenchContentCursors, workbenchFolderIssuer, workbenchHostEvents, workbenchKeepAwake, workbenchNotify, workbenchNotifyStore, workbenchPreloadArguments, workbenchPreviewPane, workbenchPreviewStore, workbenchRuntime, workbenchRuntimeEnv, workbenchSender, workbenchSessionOf, workbenchWindows, writeStorageConfig };
