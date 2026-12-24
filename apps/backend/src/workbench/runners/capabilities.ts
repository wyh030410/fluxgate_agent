// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isClaude(model) {
  return model ? /^(claude|anthropic)[-/]/i.test(model.trim()) || /^(opus|sonnet|haiku|fable)\b/i.test(model.trim()) : !0;
}
/**
 * Models with auto mode: Opus and Sonnet from 4.6, Haiku from 5.5, every Fable. The engine's own answer
 * (supportsAutoMode of its model list) wins where it is known; ids follow `claude-<family>-<major>[-<minor>][-<date>]`.
 */
const AUTO_MODE_SINCE = { opus: [4, 6], sonnet: [4, 6], haiku: [5, 5], fable: [0, 0] };
const engineAnswers = /* @__PURE__ */ new Map();
function normalizedModel(model) {
  return model.trim().toLowerCase().replace(/^anthropic\//, "").replace(/\[1m\]$/, "");
}
function noteEngineModels(models) {
  for (let m of models ?? [])
    if (typeof m.supportsAutoMode == "boolean")
      for (let id of [m.value, m.resolvedModel]) typeof id == "string" && /\d/.test(id) && engineAnswers.set(normalizedModel(id), m.supportsAutoMode);
}
function modelSupportsAutoMode(model) {
  if (!model) return !0;
  let id = normalizedModel(model), known = engineAnswers.get(id);
  if (known !== void 0) return known;
  let m = /^(?:claude-)?(opus|sonnet|haiku|fable)(?:-(\d{1,2})(?!\d)(?:[-.](\d{1,2})(?!\d))?)?/.exec(id);
  if (!m) return !1;
  if (m[2] === void 0) return !0;
  let [major, minor] = AUTO_MODE_SINCE[m[1]], a = Number(m[2]), b = Number(m[3] ?? 0);
  return a > major || a === major && b >= minor;
}
function autoModeAvailability(input2) {
  let reasons = [];
  return input2.nonessentialTrafficAllowed || reasons.push("nonessential_traffic_disabled"), isClaude(input2.model) && modelSupportsAutoMode(input2.model) || reasons.push("model_unsupported"), (input2.authMode === "fluxgate" ? input2.channelSupportsClassifier === !0 : input2.channelSupportsClassifier !== !1) || reasons.push("endpoint_unsupported"), input2.orgDisabled && reasons.push("org_disabled"), input2.probe !== "passed" && reasons.push("probe_not_passed"), { available: reasons.length === 0, reasons };
}
function localAutoModeAvailability(opts) {
  return autoModeAvailability({
    nonessentialTrafficAllowed: !0,
    model: opts.model,
    authMode: opts.authMode,
    channelSupportsClassifier: !0,
    orgDisabled: !1,
    probe: "passed"
  });
}

export { autoModeAvailability, isClaude, localAutoModeAvailability, modelSupportsAutoMode, noteEngineModels };
