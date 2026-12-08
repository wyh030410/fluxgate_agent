// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getGatewayBase } from "../integration/fluxgate";
import { getCacheLimitOverride } from "./asset-cache-limit-override";
import { sha256 } from "./copilot/targets";
import { DATA_ROOT } from "../utils/paths";

import fsp3 from "node:fs/promises";
import path18 from "node:path";
import crypto5 from "node:crypto";
import { and, asc, eq } from "drizzle-orm";

/* ---- */
var MAX_IMAGE_BYTES = 10 * 1024 * 1024, MAX_GLB_BYTES = 20 * 1024 * 1024, DEFAULT_CACHE_LIMIT_BYTES = 2 * 1024 * 1024 * 1024, MIN_CACHE_LIMIT_BYTES = 200 * 1024 * 1024, SETTINGS_KEY = "asset-cache-limit", ACCESS_FLUSH_INTERVAL_MS = 6e4, MIME_TO_EXT = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "model/gltf-binary": "glb"
}, CACHE_ROOT = path18.join(DATA_ROOT, "static", "asset-cache"), LIBRARY_KEY_RE = /^[a-zA-Z0-9_-]{1,32}$/, SHA256_RE = /^[a-f0-9]{64}$/;
function isValidLibraryKey(key) {
  return LIBRARY_KEY_RE.test(key);
}
function cacheDir(library) {
  if (!isValidLibraryKey(library)) throw new Error(`\u975E\u6CD5 library key: ${library}`);
  return path18.join(CACHE_ROOT, library);
}
function cacheSubdir(library, sha2566) {
  if (!SHA256_RE.test(sha2566)) throw new Error(`\u975E\u6CD5 sha256: ${sha2566}`);
  return path18.join(cacheDir(library), sha2566.slice(0, 2));
}
function cacheRelPath(library, sha2566, ext) {
  return `static/asset-cache/${library}/${sha2566.slice(0, 2)}/${sha2566}.${ext}`;
}
function cacheAbsPath(library, sha2566, ext) {
  return path18.join(cacheSubdir(library, sha2566), `${sha2566}.${ext}`);
}
function sniffAssetMagic(buf) {
  return buf.length < 4 ? null : buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71 ? { mime: "image/png", ext: "png" } : buf[0] === 255 && buf[1] === 216 && buf[2] === 255 ? { mime: "image/jpeg", ext: "jpg" } : buf.length >= 12 && buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP" ? { mime: "image/webp", ext: "webp" } : buf.length >= 4 && buf.subarray(0, 4).toString("latin1") === "glTF" ? { mime: "model/gltf-binary", ext: "glb" } : null;
}
function getCacheLimitBytes() {
  let ov2 = getCacheLimitOverride();
  if (ov2 >= 0) return ov2;
  try {
    let row = db.select({ settings: schema_exports.appSettings.value }).from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, SETTINGS_KEY)).get();
    if (row?.settings) {
      let v10 = Number(row.settings);
      if (!isNaN(v10) && v10 >= MIN_CACHE_LIMIT_BYTES) return v10;
    }
  } catch {
  }
  return DEFAULT_CACHE_LIMIT_BYTES;
}
function getCacheLimitMB() {
  return Math.round(getCacheLimitBytes() / 1024 / 1024);
}
function setCacheLimitMB(mb2) {
  let bytes = mb2 * 1024 * 1024;
  if (bytes < MIN_CACHE_LIMIT_BYTES) throw new Error(`cache limit \u6700\u5C0F ${MIN_CACHE_LIMIT_BYTES / 1024 / 1024} MB`);
  let now5 = (/* @__PURE__ */ new Date()).toISOString();
  return db.insert(schema_exports.appSettings).values({ key: SETTINGS_KEY, value: String(bytes), updatedAt: now5 }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value: String(bytes), updatedAt: now5 } }).run(), mb2;
}
var pendingAccess = /* @__PURE__ */ new Map(), flushTimer = null;
function touchAccess(library, sha2566) {
  let key = `${library}/${sha2566}`;
  pendingAccess.set(key, { library, sha256: sha2566, ts: (/* @__PURE__ */ new Date()).toISOString() });
}
function flushAccessLog() {
  if (!pendingAccess.size) return;
  let entries = Array.from(pendingAccess.values());
  pendingAccess.clear();
  try {
    db.transaction(() => {
      for (let { library, sha256: sha2566, ts: ts2 } of entries)
        db.update(schema_exports.assetCacheLru).set({ lastAccessAt: ts2 }).where(and(eq(schema_exports.assetCacheLru.sha256, sha2566), eq(schema_exports.assetCacheLru.library, library))).run();
    });
  } catch (err) {
    console.warn("[AssetCache] LRU flush failed:", err.message);
  }
}
function startCacheLruFlusher() {
  flushTimer || (flushTimer = setInterval(flushAccessLog, ACCESS_FLUSH_INTERVAL_MS));
}
async function getCurrentCacheSize() {
  return db.select({ fileSize: schema_exports.assetCacheLru.fileSize }).from(schema_exports.assetCacheLru).all().reduce((sum2, r) => sum2 + (r.fileSize ?? 0), 0);
}
async function evictLruUntilFits(neededBytes) {
  let limit = getCacheLimitBytes(), current = await getCurrentCacheSize();
  if (current + neededBytes <= limit) return;
  let rows = db.select().from(schema_exports.assetCacheLru).orderBy(asc(schema_exports.assetCacheLru.lastAccessAt)).all();
  for (let row of rows) {
    if (current + neededBytes <= limit) break;
    try {
      await fsp3.rm(row.filePath, { force: !0 });
    } catch {
    }
    db.delete(schema_exports.assetCacheLru).where(and(eq(schema_exports.assetCacheLru.sha256, row.sha256), eq(schema_exports.assetCacheLru.library, row.library))).run(), current -= row.fileSize ?? 0;
  }
}
var inFlight3 = /* @__PURE__ */ new Map();
async function downloadAssetFile(library, sha2566, baseUrls, declaredMime) {
  let maxBytes = declaredMime === "model/gltf-binary" ? MAX_GLB_BYTES : MAX_IMAGE_BYTES, ext = MIME_TO_EXT[declaredMime];
  if (!ext) throw new Error(`\u4E0D\u652F\u6301\u7684 MIME \u7C7B\u578B: ${declaredMime}`);
  let pathSegment = `${library}/${sha2566.slice(0, 2)}/${sha2566}.${ext}`, allowedOrigins = getAllowedDownloadOrigins(baseUrls), lastErr = null;
  for (let base7 of baseUrls) {
    let url2 = `${base7.replace(/\/+$/, "")}/${pathSegment}`;
    try {
      let parsed = new URL(url2);
      if (parsed.protocol !== "https:" && !allowedOrigins.has(parsed.origin))
        throw new Error("URL \u534F\u8BAE\u4E0D\u88AB\u5141\u8BB8");
      let data = await boundedFetch(url2, maxBytes), magic = sniffAssetMagic(data);
      if (!magic) throw new Error("\u6587\u4EF6\u9B54\u6570\u65E0\u6548\uFF08\u975E\u56FE\u7247/glb\uFF09");
      if (magic.mime !== declaredMime) throw new Error(`\u6587\u4EF6\u7C7B\u578B\u4E0D\u5339\u914D\uFF1A\u671F\u671B ${declaredMime}\uFF0C\u5B9E\u9645 ${magic.mime}`);
      if (crypto5.createHash("sha256").update(data).digest("hex") !== sha2566) throw new Error("sha256 \u6821\u9A8C\u5931\u8D25");
      await evictLruUntilFits(data.byteLength);
      let absPath = cacheAbsPath(library, sha2566, ext), tmpPath = `${absPath}.${crypto5.randomUUID()}.tmp`;
      await fsp3.mkdir(path18.dirname(absPath), { recursive: !0 });
      try {
        await fsp3.writeFile(tmpPath, data), await fsp3.rename(tmpPath, absPath);
      } finally {
        await fsp3.rm(tmpPath, { force: !0 }).catch(() => {
        });
      }
      let now5 = (/* @__PURE__ */ new Date()).toISOString();
      return db.insert(schema_exports.assetCacheLru).values({
        sha256: sha2566,
        library,
        filePath: absPath,
        fileSize: data.byteLength,
        lastAccessAt: now5
      }).onConflictDoUpdate({
        target: [schema_exports.assetCacheLru.sha256, schema_exports.assetCacheLru.library],
        set: { filePath: absPath, fileSize: data.byteLength, lastAccessAt: now5 }
      }).run(), cacheRelPath(library, sha2566, ext);
    } catch (err) {
      lastErr = err, console.warn(`[AssetCache] \u4E0B\u8F7D\u5931\u8D25 ${url2}:`, err.message);
    }
  }
  throw lastErr ?? new Error("\u6240\u6709 base_url \u90FD\u5931\u8D25");
}
function getAllowedDownloadOrigins(baseUrls) {
  let origins = /* @__PURE__ */ new Set();
  origins.add(getGatewayBase().replace(/\/+$/, ""));
  for (let u2 of baseUrls)
    try {
      origins.add(new URL(u2).origin);
    } catch {
    }
  return origins;
}
async function boundedFetch(url2, maxBytes) {
  let res = await fetch(url2, {
    redirect: "manual",
    signal: AbortSignal.timeout(6e4)
  });
  if (res.type === "opaqueredirect" || res.status >= 300 && res.status < 400)
    throw await res.body?.cancel().catch(() => {
    }), new Error("\u670D\u52A1\u5668\u8FD4\u56DE\u4E86\u91CD\u5B9A\u5411\uFF0C\u62D2\u7EDD\u8DDF\u968F");
  if (!res.ok)
    throw await res.body?.cancel().catch(() => {
    }), new Error(`HTTP ${res.status}`);
  if (!res.body) throw new Error("\u54CD\u5E94\u4F53\u4E3A\u7A7A");
  let cl2 = Number(res.headers.get("content-length") ?? "");
  if (!isNaN(cl2) && cl2 > maxBytes)
    throw await res.body.cancel().catch(() => {
    }), new Error(`\u6587\u4EF6\u5927\u5C0F\u8D85\u51FA\u9650\u5236\uFF08Content-Length: ${cl2}\uFF09`);
  let reader = res.body.getReader(), parts = [], size2 = 0;
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      if (size2 += value.byteLength, size2 > maxBytes)
        throw await reader.cancel().catch(() => {
        }), new Error("\u6587\u4EF6\u5927\u5C0F\u8D85\u51FA\u9650\u5236");
      parts.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(parts);
}
async function getOrFetchCacheFile(library, sha2566, baseUrls, declaredMime) {
  if (!isValidLibraryKey(library)) throw new Error("\u975E\u6CD5 library key");
  if (!SHA256_RE.test(sha2566)) throw new Error("\u975E\u6CD5 sha256");
  let ext = MIME_TO_EXT[declaredMime];
  if (ext) {
    let absPath = cacheAbsPath(library, sha2566, ext);
    try {
      let stat3 = await fsp3.stat(absPath);
      if (stat3.isFile() && stat3.size > 0)
        return touchAccess(library, sha2566), cacheRelPath(library, sha2566, ext);
    } catch {
    }
  } else
    for (let [, e10] of Object.entries(MIME_TO_EXT)) {
      let absPath = cacheAbsPath(library, sha2566, e10);
      try {
        let stat3 = await fsp3.stat(absPath);
        if (stat3.isFile() && stat3.size > 0)
          return touchAccess(library, sha2566), cacheRelPath(library, sha2566, e10);
      } catch {
      }
    }
  let key = `${library}/${sha2566}`, existing = inFlight3.get(key);
  if (existing) return existing;
  let promise2 = downloadAssetFile(library, sha2566, baseUrls, declaredMime).finally(() => {
    inFlight3.delete(key);
  });
  return inFlight3.set(key, promise2), promise2;
}
async function readCacheFile(library, sha2566) {
  if (!isValidLibraryKey(library) || !SHA256_RE.test(sha2566)) return null;
  for (let [mime, ext] of Object.entries(MIME_TO_EXT)) {
    let absPath = cacheAbsPath(library, sha2566, ext);
    try {
      let data = await fsp3.readFile(absPath);
      if (data.byteLength > 0)
        return touchAccess(library, sha2566), { data, mime, relPath: cacheRelPath(library, sha2566, ext) };
    } catch {
    }
  }
  return null;
}
async function deleteCachedFile(library, sha2566) {
  if (!(!isValidLibraryKey(library) || !SHA256_RE.test(sha2566))) {
    for (let [, ext] of Object.entries(MIME_TO_EXT)) {
      let absPath = cacheAbsPath(library, sha2566, ext);
      await fsp3.rm(absPath, { force: !0 }).catch(() => {
      });
    }
    db.delete(schema_exports.assetCacheLru).where(and(eq(schema_exports.assetCacheLru.sha256, sha2566), eq(schema_exports.assetCacheLru.library, library))).run();
  }
}
async function clearCache() {
  await fsp3.rm(CACHE_ROOT, { recursive: !0, force: !0 }).catch(() => {
  }), db.delete(schema_exports.assetCacheLru).run(), pendingAccess.clear();
}
async function getCacheStats() {
  flushAccessLog();
  let rows = db.select({ fileSize: schema_exports.assetCacheLru.fileSize }).from(schema_exports.assetCacheLru).all();
  return { sizeBytes: rows.reduce((s, r) => s + (r.fileSize ?? 0), 0), fileCount: rows.length, limitBytes: getCacheLimitBytes() };
}

export { ACCESS_FLUSH_INTERVAL_MS, CACHE_ROOT, DEFAULT_CACHE_LIMIT_BYTES, LIBRARY_KEY_RE, MAX_GLB_BYTES, MAX_IMAGE_BYTES, MIME_TO_EXT, MIN_CACHE_LIMIT_BYTES, SETTINGS_KEY, SHA256_RE, boundedFetch, cacheAbsPath, cacheDir, cacheRelPath, cacheSubdir, clearCache, deleteCachedFile, downloadAssetFile, evictLruUntilFits, flushAccessLog, flushTimer, getAllowedDownloadOrigins, getCacheLimitBytes, getCacheLimitMB, getCacheStats, getCurrentCacheSize, getOrFetchCacheFile, inFlight3, isValidLibraryKey, pendingAccess, readCacheFile, setCacheLimitMB, sniffAssetMagic, startCacheLruFlusher, touchAccess };
