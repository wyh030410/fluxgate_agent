// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isThinkingCapability } from "./capabilities";

function prepareThinkingLaunch(model, selection, options4 = {}) {
  if (!selection || typeof selection != "object" || Array.isArray(selection)) return { ok: !1, reason: "invalid_selection" };
  let s = selection;
  if (typeof s.mode != "string" || !["default", "off", "adaptive", "budget"].includes(s.mode)) return { ok: !1, reason: "invalid_selection" };
  if (model.available === !1) return { ok: !1, reason: "model_unavailable" };
  if (s.mode === "default")
    return !model.capabilities.thinking?.builtin && options4.engineStarted && options4.current && options4.current.mode !== "default" ? { ok: !1, reason: "new_session_required" } : { ok: !0, env: {}, requiresNewSession: !1 };
  let now5 = options4.now ?? Date.now();
  // What the built-in engine is known to do needs no review; a running engine starts again for it (SessionService.setThinking).
  let builtin = model.capabilities.thinking?.builtin === !0;
  if (!builtin && (!model.review || !Number.isFinite(Date.parse(model.review.reviewedAt)) || !Number.isFinite(Date.parse(model.review.expiresAt)) || Date.parse(model.review.expiresAt) <= now5 || Date.parse(model.review.reviewedAt) > now5)) return { ok: !1, reason: "review_expired" };
  let capability = model.capabilities.thinking;
  if (!isThinkingCapability(capability) || capability.kind === "unknown") return { ok: !1, reason: "capability_unknown" };
  if (capability.kind === "unsupported") return { ok: !1, reason: "thinking_unsupported" };
  let env2 = {};
  if (s.mode === "off") {
    if (!capability.canDisable) return { ok: !1, reason: "cannot_disable" };
    env2 = { MAX_THINKING_TOKENS: "0" };
  } else if (s.mode === "budget") {
    if (capability.kind !== "fixed") return { ok: !1, reason: "fixed_budget_unsupported" };
    if (!Number.isSafeInteger(s.budgetTokens) || s.budgetTokens < capability.minBudget || s.budgetTokens > capability.maxBudget) return { ok: !1, reason: "budget_out_of_range" };
    env2 = { MAX_THINKING_TOKENS: String(s.budgetTokens) };
  } else if (capability.kind !== "adaptive") return { ok: !1, reason: "adaptive_unsupported" };
  let requiresNewSession = capability.requiresNewSession || s.mode === "off" || s.mode === "budget" || options4.current !== void 0 && options4.current.mode !== "default" && options4.current.mode !== "adaptive";
  return !builtin && options4.engineStarted && requiresNewSession ? { ok: !1, reason: "new_session_required" } : { ok: !0, env: env2, requiresNewSession };
}

export { prepareThinkingLaunch };
