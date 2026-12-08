// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { DATA_ROOT } from "../utils/paths";

import path17 from "node:path";
import fs17 from "node:fs/promises";
import crypto4 from "node:crypto";
import { Hono } from "hono";
var app28 = new Hono(), ALLOWED_WIDTHS = /* @__PURE__ */ new Set([160, 320, 480, 640, 960]), IMAGE_EXTS2 = /* @__PURE__ */ new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".tiff", ".tif"]), STATIC_ROOT = path17.join(DATA_ROOT, "static"), CACHE_DIR2 = path17.join(DATA_ROOT, "cache", "thumbs"), inFlight2 = /* @__PURE__ */ new Map();
async function generateThumb(srcPath, w) {
  let stat3 = await fs17.stat(srcPath), hash2 = crypto4.createHash("sha1").update(`${srcPath}:${w}:${stat3.mtimeMs}:${stat3.size}`).digest("hex"), cacheFile = path17.join(CACHE_DIR2, `${hash2}.webp`);
  try {
    return await fs17.readFile(cacheFile);
  } catch {
  }
  let sharp5 = (await import("sharp")).default, webpBuf = await sharp5(srcPath).resize({ width: w, height: w, fit: "inside", withoutEnlargement: !0 }).webp({ quality: 78 }).toBuffer();
  return await fs17.mkdir(CACHE_DIR2, { recursive: !0 }), await fs17.writeFile(cacheFile, webpBuf), webpBuf;
}
app28.get("/*", async (c10) => {
  let rawPath = decodeURIComponent(c10.req.path.replace(/^\/static-thumb\//, "").replace(/^\//, "")), ext = path17.extname(rawPath).toLowerCase();
  if (!IMAGE_EXTS2.has(ext))
    return c10.json({ code: 400, message: "\u4E0D\u652F\u6301\u7684\u6587\u4EF6\u7C7B\u578B" }, 400);
  let wParam = c10.req.query("w");
  if (!wParam) return c10.json({ code: 400, message: "w \u53C2\u6570\u5FC5\u586B\uFF08160|320|480|640|960\uFF09" }, 400);
  let w = Number(wParam);
  if (!ALLOWED_WIDTHS.has(w)) return c10.json({ code: 400, message: "w \u987B\u4E3A 160\u3001320\u3001480\u3001640 \u6216 960 \u4E4B\u4E00" }, 400);
  let srcPath = path17.normalize(path17.join(DATA_ROOT, rawPath));
  if (!srcPath.startsWith(STATIC_ROOT + path17.sep) && srcPath !== STATIC_ROOT)
    return c10.json({ code: 400, message: "\u8DEF\u5F84\u975E\u6CD5" }, 400);
  try {
    await fs17.access(srcPath);
  } catch {
    return c10.json({ code: 404, message: "\u6E90\u6587\u4EF6\u4E0D\u5B58\u5728" }, 404);
  }
  let key = `${srcPath}:${w}`, webpBuf;
  try {
    if (!inFlight2.has(key)) {
      let p = generateThumb(srcPath, w).finally(() => inFlight2.delete(key));
      inFlight2.set(key, p);
    }
    webpBuf = await inFlight2.get(key);
  } catch {
    let relUrl = `/static/${rawPath.replace(/^static\//, "")}`;
    return c10.redirect(relUrl, 302);
  }
  return c10.header("Content-Type", "image/webp"), c10.header("Cache-Control", "public, max-age=31536000, immutable"), c10.body(webpBuf);
});
var thumbs_default = app28;

export { ALLOWED_WIDTHS, CACHE_DIR2, IMAGE_EXTS2, STATIC_ROOT, app28, generateThumb, inFlight2, thumbs_default };
