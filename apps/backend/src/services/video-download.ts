// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STORAGE_ROOT } from "../utils/paths";

import fs7 from "node:fs";
import path8 from "node:path";
import { Readable as Readable4, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
var VideoDownloadError = class extends Error {
  constructor(code, message, retryable = !1) {
    super(message);
    this.code = code;
    this.retryable = retryable;
  }
  code;
  retryable;
};
function safeTaskError(error48) {
  return String(error48 instanceof Error ? error48.message : error48 || "Unknown failure").replace(/https?:\/\/[^\s"'<>]+/gi, "[URL omitted]").replace(/(Bearer\s+)\S+/gi, "$1[redacted]").replace(/((?:api[_-]?key|signature|token|secret)\s*["']?\s*[:=]\s*["']?)[^\s,"'}&]+/gi, "$1[redacted]").replace(/\bsk-[\w-]+/g, "[redacted]").slice(0, 600);
}
async function downloadVideo(url2, taskId, options4 = {}) {
  let parsed = new URL(url2);
  if (!["http:", "https:"].includes(parsed.protocol)) throw new VideoDownloadError("download_url", "Invalid video URL protocol");
  let root2 = options4.root ?? STORAGE_ROOT, dir = path8.join(root2, "videos");
  await fs7.promises.mkdir(dir, { recursive: !0 });
  let partial3 = path8.join(dir, `task-${taskId}.part`), attempts = options4.attempts ?? 3, maxBytes = options4.maxBytes ?? 512 * 1024 * 1024;
  for (let attempt = 0; attempt < attempts; attempt++)
    try {
      let signal = AbortSignal.timeout(options4.timeoutMs ?? 12e4), resp = await fetch(url2, { signal });
      if (!resp.ok)
        throw await resp.body?.cancel(), new VideoDownloadError("download_http", `Video download HTTP ${resp.status}`, [408, 429].includes(resp.status) || resp.status >= 500);
      if (Number(resp.headers.get("content-length")) > maxBytes)
        throw await resp.body?.cancel(), new VideoDownloadError("download_size", "Video exceeds download size limit");
      if (!resp.body) throw new VideoDownloadError("download_empty", "Empty video response", !0);
      let bytes = 0, head2 = Buffer.alloc(0), validator7 = new Transform({ transform(chunk2, _encoding, callback) {
        if (bytes += chunk2.length, head2.length < 16 && (head2 = Buffer.concat([head2, chunk2.subarray(0, 16 - head2.length)])), bytes > maxBytes) return callback(new VideoDownloadError("download_size", "Video exceeds download size limit"));
        callback(null, chunk2);
      } });
      await pipeline(Readable4.fromWeb(resp.body), validator7, fs7.createWriteStream(partial3), { signal });
      let mp4 = head2.length >= 12 && head2.toString("ascii", 4, 8) === "ftyp", webm = head2.length >= 4 && head2.readUInt32BE(0) === 440786851;
      if (!mp4 && !webm) throw new VideoDownloadError("download_format", "Response is not an MP4 or WebM video");
      let name40 = `task-${taskId}.${webm ? "webm" : "mp4"}`;
      return await fs7.promises.rename(partial3, path8.join(dir, name40)), `static/videos/${name40}`;
    } catch (error48) {
      if (await fs7.promises.rm(partial3, { force: !0 }), !(error48 instanceof VideoDownloadError ? error48.retryable : error48 instanceof TypeError || ["TimeoutError", "AbortError"].includes(error48.name)) || attempt === attempts - 1) throw error48;
      await new Promise((resolve10) => setTimeout(resolve10, (options4.retryDelayMs ?? 1e3) * 2 ** attempt));
    }
  throw new VideoDownloadError("download_failed", "Video download failed");
}

export { VideoDownloadError, downloadVideo, safeTaskError };
