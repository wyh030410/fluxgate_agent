// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { STORYBOARD_MODES } from "../agents/context";
import { DRAMA_LEVEL_AGENTS, validAgentTypes } from "../agents/index";
import { AgentRunError, agentErrorResponse, prepareEpisodeAgent, prepareEpisodePlanner, prepareGlobalRevision, prepareStoryboardAdvisor, runEpisodeAgent, runEpisodePlanner, runGlobalRevision, runStoryboardAdvisor } from "../agents/runners";
import { body } from "./assistant";
import { beginPlanningRun } from "../services/episode-plan";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { assertEpisodeNotInActiveJob, assertPlanningAllowed, runExclusivePlanning } from "../services/text-jobs";
import { badRequest, success } from "../utils/response";
import { logTaskError, logTaskPayload, logTaskStart } from "../utils/task-logger";
import { status } from "../workbench/computer-use/system";
import { Hono } from "hono";

var app11 = new Hono(), toInt = (v10) => {
  let n = Number(v10);
  return Number.isInteger(n) && n > 0 ? n : void 0;
}, optText = (v10) => typeof v10 == "string" && v10.trim() ? v10 : void 0;
app11.post("/:type/chat", async (c10) => {
  let agentType = c10.req.param("type");
  if (!validAgentTypes.includes(agentType))
    return badRequest(c10, `\u65E0\u6548\u7684 Agent \u7C7B\u578B\uFF1A${agentType}`);
  let body6 = await c10.req.json().catch(() => ({})), message = optText(body6.message), instruction = optText(body6.instruction), dramaId = toInt(body6.drama_id), episodeId = toInt(body6.episode_id), common = { model: optText(body6.model), configId: toInt(body6.config_id) };
  logTaskStart("Agent", agentType, { dramaId, episodeId, mode: body6.mode, message }), logTaskPayload("Agent", `${agentType} input`, body6);
  let streamMode = wantsEventStream(c10);
  try {
    if (DRAMA_LEVEL_AGENTS.has(agentType)) {
      if (!dramaId) return badRequest(c10, "\u9700\u8981 drama_id");
      if (agentType === "global_reviser") {
        let revInput = { dramaId, instruction: instruction ?? message, ...common };
        if (streamMode) {
          let prepared = await prepareGlobalRevision(revInput);
          return serveDirectRunSse(
            c10,
            ({ signal, channelKey }) => prepared.execute({ abortSignal: signal, live: { channelKey, proseMode: "none" } }),
            (err) => agentErrorResponse(err).body
          );
        }
        return success(c10, await runGlobalRevision(revInput));
      }
      let planInput = {
        dramaId,
        message,
        planMode: body6.plan_mode,
        planParams: body6.plan_params,
        useTargetShares: body6.use_target_shares === !0,
        ...common
      };
      if (streamMode) {
        assertPlanningAllowed(dramaId);
        let prepared = await prepareEpisodePlanner(planInput), endPlan = beginPlanningRun(dramaId), released = !1, release = () => {
          released || (released = !0, endPlan());
        };
        try {
          return serveDirectRunSse(
            c10,
            async ({ signal, channelKey }) => {
              try {
                return await prepared.execute({ abortSignal: signal, live: { channelKey, proseMode: "none" } });
              } finally {
                release();
              }
            },
            (err) => agentErrorResponse(err).body
          );
        } catch (err) {
          throw release(), err;
        }
      }
      let result3 = await runExclusivePlanning(dramaId, () => runEpisodePlanner(planInput));
      return success(c10, result3);
    }
    if (!episodeId || !dramaId)
      return logTaskError("Agent", agentType, { reason: "missing drama_id or episode_id" }), badRequest(c10, "\u9700\u8981 drama_id \u4E0E episode_id");
    let mode;
    if (agentType === "storyboard_breaker" && (mode = body6.mode ?? "rule", !STORYBOARD_MODES.includes(mode)))
      return badRequest(c10, "mode \u53EA\u80FD\u662F rule\u3001ai_plan \u6216 import");
    if (assertEpisodeNotInActiveJob(episodeId), agentType === "storyboard_advisor") {
      let advInput = {
        episodeId,
        dramaId,
        instruction: instruction ?? message,
        minSegmentSec: body6.min_segment_sec,
        maxSegmentSec: body6.max_segment_sec,
        videoModel: body6.video_model || null,
        ...common
      };
      if (streamMode) {
        let prepared = await prepareStoryboardAdvisor(advInput);
        return serveDirectRunSse(
          c10,
          ({ signal, channelKey }) => prepared.execute({ abortSignal: signal, live: { channelKey, episodeId, proseMode: "none" } }),
          (err) => agentErrorResponse(err).body
        );
      }
      let result3 = await runStoryboardAdvisor(advInput);
      return success(c10, result3);
    }
    let epInput = {
      agentType,
      episodeId,
      dramaId,
      message,
      instruction,
      mode,
      userScript: typeof body6.user_script == "string" ? body6.user_script : void 0,
      force: body6.force === !0,
      ...common
    };
    if (streamMode) {
      let prepared = await prepareEpisodeAgent(epInput), proseMode = agentType === "script_rewriter" || agentType === "prompt_generator" ? "auto" : "none";
      return serveDirectRunSse(
        c10,
        ({ signal, channelKey }) => prepared.execute({ abortSignal: signal, live: { channelKey, episodeId, proseMode } }),
        (err) => agentErrorResponse(err).body
      );
    }
    let result2 = await runEpisodeAgent(epInput);
    return success(c10, result2);
  } catch (err) {
    let { status: status2, body: errBody } = agentErrorResponse(err);
    return logTaskError("Agent", agentType, { status: status2, error: err?.message }), status2 === 400 && !(err instanceof AgentRunError) && console.error(err?.stack || err), c10.json(errBody, status2);
  }
});
app11.get("/:type/debug", async (c10) => {
  let agentType = c10.req.param("type");
  return validAgentTypes.includes(agentType) ? success(c10, { agent_type: agentType, valid: !0, drama_level: DRAMA_LEVEL_AGENTS.has(agentType) }) : badRequest(c10, "\u65E0\u6548\u7684 Agent \u7C7B\u578B");
});
var agent_default = app11;

export { agent_default, app11, optText, toInt };
