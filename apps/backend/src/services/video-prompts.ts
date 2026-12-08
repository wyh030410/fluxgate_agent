// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { buildAgentRequestContext } from "../agents/context";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { mastra } from "../mastra/index";
import { liveStreamRegistry, runAgentStream } from "./live-stream";
import { getPipelineOptions } from "./pipeline-options";
import { logTaskError, logTaskProgress, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { eq } from "drizzle-orm";

var episodeVideoPromptsChannelKey = (episodeId) => `ep-vp:${episodeId}`;
function buildVideoPromptBatchMessage(sb2, videoLabel, style = "simple") {
  let format = style === "refined" ? "\u683C\u5F0F\u6309\u7CFB\u7EDF\u6307\u4EE4\u4E2D\u7684\u300C\u89C6\u9891\u63D0\u793A\u8BCD\uFF1A\u7CBE\u7EC6\u6A21\u5F0F\u300D\uFF1A\u7B2C\u4E00\u884C\u5199\u51FA\u573A\u4FE1\u606F\uFF0C\u4E4B\u540E\u6BCF\u4E2A\u5B50\u955C\u5934\u4E00\u884C\u3010\u955C\u5934N\uFF5C\u8D77-\u6B62\u79D2\uFF5C\u666F\u522B\uFF5C\u89D2\u5EA6\uFF5C\u8FD0\u955C\u3011\uFF0C\u5B50\u955C\u5934\u4E0E description \u7684\u3010\u955C\u5934N\u3011\u4E00\u4E00\u5BF9\u5E94\u3001\u65F6\u95F4\u8FDE\u7EED\u4E14\u603B\u957F\u7B49\u4E8E\u5206\u955C\u65F6\u957F\uFF0C\u6700\u540E\u5199\u3010\u58F0\u97F3\u3011\u4E0E\u3010\u7EA6\u675F\u3011\uFF1B\u7528 @\u89D2\u8272\u540D/@\u573A\u666F\u540D/@\u9053\u5177\u540D \u5F15\u7528\u53C2\u8003\u7D20\u6750\uFF0C\u4E0D\u8DE8\u573A\u666F" : "\u7B2C\u4E00\u884C\u662F\u4FE1\u606F\u5934\uFF1A\u5217\u51FA\u8BE5\u5206\u955C\u51FA\u573A\u7684\u4EBA\u7269\u4E0E\u573A\u666F\uFF0C\u7528 @\u89D2\u8272\u540D/@\u573A\u666F\u540D \u5F15\u7528\uFF1B\u4E4B\u540E\u6309 3 \u79D2\u5206\u6BB5\u6362\u884C\u3001\u7528 @\u89D2\u8272\u540D/@\u573A\u666F\u540D/@\u9053\u5177\u540D \u5F15\u7528\u53C2\u8003\u7D20\u6750\uFF1B\u6BB5\u843D\u5185\u5141\u8BB8\u591A\u955C\u5934\u5207\u955C\uFF0C\u6BB5\u4E0E\u6BB5\u53EF\u4EE5\u662F\u4E0D\u540C\u666F\u522B/\u89D2\u5EA6/\u5BF9\u8C61\uFF0C\u4F46\u4E0D\u8DE8\u573A\u666F\uFF0C\u5207\u955C\u70B9\u5BF9\u9F50\u5206\u955C description \u7684\u3010\u955C\u5934N\u3011\u7ED3\u6784";
  return `\u8BF7\u4E3A\u5206\u955C #${sb2.storyboardNumber}(ID:${sb2.id})\u751F\u6210\u89C6\u9891\u63D0\u793A\u8BCD(video_prompt)\u3002\u89C6\u9891\u6A21\u578B:${videoLabel},\u8BF7\u6839\u636E\u8BE5\u6A21\u578B\u7684\u7279\u6027\u548C\u65F6\u957F\u9650\u5236\u751F\u6210\u3002
\u8BF7\u5148\u8C03\u7528 read_storyboard_context \u83B7\u53D6\u8BE5\u5206\u955C\u7684\u753B\u9762\u63CF\u8FF0(\u542B\u3010\u955C\u5934N\u3011\u5B50\u955C\u5934\u4E0E\u53F0\u8BCD/\u65C1\u767D)\u3001\u6C1B\u56F4\u53CA\u65F6\u957F\uFF0C\u636E\u6B64\u751F\u6210 video_prompt(${format}),\u7136\u540E\u8C03\u7528 update_storyboard \u4FDD\u5B58\u5230\u5206\u955C ID:${sb2.id}\u3002update_storyboard \u53C2\u6570\u53EA\u4F20 storyboard_id \u548C video_prompt \u4E24\u4E2A\u952E,\u4E0D\u8981\u56DE\u4F20\u8BE5\u5206\u955C\u7684\u5176\u4ED6\u4EFB\u4F55\u5B57\u6BB5,\u4E0D\u8981\u91CD\u65B0\u62C6\u5206\u6574\u96C6\u3002`;
}
var tasks2 = /* @__PURE__ */ new Map();
async function startVideoPromptBatch(episodeId, dramaId, opts = {}, storyboardIds) {
  if (tasks2.get(episodeId)?.status === "running") return { started: !1, total: -1 };
  let sbs = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)).orderBy(schema_exports.storyboards.storyboardNumber), pending = storyboardIds?.length ? sbs.filter((sb2) => storyboardIds.includes(sb2.id)) : sbs.filter((sb2) => !(sb2.videoPrompt || "").trim());
  if (!pending.length) return { started: !1, total: 0 };
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)), videoLabel = "\u9ED8\u8BA4";
  if (ep2?.videoConfigId) {
    let [cfg] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, ep2.videoConfigId));
    cfg && (videoLabel = `${cfg.name} (${cfg.provider})`);
  }
  let style = getPipelineOptions(dramaId).videoPromptStyle, task = {
    status: "running",
    total: pending.length,
    completed: 0,
    failed: 0,
    started_at: (/* @__PURE__ */ new Date()).toISOString()
  };
  tasks2.set(episodeId, task);
  let chKey = episodeVideoPromptsChannelKey(episodeId);
  return liveStreamRegistry.openChannel(chKey, {
    concurrency: 1,
    meta: { episodeId, dramaId, total: pending.length }
  }), logTaskStart("VideoPrompt", "batch", { episodeId, dramaId, total: pending.length, model: opts.model || void 0 }), (async () => {
    let agent = mastra.getAgent("prompt_generator");
    if (!agent) throw new Error("\u89C6\u9891\u63D0\u793A\u8BCD Agent \u4E0D\u53EF\u7528");
    for (let sb2 of pending) {
      task.current_storyboard_id = sb2.id;
      let slotKey = `sb:${sb2.id}`, requestContext = buildAgentRequestContext({
        episodeId,
        dramaId,
        modelOverride: opts.model || void 0,
        textConfigId: opts.configId || void 0
      });
      logTaskProgress("VideoPrompt", "batch-shot", { episodeId, storyboardId: sb2.id, index: task.completed + task.failed + 1, total: task.total });
      try {
        await runAgentStream({
          agent,
          agentName: "prompt_generator",
          messages: [{
            role: "user",
            content: buildVideoPromptBatchMessage(sb2, videoLabel, style)
          }],
          maxSteps: 8,
          requestContext,
          live: {
            channelKey: chKey,
            slotKey,
            episodeId,
            targetId: sb2.id,
            proseMode: "auto"
          }
        });
        let [fresh] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, sb2.id));
        (fresh?.videoPrompt || "").trim() ? (task.completed++, liveStreamRegistry.completeSlot(chKey, slotKey, "done")) : (task.failed++, liveStreamRegistry.completeSlot(chKey, slotKey, "failed", { error: "agent finished but video_prompt is empty" }), logTaskError("VideoPrompt", "batch-shot", { storyboardId: sb2.id, error: "agent finished but video_prompt is empty" }));
      } catch (err) {
        task.failed++, liveStreamRegistry.completeSlot(chKey, slotKey, "failed", { error: err?.message || "failed" }), logTaskError("VideoPrompt", "batch-shot", { storyboardId: sb2.id, error: err?.message });
      }
    }
  })().then(() => {
    task.status = "done", task.finished_at = (/* @__PURE__ */ new Date()).toISOString(), task.current_storyboard_id = void 0, liveStreamRegistry.finishChannel(
      chKey,
      task.failed > 0 && task.completed === 0 ? "failed" : "completed",
      task.failed > 0 && task.completed === 0 ? { error: { code: "video_prompt_batch_failed", message: "\u89C6\u9891\u63D0\u793A\u8BCD\u6279\u91CF\u751F\u6210\u5931\u8D25" } } : { result: { total: task.total, completed: task.completed, failed: task.failed } }
    ), logTaskSuccess("VideoPrompt", "batch", { episodeId, total: task.total, completed: task.completed, failed: task.failed });
  }).catch((err) => {
    task.status = "error", task.finished_at = (/* @__PURE__ */ new Date()).toISOString(), task.error = err?.message || "\u6279\u91CF\u751F\u6210\u5931\u8D25", liveStreamRegistry.finishChannel(chKey, "failed", { error: { code: "video_prompt_batch_failed", message: task.error || "\u6279\u91CF\u751F\u6210\u5931\u8D25" } }), logTaskError("VideoPrompt", "batch", { episodeId, error: err?.message });
  }), { started: !0, total: pending.length };
}
function getVideoPromptBatchStatus(episodeId) {
  return tasks2.get(episodeId) || null;
}

export { buildVideoPromptBatchMessage, episodeVideoPromptsChannelKey, getVideoPromptBatchStatus, startVideoPromptBatch, tasks2 };
