// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { stylePresetSeeds } from "../db/sqlite-schema";
import { style_catalog_default } from "../db/style-catalog";
import { CatalogSchema, StyleEntrySchema, canonicalJson, catalogSigningPayload, compareVersions, isValidCatalogVersion, parseCatalogObject, parseCatalogVersion, signCatalog, verifyCatalogSignature } from "./style-catalog-core";
import { now } from "../utils/response";
import { and, eq, isNull, notInArray } from "drizzle-orm";

function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}

var style_catalog_exports = {};
__export(style_catalog_exports, {
  CatalogSchema: () => CatalogSchema,
  SETTINGS_KEYS: () => SETTINGS_KEYS,
  StyleEntrySchema: () => StyleEntrySchema,
  applyBundledCatalog: () => applyBundledCatalog,
  applyCatalog: () => applyCatalog,
  canonicalJson: () => canonicalJson,
  catalogSigningPayload: () => catalogSigningPayload,
  compareVersions: () => compareVersions,
  getCatalogPubkey: () => getCatalogPubkey,
  getCatalogStatus: () => getCatalogStatus,
  getCatalogUrl: () => getCatalogUrl,
  getCatalogVersion: () => getCatalogVersion,
  isValidCatalogVersion: () => isValidCatalogVersion,
  loadBundledCatalog: () => loadBundledCatalog,
  markSeedRowsSystemOnce: () => markSeedRowsSystemOnce,
  parseCatalogJson: () => parseCatalogJson,
  parseCatalogObject: () => parseCatalogObject,
  parseCatalogVersion: () => parseCatalogVersion,
  setCatalogPubkey: () => setCatalogPubkey,
  setCatalogUrl: () => setCatalogUrl,
  setCatalogVersion: () => setCatalogVersion,
  signCatalog: () => signCatalog,
  startBackgroundSync: () => startBackgroundSync,
  syncRemoteCatalog: () => syncRemoteCatalog,
  validateCatalogWithPubkey: () => validateCatalogWithPubkey,
  verifyCatalogSignature: () => verifyCatalogSignature
});
function getSetting(key) {
  return db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, key)).get()?.value ?? null;
}
function setSetting(key, value) {
  db.insert(schema_exports.appSettings).values({ key, value, updatedAt: now() }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value, updatedAt: now() } }).run();
}
function getCatalogVersion() {
  return getSetting(SETTINGS_KEYS.catalogVersion);
}
function setCatalogVersion(v10) {
  setSetting(SETTINGS_KEYS.catalogVersion, v10);
}
function getCatalogUrl() {
  return getSetting(SETTINGS_KEYS.catalogUrl);
}
function setCatalogUrl(url2) {
  setSetting(SETTINGS_KEYS.catalogUrl, url2);
}
function getCatalogPubkey() {
  return getSetting(SETTINGS_KEYS.catalogPubkey);
}
function setCatalogPubkey(pubkey) {
  setSetting(SETTINGS_KEYS.catalogPubkey, pubkey);
}
function applyCatalog(catalog, { force = !1 } = {}) {
  let result2 = {
    applied: !1,
    version: catalog.version,
    updated: 0,
    created: 0,
    skipped_custom: 0,
    hidden_removed: 0,
    errors: []
  };
  if (!isValidCatalogVersion(catalog.version))
    return result2.errors.push(`\u76EE\u5F55\u7248\u672C\u53F7\u683C\u5F0F\u4E0D\u5BF9\uFF1A${catalog.version}`), result2;
  let stored = getCatalogVersion(), currentVersion2 = stored && isValidCatalogVersion(stored) ? stored : null;
  if (!force && currentVersion2 && compareVersions(catalog.version, currentVersion2) <= 0)
    return result2;
  let ts2 = now(), catalogValues = new Set(catalog.styles.map((s) => s.value)), existingRows = db.select().from(schema_exports.stylePresets).all();
  for (let entry2 of catalog.styles) {
    let existing = existingRows.find((r) => r.value === entry2.value), tagsJson = JSON.stringify(entry2.tags ?? []);
    if (existing) {
      if (!existing.isSystem) {
        result2.skipped_custom++;
        continue;
      }
      let shouldHide = entry2.active === !1, updates = {
        name: entry2.name,
        prompt: entry2.prompt,
        description: entry2.description ?? null,
        sortOrder: entry2.sort_order ?? 0,
        tags: tagsJson,
        catalogVersion: catalog.version,
        updatedAt: ts2,
        heatScore: entry2.heat?.score ?? null,
        heatLevel: entry2.heat?.level ?? null,
        heatNote: entry2.heat?.note ?? null,
        heatSource: entry2.heat?.source ?? null,
        heatUpdatedAt: entry2.heat?.updated_at ?? null
      };
      shouldHide && (updates.isActive = !1);
      try {
        db.update(schema_exports.stylePresets).set(updates).where(and(eq(schema_exports.stylePresets.value, entry2.value), eq(schema_exports.stylePresets.isSystem, !0))).run(), result2.updated++;
      } catch (e10) {
        result2.errors.push(`\u66F4\u65B0 ${entry2.value} \u5931\u8D25\uFF1A${e10?.message}`);
      }
    } else
      try {
        db.insert(schema_exports.stylePresets).values({
          name: entry2.name,
          value: entry2.value,
          prompt: entry2.prompt,
          description: entry2.description ?? null,
          sortOrder: entry2.sort_order ?? 0,
          isSystem: !0,
          isActive: entry2.active !== !1,
          tags: tagsJson,
          catalogVersion: catalog.version,
          heatScore: entry2.heat?.score ?? null,
          heatLevel: entry2.heat?.level ?? null,
          heatNote: entry2.heat?.note ?? null,
          heatSource: entry2.heat?.source ?? null,
          heatUpdatedAt: entry2.heat?.updated_at ?? null,
          createdAt: ts2,
          updatedAt: ts2
        }).run(), result2.created++;
      } catch (e10) {
        result2.errors.push(`\u65B0\u5EFA ${entry2.value} \u5931\u8D25\uFF1A${e10?.message}`);
      }
  }
  for (let row of existingRows)
    if (row.isSystem && !catalogValues.has(row.value) && row.isActive)
      try {
        db.update(schema_exports.stylePresets).set({ isActive: !1, updatedAt: ts2 }).where(and(eq(schema_exports.stylePresets.value, row.value), eq(schema_exports.stylePresets.isSystem, !0))).run(), result2.hidden_removed++;
      } catch (e10) {
        result2.errors.push(`\u9690\u85CF\u5DF2\u79FB\u9664\u98CE\u683C ${row.value} \u5931\u8D25\uFF1A${e10?.message}`);
      }
  return setCatalogVersion(catalog.version), result2.applied = !0, result2;
}
function parseCatalogJson(raw2) {
  let parsed;
  try {
    parsed = JSON.parse(raw2);
  } catch {
    return { catalog: null, error: "\u65E0\u6548\u7684 JSON \u683C\u5F0F" };
  }
  return parseCatalogObject(parsed);
}
function validateCatalogWithPubkey(catalog) {
  let pubkey = getCatalogPubkey();
  return pubkey ? verifyCatalogSignature(catalog, pubkey) : { ok: !0 };
}
function loadBundledCatalog() {
  if (_bundledCatalog) return _bundledCatalog;
  let { catalog, error: error48 } = parseCatalogJson(JSON.stringify(style_catalog_default));
  if (!catalog) throw new Error(`\u5185\u7F6E\u98CE\u683C\u76EE\u5F55\u89E3\u6790\u5931\u8D25\uFF1A${error48}`);
  return _bundledCatalog = catalog, catalog;
}
function markSeedRowsSystemOnce() {
  if (getSetting(SETTINGS_KEYS.seedSystemMarked)) return { ran: !1, marked: 0, repaired: 0 };
  let seedValues = stylePresetSeeds.map((s) => s.value), marked = 0, repaired = 0;
  return db.transaction((tx) => {
    for (let seed of stylePresetSeeds) {
      let res = tx.update(schema_exports.stylePresets).set({ isSystem: !0 }).where(and(
        eq(schema_exports.stylePresets.value, seed.value),
        eq(schema_exports.stylePresets.isSystem, !1),
        eq(schema_exports.stylePresets.prompt, seed.prompt)
      )).run();
      marked += res.changes;
    }
    repaired = tx.update(schema_exports.stylePresets).set({ isSystem: !1 }).where(and(
      eq(schema_exports.stylePresets.isSystem, !0),
      isNull(schema_exports.stylePresets.catalogVersion),
      notInArray(schema_exports.stylePresets.value, seedValues)
    )).run().changes;
    let ts2 = now();
    tx.insert(schema_exports.appSettings).values({ key: SETTINGS_KEYS.seedSystemMarked, value: ts2, updatedAt: ts2 }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value: ts2, updatedAt: ts2 } }).run();
  }), repaired > 0 && console.log(`[StyleCatalog] \u5DF2\u628A ${repaired} \u4E2A\u88AB\u8BEF\u6807\u4E3A\u7CFB\u7EDF\u98CE\u683C\u7684\u81EA\u5B9A\u4E49\u98CE\u683C\u6539\u56DE\u81EA\u5B9A\u4E49`), { ran: !0, marked, repaired };
}
function applyBundledCatalog() {
  markSeedRowsSystemOnce();
  let catalog = loadBundledCatalog();
  return applyCatalog(catalog);
}
async function fetchCatalogText(url2, timeoutMs, maxBytes) {
  let ctrl = new AbortController(), timedOut = !1, timer = setTimeout(() => {
    timedOut = !0, ctrl.abort();
  }, timeoutMs), timeoutError = () => new RemoteFetchError(`\u8BF7\u6C42\u8D85\u65F6\uFF08${Math.max(1, Math.round(timeoutMs / 1e3))} \u79D2\uFF09`), tooLarge2 = () => new RemoteFetchError("\u54CD\u5E94\u8D85\u8FC7 1 MB \u9650\u5236");
  try {
    let resp;
    try {
      resp = await fetch(url2, { signal: ctrl.signal, redirect: "error", headers: { Accept: "application/json" } });
    } catch (e10) {
      if (timedOut) throw timeoutError();
      let cause = e10?.cause?.message ? `\uFF1A${e10.cause.message}` : "";
      throw new RemoteFetchError(`\u8BF7\u6C42\u5931\u8D25${cause}`);
    }
    if (!resp.ok)
      throw ctrl.abort(), new RemoteFetchError(`HTTP ${resp.status}`);
    let declared = Number(resp.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > maxBytes)
      throw ctrl.abort(), tooLarge2();
    if (!resp.body) return "";
    let reader = resp.body.getReader(), chunks = [], total2 = 0;
    try {
      for (; ; ) {
        let { done, value } = await reader.read();
        if (done) break;
        if (total2 += value.byteLength, total2 > maxBytes)
          throw ctrl.abort(), tooLarge2();
        chunks.push(value);
      }
    } catch (e10) {
      throw e10 instanceof RemoteFetchError ? e10 : timedOut ? timeoutError() : new RemoteFetchError(`\u8BFB\u53D6\u54CD\u5E94\u5931\u8D25\uFF1A${e10?.message ?? e10}`);
    }
    return new TextDecoder().decode(Buffer.concat(chunks));
  } finally {
    clearTimeout(timer);
  }
}
async function syncRemoteCatalog(opts = {}) {
  let url2 = getCatalogUrl();
  if (!url2) return { ok: !1, error: "\u672A\u914D\u7F6E style_catalog_url" };
  let parsedUrl;
  try {
    parsedUrl = new URL(url2);
  } catch {
    return { ok: !1, error: "\u76EE\u5F55\u5730\u5740\u65E0\u6548" };
  }
  if (!url2.startsWith("https://") || parsedUrl.protocol !== "https:") return { ok: !1, error: "\u53EA\u5141\u8BB8 https \u5730\u5740" };
  let raw2;
  try {
    raw2 = await fetchCatalogText(parsedUrl.toString(), opts.timeoutMs ?? REMOTE_TIMEOUT_MS, opts.maxBytes ?? REMOTE_MAX_BYTES);
  } catch (e10) {
    return { ok: !1, error: e10 instanceof RemoteFetchError ? e10.message : e10?.message ?? "\u7F51\u7EDC\u9519\u8BEF" };
  }
  let { catalog, error: error48 } = parseCatalogJson(raw2);
  if (!catalog) return { ok: !1, error: error48 };
  let sigResult = validateCatalogWithPubkey(catalog);
  if (!sigResult.ok) return { ok: !1, error: `\u7B7E\u540D\u6821\u9A8C\u5931\u8D25\uFF1A${sigResult.reason}` };
  let result2 = applyCatalog(catalog);
  return { ok: !0, version: catalog.version, applied: result2.applied };
}
function startBackgroundSync() {
  getCatalogUrl() && setTimeout(() => {
    syncRemoteCatalog().then((r) => {
      r.ok ? r.applied && console.log(`[StyleCatalog] \u8FDC\u7A0B\u76EE\u5F55\u5DF2\u66F4\u65B0\u81F3 ${r.version}`) : console.warn(`[StyleCatalog] \u540E\u53F0\u8FDC\u7A0B\u540C\u6B65\u5931\u8D25\uFF1A${r.error}`);
    }).catch((e10) => console.warn("[StyleCatalog] \u540E\u53F0\u540C\u6B65\u5F02\u5E38\uFF1A", e10));
  }, 0);
}
function getCatalogStatus() {
  let version4 = getCatalogVersion(), url2 = getCatalogUrl(), pubkey = getCatalogPubkey(), bundled = loadBundledCatalog();
  return {
    current_version: version4,
    bundled_version: bundled.version,
    remote_url: url2,
    signature_enforcement: !!pubkey
  };
}
let SETTINGS_KEYS, _bundledCatalog, REMOTE_MAX_BYTES, REMOTE_TIMEOUT_MS, RemoteFetchError;







    SETTINGS_KEYS = {
      catalogVersion: "style_catalog_version",
      catalogUrl: "style_catalog_url",
      catalogPubkey: "style_catalog_pubkey",
      /** 一次性迁移标记：内置种子行已按 value 标为系统风格（审查 #5） */
      seedSystemMarked: "style_catalog_seed_system_marked"
    };
    _bundledCatalog = null;
    REMOTE_MAX_BYTES = 1024 * 1024, REMOTE_TIMEOUT_MS = 1e4, RemoteFetchError = class extends Error {
    };

export { REMOTE_MAX_BYTES, REMOTE_TIMEOUT_MS, RemoteFetchError, SETTINGS_KEYS, _bundledCatalog, applyBundledCatalog, applyCatalog, fetchCatalogText, getCatalogPubkey, getCatalogStatus, getCatalogUrl, getCatalogVersion, getSetting, loadBundledCatalog, markSeedRowsSystemOnce, parseCatalogJson, setCatalogPubkey, setCatalogUrl, setCatalogVersion, setSetting, startBackgroundSync, style_catalog_exports, syncRemoteCatalog, validateCatalogWithPubkey };
