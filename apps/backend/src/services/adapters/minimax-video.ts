// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";

var H3_MODEL_PREFIX = "minimax-h3", DEFAULT_MODEL2 = "MiniMax-H3", REF_LIMITS2 = { images: 9, videos: 3, audios: 3, total: 12 }, PROMPT_MAX_CHARS = 7e3, VALID_RATIOS = /* @__PURE__ */ new Set(["16:9", "9:16", "1:1", "4:3", "3:4", "21:9"]);
function parseUrlArray2(raw2) {
  if (!raw2) return [];
  try {
    let arr = JSON.parse(raw2);
    return Array.isArray(arr) ? arr.filter((u2) => typeof u2 == "string" && u2.trim()) : [];
  } catch {
    return [];
  }
}
var MiniMaxVideoAdapter = class {
  provider = "minimax";
  buildGenerateRequest(config2, record4) {
    let model = record4.model || config2.model || DEFAULT_MODEL2;
    if (!model.toLowerCase().startsWith(H3_MODEL_PREFIX))
      throw new Error(`\u4EC5\u652F\u6301 MiniMax H3 \u7CFB\u5217\u6A21\u578B\uFF08MiniMax-H3*\uFF09\uFF0C\u5F53\u524D: ${model}`);
    let prompt = (record4.prompt || "").trim(), refImages = parseUrlArray2(record4.referenceImageUrls), refVideos = parseUrlArray2(record4.referenceVideoUrls), refAudios = parseUrlArray2(record4.referenceAudioUrls), firstFrame = (record4.firstFrameUrl || record4.imageUrl || "").trim(), lastFrame = (record4.lastFrameUrl || "").trim();
    if (!prompt) throw new Error("MiniMax H3 \u8981\u6C42\u5FC5\u987B\u63D0\u4F9B\u63D0\u793A\u8BCD\uFF08text content\uFF09");
    if (prompt.length > PROMPT_MAX_CHARS)
      throw new Error(`\u63D0\u793A\u8BCD\u8D85\u957F\uFF1AMiniMax H3 \u4E0A\u9650 ${PROMPT_MAX_CHARS} \u5B57\u7B26\uFF0C\u5F53\u524D ${prompt.length}`);
    let totalRefs = refImages.length + refVideos.length + refAudios.length + (firstFrame ? 1 : 0) + (lastFrame ? 1 : 0);
    if (refImages.length > REF_LIMITS2.images || refVideos.length > REF_LIMITS2.videos || refAudios.length > REF_LIMITS2.audios || totalRefs > REF_LIMITS2.total)
      throw new Error(`\u53C2\u8003\u7D20\u6750\u8D85\u9650\uFF1A\u56FE\u7247\u2264${REF_LIMITS2.images}\u3001\u89C6\u9891\u2264${REF_LIMITS2.videos}\u3001\u97F3\u9891\u2264${REF_LIMITS2.audios}\u3001\u603B\u6570\u2264${REF_LIMITS2.total}`);
    let content = [{ type: "text", text: prompt }];
    firstFrame && content.push({ type: "image_url", image_url: { url: firstFrame }, role: "first_frame" }), lastFrame && content.push({ type: "image_url", image_url: { url: lastFrame }, role: "last_frame" });
    for (let url2 of refImages)
      content.push({ type: "image_url", image_url: { url: url2 }, role: "reference_image" });
    for (let url2 of refVideos)
      content.push({ type: "video_url", video_url: { url: url2 }, role: "reference_video" });
    for (let url2 of refAudios)
      content.push({ type: "audio_url", audio_url: { url: url2 }, role: "reference_audio" });
    let body6 = {
      model,
      content,
      duration: this.normalizeDuration(record4.duration),
      resolution: this.normalizeResolution(record4.resolution)
    };
    if (!firstFrame) {
      let ratio = (record4.aspectRatio || "").trim();
      body6.ratio = VALID_RATIOS.has(ratio) ? ratio : "16:9";
    }
    return {
      url: joinProviderUrl(config2.baseUrl, "/v2", "/video_generation"),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: body6
    };
  }
  parseGenerateResponse(result2) {
    let taskId = result2.task_id ?? result2.task?.id, state2 = result2.task?.status ?? result2.status, videoUrl = result2.task?.content?.url || result2.content?.url || result2.video_url;
    if (videoUrl && (!state2 || state2 === "succeeded"))
      return { isAsync: !1, videoUrl, taskId: taskId == null ? void 0 : String(taskId), duration: result2.task?.duration ?? result2.duration };
    if (taskId != null) return { isAsync: !0, taskId: String(taskId) };
    throw new Error("No task_id or video url in response");
  }
  buildPollRequest(config2, taskId) {
    return {
      url: joinProviderUrl(config2.baseUrl, "/v2", `/query/video_generation/${taskId}`),
      method: "GET",
      headers: {
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: void 0
    };
  }
  parsePollResponse(result2) {
    let task = result2.task && typeof result2.task == "object" ? result2.task : result2, status2 = task.status;
    if (status2 === "succeeded")
      return {
        status: "completed",
        videoUrl: task.content?.url || task.video_url,
        duration: task.duration
      };
    if (status2 === "failed" || status2 === "cancelled") {
      let err = task.error, msg = typeof err == "string" ? err : err?.message || JSON.stringify(err) || "Video generation failed";
      return { status: "failed", error: `${err && typeof err == "object" && err.code ? `[${err.code}] ` : ""}${msg}` };
    }
    return { status: "processing", stage: task.delivery?.status === "transferring" ? "transferring" : void 0 };
  }
  extractVideoUrl(result2) {
    let task = result2.task && typeof result2.task == "object" ? result2.task : result2;
    return task.content?.url || task.video_url || null;
  }
  normalizeDuration(duration3) {
    let parsed = Math.round(Number(duration3 || 5));
    return Number.isFinite(parsed) ? Math.min(15, Math.max(4, parsed)) : 5;
  }
  /** MiniMax 仅 768P / 2K 两档；项目侧 480p/720p 统一归到 768P，1080p/2K 归到 2K */
  normalizeResolution(resolution) {
    let r = (resolution || "").toLowerCase();
    return r === "2k" || r === "1080p" ? "2K" : "768P";
  }
};

export { DEFAULT_MODEL2, H3_MODEL_PREFIX, MiniMaxVideoAdapter, PROMPT_MAX_CHARS, REF_LIMITS2, VALID_RATIOS, parseUrlArray2 };
