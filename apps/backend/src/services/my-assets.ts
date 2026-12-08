// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { sniffAssetMagic } from "./asset-cache";
import { myAssetFileUrl, myAssetThumbUrl } from "../utils/asset-media-url";
import { DATA_ROOT, STORAGE_ROOT } from "../utils/paths";

import fsp4 from "node:fs/promises";

/* ---- */



import path19 from "node:path";
import crypto6 from "node:crypto";
import sharp3 from "sharp";
import { asc, eq } from "drizzle-orm";
var MY_ASSET_KINDS = ["people", "clothing", "pose"], MAX_BYTES2 = 10 * 1024 * 1024;
function isValidKind(k2) {
  return k2 === "people" || k2 === "clothing" || k2 === "pose";
}
function myAssetsDir(kind) {
  return path19.join(DATA_ROOT, "static", "my-assets", kind);
}
function fileAbsPath(kind, id, ext) {
  return path19.join(myAssetsDir(kind), `${id}.${ext}`);
}
function thumbAbsPath(kind, id) {
  return path19.join(myAssetsDir(kind), `${id}_thumb.webp`);
}
function safeId(id) {
  return /^[0-9a-f-]{36}$/.test(id);
}
function safeParseJsonArray(s) {
  if (!s) return [];
  try {
    let v10 = JSON.parse(s);
    return Array.isArray(v10) ? v10.map(String) : [];
  } catch {
    return [];
  }
}
function safeParseJsonObj(s) {
  if (!s) return {};
  try {
    let v10 = JSON.parse(s);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    return {};
  }
}
function rowToEntry(row) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    mime: row.mime,
    fileExt: row.fileExt,
    thumbExt: row.thumbExt,
    width: row.width ?? null,
    height: row.height ?? null,
    sha256: row.sha256 ?? null,
    category: row.category ?? null,
    tags: safeParseJsonArray(row.tags),
    meta: safeParseJsonObj(row.meta),
    packId: row.packId ?? null,
    views: safeParseJsonArray(row.views),
    createdAt: row.createdAt,
    url: myAssetFileUrl(row.id),
    thumbUrl: myAssetThumbUrl(row.id),
    local: !0
  };
}
function listMyAssets(kind) {
  return (kind ? db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.kind, kind)).all() : db.select().from(schema_exports.myAssets).all()).map(rowToEntry).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
