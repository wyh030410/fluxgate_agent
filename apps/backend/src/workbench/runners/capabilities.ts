// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isClaude(model) {
  return model ? /^(claude|anthropic)[-/]/i.test(model.trim()) || /^(opus|sonnet|haiku|fable)\b/i.test(model.trim()) : !0;
}
function autoModeAvailability(input2) {
  let reasons = [];
  return input2.nonessentialTrafficAllowed || reasons.push("nonessential_traffic_disabled"), isClaude(input2.model) || reasons.push("model_unsupported"), (input2.authMode === "fluxgate" ? input2.channelSupportsClassifier === !0 : input2.channelSupportsClassifier !== !1) || reasons.push("endpoint_unsupported"), input2.orgDisabled && reasons.push("org_disabled"), input2.probe !== "passed" && reasons.push("probe_not_passed"), { available: reasons.length === 0, reasons };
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

export { autoModeAvailability, isClaude, localAutoModeAvailability };
