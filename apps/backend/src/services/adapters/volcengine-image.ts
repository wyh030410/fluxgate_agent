// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";

var VolcEngineImageAdapter = class {
  provider = "volcengine";
  buildGenerateRequest(config2, record4) {
    let body6 = {
      model: record4.model || config2.model || "doubao-seedream-5-0-260128",
      prompt: record4.prompt
    };
    if (record4.size) {
      let [w, h] = record4.size.split("x");
      w && h && (body6.width = parseInt(w), body6.height = parseInt(h));
    }
    return {
      url: joinProviderUrl(config2.baseUrl, "/api/v3", "/images/generations"),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config2.apiKey}`
      },
      body: body6
    };
  }
  parseGenerateResponse(result2) {
    if (result2.task_id || result2.id)
      return { isAsync: !0, taskId: result2.task_id || result2.id };
    let imageUrl = result2.data?.[0]?.url || result2.url;
    if (imageUrl)
      return { isAsync: !1, imageUrl };
    throw new Error("No image URL in response");
  }
  buildPollRequest(config2, taskId) {
    return {
      url: joinProviderUrl(config2.baseUrl, "/api/v3", `/images/generations/${taskId}`),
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
        imageUrl: result2.data?.[0]?.url || result2.image_url
      };
    if (status2 === "failed") {
      let err = result2.error, msg = typeof err == "string" ? err : err?.message || JSON.stringify(err) || "Generation failed";
      return { status: "failed", error: `${err && typeof err == "object" && err.code ? `[${err.code}] ` : ""}${msg}` };
    }
    return { status: status2 || "processing" };
  }
  extractImageUrl(result2) {
    return result2.data?.[0]?.url || result2.image_url || null;
  }
  extractImageBase64(result2) {
    return null;
  }
};

export { VolcEngineImageAdapter };
