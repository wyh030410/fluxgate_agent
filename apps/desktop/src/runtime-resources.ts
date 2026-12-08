// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_child_process3 from "node:child_process";
import * as import_node_fs4 from "node:fs";
import * as import_promises4 from "node:fs/promises";
import * as import_node_path6 from "node:path";
import * as import_node_crypto6 from "node:crypto";
import { snapshotHelperLaunch } from "../../backend/src/workbench/runners/process-snapshot";
import { resolveWindowsKnownFolder } from "../../backend/src/workbench/known-folders";
/* ---- */
var READY_FILE = "runtime-ready.json";
var MANIFEST_VERSION = 2;
var RESOURCE_ITEMS = ["app.asar", "app.asar.unpacked", "frontend", "workspace-template", "bin"];
var SMALL_FILE_HASH_BYTES = 512 * 1024;
var HASH_CHUNK_BYTES = 1024 * 1024;
var YIELD_INTERVAL_MS = 16;
function getRawFs() {
  try {
    if (typeof require === "function") {
      const orig = require("original-fs");
      if (orig && typeof orig.lstatSync === "function" && orig.promises) return orig;
    }
  } catch {
  }
  return { ...import_node_fs4.default, promises: import_promises4.default };
}
function yieldEventLoop() {
  return new Promise((resolve4) => setImmediate(resolve4));
}
function isAsciiPath(value) {
  return !/[^\x00-\x7f]/.test(value);
}
async function hashFileAsync(raw, filePath, buffer, lastYield) {
  const hash = (0, import_node_crypto6.createHash)("sha256");
  const fh = await raw.promises.open(filePath, "r");
  try {
    let chunks = 0;
    for (; ; ) {
      const { bytesRead } = await fh.read(buffer, 0, buffer.length, null);
      if (bytesRead <= 0) break;
      hash.update(buffer.subarray(0, bytesRead));
      chunks++;
      const now = Date.now();
      if (chunks % 4 === 0 || now - lastYield.at >= YIELD_INTERVAL_MS) {
        lastYield.at = now;
        await yieldEventLoop();
      }
    }
  } finally {
    await fh.close();
  }
  return hash.digest("hex");
}
async function buildManifest(raw, resourcesPath) {
  const treeHash = (0, import_node_crypto6.createHash)("sha256");
  const buffer = Buffer.allocUnsafe(HASH_CHUNK_BYTES);
  const dirs = [];
  const entries = [];
  const lastYield = { at: Date.now() };
  const visit = async (relative2) => {
    const file = import_node_path6.default.join(resourcesPath, relative2);
    const stat4 = await raw.promises.lstat(file);
    if (stat4.isSymbolicLink()) throw new Error("Runtime resources must not contain links");
    if (stat4.isDirectory()) {
      dirs.push(relative2);
      treeHash.update(JSON.stringify(["directory", relative2]));
      const children = (await raw.promises.readdir(file)).sort();
      for (const child of children) {
        await visit(import_node_path6.default.join(relative2, child));
      }
    } else if (stat4.isFile()) {
      treeHash.update(JSON.stringify(["file", relative2, stat4.size]));
      const fileHash = (0, import_node_crypto6.createHash)("sha256");
      const fh = await raw.promises.open(file, "r");
      try {
        let chunks = 0;
        for (; ; ) {
          const { bytesRead } = await fh.read(buffer, 0, buffer.length, null);
          if (bytesRead <= 0) break;
          const slice = buffer.subarray(0, bytesRead);
          treeHash.update(slice);
          fileHash.update(slice);
          chunks++;
          const now = Date.now();
          if (chunks % 4 === 0 || now - lastYield.at >= YIELD_INTERVAL_MS) {
            lastYield.at = now;
            await yieldEventLoop();
          }
        }
      } finally {
        await fh.close();
      }
      entries.push({
        path: relative2,
        size: stat4.size,
        mtimeMs: stat4.mtimeMs,
        sha256: fileHash.digest("hex")
      });
    } else {
      throw new Error("Unexpected runtime resource type");
    }
  };
  for (const item of RESOURCE_ITEMS) await visit(item);
  return { signature: treeHash.digest("hex"), dirs, entries };
}
function isValidManifestEntry(entry) {
  if (!entry || typeof entry !== "object") return false;
  const e = entry;
  return typeof e.path === "string" && typeof e.size === "number" && Number.isInteger(e.size) && e.size >= 0 && typeof e.mtimeMs === "number" && Number.isFinite(e.mtimeMs) && typeof e.sha256 === "string" && /^[0-9a-f]{64}$/.test(e.sha256);
}
function parseMarker(rawJson) {
  try {
    const m = JSON.parse(rawJson);
    if (!m || m.v !== MANIFEST_VERSION || typeof m.version !== "string" || typeof m.signature !== "string") return null;
    if (!Array.isArray(m.dirs) || !m.dirs.every((d) => typeof d === "string")) return null;
    if (!Array.isArray(m.entries) || !m.entries.every(isValidManifestEntry)) return null;
    if (!Array.isArray(m.sourceEntries) || !m.sourceEntries.every(isValidManifestEntry)) return null;
    return m;
  } catch {
    return null;
  }
}
async function verifyTreeAgainstManifest(raw, rootDir, expectedDirs, expectedEntries) {
  try {
    const rootStat = await raw.promises.lstat(rootDir);
    if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) return false;
    const actualDirs = [];
    const actualFiles = [];
    const lastYield = { at: Date.now() };
    const walk = async (relative2) => {
      const absPath = import_node_path6.default.join(rootDir, relative2);
      const stat4 = await raw.promises.lstat(absPath);
      if (stat4.isSymbolicLink()) return false;
      if (stat4.isDirectory()) {
        actualDirs.push(relative2);
        const children = (await raw.promises.readdir(absPath)).sort();
        for (const child of children) {
          if (!await walk(import_node_path6.default.join(relative2, child))) return false;
        }
        return true;
      }
      if (stat4.isFile()) {
        actualFiles.push({ path: relative2, absPath, size: stat4.size, mtimeMs: stat4.mtimeMs });
        return true;
      }
      return false;
    };
    for (const item of RESOURCE_ITEMS) {
      if (!await walk(item)) return false;
    }
    if (actualDirs.length !== expectedDirs.length) return false;
    for (let i = 0; i < actualDirs.length; i++) {
      if (actualDirs[i] !== expectedDirs[i]) return false;
    }
    if (actualFiles.length !== expectedEntries.length) return false;
    for (let i = 0; i < actualFiles.length; i++) {
      if (actualFiles[i].path !== expectedEntries[i].path) return false;
      if (actualFiles[i].size !== expectedEntries[i].size) return false;
    }
    let buffer = null;
    for (let i = 0; i < actualFiles.length; i++) {
      const actual = actualFiles[i];
      const expected = expectedEntries[i];
      const mustHash = actual.size <= SMALL_FILE_HASH_BYTES || Math.abs(actual.mtimeMs - expected.mtimeMs) >= 1;
      if (mustHash) {
        buffer ??= Buffer.allocUnsafe(HASH_CHUNK_BYTES);
        const digest = await hashFileAsync(raw, actual.absPath, buffer, lastYield);
        if (digest !== expected.sha256) return false;
      }
      const now = Date.now();
      if (now - lastYield.at >= YIELD_INTERVAL_MS) {
        lastYield.at = now;
        await yieldEventLoop();
      }
    }
    return true;
  } catch {
    return false;
  }
}
async function ready(raw, resourcesPath, directory, version, expectedSignature) {
  try {
    const marker = parseMarker(await raw.promises.readFile(import_node_path6.default.join(directory, READY_FILE), "utf8"));
    if (!marker || marker.version !== version) return false;
    if (expectedSignature !== void 0 && marker.signature !== expectedSignature) return false;
    if (!await verifyTreeAgainstManifest(raw, resourcesPath, marker.dirs, marker.sourceEntries)) return false;
    return await verifyTreeAgainstManifest(raw, directory, marker.dirs, marker.entries);
  } catch {
    return false;
  }
}
async function copyTree(raw, source, destination, lastYield) {
  const stat4 = await raw.promises.lstat(source);
  if (stat4.isSymbolicLink()) throw new Error("Runtime resources must not contain links");
  if (stat4.isDirectory()) {
    await raw.promises.mkdir(destination, { recursive: true });
    const children = (await raw.promises.readdir(source)).sort();
    for (const child of children) {
      await copyTree(raw, import_node_path6.default.join(source, child), import_node_path6.default.join(destination, child), lastYield);
    }
  } else if (stat4.isFile()) {
    await raw.promises.mkdir(import_node_path6.default.dirname(destination), { recursive: true });
    await raw.promises.copyFile(source, destination);
    const now = Date.now();
    if (now - lastYield.at >= YIELD_INTERVAL_MS) {
      lastYield.at = now;
      await yieldEventLoop();
    }
  } else {
    throw new Error("Unexpected runtime resource type");
  }
}
async function copyResources(raw, resourcesPath, target, log) {
  const lastYield = { at: Date.now() };
  for (const item of RESOURCE_ITEMS) {
    const source = import_node_path6.default.join(resourcesPath, item);
    const destination = import_node_path6.default.join(target, item);
    let exists2 = true;
    try {
      await raw.promises.lstat(source);
    } catch {
      exists2 = false;
    }
    if (!exists2) throw new Error(`\u5B89\u88C5\u8D44\u6E90\u7F3A\u5931\uFF1A${item}`);
    log?.(`runtime staging: copying ${item}`);
    await copyTree(raw, source, destination, lastYield);
  }
}
async function publishResources(raw, resourcesPath, temporary, directory, signature, version) {
  const lock = `${directory}.publish-lock`;
  const deadline = Date.now() + 3e4;
  let fh;
  for (; ; ) {
    try {
      fh = await raw.promises.open(lock, "wx");
      break;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (await ready(raw, resourcesPath, directory, version, signature)) return;
      if (Date.now() >= deadline) throw new Error("Runtime resource publication lock timed out");
      await new Promise((resolve4) => setTimeout(resolve4, 25));
    }
  }
  try {
    if (await ready(raw, resourcesPath, directory, version, signature)) return;
    await raw.promises.rm(directory, { recursive: true, force: true });
    try {
      await raw.promises.rename(temporary, directory);
    } catch (error) {
      if (!await ready(raw, resourcesPath, directory, version, signature)) throw error;
    }
  } finally {
    await fh.close();
    await raw.promises.rm(lock, { force: true });
  }
}
async function stageRuntimeResources(resourcesPath, options) {
  const raw = getRawFs();
  const identity = (0, import_node_crypto6.createHash)("sha256").update(`${resourcesPath}\0${options.userDataDir}`).digest("hex").slice(0, 16);
  const candidates = [import_node_path6.default.join(options.localAppDataDir, "FluxgateDramaStudio", "runtime")].filter(isAsciiPath);
  let lastError = null;
  for (const base of candidates) {
    const directory = import_node_path6.default.join(base, `resources-${identity}`);
    const temporary = `${directory}.tmp-${process.pid}-${(0, import_node_crypto6.randomUUID)()}`;
    let temporaryCreated = false;
    try {
      for (let current2 = directory; ; current2 = import_node_path6.default.dirname(current2)) {
        try {
          if ((await raw.promises.lstat(current2)).isSymbolicLink()) throw new Error("Runtime cache path contains a link");
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
        if (import_node_path6.default.dirname(current2) === current2) break;
      }
      options.log?.("runtime staging: checking cache");
      if (await ready(raw, resourcesPath, directory, options.version)) {
        options.log?.("runtime staging: cache hit");
        return directory;
      }
      options.log?.("runtime staging: computing source manifest");
      const sourceManifest = await buildManifest(raw, resourcesPath);
      await raw.promises.mkdir(base, { recursive: true });
      await raw.promises.mkdir(temporary);
      temporaryCreated = true;
      await copyResources(raw, resourcesPath, temporary, options.log);
      options.log?.("runtime staging: verifying copy");
      const copyManifest = await buildManifest(raw, temporary);
      if (copyManifest.signature !== sourceManifest.signature) throw new Error("Runtime resource copy hash mismatch");
      const marker = {
        v: MANIFEST_VERSION,
        version: options.version,
        signature: sourceManifest.signature,
        dirs: copyManifest.dirs,
        entries: copyManifest.entries,
        sourceEntries: sourceManifest.entries
      };
      await raw.promises.writeFile(import_node_path6.default.join(temporary, READY_FILE), JSON.stringify(marker));
      options.log?.("runtime staging: publishing atomically");
      await publishResources(raw, resourcesPath, temporary, directory, sourceManifest.signature, options.version);
      return directory;
    } catch (error) {
      lastError = error;
      options.log?.(`ASCII runtime staging failed at ${base}: ${error.message}`);
    } finally {
      if (temporaryCreated) await raw.promises.rm(temporary, { recursive: true, force: true });
    }
  }
  throw new Error(`\u4E2D\u6587\u5B89\u88C5\u8DEF\u5F84\u517C\u5BB9\u8D44\u6E90\u51C6\u5907\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u78C1\u76D8\u7A7A\u95F4\u548C\u76EE\u5F55\u6743\u9650\uFF1A${lastError?.message || "\u65E0\u53EF\u7528 ASCII \u76EE\u5F55"}`);
}
var SHORT_PATH_ENV = "FLUXGATE_SHORTPATH_DIR";
var SHORT_PATH_SCRIPT = "$ErrorActionPreference='Stop'; $d=$env:" + SHORT_PATH_ENV + "; if([string]::IsNullOrEmpty($d)){exit 3}; $short=(New-Object -ComObject Scripting.FileSystemObject).GetFolder($d).ShortPath; if([string]::IsNullOrWhiteSpace($short)){exit 2}; [Console]::Out.Write($short); exit 0";
function windowsShortPath(directory, o = {}) {
  const env = o.env ?? process.env;
  const launch = snapshotHelperLaunch(env);
  return new Promise((resolve4) => {
    let out = "";
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve4(value);
    };
    let child;
    try {
      child = (o.spawnImpl ?? import_node_child_process3.spawn)(launch.command, launch.args, {
        env: { ...env, [SHORT_PATH_ENV]: directory },
        windowsHide: true,
        stdio: ["pipe", "pipe", "pipe"]
      });
    } catch {
      resolve4(null);
      return;
    }
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
      }
      done(null);
    }, o.timeoutMs ?? 5e3);
    child.on("error", () => done(null));
    child.stdout.on("data", (chunk) => {
      if (out.length < 64 * 1024) out += String(chunk);
    });
    child.stderr.on("data", () => {
    });
    child.on("exit", (code) => {
      const short = out.trim();
      const raw = getRawFs();
      done(code === 0 && short && isAsciiPath(short) && raw.existsSync(o.resourceDirectory === false ? short : import_node_path6.default.join(short, "app.asar")) ? short : null);
    });
    child.stdin.on("error", () => {
    });
    child.stdin.write(`${SHORT_PATH_SCRIPT}
`);
    child.stdin.end();
  });
}
async function resolveRuntimeResources(resourcesPath, options) {
  if (options.platform !== "win32" || isAsciiPath(resourcesPath)) return resourcesPath;
  options.log?.("non-ASCII install path: resolving Windows short path");
  const short = await windowsShortPath(resourcesPath);
  if (short) {
    options.log?.(`non-ASCII install path: using Windows short resources path ${short}`);
    return short;
  }
  options.log?.("non-ASCII install path: short path unavailable, staging runtime resources");
  const local = options.localAppDataDir ?? await resolveWindowsKnownFolder("localAppData");
  const localAppDataDir = isAsciiPath(local) ? local : await windowsShortPath(local, { resourceDirectory: false });
  if (!localAppDataDir) throw new Error("LocalAppData has no usable ASCII path for runtime resources");
  const staged = await stageRuntimeResources(resourcesPath, { ...options, localAppDataDir });
  options.log?.(`non-ASCII install path: using staged resources ${staged}`);
  return staged;
}

export { HASH_CHUNK_BYTES, MANIFEST_VERSION, READY_FILE, RESOURCE_ITEMS, SHORT_PATH_ENV, SHORT_PATH_SCRIPT, SMALL_FILE_HASH_BYTES, YIELD_INTERVAL_MS, buildManifest, copyResources, copyTree, getRawFs, hashFileAsync, isAsciiPath, isValidManifestEntry, parseMarker, publishResources, ready, resolveRuntimeResources, stageRuntimeResources, verifyTreeAgainstManifest, windowsShortPath, yieldEventLoop };
