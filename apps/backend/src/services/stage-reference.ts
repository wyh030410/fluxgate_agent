// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var STAGE_REFERENCE_HINT = {
  zh: "\u53C2\u8003\u56FE\u4E2D\u7684\u6728\u8272\u4EBA\u5076\u53EA\u8868\u793A\u4EBA\u7269\u7AD9\u4F4D\u3001\u59FF\u52BF\u4E0E\u673A\u4F4D\u6784\u56FE\u3002\u8BF7\u6309\u8FD9\u4E2A\u6784\u56FE\u751F\u6210\uFF0C\u4E0D\u8981\u753B\u51FA\u4EBA\u5076\u672C\u8EAB\u3002",
  en: "The wooden mannequins in the reference image only indicate where the characters stand, their poses and the camera framing. Follow this composition; do not draw the mannequins themselves."
};
function stageReferenceHint(lang) {
  return lang === "en" ? STAGE_REFERENCE_HINT.en : STAGE_REFERENCE_HINT.zh;
}
function appendStageReferenceHint(prompt, lang) {
  let hint = stageReferenceHint(lang), base7 = (prompt || "").trimEnd();
  return base7.includes(hint) ? base7 : base7 ? `${base7}

${hint}` : hint;
}
function parseStage3dInput(raw2) {
  if (raw2 === null) return { ok: !0, value: null };
  if (typeof raw2 != "object" || Array.isArray(raw2)) return { ok: !1, error: "stage3d \u5FC5\u987B\u662F\u5BF9\u8C61\u6216 null" };
  let text9;
  try {
    text9 = JSON.stringify(raw2);
  } catch {
    return { ok: !1, error: "stage3d \u65E0\u6CD5\u5E8F\u5217\u5316" };
  }
  return Buffer.byteLength(text9, "utf8") > 262144 ? { ok: !1, error: "stage3d \u8D85\u8FC7 256 KB" } : { ok: !0, value: text9 };
}
function readStage3d(raw2) {
  if (!raw2) return null;
  try {
    let v10 = JSON.parse(raw2);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : null;
  } catch {
    return null;
  }
}
function resolveQuickStageReference(input2) {
  let stage = typeof input2.stageReferenceUrl == "string" && input2.stageReferenceUrl && input2.refs.includes(input2.stageReferenceUrl) ? input2.stageReferenceUrl : null;
  if (!stage) return { referenceImages: input2.refs, stageReferenceUrl: null, skipped: !1 };
  let others = input2.refs.filter((u2) => u2 !== stage);
  return input2.mode === "video" && !input2.supportsReferenceImages ? { referenceImages: others, stageReferenceUrl: null, skipped: !0 } : { referenceImages: [...others, stage], stageReferenceUrl: stage, skipped: !1 };
}

export { STAGE_REFERENCE_HINT, appendStageReferenceHint, parseStage3dInput, readStage3d, resolveQuickStageReference, stageReferenceHint };
