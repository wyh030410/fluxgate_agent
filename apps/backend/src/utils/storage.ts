// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STORAGE_ROOT } from "./paths";

import fs6 from "fs";
import path7 from "path";
import sharp from "sharp";
import { v4 } from "uuid";
async function downloadFile(url2, subDir) {
  let dir = path7.join(STORAGE_ROOT, subDir);
  fs6.mkdirSync(dir, { recursive: !0 });
  let resp = await fetch(url2);
  if (!resp.ok) throw new Error(`Download failed: ${resp.status}`);
  let buffer = Buffer.from(await resp.arrayBuffer()), ext = resolveFileExt(url2, resp.headers.get("content-type"), buffer), filename = `${v4()}${ext}`, filePath = path7.join(dir, filename);
  return fs6.writeFileSync(filePath, buffer), `static/${subDir}/${filename}`;
}
async function saveUploadedFile(data, subDir, originalName) {
  let dir = path7.join(STORAGE_ROOT, subDir);
  fs6.mkdirSync(dir, { recursive: !0 });
  let ext = path7.extname(originalName) || ".bin", filename = `${v4()}${ext}`, filePath = path7.join(dir, filename);
  return fs6.writeFileSync(filePath, Buffer.from(data)), `static/${subDir}/${filename}`;
}
function sniffMediaExt(buf) {
  if (buf.length >= 8 && buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71) return ".png";
  if (buf.length >= 3 && buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return ".jpg";
  if (buf.length >= 6 && buf.subarray(0, 3).toString("latin1") === "GIF") return ".gif";
  if (buf.length >= 12 && buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return ".webp";
  if (buf.length >= 12 && buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WAVE") return ".wav";
  if (buf.length >= 2 && buf[0] === 66 && buf[1] === 77) return ".bmp";
  if (buf.length >= 12 && buf.subarray(4, 8).toString("latin1") === "ftyp") {
    let brand = buf.subarray(8, 12).toString("latin1");
    return brand === "avif" || brand === "avis" ? ".avif" : brand === "qt  " ? ".mov" : brand.startsWith("M4A") ? ".m4a" : ".mp4";
  }
  return buf.length >= 4 && buf[0] === 26 && buf[1] === 69 && buf[2] === 223 && buf[3] === 163 ? ".webm" : "";
}
function resolveFileExt(url2, contentType, buf) {
  let fromUrl = getExtFromUrl(url2).toLowerCase();
  if (KNOWN_MEDIA_EXT.has(fromUrl)) return fromUrl;
  let ct = String(contentType || "").split(";")[0].trim().toLowerCase();
  if (CONTENT_TYPE_EXT[ct]) return CONTENT_TYPE_EXT[ct];
  let sniffed = sniffMediaExt(buf);
  return sniffed || fromUrl || ".bin";
}
function getExtFromUrl(url2) {
  try {
    let pathname = new URL(url2).pathname, ext = path7.extname(pathname);
    if (ext && ext.length <= 5) return ext;
  } catch {
  }
  return ".bin";
}
function getAbsolutePath2(relativePath) {
  return relativePath.startsWith("static/") ? path7.join(STORAGE_ROOT, "..", relativePath) : path7.join(STORAGE_ROOT, relativePath);
}
async function saveBase64Image(base64Data, mimeType, subDir) {
  let dir = path7.join(STORAGE_ROOT, subDir);
  fs6.mkdirSync(dir, { recursive: !0 });
  let buffer = Buffer.from(base64Data, "base64"), ext = sniffMediaExt(buffer) || mimeTypeToExt(mimeType), filename = `${v4()}${ext}`, filePath = path7.join(dir, filename);
  return fs6.writeFileSync(filePath, buffer), `static/${subDir}/${filename}`;
}
function thumbPathFor(relativePath) {
  return relativePath.replace(/\.[^./]+$/, "_thumb.webp");
}
async function generateImageThumb(relativePath) {
  try {
    let thumbRel = thumbPathFor(relativePath);
    return await sharp(getAbsolutePath2(relativePath)).rotate().resize({ width: 400, withoutEnlargement: !0 }).webp({ quality: 78 }).toFile(getAbsolutePath2(thumbRel)), thumbRel;
  } catch (err) {
    return console.warn(`[storage] \u7F29\u7565\u56FE\u751F\u6210\u5931\u8D25 ${relativePath}:`, err.message), null;
  }
}
function readImageAsDataUrl(relativePath) {
  let filePath = getAbsolutePath2(relativePath), buffer = fs6.readFileSync(filePath), ext = path7.extname(filePath).toLowerCase();
  return `data:${extToMimeType(ext)};base64,${buffer.toString("base64")}`;
}
async function readImageAsCompressedDataUrl(relativePath, options4 = {}) {
  return compressImageAsDataUrl(getAbsolutePath2(relativePath), options4);
}
async function fetchImageAsCompressedDataUrl(url2, options4 = {}) {
  let resp = await fetch(url2, { signal: AbortSignal.timeout(3e4) });
  if (!resp.ok) throw new Error(`\u4E0B\u8F7D\u53C2\u8003\u56FE\u5931\u8D25: HTTP ${resp.status}`);
  return compressImageAsDataUrl(Buffer.from(await resp.arrayBuffer()), options4);
}
async function compressImageAsDataUrl(input2, options4 = {}) {
  let maxWidth = options4.maxWidth ?? 768, maxHeight = options4.maxHeight ?? 768, quality = options4.quality ?? 68, resized = sharp(input2).rotate().resize({
    width: maxWidth,
    height: maxHeight,
    fit: "inside",
    withoutEnlargement: !0
  });
  return `data:image/jpeg;base64,${((await resized.metadata()).hasAlpha ? await resized.flatten({ background: "#ffffff" }).jpeg({ quality, mozjpeg: !0 }).toBuffer() : await resized.jpeg({ quality, mozjpeg: !0 }).toBuffer()).toString("base64")}`;
}
function parseDataUrl(dataUrl) {
  let match2 = String(dataUrl || "").match(/^data:([^;]+);base64,(.+)$/);
  return match2 ? {
    mimeType: match2[1],
    data: match2[2]
  } : null;
}
function mimeTypeToExt(mimeType) {
  return {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif"
  }[mimeType] || ".png";
}
function extToMimeType(ext) {
  return {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif"
  }[ext] || "image/png";
}
let KNOWN_MEDIA_EXT, CONTENT_TYPE_EXT;


    KNOWN_MEDIA_EXT = /* @__PURE__ */ new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".avif", ".mp4", ".webm", ".mov", ".m4v", ".mp3", ".wav", ".m4a", ".ogg"]), CONTENT_TYPE_EXT = {
      "image/png": ".png",
      "image/jpeg": ".jpg",
      "image/jpg": ".jpg",
      "image/webp": ".webp",
      "image/gif": ".gif",
      "image/bmp": ".bmp",
      "image/avif": ".avif",
      "video/mp4": ".mp4",
      "video/webm": ".webm",
      "video/quicktime": ".mov",
      "audio/mpeg": ".mp3",
      "audio/wav": ".wav",
      "audio/x-wav": ".wav",
      "audio/mp4": ".m4a",
      "audio/ogg": ".ogg"
    };

export { CONTENT_TYPE_EXT, KNOWN_MEDIA_EXT, compressImageAsDataUrl, downloadFile, extToMimeType, fetchImageAsCompressedDataUrl, generateImageThumb, getAbsolutePath2, getExtFromUrl, mimeTypeToExt, parseDataUrl, readImageAsCompressedDataUrl, readImageAsDataUrl, resolveFileExt, saveBase64Image, saveUploadedFile, sniffMediaExt, thumbPathFor };
