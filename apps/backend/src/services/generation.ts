// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { reensurePlatformKeyOn401, triggerCatalogRefreshOnModelDenied } from "../integration/fluxgate";
import { parseGatewayError } from "../integration/gateway-errors";
import { getImageAdapter, getVideoAdapter } from "./adapters/registry";
import { getActiveConfig, getConfigById } from "./ai";
import { EpisodeLockedError, isEpisodeLocked } from "./episode-lock";
import { prepareReferenceAudio, resolveReferenceAudioUrls } from "./reference-audio";
import { downloadVideo, safeTaskError } from "./video-download";
import { closestImageRatio, resolveImagePixelSize } from "../utils/image-size";
import { clampToList, resolveImageCapabilities } from "../utils/media-capabilities";
import { now } from "../utils/response";
import { downloadFile, fetchImageAsCompressedDataUrl, generateImageThumb, getAbsolutePath2, readImageAsCompressedDataUrl, readImageAsDataUrl, saveBase64Image } from "../utils/storage";
import { logTaskError, logTaskPayload, logTaskProgress, logTaskStart, logTaskSuccess, logTaskWarn, redactUrl } from "../utils/task-logger";
import { extractVideoPoster } from "../utils/video-poster";

import fs10 from "node:fs";
import { and, desc, eq, gt } from "drizzle-orm";

/* ---- */


/* ---- */




/* ---- */



