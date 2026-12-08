import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getAgentLanguage, getEpisodeId, getRCValue, notifyToolSaved, setRCValue } from "../context";
import { assertToolEpisodeUnlocked } from "./guards";
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { normalizeSegmentLimits, saveAiPlan, validateAiPlanSegments } from "../../services/storyboard-plan";
import { logTaskProgress, logTaskSuccess } from "../../utils/task-logger";
import { segments } from "../../workbench/guards";

var saveStoryboardPlan = createTool({
  id: "save_storyboard_plan",
  description: "Save the AI storyboard plan for the current episode (replaces the previous plan). segments are in playback order; each duration is whole seconds within the video model range given in the user message. If validation fails, fix the listed problems and call again.",
  inputSchema: external_exports.object({
    segments: external_exports.array(external_exports.object({
      title: external_exports.string().describe("Short segment title"),
      beat: external_exports.string().describe("Narrative beat this segment belongs to"),
      summary: external_exports.string().describe("What happens on screen in this segment (1\u20132 sentences)"),
      duration: external_exports.number().describe("Segment length in whole seconds"),
      reason: external_exports.string().describe("One sentence on why this length")
    })),
    rationale: external_exports.string().describe("Overall pacing rationale (2\u20133 sentences)")
  }),
  execute: async ({ segments: segments2, rationale }, context2) => {
    let rc2 = context2?.requestContext, episodeId = getEpisodeId(rc2);
    if (!episodeId) throw new Error("Missing episodeId in request context");
    await assertToolEpisodeUnlocked(episodeId, rc2);
    let lang = getAgentLanguage(rc2), limits = getRCValue(rc2, "segmentLimits") || normalizeSegmentLimits(), checked = validateAiPlanSegments(segments2, limits, lang);
    if (rationale?.trim() || checked.errors.push(lang === "en" ? "rationale is required" : "rationale\uFF08\u6574\u4F53\u601D\u8DEF\uFF09\u4E0D\u80FD\u4E3A\u7A7A"), checked.errors.length) {
      logTaskProgress("StoryboardPlanTool", "save-plan-rejected", { episodeId, errors: checked.errors.length });
      let head2 = lang === "en" ? "The storyboard plan was NOT saved. Fix every problem below and call save_storyboard_plan again:" : "\u5206\u955C\u65B9\u6848\u672A\u4FDD\u5B58\u3002\u8BF7\u9010\u6761\u4FEE\u6B63\u4EE5\u4E0B\u95EE\u9898\u540E\u91CD\u65B0\u8C03\u7528 save_storyboard_plan\uFF1A";
      throw new Error([head2, ...checked.errors.map((e10, i) => `${i + 1}. ${e10}`)].join(`
`));
    }
    let [ep2] = await db.select({ id: schema_exports.episodes.id }).from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
    if (!ep2) throw new Error(`Episode not found (id=${episodeId})`);
    let plan = saveAiPlan(episodeId, checked.segments, rationale.trim(), getRCValue(rc2, "modelLabel") || null);
    return setRCValue(rc2, "advisorPlan", plan), notifyToolSaved(rc2, { kind: "storyboard_plan", episodeId, count: plan.segment_count }), logTaskSuccess("StoryboardPlanTool", "save-plan", { episodeId, segments: plan.segment_count, total: plan.total_duration }), { ok: !0, plan_id: plan.id, segment_count: plan.segment_count, total_duration: plan.total_duration };
  }
}), storyboardPlanTools = { saveStoryboardPlan };

export { saveStoryboardPlan, storyboardPlanTools };
