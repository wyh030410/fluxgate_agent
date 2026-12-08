// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getActiveConfig, getConfigById } from "../services/ai";
import { getContentLanguage } from "../services/app-settings";
import { resolveStoryboardVoiceReferences } from "../services/character-voice-references";
import { isEpisodeLocked } from "../services/episode-lock";
import { generateImage, generateVideo, recoverVideoTask } from "../services/generation";
import { getDramaStylePrompt } from "../services/style-preset";
import { isRealisticStyle } from "../services/style-realistic";
import { safeTaskError } from "../services/video-download";
import { badRequest, conflict, created, success } from "../utils/response";
import { logTaskError, logTaskPayload, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";

/* ---- */

var app6 = new Hono();
app6.post("/:id/recover", async (c10) => {
  try {
    return await recoverVideoTask(Number(c10.req.param("id"))), success(c10, { id: Number(c10.req.param("id")) });
  } catch (error48) {
    return badRequest(c10, safeTaskError(error48));
  }
});
app6.get("/:id/diagnostics", async (c10) => {
  let [task] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, Number(c10.req.param("id"))));
  return task ? success(c10, {
    id: task.id,
    upstreamTaskId: task.taskId,
    provider: task.provider,
    model: task.model,
    status: task.status,
    stage: task.stage,
    errorCode: task.errorCode,
    error: safeTaskError(task.errorMsg),
    hasResult: !!task.resultUrl,
    hasLocalFile: !!task.localPath,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    version: process.env.FLUXGATE_STUDIO_VERSION || "development"
  }) : badRequest(c10, "\u4EFB\u52A1\u4E0D\u5B58\u5728");
});
var WAN_MEDIA_TYPES = /* @__PURE__ */ new Set([
  "first_frame",
  "last_frame",
  "reference_image",
  "reference_video",
  "reference_audio",
  "file",
  "link"
]);
function normalizeVideoRequest(body6) {
  let input2 = body6.input && typeof body6.input == "object" && !Array.isArray(body6.input) ? body6.input : {}, parameters = body6.parameters && typeof body6.parameters == "object" && !Array.isArray(body6.parameters) ? body6.parameters : {}, media = Array.isArray(input2.media) ? input2.media : [], mediaUrls = (type) => media.filter((item) => item?.type === type).map((item) => item?.url);
  return {
    ...body6,
    prompt: body6.prompt ?? input2.prompt ?? "",
    reference_image_urls: body6.reference_image_urls ?? mediaUrls("reference_image"),
    reference_video_urls: body6.reference_video_urls ?? mediaUrls("reference_video"),
    reference_audio_urls: body6.reference_audio_urls ?? mediaUrls("reference_audio"),
    first_frame_url: body6.first_frame_url ?? mediaUrls("first_frame")[0],
    last_frame_url: body6.last_frame_url ?? mediaUrls("last_frame")[0],
    file_url: body6.file_url ?? mediaUrls("file")[0],
    link_url: body6.link_url ?? mediaUrls("link")[0],
    generate_audio: body6.generate_audio ?? parameters.audio,
    duration: body6.duration ?? parameters.duration,
    aspect_ratio: body6.aspect_ratio ?? parameters.ratio,
    resolution: body6.resolution ?? parameters.resolution,
    seed: body6.seed ?? parameters.seed,
    prompt_extend: body6.prompt_extend ?? parameters.prompt_extend,
    watermark: body6.watermark ?? parameters.watermark,
    official_media: media
  };
}
function validateVideoRequest(body6, provider2) {
  for (let key of ["reference_image_urls", "reference_video_urls", "reference_audio_urls"]) {
    if (body6[key] !== void 0 && !Array.isArray(body6[key])) return `${key} \u5FC5\u987B\u4E3A\u6570\u7EC4`;
    if (Array.isArray(body6[key]) && body6[key].some((url2) => typeof url2 != "string" || !url2.trim()))
      return `${key} \u4E2D\u7684\u6BCF\u4E2A URL \u90FD\u5FC5\u987B\u4E3A\u975E\u7A7A\u5B57\u7B26\u4E32`;
  }
  if (body6.official_media.length) {
    for (let item of body6.official_media)
      if (!item || typeof item != "object" || !WAN_MEDIA_TYPES.has(item.type) || typeof item.url != "string" || !item.url.trim())
        return "input.media \u4E2D\u7684\u6BCF\u9879\u90FD\u5FC5\u987B\u5305\u542B\u5B98\u65B9\u652F\u6301\u7684 type \u548C\u975E\u7A7A url";
    for (let type of ["first_frame", "last_frame", "file", "link"])
      if (body6.official_media.filter((item) => item.type === type).length > 1)
        return `Wan 3.0 input.media \u4E2D ${type} \u6700\u591A 1 \u9879`;
  }
  let imgs = body6.reference_image_urls.length, vids = body6.reference_video_urls.length, auds = body6.reference_audio_urls.length, first2 = !!body6.first_frame_url, last2 = !!body6.last_frame_url, file4 = !!body6.file_url, link = !!body6.link_url;
  if ((provider2 || "").toLowerCase() === "aliyun") {
    if (imgs > 10 || vids > 5 || auds > 5) return "Wan 3.0 \u53C2\u8003\u7D20\u6750\u8D85\u9650\uFF1A\u56FE\u7247\u226410\u3001\u89C6\u9891\u22645\u3001\u97F3\u9891\u22645";
    if (last2 && !first2) return "Wan 3.0 \u5C3E\u5E27\u5FC5\u987B\u4E0E\u9996\u5E27\u540C\u65F6\u4F20\u5165";
    if (file4 && link) return "Wan 3.0 file \u4E0E link \u4E0D\u80FD\u540C\u65F6\u4F20\u5165";
    if ((first2 || last2) && (imgs + vids + auds > 0 || file4 || link))
      return "Wan 3.0 \u7684 first_frame/last_frame \u4E0D\u80FD\u4E0E reference_image/reference_video/reference_audio/file/link \u6DF7\u7528";
    if (imgs + vids + auds + Number(first2) + Number(last2) + Number(file4) + Number(link) > 20) return "Wan 3.0 input.media \u6700\u591A 20 \u9879";
  } else {
    if (imgs > 9 || vids > 3 || auds > 3) return "\u53C2\u8003\u7D20\u6750\u8D85\u9650\uFF1A\u56FE\u7247\u22649\u3001\u89C6\u9891\u22643\u3001\u97F3\u9891\u22643";
    if (auds > 0 && imgs + vids === 0) return "\u53C2\u8003\u97F3\u9891\u9700\u8981\u81F3\u5C11 1 \u4E2A\u53C2\u8003\u56FE\u7247\u6216\u89C6\u9891";
  }
  return !String(body6.prompt || "").trim() && imgs + vids + auds === 0 && !first2 && !last2 && !file4 && !link ? "\u89C6\u9891\u751F\u6210\u9700\u8981\u81F3\u5C11\u4E00\u4E2A\u53C2\u8003\u7D20\u6750\u6216 prompt" : null;
}
app6.post("/", async (c10) => {
  let body6 = await c10.req.json(), type = body6.type;
  if (type !== "image" && type !== "video") return badRequest(c10, "type \u5FC5\u987B\u4E3A image \u6216 video");
  if (type === "image" && !body6.prompt)
    return badRequest(c10, "\u63D0\u793A\u8BCD\u5FC5\u586B");
  let videoBody = type === "video" ? normalizeVideoRequest(body6) : null;
  try {
    if (type === "video" && body6.storyboard_id) {
      let [latest] = await db.select().from(schema_exports.sysTask).where(and(
        eq(schema_exports.sysTask.type, "video"),
        eq(schema_exports.sysTask.storyboardId, Number(body6.storyboard_id))
      )).orderBy(desc(schema_exports.sysTask.id)).limit(1);
      if (latest?.status === "processing") return badRequest(c10, "\u8BE5\u5206\u955C\u5DF2\u6709\u8FD0\u884C\u4E2D\u7684\u4EFB\u52A1\uFF0C\u8BF7\u7B49\u5F85\u7ED3\u679C");
      if (latest?.status === "failed" && body6.force_new !== !0)
        return badRequest(c10, "\u8BF7\u5148\u6062\u590D\u539F\u4EFB\u52A1\uFF1B\u91CD\u65B0\u751F\u6210\u9700\u660E\u786E\u786E\u8BA4\u53EF\u80FD\u518D\u6B21\u8BA1\u8D39");
    }
    let configId = body6.config_id, episodeResolution, storyboardDramaId;
    if (body6.storyboard_id) {
      let [sb2] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, Number(body6.storyboard_id)));
      if (sb2) {
        let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, sb2.episodeId));
        if (isEpisodeLocked(ep2))
          return conflict(
            c10,
            ep2?.episodeNumber ? `\u7B2C ${ep2.episodeNumber} \u96C6\u5DF2\u6807\u8BB0\u6210\u7247\u5B8C\u6210\u5E76\u9501\u5B9A\uFF0C\u4E0D\u80FD\u521B\u5EFA\u65B0\u4EFB\u52A1\u3002` : "\u8BE5\u96C6\u5DF2\u6807\u8BB0\u6210\u7247\u5B8C\u6210\u5E76\u9501\u5B9A\uFF0C\u4E0D\u80FD\u521B\u5EFA\u65B0\u4EFB\u52A1\u3002",
            "episode_locked"
          );
        let locked = type === "image" ? ep2?.imageConfigId : ep2?.videoConfigId;
        if (locked != null && configId == null && (configId = locked), type === "video" && configId == null && ep2?.dramaId) {
          let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, ep2.dramaId));
          drama?.defaultVideoConfigId && (configId = drama.defaultVideoConfigId);
        }
        type === "video" && ep2?.resolution && (episodeResolution = ep2.resolution), storyboardDramaId = ep2?.dramaId ?? void 0;
      }
    }
    if (type === "video" && videoBody) {
      let effectiveConfig = configId ? await getConfigById(configId) ?? await getActiveConfig("video") : await getActiveConfig("video"), validationError = validateVideoRequest(videoBody, effectiveConfig?.provider);
      if (validationError) return badRequest(c10, validationError);
      let voices = await resolveStoryboardVoiceReferences(String(videoBody.prompt || ""), Number(body6.storyboard_id) || void 0, videoBody.reference_audio_urls);
      if (videoBody.prompt = voices.prompt, videoBody.reference_audio_urls = voices.audioUrls, voices.hasVoiceReferences && videoBody.generate_audio === !1) return badRequest(c10, "\u5F15\u7528\u89D2\u8272\u97F3\u8272\u65F6\u9700\u8981\u5F00\u542F\u89C6\u9891\u58F0\u97F3");
      let referenceError = validateVideoRequest(videoBody, effectiveConfig?.provider);
      if (referenceError) return badRequest(c10, referenceError);
    }
    logTaskStart("TaskAPI", "generate", {
      type,
      storyboardId: body6.storyboard_id,
      sceneId: body6.scene_id,
      characterId: body6.character_id,
      dramaId: body6.drama_id
    }), logTaskPayload("TaskAPI", "request body", body6);
    let videoPrompt = videoBody?.prompt;
    if (type === "video" && String(videoPrompt || "").trim()) {
      let dramaId = body6.drama_id ?? storyboardDramaId ?? null, stylePrompt = await getDramaStylePrompt(dramaId);
      if (stylePrompt && (videoPrompt = `${stylePrompt}\uFF0C
${videoPrompt}`), videoBody.first_frame_url) {
        let hint = await getContentLanguage() === "en" ? "Use the reference image as the first frame; keep the original composition, perspective, character proportions and appearance." : "\u4EE5\u53C2\u8003\u56FE\u4E3A\u9996\u5E27\uFF0C\u4FDD\u6301\u539F\u6709\u6784\u56FE\u3001\u89C6\u89D2\u3001\u4EBA\u7269\u6BD4\u4F8B\u4E0E\u5916\u89C2\u3002";
        videoPrompt = `${videoPrompt}

${hint}`;
      }
      if (storyboardDramaId) {
        let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, storyboardDramaId));
        if (drama?.style) {
          let [preset] = await db.select().from(schema_exports.stylePresets).where(and(eq(schema_exports.stylePresets.value, drama.style), eq(schema_exports.stylePresets.isActive, !0)));
          if (isRealisticStyle(preset)) {
            let skinHint = await getContentLanguage() === "en" ? "Real skin texture, no airbrushing, no plastic appearance." : "\u771F\u5B9E\u76AE\u80A4\u7EB9\u7406\u3001\u4E0D\u78E8\u76AE\u3001\u4E0D\u5851\u6599\u611F\u3002";
            videoPrompt = `${videoPrompt}

${skinHint}`;
          }
        }
      }
    }
    let id = type === "image" ? await generateImage({
      storyboardId: body6.storyboard_id,
      dramaId: body6.drama_id,
      sceneId: body6.scene_id,
      characterId: body6.character_id,
      prompt: body6.prompt,
      model: body6.model,
      size: body6.size,
      referenceImages: body6.reference_images,
      frameType: body6.frame_type,
      configId
    }) : await generateVideo({
      forceNew: body6.force_new === !0,
      storyboardId: body6.storyboard_id,
      dramaId: body6.drama_id,
      prompt: videoPrompt,
      model: videoBody.model,
      referenceMode: "reference",
      imageUrl: videoBody.image_url,
      firstFrameUrl: videoBody.first_frame_url,
      lastFrameUrl: videoBody.last_frame_url,
      referenceImageUrls: videoBody.reference_image_urls,
      referenceVideoUrls: videoBody.reference_video_urls,
      referenceAudioUrls: videoBody.reference_audio_urls,
      referenceFileUrl: videoBody.file_url,
      referenceLinkUrl: videoBody.link_url,
      generateAudio: videoBody.generate_audio,
      duration: videoBody.duration,
      aspectRatio: videoBody.aspect_ratio,
      resolution: episodeResolution || videoBody.resolution,
      seed: videoBody.seed,
      promptExtend: videoBody.prompt_extend,
      watermark: videoBody.watermark,
      configId
    }), [record4] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id));
    return logTaskSuccess("TaskAPI", "generate", { taskId: id, type, provider: record4?.provider }), created(c10, record4);
  } catch (err) {
    return logTaskError("TaskAPI", "generate", { type, error: err.message }), badRequest(c10, err.message);
  }
});
app6.get("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [row] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id));
  return success(c10, row || null);
});
app6.get("/", async (c10) => {
  let type = c10.req.query("type"), storyboardId = c10.req.query("storyboard_id"), dramaId = c10.req.query("drama_id"), rows = await db.select().from(schema_exports.sysTask);
  return type && (rows = rows.filter((r) => r.type === type)), storyboardId && (rows = rows.filter((r) => r.storyboardId === Number(storyboardId))), dramaId && (rows = rows.filter((r) => r.dramaId === Number(dramaId))), success(c10, rows);
});
app6.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [task] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id));
  return task?.status === "processing" ? badRequest(c10, "\u4EFB\u52A1\u8FD0\u884C\u4E2D\uFF0C\u6682\u4E0D\u80FD\u5220\u9664") : (await db.delete(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id)), success(c10));
});
var tasks_default = app6;

export { WAN_MEDIA_TYPES, app6, normalizeVideoRequest, tasks_default, validateVideoRequest };
