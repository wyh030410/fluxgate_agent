// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getStudioClientHeaders } from "../integration/client-identity";
import { getGatewayBase, isLoggedIn } from "../integration/fluxgate";
// Platform asset-library sync belonged to the removed "studio" (media) client kind.
const PLATFORM_MEDIA_ASSETS_ENABLED = false;
import { deleteCachedFile } from "./asset-cache";
import { isProviderLocked } from "../utils/provider-lock";
import { eq } from "drizzle-orm";

/* ---- */
var LIBRARY_KEYS = ["people", "clothing", "pose", "templates", "props3d"], MAX_INDEX_BYTES = 5 * 1024 * 1024, SYNC_INTERVAL_MS = 360 * 60 * 1e3, STARTUP_DELAY_MS = 3e3, syncPromise = null, syncTimer = null;
function ensureLibrarySeeds() {
  let existing = db.select({ key: schema_exports.assetLibraries.key }).from(schema_exports.assetLibraries).all(), existingKeys = new Set(existing.map((r) => r.key));
  for (let key of LIBRARY_KEYS)
    existingKeys.has(key) || db.insert(schema_exports.assetLibraries).values({
      key,
      name: key,
      enabled: 0,
      indexVersion: 0,
      baseUrls: "[]"
    }).run();
}
async function boundedFetch2(url2, maxBytes, options4 = {}) {
  let allowedOrigins = getAllowedOrigins(), parsed = new URL(url2);
  if (parsed.protocol !== "https:" && !allowedOrigins.has(parsed.origin))
    throw new Error(`URL \u534F\u8BAE\u4E0D\u88AB\u5141\u8BB8: ${url2}`);
  if (!allowedOrigins.has(parsed.origin) && !isProviderLocked())
    throw new Error(`URL \u6765\u6E90\u4E0D\u5728\u8BB8\u53EF\u5217\u8868: ${url2}`);
  let res = await fetch(url2, {
    ...options4,
    redirect: "manual",
    // 不跟随重定向
    signal: AbortSignal.timeout(3e4)
  });
  if (res.status === 304) return Buffer.alloc(0);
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
    }), new Error("\u54CD\u5E94\u4F53\u8D85\u51FA\u5927\u5C0F\u9650\u5236");
  let reader = res.body.getReader(), parts = [], size2 = 0;
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      if (size2 += value.byteLength, size2 > maxBytes)
        throw await reader.cancel().catch(() => {
        }), new Error("\u54CD\u5E94\u4F53\u8D85\u51FA\u5927\u5C0F\u9650\u5236");
      parts.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(parts);
}
function getAllowedOrigins() {
  let base7 = getGatewayBase().replace(/\/+$/, "");
  return /* @__PURE__ */ new Set([base7]);
}
function makeHeaders(extraEtag) {
  // Claude-only build: asset libraries were fetched with the removed "studio" (media) platform
  // key. The studio_claude key must not be sent here, so there is no key; runSync() is a no-op.
  let key = null;
  if (!key) throw new Error("\u672A\u83B7\u53D6\u5230\u5E73\u53F0 key");
  let h = {
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    ...getStudioClientHeaders()
  };
  return extraEtag && (h["If-None-Match"] = extraEtag), h;
}
async function fetchLibraries(etag) {
  let url2 = `${getGatewayBase().replace(/\/+$/, "")}/studio/v1/assets/libraries`, headers = makeHeaders(etag ?? void 0), res = await fetch(url2, {
    headers,
    redirect: "manual",
    signal: AbortSignal.timeout(2e4)
  });
  if (res.status === 304)
    return await res.body?.cancel().catch(() => {
    }), { list: [], etag, notModified: !0 };
  if (res.type === "opaqueredirect" || res.status >= 300 && res.status < 400)
    throw await res.body?.cancel().catch(() => {
    }), new Error("\u670D\u52A1\u5668\u8FD4\u56DE\u4E86\u91CD\u5B9A\u5411\uFF0C\u62D2\u7EDD\u8DDF\u968F");
  if (!res.ok)
    throw await res.body?.cancel().catch(() => {
    }), new Error(`HTTP ${res.status}`);
  let newEtag = res.headers.get("etag"), cl2 = Number(res.headers.get("content-length") ?? "");
  if (!isNaN(cl2) && cl2 > MAX_INDEX_BYTES)
    throw await res.body?.cancel().catch(() => {
    }), new Error("\u5E93\u5217\u8868\u54CD\u5E94\u8D85\u51FA\u5927\u5C0F\u9650\u5236");
  if (!res.body) throw new Error("\u54CD\u5E94\u4F53\u4E3A\u7A7A");
  let reader = res.body.getReader(), parts = [], size2 = 0;
  try {
    for (; ; ) {
      let { done, value } = await reader.read();
      if (done) break;
      if (size2 += value.byteLength, size2 > MAX_INDEX_BYTES)
        throw await reader.cancel().catch(() => {
        }), new Error("\u5E93\u5217\u8868\u54CD\u5E94\u8D85\u51FA\u5927\u5C0F\u9650\u5236");
      parts.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  let text9 = Buffer.concat(parts).toString("utf8"), data = JSON.parse(text9);
  return { list: Array.isArray(data.libraries) ? data.libraries : [], etag: newEtag, notModified: !1 };
}
async function fetchLibraryIndex(libraryKey, since, _baseUrls) {
  let url2 = `${getGatewayBase().replace(/\/+$/, "")}/studio/v1/assets/${encodeURIComponent(libraryKey)}/index?since=${since}`, headers = makeHeaders(), buf = await boundedFetch2(url2, MAX_INDEX_BYTES, { headers });
  return JSON.parse(buf.toString("utf8"));
}
function normalizeText(s) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}
function applyIndex(libraryKey, data, baseUrls) {
  let filesToDelete = [];
  db.transaction(() => {
    let now5 = (/* @__PURE__ */ new Date()).toISOString();
    for (let src of data.sources) {
      let existing = db.select({ id: schema_exports.assetSources.id, library: schema_exports.assetSources.library }).from(schema_exports.assetSources).where(eq(schema_exports.assetSources.id, src.id)).get();
      if (existing && existing.library !== libraryKey) {
        console.warn(`[asset-sync] source ${src.id} belongs to library "${existing.library}", ignored for "${libraryKey}"`);
        continue;
      }
      existing ? db.update(schema_exports.assetSources).set({
        name: src.name,
        originUrl: src.origin_url ?? "",
        license: src.license ?? "",
        attribution: src.attribution ?? "",
        status: src.status ?? "active",
        withdrawnReason: src.withdrawn_reason ?? null
      }).where(eq(schema_exports.assetSources.id, src.id)).run() : db.insert(schema_exports.assetSources).values({
        id: src.id,
        library: libraryKey,
        name: src.name,
        originUrl: src.origin_url ?? "",
        license: src.license ?? "",
        attribution: src.attribution ?? "",
        status: src.status ?? "active",
        withdrawnReason: src.withdrawn_reason ?? null
      }).run();
    }
    if (data.full) {
      let oldItems = db.select({ id: schema_exports.assetItems.id, files: schema_exports.assetItems.files }).from(schema_exports.assetItems).where(eq(schema_exports.assetItems.library, libraryKey)).all(), newItemIds = new Set(data.items.map((i) => i.id));
      for (let item of oldItems)
        filesToDelete.push(item.files), newItemIds.has(item.id) || db.insert(schema_exports.assetItemTombstones).values({
          id: item.id,
          library: libraryKey,
          removedAt: now5
        }).onConflictDoUpdate({
          target: schema_exports.assetItemTombstones.id,
          set: { removedAt: now5 }
        }).run();
      db.delete(schema_exports.assetItems).where(eq(schema_exports.assetItems.library, libraryKey)).run();
    }
    for (let item of data.items) {
      let title2 = item.title ?? "";
      db.insert(schema_exports.assetItems).values({
        id: item.id,
        library: libraryKey,
        sourceId: item.source_id,
        title: title2,
        titleNorm: normalizeText(title2),
        category: item.category ?? "",
        tags: JSON.stringify(item.tags ?? []),
        sort: item.sort ?? 0,
        files: JSON.stringify(item.files ?? []),
        meta: JSON.stringify(item.meta ?? {}),
        status: "live"
      }).onConflictDoUpdate({
        target: schema_exports.assetItems.id,
        set: {
          sourceId: item.source_id,
          title: title2,
          titleNorm: normalizeText(title2),
          category: item.category ?? "",
          tags: JSON.stringify(item.tags ?? []),
          sort: item.sort ?? 0,
          files: JSON.stringify(item.files ?? []),
          meta: JSON.stringify(item.meta ?? {}),
          status: "live"
        }
      }).run(), db.delete(schema_exports.assetItemTombstones).where(eq(schema_exports.assetItemTombstones.id, item.id)).run();
    }
    if (!data.full && data.removed_item_ids?.length)
      for (let id of data.removed_item_ids) {
        let existing = db.select({ files: schema_exports.assetItems.files }).from(schema_exports.assetItems).where(eq(schema_exports.assetItems.id, id)).get();
        existing && filesToDelete.push(existing.files), db.delete(schema_exports.assetItems).where(eq(schema_exports.assetItems.id, id)).run(), db.insert(schema_exports.assetItemTombstones).values({
          id,
          library: libraryKey,
          removedAt: now5
        }).onConflictDoUpdate({
          target: schema_exports.assetItemTombstones.id,
          set: { removedAt: now5 }
        }).run();
      }
    let withdrawnSources = data.sources.filter((s) => s.status === "withdrawn").map((s) => s.id);
    if (withdrawnSources.length)
      for (let srcId of withdrawnSources)
        db.update(schema_exports.assetItems).set({ status: "hidden" }).where(eq(schema_exports.assetItems.sourceId, srcId)).run();
    db.update(schema_exports.assetLibraries).set({
      indexVersion: data.index_version,
      baseUrls: JSON.stringify(baseUrls),
      lastSyncAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastError: null
    }).where(eq(schema_exports.assetLibraries.key, libraryKey)).run();
  });
  for (let filesJson of filesToDelete)
    scheduleFilesForDeletion(libraryKey, filesJson);
}
function scheduleFilesForDeletion(libraryKey, filesJson) {
  try {
    let files = JSON.parse(filesJson);
    for (let f of files)
      deleteCachedFile(libraryKey, f.sha256).catch(() => {
      });
  } catch {
  }
}
async function runSync() {
  if (!isLoggedIn() || !PLATFORM_MEDIA_ASSETS_ENABLED) return;
  ensureLibrarySeeds();
  let libs = db.select().from(schema_exports.assetLibraries).all(), libsEtag = null;
  libsEtag = db.select().from(schema_exports.assetLibraries).where(eq(schema_exports.assetLibraries.key, "__meta__")).get()?.etag ?? null;
  let libraryList, newLibsEtag, notModified;
  try {
    let result2 = await fetchLibraries(libsEtag);
    libraryList = result2.list, newLibsEtag = result2.etag, notModified = result2.notModified;
  } catch (err) {
    let msg = err instanceof Error ? err.message : String(err);
    for (let lib of libs)
      db.update(schema_exports.assetLibraries).set({ lastError: `\u83B7\u53D6\u7D20\u6750\u5E93\u5217\u8868\u5931\u8D25\uFF1A${msg}` }).where(eq(schema_exports.assetLibraries.key, lib.key)).run();
    console.warn("[AssetSync] \u83B7\u53D6\u5E93\u5217\u8868\u5931\u8D25:", msg);
    return;
  }
  if (notModified)
    return;
  if (newLibsEtag && db.insert(schema_exports.assetLibraries).values({
    key: "__meta__",
    name: "__meta__",
    enabled: 0,
    indexVersion: 0,
    baseUrls: "[]",
    etag: newLibsEtag
  }).onConflictDoUpdate({
    target: schema_exports.assetLibraries.key,
    set: { etag: newLibsEtag }
  }).run(), libraryList.length === 0) {
    for (let lib of libs.filter((l2) => l2.key !== "__meta__"))
      db.update(schema_exports.assetLibraries).set({ enabled: 0, lastError: null }).where(eq(schema_exports.assetLibraries.key, lib.key)).run();
    return;
  }
  let serverLibMap = new Map(libraryList.map((l2) => [l2.key, l2]));
  for (let lib of libs.filter((l2) => l2.key !== "__meta__")) {
    let serverLib = serverLibMap.get(lib.key);
    if (!serverLib) {
      db.update(schema_exports.assetLibraries).set({ enabled: 0 }).where(eq(schema_exports.assetLibraries.key, lib.key)).run();
      continue;
    }
    db.update(schema_exports.assetLibraries).set({
      name: serverLib.name,
      enabled: serverLib.enabled ? 1 : 0
    }).where(eq(schema_exports.assetLibraries.key, lib.key)).run();
  }
  for (let serverLib of libraryList) {
    if (!serverLib.enabled) continue;
    let localLib = db.select().from(schema_exports.assetLibraries).where(eq(schema_exports.assetLibraries.key, serverLib.key)).get();
    if (!localLib || localLib.indexVersion >= serverLib.index_version) continue;
    let baseUrls = serverLib.base_urls ?? [getGatewayBase()];
    try {
      let indexData = await fetchLibraryIndex(serverLib.key, localLib.indexVersion, baseUrls);
      applyIndex(serverLib.key, indexData, baseUrls), db.update(schema_exports.assetLibraries).set({ etag: null }).where(eq(schema_exports.assetLibraries.key, serverLib.key)).run();
    } catch (err) {
      let msg = err instanceof Error ? err.message : String(err);
      db.update(schema_exports.assetLibraries).set({ lastError: `\u540C\u6B65\u5931\u8D25\uFF1A${msg}` }).where(eq(schema_exports.assetLibraries.key, serverLib.key)).run(), console.warn(`[AssetSync] \u5E93 ${serverLib.key} \u540C\u6B65\u5931\u8D25:`, msg);
    }
  }
}
async function triggerSync() {
  if (syncPromise)
    return await syncPromise, { started: !1 };
  let p = runSync().finally(() => {
    syncPromise = null;
  });
  return syncPromise = p, await p, { started: !0 };
}
function startAssetSyncScheduler() {
  ensureLibrarySeeds();
  let doSync = () => {
    triggerSync(), syncTimer = setTimeout(doSync, SYNC_INTERVAL_MS);
  };
  syncTimer = setTimeout(doSync, STARTUP_DELAY_MS);
}

export { LIBRARY_KEYS, MAX_INDEX_BYTES, STARTUP_DELAY_MS, SYNC_INTERVAL_MS, applyIndex, boundedFetch2, ensureLibrarySeeds, fetchLibraries, fetchLibraryIndex, getAllowedOrigins, makeHeaders, normalizeText, runSync, scheduleFilesForDeletion, startAssetSyncScheduler, syncPromise, syncTimer, triggerSync };
