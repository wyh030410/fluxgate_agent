// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { joinProviderUrl } from "./url";

var PREFIX = "/api/open/v1", MUSE_DEFAULT_BASE_URL = "https://imuse-chat.ai158.online", MAX_IMAGES = 5;
function base(config2) {
  return config2.baseUrl || MUSE_DEFAULT_BASE_URL;
}
function keyHeaders(config2, json3) {
  let h = { "X-Api-Key": config2.apiKey };
  return json3 && (h["Content-Type"] = "application/json"), h;
}
function parseList(raw2) {
  if (!raw2) return [];
  try {
    let v10 = JSON.parse(raw2);
    return Array.isArray(v10) ? v10.map(String).map((s) => s.trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}
function parseDataUrl2(value) {
  let m = /^data:([^;,]+);base64,(.+)$/s.exec(value);
  return m ? { mimeType: m[1], data: m[2] } : null;
}
function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}
function sizeHint(size2) {
  let m = /^(\d{2,5})\s*[x×*]\s*(\d{2,5})$/i.exec(String(size2 || "").trim());
  if (!m) return "";
  let w = Number(m[1]), h = Number(m[2]), g = gcd(w, h) || 1;
  return `\u753B\u9762\u6BD4\u4F8B ${w / g}:${h / g}\uFF08${w}\xD7${h}\uFF09`;
}
function videoHint(record4) {
  let parts = [];
  return record4.duration && parts.push(`\u65F6\u957F\u7EA6 ${record4.duration} \u79D2`), record4.aspectRatio && parts.push(`\u753B\u5E45 ${record4.aspectRatio}`), record4.resolution && parts.push(`\u5206\u8FA8\u7387 ${String(record4.resolution).toUpperCase()}`), parts.join("\uFF0C");
}
function withHint(prompt, hint) {
  return hint ? prompt ? `\uFF08${hint}\uFF09

${prompt}` : hint : prompt;
}
function buildWithImages(url2, config2, prompt, images) {
  let local = images.map(parseDataUrl2).filter((x2) => !!x2).slice(0, MAX_IMAGES);
  if (local.length) {
    let form = new FormData();
    return form.append("prompt", prompt), local.forEach((img, i) => {
      let ext = img.mimeType === "image/png" ? "png" : img.mimeType === "image/webp" ? "webp" : "jpg";
      form.append("image", new Blob([Buffer.from(img.data, "base64")], { type: img.mimeType }), `ref-${i + 1}.${ext}`);
    }), { url: url2, method: "POST", headers: keyHeaders(config2, !1), body: form };
  }
  let remote2 = images.filter((u2) => /^https?:\/\//i.test(u2)).slice(0, MAX_IMAGES);
  return { url: url2, method: "POST", headers: keyHeaders(config2, !0), body: { prompt, image_urls: remote2 } };
}
function parseCreated(result2) {
  if (result2?.error) throw new Error(museError(result2.error));
  let taskId = result2?.task_id || result2?.id;
  if (taskId) return { taskId: String(taskId) };
  let url2 = firstAttachment(result2, null);
  if (url2) return { url: url2 };
  throw new Error("Muse \u672A\u8FD4\u56DE\u4EFB\u52A1\u53F7");
}
function museError(err) {
  return err ? typeof err == "string" ? err : [err.message, err.code && `(${err.code})`].filter(Boolean).join(" ") || "Muse \u8FD4\u56DE\u5931\u8D25" : "Muse \u8FD4\u56DE\u5931\u8D25";
}
function firstAttachment(result2, kind) {
  let list = result2?.result?.attachments || result2?.attachments || [];
  if (!Array.isArray(list)) return;
  let hit = list.find((a) => a?.url && (!kind || !a.kind || a.kind === kind)) || null;
  return hit?.url ? String(hit.url) : void 0;
}
function pollStatus(result2) {
  let s = String(result2?.status || "").toLowerCase();
  return s === "done" || s === "succeeded" || s === "completed" ? "completed" : s === "failed" || s === "error" || s === "cancelled" || s === "canceled" ? "failed" : s === "pending" || s === "queued" ? "pending" : "processing";
}
var MuseImageAdapter = class {
  provider = "muse";
  buildGenerateRequest(config2, record4) {
    let prompt = withHint((record4.prompt || "").trim(), sizeHint(record4.size)), refs = parseList(record4.referenceImages);
    return refs.length ? buildWithImages(joinProviderUrl(base(config2), PREFIX, "/images/img2img"), config2, prompt, refs) : {
      url: joinProviderUrl(base(config2), PREFIX, "/images"),
      method: "POST",
      headers: keyHeaders(config2, !0),
      body: { prompt }
    };
  }
  parseGenerateResponse(result2) {
    let r = parseCreated(result2);
    return r.taskId ? { isAsync: !0, taskId: r.taskId } : { isAsync: !1, imageUrl: r.url };
  }
  buildPollRequest(config2, taskId) {
    return { url: joinProviderUrl(base(config2), PREFIX, `/tasks/${encodeURIComponent(taskId)}`), method: "GET", headers: keyHeaders(config2, !1), body: void 0 };
  }
  parsePollResponse(result2) {
    let status2 = pollStatus(result2);
    if (status2 === "completed") {
      let imageUrl = firstAttachment(result2, "image");
      return imageUrl ? { status: status2, imageUrl } : { status: "failed", error: "Muse \u4EFB\u52A1\u5B8C\u6210\u4F46\u6CA1\u6709\u8FD4\u56DE\u56FE\u7247" };
    }
    return status2 === "failed" ? { status: status2, error: museError(result2?.error) } : { status: status2 };
  }
  extractImageUrl(result2) {
    return firstAttachment(result2, "image") ?? null;
  }
  extractImageBase64() {
    return null;
  }
}, MuseVideoAdapter = class {
  provider = "muse";
  buildGenerateRequest(config2, record4) {
    let prompt = withHint((record4.prompt || "").trim(), videoHint(record4));
    if (!prompt) throw new Error("Muse \u751F\u89C6\u9891\u9700\u8981\u63D0\u793A\u8BCD");
    let first2 = (record4.firstFrameUrl || record4.imageUrl || "").trim(), images = Array.from(new Set([first2, ...parseList(record4.referenceImageUrls)].filter(Boolean)));
    return images.length ? buildWithImages(joinProviderUrl(base(config2), PREFIX, "/videos/img2video"), config2, prompt, images) : {
      url: joinProviderUrl(base(config2), PREFIX, "/videos"),
      method: "POST",
      headers: keyHeaders(config2, !0),
      body: { prompt }
    };
  }
  parseGenerateResponse(result2) {
    let r = parseCreated(result2);
    return r.taskId ? { isAsync: !0, taskId: r.taskId } : { isAsync: !1, videoUrl: r.url };
  }
  buildPollRequest(config2, taskId) {
    return { url: joinProviderUrl(base(config2), PREFIX, `/tasks/${encodeURIComponent(taskId)}`), method: "GET", headers: keyHeaders(config2, !1), body: void 0 };
  }
  parsePollResponse(result2) {
    let status2 = pollStatus(result2);
    if (status2 === "completed") {
      let videoUrl = firstAttachment(result2, "video");
      return videoUrl ? { status: status2, videoUrl } : { status: "failed", error: "Muse \u4EFB\u52A1\u5B8C\u6210\u4F46\u6CA1\u6709\u8FD4\u56DE\u89C6\u9891" };
    }
    return status2 === "failed" ? { status: status2, error: museError(result2?.error) } : { status: status2 };
  }
  extractVideoUrl(result2) {
    return firstAttachment(result2, "video") ?? null;
  }
};

export { MAX_IMAGES, MUSE_DEFAULT_BASE_URL, MuseImageAdapter, MuseVideoAdapter, PREFIX, base, buildWithImages, firstAttachment, gcd, keyHeaders, museError, parseCreated, parseDataUrl2, parseList, pollStatus, sizeHint, videoHint, withHint };
