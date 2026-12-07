// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { saveUploadedFile } from "./storage";

var AUDIO_MAX_BYTES = 20 * 1024 * 1024, AUDIO_EXT = /* @__PURE__ */ new Set([".mp3", ".wav", ".m4a", ".aac"]), AUDIO_MIME = /* @__PURE__ */ new Set(["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/wave", "audio/vnd.wave", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/x-aac"]), AudioUploadError = class extends Error {
};
async function saveAudioUpload(file4) {
  if (!(file4 instanceof File)) throw new AudioUploadError("\u6587\u4EF6\u5FC5\u586B");
  let name40 = file4.name.split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 255), ext = file4.name.slice(file4.name.lastIndexOf(".")).toLowerCase(), mime = file4.type.toLowerCase();
  if (!AUDIO_EXT.has(ext) || mime && mime !== "application/octet-stream" && !AUDIO_MIME.has(mime))
    throw new AudioUploadError("\u4EC5\u652F\u6301 .mp3/.wav/.m4a/.aac \u683C\u5F0F\u7684\u97F3\u9891\u6587\u4EF6");
  if (!file4.size) throw new AudioUploadError("\u97F3\u9891\u6587\u4EF6\u4E0D\u80FD\u4E3A\u7A7A");
  if (file4.size > AUDIO_MAX_BYTES) throw new AudioUploadError("\u97F3\u9891\u6587\u4EF6\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 20MB");
  let path107 = await saveUploadedFile(await file4.arrayBuffer(), "uploads", `voice${ext}`);
  return { path: path107, name: name40, url: `/${path107}` };
}

export { AUDIO_EXT, AUDIO_MAX_BYTES, AUDIO_MIME, AudioUploadError, saveAudioUpload };
