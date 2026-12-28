// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { allowedDataDir } from "../qa-build";
import { CanonicalPathError, canonicalizeLocalPath, tryCanonicalizeLocalPath } from "./canonical-path";

import * as import_node_child_process4 from "node:child_process";
import * as import_node_crypto9 from "node:crypto";
import * as import_node_fs8 from "node:fs";
import * as import_promises6 from "node:fs/promises";
import * as import_node_os from "node:os";
import * as import_node_path12 from "node:path";
var DATA_MARKER_FILE = ".fluxgate-data.json";
var DATA_POINTER_FILE = "data-location.txt";
var SQLITE_FILE = "studio.sqlite3";
var SPACE_MARGIN_BYTES = 256 * 1024 * 1024;
var TEXT = {
  zh: {
    target_invalid: "\u4E0D\u80FD\u7528\u8FD9\u4E2A\u6587\u4EF6\u5939\u4F5C\u4E3A\u6570\u636E\u76EE\u5F55\uFF1A{detail}",
    insufficient_space: "\u76EE\u6807\u78C1\u76D8\u7A7A\u95F4\u4E0D\u8DB3\uFF1A\u9700\u8981\u7EA6 {need}\uFF0C\u5269\u4F59 {free}\u3002",
    unsupported_entry: "\u6570\u636E\u76EE\u5F55\u91CC\u6709\u94FE\u63A5\u6216\u7279\u6B8A\u6587\u4EF6\uFF08{detail}\uFF09\uFF0C\u4E3A\u5B89\u5168\u8D77\u89C1\u6CA1\u6709\u8FC1\u79FB\u3002",
    writers_running: "\u8FD8\u6709\u8FDB\u7A0B\u5728\u4F7F\u7528\u6570\u636E\u76EE\u5F55\uFF08{detail}\uFF09\uFF0C\u5DF2\u53D6\u6D88\u8FC1\u79FB\uFF0C\u539F\u6570\u636E\u672A\u6539\u52A8\u3002\u8BF7\u5148\u7ED3\u675F\u8FD9\u4E9B\u4EFB\u52A1\u518D\u8BD5\u3002",
    copy_failed: "\u590D\u5236\u6570\u636E\u5931\u8D25\uFF1A{detail}\u3002\u539F\u6570\u636E\u672A\u6539\u52A8\uFF0C\u5DF2\u56DE\u5230\u539F\u76EE\u5F55\u3002",
    verify_failed: "\u590D\u5236\u540E\u7684\u6587\u4EF6\u6821\u9A8C\u4E0D\u4E00\u81F4\uFF08{detail}\uFF09\u3002\u539F\u6570\u636E\u672A\u6539\u52A8\uFF0C\u5DF2\u56DE\u5230\u539F\u76EE\u5F55\u3002",
    source_changed: "\u8FC1\u79FB\u8FC7\u7A0B\u4E2D\u539F\u76EE\u5F55\u88AB\u6539\u52A8\uFF08{detail}\uFF09\uFF0C\u5DF2\u53D6\u6D88\u8FC1\u79FB\uFF0C\u539F\u6570\u636E\u672A\u6539\u52A8\u3002",
    switch_failed: "\u5207\u6362\u6570\u636E\u76EE\u5F55\u5931\u8D25\uFF1A{detail}\u3002\u5DF2\u56DE\u5230\u539F\u76EE\u5F55\u3002",
    restart_failed: "\u65B0\u6570\u636E\u76EE\u5F55\u4E0A\u540E\u53F0\u670D\u52A1\u6CA1\u80FD\u542F\u52A8\uFF08{detail}\uFF09\uFF0C\u5DF2\u56DE\u5230\u539F\u76EE\u5F55\uFF0C\u539F\u6570\u636E\u672A\u6539\u52A8\u3002",
    not_a_data_dir: "\u8FD9\u4E2A\u6587\u4EF6\u5939\u4E0D\u662F Fluxgate \u7684\u6570\u636E\u76EE\u5F55\uFF08\u7F3A\u5C11\u6807\u8BB0\u6216\u6570\u636E\u5E93\uFF09\u3002",
    verifying: "\u6B63\u5728\u6821\u9A8C {done} / {total}",
    problems: {
      not_absolute: "\u5FC5\u987B\u662F\u5B8C\u6574\u8DEF\u5F84",
      unc_path: "\u4E0D\u652F\u6301\u7F51\u7EDC\u8DEF\u5F84",
      same_as_current: "\u5C31\u662F\u5F53\u524D\u6570\u636E\u76EE\u5F55",
      inside_current: "\u5728\u5F53\u524D\u6570\u636E\u76EE\u5F55\u91CC\u9762",
      contains_current: "\u662F\u5F53\u524D\u6570\u636E\u76EE\u5F55\u7684\u4E0A\u7EA7\u76EE\u5F55",
      inside_user_data: "\u5728\u5E94\u7528\u914D\u7F6E\u76EE\u5F55\u91CC\u9762",
      inside_install_dir: "\u5728\u7A0B\u5E8F\u5B89\u88C5\u76EE\u5F55\u91CC\u9762\uFF08\u5378\u8F7D\u65F6\u4F1A\u88AB\u5220\u9664\uFF09",
      other_install: "\u6D4B\u8BD5\u7248\u4E0D\u80FD\u4F7F\u7528\u5DF2\u5B89\u88C5\u7684 Fluxgate \u7684\u76EE\u5F55\u6216\u6570\u636E",
      not_directory: "\u4E0D\u662F\u6587\u4EF6\u5939",
      not_empty: "\u6587\u4EF6\u5939\u5FC5\u987B\u4E3A\u7A7A",
      not_writable: "\u6CA1\u6709\u5199\u5165\u6743\u9650",
      bad_name: "\u6587\u4EF6\u5939\u540D\u4E0D\u5408\u6CD5\uFF08\u4FDD\u7559\u8BBE\u5907\u540D\u3001\u672B\u5C3E\u7684\u70B9\u6216\u7A7A\u683C\u3001\u6570\u636E\u6D41\u7B49\uFF09"
    }
  },
  en: {
    target_invalid: "This folder cannot be the data folder: {detail}",
    insufficient_space: "Not enough space on the target drive: about {need} needed, {free} free.",
    unsupported_entry: "The data folder contains a link or special file ({detail}); nothing was migrated.",
    writers_running: "Processes are still using the data folder ({detail}). Migration cancelled; your data is unchanged. End those tasks and try again.",
    copy_failed: "Copying the data failed: {detail}. Your data is unchanged and the old folder is in use again.",
    verify_failed: "The copied files do not match the originals ({detail}). Your data is unchanged and the old folder is in use again.",
    source_changed: "The old folder changed during the migration ({detail}). Migration cancelled; your data is unchanged.",
    switch_failed: "Switching the data folder failed: {detail}. The old folder is in use again.",
    restart_failed: "The background service did not start on the new folder ({detail}). The old folder is in use again; your data is unchanged.",
    not_a_data_dir: "This folder is not a Fluxgate data folder (marker or database missing).",
    verifying: "Verifying {done} / {total}",
    problems: {
      not_absolute: "it must be a full path",
      unc_path: "network paths are not supported",
      same_as_current: "it is the current data folder",
      inside_current: "it is inside the current data folder",
      contains_current: "it contains the current data folder",
      inside_user_data: "it is inside the app settings folder",
      inside_install_dir: "it is inside the program folder (an uninstall would delete it)",
      other_install: "a test build cannot use the folder or data of an installed Fluxgate",
      not_directory: "it is not a folder",
      not_empty: "the folder must be empty",
      not_writable: "it is not writable",
      bad_name: "the folder name is not allowed (device name, trailing dot or space, data stream)"
    }
  }
};
var fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
function formatBytes(n) {
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(1)} GB`;
  if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(0)} MB`;
  if (n >= 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${n} B`;
}
var DataDirError = class extends Error {
  code;
  detail;
  constructor(code, detail, locale = "zh", vars = {}) {
    super(fill(TEXT[locale][code], { detail, ...vars }));
    this.code = code;
    this.detail = detail;
  }
};
function normPath(p, platform = process.platform) {
  const r = (platform === "win32" ? import_node_path12.default.win32 : import_node_path12.default.posix).resolve(p);
  return platform === "win32" ? r.toLowerCase() : r;
}
function isInside(a, b, platform = process.platform) {
  const sep3 = platform === "win32" ? "\\" : "/";
  const na = normPath(a, platform);
  const nb = normPath(b, platform).replace(/[\\/]+$/, "");
  return na === nb || na.startsWith(nb + sep3);
}
function targetPathProblem(i) {
  const platform = i.platform ?? process.platform;
  const p = platform === "win32" ? import_node_path12.default.win32 : import_node_path12.default.posix;
  if (!p.isAbsolute(i.target) || platform === "win32" && !/^[a-z]:[\\/]/i.test(i.target) && !/^\\\\/.test(i.target)) return "not_absolute";
  if (platform === "win32" && /^(?:\\\\|\/\/)/.test(i.target)) return "unc_path";
  if (normPath(i.target, platform) === normPath(i.currentDir, platform)) return "same_as_current";
  if (isInside(i.target, i.currentDir, platform)) return "inside_current";
  if (isInside(i.currentDir, i.target, platform)) return "contains_current";
  if (isInside(i.target, i.userDataDir, platform)) return "inside_user_data";
  if (i.installDir && isInside(i.target, i.installDir, platform)) return "inside_install_dir";
  return null;
}
function realTargetPath(dir) {
  try {
    return { path: canonicalizeLocalPath(dir) };
  } catch (e) {
    const code = e instanceof CanonicalPathError ? e.code : "invalid";
    if (code === "network_path" || code === "not_local" && /^[\\/]{2}/.test(dir)) return { problem: "unc_path" };
    if (code === "not_local" || code === "invalid") return { problem: "not_absolute" };
    if (code === "inaccessible") return { problem: "not_writable" };
    return { problem: "bad_name" };
  }
}
function realOrResolved(dir) {
  return tryCanonicalizeLocalPath(dir, { allowNetwork: true }) ?? import_node_path12.default.resolve(dir);
}
function realTargetProblem(i) {
  const real2 = realTargetPath(i.target);
  if ("problem" in real2) return real2;
  const problem = targetPathProblem({
    ...i,
    target: real2.path,
    currentDir: realOrResolved(i.currentDir),
    userDataDir: realOrResolved(i.userDataDir),
    installDir: i.installDir ? realOrResolved(i.installDir) : i.installDir
  });
  return problem ? { problem } : { target: real2.path };
}
async function sameVolume(a, b) {
  try {
    const [sa, sb] = await Promise.all([import_promises6.default.stat(a), import_promises6.default.stat(b)]);
    return sa.dev === sb.dev;
  } catch {
    return false;
  }
}
/** What Finder leaves in a folder it has shown; people do not see these files. */
function isFinderFile(name, platform = process.platform) {
  return platform === "darwin" && (name === ".DS_Store" || name === ".localized");
}
async function checkTarget(i) {
  const locale = i.locale ?? "zh";
  const bad = (pr) => new DataDirError("target_invalid", TEXT[locale].problems[pr], locale);
  const literal = targetPathProblem(i);
  if (literal) throw bad(literal);
  const checked = realTargetProblem(i);
  if ("problem" in checked) throw bad(checked.problem);
  const target = checked.target;
  if (!allowedDataDir(target)) throw bad("other_install");
  const st = await import_promises6.default.stat(target).catch(() => null);
  if (!st) await import_promises6.default.mkdir(target, { recursive: true }).catch(() => {
    throw bad("not_writable");
  });
  else if (!st.isDirectory()) throw bad("not_directory");
  else if ((await import_promises6.default.readdir(target)).some((name) => !isFinderFile(name))) throw bad("not_empty");
  const again = realTargetPath(target);
  if ("problem" in again || normPath(again.path) !== normPath(target)) throw bad("not_writable");
  const probe = import_node_path12.default.join(target, `.fluxgate-probe-${process.pid}-${Date.now()}`);
  try {
    await import_promises6.default.writeFile(probe, "probe");
    await import_promises6.default.rm(probe, { force: true });
  } catch {
    throw bad("not_writable");
  }
  const list = await listTree(i.currentDir, locale);
  const totalBytes = list.reduce((s, f) => s + f.size, 0);
  const same = await sameVolume(i.currentDir, target);
  let freeBytes = null;
  if (i.freeBytes) freeBytes = await i.freeBytes(target).catch(() => null);
  else {
    try {
      const fs22 = await import_promises6.default.statfs(target);
      freeBytes = Number(fs22.bavail) * Number(fs22.bsize);
    } catch {
    }
  }
  if ((!same || i.copy) && freeBytes !== null) {
    const need = Math.ceil(totalBytes * 1.05) + SPACE_MARGIN_BYTES;
    if (freeBytes < need) throw new DataDirError("insufficient_space", "", locale, { need: formatBytes(need), free: formatBytes(freeBytes) });
  }
  return { freeBytes, sameVolume: same, totalBytes, files: list.length, realTarget: target };
}
async function listTree(dir, locale = "zh") {
  const out = [];
  const walk = async (abs, rel) => {
    let entries;
    try {
      entries = await import_promises6.default.readdir(abs, { withFileTypes: true });
    } catch (e) {
      if (e.code === "ENOENT" && rel === "") return;
      throw e;
    }
    for (const e of entries) {
      if (isFinderFile(e.name)) continue;
      const a = import_node_path12.default.join(abs, e.name);
      const r = rel ? import_node_path12.default.join(rel, e.name) : e.name;
      const ls = await import_promises6.default.lstat(a);
      if (ls.isSymbolicLink()) throw new DataDirError("unsupported_entry", r, locale);
      if (ls.isDirectory()) await walk(a, r);
      else if (ls.isFile()) out.push({ rel: r, size: ls.size, mtimeMs: ls.mtimeMs });
      else throw new DataDirError("unsupported_entry", r, locale);
    }
  };
  await walk(dir, "");
  return out.sort((x, y) => x.rel < y.rel ? -1 : x.rel > y.rel ? 1 : 0);
}
function sha256File(file) {
  return new Promise((resolve4, reject) => {
    const h = import_node_crypto9.default.createHash("sha256");
    import_node_fs8.default.createReadStream(file).on("data", (c) => h.update(c)).on("end", () => resolve4(h.digest("hex"))).on("error", reject);
  });
}
async function buildManifest2(dir, onBytes) {
  const out = [];
  for (const f of await listTree(dir)) {
    out.push({ rel: f.rel, size: f.size, sha256: await sha256File(import_node_path12.default.join(dir, f.rel)) });
    onBytes?.(f.size);
  }
  return out;
}
async function copyHashed(src, dst) {
  await import_promises6.default.mkdir(import_node_path12.default.dirname(dst), { recursive: true });
  return new Promise((resolve4, reject) => {
    const h = import_node_crypto9.default.createHash("sha256");
    const rs = import_node_fs8.default.createReadStream(src);
    const ws = import_node_fs8.default.createWriteStream(dst, { flags: "wx" });
    rs.on("data", (c) => h.update(c));
    rs.on("error", (e) => {
      ws.destroy();
      reject(e);
    });
    ws.on("error", (e) => {
      rs.destroy();
      reject(e);
    });
    ws.on("finish", () => resolve4(h.digest("hex")));
    rs.pipe(ws);
  });
}
function compareManifests(a, b) {
  if (a.length !== b.length) return `files ${b.length}/${a.length}`;
  for (let i = 0; i < a.length; i++) {
    const x = a[i], y = b[i];
    if (x.rel !== y.rel) return `missing ${x.rel}`;
    if (x.size !== y.size) return `size ${x.rel}`;
    if (x.sha256 !== y.sha256) return `sha256 ${x.rel}`;
  }
  return null;
}
function readMarker(dir) {
  try {
    const m = JSON.parse(import_node_fs8.default.readFileSync(import_node_path12.default.join(dir, DATA_MARKER_FILE), "utf8"));
    return m && m.kind === "fluxgate-agent-data" && m.v === 1 ? m : null;
  } catch {
    return null;
  }
}
function writeMarker(dir, appVersion, extra = {}) {
  const prev = readMarker(dir);
  const marker = { kind: "fluxgate-agent-data", v: 1, createdAt: prev?.createdAt ?? (/* @__PURE__ */ new Date()).toISOString(), appVersion, ...extra };
  if (!extra.retired) delete marker.retired;
  const file = import_node_path12.default.join(dir, DATA_MARKER_FILE);
  import_node_fs8.default.writeFileSync(`${file}.tmp`, JSON.stringify(marker, null, 2));
  import_node_fs8.default.renameSync(`${file}.tmp`, file);
  return marker;
}
var USER_FOLDER_NAMES = /* @__PURE__ */ new Set(["desktop", "documents", "downloads", "pictures", "videos", "music", "onedrive", "favorites", "links", "saved games", "contacts", "searches", "appdata"]);
function markerRefusal(dir, o = {}) {
  const platform = o.platform ?? process.platform;
  const p = platform === "win32" ? import_node_path12.default.win32 : import_node_path12.default.posix;
  const abs = p.resolve(dir);
  if (o.defaultDir && normPath(abs, platform) === normPath(o.defaultDir, platform)) return null;
  if (p.parse(abs).root === abs || normPath(p.dirname(abs), platform) === normPath(abs, platform)) return "filesystem root";
  const home = o.homeDir ?? import_node_os.default.homedir();
  if (home) {
    if (normPath(abs, platform) === normPath(home, platform)) return "user home folder";
    if (normPath(p.dirname(abs), platform) === normPath(home, platform) && USER_FOLDER_NAMES.has(p.basename(abs).toLowerCase())) return "well-known user folder";
  }
  let entries;
  try {
    entries = import_node_fs8.default.readdirSync(abs);
  } catch {
    return "unreadable";
  }
  if (entries.length === 0) return null;
  if (entries.includes(SQLITE_FILE)) return null;
  return "not empty and no Fluxgate database";
}
function ensureDataMarker(dir, appVersion, o = {}) {
  try {
    if (readMarker(dir)) return true;
    const refusal = markerRefusal(dir, o);
    if (refusal) {
      o.log?.(`data dir: no marker written (${refusal}); the uninstaller will not delete it`);
      return false;
    }
    writeMarker(dir, appVersion);
    return true;
  } catch {
    return false;
  }
}
function writeUninstallPointer(userDataDir2, dataDir) {
  const file = import_node_path12.default.join(userDataDir2, DATA_POINTER_FILE);
  const body = Buffer.concat([Buffer.from([255, 254]), Buffer.from(`${import_node_path12.default.resolve(dataDir)}\r
`, "utf16le")]);
  import_node_fs8.default.writeFileSync(`${file}.tmp`, body);
  import_node_fs8.default.renameSync(`${file}.tmp`, file);
}
function readUninstallPointer(userDataDir2) {
  try {
    let buf = import_node_fs8.default.readFileSync(import_node_path12.default.join(userDataDir2, DATA_POINTER_FILE));
    if (buf[0] === 255 && buf[1] === 254) buf = buf.subarray(2);
    const line = buf.toString("utf16le").split(/\r?\n/)[0].trim();
    return line && import_node_path12.default.isAbsolute(line) ? line : null;
  } catch {
    return null;
  }
}
async function findRetainedDataDirs(o) {
  const dirs = [import_node_path12.default.join(o.userDataDir, "data"), readUninstallPointer(o.userDataDir), ...o.candidates ?? []].filter((d) => !!d);
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const dir of dirs) {
    const key = normPath(dir);
    if (seen.has(key)) continue;
    seen.add(key);
    const marker = readMarker(dir);
    if (!marker || marker.retired) continue;
    let bytes = null;
    try {
      bytes = (await listTree(dir)).reduce((s, f) => s + f.size, 0);
    } catch {
      bytes = null;
    }
    out.push({ dir: import_node_path12.default.resolve(dir), marker, hasDatabase: import_node_fs8.default.existsSync(import_node_path12.default.join(dir, SQLITE_FILE)), bytes });
  }
  return out;
}
function throttled(report) {
  let last = 0;
  return (p, force = false) => {
    if (!report) return;
    const t = Date.now();
    if (!force && t - last < 80) return;
    last = t;
    try {
      report(p);
    } catch {
    }
  };
}
async function emptyDir(dir) {
  for (const name of await import_promises6.default.readdir(dir).catch(() => [])) await import_promises6.default.rm(import_node_path12.default.join(dir, name), { recursive: true, force: true, maxRetries: 3 });
}
async function migrateDataDir(deps, opts) {
  const locale = deps.locale ?? "zh";
  const log = deps.log ?? (() => {
  });
  const report = throttled(deps.report);
  const oldDir = import_node_path12.default.resolve(deps.getDataDir());
  let target = import_node_path12.default.resolve(opts.targetDir);
  const wasAlive = deps.isBackendAlive();
  let stopped = false;
  let configRaw = null;
  let configWritten = false;
  const renamed = [];
  let copiedInto = false;
  let markerCreated = false;
  let strategy = opts.migrateFiles ? "copy" : "empty";
  const rollback = async () => {
    if (configWritten) {
      try {
        deps.restoreConfigRaw(configRaw);
      } catch (e) {
        log(`data-dir: config restore failed: ${e.message}`);
      }
    }
    deps.setDataDir(oldDir);
    for (const name of renamed.slice().reverse()) {
      try {
        import_node_fs8.default.renameSync(import_node_path12.default.join(target, name), import_node_path12.default.join(oldDir, name));
      } catch (e) {
        log(`data-dir: undo rename ${name} failed: ${e.message}`);
      }
    }
    if (copiedInto) {
      try {
        await emptyDir(target);
      } catch (e) {
        log(`data-dir: cleaning the target failed: ${e.message}`);
      }
    } else if (markerCreated) {
      try {
        import_node_fs8.default.rmSync(import_node_path12.default.join(target, DATA_MARKER_FILE), { force: true });
      } catch {
      }
    }
    if (stopped && wasAlive) {
      deps.startBackend();
      await deps.waitHealthy(deps.healthyTimeoutMs ?? 3e4);
      deps.markRestartingFalse?.();
    }
  };
  try {
    report({ phase: "validating" }, true);
    const check = await checkTarget({ target, currentDir: oldDir, userDataDir: deps.userDataDir, installDir: deps.installDir, locale, freeBytes: deps.freeBytes, copy: deps.strategy === "copy" });
    target = check.realTarget;
    if (opts.migrateFiles) strategy = check.sameVolume && deps.strategy !== "copy" ? "rename" : "copy";
    if (wasAlive) {
      report({ phase: "stopping" }, true);
      const r = await deps.stopWriters();
      stopped = true;
      if (!r.ok) throw new DataDirError("writers_running", r.detail ?? "?", locale);
    }
    let files = 0;
    let bytes = 0;
    if (opts.migrateFiles) {
      const before = await listTree(oldDir, locale);
      files = before.length;
      bytes = before.reduce((s, f) => s + f.size, 0);
      report({ phase: "moving", copiedBytes: 0, totalBytes: bytes }, true);
      if (strategy === "rename") {
        for (const name of await import_promises6.default.readdir(oldDir)) {
          try {
            deps.testHooks?.beforeCopyFile?.(name);
            import_node_fs8.default.renameSync(import_node_path12.default.join(oldDir, name), import_node_path12.default.join(target, name));
          } catch (e) {
            if (e.code === "EXDEV") throw new DataDirError("copy_failed", `EXDEV ${name}`, locale);
            throw new DataDirError("copy_failed", `${name}: ${e.code ?? e.message}`, locale);
          }
          renamed.push(name);
        }
        report({ phase: "moving", copiedBytes: bytes, totalBytes: bytes }, true);
        if (deps.testHooks?.afterCopy) await deps.testHooks.afterCopy(target);
        report({ phase: "verifying", message: fill(TEXT[locale].verifying, { done: formatBytes(bytes), total: formatBytes(bytes) }) }, true);
        const after = await listTree(target, locale);
        const a = before.map((f) => `${f.rel}\0${f.size}`).join("\n");
        const b = after.map((f) => `${f.rel}\0${f.size}`).join("\n");
        if (a !== b) throw new DataDirError("verify_failed", `files ${after.length}/${before.length}`, locale);
      } else {
        const source = [];
        let copied = 0;
        copiedInto = true;
        for (const f of before) {
          let sha;
          try {
            deps.testHooks?.beforeCopyFile?.(f.rel);
            sha = await copyHashed(import_node_path12.default.join(oldDir, f.rel), import_node_path12.default.join(target, f.rel));
          } catch (e) {
            throw new DataDirError("copy_failed", `${f.rel}: ${e.code ?? e.message}`, locale);
          }
          source.push({ rel: f.rel, size: f.size, sha256: sha });
          copied += f.size;
          report({ phase: "moving", copiedBytes: copied, totalBytes: bytes });
        }
        report({ phase: "moving", copiedBytes: bytes, totalBytes: bytes }, true);
        if (deps.testHooks?.afterCopy) await deps.testHooks.afterCopy(target);
        const again = await listTree(oldDir, locale);
        const changed = again.length !== before.length ? `files ${again.length}/${before.length}` : before.find((f, i) => f.rel !== again[i].rel || f.size !== again[i].size || f.mtimeMs !== again[i].mtimeMs)?.rel;
        if (changed) throw new DataDirError("source_changed", changed, locale);
        let verified2 = 0;
        report({ phase: "verifying", message: fill(TEXT[locale].verifying, { done: formatBytes(0), total: formatBytes(bytes) }) }, true);
        const dest = await buildManifest2(target, (n) => {
          verified2 += n;
          report({ phase: "verifying", message: fill(TEXT[locale].verifying, { done: formatBytes(verified2), total: formatBytes(bytes) }) });
        });
        const diff = compareManifests(source, dest);
        if (diff) throw new DataDirError("verify_failed", diff, locale);
      }
    }
    report({ phase: "config" }, true);
    try {
      markerCreated = !import_node_fs8.default.existsSync(import_node_path12.default.join(target, DATA_MARKER_FILE));
      writeMarker(target, deps.appVersion);
      configRaw = deps.readConfigRaw();
      configWritten = true;
      deps.writeConfig(target);
      try {
        writeUninstallPointer(deps.userDataDir, target);
      } catch (e) {
        log(`data-dir: uninstall pointer not written: ${e.message}`);
      }
    } catch (e) {
      if (e instanceof DataDirError) throw e;
      throw new DataDirError("switch_failed", e.message, locale);
    }
    report({ phase: "restarting" }, true);
    deps.setDataDir(target);
    if (stopped && wasAlive) {
      deps.startBackend();
      try {
        await deps.waitHealthy(deps.healthyTimeoutMs ?? 3e4);
      } catch (e) {
        try {
          await deps.stopWriters();
        } catch {
        }
        throw new DataDirError("restart_failed", e.message, locale);
      }
      deps.markRestartingFalse?.();
    }
    let oldRemoved = true;
    if (strategy === "copy" || strategy === "rename") {
      try {
        await import_promises6.default.rm(oldDir, { recursive: true, force: true, maxRetries: 3 });
      } catch (e) {
        oldRemoved = false;
        log(`data-dir: old directory not fully removed: ${e.message}`);
        try {
          writeMarker(oldDir, deps.appVersion, { retired: { at: (/* @__PURE__ */ new Date()).toISOString(), movedTo: target } });
        } catch {
        }
      }
    } else {
      oldRemoved = false;
    }
    if (deps.afterMigrate && (strategy === "copy" || strategy === "rename")) {
      try {
        await deps.afterMigrate({ oldDir, newDir: target, strategy });
      } catch (e) {
        log(`data-dir: after-migration step failed: ${e?.message ?? e}`);
      }
    }
    report({ phase: "done" }, true);
    log(`data-dir: migrated (${strategy}) ${files} files / ${bytes} bytes to the new directory`);
    return { ok: true, dataDir: target, strategy, files, bytes, oldRemoved };
  } catch (err) {
    const e = err instanceof DataDirError ? err : new DataDirError("copy_failed", err?.message ?? String(err), locale);
    log(`data-dir: migration failed (${e.code}): ${e.detail}`);
    try {
      await rollback();
    } catch (re) {
      log(`data-dir: rollback failed: ${re.message}`);
      report({ phase: "error", message: e.message }, true);
      throw Object.assign(e, { rollbackFailed: true });
    }
    report({ phase: "error", message: e.message }, true);
    throw e;
  }
}
async function adoptDataDir(deps, dir) {
  const locale = deps.locale ?? "zh";
  const real2 = realTargetPath(import_node_path12.default.resolve(dir));
  if ("problem" in real2) throw new DataDirError("target_invalid", TEXT[locale].problems[real2.problem], locale);
  const target = real2.path;
  const marker = readMarker(target);
  if (!marker || marker.retired || !import_node_fs8.default.existsSync(import_node_path12.default.join(target, SQLITE_FILE))) throw new DataDirError("not_a_data_dir", target, locale);
  const checked = realTargetProblem({ target, currentDir: deps.getDataDir(), userDataDir: deps.userDataDir, installDir: deps.installDir });
  if ("problem" in checked && checked.problem !== "inside_user_data") throw new DataDirError("target_invalid", TEXT[locale].problems[checked.problem], locale);
  if (!allowedDataDir(target)) throw new DataDirError("target_invalid", TEXT[locale].problems.other_install, locale);
  const oldDir = import_node_path12.default.resolve(deps.getDataDir());
  const wasAlive = deps.isBackendAlive();
  const raw = deps.readConfigRaw();
  if (wasAlive) {
    const r = await deps.stopWriters();
    if (!r.ok) {
      deps.startBackend();
      await deps.waitHealthy(deps.healthyTimeoutMs ?? 3e4);
      deps.markRestartingFalse?.();
      throw new DataDirError("writers_running", r.detail ?? "?", locale);
    }
  }
  try {
    deps.writeConfig(target);
    try {
      writeUninstallPointer(deps.userDataDir, target);
    } catch {
    }
    deps.setDataDir(target);
    if (wasAlive) {
      deps.startBackend();
      await deps.waitHealthy(deps.healthyTimeoutMs ?? 3e4);
      deps.markRestartingFalse?.();
    }
    return { ok: true, dataDir: target };
  } catch (e) {
    try {
      await deps.stopWriters();
    } catch {
    }
    deps.restoreConfigRaw(raw);
    deps.setDataDir(oldDir);
    if (wasAlive) {
      deps.startBackend();
      await deps.waitHealthy(deps.healthyTimeoutMs ?? 3e4);
      deps.markRestartingFalse?.();
    }
    throw new DataDirError("restart_failed", e.message, locale);
  }
}
var REPAIR_SKIP_DIRS = /* @__PURE__ */ new Set([".git", "node_modules"]);
function parseGitdirFile(text) {
  const m = /^gitdir:[ \t]*(.+?)[ \t]*$/m.exec(text.charCodeAt(0) === 65279 ? text.slice(1) : text);
  return m ? m[1] : null;
}
function commonDirOf(adminDir) {
  const parent = import_node_path12.default.dirname(adminDir);
  return import_node_path12.default.basename(parent).toLowerCase() === "worktrees" ? import_node_path12.default.dirname(parent) : null;
}
function defaultExec(file, args, opts) {
  return new Promise((resolve4) => {
    (0, import_node_child_process4.execFile)(file, args, { ...opts, encoding: "utf8", maxBuffer: 1024 * 1024 }, (err, _stdout, stderr) => {
      const exit = err ? err.code : 0;
      resolve4({ code: typeof exit === "number" ? exit : err ? -1 : 0, stderr: String(stderr || (err ? err.message : "")).slice(0, 500) });
    });
  });
}
async function repairMovedWorktrees(o) {
  const log = o.log ?? (() => {
  });
  const exec = o.execFileImpl ?? defaultExec;
  const maxDepth = o.maxDepth ?? 8;
  const newRoot = import_node_path12.default.resolve(o.dataDir);
  const oldRoot = o.oldDataDir ? import_node_path12.default.resolve(o.oldDataDir) : null;
  const result = { repos: [], orphaned: [] };
  const byRepo = /* @__PURE__ */ new Map();
  const remap = (p) => oldRoot && isInside(p, oldRoot) ? import_node_path12.default.join(newRoot, import_node_path12.default.relative(oldRoot, p)) : p;
  const visit = async (dir, depth) => {
    let entries;
    try {
      entries = await import_promises6.default.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    const dotGit = entries.find((e) => e.name === ".git");
    if (dotGit && dotGit.isFile()) {
      let text = "";
      try {
        text = await import_promises6.default.readFile(import_node_path12.default.join(dir, ".git"), "utf8");
      } catch {
        return;
      }
      const raw = parseGitdirFile(text);
      if (!raw) return;
      let admin = import_node_path12.default.resolve(dir, raw);
      let common = commonDirOf(admin);
      if (!common) return;
      if (!import_node_fs8.default.existsSync(common)) {
        admin = remap(admin);
        common = commonDirOf(admin);
      }
      if (!common || !import_node_fs8.default.existsSync(common)) {
        result.orphaned.push(dir);
        log("worktree repair: the repository of a moved worktree was not found");
        return;
      }
      const repo = import_node_path12.default.basename(common).toLowerCase() === ".git" ? import_node_path12.default.dirname(common) : common;
      const key = normPath(repo);
      const entry = byRepo.get(key) ?? { repo, worktrees: [] };
      entry.worktrees.push(dir);
      byRepo.set(key, entry);
      return;
    }
    if (depth >= maxDepth) return;
    for (const e of entries) {
      if (!e.isDirectory() || REPAIR_SKIP_DIRS.has(e.name)) continue;
      await visit(import_node_path12.default.join(dir, e.name), depth + 1);
    }
  };
  try {
    await visit(newRoot, 0);
  } catch (e) {
    log(`worktree repair: scan failed: ${e?.message ?? e}`);
  }
  for (const { repo, worktrees } of byRepo.values()) {
    let r;
    try {
      r = await exec(o.gitExe, ["-C", repo, "worktree", "repair", ...worktrees], { windowsHide: true, timeout: o.timeoutMs ?? 2e4, ...o.env ? { env: o.env } : {} });
    } catch (e) {
      r = { code: -1, stderr: String(e?.message ?? e) };
    }
    const ok = r.code === 0;
    result.repos.push({ repo, worktrees, ok, ...ok ? {} : { detail: r.stderr } });
    log(`worktree repair: ${worktrees.length} worktree(s) of one repository ${ok ? "repaired" : `failed (exit ${r.code}): ${r.stderr.split(/\r?\n/)[0] ?? ""}`}`);
  }
  return result;
}
var START_MIGRATION = "studio:start-migration";
var LIST_RETAINED = "studio:data-dir:retained";
var ADOPT_DATA_DIR = "studio:data-dir:adopt";
var listKey = (dir) => normPath(dir);
function registerDataDir(ctx) {
  let busy = false;
  let listed = /* @__PURE__ */ new Map();
  const guarded = async (event, fn) => {
    if (!ctx.isTrustedSender(event)) return { ok: false, error: "FORBIDDEN" };
    if (busy) return { ok: false, error: "BUSY" };
    busy = true;
    try {
      return await fn();
    } finally {
      busy = false;
    }
  };
  ctx.ipcMain.handle(START_MIGRATION, (event, raw) => guarded(event, async () => {
    const o = raw;
    if (!o || typeof o.targetDir !== "string" || typeof o.migrateFiles !== "boolean") throw new Error("invalid migration request");
    if (ctx.isPickedTarget && !ctx.isPickedTarget(o.targetDir)) return { ok: false, error: "NOT_PICKED" };
    await migrateDataDir(ctx.deps(), { targetDir: o.targetDir, migrateFiles: o.migrateFiles });
    return { ok: true };
  }));
  ctx.ipcMain.handle(LIST_RETAINED, (event) => guarded(event, async () => {
    const d = ctx.deps();
    const current2 = normPath(d.getDataDir());
    const dirs = (await findRetainedDataDirs({ userDataDir: d.userDataDir })).filter((r) => normPath(r.dir) !== current2);
    listed = new Map(dirs.map((r) => [import_node_crypto9.default.randomBytes(8).toString("hex"), r.dir]));
    const idOf = new Map([...listed].map(([id, dir]) => [dir, id]));
    return { ok: true, dirs: dirs.map((r) => ({ id: idOf.get(r.dir), dir: r.dir, createdAt: r.marker.createdAt, appVersion: r.marker.appVersion, hasDatabase: r.hasDatabase, bytes: r.bytes })) };
  }));
  ctx.ipcMain.handle(ADOPT_DATA_DIR, (event, dir) => guarded(event, async () => {
    if (typeof dir !== "string" || !dir) throw new Error("invalid folder");
    const chosen = listed.get(dir) ?? [...listed.values()].find((d) => listKey(d) === listKey(dir));
    if (!chosen) return { ok: false, error: "NOT_LISTED" };
    return adoptDataDir(ctx.deps(), chosen);
  }));
  return () => {
    for (const c of [START_MIGRATION, LIST_RETAINED, ADOPT_DATA_DIR]) ctx.ipcMain.removeHandler(c);
  };
}

export { ADOPT_DATA_DIR, DATA_MARKER_FILE, DATA_POINTER_FILE, DataDirError, LIST_RETAINED, REPAIR_SKIP_DIRS, SPACE_MARGIN_BYTES, SQLITE_FILE, START_MIGRATION, TEXT, USER_FOLDER_NAMES, adoptDataDir, buildManifest2, checkTarget, commonDirOf, compareManifests, copyHashed, defaultExec, emptyDir, ensureDataMarker, fill, findRetainedDataDirs, formatBytes, isFinderFile, isInside, listKey, listTree, markerRefusal, migrateDataDir, normPath, parseGitdirFile, readMarker, readUninstallPointer, realOrResolved, realTargetPath, realTargetProblem, registerDataDir, repairMovedWorktrees, sameVolume, sha256File, targetPathProblem, throttled, writeMarker, writeUninstallPointer };
