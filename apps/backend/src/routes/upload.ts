// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUDIO_MAX_BYTES, AudioUploadError, saveAudioUpload } from "../utils/audio-upload";
import { badRequest, success } from "../utils/response";
import { generateImageThumb, saveUploadedFile } from "../utils/storage";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

var app7 = new Hono();
app7.post("/image", async (c10) => {
  let file4 = (await c10.req.parseBody()).file;
  if (!file4 || !(file4 instanceof File))
    return badRequest(c10, "\u6587\u4EF6\u5FC5\u586B");
  let buffer = await file4.arrayBuffer(), path107 = await saveUploadedFile(buffer, "uploads", file4.name);
  return await generateImageThumb(path107), success(c10, { url: `/${path107}`, path: path107 });
});
var VIDEO_EXT = /* @__PURE__ */ new Set([".mp4", ".mov", ".webm", ".m4v"]), VIDEO_MIME = /* @__PURE__ */ new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"]), VIDEO_MAX = 50 * 1024 * 1024;
function extOf(name40) {
  let i = name40.lastIndexOf(".");
  return i >= 0 ? name40.slice(i).toLowerCase() : "";
}
async function saveMediaUpload(c10, kind, allowedExt, allowedMime, maxBytes) {
  let file4 = (await c10.req.parseBody()).file;
  if (!file4 || !(file4 instanceof File))
    return badRequest(c10, "\u6587\u4EF6\u5FC5\u586B");
  let label = kind === "video" ? "\u89C6\u9891" : "\u97F3\u9891", ext = extOf(file4.name), mimeKnown = file4.type && file4.type !== "application/octet-stream";
  if (!allowedExt.has(ext) || mimeKnown && !allowedMime.has(file4.type))
    return badRequest(c10, `\u4EC5\u652F\u6301 ${Array.from(allowedExt).join("/")} \u683C\u5F0F\u7684${label}\u6587\u4EF6`);
  let buffer = await file4.arrayBuffer();
  if (buffer.byteLength > maxBytes)
    return badRequest(c10, `${label}\u6587\u4EF6\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 ${Math.round(maxBytes / 1024 / 1024)}MB`);
  let path107 = await saveUploadedFile(buffer, "uploads", file4.name);
  return success(c10, { url: `/${path107}`, path: path107 });
}
app7.post("/video", async (c10) => saveMediaUpload(c10, "video", VIDEO_EXT, VIDEO_MIME, VIDEO_MAX));
app7.post("/audio", bodyLimit({
  maxSize: AUDIO_MAX_BYTES + 64 * 1024,
  onError: (c10) => badRequest(c10, "\u97F3\u9891\u6587\u4EF6\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 20MB")
}), async (c10) => {
  try {
    let body6 = await c10.req.parseBody();
    return success(c10, await saveAudioUpload(body6.file));
  } catch (error48) {
    if (error48 instanceof AudioUploadError) return badRequest(c10, error48.message);
    throw error48;
  }
});
var upload_default = app7;

export { VIDEO_EXT, VIDEO_MAX, VIDEO_MIME, app7, extOf, saveMediaUpload, upload_default };
