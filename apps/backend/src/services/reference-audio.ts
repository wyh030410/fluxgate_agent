// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkFfmpegSuite, import_fluent_ffmpeg } from "../utils/ffmpeg";
import { STORAGE_ROOT } from "../utils/paths";

import fs9 from "node:fs/promises";
import path9 from "node:path";
import { createHash as createHash9, randomUUID as randomUUID7 } from "node:crypto";
var MAX_BYTES = 15 * 1024 * 1024, INLINE_PROVIDERS = /* @__PURE__ */ new Set(["volcengine", "minimax"]);
function localAudioPath(url2) {
  if (!/^\/?static\//.test(url2)) return null;
  let file4 = path9.resolve(STORAGE_ROOT, url2.replace(/^\/?static\//, ""));
  if (!file4.startsWith(path9.resolve(STORAGE_ROOT) + path9.sep)) throw new Error("\u65E0\u6548\u7684\u672C\u5730\u97F3\u8272\u8DEF\u5F84");
  return file4;
}
function publicAudioUrl(url2) {
  let base7 = (process.env.PUBLIC_BASE_URL || "").trim().replace(/\/+$/, "");
  if (!/^https?:\/\//.test(base7))
    throw new Error("\u5F53\u524D\u89C6\u9891\u6A21\u578B\u9700\u8981\u516C\u7F51\u97F3\u8272\u5730\u5740\u3002\u8BF7\u914D\u7F6E\u540E\u7AEF PUBLIC_BASE_URL\uFF0C\u6216\u5207\u6362\u81F3\u652F\u6301\u672C\u5730\u97F3\u8272\u7684 Seedance 2.0 / MiniMax H3\u3002");
  return `${base7}/${url2.replace(/^\//, "")}`;
}
async function prepareReferenceAudio(refs, provider2) {
  let urls = [...new Set((refs || []).map((url2) => url2.trim()).filter(Boolean))], minSeconds = provider2 === "aliyun" ? 1 : 2, durationSum = 0, prepared = [];
  for (let url2 of urls) {
    let file4 = localAudioPath(url2);
    if (!file4) {
      prepared.push(url2);
      continue;
    }
    INLINE_PROVIDERS.has(provider2) || publicAudioUrl(url2);
    let size2;
    try {
      size2 = (await fs9.stat(file4)).size;
    } catch {
      throw new Error("\u89D2\u8272\u97F3\u8272\u6587\u4EF6\u4E0D\u5B58\u5728\uFF0C\u8BF7\u91CD\u65B0\u4E0A\u4F20\u97F3\u8272");
    }
    let ext = path9.extname(file4).toLowerCase();
    if (![".mp3", ".wav", ".m4a", ".aac"].includes(ext)) throw new Error("\u53C2\u8003\u97F3\u8272\u4EC5\u652F\u6301 MP3\u3001WAV\u3001M4A \u6216 AAC");
    if (size2 > 20 * 1024 * 1024) throw new Error("\u97F3\u8272\u6587\u4EF6\u8FC7\u5927\uFF0C\u8BF7\u4E0A\u4F20\u4E0D\u8D85\u8FC7 20MB \u7684\u97F3\u9891");
    let suite = await checkFfmpegSuite();
    if (!suite.ffprobe) throw new Error("\u97F3\u8272\u6821\u9A8C\u9700\u8981 FFprobe\uFF0C\u8BF7\u4FEE\u590D\u540E\u7AEF FFprobe \u914D\u7F6E\u540E\u91CD\u8BD5");
    let duration3 = await new Promise((resolve10, reject3) => {
      import_fluent_ffmpeg.default.ffprobe(file4, (error48, metadata) => {
        if (error48 || !metadata.streams.some((stream2) => stream2.codec_type === "audio")) {
          reject3(new Error("\u65E0\u6CD5\u8BFB\u53D6\u97F3\u8272\u6587\u4EF6\uFF0C\u8BF7\u4E0A\u4F20\u6709\u6548\u7684\u4EBA\u58F0\u97F3\u9891"));
          return;
        }
        resolve10(Number(metadata.format.duration));
      });
    });
    if (!Number.isFinite(duration3) || duration3 < minSeconds || duration3 > 15)
      throw new Error(`\u5F53\u524D\u6A21\u578B\u8981\u6C42\u6BCF\u6BB5\u53C2\u8003\u97F3\u8272\u4E3A ${minSeconds}\u201315 \u79D2\uFF0C\u8BF7\u88C1\u526A\u6216\u91CD\u65B0\u4E0A\u4F20`);
    if (durationSum += duration3, durationSum > 15.05) throw new Error("\u672C\u6B21\u5F15\u7528\u7684\u97F3\u8272\u603B\u65F6\u957F\u4E0D\u80FD\u8D85\u8FC7 15 \u79D2\uFF0C\u8BF7\u51CF\u5C11\u5F15\u7528\u6216\u7F29\u77ED\u97F3\u8272\u6837\u672C");
    if (ext === ".wav" || ext === ".mp3") {
      if (size2 > MAX_BYTES) throw new Error("\u5F53\u524D\u6A21\u578B\u8981\u6C42\u6BCF\u6BB5\u53C2\u8003\u97F3\u8272\u4E0D\u8D85\u8FC7 15MB\uFF0C\u8BF7\u538B\u7F29\u6216\u91CD\u65B0\u4E0A\u4F20");
      prepared.push(url2.replace(/^\//, ""));
      continue;
    }
    if (!suite.ffmpeg) throw new Error("M4A / AAC \u97F3\u8272\u9700\u8981 FFmpeg \u8F6C\u6362\uFF0C\u8BF7\u4FEE\u590D\u914D\u7F6E\u6216\u4E0A\u4F20 WAV / MP3");
    let relative4 = `static/voice-references/${createHash9("sha256").update(await fs9.readFile(file4)).digest("hex")}.wav`, target = localAudioPath(relative4);
    await fs9.mkdir(path9.dirname(target), { recursive: !0 });
    try {
      await fs9.access(target);
    } catch {
      let temporary = `${target}.${randomUUID7()}.wav`;
      try {
        await new Promise((resolve10, reject3) => {
          (0, import_fluent_ffmpeg.default)(file4).noVideo().audioChannels(1).audioFrequency(48e3).audioCodec("pcm_s16le").format("wav").on("end", () => resolve10()).on("error", () => reject3(new Error("\u97F3\u8272\u8F6C\u6362\u5931\u8D25\uFF0C\u8BF7\u6539\u7528 WAV / MP3 \u6587\u4EF6"))).save(temporary);
        }), await fs9.rename(temporary, target);
      } finally {
        await fs9.rm(temporary, { force: !0 });
      }
    }
    prepared.push(relative4);
  }
  return prepared;
}
async function resolveReferenceAudioUrls(refs, provider2) {
  return Promise.all((refs || []).map(async (url2) => {
    let file4 = localAudioPath(url2);
    if (!file4) return url2;
    if (!INLINE_PROVIDERS.has(provider2)) return publicAudioUrl(url2);
    let bytes = await fs9.readFile(file4);
    if (bytes.length > MAX_BYTES) throw new Error("\u53C2\u8003\u97F3\u8272\u4E0D\u80FD\u8D85\u8FC7 15MB");
    return `data:audio/${path9.extname(file4).toLowerCase() === ".mp3" ? "mp3" : "wav"};base64,${bytes.toString("base64")}`;
  }));
}

export { INLINE_PROVIDERS, MAX_BYTES, localAudioPath, prepareReferenceAudio, publicAudioUrl, resolveReferenceAudioUrls };
