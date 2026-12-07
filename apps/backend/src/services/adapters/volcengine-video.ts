// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";

var SEEDANCE2_MODEL_PREFIX = "doubao-seedance-2-0", DEFAULT_MODEL = "doubao-seedance-2-0-mini-260615", REF_LIMITS = { images: 9, videos: 3, audios: 3 };
function parseUrlArray(raw2) {
  if (!raw2) return [];
  try {
    let arr = JSON.parse(raw2);
    return Array.isArray(arr) ? arr.filter((u2) => typeof u2 == "string" && u2.trim()) : [];
  } catch {
    return [];
  }
}
var VolcEngineVideoAdapter = class {
  provider = "volcengine";
  buildGenerateRequest(config2, record4) {
    let model = record4.model || config2.model || DEFAULT_MODEL;
    if (!model.startsWith(SEEDANCE2_MODEL_PREFIX))
      throw new Error(`\u4EC5\u652F\u6301 Seedance 2.0 \u7CFB\u5217\u6A21\u578B\uFF08${SEEDANCE2_MODEL_PREFIX}-*\uFF09\uFF0C\u5F53\u524D: ${model}`);
    let prompt = (record4.prompt || "").trim(), refImages = parseUrlArray(record4.referenceImageUrls), refVideos = parseUrlArray(record4.referenceVideoUrls), refAudios = parseUrlArray(record4.referenceAudioUrls);
    if (refImages.length > REF_LIMITS.images || refVideos.length > REF_LIMITS.videos || refAudios.length > REF_LIMITS.audios)
      throw new Error(`\u53C2\u8003\u7D20\u6750\u8D85\u9650\uFF1A\u56FE\u7247\u2264${REF_LIMITS.images}\u3001\u89C6\u9891\u2264${REF_LIMITS.videos}\u3001\u97F3\u9891\u2264${REF_LIMITS.audios}`);
    if (refAudios.length > 0 && refImages.length + refVideos.length === 0)
      throw new Error("\u53C2\u8003\u97F3\u9891\u9700\u8981\u81F3\u5C11 1 \u4E2A\u53C2\u8003\u56FE\u7247\u6216\u89C6\u9891");
    if (!prompt && !refImages.length && !refVideos.length && !refAudios.length)
      throw new Error("\u591A\u6A21\u6001\u53C2\u8003\u6A21\u5F0F\u9700\u8981\u81F3\u5C11\u4E00\u4E2A\u53C2\u8003\u7D20\u6750\u6216 prompt");
    let content = [];
    prompt && content.push({ type: "text", text: prompt });
    for (let url2 of refImages)
      content.push({ type: "image_url", image_url: { url: url2 }, role: "reference_image" });
    for (let url2 of refVideos)
      content.push({ type: "video_url", video_url: { url: url2 }, role: "reference_video" });
    for (let url2 of refAudios)
      content.push({ type: "audio_url", audio_url: { url: url2 }, role: "reference_audio" });
    let body6 = {
      model,
      content,
      generate_audio: record4.generateAudio !== 0 && record4.generateAudio !== !1,
      ratio: record4.aspectRatio || "adaptive",
      duration: this.normalizeDuration(record4.duration),
      // Seedance 2.0 仅 480p/720p 两档，1080p 收敛到 720p
      resolution: record4.resolution === "480p" ? "480p" : "720p",
      watermark: !1
    };
    return {
      url: joinProviderUrl(config2.baseUrl, "/api/v3", "/contents/generations/tasks"),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: body6
    };
  }
  parseGenerateResponse(result2) {
    if (result2.id)
      return { isAsync: !0, taskId: result2.id };
    let videoUrl = result2.video_url || result2.content?.video_url || result2.data?.video_url;
    if (videoUrl)
      return { isAsync: !1, videoUrl };
    throw new Error("No task_id or video_url in response");
  }
  buildPollRequest(config2, taskId) {
    return {
      url: joinProviderUrl(config2.baseUrl, "/api/v3", `/contents/generations/tasks/${taskId}`),
      method: "GET",
      headers: {
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: void 0
    };
  }
  parsePollResponse(result2) {
    let status2 = result2.status;
    if (status2 === "succeeded")
      return {
        status: "completed",
        videoUrl: result2.video_url || result2.content?.video_url || result2.data?.video_url
      };
    if (status2 === "failed") {
      let err = result2.error, msg = typeof err == "string" ? err : err?.message || JSON.stringify(err) || "Video generation failed";
      return { status: "failed", error: `${err && typeof err == "object" && err.code ? `[${err.code}] ` : ""}${msg}` };
    }
    return { status: status2 || "processing" };
  }
  extractVideoUrl(result2) {
    return result2.video_url || result2.content?.video_url || result2.data?.video_url || null;
  }
  normalizeDuration(duration3) {
    let parsed = Math.round(Number(duration3 || 5));
    return Number.isFinite(parsed) ? Math.min(15, Math.max(4, parsed)) : 5;
  }
};

export { DEFAULT_MODEL, REF_LIMITS, SEEDANCE2_MODEL_PREFIX, VolcEngineVideoAdapter, parseUrlArray };