var activeTasks = /* @__PURE__ */ new Set(), videoSubmissions = /* @__PURE__ */ new Set();
function runBackground(id, job) {
  activeTasks.has(id) || (activeTasks.add(id), job().catch((error48) => failTask(id, safeTaskError(error48))).finally(() => activeTasks.delete(id)));
}
var taskCompletionCallbacks = [];
function onTaskCompletion(cb3) {
  taskCompletionCallbacks.push(cb3);
}
async function notifyTaskCompletion(sysTaskId, result2) {
  for (let cb3 of taskCompletionCallbacks)
    try {
      await cb3(sysTaskId, result2);
    } catch {
    }
}
var taskLabel = (type) => type === "image" ? "ImageTask" : "VideoTask", POLL_PROFILES = {
  image: { attempts: 120, intervalMs: 5e3, maxDurationMs: 6e5 },
  video: { attempts: 300, intervalMs: 1e4, maxDurationMs: null }
};
async function generateImage(params) {
  if (params.storyboardId) {
    let [sb2] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, params.storyboardId));
    if (sb2) {
      let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, sb2.episodeId));
      if (isEpisodeLocked(ep2)) throw new EpisodeLockedError(sb2.episodeId);
    }
  }
  let config2 = params.configId ? await getConfigById(params.configId, "image") ?? (params.requireSelectedModel ? null : await getActiveConfig("image")) : await getActiveConfig("image");
  if (!config2 && params.requireSelectedModel) throw new Error("\u6240\u9009\u56FE\u7247\u6A21\u578B\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
  if (!config2) throw new Error("\u672A\u914D\u7F6E\u56FE\u7247\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528 AI \u670D\u52A1");
  let caps = resolveImageCapabilities(config2.settings), resolution = clampToList(params.resolution, caps.resolutions, caps.default_resolution), quality = clampToList(params.quality, caps.qualities, caps.default_quality), originalSize = params.size || "1920x1080", ratio = params.aspectRatio || closestImageRatio(originalSize, caps.aspect_ratios), aspectRatio = clampToList(ratio, caps.aspect_ratios, caps.aspect_ratios[0]);
  if (params.requireSelectedModel && (!config2.models?.includes(params.model || config2.model) || params.resolution && params.resolution !== resolution || params.quality && params.quality !== quality || params.aspectRatio && params.aspectRatio !== aspectRatio))
    throw new Error("\u6240\u9009\u56FE\u7247\u6A21\u578B\u6216\u6863\u4F4D\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
  let size2 = resolution ? resolveImagePixelSize(aspectRatio, resolution) : params.aspectRatio ? resolveImagePixelSize(aspectRatio, "1k") : originalSize, id = await createTask("image", config2, {
    storyboardId: params.storyboardId,
    dramaId: params.dramaId,
    sceneId: params.sceneId,
    characterId: params.characterId,
    propId: params.propId,
    prompt: params.prompt,
    model: params.model || config2.model
  }, {
    size: size2,
    aspectRatio,
    resolution,
    quality,
    frameType: params.frameType,
    referenceImages: params.referenceImages
  });
  return logTaskStart("ImageTask", "enqueue", {
    id,
    provider: config2.provider,
    storyboardId: params.storyboardId,
    sceneId: params.sceneId,
    characterId: params.characterId,
    frameType: params.frameType,
    model: params.model || config2.model
  }), logTaskPayload("ImageTask", "enqueue params", {
    id,
    config: { provider: config2.provider, model: config2.model, baseUrl: config2.baseUrl },
    params
  }), id;
}
async function generateVideo(params) {
  let storyboardId = params.storyboardId;
  if (storyboardId && videoSubmissions.has(storyboardId)) throw new Error("\u8BE5\u5206\u955C\u6B63\u5728\u63D0\u4EA4\u4EFB\u52A1\uFF0C\u8BF7\u52FF\u91CD\u590D\u70B9\u51FB");
  storyboardId && videoSubmissions.add(storyboardId);
  try {
    if (storyboardId) {
      let [sb2] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, storyboardId));
      if (sb2) {
        let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, sb2.episodeId));
        if (isEpisodeLocked(ep2)) throw new EpisodeLockedError(sb2.episodeId);
      }
      let [latest] = await db.select().from(schema_exports.sysTask).where(and(eq(schema_exports.sysTask.type, "video"), eq(schema_exports.sysTask.storyboardId, storyboardId))).orderBy(desc(schema_exports.sysTask.id)).limit(1);
      if (latest?.status === "processing") throw new Error("\u8BE5\u5206\u955C\u5DF2\u6709\u8FD0\u884C\u4E2D\u7684\u4EFB\u52A1\uFF0C\u8BF7\u7B49\u5F85\u7ED3\u679C");
      if (latest?.status === "failed" && params.forceNew !== !0) throw new Error("\u8BF7\u5148\u6062\u590D\u539F\u4EFB\u52A1\uFF1B\u91CD\u65B0\u751F\u6210\u9700\u786E\u8BA4\u53EF\u80FD\u518D\u6B21\u8BA1\u8D39");
    }
    let config2 = params.configId ? await getConfigById(params.configId) ?? await getActiveConfig("video") : await getActiveConfig("video");
    if (!config2) throw new Error("\u672A\u914D\u7F6E\u89C6\u9891\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528 AI \u670D\u52A1");
    params.referenceAudioUrls = await prepareReferenceAudio(params.referenceAudioUrls, config2.provider);
    let id = await createTask("video", config2, {
      storyboardId: params.storyboardId,
      dramaId: params.dramaId,
      prompt: params.prompt,
      model: params.model || config2.model
    }, {
      referenceMode: params.referenceMode || "reference",
      imageUrl: params.imageUrl,
      firstFrameUrl: params.firstFrameUrl,
      lastFrameUrl: params.lastFrameUrl,
      referenceImageUrls: params.referenceImageUrls,
      ...params.imageRoles?.length ? { imageRoles: params.imageRoles } : {},
      referenceVideoUrls: params.referenceVideoUrls,
      referenceAudioUrls: params.referenceAudioUrls,
      referenceFileUrl: params.referenceFileUrl,
      referenceLinkUrl: params.referenceLinkUrl,
      generateAudio: params.generateAudio === !1 ? 0 : 1,
      duration: params.duration,
      aspectRatio: params.aspectRatio,
      // 统一存为项目内部格式，各适配器再转换为官方大小写与枚举。
      resolution: normalizeStoredVideoResolution(params.resolution),
      seed: params.seed,
      promptExtend: params.promptExtend,
      watermark: params.watermark
    });
    return logTaskStart("VideoTask", "enqueue", {
      id,
      provider: config2.provider,
      storyboardId: params.storyboardId,
      dramaId: params.dramaId,
      referenceMode: params.referenceMode || "reference",
      duration: params.duration || 5
    }), logTaskPayload("VideoTask", "enqueue params", {
      id,
      config: { provider: config2.provider, model: config2.model, baseUrl: config2.baseUrl },
      params
    }), id;
  } finally {
    storyboardId && videoSubmissions.delete(storyboardId);
  }
}
async function createTask(type, config2, fields, params) {
  let ts2 = now(), res = await db.insert(schema_exports.sysTask).values({
    type,
    ...fields,
    provider: config2.provider,
    configId: config2.id,
    configBaseUrl: config2.baseUrl,
    stage: "submitting",
    params: JSON.stringify(params),
    status: "processing",
    createdAt: ts2,
    updatedAt: ts2
  }), id = getInsertId(res);
  return runBackground(id, () => processTask(id, config2)), id;
}
function parseTaskParams(raw2) {
  if (!raw2) return {};
  try {
    return JSON.parse(raw2) || {};
  } catch {
    return {};
  }
}
async function processTask(id, config2) {
  try {
    let [record4] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id));
    if (!record4) return;
    let type = record4.type, label = taskLabel(type), params = parseTaskParams(record4.params);
    logTaskProgress(label, "build-request", {
      id,
      provider: config2.provider,
      storyboardId: record4.storyboardId,
      sceneId: record4.sceneId,
      characterId: record4.characterId
    });
    let url2, method, headers, body6;
    if (type === "image") {
      let adapter2 = getImageAdapter(config2.provider), resolvedReferenceImages = await normalizeReferenceImages(params.referenceImages);
      if (config2.provider === "fluxgate" && params.referenceImages?.length && !resolvedReferenceImages.length)
        throw new Error("\u53C2\u8003\u56FE\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u6DFB\u52A0\u540E\u518D\u751F\u6210");
      ({ url: url2, method, headers, body: body6 } = adapter2.buildGenerateRequest(config2, {
        id: record4.id,
        model: record4.model,
        prompt: record4.prompt,
        size: params.size,
        aspectRatio: params.aspectRatio,
        resolution: params.resolution,
        quality: params.quality,
        frameType: params.frameType,
        referenceImages: resolvedReferenceImages.length ? JSON.stringify(resolvedReferenceImages) : null
      }));
    } else {
      let adapter2 = getVideoAdapter(config2.provider), resolvedImageUrl = await normalizeVideoReferenceUrl(params.imageUrl), resolvedFirstFrameUrl = await normalizeVideoReferenceUrl(params.firstFrameUrl), resolvedLastFrameUrl = await normalizeVideoReferenceUrl(params.lastFrameUrl), resolvedReferenceImageUrls = await normalizeVideoReferenceUrls(params.referenceImageUrls), resolvedImageRoles = await alignImageRoles(params.referenceImageUrls, params.imageRoles, resolvedReferenceImageUrls), resolvedReferenceVideoUrls = resolvePublicMediaUrls(params.referenceVideoUrls, "video"), resolvedReferenceAudioUrls = await resolveReferenceAudioUrls(params.referenceAudioUrls, config2.provider), resolvedReferenceFileUrl = resolvePublicMediaUrl(params.referenceFileUrl, "file");
      ({ url: url2, method, headers, body: body6 } = adapter2.buildGenerateRequest(config2, {
        id: record4.id,
        model: record4.model,
        prompt: record4.prompt,
        referenceMode: params.referenceMode,
        imageUrl: resolvedImageUrl,
        firstFrameUrl: resolvedFirstFrameUrl,
        lastFrameUrl: resolvedLastFrameUrl,
        referenceImageUrls: resolvedReferenceImageUrls.length ? JSON.stringify(resolvedReferenceImageUrls) : null,
        imageRoles: resolvedImageRoles ? JSON.stringify(resolvedImageRoles) : null,
        referenceVideoUrls: resolvedReferenceVideoUrls.length ? JSON.stringify(resolvedReferenceVideoUrls) : null,
        referenceAudioUrls: resolvedReferenceAudioUrls.length ? JSON.stringify(resolvedReferenceAudioUrls) : null,
        referenceFileUrl: resolvedReferenceFileUrl,
        referenceLinkUrl: params.referenceLinkUrl,
        generateAudio: params.generateAudio,
        duration: params.duration,
        aspectRatio: params.aspectRatio,
        resolution: params.resolution,
        seed: params.seed,
        promptExtend: params.promptExtend,
        watermark: params.watermark
      }));
    }
    logTaskProgress(label, "request", {
      id,
      provider: config2.provider,
      method,
      url: redactUrl(url2),
      model: record4.model
    });
    let isMultipart = body6 instanceof FormData;
    logTaskPayload(label, "request payload", {
      id,
      method,
      url: url2,
      headers,
      // multipart 表单（如 OpenAI /v1/images/edits）无法 JSON 化，记录字段摘要
      body: isMultipart ? `[multipart/form-data: ${[...body6.keys()].join(", ")}]` : body6
    });
    let resp = await fetch(url2, {
      method,
      headers,
      body: isMultipart ? body6 : JSON.stringify(body6),
      signal: AbortSignal.timeout(6e5)
    });
    if (config2.provider === "fluxgate" && resp.status === 401) {
      let errPeek = await resp.clone().text().catch(() => "");
      if (parseGatewayError(401, errPeek, resp.headers, "media").reason === "INVALID_API_KEY") {
        let freshKey = await reensurePlatformKeyOn401("studio");
        freshKey && (config2.apiKey = freshKey, headers = { ...headers, Authorization: `Bearer ${freshKey}` }, resp = await fetch(url2, {
          method,
          headers,
          body: isMultipart ? body6 : JSON.stringify(body6),
          signal: AbortSignal.timeout(6e5)
        }));
      }
    }
    let gatewayTaskId = resp.headers.get("X-Fluxgate-Task-Id");
    if (type === "video" && gatewayTaskId && (await markPolling(id, gatewayTaskId), record4.taskId = gatewayTaskId), !resp.ok) {
      let rawErrText = await resp.text();
      if (config2.provider === "fluxgate") {
        let gwErr = parseGatewayError(resp.status, rawErrText, resp.headers, "media");
        throw gwErr.reason === "STUDIO_MODEL_NOT_ALLOWED" && triggerCatalogRefreshOnModelDenied(), gwErr;
      }
      throw new Error(`API error ${resp.status}: ${readableProviderError(rawErrText)}`);
    }
    let result2 = await resp.json();
    if (logTaskPayload(label, "response payload", { id, provider: config2.provider, result: result2 }), type === "image") {
      let adapter2 = getImageAdapter(config2.provider), { isAsync: isAsync4, taskId: taskId2, imageUrl } = adapter2.parseGenerateResponse(result2);
      if (!isAsync4 && imageUrl) {
        logTaskProgress(label, "sync-complete", { id, imageUrl }), await handleImageComplete(record4, imageUrl);
        return;
      }
      if (!isAsync4 && !imageUrl) {
        let b64 = adapter2.extractImageBase64(result2);
        if (b64) {
          logTaskProgress(label, "sync-base64-complete", { id, mimeType: b64.mimeType }), await handleImageCompleteBase64(record4, b64.data, b64.mimeType);
          return;
        }
        throw new Error("No image URL or base64 data in response");
      }
      await markPolling(id, taskId2), await pollTask(record4, config2, taskId2);
      return;
    }
    let adapter = getVideoAdapter(config2.provider), { isAsync: isAsync3, taskId, videoUrl, duration: duration3 } = adapter.parseGenerateResponse(result2);
    if (taskId && (await markPolling(id, taskId), record4.taskId = taskId), !isAsync3 && videoUrl) {
      logTaskProgress(label, "sync-complete", { id, videoUrl }), await handleVideoComplete(record4, videoUrl, duration3 ?? params.duration);
      return;
    }
    await markPolling(id, taskId), await pollTask(record4, config2, taskId);
  } catch (err) {
    let [current] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id)), studioReason = typeof err?.reason == "string" ? err.reason : void 0, uncertain = !studioReason && current?.type === "video" && !current.taskId && !current.resultUrl && (err instanceof TypeError || /timeout|abort|No task_id|API error 5/i.test(err.message));
    await failTask(id, safeTaskError(err), studioReason || (uncertain ? "submission_unknown" : void 0));
  }
}
async function markPolling(id, taskId) {
  await db.update(schema_exports.sysTask).set({ taskId, stage: "polling", status: "processing", updatedAt: now() }).where(eq(schema_exports.sysTask.id, id)), logTaskProgress("SysTask", "poll-start", { id, taskId });
}
async function failTask(id, message, code) {
  message = safeTaskError(message), logTaskError("SysTask", "failed", { id, error: message }), await db.update(schema_exports.sysTask).set({ status: "failed", errorMsg: safeTaskError(message), ...code ? { errorCode: code } : {}, updatedAt: now() }).where(eq(schema_exports.sysTask.id, id)), await notifyTaskCompletion(id, { success: !1, error: message });
}
function readableProviderError(text9) {
  let raw2 = String(text9 || "").trim();
  try {
    let j10 = JSON.parse(raw2), e10 = j10?.error ?? j10, msg = typeof e10 == "string" ? e10 : e10?.message || j10?.message || j10?.msg;
    if (msg) return String(msg).slice(0, 500);
  } catch {
  }
  return raw2.slice(0, 500);
}
async function pollTask(record4, config2, taskId) {
  let type = record4.type, label = taskLabel(type), profile = POLL_PROFILES[type], adapter = type === "image" ? getImageAdapter(config2.provider) : getVideoAdapter(config2.provider), startedAt = Date.now();
  for (let i = 0; i < profile.attempts; i++) {
    if (profile.maxDurationMs && Date.now() - startedAt >= profile.maxDurationMs) {
      await failTask(record4.id, "Timeout: Polling exceeded 10 minutes");
      return;
    }
    await new Promise((r) => setTimeout(r, profile.intervalMs));
    try {
      let { url: url2, method, headers } = adapter.buildPollRequest(config2, taskId);
      logTaskProgress(label, "poll-request", {
        id: record4.id,
        taskId,
        provider: config2.provider,
        method,
        url: redactUrl(url2),
        attempt: i + 1
      });
      let remainingMs = profile.maxDurationMs ? Math.max(1e3, profile.maxDurationMs - (Date.now() - startedAt)) : 6e5, resp = await fetch(url2, {
        method,
        headers,
        signal: AbortSignal.timeout(remainingMs)
      });
      if (!resp.ok) {
        if (config2.provider === "fluxgate") {
          let pollErrText = await resp.text().catch(() => ""), gwErr = parseGatewayError(resp.status, pollErrText, resp.headers, "media");
          if (gwErr.reason === "INVALID_API_KEY") {
            let freshKey = await reensurePlatformKeyOn401("studio");
            freshKey && (config2.apiKey = freshKey);
            continue;
          }
          if (gwErr.reason === "INSUFFICIENT_BALANCE") {
            await failTask(record4.id, gwErr.message, "INSUFFICIENT_BALANCE");
            return;
          }
        }
        continue;
      }
      let result2 = await resp.json(), pollResp = adapter.parsePollResponse(result2);
      if (type === "video" && pollResp.stage === "transferring" && await db.update(schema_exports.sysTask).set({ stage: "transferring", updatedAt: now() }).where(eq(schema_exports.sysTask.id, record4.id)), pollResp.status === "completed") {
        if (type === "image") {
          if (pollResp.imageUrl) {
            logTaskSuccess(label, "poll-complete", { id: record4.id, taskId, imageUrl: pollResp.imageUrl }), await handleImageComplete(record4, pollResp.imageUrl);
            return;
          }
          if (adapter.provider === "gemini") {
            let b64 = adapter.extractImageBase64(result2);
            if (b64) {
              logTaskSuccess(label, "poll-base64-complete", { id: record4.id, taskId, mimeType: b64.mimeType }), await handleImageCompleteBase64(record4, b64.data, b64.mimeType);
              return;
            }
          }
        } else if (pollResp.videoUrl) {
          logTaskSuccess(label, "poll-complete", { id: record4.id, taskId, videoUrl: pollResp.videoUrl }), await handleVideoComplete(record4, pollResp.videoUrl, pollResp.duration);
          return;
        }
      }
      if (pollResp.status === "failed") {
        let deliveryFailed = /video_transfer_failed/.test(pollResp.error || "");
        deliveryFailed && await db.update(schema_exports.sysTask).set({ stage: "transferring" }).where(eq(schema_exports.sysTask.id, record4.id)), await failTask(record4.id, pollResp.error || "Generation failed", deliveryFailed ? "delivery_failed" : "generation_failed");
        return;
      }
    } catch (err) {
      if (i === profile.attempts - 1 || profile.maxDurationMs != null && Date.now() - startedAt >= profile.maxDurationMs) {
        await failTask(record4.id, `Timeout: ${err.message}`);
        return;
      }
      logTaskWarn(label, "poll-retry", { id: record4.id, taskId, attempt: i + 1, error: err.message });
    }
  }
  await failTask(record4.id, "Timeout: polling attempts exhausted");
}
async function handleImageComplete(record4, imageUrl) {
  let localPath = await downloadFile(imageUrl, "images");
  await generateImageThumb(localPath), await db.update(schema_exports.sysTask).set({ resultUrl: imageUrl, localPath, status: "completed", completedAt: now(), updatedAt: now() }).where(eq(schema_exports.sysTask.id, record4.id)), logTaskSuccess("ImageTask", "downloaded", { id: record4.id, provider: record4.provider, localPath }), await writeBackImageAssets(record4, localPath), await notifyTaskCompletion(record4.id, { success: !0, localPath });
}
async function handleImageCompleteBase64(record4, base64Data, mimeType) {
  let localPath = await saveBase64Image(base64Data, mimeType, "images");
  await generateImageThumb(localPath), await db.update(schema_exports.sysTask).set({ localPath, status: "completed", completedAt: now(), updatedAt: now() }).where(eq(schema_exports.sysTask.id, record4.id)), logTaskSuccess("ImageTask", "saved-base64", { id: record4.id, provider: record4.provider, mimeType, localPath }), await writeBackImageAssets(record4, localPath), await notifyTaskCompletion(record4.id, { success: !0, localPath });
}
async function writeBackImageAssets(record4, localPath) {
  let params = parseTaskParams(record4.params);
  if (record4.storyboardId) {
    let sbUpdate = { updatedAt: now() };
    params.frameType === "first_frame" ? sbUpdate.firstFrameImage = localPath : params.frameType === "last_frame" ? sbUpdate.lastFrameImage = localPath : sbUpdate.composedImage = localPath, await db.update(schema_exports.storyboards).set(sbUpdate).where(eq(schema_exports.storyboards.id, record4.storyboardId));
  }
  record4.characterId && await db.update(schema_exports.characters).set({ imageUrl: localPath, updatedAt: now() }).where(eq(schema_exports.characters.id, record4.characterId)), record4.sceneId && await db.update(schema_exports.scenes).set({ imageUrl: localPath, status: "completed", updatedAt: now() }).where(eq(schema_exports.scenes.id, record4.sceneId)), record4.propId && await db.update(schema_exports.props).set({ imageUrl: localPath, updatedAt: now() }).where(eq(schema_exports.props.id, record4.propId));
}
async function handleVideoComplete(record4, videoUrl, duration3) {
  let params = { ...parseTaskParams(record4.params), resultDuration: duration3 };
  await db.update(schema_exports.sysTask).set({
    resultUrl: videoUrl,
    params: JSON.stringify(params),
    stage: "downloading",
    status: "processing",
    errorCode: null,
    errorMsg: null,
    updatedAt: now()
  }).where(eq(schema_exports.sysTask.id, record4.id));
  try {
    let localPath = record4.localPath && fs10.existsSync(getAbsolutePath2(record4.localPath)) ? record4.localPath : await downloadVideo(videoUrl, record4.id);
    await db.update(schema_exports.sysTask).set({ localPath, stage: "saving", updatedAt: now() }).where(eq(schema_exports.sysTask.id, record4.id)), await extractVideoPoster(localPath), db.transaction((tx) => {
      let newer = record4.storyboardId ? tx.select({ id: schema_exports.sysTask.id }).from(schema_exports.sysTask).where(and(eq(schema_exports.sysTask.storyboardId, record4.storyboardId), eq(schema_exports.sysTask.type, "video"), gt(schema_exports.sysTask.id, record4.id))).get() : null;
      record4.storyboardId && !newer && tx.update(schema_exports.storyboards).set({ videoUrl: localPath, duration: duration3 || void 0, updatedAt: now() }).where(eq(schema_exports.storyboards.id, record4.storyboardId)).run(), tx.update(schema_exports.sysTask).set({
        localPath,
        status: "completed",
        stage: "completed",
        errorCode: null,
        errorMsg: null,
        completedAt: now(),
        updatedAt: now()
      }).where(eq(schema_exports.sysTask.id, record4.id)).run();
    }), await notifyTaskCompletion(record4.id, { success: !0, localPath });
  } catch (error48) {
    await failTask(record4.id, safeTaskError(error48), "delivery_failed");
  }
}
async function recoveryConfig(record4) {
  if (record4.configId) {
    let config2 = await getConfigById(record4.configId);
    if (config2 && config2.provider === record4.provider && config2.baseUrl === record4.configBaseUrl) return config2;
    throw new Error("\u539F\u89C6\u9891\u670D\u52A1\u914D\u7F6E\u5DF2\u5220\u9664\u3001\u505C\u7528\u6216\u5730\u5740\u53D8\u66F4\uFF0C\u8BF7\u6062\u590D\u539F\u914D\u7F6E");
  }
  let rows = (await db.select().from(schema_exports.aiServiceConfigs)).filter((c10) => c10.isActive && c10.serviceType === "video" && c10.provider === record4.provider);
  if (rows.length === 1) {
    let config2 = await getConfigById(rows[0].id);
    if (config2) return config2;
  }
  throw new Error("\u5386\u53F2\u4EFB\u52A1\u65E0\u6CD5\u786E\u5B9A\u539F\u670D\u52A1\u914D\u7F6E\uFF0C\u8BF7\u5148\u6838\u5BF9\u914D\u7F6E");
}
async function recoverVideoTask(id) {
  let [record4] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id));
  if (!record4 || record4.type !== "video") throw new Error("\u89C6\u9891\u4EFB\u52A1\u4E0D\u5B58\u5728");
  if (!(activeTasks.has(id) || record4.status === "completed")) {
    if (!record4.resultUrl && !record4.taskId) throw new Error("\u672A\u4FDD\u5B58\u4E0A\u6E38\u4EFB\u52A1\u7F16\u53F7\uFF0C\u8BF7\u5148\u6838\u5BF9\u4E0A\u6E38\u8BB0\u5F55\uFF0C\u52FF\u91CD\u590D\u751F\u6210");
    if (record4.errorCode === "generation_failed") throw new Error("\u4E0A\u6E38\u5DF2\u786E\u8BA4\u751F\u6210\u5931\u8D25\uFF0C\u65E0\u6CD5\u6062\u590D\u539F\u4EFB\u52A1");
    activeTasks.add(id);
    try {
      let config2 = record4.taskId && !record4.resultUrl ? await recoveryConfig(record4) : null;
      await db.update(schema_exports.sysTask).set({
        status: "processing",
        errorMsg: null,
        errorCode: null,
        stage: record4.resultUrl ? "downloading" : record4.stage === "transferring" || record4.errorCode === "delivery_failed" ? "transferring" : "polling",
        updatedAt: now()
      }).where(eq(schema_exports.sysTask.id, id)), (async () => {
        if (record4.resultUrl) {
          await handleVideoComplete(record4, record4.resultUrl, parseTaskParams(record4.params).resultDuration);
          let [fresh] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, id));
          if (fresh?.status !== "failed" || !record4.taskId) return;
        }
        let originalConfig = config2 ?? await recoveryConfig(record4);
        if (record4.provider === "minimax" && (record4.errorCode === "delivery_failed" || record4.stage === "transferring") && !record4.resultUrl) {
          let req2 = getVideoAdapter("minimax").buildPollRequest(originalConfig, record4.taskId), resp = await fetch(`${req2.url}/recover`, { method: "POST", headers: req2.headers, signal: AbortSignal.timeout(3e4) });
          if (!resp.ok) throw new Error(`Video delivery recovery HTTP ${resp.status}`);
        }
        await markPolling(id, record4.taskId), await pollTask(record4, originalConfig, record4.taskId);
      })().catch((error48) => failTask(id, safeTaskError(error48), "recovery_failed")).finally(() => activeTasks.delete(id));
    } catch (error48) {
      throw activeTasks.delete(id), error48;
    }
  }
}
async function resumeInterruptedTasks() {
  let tasks3 = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.status, "processing")).orderBy(desc(schema_exports.sysTask.id));
  for (let task of tasks3)
    if (task.type === "video" && (task.taskId || task.resultUrl))
      try {
        await recoverVideoTask(task.id);
      } catch (error48) {
        await failTask(task.id, safeTaskError(error48), "recovery_failed");
      }
    else
      await failTask(
        task.id,
        task.type === "video" ? "\u670D\u52A1\u4E2D\u65AD\uFF0C\u63D0\u4EA4\u7ED3\u679C\u5F85\u786E\u8BA4\uFF0C\u8BF7\u5148\u6838\u5BF9\u4E0A\u6E38\u8BB0\u5F55" : "\u670D\u52A1\u91CD\u542F\uFF0C\u751F\u6210\u4EFB\u52A1\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5",
        task.type === "video" ? "submission_unknown" : "interrupted"
      );
}
async function normalizeReferenceImages(refs) {
  if (!Array.isArray(refs) || !refs.length) return [];
  let deduped = Array.from(
    new Set(
      refs.map((item) => String(item || "").trim()).filter(Boolean)
    )
  );
  return (await Promise.all(deduped.map(async (value) => {
    if (value.startsWith("data:image/")) return value;
    if (value.startsWith("static/") || value.startsWith("/static/")) {
      let localPath = value.startsWith("/static/") ? value.slice(1) : value;
      try {
        return await readImageAsCompressedDataUrl(localPath, {
          maxWidth: 1536,
          maxHeight: 1536,
          quality: 82
        });
      } catch (err) {
        return logTaskWarn("ImageTask", "reference-read-failed", { path: localPath, error: err.message }), null;
      }
    }
    if (/^https?:\/\//.test(value))
      try {
        return await fetchImageAsCompressedDataUrl(value, {
          maxWidth: 1536,
          maxHeight: 1536,
          quality: 82
        });
      } catch (err) {
        return logTaskWarn("ImageTask", "reference-fetch-failed", { url: value, error: err.message }), null;
      }
    return value;
  }))).filter((item) => !!item).slice(0, 6);
}
async function normalizeVideoReferenceUrl(value) {
  let raw2 = String(value || "").trim();
  if (!raw2) return null;
  if (raw2.startsWith("data:image/")) return raw2;
  if (raw2.startsWith("static/") || raw2.startsWith("/static/")) {
    let localPath = raw2.startsWith("/static/") ? raw2.slice(1) : raw2;
    try {
      return readImageAsDataUrl(localPath);
    } catch (err) {
      return logTaskWarn("VideoTask", "reference-read-failed", { path: localPath, error: err.message }), null;
    }
  }
  return raw2;
}
async function alignImageRoles(refs, roles, resolved) {
  if (!Array.isArray(refs) || !Array.isArray(roles) || !roles.length || roles.length !== refs.length) return null;
  let out2 = [], seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < refs.length; i++) {
    let raw2 = String(refs[i] || "").trim();
    !raw2 || seen.has(raw2) || (seen.add(raw2), await normalizeVideoReferenceUrl(raw2) && out2.push(String(roles[i])));
  }
  return out2.length === resolved.length ? out2 : null;
}
async function normalizeVideoReferenceUrls(refs) {
  return !Array.isArray(refs) || !refs.length ? [] : (await Promise.all(
    Array.from(new Set(refs.map((item) => String(item || "").trim()).filter(Boolean))).map((item) => normalizeVideoReferenceUrl(item))
  )).filter((item) => !!item);
}
function resolvePublicMediaUrl(value, kind) {
  let raw2 = String(value || "").trim();
  if (!raw2) return null;
  if (raw2.startsWith("http://") || raw2.startsWith("https://") || raw2.startsWith("data:")) return raw2;
  if (raw2.startsWith("static/") || raw2.startsWith("/static/")) {
    let base7 = (process.env.PUBLIC_BASE_URL || "").trim().replace(/\/+$/, "");
    if (!base7) {
      let label = kind === "video" ? "\u89C6\u9891" : kind === "audio" ? "\u97F3\u9891" : "\u6587\u4EF6";
      throw new Error(
        `\u53C2\u8003${label}\u4E3A\u672C\u5730\u8DEF\u5F84 ${raw2}\uFF0C\u4F46\u540E\u7AEF\u672A\u914D\u7F6E PUBLIC_BASE_URL\uFF0C\u4E0A\u6E38\u89C6\u9891\u751F\u6210 API \u65E0\u6CD5\u8BBF\u95EE\u5185\u7F51\u5730\u5740\u3002\u8BF7\u5728 backend/.env \u914D\u7F6E PUBLIC_BASE_URL\uFF08\u5982 https://your-domain.com\uFF09\u540E\u91CD\u8BD5\uFF0C\u6216\u6539\u7528\u516C\u7F51 URL\u3002`
      );
    }
    let p = raw2.startsWith("/") ? raw2 : `/${raw2}`;
    return `${base7}${p}`;
  }
  return raw2;
}
function resolvePublicMediaUrls(refs, kind) {
  return !Array.isArray(refs) || !refs.length ? [] : Array.from(new Set(refs.map((item) => String(item || "").trim()).filter(Boolean))).map((item) => resolvePublicMediaUrl(item, kind)).filter((item) => !!item);
}
function normalizeStoredVideoResolution(resolution) {
  let value = String(resolution || "").trim().toLowerCase();
  if (value === "480p" || value === "720p" || value === "1080p") return value;
  if (value === "2k") return "2K";
}

export { POLL_PROFILES, activeTasks, alignImageRoles, createTask, failTask, generateImage, generateVideo, handleImageComplete, handleImageCompleteBase64, handleVideoComplete, markPolling, normalizeReferenceImages, normalizeStoredVideoResolution, normalizeVideoReferenceUrl, normalizeVideoReferenceUrls, notifyTaskCompletion, onTaskCompletion, parseTaskParams, pollTask, processTask, readableProviderError, recoverVideoTask, recoveryConfig, resolvePublicMediaUrl, resolvePublicMediaUrls, resumeInterruptedTasks, runBackground, taskCompletionCallbacks, taskLabel, videoSubmissions, writeBackImageAssets };
