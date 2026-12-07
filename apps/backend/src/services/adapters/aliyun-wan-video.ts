// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";

var SUPPORTED_MODELS = /* @__PURE__ */ new Set(["wan3.0-video-prime", "wan3.0-video"]), DEFAULT_MODEL3 = "wan3.0-video", PROMPT_MAX_CHARS2 = 2e4, MAX_SEED = 2147483647, REF_LIMITS3 = { images: 10, videos: 5, audios: 5, total: 20 }, VALID_RATIOS2 = /* @__PURE__ */ new Set(["adaptive", "16:9", "4:3", "1:1", "3:4", "9:16"]), VALID_RESOLUTIONS = /* @__PURE__ */ new Set(["480P", "720P", "1080P"]);
function parseUrlArray3(raw2) {
  if (!raw2) return [];
  try {
    let value = JSON.parse(raw2);
    return Array.isArray(value) ? value.filter((url2) => typeof url2 == "string").map((url2) => url2.trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}
function cleanUrl(value) {
  return String(value || "").trim();
}
function validateMediaUrl(type, url2) {
  let isWebUrl = /^https?:\/\//i.test(url2), isOssUrl = /^oss:\/\//i.test(url2), isImageData = /^data:image\/(?:jpeg|jpg|png|bmp|webp);base64,/i.test(url2);
  if (type === "first_frame" || type === "last_frame" || type === "reference_image") {
    if (isWebUrl || isOssUrl || isImageData) return;
    throw new Error(`Wan 3.0 ${type} \u9700\u8981 HTTP(S)/OSS \u56FE\u7247 URL \u6216\u5B98\u65B9\u652F\u6301\u7684\u56FE\u7247 Base64`);
  }
  if (type === "link") {
    if (isWebUrl) return;
    throw new Error("Wan 3.0 link \u4EC5\u652F\u6301\u65E0\u9700\u767B\u5F55\u7684 HTTP(S) \u516C\u5F00\u7F51\u9875");
  }
  if (!(isWebUrl || isOssUrl))
    throw new Error(`Wan 3.0 ${type} \u4EC5\u652F\u6301 HTTP(S) \u6216 OSS URL`);
}
function booleanValue(value, fallback) {
  return value == null ? fallback : value !== !1 && value !== 0;
}
function errorMessage(result2, fallback) {
  let output = result2?.output && typeof result2.output == "object" ? result2.output : {}, code = output.code || result2?.code, message = output.message || result2?.message || fallback, requestId = result2?.request_id;
  return `${code ? `[${code}] ` : ""}${message}${requestId ? ` (request_id: ${requestId})` : ""}`;
}
var AliyunWanVideoAdapter = class {
  provider = "aliyun";
  buildGenerateRequest(config2, record4) {
    let model = cleanUrl(record4.model || config2.model || DEFAULT_MODEL3);
    if (!SUPPORTED_MODELS.has(model))
      throw new Error(`Wan 3.0 \u4EC5\u652F\u6301 wan3.0-video-prime \u6216 wan3.0-video\uFF0C\u5F53\u524D: ${model}`);
    let prompt = cleanUrl(record4.prompt).replace(/@图片(\d+)/g, "\u56FE$1").slice(0, PROMPT_MAX_CHARS2), refImages = parseUrlArray3(record4.referenceImageUrls), refVideos = parseUrlArray3(record4.referenceVideoUrls), refAudios = parseUrlArray3(record4.referenceAudioUrls), firstFrame = cleanUrl(record4.firstFrameUrl || record4.imageUrl), lastFrame = cleanUrl(record4.lastFrameUrl), file4 = cleanUrl(record4.referenceFileUrl), link = cleanUrl(record4.referenceLinkUrl);
    this.validateMedia({ refImages, refVideos, refAudios, firstFrame, lastFrame, file: file4, link });
    let media = [];
    firstFrame && media.push({ type: "first_frame", url: firstFrame }), lastFrame && media.push({ type: "last_frame", url: lastFrame });
    for (let url2 of refImages) media.push({ type: "reference_image", url: url2 });
    for (let url2 of refVideos) media.push({ type: "reference_video", url: url2 });
    for (let url2 of refAudios) media.push({ type: "reference_audio", url: url2 });
    file4 && media.push({ type: "file", url: file4 }), link && media.push({ type: "link", url: link });
    for (let item of media) validateMediaUrl(item.type, item.url);
    if (!prompt && media.length === 0)
      throw new Error("Wan 3.0 \u7684 input.prompt \u548C input.media \u81F3\u5C11\u9700\u8981\u63D0\u4F9B\u4E00\u9879");
    let input2 = {};
    prompt && (input2.prompt = prompt), media.length && (input2.media = media);
    let parameters = {
      resolution: this.normalizeResolution(record4.resolution),
      ratio: this.normalizeRatio(record4.aspectRatio),
      duration: this.normalizeDuration(record4.duration),
      audio: booleanValue(record4.generateAudio, !0),
      prompt_extend: booleanValue(record4.promptExtend, !0),
      watermark: booleanValue(record4.watermark, !1)
    };
    if (record4.seed !== null && record4.seed !== void 0) {
      let seed = Number(record4.seed);
      if (!Number.isInteger(seed) || seed !== -1 && (seed < 0 || seed > MAX_SEED))
        throw new Error(`Wan 3.0 seed \u5FC5\u987B\u4E3A -1 \u6216 0~${MAX_SEED} \u7684\u6574\u6570`);
      parameters.seed = seed;
    }
    return {
      url: joinProviderUrl(config2.baseUrl, "/api/v1", "/services/aigc/video-generation/video-synthesis"),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config2.apiKey}`,
        "X-DashScope-Async": "enable"
      },
      body: { model, input: input2, parameters }
    };
  }
  parseGenerateResponse(result2) {
    let taskId = result2?.output?.task_id;
    if (taskId) return { isAsync: !0, taskId: String(taskId) };
    throw new Error(errorMessage(result2, "Wan 3.0 \u54CD\u5E94\u4E2D\u7F3A\u5C11 output.task_id"));
  }
  buildPollRequest(config2, taskId) {
    return {
      url: joinProviderUrl(config2.baseUrl, "/api/v1", `/tasks/${encodeURIComponent(taskId)}`),
      method: "GET",
      headers: { Authorization: `Bearer ${config2.apiKey}` },
      body: void 0
    };
  }
  parsePollResponse(result2) {
    let output = result2?.output && typeof result2.output == "object" ? result2.output : {};
    switch (output.task_status) {
      case "PENDING":
        return { status: "pending" };
      case "RUNNING":
        return { status: "processing" };
      case "SUCCEEDED":
        if (!output.video_url)
          return { status: "failed", error: errorMessage(result2, "Wan 3.0 \u4EFB\u52A1\u6210\u529F\u4F46\u54CD\u5E94\u4E2D\u7F3A\u5C11 output.video_url") };
        {
          let duration3 = Number(result2?.usage?.output_video_duration ?? result2?.usage?.duration);
          return {
            status: "completed",
            videoUrl: output.video_url,
            ...Number.isFinite(duration3) ? { duration: duration3 } : {}
          };
        }
      case "FAILED":
        return { status: "failed", error: errorMessage(result2, "Wan 3.0 \u89C6\u9891\u751F\u6210\u5931\u8D25") };
      case "CANCELED":
        return { status: "failed", error: errorMessage(result2, "Wan 3.0 \u4EFB\u52A1\u5DF2\u53D6\u6D88") };
      case "UNKNOWN":
        return { status: "failed", error: errorMessage(result2, "Wan 3.0 \u4EFB\u52A1\u4E0D\u5B58\u5728\u6216\u5DF2\u8D85\u8FC7 24 \u5C0F\u65F6\u67E5\u8BE2\u6709\u6548\u671F") };
      default:
        return result2?.code || result2?.message || output.code || output.message ? { status: "failed", error: errorMessage(result2, "Wan 3.0 \u4EFB\u52A1\u67E5\u8BE2\u5931\u8D25") } : { status: "processing" };
    }
  }
  extractVideoUrl(result2) {
    return result2?.output?.video_url || null;
  }
  validateMedia(input2) {
    let { refImages, refVideos, refAudios, firstFrame, lastFrame, file: file4, link } = input2;
    if (refImages.length > REF_LIMITS3.images || refVideos.length > REF_LIMITS3.videos || refAudios.length > REF_LIMITS3.audios)
      throw new Error(`Wan 3.0 \u53C2\u8003\u7D20\u6750\u8D85\u9650\uFF1A\u56FE\u7247\u2264${REF_LIMITS3.images}\u3001\u89C6\u9891\u2264${REF_LIMITS3.videos}\u3001\u97F3\u9891\u2264${REF_LIMITS3.audios}`);
    if (lastFrame && !firstFrame) throw new Error("Wan 3.0 \u5C3E\u5E27\u5FC5\u987B\u4E0E\u9996\u5E27\u540C\u65F6\u4F20\u5165");
    if (file4 && link) throw new Error("Wan 3.0 file \u4E0E link \u4E0D\u80FD\u540C\u65F6\u4F20\u5165");
    let hasFrameMode = !!(firstFrame || lastFrame), hasReferenceMode = !!(refImages.length || refVideos.length || refAudios.length || file4 || link);
    if (hasFrameMode && hasReferenceMode)
      throw new Error("Wan 3.0 \u7684 first_frame/last_frame \u4E0D\u80FD\u4E0E reference_image/reference_video/reference_audio/file/link \u6DF7\u7528");
    if (refImages.length + refVideos.length + refAudios.length + (firstFrame ? 1 : 0) + (lastFrame ? 1 : 0) + (file4 ? 1 : 0) + (link ? 1 : 0) > REF_LIMITS3.total) throw new Error(`Wan 3.0 input.media \u6700\u591A ${REF_LIMITS3.total} \u9879`);
  }
  normalizeDuration(duration3) {
    if (duration3 == null) return 5;
    let value = Number(duration3);
    if (!Number.isInteger(value) || value !== -1 && (value < 2 || value > 30))
      throw new Error("Wan 3.0 duration \u5FC5\u987B\u4E3A -1 \u6216 2~30 \u7684\u6574\u6570");
    return value;
  }
  normalizeResolution(resolution) {
    let value = cleanUrl(resolution).toUpperCase() || "1080P";
    if (!VALID_RESOLUTIONS.has(value))
      throw new Error("Wan 3.0 resolution \u4EC5\u652F\u6301 480P\u3001720P \u6216 1080P");
    return value;
  }
  normalizeRatio(ratio) {
    let value = cleanUrl(ratio) || "adaptive";
    if (!VALID_RATIOS2.has(value))
      throw new Error("Wan 3.0 ratio \u4EC5\u652F\u6301 adaptive\u300116:9\u30014:3\u30011:1\u30013:4 \u6216 9:16");
    return value;
  }
};

export { AliyunWanVideoAdapter, DEFAULT_MODEL3, MAX_SEED, PROMPT_MAX_CHARS2, REF_LIMITS3, SUPPORTED_MODELS, VALID_RATIOS2, VALID_RESOLUTIONS, booleanValue, cleanUrl, errorMessage, parseUrlArray3, validateMediaUrl };
