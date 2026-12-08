// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getStudioClientHeaders } from "../../integration/client-identity";
import { resolveVideoCapabilities } from "../../utils/media-capabilities";
import { FLUXGATE_SITE_ORIGIN } from "../../workbench/contracts/site-urls";

var STUDIO_PATH = "/studio/v1";
function fluxgateHeaders(config2, json3) {
  let h = {
    Authorization: `Bearer ${config2.apiKey}`,
    ...getStudioClientHeaders()
  };
  return json3 && (h["Content-Type"] = "application/json"), h;
}
function base2(config2) {
  return (config2.baseUrl || FLUXGATE_SITE_ORIGIN).replace(/\/+$/, "");
}
function parseDataUrl3(value) {
  let m = /^data:([^;,]+);base64,(.+)$/s.exec(value);
  return m ? { mimeType: m[1], data: m[2] } : null;
}
function parseList2(raw2) {
  if (!raw2) return [];
  try {
    let v10 = JSON.parse(raw2);
    return Array.isArray(v10) ? v10.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
}
function buildWithImages2(model, prompt, images, extra) {
  let local = images.map(parseDataUrl3).filter((x2) => !!x2);
  if (!local.length) return null;
  let form = new FormData();
  form.append("model", model), form.append("prompt", prompt);
  for (let [k2, v10] of Object.entries(extra))
    v10 != null && form.append(k2, String(v10));
  return local.forEach((img, i) => {
    let ext = img.mimeType === "image/png" ? "png" : img.mimeType === "image/webp" ? "webp" : "jpg";
    form.append("image", new Blob([Buffer.from(img.data, "base64")], { type: img.mimeType }), `ref-${i + 1}.${ext}`);
  }), { url: "", method: "POST", headers: {}, body: form };
}
function buildVideoRequestWithRoles(config2, record4, model, prompt, extra) {
  let caps = resolveVideoCapabilities(config2.settings);
  if (!caps.reference_images && !caps.last_frame) return null;
  let first2 = (record4.firstFrameUrl || record4.imageUrl || "").trim(), refImages = parseList2(record4.referenceImageUrls), given = parseList2(record4.imageRoles), aligned = given.length === refImages.length, images = [], push2 = (url2, role2) => {
    !url2 || images.some((i) => i.url === url2 && i.role !== "last_frame") || images.push({ url: url2, role: role2 === "first_frame" && images.some((i) => i.role === "first_frame") ? "reference" : role2 });
  };
  first2 && push2(first2, "first_frame"), refImages.forEach((url2, i) => {
    let role2 = aligned ? given[i] : images.length === 0 ? "first_frame" : "reference";
    push2(url2, role2 === "first_frame" ? "first_frame" : "reference");
  });
  let last2 = caps.last_frame ? (record4.lastFrameUrl || "").trim() : "";
  if (last2 && images.push({ url: last2, role: "last_frame" }), !images.length) return null;
  let local = images.filter((i) => parseDataUrl3(i.url)), usable = local.length ? local : images.filter((i) => /^https?:\/\//i.test(i.url));
  if (!usable.length) return null;
  let hasReference = usable.some((i) => i.role === "reference");
  if (hasReference && !caps.reference_images || hasReference && !usable.some((i) => i.role === "first_frame")) return null;
  let roles = usable.map((i) => i.role);
  if (local.length) {
    let form = new FormData();
    form.append("model", model), form.append("prompt", prompt);
    for (let [k2, v10] of Object.entries(extra))
      v10 != null && form.append(k2, String(v10));
    return form.append("image_roles", roles.join(",")), usable.forEach((img, i) => {
      let data = parseDataUrl3(img.url), ext = data.mimeType === "image/png" ? "png" : data.mimeType === "image/webp" ? "webp" : "jpg";
      form.append("image", new Blob([Buffer.from(data.data, "base64")], { type: data.mimeType }), `ref-${i + 1}.${ext}`);
    }), { body: form, multipart: !0 };
  }
  return { body: { model, prompt, ...extra, image_urls: usable.map((i) => i.url), image_roles: roles }, multipart: !1 };
}
function mapFluxgateError(status2, message) {
  return status2 === 402 ? `\u4F59\u989D\u4E0D\u8DB3\uFF1A${message || "\u8BF7\u5145\u503C\u540E\u7EE7\u7EED"}` : status2 === 429 ? "\u8BF7\u6C42\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" : status2 === 503 ? "\u670D\u52A1\u6682\u505C\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" : message || `\u670D\u52A1\u9519\u8BEF\uFF08${status2}\uFF09`;
}
function taskStatus(raw2) {
  let s = raw2.toLowerCase();
  return s === "succeeded" || s === "completed" ? "completed" : s === "failed" ? "failed" : s === "pending" ? "pending" : "processing";
}
var FluxgateMediaImageAdapter = class {
  provider = "fluxgate";
  buildGenerateRequest(config2, record4) {
    let model = config2.model || record4.model || "", prompt = (record4.prompt || "").trim(), idempotencyKey = `studio-${record4.id}`, baseUrl = `${base2(config2)}${STUDIO_PATH}/media/tasks`, extra = {};
    record4.size && (extra.size = record4.size), record4.aspectRatio && (extra.aspect_ratio = record4.aspectRatio), record4.resolution && (extra.resolution = record4.resolution), record4.quality && (extra.quality = record4.quality);
    let refs = parseList2(record4.referenceImages), multipart = refs.length ? buildWithImages2(model, prompt, refs, extra) : null;
    if (multipart)
      return multipart.url = baseUrl, multipart.headers = {
        Authorization: `Bearer ${config2.apiKey}`,
        "Idempotency-Key": idempotencyKey,
        ...getStudioClientHeaders()
      }, multipart;
    let body6 = { model, prompt, ...extra }, remoteRefs = refs.filter((u2) => /^https?:\/\//i.test(u2));
    if (refs.length && !remoteRefs.length) throw new Error("\u53C2\u8003\u56FE\u65E0\u6CD5\u4E0A\u4F20\uFF0C\u8BF7\u91CD\u65B0\u6DFB\u52A0\u540E\u518D\u751F\u6210");
    return remoteRefs.length && (body6.image_urls = remoteRefs), {
      url: baseUrl,
      method: "POST",
      headers: { ...fluxgateHeaders(config2, !0), "Idempotency-Key": idempotencyKey },
      body: body6
    };
  }
  parseGenerateResponse(result2) {
    if (result2?.error) {
      let code = result2.error.code, msg = result2.error.message || String(result2.error);
      throw new Error(mapFluxgateError(0, msg));
    }
    let id = result2?.id;
    if (!id) throw new Error("Fluxgate \u7F51\u5173\u672A\u8FD4\u56DE\u4EFB\u52A1 ID");
    return { isAsync: !0, taskId: String(id) };
  }
  buildPollRequest(config2, taskId) {
    return {
      url: `${base2(config2)}${STUDIO_PATH}/media/tasks/${encodeURIComponent(taskId)}`,
      method: "GET",
      headers: fluxgateHeaders(config2, !1),
      body: void 0
    };
  }
  parsePollResponse(result2) {
    if (result2?.error) {
      let status2 = result2.status || 0;
      return { status: "failed", error: mapFluxgateError(status2, result2.error.message || String(result2.error)) };
    }
    let s = taskStatus(result2?.status || "");
    if (s === "completed") {
      let url2 = result2?.result?.url;
      return url2 ? { status: "completed", imageUrl: url2 } : { status: "failed", error: "Fluxgate \u4EFB\u52A1\u5B8C\u6210\u4F46\u672A\u8FD4\u56DE\u56FE\u7247 URL" };
    }
    return s === "failed" ? { status: "failed", error: result2?.error?.message || result2?.error_message || "\u4EFB\u52A1\u5931\u8D25" } : { status: s };
  }
  extractImageUrl(result2) {
    return result2?.result?.url ?? null;
  }
  extractImageBase64() {
    return null;
  }
}, FluxgateMediaVideoAdapter = class {
  provider = "fluxgate";
  buildGenerateRequest(config2, record4) {
    let model = config2.model || record4.model || "", prompt = (record4.prompt || "").trim(), idempotencyKey = `studio-${record4.id}`, baseUrl = `${base2(config2)}${STUDIO_PATH}/media/tasks`, extra = {};
    record4.duration && (extra.duration = record4.duration), record4.aspectRatio && (extra.aspect_ratio = record4.aspectRatio), record4.resolution && (extra.resolution = record4.resolution);
    let withRoles = buildVideoRequestWithRoles(config2, record4, model, prompt, extra);
    if (withRoles)
      return {
        url: baseUrl,
        method: "POST",
        headers: withRoles.multipart ? { Authorization: `Bearer ${config2.apiKey}`, "Idempotency-Key": idempotencyKey, ...getStudioClientHeaders() } : { ...fluxgateHeaders(config2, !0), "Idempotency-Key": idempotencyKey },
        body: withRoles.body
      };
    let first2 = (record4.firstFrameUrl || record4.imageUrl || "").trim(), refImages = parseList2(record4.referenceImageUrls), allImages = Array.from(new Set([first2, ...refImages].filter(Boolean))), multipart = allImages.length ? buildWithImages2(model, prompt, allImages, extra) : null;
    if (multipart)
      return multipart.url = baseUrl, multipart.headers = {
        Authorization: `Bearer ${config2.apiKey}`,
        "Idempotency-Key": idempotencyKey,
        ...getStudioClientHeaders()
      }, multipart;
    let body6 = { model, prompt, ...extra }, remoteImages = allImages.filter((u2) => /^https?:\/\//i.test(u2));
    return remoteImages.length && (body6.image_urls = remoteImages), {
      url: baseUrl,
      method: "POST",
      headers: { ...fluxgateHeaders(config2, !0), "Idempotency-Key": idempotencyKey },
      body: body6
    };
  }
  parseGenerateResponse(result2) {
    if (result2?.error) {
      let msg = result2.error.message || String(result2.error);
      throw new Error(mapFluxgateError(0, msg));
    }
    let id = result2?.id;
    if (!id) throw new Error("Fluxgate \u7F51\u5173\u672A\u8FD4\u56DE\u4EFB\u52A1 ID");
    return { isAsync: !0, taskId: String(id) };
  }
  buildPollRequest(config2, taskId) {
    return {
      url: `${base2(config2)}${STUDIO_PATH}/media/tasks/${encodeURIComponent(taskId)}`,
      method: "GET",
      headers: fluxgateHeaders(config2, !1),
      body: void 0
    };
  }
  parsePollResponse(result2) {
    if (result2?.error) {
      let status2 = result2.status || 0;
      return { status: "failed", error: mapFluxgateError(status2, result2.error.message || String(result2.error)) };
    }
    let s = taskStatus(result2?.status || "");
    if (s === "completed") {
      let url2 = result2?.result?.url;
      return url2 ? { status: "completed", videoUrl: url2 } : { status: "failed", error: "Fluxgate \u4EFB\u52A1\u5B8C\u6210\u4F46\u672A\u8FD4\u56DE\u89C6\u9891 URL" };
    }
    return s === "failed" ? { status: "failed", error: result2?.error?.message || result2?.error_message || "\u4EFB\u52A1\u5931\u8D25" } : { status: s };
  }
  extractVideoUrl(result2) {
    return result2?.result?.url ?? null;
  }
};

export { STUDIO_PATH, FluxgateMediaImageAdapter, FluxgateMediaVideoAdapter, base2, buildVideoRequestWithRoles, buildWithImages2, mapFluxgateError, parseDataUrl3, parseList2, taskStatus, fluxgateHeaders };
