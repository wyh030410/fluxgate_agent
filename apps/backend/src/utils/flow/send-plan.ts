// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { orderByPosition } from "../clip-order";

var STAGE_SOURCE = "stage3d", FLOW_NODE_SIZE = {
  shot: { width: 148, height: 120 },
  text: { width: 180, height: 96 },
  image: { width: 148, height: 120 }
};
function readingOrder(sources) {
  let byId = new Map(sources.map((s) => [s.key, s]));
  return orderByPosition(sources.map((s) => ({ id: s.key, x: s.x, y: s.y, width: s.width, height: s.height }))).map((p) => byId.get(p.id));
}
function appendWiredTexts(prompt, texts) {
  return [prompt.trim(), ...texts.map((t2) => t2.trim())].filter(Boolean).join(`
`);
}
function planShotSend(input2) {
  let { media, caps } = input2, ordered = readingOrder(input2.wired), blockedSource = ordered.find((s) => s.blocked), blocked = blockedSource ? { key: blockedSource.key, label: blockedSource.label, reason: String(blockedSource.blocked) } : null, items = [], imageUrls = [], base7 = (s) => ({
    key: s.key,
    edgeId: s.edgeId,
    origin: s.key.startsWith("parent:") ? "parent" : "wired",
    kind: s.kind,
    label: s.label
  }), pushImage = (item, url2, skip) => {
    !skip && imageUrls.includes(url2) && (skip = "duplicate"), skip || imageUrls.push(url2), items.push({ ...item, url: url2, n: 0, sent: !skip, ...skip ? { skip } : {} });
  }, pictures = ordered.filter((s) => s.kind === "image" && typeof s.url == "string" && s.url !== ""), isStage = (s) => s.stage === !0, first2 = media === "video" ? pictures.find((s) => s.role === "first" && !isStage(s)) : void 0;
  first2 && pushImage({ ...base7(first2), role: "first" }, first2.url);
  let strict = media === "video" && caps.referenceImages, promoted = -1;
  strict && !first2 && (promoted = input2.panelRefs.findIndex((img) => !!img && typeof img.url == "string" && img.url !== "" && img.source !== STAGE_SOURCE), promoted >= 0 && pushImage({ key: `panel:${promoted}`, edgeId: null, origin: "panel", role: "first", kind: "image", label: "" }, input2.panelRefs[promoted].url));
  let needFirst = strict && imageUrls.length === 0 ? "reference_needs_first_frame" : void 0;
  for (let s of pictures)
    s === first2 || s.role === "last" || isStage(s) || pushImage({ ...base7(s), role: "reference" }, s.url, needFirst);
  let panelStage = [];
  input2.panelRefs.forEach((img, i) => {
    if (!(!img || typeof img.url != "string" || !img.url)) {
      if (img.source === STAGE_SOURCE) {
        panelStage.push({ img, i });
        return;
      }
      i !== promoted && pushImage({ key: `panel:${i}`, edgeId: null, origin: "panel", role: "reference", kind: "image", label: "" }, img.url);
    }
  });
  let nonStageCount = items.length, stageAllowed = media === "image" || caps.referenceImages, stageCandidates = [
    ...panelStage.map(({ img, i }) => ({
      item: { key: `panel-stage:${i}`, edgeId: null, origin: "panel", role: "stage", kind: "image", label: "" },
      url: img.url
    })),
    ...pictures.filter((s) => isStage(s) && s.role !== "last").map((s) => ({ item: { ...base7(s), role: "stage" }, url: s.url }))
  ], stageUrl;
  stageCandidates.forEach((c10, i) => {
    let skip = stageAllowed ? needFirst ?? (i > 0 ? "stage_extra" : void 0) : "stage_first_frame_only";
    pushImage(c10.item, c10.url, skip), skip || (stageUrl = c10.url);
  });
  let maxRefs = Math.max(0, Math.floor(caps.maxRefs));
  if (imageUrls.length > maxRefs) {
    let keep = new Set(imageUrls.slice(0, maxRefs));
    for (let item of items)
      item.kind === "image" && item.sent && item.url && !keep.has(item.url) && (item.sent = !1, item.skip = "max_refs");
    imageUrls.length = maxRefs;
  }
  let lastFrameUrl;
  for (let s of pictures) {
    if (s.role !== "last") continue;
    let usable = media === "video" && caps.lastFrame && lastFrameUrl === void 0;
    usable && (lastFrameUrl = s.url), items.push({ ...base7(s), role: "last", url: s.url, n: 0, sent: usable, ...usable ? { upstream: "last_frame" } : { skip: "last_unsupported" } });
  }
  let imageRoles = [];
  if (media === "video")
    for (let item of items)
      item.kind !== "image" || !item.sent || item.role === "last" || (item.upstream = (strict ? item.role === "first" : imageRoles.length === 0) ? "first_frame" : "reference", imageRoles.push(item.upstream));
  let texts = [];
  for (let s of ordered) {
    if (s.kind !== "text") continue;
    let text9 = (s.text ?? "").trim();
    text9 && texts.push(text9), items.push({ ...base7(s), role: "input", text: text9, n: 0, sent: text9 !== "", ...text9 ? {} : { skip: "empty_text" } });
  }
  let n = 0;
  for (let item of items) item.sent && (item.n = ++n);
  let firstItem = first2 ? items.find((i) => i.key === first2.key && i.role === "first") : void 0;
  return {
    blocked,
    items,
    firstFrameUrl: firstItem?.sent ? firstItem.url : void 0,
    lastFrameUrl,
    imageUrls,
    imageRoles,
    texts,
    hasFirstFrame: media === "video" && (!!input2.parentLinked || (strict ? imageRoles[0] === "first_frame" : !!first2 || nonStageCount > 0)),
    hasStageReference: stageCandidates.length > 0,
    stageSent: stageUrl !== void 0 && imageUrls.includes(stageUrl),
    dropped: items.filter((i) => !i.sent && i.skip !== "empty_text" && i.skip !== "duplicate")
  };
}

export { FLOW_NODE_SIZE, STAGE_SOURCE, appendWiredTexts, planShotSend, readingOrder };
