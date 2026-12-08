// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { agentErrorResponse, prepareStoryboardAdvisor, runStoryboardAdvisor } from "../agents/runners";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { body } from "./assistant";
import { isEpisodeLocked } from "../services/episode-lock";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { computeRulePlan, deleteAiPlans, getAiPlan, getStoryboardStats } from "../services/storyboard-plan";
import { assertEpisodeNotInActiveJob } from "../services/text-jobs";
import { badRequest, conflict, notFound, success } from "../utils/response";
import { logTaskError } from "../utils/task-logger";
import { status } from "../workbench/computer-use/system";
import { Hono } from "hono";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";

var app19 = new Hono();
function intParam(c10, name40) {
  let n = Number(c10.req.param(name40));
  return Number.isInteger(n) && n > 0 ? n : null;
}
function liveEpisode(id) {
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id)).get();
  return ep2 && !ep2.deletedAt ? ep2 : null;
}
app19.get("/:id/storyboard-plans", (c10) => {
  let id = intParam(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let ep2 = liveEpisode(id);
  if (!ep2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let script = ep2.scriptContent || ep2.content || "", stats = getStoryboardStats(ep2.id), appliedKind = ep2.storyboardPlanKind === "ai" || ep2.storyboardPlanKind === "rule" ? ep2.storyboardPlanKind : null, ruleActual = stats.segment_count > 0 && appliedKind !== "ai" ? stats : null;
  return success(c10, {
    episode_id: ep2.id,
    locked: isEpisodeLocked(ep2),
    has_script: !!ep2.scriptContent?.trim(),
    rule: { estimate: computeRulePlan(script), actual: ruleActual },
    ai: getAiPlan(ep2.id),
    applied_kind: appliedKind,
    current: stats
  });
});
app19.post("/:id/storyboard-plans/ai/run", async (c10) => {
  let id = intParam(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let body6 = await c10.req.json().catch(() => ({})), advInput = {
    episodeId: id,
    message: typeof body6.message == "string" ? body6.message : void 0,
    instruction: typeof body6.instruction == "string" ? body6.instruction : void 0,
    minSegmentSec: body6.min_segment_sec,
    maxSegmentSec: body6.max_segment_sec,
    videoModel: typeof body6.video_model == "string" ? body6.video_model : null,
    model: body6.model || void 0,
    configId: Number.isInteger(Number(body6.config_id)) && Number(body6.config_id) > 0 ? Number(body6.config_id) : void 0
  };
  try {
    if (assertEpisodeNotInActiveJob(id), wantsEventStream(c10)) {
      let prepared = await prepareStoryboardAdvisor(advInput);
      return serveDirectRunSse(
        c10,
        ({ signal, channelKey }) => prepared.execute({ abortSignal: signal, live: { channelKey, episodeId: id, proseMode: "none" } }),
        (err) => agentErrorResponse(err).body
      );
    }
    let result2 = await runStoryboardAdvisor(advInput);
    return success(c10, result2);
  } catch (err) {
    let { status: status2, body: errBody } = agentErrorResponse(err);
    return logTaskError("StoryboardPlan", "ai-run", { episodeId: id, status: status2, error: err?.message }), c10.json(errBody, status2);
  }
});
app19.delete("/:id/storyboard-plans/ai", (c10) => {
  let id = intParam(c10, "id");
  if (!id) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let ep2 = liveEpisode(id);
  if (!ep2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  if (isEpisodeLocked(ep2)) return conflict(c10, `\u7B2C ${ep2.episodeNumber} \u96C6\u5DF2\u6807\u8BB0\u6210\u7247\u5B8C\u6210\u5E76\u9501\u5B9A\uFF0C\u4E0D\u80FD\u4FEE\u6539\u5206\u955C\u65B9\u6848`, "episode_locked");
  let deleted = deleteAiPlans(ep2.id);
  return success(c10, { deleted });
});
app19.get("/by-drama/:dramaId/overview", (c10) => {
  let dramaId = intParam(c10, "dramaId");
  if (!dramaId) return badRequest(c10, "\u65E0\u6548\u7684\u9879\u76EE ID");
  let drama = db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get();
  if (!drama || drama.deletedAt) return notFound(c10, "\u9879\u76EE\u4E0D\u5B58\u5728");
  let episodes2 = db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber), asc(schema_exports.episodes.id)).all(), ids2 = episodes2.map((e10) => e10.id), boards = ids2.length ? db.select({ episodeId: schema_exports.storyboards.episodeId, duration: schema_exports.storyboards.duration }).from(schema_exports.storyboards).where(and(inArray(schema_exports.storyboards.episodeId, ids2), isNull(schema_exports.storyboards.deletedAt))).all() : [], plans = ids2.length ? db.select({ episodeId: schema_exports.storyboardPlans.episodeId, status: schema_exports.storyboardPlans.status }).from(schema_exports.storyboardPlans).where(inArray(schema_exports.storyboardPlans.episodeId, ids2)).all() : [];
  return success(c10, {
    drama_id: dramaId,
    episodes: episodes2.map((ep2) => {
      let mine = boards.filter((b) => b.episodeId === ep2.id), plan = plans.find((p) => p.episodeId === ep2.id);
      return {
        episode_id: ep2.id,
        number: ep2.episodeNumber,
        title: ep2.title,
        phase_key: ep2.phaseKey,
        locked: isEpisodeLocked(ep2),
        segment_count: mine.length,
        total_duration: mine.reduce((a, b) => a + (b.duration || 0), 0),
        applied_kind: ep2.storyboardPlanKind === "ai" || ep2.storyboardPlanKind === "rule" ? ep2.storyboardPlanKind : null,
        has_ai_plan: !!plan,
        ai_plan_status: plan?.status || null
      };
    })
  });
});
var storyboardPlans_default = app19;

export { app19, intParam, liveEpisode, storyboardPlans_default };
