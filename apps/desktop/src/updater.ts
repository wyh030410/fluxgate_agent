// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { assertInsideDir, compareVersions } from "./updater-util";
import { updateInstaller } from "./workbench/package-delta";
import { UpdateSourceError, assertRunnable, cleanStalePartials, compareFeedVersions, downloadVerified, fetchFeedWithFailover, parseUpdatePublicKeys, relativeArtifactPath, resolveUpdateSources } from "./workbench/update-sources";

import * as import_electron from "electron";
import * as fs4 from "fs";
import * as fsp3 from "fs/promises";
import * as path6 from "path";
import * as import_crypto from "crypto";
import * as import_child_process from "child_process";
/* ---- */
var COMPILED_SOURCES = typeof __FLUXGATE_UPDATE_SOURCES__ !== "undefined" ? __FLUXGATE_UPDATE_SOURCES__ : { sources: [] };
var SOURCES = resolveUpdateSources({
  compiled: COMPILED_SOURCES,
  envFeed: process.env.FLUXGATE_STUDIO_UPDATE_FEED || null,
  packaged: import_electron.app.isPackaged
});
var PUBLIC_KEYS = parseUpdatePublicKeys(typeof __FLUXGATE_UPDATE_PUBLIC_KEYS__ !== "undefined" ? __FLUXGATE_UPDATE_PUBLIC_KEYS__ : { keys: [] });
var UPDATER_ENABLED = SOURCES.length > 0 && PUBLIC_KEYS.length > 0;
var PACKAGED = import_electron.app.isPackaged === true;
var state = {
  status: "idle",
  currentVersion: "",
  ...UPDATER_ENABLED ? {} : { disabled: true }
};
var mainWindow;
var logLine = () => {
};
var quitForUpdate = null;
var current = null;
var downloaded = null;
function sendState(currentState) {
  const win = mainWindow?.();
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;
  try {
    win.webContents.send("studio:update-state", currentState);
  } catch {
  }
}
function sendProgress(percent) {
  state.downloadProgress = percent;
  const win = mainWindow?.();
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;
  try {
    win.webContents.send("studio:update-progress", percent);
  } catch {
  }
}
function setState(patch) {
  state = { ...state, ...patch };
  sendState(state);
}
var UPDATE_RETRY_BACKOFF_MS = [6e4, 3e5, 9e5];
function nextUpdateRetryDelayMs(attempt) {
  const idx = Math.min(Math.max(0, Math.floor(attempt)), UPDATE_RETRY_BACKOFF_MS.length - 1);
  return UPDATE_RETRY_BACKOFF_MS[idx];
}
function platformKey() {
  return `${process.platform}-${process.arch}`;
}
function installedAppBundle() {
  return path6.resolve(path6.dirname(process.execPath), "..", "..");
}
function cacheDir() {
  return path6.join(import_electron.app.getPath("userData"), "update-cache");
}
var lastFeedFile = () => path6.join(import_electron.app.getPath("userData"), "update-last-feed.json");
var installedFile = () => path6.join(cacheDir(), "installed.json");
var pendingFile = () => path6.join(cacheDir(), "pending.json");
function readJson(file) {
  try {
    return JSON.parse(fs4.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}
function writeJson(file, value) {
  fs4.mkdirSync(path6.dirname(file), { recursive: true });
  fs4.writeFileSync(`${file}.tmp`, JSON.stringify(value));
  fs4.renameSync(`${file}.tmp`, file);
}
function readLastKnown() {
  const v = readJson(lastFeedFile());
  return v && typeof v.version === "string" && v.platforms && typeof v.platforms === "object" ? v : null;
}
function rememberVerifiedFeed(feed) {
  const last = readLastKnown();
  if (last && compareFeedVersions(feed.version, last.version) < 0) return;
  const platforms = {};
  for (const [k, a] of Object.entries(feed.platforms)) platforms[k] = { sha256: a.sha256, size: a.size };
  try {
    writeJson(lastFeedFile(), { version: feed.version, platforms });
  } catch (err) {
    logLine(`update: cannot cache the verified feed: ${err.message}`);
  }
}
function artifactFileName(version, url) {
  const ext = (/\.(exe|zip|dmg)$/i.exec(new URL(url).pathname)?.[0] ?? ".bin").toLowerCase();
  return `fluxgate-agent-${version.replace(/[^A-Za-z0-9.-]/g, "_")}-${platformKey()}${ext}`;
}
// Where a user can always get the current installer by hand: the official home page,
// whose download section (<p id="download">) shows the current release ("Windows 0.6.3 r3") and links the
// installer. Fixed https URL on the own domain (not FLUXGATE_SITE_ORIGIN, which the environment can
// change); the main process opens it itself (studio:update-open-download-page takes no URL).
var OFFICIAL_SITE_HOST = "fluxgate.tech";
var OFFICIAL_DOWNLOAD_PAGE = `https://${OFFICIAL_SITE_HOST}/`;
// The site has the Windows installer only: on a Mac no text and no button leads there.
var MAC = process.platform === "darwin";
var MANUAL_DOWNLOAD_URL = MAC ? void 0 : OFFICIAL_DOWNLOAD_PAGE;
var MANUAL_HINT = MAC ? "也可以用获取当前版本的同一方式获取新的 Mac 版本并安装（会话、项目和素材都会保留）。" : `也可以到 ${MANUAL_DOWNLOAD_URL} 下载最新安装包覆盖安装（会话、项目和素材都会保留）。`;
// The build has no approved update source or no feed signing key compiled in
// (FLUXGATE_UPDATE_SOURCES_JSON / FLUXGATE_UPDATE_PUBLIC_KEYS_JSON were not set at build time), so
// nothing can be checked or verified in the app.
var NOT_CONFIGURED_MESSAGE = MAC ? "这个 Mac 版本未启用自动更新，无法在本机自动判断是否有新版本。新的 Mac 版本请用获取当前版本的同一方式获取并安装，会话、项目和素材都会保留。" : `此安装包未启用自动更新，无法在本机自动判断是否有新版本。请打开官网下载页（${MANUAL_DOWNLOAD_URL}）查看当前发布的版本号；如有新版本，下载安装包覆盖安装即可，会话、项目和素材都会保留。`;
var TLS_CODES = /^(CERT_|UNABLE_TO_|SELF_SIGNED|DEPTH_ZERO|ERR_TLS|ERR_SSL)/;
function updateHost() {
  try {
    return new URL(SOURCES[0]?.feedUrl).host;
  } catch {
    return "更新服务器";
  }
}
function deviceOffline() {
  try {
    return typeof import_electron.net?.isOnline === "function" && import_electron.net.isOnline() === false;
  } catch {
    return false;
  }
}
// One message per cause, each saying what happened and what the user can do. Signature, hash,
// downgrade and mirror checks are unchanged: a refused feed or installer is never used.
// Errors whose message is our own user-facing text. Anything else (fs errors, fetch internals) can
// carry local paths or URLs: it goes to the log and the UI gets UNEXPECTED_MESSAGE.
var UNEXPECTED_MESSAGE = `更新时出现意外错误，已停止本次更新。可以稍后重试；${MANUAL_HINT}`;
function uiError(message) {
  const e = new Error(message);
  e.updateUi = true;
  return e;
}
function uiMessage(err) {
  if (err?.updateUi) return err.message;
  if (err instanceof UpdateSourceError) return describeSourceError(err);
  logLine(`update: unexpected error: ${err?.stack || err?.message || String(err)}`);
  return UNEXPECTED_MESSAGE;
}
function describeSourceError(err) {
  if (err instanceof UpdateSourceError) {
    if (err.code === "no_sources" || err.code === "no_keys") return NOT_CONFIGURED_MESSAGE;
    if (err.code === "mirror_mismatch") return `更新线路之间的版本信息不一致，为安全起见已停止更新。请稍后再试；${MANUAL_HINT}`;
    if (err.code === "not_runnable") return `更新包校验失败（sha256 或大小与清单不一致），已停止更新，不会运行这个安装包。${MANUAL_HINT}`;
    const attempts = err.attempts ?? [];
    if (err.code === "all_sources_failed" && attempts.length > 0) {
      if (attempts.every((a) => a.outcome === "unsigned" || a.outcome === "bad_signature")) {
        return `更新清单签名校验失败，为安全起见不会使用这份清单。${MANUAL_HINT}`;
      }
      if (attempts.every((a) => a.outcome === "downgrade")) {
        return "远端更新版本低于已验证版本，已拒绝降级";
      }
      const last = attempts[attempts.length - 1];
      if (attempts.some((a) => a.outcome === "hash_mismatch" || a.outcome === "size_mismatch")) {
        return `更新包校验失败（sha256 或大小与清单不一致），已停止更新，下载的文件已丢弃。请稍后重试；${MANUAL_HINT}`;
      }
      if (attempts.every((a) => a.outcome === "network")) {
        if (deviceOffline()) return "当前设备未连接网络，无法检查更新。请连接网络后重试。";
        if (attempts.every((a) => a.detail === "timeout")) return `连接更新服务器（${updateHost()}）超时，请检查网络或代理设置后重试。${MANUAL_HINT}`;
        const code = String(last.detail ?? "");
        if (TLS_CODES.test(code)) return `无法与更新服务器（${updateHost()}）建立安全连接（证书校验未通过，可能被代理或网络拦截），已停止检查。${MANUAL_HINT}`;
        return `无法连接更新服务器（${updateHost()}），请检查网络、DNS 或代理设置后重试。${MANUAL_HINT}`;
      }
      if (last?.outcome === "http" && last.detail === "HTTP 404") {
        return `更新服务器上暂时没有更新清单（HTTP 404），这不是你的网络问题。请稍后再试；${MANUAL_HINT}`;
      }
      if (last?.outcome === "http" && /^HTTP 5\d\d$/.test(last.detail ?? "")) {
        return `更新服务器暂时不可用（${last.detail}），请稍后重试。${MANUAL_HINT}`;
      }
      if (last?.outcome === "http" && last.detail) {
        return `无法从审定的更新线路获取更新（${last.detail}），请稍后重试。${MANUAL_HINT}`;
      }
      if (last?.outcome === "redirect") {
        return `更新线路返回异常重定向，已拒绝连接。${MANUAL_HINT}`;
      }
      if (last?.outcome === "invalid") {
        return `更新清单格式无效，请稍后重试。${MANUAL_HINT}`;
      }
    }
    if (deviceOffline()) return "当前设备未连接网络，无法检查更新。请连接网络后重试。";
    return `无法从任何审定的更新线路获取更新，请检查网络后重试。${MANUAL_HINT}`;
  }
  return uiMessage(err);
}
function ordered(preferred) {
  return [...SOURCES].sort((a, b) => a.id === preferred ? -1 : b.id === preferred ? 1 : 0);
}
async function fetchBytesFailover(url, preferred, maxBytes = 64 * 1024 * 1024) {
  const rel = relativeArtifactPath(url, SOURCES);
  if (!rel) throw new Error("artifact is not on an approved source");
  let last = "";
  for (const s of ordered(preferred ?? rel.source.id)) {
    try {
      const res = await fetch(s.baseUrl + rel.rel, { redirect: "error", signal: AbortSignal.timeout(6e4) });
      if (res.status !== 200) {
        last = `${s.id}: HTTP ${res.status}`;
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > maxBytes) {
        last = `${s.id}: too large`;
        continue;
      }
      return buf;
    } catch (err) {
      last = `${s.id}: ${err.message}`;
    }
  }
  throw new Error(`download failed (${last})`);
}
async function fetchRangeFailover(url, start, end, preferred) {
  const rel = relativeArtifactPath(url, SOURCES);
  if (!rel) throw new Error("artifact is not on an approved source");
  let last = "";
  for (const s of ordered(preferred ?? rel.source.id)) {
    try {
      const res = await fetch(s.baseUrl + rel.rel, { headers: { Range: `bytes=${start}-${end}` }, redirect: "error", signal: AbortSignal.timeout(12e4) });
      const cr = /^bytes (\d+)-(\d+)\//.exec(res.headers.get("content-range") ?? "");
      if (res.status !== 206 || !cr || Number(cr[1]) !== start || Number(cr[2]) !== end) {
        last = `${s.id}: HTTP ${res.status}`;
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length !== end - start + 1) {
        last = `${s.id}: range length`;
        continue;
      }
      return buf;
    } catch (err) {
      last = `${s.id}: ${err.message}`;
    }
  }
  throw new Error(`range download failed (${last})`);
}
async function sameBytes(file, f) {
  try {
    await assertRunnable(file, f);
    return true;
  } catch {
    return false;
  }
}
async function fetchCurrentFeed() {
  const r = await fetchFeedWithFailover({ sources: SOURCES, publicKeys: PUBLIC_KEYS, lastKnown: readLastKnown(), log: logLine });
  for (const a of r.attempts) if (a.outcome === "unsigned" || a.outcome === "bad_signature" || a.outcome === "downgrade") logLine(`update: feed from ${a.source} refused (${a.outcome})`);
  rememberVerifiedFeed(r.feed);
  current = { feed: r.feed, source: r.source };
  return current;
}
var checking = null;
var checkSeq = 0;
function doCheck(source = "manual") {
  if (!UPDATER_ENABLED) {
    // A manual check on a build without an update channel answers with the reason and the manual
    // download page instead of an empty state (which the UI showed as a bare "检查更新失败").
    if (source === "manual") {
      logLine("update: manual check on a build without an update channel");
      setState({ status: "error", disabled: true, error: NOT_CONFIGURED_MESSAGE, message: NOT_CONFIGURED_MESSAGE, manualDownloadUrl: MANUAL_DOWNLOAD_URL, checkId: ++checkSeq, checkSource: source });
    }
    return Promise.resolve(state);
  }
  if (state.status === "downloading" || state.status === "downloaded") return Promise.resolve(state);
  if (checking) {
    if (source === "manual") checking.source = "manual";
    return checking.promise;
  }
  const run = { promise: Promise.resolve(state), source };
  run.promise = checkFeed(run).finally(() => {
    checking = null;
  });
  checking = run;
  return run.promise;
}
async function checkFeed(run) {
  const checkId = ++checkSeq;
  setState({ status: "checking", error: void 0, checkId, checkSource: run.source });
  try {
    const { feed } = await fetchCurrentFeed();
    const latestVersion = feed.version.replace(/^v/, "");
    const newer = compareVersions(latestVersion, import_electron.app.getVersion()) > 0;
    if (newer && !feed.platforms[platformKey()]) {
      // A newer version exists but the feed has no installer for this platform yet: say so now,
      // instead of offering a download that can only fail.
      const message = `发现新版本 v${latestVersion}，但更新源暂未提供 ${platformKey()} 平台的安装包。${MAC ? `请稍后再试；${MANUAL_HINT}` : `请到 ${MANUAL_DOWNLOAD_URL} 下载，或稍后再试。`}`;
      logLine(`update: check ok but no ${platformKey()} asset current=${import_electron.app.getVersion()} latest=${latestVersion}`);
      setState({ status: "error", latestVersion, notes: feed.notes, error: message, manualDownloadUrl: MANUAL_DOWNLOAD_URL, checkId, checkSource: run.source });
      return state;
    }
    const nextStatus = newer ? "available" : "up-to-date";
    logLine(`update: check ok status=${nextStatus} current=${import_electron.app.getVersion()} latest=${latestVersion}`);
    setState({
      status: nextStatus,
      latestVersion,
      notes: feed.notes,
      error: void 0,
      manualDownloadUrl: void 0,
      checkId,
      checkSource: run.source
    });
  } catch (err) {
    const message = describeSourceError(err);
    logLine(`update: check failed: ${message}`);
    setState({ status: "error", error: message, manualDownloadUrl: MANUAL_DOWNLOAD_URL, checkId, checkSource: run.source });
  }
  return state;
}
async function doDownload() {
  if (!UPDATER_ENABLED) return state;
  if (state.status !== "available" && state.status !== "downloaded") {
    throw uiError("\u5F53\u524D\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u66F4\u65B0");
  }
  let feedAndSource = current;
  if (!feedAndSource) {
    try {
      feedAndSource = await fetchCurrentFeed();
    } catch (err) {
      throw uiError(describeSourceError(err));
    }
  }
  const { feed, source } = feedAndSource;
  const asset = feed.platforms[platformKey()];
  if (!asset) throw uiError(`\u6682\u672A\u63D0\u4F9B ${platformKey()} \u5E73\u53F0\u7684\u66F4\u65B0\u5305\u3002${MANUAL_HINT}`);
  setState({ status: "downloading", downloadProgress: 0 });
  const dir = cacheDir();
  await fsp3.mkdir(dir, { recursive: true });
  const fileName = artifactFileName(feed.version, asset.url);
  const out = path6.join(dir, fileName);
  assertInsideDir(dir, out);
  let lastReport = 0;
  const onProgress = (received, total) => {
    const now = Date.now();
    if (total && now - lastReport > 200) {
      lastReport = now;
      sendProgress(Math.min(99, Math.round(received / total * 100)));
    }
  };
  try {
    if (await sameBytes(out, asset)) {
      logLine("update: installer already downloaded and verified");
    } else if (process.platform === "win32") {
      const installed = readJson(installedFile());
      const deltaBase = asset.blockmap && installed && installed.blockmap && installed.version === import_electron.app.getVersion() && fs4.existsSync(installed.installer) && fs4.existsSync(installed.blockmap) ? installed : null;
      const result = await updateInstaller({
        full: asset,
        delta: deltaBase && asset.blockmap ? { oldInstaller: deltaBase.installer, oldBlockMap: fs4.readFileSync(deltaBase.blockmap), newBlockMap: asset.blockmap } : null,
        out,
        fetchBytes: (url) => fetchBytesFailover(url, source.id),
        fetchRange: (url, start, end) => fetchRangeFailover(url, start, end, source.id),
        downloadFull: async (_url, file) => {
          await downloadVerified({ file: asset, sources: SOURCES, preferred: source.id, dir: path6.dirname(file), fileName: path6.basename(file), onProgress, log: logLine });
        },
        log: logLine
      });
      logLine(`update: installer ready (${result.mode}${result.reason ? `; delta not used: ${result.reason}` : ""})`);
    } else {
      await downloadVerified({ file: asset, sources: SOURCES, preferred: source.id, dir, fileName, onProgress, log: logLine });
    }
  } catch (err) {
    throw uiError(describeSourceError(err));
  }
  let blockmap = null;
  if (process.platform === "win32" && asset.blockmap) {
    const target = `${out}.blockmap`;
    try {
      const bm = await fetchBytesFailover(asset.blockmap.url, source.id);
      if (bm.length === asset.blockmap.size && import_crypto.default.createHash("sha256").update(bm).digest("hex") === asset.blockmap.sha256) {
        fs4.writeFileSync(target, bm);
        blockmap = target;
      } else logLine("update: blockmap does not match the feed; the next update downloads the full installer");
    } catch (err) {
      logLine(`update: blockmap not kept: ${err.message}`);
    }
  }
  downloaded = { file: out, asset, version: feed.version, blockmap };
  setState({ status: "downloaded", downloadProgress: 100, downloadedFile: out });
  sendProgress(100);
  return state;
}
function describeApplyError(err) {
  const e = err;
  if (e?.code === "EPERM" || e?.code === "EACCES") {
    return `\u7CFB\u7EDF\u6743\u9650\u4E0D\u8DB3\uFF08${e.code}\uFF09\uFF1A\u8BF7\u5728 \u7CFB\u7EDF\u8BBE\u7F6E \u2192 \u9690\u79C1\u4E0E\u5B89\u5168\u6027 \u2192 App \u7BA1\u7406 \u4E2D\u5141\u8BB8 Fluxgate Agent \u540E\u91CD\u8BD5\uFF1B\u6216\u4E0B\u8F7D\u6700\u65B0 dmg \u8986\u76D6\u5B89\u88C5\uFF08\u6570\u636E\u4E0D\u53D7\u5F71\u54CD\uFF09`;
  }
  if (e?.code === "EROFS") {
    return "\u5E94\u7528\u6B63\u8FD0\u884C\u5728\u53EA\u8BFB\u4F4D\u7F6E\uFF08\u53EF\u80FD\u76F4\u63A5\u5728 dmg \u6302\u8F7D\u5377\u91CC\uFF09\uFF0C\u8BF7\u5148\u628A Fluxgate Agent \u62D6\u5165\u300C\u5E94\u7528\u7A0B\u5E8F\u300D\u518D\u66F4\u65B0";
  }
  return uiMessage(err);
}
async function doApply() {
  if (!UPDATER_ENABLED) return;
  if (state.status !== "downloaded" || !state.downloadedFile || !downloaded || downloaded.file !== state.downloadedFile) {
    throw uiError("\u8BF7\u5148\u4E0B\u8F7D\u66F4\u65B0");
  }
  const file = downloaded.file;
  const asset = downloaded.asset;
  try {
    await assertRunnable(file, asset);
  } catch (err) {
    throw uiError(describeSourceError(err));
  }
  if (!PACKAGED) {
    logLine("update: development build; the verified installer is not started");
    throw uiError("\u5F00\u53D1\u7248\u4E0D\u4F1A\u542F\u52A8\u5B89\u88C5\u5668\uFF08\u5B89\u88C5\u5305\u5DF2\u4E0B\u8F7D\u5E76\u901A\u8FC7\u6821\u9A8C\uFF09");
  }
  if (!quitForUpdate) {
    logLine("update: no quit coordinator; the installer is not started");
    throw uiError("\u65E0\u6CD5\u5B89\u5168\u9000\u51FA\u5E94\u7528\uFF0C\u672A\u542F\u52A8\u5B89\u88C5\u5668");
  }
  if (process.platform === "darwin") {
    const bundle = installedAppBundle();
    const tmpExtract = path6.join(import_electron.app.getPath("temp"), `fluxgate-agent-update-extract-${Date.now()}`);
    try {
      await new Promise((resolve4, reject) => {
        (0, import_child_process.execFile)("unzip", ["-q", "-o", file, "-d", tmpExtract], (err) => err ? reject(err) : resolve4());
      });
      const newApp = path6.join(tmpExtract, "FluxgateAgent.app");
      if (!fs4.existsSync(newApp)) throw uiError("\u66F4\u65B0\u5305\u5185\u5BB9\u5F02\u5E38\uFF08\u672A\u627E\u5230 FluxgateAgent.app\uFF09");
      const oldBundle = `${bundle}.old`;
      fs4.rmSync(oldBundle, { recursive: true, force: true });
      fs4.renameSync(bundle, oldBundle);
      try {
        fs4.renameSync(newApp, bundle);
      } catch (err) {
        fs4.renameSync(oldBundle, bundle);
        throw err;
      }
    } catch (err) {
      throw uiError(describeApplyError(err));
    } finally {
      fs4.rmSync(tmpExtract, { recursive: true, force: true });
    }
    const quit = await quitForUpdate(() => {
      (0, import_child_process.spawn)("open", [bundle], { detached: true, stdio: "ignore" }).unref();
    });
    if (!quit) logLine("update: quit cancelled; the new version starts next time");
    return;
  }
  if (process.platform === "win32") {
    try {
      writeJson(pendingFile(), { version: downloaded.version, installer: file, blockmap: downloaded.blockmap });
    } catch {
    }
    const quit = await quitForUpdate(async () => {
      await assertRunnable(file, asset);
      (0, import_child_process.spawn)(file, ["/S", "--updated", "--force-run"], { detached: true, stdio: "ignore" }).unref();
      logLine("update: installer started");
    });
    if (!quit) {
      logLine("update: quit cancelled; the installer was not started");
      try {
        fs4.rmSync(pendingFile(), { force: true });
      } catch {
      }
    }
    return;
  }
  throw uiError(`\u4E0D\u652F\u6301\u7684\u5E73\u53F0: ${process.platform}`);
}
async function housekeeping() {
  const dir = cacheDir();
  try {
    const removed = await cleanStalePartials(dir);
    if (removed) logLine(`update: removed ${removed} stale partial download(s)`);
    const pending = readJson(pendingFile());
    if (pending && typeof pending.version === "string") {
      if (pending.version.replace(/^v/, "") === import_electron.app.getVersion()) writeJson(installedFile(), pending);
      fs4.rmSync(pendingFile(), { force: true });
    }
    const keep = /* @__PURE__ */ new Set();
    const installed = readJson(installedFile());
    if (installed && installed.version === import_electron.app.getVersion()) {
      keep.add(path6.resolve(installed.installer));
      if (installed.blockmap) keep.add(path6.resolve(installed.blockmap));
    }
    for (const name of await fsp3.readdir(dir).catch(() => [])) {
      if (!/\.(exe|zip|dmg|bin|blockmap|part)$/i.test(name)) continue;
      const f = path6.join(dir, name);
      if (!keep.has(path6.resolve(f))) await fsp3.rm(f, { force: true }).catch(() => {
      });
    }
  } catch (err) {
    logLine(`update: housekeeping failed: ${err.message}`);
  }
}
function registerUpdater(getWindow, log, opts = {}) {
  mainWindow = getWindow;
  if (log) logLine = log;
  quitForUpdate = opts.quitForUpdate ?? null;
  state.currentVersion = import_electron.app.getVersion();
  import_electron.ipcMain.handle("studio:update-state", () => state);
  import_electron.ipcMain.handle("studio:update-check", () => doCheck("manual"));
  import_electron.ipcMain.handle("studio:update-open-download-page", async () => {
    try {
      const u = new URL(OFFICIAL_DOWNLOAD_PAGE);
      if (u.protocol !== "https:" || u.hostname !== OFFICIAL_SITE_HOST || u.username || u.password) {
        logLine("update: official download page URL failed the https/host check; not opened");
        return { ok: false };
      }
      await import_electron.shell.openExternal(u.href);
      logLine("update: opened the official download page");
      return { ok: true };
    } catch (err) {
      logLine(`update: cannot open the official download page: ${err?.message ?? err}`);
      return { ok: false };
    }
  });
  import_electron.ipcMain.handle("studio:update-download", async () => {
    try {
      return await doDownload();
    } catch (err) {
      const message = uiMessage(err);
      setState({ status: "error", error: message });
      throw uiError(message);
    }
  });
  import_electron.ipcMain.handle("studio:update-apply", async () => {
    try {
      await doApply();
    } catch (err) {
      const message = uiMessage(err);
      setState({ status: "error", error: message });
      throw uiError(message);
    }
  });
  if (!SOURCES.length) logLine(`update: no approved update source compiled in; in-app update check is off (manual download page ${OFFICIAL_DOWNLOAD_PAGE})`);
  if (SOURCES.length && !PUBLIC_KEYS.length) logLine("update: approved sources but no feed signing key compiled in; updater off");
  if (UPDATER_ENABLED) {
    logLine(`update: ${SOURCES.length} approved source(s): ${SOURCES.map((s) => s.id).join(", ")}; ${PUBLIC_KEYS.length} signing key(s): ${PUBLIC_KEYS.map((k) => k.id).join(", ")}`);
    let errorRetries = 0;
    const runScheduledCheck = async () => {
      // Settings > Desktop > Automatic updates. Looking and downloading by hand stay possible.
      if (quittingApp() || opts.autoCheck?.() === false) return;
      const res = await doCheck("auto");
      if (quittingApp()) return;
      if (res.status === "error" && errorRetries < UPDATE_RETRY_BACKOFF_MS.length) {
        const delay = nextUpdateRetryDelayMs(errorRetries);
        errorRetries += 1;
        setTimeout(() => {
          void runScheduledCheck();
        }, delay).unref?.();
      } else {
        errorRetries = 0;
      }
    };
    setTimeout(() => {
      void runScheduledCheck();
    }, 2e4).unref?.();
    setInterval(() => {
      errorRetries = 0;
      void runScheduledCheck();
    }, 6 * 36e5).unref?.();
    setTimeout(() => {
      if (!quittingApp()) void housekeeping();
    }, 5e3).unref?.();
    if (process.platform === "darwin") {
      setTimeout(() => {
        const oldBundle = `${installedAppBundle()}.old`;
        try {
          if (fs4.existsSync(oldBundle)) fs4.rmSync(oldBundle, { recursive: true, force: true });
        } catch {
        }
      }, 3e3).unref?.();
    }
  }
}
function quittingApp() {
  return globalThis.__studioQuitting === true;
}
function markQuitting() {
  ;
  globalThis.__studioQuitting = true;
}

export { COMPILED_SOURCES, MANUAL_DOWNLOAD_URL, NOT_CONFIGURED_MESSAGE, OFFICIAL_DOWNLOAD_PAGE, UNEXPECTED_MESSAGE, UpdateSourceError, uiMessage, PACKAGED, PUBLIC_KEYS, SOURCES, UPDATER_ENABLED, UPDATE_RETRY_BACKOFF_MS, artifactFileName, cacheDir, checkFeed, checkSeq, checking, current, describeApplyError, describeSourceError, doApply, doCheck, doDownload, downloaded, fetchBytesFailover, fetchCurrentFeed, fetchRangeFailover, housekeeping, installedAppBundle, installedFile, lastFeedFile, logLine, mainWindow, markQuitting, nextUpdateRetryDelayMs, ordered, pendingFile, platformKey, quitForUpdate, quittingApp, readJson, readLastKnown, registerUpdater, rememberVerifiedFeed, sameBytes, sendProgress, sendState, setState, state, writeJson };
