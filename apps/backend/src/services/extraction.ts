// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { runEpisodeAgent } from "../agents/runners";
import { liveStreamRegistry } from "./live-stream";
import { logTaskError, logTaskProgress, logTaskStart, logTaskSuccess } from "../utils/task-logger";

var episodeExtractChannelKey = (episodeId) => `ep-extract:${episodeId}`, EXTRACT_TARGETS = ["characters", "scenes", "props"], tasks = /* @__PURE__ */ new Map(), keyOf = (episodeId, target) => `${episodeId}:${target}`, EXTRACT_MESSAGES = {
  characters: "\u8BF7\u4ECE\u672C\u96C6\u5267\u672C\u4E2D\u63D0\u53D6\u6240\u6709\u89D2\u8272\u4FE1\u606F\uFF08\u5916\u8C8C\u9700\u878D\u5408\u6027\u683C\u3001\u542B\u5986\u9020\uFF09\uFF0C\u5148\u7528 read_existing_characters \u8BFB\u53D6\u9879\u76EE\u5DF2\u6709\u89D2\u8272\uFF0C\u540C\u540D\u6216\u8FD1\u540D\uFF08\u5E26\u62EC\u53F7\u5B9A\u4F4D/\u522B\u540D\uFF0C\u5982\u300C\u6797\u5C0F\u96E8\uFF08\u4E3B\u89D2\uFF09\u300D\u4E0E\u300C\u6797\u5C0F\u96E8\u300D\uFF09\u76F4\u63A5\u590D\u7528\u5DF2\u6709\u3001\u4E0D\u8981\u91CD\u590D\u521B\u5EFA\uFF0C\u518D\u7528 save_dedup_characters \u4FDD\u5B58\u3002\u672C\u6B21\u53EA\u63D0\u53D6\u89D2\u8272\uFF0C\u4E0D\u8981\u63D0\u53D6\u573A\u666F\u548C\u9053\u5177\u3002",
  scenes: "\u8BF7\u4ECE\u672C\u96C6\u5267\u672C\u4E2D\u63D0\u53D6\u6240\u6709\u573A\u666F\u4FE1\u606F\uFF08\u5730\u70B9\u3001\u65F6\u95F4\u3001\u5149\u5F71\u7B49\uFF09\uFF0C\u5148\u7528 read_existing_scenes \u8BFB\u53D6\u5DF2\u6709\u573A\u666F\u53BB\u91CD\uFF0C\u518D\u7528 save_dedup_scenes \u4FDD\u5B58\u3002\u672C\u6B21\u53EA\u63D0\u53D6\u573A\u666F\uFF0C\u4E0D\u8981\u63D0\u53D6\u89D2\u8272\u548C\u9053\u5177\u3002",
  props: "\u8BF7\u4ECE\u672C\u96C6\u5267\u672C\u4E2D\u63D0\u53D6\u9053\u5177\uFF1A\u51E1\u5728\u672C\u96C6\u753B\u9762\u4E2D\u88AB\u770B\u5230\u3001\u4F7F\u7528\u3001\u4EA4\u63A5\u3001\u7279\u5199\uFF0C\u6216\u63A8\u52A8\u5267\u60C5\u7684\u7269\u54C1\u90FD\u8981\u63D0\u53D6\uFF0C\u4E0D\u8BBE\u6570\u91CF\u4E0A\u9650\uFF1B\u573A\u666F\u56FA\u5B9A\u9648\u8BBE\uFF08\u684C\u6905\u3001\u706F\u5177\u3001\u95E8\u7A97\u3001\u88C5\u9970\uFF09\u5F52\u5165\u573A\u666F\u63CF\u8FF0\uFF0C\u4E0D\u4F5C\u9053\u5177\u3002\u6BCF\u4E2A\u9053\u5177\u7ED9\u51FA\u672C\u96C6\u91CD\u8981\u5EA6 importance\uFF081\u20135\uFF1A5 \u6838\u5FC3\u30014 \u5173\u952E\u30013 \u91CD\u8981\u30012 \u4E00\u822C\u30011 \u80CC\u666F\uFF09\u4E0E\u4E00\u53E5 importance_reason\u3002description \u53EA\u8BB0\u5F55\u7269\u54C1\u5916\u8C8C\u3002\u5148\u7528 read_existing_props \u8BFB\u53D6\u5DF2\u6709\u9053\u5177\u53BB\u91CD\uFF0C\u518D\u7528 save_dedup_props \u4FDD\u5B58\u3002\u672C\u6B21\u53EA\u63D0\u53D6\u9053\u5177\uFF0C\u4E0D\u8981\u63D0\u53D6\u89D2\u8272\u548C\u573A\u666F\u3002"
};
function startExtraction(episodeId, dramaId, target, opts = {}) {
  let key = keyOf(episodeId, target);
  if (tasks.get(key)?.status === "running") return !1;
  let task = { status: "running", started_at: (/* @__PURE__ */ new Date()).toISOString() };
  tasks.set(key, task);
  let chKey = episodeExtractChannelKey(episodeId), snap = liveStreamRegistry.getSnapshot(chKey);
  (!snap || snap.status !== "running") && liveStreamRegistry.openChannel(chKey, { concurrency: 3, meta: { episodeId, dramaId } }), liveStreamRegistry.ensureSlot(chKey, target, { episodeId, step: "starting" });
  let maybeFinishChannel = () => {
    if (EXTRACT_TARGETS.some((t2) => tasks.get(keyOf(episodeId, t2))?.status === "running")) return;
    let statusMap = getExtractionStatus(episodeId), activeEntries = Object.values(statusMap).filter(Boolean), anyDone = activeEntries.some((e10) => e10.status === "done"), firstErr = activeEntries.find((e10) => e10.status === "error")?.error;
    !anyDone && firstErr ? liveStreamRegistry.finishChannel(chKey, "failed", { error: { code: "extract_failed", message: firstErr } }) : liveStreamRegistry.finishChannel(chKey, "completed", { result: statusMap });
  };
  return logTaskStart("Extract", target, { episodeId, dramaId, model: opts.model || void 0, configId: opts.configId || void 0 }), runEpisodeAgent({
    agentType: "extractor",
    episodeId,
    dramaId,
    message: EXTRACT_MESSAGES[target],
    model: opts.model || void 0,
    configId: opts.configId || void 0,
    live: {
      channelKey: chKey,
      slotKey: target,
      episodeId,
      proseMode: "none"
    },
    // 逐步打印 Agent 进展：调用了哪些工具、输出了什么
    onStepFinish: (step) => {
      let tools = (step?.toolCalls || []).map((t2) => t2?.toolName || t2?.payload?.toolName).filter(Boolean);
      logTaskProgress("Extract", `${target}-step`, {
        episodeId,
        tools: tools.length ? tools.join(",") : void 0,
        text: (step?.text || "").slice(0, 200) || void 0
      });
    }
  }).then((result2) => {
    task.status = "done", task.finished_at = (/* @__PURE__ */ new Date()).toISOString(), liveStreamRegistry.completeSlot(chKey, target, "done"), maybeFinishChannel(), logTaskSuccess("Extract", target, {
      episodeId,
      toolCalls: result2.toolCalls.map((t2) => t2.toolName).filter(Boolean).join(",") || void 0,
      reply: (result2.text || "").slice(0, 300) || void 0
    });
  }).catch((err) => {
    task.status = "error", task.finished_at = (/* @__PURE__ */ new Date()).toISOString(), task.error = err?.message || "\u63D0\u53D6\u5931\u8D25", liveStreamRegistry.completeSlot(chKey, target, "failed", { error: task.error }), maybeFinishChannel(), logTaskError("Extract", target, { episodeId, error: err?.message });
  }), !0;
}
function getExtractionStatus(episodeId) {
  let result2 = {};
  for (let target of EXTRACT_TARGETS) result2[target] = tasks.get(keyOf(episodeId, target)) || null;
  return result2;
}

export { EXTRACT_MESSAGES, EXTRACT_TARGETS, episodeExtractChannelKey, getExtractionStatus, keyOf, startExtraction, tasks };
