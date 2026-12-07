// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";
import { normalizeGptImage2Size } from "../../utils/image-size";
import { parseDataUrl } from "../../utils/storage";

var OpenAIImageAdapter = class {
  provider = "openai";
  buildGenerateRequest(config2, record4) {
    let model = record4.model || config2.model || "gpt-image-2", isGptImage = model.toLowerCase().startsWith("gpt-image-"), isGptImage2 = /^gpt-image-2(?:\.\d+)?(?:[-_]|$)/i.test(model), supportedQuality = /^(low|medium|high)$/.test(record4.quality || "") || /^gpt-image-2\.(5|6)(?:[-_]|$)/i.test(model) && /^(xhigh|max)$/.test(record4.quality || ""), quality = isGptImage && supportedQuality ? record4.quality : null, size2 = isGptImage2 ? normalizeGptImage2Size(record4.size) : isGptImage ? this.normalizeGptImageSize(record4.size) : record4.size || "1024x1024", refs = this.parseReferenceImages(record4.referenceImages);
    if (refs.length)
      return this.buildEditsRequest(config2, model, record4.prompt, size2, refs, quality);
    let body6 = {
      model,
      prompt: record4.prompt,
      size: size2,
      n: 1
    };
    return quality && (body6.quality = quality), isGptImage || (body6.response_format = "url"), {
      url: joinProviderUrl(config2.baseUrl, "/v1", "/images/generations"),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: body6
    };
  }
  parseReferenceImages(raw2) {
    if (!raw2) return [];
    try {
      let parsed = JSON.parse(raw2);
      return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  /**
   * /v1/images/edits：参考图以 multipart/form-data 的 image[] 文件上传。
   * 参考图在 generation.ts 已归一化为 data URL（本地压缩 / 远程下载），
   * 这里只做 base64 → Blob 的转换；multipart 边界由 fetch 自动设置，不要手填 Content-Type。
   */
  buildEditsRequest(config2, model, prompt, size2, refs, quality) {
    let form = new FormData();
    form.append("model", model), form.append("prompt", prompt || ""), form.append("size", size2), form.append("n", "1"), quality && form.append("quality", quality);
    let appended = 0;
    for (let ref of refs) {
      let parsed = parseDataUrl(ref);
      if (!parsed) continue;
      let buffer = Buffer.from(parsed.data, "base64"), ext = parsed.mimeType === "image/png" ? "png" : parsed.mimeType === "image/webp" ? "webp" : "jpg";
      form.append("image[]", new Blob([buffer], { type: parsed.mimeType }), `reference-${++appended}.${ext}`);
    }
    if (!appended)
      throw new Error("\u53C2\u8003\u56FE\u7247\u65E0\u6CD5\u89E3\u6790\u4E3A\u53EF\u4E0A\u4F20\u7684\u6587\u4EF6\uFF08\u4EC5\u652F\u6301 data URL \u5F62\u5F0F\u7684\u56FE\u7247\uFF09");
    return {
      url: joinProviderUrl(config2.baseUrl, "/v1", "/images/edits"),
      method: "POST",
      headers: {
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: form
    };
  }
  normalizeGptImageSize(size2) {
    let allowed = ["1024x1024", "1536x1024", "1024x1536", "auto"];
    if (!size2) return "1024x1024";
    let normalized = size2.toLowerCase();
    if (allowed.includes(normalized)) return normalized;
    let [width, height] = normalized.split("x").map(Number);
    return !width || !height ? "auto" : width === height ? "1024x1024" : width > height ? "1536x1024" : "1024x1536";
  }
  parseGenerateResponse(result2) {
    let imageUrl = result2.data?.[0]?.url || result2.url;
    if (imageUrl)
      return { isAsync: !1, imageUrl };
    if (result2.data?.[0]?.b64_json)
      return { isAsync: !1, imageUrl: void 0 };
    if (result2.task_id || result2.id) return { isAsync: !0, taskId: result2.task_id || result2.id };
    throw new Error("No image URL in response");
  }
  buildPollRequest(config2, taskId) {
    return {
      url: joinProviderUrl(config2.baseUrl, "/v1", `/images/task/${taskId}`),
      method: "GET",
      headers: {
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: void 0
    };
  }
  parsePollResponse(result2) {
    return result2.status === "completed" ? {
      status: "completed",
      imageUrl: result2.image_url || result2.data?.[0]?.url || null
    } : result2.status === "failed" ? { status: "failed", error: result2.error?.message || "Generation failed" } : { status: result2.status || "processing" };
  }
  extractImageUrl(result2) {
    return result2.data?.[0]?.url || result2.image_url || null;
  }
  extractImageBase64(result2) {
    let b64 = result2.data?.[0]?.b64_json;
    if (b64) {
      let format = result2.output_format;
      return { data: b64, mimeType: format === "webp" ? "image/webp" : format === "jpeg" ? "image/jpeg" : "image/png" };
    }
    return null;
  }
};

export { OpenAIImageAdapter };
