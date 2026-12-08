import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getAgentLanguage, getDramaId, getRCValue, notifyToolSaved, setRCValue } from "../context";
import { episodes } from "../../db/schema";
import { PHASE_KEYS, applyEpisodePlan, buildPlanningContext, checkStoryBible, listAvailableStyles, loadPlanningState, readDramaPlanSettings, resolvePlanOptions, saveStoryBible, saveStyleRecommendations, storyBibleSchema, validateEpisodePlan, validateStyleRecommendations } from "../../services/episode-plan";
import { listVideoModelCandidates, saveVideoModelRecommendations, validateVideoModelRecommendations } from "../../services/video-model-catalog";
import { logTaskProgress, logTaskSuccess } from "../../utils/task-logger";

/* ---- */

function requireDrama(context2) {
  let dramaId = getDramaId(context2?.requestContext);
  if (!dramaId) throw new Error("Missing dramaId in request context");
  return dramaId;
}
function currentPlanInput(context2, drama) {
  let fromRC = getRCValue(context2?.requestContext, "planInput");
  if (fromRC) return fromRC;
  let saved = readDramaPlanSettings(drama);
  return { mode: saved.mode, params: saved.params, useTargetShares: !1 };
}
var readPlanningContext = createTool({
  id: "read_planning_context",
  description: "Optional: re-read the planning materials that are already included in the first user message (numbered source paragraphs of the unlocked regions, locked anchor episodes, planning regions with their fixed episode counts, the plan mode rule, target phase episode counts, available visual styles, video model candidates, continuity notes). Not required before saving.",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let dramaId = requireDrama(context2), lang = getAgentLanguage(context2?.requestContext), state2 = loadPlanningState(dramaId, lang), input2 = currentPlanInput(context2, state2.drama), { options: options4, problems } = resolvePlanOptions(state2, input2, lang), payload = { ...buildPlanningContext(state2, options4, lang), video_model_candidates: listVideoModelCandidates(lang) };
    return logTaskSuccess("PlanningTool", "read-context", {
      dramaId,
      paragraphs: state2.paragraphs.length,
      locked: state2.anchors.length,
      regions: state2.regions.length,
      mode: options4.mode
    }), problems.length ? { ...payload, problems } : payload;
  }
}), episodeSchema = external_exports.object({
  episode_number: external_exports.number().int().describe("Episode number; together with the locked episodes, numbers run continuously from 1"),
  title: external_exports.string().describe('Episode title (no "Episode N" prefix)'),
  summary: external_exports.string().describe("1\u20133 sentence synopsis of the episode"),
  phase_key: external_exports.enum(PHASE_KEYS).describe("Story phase of the episode"),
  source_from: external_exports.number().int().describe("First source paragraph index of the episode (inclusive, 0-based)"),
  source_to: external_exports.number().int().describe("Last source paragraph index of the episode (inclusive)"),
  target_duration_sec: external_exports.number().optional().describe("Target length in seconds (optional; estimated from character count when omitted)")
}), phaseSchema = external_exports.object({
  phase_key: external_exports.enum(PHASE_KEYS),
  title: external_exports.string().describe("Phase title, e.g. a short name for this part of the story"),
  summary: external_exports.string().describe("What happens in this phase")
}), saveEpisodePlan = createTool({
  id: "save_episode_plan",
  description: "Save the episode plan for the whole drama in one call. Submit only the UNLOCKED episodes (locked episodes are fixed anchors). The paragraphs of every region must be covered completely, continuously and without overlap. If validation fails, the error lists every problem; fix them and call this tool again.",
  inputSchema: external_exports.object({
    episodes: external_exports.array(episodeSchema),
    phases: external_exports.array(phaseSchema).describe("Title and summary for every phase used by the submitted episodes")
  }),
  execute: async ({ episodes: episodes2, phases }, context2) => {
    let dramaId = requireDrama(context2), rc2 = context2?.requestContext, lang = getAgentLanguage(rc2), state2 = loadPlanningState(dramaId, lang), input2 = currentPlanInput(context2, state2.drama), { options: options4, problems } = resolvePlanOptions(state2, input2, lang);
    if (problems.length) throw new Error(problems.join(`
`));
    let validation = validateEpisodePlan(state2, { episodes: episodes2, phases }, options4, lang), attempts = getRCValue(rc2, "planAttempts") || [];
    if (attempts.push({ ok: validation.ok, errors: validation.errors }), setRCValue(rc2, "planAttempts", attempts), !validation.ok) {
      logTaskProgress("PlanningTool", "save-plan-rejected", { dramaId, attempt: attempts.length, errors: validation.errors.length });
      let head2 = lang === "en" ? "The plan was NOT saved. Fix every problem below and call save_episode_plan again (submit unlocked episodes only):" : "\u89C4\u5212\u672A\u4FDD\u5B58\u3002\u8BF7\u9010\u6761\u4FEE\u6B63\u4EE5\u4E0B\u95EE\u9898\u540E\u91CD\u65B0\u8C03\u7528 save_episode_plan\uFF08\u53EA\u63D0\u4EA4\u672A\u9501\u5B9A\u96C6\uFF09\uFF1A";
      throw new Error([head2, ...validation.errors.map((e10, i) => `${i + 1}. ${e10}`)].join(`
`));
    }
    let result2 = await applyEpisodePlan(dramaId, validation, { mode: options4.mode, params: options4.params }, lang), summary = {
      ...result2,
      warnings: validation.warnings,
      phases: validation.phases.map((p) => ({ phase_key: p.phaseKey, title: p.title, summary: p.summary })),
      plan_mode: options4.mode,
      plan_params: options4.params
    };
    return setRCValue(rc2, "planResult", summary), notifyToolSaved(rc2, { kind: "episode_plan", count: result2.total_episodes }), logTaskSuccess("PlanningTool", "save-plan", {
      dramaId,
      total: result2.total_episodes,
      cleared: result2.cleared.length,
      deleted: result2.deleted.length
    }), {
      ok: !0,
      total_episodes: result2.total_episodes,
      created: result2.episodes.filter((e10) => e10.change === "created").length,
      changed: result2.episodes.filter((e10) => e10.change === "changed").length,
      cleared_episode_numbers: result2.cleared.map((c10) => c10.episode_number),
      deleted_episode_numbers: result2.deleted.map((d) => d.episode_number),
      warnings: validation.warnings
    };
  }
}), saveStyleRecommendationsTool = createTool({
  id: "save_style_recommendations",
  description: "Save 3\u20135 recommended visual styles for this drama with a match score each (scores are normalized to add up to 100) and a one-sentence reason. style_value must be one of the value fields from available_styles.",
  inputSchema: external_exports.object({
    recommendations: external_exports.array(external_exports.object({
      style_value: external_exports.string().describe("value of a style from available_styles"),
      score: external_exports.number().describe("Match score (positive number)"),
      reason: external_exports.string().describe("One sentence on why it fits this story")
    }))
  }),
  execute: async ({ recommendations }, context2) => {
    let dramaId = requireDrama(context2), lang = getAgentLanguage(context2?.requestContext), checked = validateStyleRecommendations(recommendations, listAvailableStyles(), lang);
    if (!checked.ok) {
      let head2 = lang === "en" ? "Style recommendations were NOT saved. Fix the problems and call save_style_recommendations again:" : "\u98CE\u683C\u63A8\u8350\u672A\u4FDD\u5B58\u3002\u8BF7\u4FEE\u6B63\u4EE5\u4E0B\u95EE\u9898\u540E\u91CD\u65B0\u8C03\u7528 save_style_recommendations\uFF1A";
      throw new Error([head2, ...checked.errors.map((e10, i) => `${i + 1}. ${e10}`)].join(`
`));
    }
    return saveStyleRecommendations(dramaId, checked.items), setRCValue(context2?.requestContext, "styleResult", checked.items), notifyToolSaved(context2?.requestContext, { kind: "style_recommendations", count: checked.items.length }), logTaskSuccess("PlanningTool", "save-styles", { dramaId, count: checked.items.length }), { ok: !0, recommendations: checked.items };
  }
}), saveVideoModelRecommendationsTool = createTool({
  id: "save_video_model_recommendations",
  description: "Save 1\u20133 recommended video models for this drama (advisory only; nothing is switched). provider and model must be copied from video_model_candidates. Give a match score each (normalized to add up to 100) and a one-sentence reason (segment-length limits, style fit, character consistency / reference-image support, speed or cost).",
  inputSchema: external_exports.object({
    recommendations: external_exports.array(external_exports.object({
      provider: external_exports.string().describe("provider of a candidate in video_model_candidates"),
      model: external_exports.string().describe("model of that candidate"),
      score: external_exports.number().describe("Match score (positive number)"),
      reason: external_exports.string().describe("One sentence on why it fits this drama")
    }))
  }),
  execute: async ({ recommendations }, context2) => {
    let dramaId = requireDrama(context2), lang = getAgentLanguage(context2?.requestContext), checked = validateVideoModelRecommendations(recommendations, listVideoModelCandidates(lang), lang);
    if (!checked.ok) {
      let head2 = lang === "en" ? "Video model recommendations were NOT saved. Fix the problems and call save_video_model_recommendations again:" : "\u89C6\u9891\u6A21\u578B\u5EFA\u8BAE\u672A\u4FDD\u5B58\u3002\u8BF7\u4FEE\u6B63\u4EE5\u4E0B\u95EE\u9898\u540E\u91CD\u65B0\u8C03\u7528 save_video_model_recommendations\uFF1A";
      throw new Error([head2, ...checked.errors.map((e10, i) => `${i + 1}. ${e10}`)].join(`
`));
    }
    return saveVideoModelRecommendations(dramaId, checked.items), setRCValue(context2?.requestContext, "videoModelResult", checked.items), notifyToolSaved(context2?.requestContext, { kind: "video_model_recommendations", count: checked.items.length }), logTaskSuccess("PlanningTool", "save-video-models", { dramaId, count: checked.items.length }), { ok: !0, recommendations: checked.items };
  }
}), saveStoryBibleTool = createTool({
  id: "save_story_bible",
  description: "Save the compact story bible of the whole drama (about 2,000\u20135,000 characters in total; never restate the source): logline, world, tone, main characters, plot threads, and an outline line for EVERY episode including locked ones (numbers must match the saved plan). If validation fails, fix the listed problems and call again.",
  inputSchema: storyBibleSchema,
  execute: async (input2, context2) => {
    let dramaId = requireDrama(context2), rc2 = context2?.requestContext, lang = getAgentLanguage(rc2), plan = getRCValue(rc2, "planResult"), checked = checkStoryBible(input2, lang, plan?.episodes.map((e10) => e10.episode_number));
    if (!checked.ok || !checked.bible) {
      logTaskProgress("PlanningTool", "save-bible-rejected", { dramaId, errors: checked.errors.length });
      let head2 = lang === "en" ? "The story bible was NOT saved. Fix the problems and call save_story_bible again:" : "\u5168\u5267\u8BBE\u5B9A\u672A\u4FDD\u5B58\u3002\u8BF7\u4FEE\u6B63\u4EE5\u4E0B\u95EE\u9898\u540E\u91CD\u65B0\u8C03\u7528 save_story_bible\uFF1A";
      throw new Error([head2, ...checked.errors.map((e10, i) => `${i + 1}. ${e10}`)].join(`
`));
    }
    let saved = saveStoryBible(dramaId, checked.bible);
    return setRCValue(rc2, "storyBibleResult", saved.story_bible), notifyToolSaved(rc2, { kind: "story_bible", count: checked.bible.characters.length }), logTaskSuccess("PlanningTool", "save-bible", { dramaId, characters: checked.bible.characters.length, episodes: checked.bible.episode_outline.length }), { ok: !0, characters: checked.bible.characters.length, episodes: checked.bible.episode_outline.length };
  }
}), planningTools = {
  readPlanningContext,
  saveEpisodePlan,
  saveStoryBible: saveStoryBibleTool,
  saveStyleRecommendations: saveStyleRecommendationsTool,
  saveVideoModelRecommendations: saveVideoModelRecommendationsTool
};

export { currentPlanInput, episodeSchema, phaseSchema, planningTools, readPlanningContext, requireDrama, saveEpisodePlan, saveStoryBibleTool, saveStyleRecommendationsTool, saveVideoModelRecommendationsTool };
