// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { serveLibraryFile, serveMyAsset } from "./asset-media";
import { clearCache, getCacheLimitMB, getCacheStats, getOrFetchCacheFile, isValidLibraryKey, setCacheLimitMB } from "../services/asset-cache";
import { triggerSync } from "../services/asset-sync";
import { deletePack, getImportJob, getRunningImportId, listPacks, startImportPack } from "../services/my-asset-import";
import { MY_ASSET_KINDS, deleteMyAsset, listMyAssets, listMyAssetsPaginated, saveMyAsset, saveMyAssetFromUrl, updateMyAsset } from "../services/my-assets";
import { facetCounts, facetsFor, hasFacetSelection, matchesFacetSelection, normalizeFacetSelection } from "../utils/asset-facets";
import { libraryFileUrl } from "../utils/asset-media-url";
import { badRequest, notFound, success } from "../utils/response";
import { title } from "../workbench/contracts/commands";
import { Hono } from "hono";
import { and, asc, eq } from "drizzle-orm";

/* ---- */
var app34 = new Hono(), SHA256_RE3 = /^[a-f0-9]{64}$/;
function parseJsonArray(s) {
  if (!s) return [];
  try {
    let v10 = JSON.parse(s);
    return Array.isArray(v10) ? v10.map(String) : [];
  } catch {
    return [];
  }
}
function parseJsonArrayAny(s) {
  if (!s) return [];
  try {
    let v10 = JSON.parse(s);
    return Array.isArray(v10) ? v10 : [];
  } catch {
    return [];
  }
}
function parseJsonObj(s) {
  if (!s) return {};
  try {
    let v10 = JSON.parse(s);
    return v10 && typeof v10 == "object" ? v10 : {};
  } catch {
    return {};
  }
}
function itemToResponse(item, library) {
  let files = parseJsonArrayAny(item.files).map((f) => ({
    role: f.role,
    sha256: f.sha256,
    mime: f.mime,
    width: f.width ?? null,
    height: f.height ?? null,
    url: libraryFileUrl(library, f.sha256)
  }));
  return {
    id: item.id,
    library,
    source_id: item.sourceId,
    title: item.title,
    category: item.category,
    tags: parseJsonArray(item.tags),
    sort: item.sort,
    meta: parseJsonObj(item.meta),
    files
  };
}
app34.get("/libraries", async (c10) => {
  let allLibs = db.select().from(schema_exports.assetLibraries).all().filter((l2) => l2.key !== "__meta__"), result2 = await Promise.all(allLibs.map(async (lib) => {
    let sources = db.select().from(schema_exports.assetSources).where(eq(schema_exports.assetSources.library, lib.key)).all(), items = db.select({
      category: schema_exports.assetItems.category
    }).from(schema_exports.assetItems).where(and(
      eq(schema_exports.assetItems.library, lib.key),
      eq(schema_exports.assetItems.status, "live")
    )).all(), categoryMap = /* @__PURE__ */ new Map();
    for (let { category } of items)
      categoryMap.set(category, (categoryMap.get(category) ?? 0) + 1);
    return {
      key: lib.key,
      name: lib.name,
      enabled: lib.enabled === 1,
      item_count: items.length,
      last_sync_at: lib.lastSyncAt,
      last_error: lib.lastError,
      categories: Array.from(categoryMap.entries()).map(([cat, count4]) => ({ category: cat, count: count4 })),
      sources: sources.map((s) => ({
        id: s.id,
        name: s.name,
        license: s.license,
        attribution: s.attribution,
        origin_url: s.originUrl,
        status: s.status
      }))
    };
  }));
  return success(c10, { libraries: result2 });
});
app34.get("/:library/items", async (c10) => {
  let library = c10.req.param("library");
  if (!isValidLibraryKey(library)) return badRequest(c10, "\u975E\u6CD5 library key");
  let q10 = (c10.req.query("q") ?? "").trim(), category = (c10.req.query("category") ?? "").trim(), sourceId = c10.req.query("source_id") ? Number(c10.req.query("source_id")) : void 0, tag = (c10.req.query("tag") ?? "").trim(), cursor2 = c10.req.query("cursor") ? Number(c10.req.query("cursor")) : 0, limit = Math.min(120, Math.max(1, Number(c10.req.query("limit") ?? "48"))), rows = db.select().from(schema_exports.assetItems).where(eq(schema_exports.assetItems.library, library)).orderBy(asc(schema_exports.assetItems.sort), asc(schema_exports.assetItems.id)).all().filter((item) => item.status === "live");
  if (category && (rows = rows.filter((r) => r.category === category)), sourceId !== void 0 && !isNaN(sourceId) && (rows = rows.filter((r) => r.sourceId === sourceId)), q10) {
    let qLower = q10.toLowerCase();
    rows = rows.filter((r) => {
      let tags = parseJsonArray(r.tags).join(" ").toLowerCase();
      return r.titleNorm.includes(qLower) || r.category.toLowerCase().includes(qLower) || tags.includes(qLower);
    });
  }
  tag && (rows = rows.filter((r) => parseJsonArray(r.tags).includes(tag)));
  let dimensions = facetsFor(library), selection = {}, facetsRaw = c10.req.query("facets");
  if (facetsRaw) {
    let parsed;
    try {
      parsed = JSON.parse(facetsRaw);
    } catch {
      return badRequest(c10, "facets \u5FC5\u987B\u662F JSON \u5BF9\u8C61");
    }
    if (!parsed || typeof parsed != "object" || Array.isArray(parsed)) return badRequest(c10, "facets \u5FC5\u987B\u662F JSON \u5BF9\u8C61");
    selection = normalizeFacetSelection(dimensions, parsed);
  }
  let facetCountsOut;
  if (dimensions.length > 0) {
    let facetItems = rows.map((r) => ({ row: r, item: { category: r.category, tags: parseJsonArray(r.tags), title: r.title } }));
    facetCountsOut = facetCounts(dimensions, facetItems.map((f) => f.item), selection), hasFacetSelection(selection) && (rows = facetItems.filter((f) => matchesFacetSelection(dimensions, selection, f.item)).map((f) => f.row));
  }
  let total2 = rows.length, page = rows.slice(cursor2, cursor2 + limit), nextCursor = cursor2 + limit < total2 ? cursor2 + limit : null;
  return success(c10, {
    items: page.map((r) => itemToResponse(r, library)),
    total: total2,
    cursor: cursor2,
    limit,
    next_cursor: nextCursor,
    ...facetCountsOut ? { facet_counts: facetCountsOut, facets: selection } : {}
  });
});
app34.get("/:library/items/:id", async (c10) => {
  let library = c10.req.param("library"), id = Number(c10.req.param("id"));
  if (!isValidLibraryKey(library) || isNaN(id)) return badRequest(c10, "\u53C2\u6570\u65E0\u6548");
  let item = db.select().from(schema_exports.assetItems).where(and(eq(schema_exports.assetItems.id, id), eq(schema_exports.assetItems.library, library))).get();
  return item ? success(c10, itemToResponse(item, library)) : db.select().from(schema_exports.assetItemTombstones).where(and(eq(schema_exports.assetItemTombstones.id, id), eq(schema_exports.assetItemTombstones.library, library))).get() ? c10.json({ code: 404, message: "\u8BE5\u7D20\u6750\u5DF2\u4E0B\u67B6", reason: "ASSET_WITHDRAWN" }, 404) : notFound(c10, "\u7D20\u6750\u4E0D\u5B58\u5728");
});
app34.post("/sync", async (c10) => {
  let result2 = await triggerSync();
  return success(c10, result2);
});
app34.post("/resolve", async (c10) => {
  let body6;
  try {
    body6 = await c10.req.json();
  } catch {
    return badRequest(c10, "\u8BF7\u6C42\u4F53\u5FC5\u987B\u662F JSON");
  }
  if (!Array.isArray(body6.refs)) return badRequest(c10, "refs \u5FC5\u987B\u662F\u6570\u7EC4");
  let refs = body6.refs.slice(0, 50), results = await Promise.all(refs.map(async (ref) => {
    if (!ref || typeof ref != "object") return { ok: !1, reason: "\u53C2\u6570\u65E0\u6548" };
    let r = ref;
    if (!isValidLibraryKey(r.library) || !SHA256_RE3.test(r.sha256)) return { ok: !1, reason: "\u53C2\u6570\u65E0\u6548" };
    let item = db.select().from(schema_exports.assetItems).where(and(eq(schema_exports.assetItems.id, r.item_id), eq(schema_exports.assetItems.library, r.library))).get();
    if (!item)
      return db.select().from(schema_exports.assetItemTombstones).where(and(eq(schema_exports.assetItemTombstones.id, r.item_id), eq(schema_exports.assetItemTombstones.library, r.library))).get() ? { ok: !1, withdrawn: !0 } : { ok: !1, withdrawn: !1, reason: "\u7D20\u6750\u4E0D\u5B58\u5728" };
    let fileEntry = parseJsonArrayAny(item.files).find((f) => f.sha256 === r.sha256);
    if (!fileEntry) return { ok: !1, reason: "\u6587\u4EF6\u4E0D\u5B58\u5728\u4E8E\u7D22\u5F15\u4E2D" };
    let lib = db.select().from(schema_exports.assetLibraries).where(eq(schema_exports.assetLibraries.key, r.library)).get(), baseUrls = lib?.baseUrls ? JSON.parse(lib.baseUrls) : [];
    try {
      return { ok: !0, url: `/${await getOrFetchCacheFile(r.library, r.sha256, baseUrls, fileEntry.mime)}` };
    } catch (err) {
      return { ok: !1, unavailable: !0, reason: err.message };
    }
  }));
  return success(c10, { results });
});
app34.get("/file/:library/:sha256", (c10) => serveLibraryFile(c10, c10.req.param("library"), c10.req.param("sha256")));
app34.get("/cache", async (c10) => {
  let stats = await getCacheStats();
  return success(c10, {
    size_bytes: stats.sizeBytes,
    file_count: stats.fileCount,
    limit_bytes: stats.limitBytes,
    limit_mb: Math.round(stats.limitBytes / 1024 / 1024)
  });
});
app34.delete("/cache", async (c10) => (await clearCache(), success(c10, { cleared: !0 })));
app34.get("/cache/settings", (c10) => success(c10, { limit_mb: getCacheLimitMB() }));
app34.put("/cache/settings", async (c10) => {
  let body6;
  try {
    body6 = await c10.req.json();
  } catch {
    return badRequest(c10, "JSON \u683C\u5F0F\u9519\u8BEF");
  }
  try {
    let mb2 = setCacheLimitMB(Number(body6.limit_mb));
    return success(c10, { limit_mb: mb2 });
  } catch (err) {
    return badRequest(c10, err.message);
  }
});
var assets_default = app34, myAssetsApp = new Hono();
myAssetsApp.get("/", (c10) => {
  let kind = c10.req.query("kind");
  if (kind && !MY_ASSET_KINDS.includes(kind))
    return badRequest(c10, `kind \u5FC5\u987B\u662F ${MY_ASSET_KINDS.join(" / ")} \u4E4B\u4E00`);
  if (c10.req.query("q") || c10.req.query("category") || c10.req.query("tag") || c10.req.query("pack_id") || c10.req.query("cursor") || c10.req.query("limit") || c10.req.query("cursor") !== void 0) {
    let cursor2 = c10.req.query("cursor") ? Number(c10.req.query("cursor")) : 0, limit = c10.req.query("limit") ? Math.min(120, Math.max(1, Number(c10.req.query("limit")))) : 48;
    return success(c10, listMyAssetsPaginated({
      kind,
      q: c10.req.query("q") ?? "",
      category: c10.req.query("category") ?? "",
      tag: c10.req.query("tag") ?? "",
      packId: c10.req.query("pack_id") ?? "",
      cursor: cursor2,
      limit
    }));
  }
  return success(c10, { items: listMyAssets(kind) });
});
myAssetsApp.post("/", async (c10) => {
  let body6;
  try {
    body6 = await c10.req.formData();
  } catch {
    return badRequest(c10, "\u8BF7\u6C42\u4F53\u5FC5\u987B\u662F multipart/form-data");
  }
  let file4 = body6.get("file"), kind = String(body6.get("kind") ?? ""), title2 = String(body6.get("title") ?? "");
  if (!file4 || !(file4 instanceof File)) return badRequest(c10, "file \u5B57\u6BB5\u5FC5\u586B");
  if (!MY_ASSET_KINDS.includes(kind)) return badRequest(c10, `kind \u5FC5\u987B\u662F ${MY_ASSET_KINDS.join(" / ")} \u4E4B\u4E00`);
  let buf = Buffer.from(await file4.arrayBuffer());
  try {
    let entry2 = await saveMyAsset({ kind, title: title2, data: buf });
    return c10.json({ code: 201, data: entry2, message: "created" }, 201);
  } catch (err) {
    return badRequest(c10, err.message);
  }
});
myAssetsApp.post("/from-url", async (c10) => {
  let body6;
  try {
    body6 = await c10.req.json();
  } catch {
    return badRequest(c10, "JSON \u683C\u5F0F\u9519\u8BEF");
  }
  let { kind = "", title: title2 = "", url: url2 = "" } = body6;
  if (!MY_ASSET_KINDS.includes(kind)) return badRequest(c10, `kind \u5FC5\u987B\u662F ${MY_ASSET_KINDS.join(" / ")} \u4E4B\u4E00`);
  if (!url2) return badRequest(c10, "url \u5FC5\u586B");
  try {
    let entry2 = await saveMyAssetFromUrl({ kind, title: title2, url: url2 });
    return c10.json({ code: 201, data: entry2, message: "created" }, 201);
  } catch (err) {
    return badRequest(c10, err.message);
  }
});
myAssetsApp.get("/packs", (c10) => {
  let kind = c10.req.query("kind");
  return kind && !MY_ASSET_KINDS.includes(kind) ? badRequest(c10, `kind \u5FC5\u987B\u662F ${MY_ASSET_KINDS.join(" / ")} \u4E4B\u4E00`) : success(c10, { packs: listPacks(kind) });
});
myAssetsApp.delete("/packs/:id", async (c10) => {
  let id = c10.req.param("id");
  return /^[0-9a-f-]{36}$/.test(id) ? getRunningImportId() === id ? badRequest(c10, "\u5BFC\u5165\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C\uFF0C\u8BF7\u7B49\u5F85\u5B8C\u6210\u540E\u518D\u5220\u9664") : await deletePack(id) ? success(c10, { deleted: !0 }) : notFound(c10, "\u7D20\u6750\u5305\u4E0D\u5B58\u5728") : badRequest(c10, "\u975E\u6CD5 pack id");
});
myAssetsApp.post("/import-pack", async (c10) => {
  let body6;
  try {
    body6 = await c10.req.json();
  } catch {
    return badRequest(c10, "JSON \u683C\u5F0F\u9519\u8BEF");
  }
  let { kind = "", dir = "", name: name40 } = body6;
  if (!MY_ASSET_KINDS.includes(kind))
    return badRequest(c10, `kind \u5FC5\u987B\u662F ${MY_ASSET_KINDS.join(" / ")} \u4E4B\u4E00`);
  if (!dir) return badRequest(c10, "dir \u5FC5\u586B");
  try {
    let jobId = await startImportPack({ kind, dir, name: name40 });
    return c10.json({ code: 202, job_id: jobId, message: "\u5BFC\u5165\u5DF2\u542F\u52A8" }, 202);
  } catch (err) {
    return badRequest(c10, err.message);
  }
});
myAssetsApp.get("/import-pack/:jobId", (c10) => {
  let jobId = c10.req.param("jobId");
  if (!/^[0-9a-f-]{36}$/.test(jobId)) return badRequest(c10, "\u975E\u6CD5 job_id");
  let job = getImportJob(jobId);
  return job ? success(c10, job) : notFound(c10, "\u5BFC\u5165\u4EFB\u52A1\u4E0D\u5B58\u5728");
});
myAssetsApp.patch("/:id", async (c10) => {
  let id = c10.req.param("id"), body6;
  try {
    body6 = await c10.req.json();
  } catch {
    return badRequest(c10, "JSON \u683C\u5F0F\u9519\u8BEF");
  }
  let entry2 = updateMyAsset(id, body6.title ?? "");
  return entry2 ? success(c10, entry2) : notFound(c10, "\u7D20\u6750\u4E0D\u5B58\u5728");
});
myAssetsApp.delete("/:id", async (c10) => {
  let id = c10.req.param("id");
  return await deleteMyAsset(id) ? success(c10, { deleted: !0 }) : notFound(c10, "\u7D20\u6750\u4E0D\u5B58\u5728");
});
myAssetsApp.get("/:id/file", (c10) => serveMyAsset(c10, c10.req.param("id"), "file"));
myAssetsApp.get("/:id/thumb", (c10) => serveMyAsset(c10, c10.req.param("id"), "thumb"));

export { SHA256_RE3, app34, assets_default, itemToResponse, myAssetsApp, parseJsonArray, parseJsonArrayAny, parseJsonObj };
