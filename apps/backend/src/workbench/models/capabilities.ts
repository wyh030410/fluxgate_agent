// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { fitDefaultEffort } from "../contracts/models";
import { EFFORT_LEVELS } from "../contracts/permissions";
import { engineThinking } from "./engine-thinking";

function record3(v10) {
  return typeof v10 == "object" && v10 !== null && !Array.isArray(v10);
}
function text8(v10) {
  return typeof v10 == "string" && v10.trim().length > 0 && v10.length <= 500;
}
function flag(v10) {
  return v10 === null || typeof v10 == "boolean";
}
function date5(v10) {
  return typeof v10 == "string" && Number.isFinite(Date.parse(v10)) && /T.*(?:Z|[+-]\d\d:\d\d)$/.test(v10);
}
function isThinkingCapability(v10) {
  return record3(v10) ? v10.kind === "unknown" || v10.kind === "unsupported" ? !0 : v10.kind !== "fixed" && v10.kind !== "adaptive" || typeof v10.canDisable != "boolean" || typeof v10.requiresNewSession != "boolean" ? !1 : v10.kind === "adaptive" || Number.isSafeInteger(v10.minBudget) && Number.isSafeInteger(v10.maxBudget) && v10.minBudget > 0 && v10.maxBudget >= v10.minBudget : !1;
}
function isCapabilityReview(v10) {
  return record3(v10) ? text8(v10.modelId) && typeof v10.authMode == "string" && ["fluxgate", "official", "anthropic_key"].includes(v10.authMode) && text8(v10.runnerKind) && typeof v10.source == "string" && ["gateway_directory", "verification"].includes(v10.source) && text8(v10.revision) && text8(v10.evidence) && date5(v10.reviewedAt) && date5(v10.expiresAt) && Date.parse(v10.expiresAt) > Date.parse(v10.reviewedAt) && flag(v10.vision) && flag(v10.pdf) && flag(v10.auto) && isThinkingCapability(v10.thinking) && Array.isArray(v10.efforts) && v10.efforts.every((e10) => EFFORT_LEVELS.includes(e10)) : !1;
}
function intersect2(flag2, runner) {
  return runner ? flag2 : !1;
}
function createReviewedModelCatalog(sources) {
  let list = async (request) => {
    let context2 = { ...request }, directory2 = await sources.directory({ ...context2 });
    if (directory2 === null) return null;
    let raw2 = await sources.reviews({ ...context2 }).catch(() => null), now5 = (sources.now ?? Date.now)(), reviews = Array.isArray(raw2) ? raw2.filter(isCapabilityReview).filter((r) => r.authMode === context2.authMode && r.runnerKind === context2.runnerKind && Date.parse(r.reviewedAt) <= now5 && Date.parse(r.expiresAt) > now5) : [], runner = sources.runner({ ...context2 });
    return directory2.map((model) => {
      let candidates = reviews.filter((r) => r.modelId === model.id).sort((a, b) => Date.parse(b.reviewedAt) - Date.parse(a.reviewedAt)), review2 = candidates[0] && (!candidates[1] || Date.parse(candidates[0].reviewedAt) !== Date.parse(candidates[1].reviewedAt)) ? candidates[0] : null, efforts2 = review2 ? [...new Set(review2.efforts)].filter((e10) => runner.efforts.includes(e10) && model.efforts.includes(e10)) : [];
      return {
        // 0.6.2 S4: a server default the review narrowed away falls to the closest lower reviewed level
        ...model,
        efforts: efforts2,
        defaultEffort: fitDefaultEffort(model.defaultEffort, efforts2),
        capabilities: {
          vision: intersect2(review2?.vision ?? null, runner.vision),
          pdf: intersect2(review2?.pdf ?? null, runner.pdf),
          auto: intersect2(review2?.auto ?? null, runner.auto),
          thinking: review2 ? { ...review2.thinking } : engineThinking(model.id, context2.runnerKind) ?? { kind: "unknown" }
        },
        review: review2 ? {
          source: review2.source,
          revision: review2.revision,
          evidence: review2.evidence,
          reviewedAt: review2.reviewedAt,
          expiresAt: review2.expiresAt
        } : null
      };
    });
  };
  return { list, modelCatalog: list };
}

export { createReviewedModelCatalog, date5, flag, intersect2, isCapabilityReview, isThinkingCapability, record3, text8 };