function listMyAssetsPaginated(params) {
  let limit = Math.min(120, Math.max(1, params.limit ?? 48)), cursor2 = Math.max(0, params.cursor ?? 0), rows = params.kind ? db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.kind, params.kind)).orderBy(asc(schema_exports.myAssets.createdAt)).all() : db.select().from(schema_exports.myAssets).orderBy(asc(schema_exports.myAssets.createdAt)).all();
  if (params.category && (rows = rows.filter((r) => r.category === params.category)), params.packId && (rows = rows.filter((r) => r.packId === params.packId)), params.q) {
    let qLower = params.q.toLowerCase();
    rows = rows.filter((r) => {
      let tags = safeParseJsonArray(r.tags).join(" ").toLowerCase();
      return r.title.toLowerCase().includes(qLower) || (r.category ?? "").toLowerCase().includes(qLower) || tags.includes(qLower);
    });
  }
  params.tag && (rows = rows.filter((r) => safeParseJsonArray(r.tags).includes(params.tag)));
  let categoryMap = /* @__PURE__ */ new Map();
  for (let r of rows) {
    let cat = r.category ?? "";
    cat && categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + 1);
  }
  rows = rows.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  let total2 = rows.length, page = rows.slice(cursor2, cursor2 + limit), nextCursor = cursor2 + limit < total2 ? cursor2 + limit : null;
  return {
    items: page.map(rowToEntry),
    total: total2,
    cursor: cursor2,
    limit,
    next_cursor: nextCursor,
    categories: Array.from(categoryMap.entries()).map(([category, count4]) => ({ category, count: count4 }))
  };
}
async function saveMyAsset(params) {
  if (!isValidKind(params.kind)) throw new Error("kind \u5FC5\u987B\u662F people / clothing / pose \u4E4B\u4E00");
  if (params.data.byteLength > MAX_BYTES2) throw new Error("\u6587\u4EF6\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 10 MiB");
  let magic = sniffAssetMagic(params.data);
  if (!magic || magic.mime === "model/gltf-binary") throw new Error("\u4EC5\u652F\u6301 PNG / JPEG / WebP \u683C\u5F0F\u56FE\u7247");
  let { width, height } = await sharp3(params.data).metadata().catch(() => ({ width: null, height: null })), id = crypto6.randomUUID(), kind = params.kind, ext = magic.ext, absFile = fileAbsPath(kind, id, ext), absThumb = thumbAbsPath(kind, id), tmpFile = `${absFile}.${crypto6.randomUUID()}.tmp`, tmpThumb = `${absThumb}.${crypto6.randomUUID()}.tmp`;
  await fsp4.mkdir(myAssetsDir(kind), { recursive: !0 });
  try {
    await fsp4.writeFile(tmpFile, params.data), await fsp4.rename(tmpFile, absFile);
  } finally {
    await fsp4.rm(tmpFile, { force: !0 }).catch(() => {
    });
  }
  try {
    let thumbBuf = await sharp3(params.data).rotate().resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: !0 }).jpeg({ quality: 80 }).toBuffer();
    try {
      await fsp4.writeFile(tmpThumb, thumbBuf), await fsp4.rename(tmpThumb, absThumb);
    } finally {
      await fsp4.rm(tmpThumb, { force: !0 }).catch(() => {
      });
    }
  } catch (err) {
    console.warn(`[MyAssets] \u7F29\u7565\u56FE\u751F\u6210\u5931\u8D25 ${id}:`, err.message);
  }
  let sha2566 = crypto6.createHash("sha256").update(params.data).digest("hex"), now5 = (/* @__PURE__ */ new Date()).toISOString();
  db.insert(schema_exports.myAssets).values({
    id,
    kind: params.kind,
    title: (params.title ?? "").trim() || "\u6211\u7684\u7D20\u6750",
    mime: magic.mime,
    fileExt: ext,
    thumbExt: "webp",
    width: width ?? null,
    height: height ?? null,
    sha256: sha2566,
    category: params.category ?? null,
    tags: params.tags?.length ? JSON.stringify(params.tags) : null,
    meta: params.meta && Object.keys(params.meta).length ? JSON.stringify(params.meta) : null,
    packId: null,
    views: null,
    createdAt: now5
  }).run();
  let row = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).get();
  return rowToEntry(row);
}
async function saveMyAssetFromUrl(params) {
  if (!isValidKind(params.kind)) throw new Error("kind \u5FC5\u987B\u662F people / clothing / pose \u4E4B\u4E00");
  let rawPath = params.url.replace(/^\//, "");
  if (!rawPath.startsWith("static/"))
    throw new Error("from-url \u4EC5\u652F\u6301\u672C\u5730 static/ \u8DEF\u5F84\uFF0C\u4E0D\u63A5\u53D7\u8FDC\u7A0B URL");
  let absPath = path19.normalize(path19.join(DATA_ROOT, rawPath)), staticRoot = path19.normalize(STORAGE_ROOT);
  if (!absPath.startsWith(staticRoot + path19.sep) && absPath !== staticRoot)
    throw new Error("\u8DEF\u5F84\u8D8A\u754C");
  let data;
  try {
    data = await fsp4.readFile(absPath);
  } catch {
    throw new Error("\u6E90\u6587\u4EF6\u4E0D\u5B58\u5728");
  }
  return saveMyAsset({ kind: params.kind, title: params.title, data });
}
function updateMyAsset(id, title2) {
  if (!safeId(id)) return null;
  let row = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).get();
  if (!row) return null;
  db.update(schema_exports.myAssets).set({ title: (title2 ?? "").trim() || row.title }).where(eq(schema_exports.myAssets.id, id)).run();
  let updated = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).get();
  return rowToEntry(updated);
}
async function deleteMyAsset(id) {
  if (!safeId(id)) return !1;
  let row = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).get();
  if (!row) return !1;
  let kind = row.kind, absFile = fileAbsPath(kind, id, row.fileExt), absThumb = thumbAbsPath(kind, id);
  await fsp4.rm(absFile, { force: !0 }).catch(() => {
  }), await fsp4.rm(absThumb, { force: !0 }).catch(() => {
  });
  for (let relPath of safeParseJsonArray(row.views))
    await fsp4.rm(path19.join(DATA_ROOT, relPath), { force: !0 }).catch(() => {
    });
  return db.delete(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).run(), !0;
}
async function readMyAssetFile(id) {
  if (!safeId(id)) return null;
  let row = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).get();
  if (!row) return null;
  let kind = row.kind, absFile = fileAbsPath(kind, id, row.fileExt);
  try {
    return { data: await fsp4.readFile(absFile), mime: row.mime };
  } catch {
    return null;
  }
}
async function readMyAssetThumb(id) {
  if (!safeId(id)) return null;
  let row = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, id)).get();
  if (!row) return null;
  let kind = row.kind, absThumb = thumbAbsPath(kind, id);
  try {
    return { data: await fsp4.readFile(absThumb), mime: "image/webp" };
  } catch {
    let absFile = fileAbsPath(kind, id, row.fileExt);
    try {
      return { data: await fsp4.readFile(absFile), mime: row.mime };
    } catch {
      return null;
    }
  }
}

export { MAX_BYTES2, MY_ASSET_KINDS, deleteMyAsset, fileAbsPath, isValidKind, listMyAssets, listMyAssetsPaginated, myAssetsDir, readMyAssetFile, readMyAssetThumb, rowToEntry, safeId, safeParseJsonArray, safeParseJsonObj, saveMyAsset, saveMyAssetFromUrl, thumbAbsPath, updateMyAsset };
