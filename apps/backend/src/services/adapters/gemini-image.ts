// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";
import { parseDataUrl } from "../../utils/storage";

var GeminiImageAdapter = class {
  provider = "gemini";
  buildGenerateRequest(config2, record4) {
    let modelName = record4.model || config2.model || "gemini-3-pro-image", isGemini3Image = /gemini-3.*image/.test(modelName), isOfficialHost = /generativelanguage\.googleapis\.com/.test(config2.baseUrl || "");
    if (isGemini3Image && isOfficialHost)
      return {
        url: joinProviderUrl(config2.baseUrl, "/v1beta", "/interactions"),
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config2.apiKey
        },
        body: {
          model: modelName.replace(/^models\//, ""),
          input: record4.prompt || "Generate an image",
          response_format: {
            type: "image",
            aspect_ratio: this.parseAspectRatio(record4.size),
            image_size: this.parseImageSize(record4.size)
          }
        }
      };
    let model = modelName.startsWith("models/") ? modelName : `models/${modelName}`, parts = [];
    if (record4.referenceImages)
      try {
        let refs = JSON.parse(record4.referenceImages);
        for (let ref of refs) {
          let parsed = parseDataUrl(String(ref || ""));
          parsed && parts.push({
            inline_data: {
              mime_type: parsed.mimeType,
              data: parsed.data
            }
          });
        }
      } catch {
      }
    parts.push({ text: record4.prompt || "Generate an image" });
    let body6 = {
      contents: [{
        parts
      }],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
        imageConfig: {
          // 解析 size 如 "1920x1080" -> aspectRatio
          aspectRatio: this.parseAspectRatio(record4.size),
          imageSize: this.parseImageSize(record4.size)
        }
      }
    }, url2 = new URL(joinProviderUrl(config2.baseUrl, "/v1beta", `/${model}:generateContent`));
    return url2.searchParams.set("key", config2.apiKey), {
      url: url2.toString(),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config2.apiKey
      },
      body: body6
    };
  }
  parseGenerateResponse(result2) {
    let firstCandidate = result2?.candidates?.[0], finishReason = firstCandidate?.finishReason || firstCandidate?.finish_reason, finishMessage = firstCandidate?.finishMessage || firstCandidate?.finish_message;
    if (finishReason && finishReason !== "STOP" && finishReason !== "MAX_TOKENS")
      throw new Error(finishMessage || `Gemini generation stopped: ${finishReason}`);
    if (this.extractImageUrl(result2))
      return { isAsync: !1, imageUrl: this.extractImageUrl(result2) || void 0 };
    if (this.extractImageBase64(result2))
      return { isAsync: !1, imageUrl: void 0 };
    if (result2.task_id || result2.id)
      return { isAsync: !0, taskId: result2.task_id || result2.id };
    throw result2.error ? new Error(result2.error.message || "Gemini generation failed") : new Error("No image data in Gemini response");
  }
  parsePollResponse(result2) {
    return { status: "completed" };
  }
  buildPollRequest(config2, taskId) {
    let url2 = new URL(joinProviderUrl(config2.baseUrl, "/v1beta", `/${taskId}`));
    return url2.searchParams.set("key", config2.apiKey), {
      url: url2.toString(),
      method: "GET",
      headers: {
        "x-goog-api-key": config2.apiKey
      },
      body: void 0
    };
  }
  extractImageUrl(result2) {
    return result2?.data?.[0]?.url || result2?.image_url || result2?.url || null;
  }
  extractImageBase64(result2) {
    let b64 = result2?.data?.[0]?.b64_json;
    if (b64)
      return { data: b64, mimeType: "image/png" };
    if (result2?.output_image?.data)
      return {
        data: result2.output_image.data,
        mimeType: result2.output_image.mime_type || result2.output_image.mimeType || "image/png"
      };
    let parts = result2.candidates?.[0]?.content?.parts || [];
    for (let part of parts)
      if (part.inlineData || part.inline_data) {
        let inline = part.inlineData || part.inline_data;
        return {
          data: inline.data,
          mimeType: inline.mimeType || inline.mime_type || "image/png"
        };
      }
    return null;
  }
  parseAspectRatio(size2) {
    if (!size2) return "16:9";
    let [w, h] = size2.split("x").map(Number);
    if (!w || !h) return "16:9";
    let gcd2 = this.gcd(w, h);
    return `${w / gcd2}:${h / gcd2}`;
  }
  parseImageSize(size2) {
    if (!size2) return "1K";
    let [w, h] = size2.split("x").map(Number);
    if (!w || !h) return "1K";
    let area = w * h;
    return area > 4194304 ? "4K" : area > 1572864 ? "2K" : Math.max(w, h) >= 512 ? "1K" : "512";
  }
  gcd(a, b) {
    return b === 0 ? a : this.gcd(b, a % b);
  }
};

export { GeminiImageAdapter };
