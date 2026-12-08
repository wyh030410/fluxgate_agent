// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { checkFfmpegSuite, import_fluent_ffmpeg } from "../utils/ffmpeg";
import { DATA_ROOT, STORAGE_ROOT } from "../utils/paths";
import { now } from "../utils/response";
import { logTaskError, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { extractVideoPoster } from "../utils/video-poster";

import fs12 from "fs";
import path11 from "path";
import { eq } from "drizzle-orm";
import { v4 } from "uuid";
function toAbsPath(relativePath) {
  return path11.isAbsolute(relativePath) ? relativePath : relativePath.startsWith("static/") ? path11.join(DATA_ROOT, relativePath) : path11.join(STORAGE_ROOT, relativePath);
}
async function mergeEpisodeVideos(episodeId, dramaId, storyboardIds) {
  let storyboards2 = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)).orderBy(schema_exports.storyboards.storyboardNumber);
  if (storyboardIds?.length) {
    let allow = new Set(storyboardIds.map(Number));
    storyboards2 = storyboards2.filter((sb2) => allow.has(sb2.id));
  }
  let clips = storyboards2.map((sb2) => ({ sb: sb2, url: sb2.videoUrl || sb2.composedVideoUrl })).filter((c10) => !!c10.url);
  if (clips.length === 0) throw new Error("\u6240\u9009\u955C\u5934\u8FD8\u6CA1\u6709\u53EF\u62FC\u63A5\u7684\u89C6\u9891");
  let suite = await checkFfmpegSuite();
  if (!suite.ffmpeg || !suite.ffprobe)
    throw new Error("\u672C\u673A ffmpeg \u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u62FC\u63A5\u89C6\u9891\uFF08\u5E38\u89C1\u4E8E node_modules \u8DE8\u5E73\u53F0\u62F7\u8D1D\u6216 ffmpeg-static \u4E0B\u8F7D\u635F\u574F\uFF09\u3002\u8BF7\u5220\u9664 node_modules \u540E\u5728\u672C\u673A\u91CD\u65B0 npm install\uFF0C\u6216\u8BBE\u7F6E FFMPEG_BIN \u6307\u5411\u6709\u6548\u7684 ffmpeg \u53EF\u6267\u884C\u6587\u4EF6\u540E\u91CD\u542F\u670D\u52A1");
  let missing = clips.filter((c10) => !fs12.existsSync(toAbsPath(c10.url)));
  if (missing.length > 0) {
    let nums = missing.map((c10) => `S${c10.sb.storyboardNumber}`).join("\u3001");
    throw new Error(`\u955C\u5934 ${nums} \u7684\u89C6\u9891\u6587\u4EF6\u5DF2\u4E22\u5931\uFF08\u672C\u5730\u6587\u4EF6\u4E0D\u5B58\u5728\uFF09\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u8FD9\u4E9B\u955C\u5934\u7684\u89C6\u9891\uFF0C\u6216\u5728\u62FC\u63A5\u65F6\u53D6\u6D88\u52FE\u9009`);
  }
  let videos = clips.map((c10) => c10.url);
  logTaskStart("MergeTask", "episode-merge", { episodeId, dramaId, clips: videos.length });
  let ts2 = now(), res = await db.insert(schema_exports.videoMerges).values({
    episodeId,
    dramaId,
    title: `Episode ${episodeId} Merge`,
    provider: "ffmpeg",
    model: "ffmpeg-concat-h264-aac",
    status: "processing",
    scenes: JSON.stringify(videos),
    createdAt: ts2
  }), mergeId = getInsertId(res);
  return doMerge(mergeId, episodeId, videos).catch(async (err) => {
    logTaskError("MergeTask", "episode-merge", { mergeId, episodeId, error: err.message }), console.error("[Merge] Failed:", err), await db.update(schema_exports.videoMerges).set({ status: "failed", errorMsg: err.message }).where(eq(schema_exports.videoMerges.id, mergeId));
  }), mergeId;
}
async function doMerge(mergeId, episodeId, videos) {
  let listDir = path11.join(STORAGE_ROOT, "temp");
  fs12.mkdirSync(listDir, { recursive: !0 });
  let listPath = path11.join(listDir, `${v4()}.txt`), listContent = videos.map((v10) => `file '${toAbsPath(v10)}'`).join(`
`);
  fs12.writeFileSync(listPath, listContent, "utf-8");
  let outputDir = path11.join(STORAGE_ROOT, "merged");
  fs12.mkdirSync(outputDir, { recursive: !0 });
  let outputFilename = `${v4()}.mp4`, outputPath = path11.join(outputDir, outputFilename);
  await new Promise((resolve10, reject3) => {
    (0, import_fluent_ffmpeg.default)().input(listPath).inputOptions(["-f", "concat", "-safe", "0"]).outputOptions([
      "-fflags",
      "+genpts",
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "23",
      "-c:a",
      "aac",
      "-ar",
      "48000",
      "-b:a",
      "192k",
      "-movflags",
      "+faststart"
    ]).output(outputPath).on("end", () => resolve10()).on("error", (err) => reject3(err)).run();
  }), fs12.unlinkSync(listPath);
  let duration3 = await getVideoDuration(outputPath), mergedRelative = `static/merged/${outputFilename}`;
  await extractVideoPoster(mergedRelative), await db.update(schema_exports.videoMerges).set({ status: "completed", mergedUrl: mergedRelative, duration: duration3, completedAt: now() }).where(eq(schema_exports.videoMerges.id, mergeId)), await db.update(schema_exports.episodes).set({ videoUrl: mergedRelative, updatedAt: now() }).where(eq(schema_exports.episodes.id, episodeId)), logTaskSuccess("MergeTask", "episode-merge", { mergeId, episodeId, output: mergedRelative, duration: duration3, clips: videos.length });
}
function getVideoDuration(filePath) {
  return new Promise((resolve10) => {
    import_fluent_ffmpeg.default.ffprobe(filePath, (err, metadata) => {
      if (err) {
        resolve10(0);
        return;
      }
      resolve10(Math.round(metadata.format.duration || 0));
    });
  });
}

export { doMerge, getVideoDuration, mergeEpisodeVideos, toAbsPath };
