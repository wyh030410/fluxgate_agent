// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getOrFetchCacheFile, isValidLibraryKey, readCacheFile } from "../services/asset-cache";
import { readMyAssetFile, readMyAssetThumb } from "../services/my-assets";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

var SHA256_RE2 = /^[a-f0-9]{64}$/, MY_ASSET_ID_RE = /^[0-9a-f-]{36}$/;
function parseFiles(s) {
  if (!s) return [];
  try {
    let v10 = JSON.parse(s);
    return Array.isArray(v10) ? v10 : [];
  } catch {
    return [];
  }
}
function sendImage(c10, data, mime, cacheControl2) {
  return c10.header("Content-Type", mime), c10.header("Cache-Control", cacheControl2), c10.header("X-Content-Type-Options", "nosniff"), c10.header("Cross-Origin-Resource-Policy", "same-origin"), c10.body(data);
}
async function serveLibraryFile(c10, library, sha2566) {
  if (!isValidLibraryKey(library)) return c10.json({ code: 400, message: "\u975E\u6CD5 library key" }, 400);
  if (!SHA256_RE2.test(sha2566)) return c10.json({ code: 400, message: "\u975E\u6CD5 sha256" }, 400);
  let items = db.select({ files: schema_exports.assetItems.files }).from(schema_exports.assetItems).where(eq(schema_exports.assetItems.library, library)).all(), declaredMime = null;
  for (let item of items) {
    let f = parseFiles(item.files).find((x2) => x2.sha256 === sha2566);
    if (f) {
      declaredMime = f.mime;
      break;
    }
  }
  if (!declaredMime) return c10.json({ code: 404, message: "\u6587\u4EF6\u4E0D\u5728\u5F53\u524D\u7D20\u6750\u5E93\u7D22\u5F15\u4E2D" }, 404);
  let immutable = "public, max-age=31536000, immutable", cached3 = await readCacheFile(library, sha2566);
  if (cached3) return sendImage(c10, cached3.data, cached3.mime, immutable);
  let lib = db.select().from(schema_exports.assetLibraries).where(eq(schema_exports.assetLibraries.key, library)).get(), baseUrls = [];
  try {
    baseUrls = lib?.baseUrls ? JSON.parse(lib.baseUrls) : [];
  } catch {
    baseUrls = [];
  }
  try {
    await getOrFetchCacheFile(library, sha2566, baseUrls, declaredMime);
    let downloaded = await readCacheFile(library, sha2566);
    return downloaded ? sendImage(c10, downloaded.data, downloaded.mime, immutable) : c10.json({ code: 500, message: "\u4E0B\u8F7D\u540E\u8BFB\u53D6\u5931\u8D25" }, 500);
  } catch (err) {
    return c10.json({ code: 502, message: err.message }, 502);
  }
}
async function serveMyAsset(c10, id, which) {
  if (!MY_ASSET_ID_RE.test(id)) return c10.json({ code: 404, message: "\u7D20\u6750\u4E0D\u5B58\u5728" }, 404);
  let result2 = which === "file" ? await readMyAssetFile(id) : await readMyAssetThumb(id);
  return result2 ? sendImage(c10, result2.data, result2.mime, "public, max-age=86400") : c10.json({ code: 404, message: "\u7D20\u6750\u4E0D\u5B58\u5728" }, 404);
}
var app33 = new Hono();
app33.use("*", async (c10, next) => c10.req.method !== "GET" && c10.req.method !== "HEAD" ? c10.json({ code: 405, message: "Method Not Allowed" }, 405) : (c10.req.header("sec-fetch-site") || "").toLowerCase() === "cross-site" ? c10.json({ code: 403, message: "\u8DE8\u7AD9\u8BF7\u6C42\u88AB\u62D2\u7EDD / Cross-site request rejected", reason: "forbidden_origin" }, 403) : next());
app33.get("/library/:library/:sha256", (c10) => serveLibraryFile(c10, c10.req.param("library"), c10.req.param("sha256")));
app33.get("/mine/:id/file", (c10) => serveMyAsset(c10, c10.req.param("id"), "file"));
app33.get("/mine/:id/thumb", (c10) => serveMyAsset(c10, c10.req.param("id"), "thumb"));
var asset_media_default = app33;

export { MY_ASSET_ID_RE, SHA256_RE2, app33, asset_media_default, parseFiles, sendImage, serveLibraryFile, serveMyAsset };
