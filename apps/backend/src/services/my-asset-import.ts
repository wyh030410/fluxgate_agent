// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { sniffAssetMagic } from "./asset-cache";
import { MY_ASSET_KINDS } from "./my-assets";
import { DATA_ROOT } from "../utils/paths";

import fsp5 from "node:fs/promises";
import path20 from "node:path";
import crypto7 from "node:crypto";
import sharp4 from "sharp";
import { and, eq } from "drizzle-orm";
var MAX_MANIFEST_BYTES = 5 * 1024 * 1024, MAX_FILE_BYTES = 10 * 1024 * 1024, MAX_MANIFEST_ENTRIES = 2e3, MAX_STORED_NON_CREATED = 500, DEFAULT_THUMB_SIZE = 480, _runningImportId = null;
function getRunningImportId() {
  return _runningImportId;
}
function initImportService() {
  let stuck = db.select().from(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.status, "running")).all();
  for (let pack of stuck)
    db.update(schema_exports.myAssetPacks).set({
      status: "failed",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    }).where(eq(schema_exports.myAssetPacks.id, pack.id)).run();
  _runningImportId = null;
}
var WINDOWS_RESERVED_NAMES = /^(CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9])$/i;
function isBareFilename(name40) {
  if (!name40 || typeof name40 != "string" || name40 === "." || name40 === ".." || name40.includes("/") || name40.includes("\\") || name40.includes(":") || name40.endsWith(".") || name40.endsWith(" ")) return !1;
  let basePart = name40.split(".")[0];
  return !WINDOWS_RESERVED_NAMES.test(basePart);
}
async function readValidatedFile(dir, filename) {
  if (!isBareFilename(filename))
    throw new Error(`\u6587\u4EF6\u540D\u4E0D\u5408\u6CD5\uFF08\u542B\u8DEF\u5F84\u5206\u9694\u7B26\u3001.. \u6216\u4FDD\u7559\u540D\u79F0\uFF09: ${JSON.stringify(filename)}`);
  let absPath = path20.resolve(dir, filename), normalDir = path20.resolve(dir);
  if (absPath !== normalDir && !absPath.startsWith(normalDir + path20.sep))
    throw new Error(`\u6587\u4EF6\u8DEF\u5F84\u8D8A\u754C: ${filename}`);
  let fh2;
  try {
    fh2 = await fsp5.open(absPath, "r");
  } catch {
    throw new Error(`\u6587\u4EF6\u4E0D\u5B58\u5728: ${filename}`);
  }
  try {
    let fstat = await fh2.stat();
    if (!fstat.isFile()) throw new Error(`\u4E0D\u662F\u666E\u901A\u6587\u4EF6\uFF08\u53EF\u80FD\u662F\u76EE\u5F55\u6216\u8BBE\u5907\uFF09: ${filename}`);
    if (fstat.size > MAX_FILE_BYTES) throw new Error(`\u6587\u4EF6\u8D85\u8FC7 10 MiB: ${filename}`);
    return await fh2.readFile();
  } finally {
    await fh2.close().catch(() => {
    });
  }
}
function sha256Of(buf) {
  return crypto7.createHash("sha256").update(buf).digest("hex");
}
function toRelPath(absPath) {
  return path20.relative(DATA_ROOT, absPath).split(path20.sep).join("/");
}
function myAssetsDir2(kind) {
  return path20.join(DATA_ROOT, "static", "my-assets", kind);
}
function fileAbsPath2(kind, id, ext) {
  return path20.join(myAssetsDir2(kind), `${id}.${ext}`);
}
function thumbAbsPath2(kind, id) {
  return path20.join(myAssetsDir2(kind), `${id}_thumb.webp`);
}
function viewAbsPath(kind, id, index, ext) {
  return path20.join(myAssetsDir2(kind), `${id}_v${index}.${ext}`);
}
function truncate(s, maxLen) {
  let str16 = String(s ?? "").trim();
  return str16.length > maxLen ? str16.slice(0, maxLen) : str16;
}
async function validateDir(dir) {
  if (!dir || typeof dir != "string") throw new Error("dir \u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32");
  if (!path20.isAbsolute(dir)) throw new Error("dir \u5FC5\u987B\u662F\u7EDD\u5BF9\u8DEF\u5F84");
  let stat3;
  try {
    stat3 = await fsp5.stat(dir);
  } catch {
    throw new Error(`\u76EE\u5F55\u4E0D\u5B58\u5728: ${dir}`);
  }
  if (!stat3.isDirectory()) throw new Error(`dir \u4E0D\u662F\u76EE\u5F55: ${dir}`);
}
async function readManifest(dir) {
  let manifestPath = path20.join(dir, "manifest.json"), buf;
  try {
    buf = await fsp5.readFile(manifestPath);
  } catch {
    throw new Error("manifest.json \u4E0D\u5B58\u5728");
  }
  if (buf.byteLength > MAX_MANIFEST_BYTES) throw new Error(`manifest.json \u8D85\u8FC7 ${MAX_MANIFEST_BYTES / 1024 / 1024} MiB`);
  let parsed;
  try {
    parsed = JSON.parse(buf.toString("utf8"));
  } catch (e10) {
    throw new Error(`manifest.json \u4E0D\u662F\u5408\u6CD5 JSON: ${e10.message}`);
  }
  if (!Array.isArray(parsed)) throw new Error("manifest.json \u5FC5\u987B\u662F JSON \u6570\u7EC4");
  if (parsed.length > MAX_MANIFEST_ENTRIES) throw new Error(`manifest.json \u6761\u76EE\u6570\uFF08${parsed.length}\uFF09\u8D85\u8FC7\u4E0A\u9650 ${MAX_MANIFEST_ENTRIES}`);
  return parsed;
}
async function startImportPack(params) {
  if (!MY_ASSET_KINDS.includes(params.kind))
    throw new Error(`kind \u5FC5\u987B\u662F ${MY_ASSET_KINDS.join(" / ")} \u4E4B\u4E00`);
  if (_runningImportId)
    throw new Error(`\u5F53\u524D\u5DF2\u6709\u5BFC\u5165\u4EFB\u52A1\u5728\u8FD0\u884C\uFF08job_id: ${_runningImportId}\uFF09\uFF0C\u8BF7\u7B49\u5F85\u5B8C\u6210\u540E\u518D\u8BD5`);
  await validateDir(params.dir);
  let manifest = await readManifest(params.dir), packId = crypto7.randomUUID(), now5 = (/* @__PURE__ */ new Date()).toISOString();
  return db.insert(schema_exports.myAssetPacks).values({
    id: packId,
    kind: params.kind,
    name: (params.name ?? "").trim() || `\u5BFC\u5165\u5305 ${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN")}`,
    status: "running",
    total: manifest.length,
    processed: 0,
    created: 0,
    duplicates: 0,
    rejected: 0,
    createdAt: now5,
    updatedAt: now5
  }).run(), _runningImportId = packId, runImport(packId, params.kind, params.dir, manifest).finally(() => {
    _runningImportId === packId && (_runningImportId = null);
  }), packId;
}
var finishedEmptyJobs = /* @__PURE__ */ new Map(), MAX_FINISHED_EMPTY_JOBS = 20;
function readJobFromDb(jobId) {
  let pack = db.select().from(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.id, jobId)).get();
  if (!pack) return null;
  let results = db.select().from(schema_exports.myAssetImportResults).where(eq(schema_exports.myAssetImportResults.packId, jobId)).all();
  return {
    status: pack.status,
    total: pack.total,
    processed: pack.processed,
    created: pack.created,
    duplicates: pack.duplicates,
    rejected: pack.rejected,
    results: results.map((r) => ({ file: r.file, outcome: r.outcome, ...r.reason ? { reason: r.reason } : {} })),
    pack_id: pack.id
  };
}
function finishImport(packId, status2) {
  db.update(schema_exports.myAssetPacks).set({ status: status2, updatedAt: (/* @__PURE__ */ new Date()).toISOString() }).where(eq(schema_exports.myAssetPacks.id, packId)).run();
  let job = readJobFromDb(packId);
  if (!(!job || job.created > 0 || db.select({ id: schema_exports.myAssets.id }).from(schema_exports.myAssets).where(eq(schema_exports.myAssets.packId, packId)).get())) {
    for (finishedEmptyJobs.set(packId, job); finishedEmptyJobs.size > MAX_FINISHED_EMPTY_JOBS; )
      finishedEmptyJobs.delete(finishedEmptyJobs.keys().next().value);
    db.delete(schema_exports.myAssetImportResults).where(eq(schema_exports.myAssetImportResults.packId, packId)).run(), db.delete(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.id, packId)).run();
  }
}
function getImportJob(jobId) {
  let finished = finishedEmptyJobs.get(jobId);
  if (finished) return finished;
  let pack = db.select().from(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.id, jobId)).get();
  if (!pack) return null;
  let results = db.select().from(schema_exports.myAssetImportResults).where(eq(schema_exports.myAssetImportResults.packId, jobId)).all();
  return {
    status: pack.status,
    total: pack.total,
    processed: pack.processed,
    created: pack.created,
    duplicates: pack.duplicates,
    rejected: pack.rejected,
    results: results.map((r) => ({
      file: r.file,
      outcome: r.outcome,
      ...r.reason ? { reason: r.reason } : {}
    })),
    pack_id: pack.id
  };
}
function listPacks(kind) {
  return (kind ? db.select().from(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.kind, kind)).all() : db.select().from(schema_exports.myAssetPacks).all()).filter((p) => p.status !== "running" || p.id === _runningImportId).map((p) => {
    let count4 = db.select({ id: schema_exports.myAssets.id }).from(schema_exports.myAssets).where(eq(schema_exports.myAssets.packId, p.id)).all().length;
    return {
      id: p.id,
      kind: p.kind,
      name: p.name,
      item_count: count4,
      created_at: p.createdAt
    };
  });
}
async function deletePack(id) {
  if (!db.select().from(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.id, id)).get()) return !1;
  let items = db.select().from(schema_exports.myAssets).where(eq(schema_exports.myAssets.packId, id)).all();
  for (let item of items) {
    let kind = item.kind;
    if (await fsp5.rm(fileAbsPath2(kind, item.id, item.fileExt), { force: !0 }).catch(() => {
    }), await fsp5.rm(thumbAbsPath2(kind, item.id), { force: !0 }).catch(() => {
    }), item.views)
      for (let relPath of safeParseJsonArray2(item.views))
        await fsp5.rm(path20.join(DATA_ROOT, relPath), { force: !0 }).catch(() => {
        });
  }
  return db.transaction(() => {
    db.delete(schema_exports.myAssets).where(eq(schema_exports.myAssets.packId, id)).run(), db.delete(schema_exports.myAssetImportResults).where(eq(schema_exports.myAssetImportResults.packId, id)).run(), db.delete(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.id, id)).run();
  }), !0;
}
function safeParseJsonArray2(s) {
  if (!s) return [];
  try {
    let v10 = JSON.parse(s);
    return Array.isArray(v10) ? v10.map(String) : [];
  } catch {
    return [];
  }
}
function storeResult(packId, file4, outcome, reason, storedCount = 0) {
  storedCount >= MAX_STORED_NON_CREATED || db.insert(schema_exports.myAssetImportResults).values({ packId, file: file4, outcome, reason: reason ?? null }).run();
}
function updatePackProgress(packId, delta) {
  let pack = db.select().from(schema_exports.myAssetPacks).where(eq(schema_exports.myAssetPacks.id, packId)).get();
  pack && db.update(schema_exports.myAssetPacks).set({
    processed: pack.processed + (delta.processed ?? 0),
    created: pack.created + (delta.created ?? 0),
    duplicates: pack.duplicates + (delta.duplicates ?? 0),
    rejected: pack.rejected + (delta.rejected ?? 0),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  }).where(eq(schema_exports.myAssetPacks.id, packId)).run();
}
async function runImport(packId, kind, dir, manifest) {
  let storedNonCreated = 0;
  try {
    for (let rawEntry of manifest) {
      let entry2 = rawEntry, filename = entry2.file, outcome = "rejected", rejectReason;
      try {
        let fileBuf = await readValidatedFile(dir, filename), magic = sniffAssetMagic(fileBuf);
        if (!magic || magic.mime === "model/gltf-binary") throw new Error(`\u4E0D\u652F\u6301\u7684\u683C\u5F0F\uFF08\u4EC5 PNG/JPEG/WebP\uFF09: ${filename}`);
        let sha = sha256Of(fileBuf);
        if (db.select({ id: schema_exports.myAssets.id }).from(schema_exports.myAssets).where(and(eq(schema_exports.myAssets.kind, kind), eq(schema_exports.myAssets.sha256, sha))).get()) {
          outcome = "duplicate", storeResult(packId, filename, "duplicate", void 0, storedNonCreated), storedNonCreated < MAX_STORED_NON_CREATED && storedNonCreated++, updatePackProgress(packId, { processed: 1, duplicates: 1 });
          continue;
        }
        let title2 = truncate(entry2.title ?? path20.basename(filename, path20.extname(filename)), 80) || "\u5BFC\u5165\u7D20\u6750", category = entry2.category != null ? truncate(entry2.category, 40) : null, tags = (Array.isArray(entry2.tags) ? entry2.tags : []).slice(0, 12).map((t2) => truncate(t2, 24)).filter(Boolean), meta3 = entry2.meta && typeof entry2.meta == "object" && !Array.isArray(entry2.meta) ? entry2.meta : {}, rawViews = Array.isArray(entry2.views) ? entry2.views : [], { width, height } = await sharp4(fileBuf).metadata().catch(() => ({ width: null, height: null })), id = crypto7.randomUUID(), ext = magic.ext, absOut = fileAbsPath2(kind, id, ext), tmpFile = `${absOut}.${crypto7.randomUUID()}.tmp`;
        await fsp5.mkdir(myAssetsDir2(kind), { recursive: !0 });
        try {
          await fsp5.writeFile(tmpFile, fileBuf), await fsp5.rename(tmpFile, absOut);
        } finally {
          await fsp5.rm(tmpFile, { force: !0 }).catch(() => {
          });
        }
        try {
          let thumbBuf = await sharp4(fileBuf).rotate().resize({ width: DEFAULT_THUMB_SIZE, height: DEFAULT_THUMB_SIZE, fit: "inside", withoutEnlargement: !0 }).jpeg({ quality: 80 }).toBuffer(), absThumb = thumbAbsPath2(kind, id), tmpThumb = `${absThumb}.${crypto7.randomUUID()}.tmp`;
          try {
            await fsp5.writeFile(tmpThumb, thumbBuf), await fsp5.rename(tmpThumb, absThumb);
          } finally {
            await fsp5.rm(tmpThumb, { force: !0 }).catch(() => {
            });
          }
        } catch {
        }
        let viewRelPaths = [];
        for (let vi = 0; vi < rawViews.length; vi++) {
          let viewFilename = rawViews[vi];
          try {
            let viewBuf = await readValidatedFile(dir, viewFilename), viewMagic = sniffAssetMagic(viewBuf);
            if (!viewMagic || viewMagic.mime === "model/gltf-binary") throw new Error("view \u6587\u4EF6\u683C\u5F0F\u4E0D\u652F\u6301");
            let absViewOut = viewAbsPath(kind, id, vi, viewMagic.ext), tmpView = `${absViewOut}.${crypto7.randomUUID()}.tmp`;
            try {
              await fsp5.writeFile(tmpView, viewBuf), await fsp5.rename(tmpView, absViewOut);
            } finally {
              await fsp5.rm(tmpView, { force: !0 }).catch(() => {
              });
            }
            viewRelPaths.push(toRelPath(absViewOut));
          } catch {
          }
        }
        let now5 = (/* @__PURE__ */ new Date()).toISOString();
        db.insert(schema_exports.myAssets).values({
          id,
          kind,
          title: title2,
          mime: magic.mime,
          fileExt: ext,
          thumbExt: "webp",
          width: width ?? null,
          height: height ?? null,
          sha256: sha,
          category: category ?? null,
          tags: tags.length ? JSON.stringify(tags) : null,
          meta: Object.keys(meta3).length ? JSON.stringify(meta3) : null,
          packId,
          views: viewRelPaths.length ? JSON.stringify(viewRelPaths) : null,
          createdAt: now5
        }).run(), outcome = "created", updatePackProgress(packId, { processed: 1, created: 1 });
      } catch (err) {
        rejectReason = err.message, storeResult(packId, String(filename ?? "(unknown)"), "rejected", rejectReason, storedNonCreated), storedNonCreated < MAX_STORED_NON_CREATED && storedNonCreated++, outcome !== "duplicate" && updatePackProgress(packId, { processed: 1, rejected: 1 });
      }
    }
    finishImport(packId, "done");
  } catch (fatalErr) {
    console.error("[MyAssetImport] \u81F4\u547D\u9519\u8BEF:", fatalErr.message), finishImport(packId, "failed");
  }
}

export { DEFAULT_THUMB_SIZE, MAX_FILE_BYTES, MAX_FINISHED_EMPTY_JOBS, MAX_MANIFEST_BYTES, MAX_MANIFEST_ENTRIES, MAX_STORED_NON_CREATED, WINDOWS_RESERVED_NAMES, _runningImportId, deletePack, fileAbsPath2, finishImport, finishedEmptyJobs, getImportJob, getRunningImportId, initImportService, isBareFilename, listPacks, myAssetsDir2, readJobFromDb, readManifest, readValidatedFile, runImport, safeParseJsonArray2, sha256Of, startImportPack, storeResult, thumbAbsPath2, toRelPath, truncate, updatePackProgress, validateDir, viewAbsPath };
