// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SCRIPT_BASIS_HASH_KEY, SCRIPT_CONTENT_CHANGED_KEY, STORYBOARD_MODES, buildAgentRequestContext, getRCValue, normalizeAgentLanguage, setRCValue } from "./context";
import { REVIEW_ATTEMPTS_KEY, REVIEW_RESULT_KEY, REVIEW_SCRIPT_KEY } from "./tools/review-tools";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { extractStudioServiceError } from "../integration/gateway-errors";
import { mastra } from "../mastra/index";
import { getConfigById, getTextConfig } from "../services/ai";
import { getContentLanguage } from "../services/app-settings";
import { EpisodeLockedError, isEpisodeLocked } from "../services/episode-lock";
import { PHASE_KEYS, PHASE_LABELS, PlanningError, buildPlanningRunContext, buildPlanningSharedContext, getDrama, listPhases, loadPlanningState, normalizePlanSettings, readDramaPlanSettings, resolvePlanOptions } from "../services/episode-plan";
import { revisionView, saveRevision } from "../services/global-revision";
import { runAgentStream } from "../services/live-stream";
import { checkStoryboardsMatchPlan, getAiPlan, normalizeSegmentLimits, renderAiPlanForBreaker } from "../services/storyboard-plan";
import { TextPipelineError, buildEpisodeContext, buildRevisionContext, buildSharedContext, episodeContentHash } from "../services/text-context";
import { findCatalogModel, listVideoModelCandidates } from "../services/video-model-catalog";
import { logAgentRunUsage } from "./run-usage";
import { logTaskError, logTaskPayload, logTaskProgress, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { shared } from "../workbench/managed-settings";
import { and, asc, eq, isNull } from "drizzle-orm";

/* ---- */



/* ---- */

var AgentRunError = class extends Error {
  constructor(message, status2 = 400, reason, details = [], extra = {}) {
    super(message);
    this.status = status2;
    this.reason = reason;
    this.details = details;
    this.extra = extra;
  }
  status;
  reason;
  details;
  extra;
};
function currentAgentLanguage() {
  try {
    return normalizeAgentLanguage(getContentLanguage());
  } catch {
    return "zh";
  }
}
var tr7 = (lang, zh2, en) => lang === "en" ? en : zh2;
function normalizeToolName(entry2) {
  return entry2?.payload?.toolName || entry2?.toolName || entry2?.tool?.toolName || entry2?.tool?.id || entry2?.name || entry2?.type || null;
}
function normalizeToolResult(entry2) {
  let result2 = entry2?.payload?.result ?? entry2?.result ?? entry2?.payload?.output ?? entry2?.output ?? entry2?.data ?? null;
  return typeof result2 == "string" ? result2 : JSON.stringify(result2);
}
function summarizeAgentResult(result2) {
  let toolCalls = (result2?.toolCalls || []).map((tc2) => ({
    toolName: normalizeToolName(tc2),
    args: tc2?.payload?.args ?? tc2?.args ?? tc2?.input ?? null
  })), toolResults = (result2?.toolResults || []).map((tr11) => ({
    toolName: normalizeToolName(tr11),
    result: normalizeToolResult(tr11)
  }));
  return { text: result2?.text || "", toolCalls, toolResults };
}
async function resolveModelLabel(model, configId) {
  if (model) return model;
  try {
    return ((configId ? await getConfigById(configId) : null) || await getTextConfig()).model || null;
  } catch {
    return null;
  }
}
async function resolveTextProvider(configId) {
  try {
    return (((configId ? await getConfigById(configId) : null) || await getTextConfig()).provider || "").toLowerCase();
  } catch {
    return "";
  }
}
function buildUserContent(parts, provider2) {
  let clean3 = parts.filter((p) => p && p.trim());
  return provider2 === "anthropic" && clean3.length > 1 ? clean3.map((text9) => ({ type: "text", text: text9 })) : clean3.join(`

`);
}
var PLANNER_RUN_HEADING = { zh: "## \u672C\u6B21\u89C4\u5212\u8981\u6C42", en: "## This planning run" };
function buildPlannerMessageParts(state2, options4, extra, lang) {
  let L10 = PHASE_LABELS[lang], shared3 = buildPlanningSharedContext(state2, lang), run3 = buildPlanningRunContext(state2, options4, lang), json3 = (v10) => JSON.stringify(v10), sharedBlock = [
    tr7(lang, "# \u5206\u96C6\u89C4\u5212\u8D44\u6599", "# Episode planning materials"),
    tr7(lang, "## \u9879\u76EE", "## Project"),
    json3({ ...shared3.drama, ...shared3.totals }),
    tr7(lang, "## \u5267\u60C5\u9636\u6BB5\uFF08phase_key\uFF09", "## Story phases (phase_key)"),
    json3(shared3.phase_keys),
    tr7(
      lang,
      "## \u539F\u6587\u6BB5\u843D\uFF08paragraphs\uFF1A\u6BCF\u884C\u300C[\u5E8F\u53F7] \u5185\u5BB9\u300D\uFF0C\u5E8F\u53F7\u4ECE 0 \u5F00\u59CB\uFF1B\u5DF2\u9501\u5B9A\u96C6\u5360\u7528\u7684\u6BB5\u843D\u4E0D\u518D\u5217\u51FA\uFF09",
      '## Source paragraphs (paragraphs: one per line as "[index] text", 0-based; paragraphs of locked episodes are omitted)'
    ),
    shared3.paragraphs,
    tr7(lang, "## \u9501\u5B9A\u96C6\uFF08locked_episodes\uFF0C\u89C6\u9891\u5DF2\u5B8C\u6210\uFF0C\u4E0D\u80FD\u6539\u52A8\uFF09", "## Locked episodes (locked_episodes; finished videos, must not change)"),
    json3(shared3.locked_episodes),
    ...shared3.continuity ? [tr7(lang, "## \u8854\u63A5\u8981\u6C42\uFF08continuity\uFF09", "## Continuity (continuity)"), shared3.continuity] : [],
    tr7(lang, "## \u53EF\u9009\u98CE\u683C\uFF08available_styles\uFF09", "## Available styles (available_styles)"),
    json3(shared3.available_styles),
    tr7(lang, "## \u89C6\u9891\u6A21\u578B\u5019\u9009\uFF08video_model_candidates\uFF09", "## Video model candidates (video_model_candidates)"),
    json3(listVideoModelCandidates(lang))
  ], runBlock = [
    PLANNER_RUN_HEADING[lang],
    tr7(lang, `\u5206\u96C6\u65B9\u5F0F\uFF08mode_rule\uFF09\uFF1A${run3.mode_rule}`, `Plan mode (mode_rule): ${run3.mode_rule}`),
    tr7(lang, "\u89C4\u5212\u533A\u57DF\uFF08regions\uFF09\uFF1A", "Planning regions (regions):"),
    json3(run3.regions)
  ];
  if (options4.targetCounts) {
    let counts = PHASE_KEYS.map((k2) => `${L10[k2]} ${options4.targetCounts[k2]}`).join(tr7(lang, "\u3001", ", "));
    runBlock.push(tr7(
      lang,
      `\u6309\u7528\u6237\u8C03\u6574\u540E\u7684\u76EE\u6807\u5360\u6BD4\u91CD\u65B0\u5206\u914D\u9636\u6BB5\u96C6\u6570\uFF1A${counts}\uFF08\u5355\u4F4D\uFF1A\u96C6\uFF0C\u9501\u5B9A\u96C6\u8BA1\u5165\u6240\u5728\u9636\u6BB5\uFF0C\u603B\u96C6\u6570 ${options4.totalEpisodes}\uFF09\u3002${run3.target_rule}`,
      `Redistribute phases by the user's target shares: ${counts} (episodes; locked episodes count toward their phase; ${options4.totalEpisodes} in total). ${run3.target_rule}`
    )), runBlock.push(`target_phase_counts: ${json3(options4.targetCounts)}`);
  }
  return run3.paragraph_chars && runBlock.push(`paragraph_chars: ${json3(run3.paragraph_chars)}`), extra?.trim() && runBlock.push(tr7(lang, `\u7528\u6237\u8865\u5145\u8981\u6C42\uFF1A${extra.trim()}`, `Additional request from the user: ${extra.trim()}`)), runBlock.push(tr7(
    lang,
    "\u8BF7\u76F4\u63A5\u4F9D\u636E\u4EE5\u4E0A\u8D44\u6599\uFF1A\u8C03\u7528 save_episode_plan \u4FDD\u5B58\u89C4\u5212\uFF08\u53EA\u63D0\u4EA4\u672A\u9501\u5B9A\u96C6\uFF09\uFF0C\u518D\u8C03\u7528 save_story_bible\u3001save_style_recommendations\u3001save_video_model_recommendations\u3002\u8D44\u6599\u5DF2\u9F50\u5168\uFF0C\u65E0\u9700\u8C03\u7528 read_planning_context\u3002",
    "Work directly from the materials above: call save_episode_plan (unlocked episodes only), then save_story_bible, save_style_recommendations and save_video_model_recommendations. Everything needed is above; read_planning_context is not required."
  )), { shared: sharedBlock.join(`
`), run: runBlock.join(`
`) };
}
async function prepareEpisodePlanner(input2) {
  let lang = currentAgentLanguage(), drama = getDrama(input2.dramaId, lang), settings = input2.planMode !== void 0 && input2.planMode !== null ? normalizePlanSettings(input2.planMode, input2.planParams, lang) : readDramaPlanSettings(drama), state2 = loadPlanningState(input2.dramaId, lang);
  if (!state2.paragraphs.length) throw new PlanningError(tr7(lang, "\u8BF7\u5148\u5BFC\u5165\u539F\u6587", "Import the source text first"), 400, "no_source");
  let { options: options4, problems } = resolvePlanOptions(state2, { ...settings, useTargetShares: !!input2.useTargetShares }, lang);
  if (problems.length) throw new PlanningError(problems[0], 409, "plan_infeasible", problems);
  let requestContext = buildAgentRequestContext({
    dramaId: input2.dramaId,
    modelOverride: input2.model || void 0,
    textConfigId: input2.configId || void 0,
    language: lang
  });
  setRCValue(requestContext, "planInput", { mode: settings.mode, params: settings.params, useTargetShares: !!input2.useTargetShares });
  let { shared: shared3, run: run3 } = buildPlannerMessageParts(state2, options4, input2.message, lang), content = buildUserContent([shared3, run3], await resolveTextProvider(input2.configId));
  return {
    execute: async (overrides) => {
      let agent = mastra.getAgent("episode_planner"), started = performance.now();
      logTaskStart("Agent", "episode_planner", { dramaId: input2.dramaId, mode: settings.mode, useTargetShares: !!input2.useTargetShares });
      let activeLive = overrides?.live ?? input2.live, activeSignal = overrides?.abortSignal ?? input2.abortSignal, result2 = activeLive ? await runAgentStream({
        agent,
        agentName: "episode_planner",
        messages: [{ role: "user", content }],
        maxSteps: 14,
        requestContext,
        abortSignal: activeSignal,
        live: activeLive
      }) : logAgentRunUsage(agent.id || agent.name || "agent", await agent.generate([{ role: "user", content }], {
        maxSteps: 14,
        requestContext,
        ...activeSignal ? { abortSignal: activeSignal } : {}
      })), elapsedSeconds = ((performance.now() - started) / 1e3).toFixed(1), summary = summarizeAgentResult(result2), plan = getRCValue(requestContext, "planResult"), attempts = getRCValue(requestContext, "planAttempts") || [];
      if (!plan) {
        let lastErrors = attempts.length ? attempts[attempts.length - 1].errors : [];
        throw logTaskError("Agent", "episode_planner", { elapsedSeconds, reason: "plan not saved", attempts: attempts.length }), new AgentRunError(
          attempts.length ? tr7(lang, `\u6A21\u578B\u63D0\u4EA4\u7684\u89C4\u5212 ${attempts.length} \u6B21\u90FD\u672A\u901A\u8FC7\u6821\u9A8C\uFF0C\u672A\u4FDD\u5B58\u4EFB\u4F55\u6539\u52A8`, `The model submitted ${attempts.length} plan(s) that all failed validation; nothing was saved`) : tr7(lang, "\u6A21\u578B\u6CA1\u6709\u4FDD\u5B58\u5206\u96C6\u89C4\u5212\uFF0C\u672A\u505A\u4EFB\u4F55\u6539\u52A8\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save an episode plan; nothing was changed. Retry or switch the text model"),
          422,
          "plan_not_saved",
          lastErrors
        );
      }
      let storyBible = getRCValue(requestContext, "storyBibleResult") || null, styles = getRCValue(requestContext, "styleResult") || null, videoModels = getRCValue(requestContext, "videoModelResult") || null, missing = [!storyBible && "story_bible", !styles && "style_recommendations", !videoModels && "video_model_recommendations"].filter(Boolean);
      return logTaskSuccess("Agent", "episode_planner", { elapsedSeconds, attempts: attempts.length, total: plan.total_episodes, missing: missing.join(",") }), {
        type: "done",
        ...summary,
        plan,
        attempts: attempts.length,
        story_bible: storyBible,
        style_recommendations: styles,
        video_model_recommendations: videoModels,
        missing,
        phases: listPhases(input2.dramaId, lang)
      };
    }
  };
}
async function runEpisodePlanner(input2) {
  return (await prepareEpisodePlanner(input2)).execute();
}
function loadEpisodeForAgent(episodeId, dramaId, lang) {
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)).get();
  if (!ep2 || ep2.deletedAt) throw new AgentRunError(tr7(lang, "\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"), 404);
  if (dramaId && ep2.dramaId !== dramaId) throw new AgentRunError(tr7(lang, "episode_id \u4E0D\u5C5E\u4E8E\u8BE5 drama_id", "episode_id does not belong to drama_id"), 400);
  if (isEpisodeLocked(ep2)) throw new EpisodeLockedError(ep2.id, ep2.episodeNumber);
  return ep2;
}
function videoConfigModel(videoConfigId) {
  if (!videoConfigId) return null;
  let cfg = db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, videoConfigId)).get();
  if (!cfg || cfg.serviceType !== "video") return null;
  let model = "";
  try {
    model = String(JSON.parse(cfg.model || "[]")[0] || "");
  } catch {
    model = "";
  }
  return { cfg, model };
}
function segmentLimitsFromVideoConfig(videoConfigId) {
  let found = videoConfigModel(videoConfigId), cap = found?.model ? findCatalogModel(found.cfg.provider || "", found.model) : null;
  return cap ? { min: cap.min_segment_sec, max: cap.max_segment_sec, label: cap.name } : null;
}
function videoModelLabel(videoConfigId) {
  let found = videoConfigModel(videoConfigId);
  return found && ((found.model ? findCatalogModel(found.cfg.provider || "", found.model) : null)?.name || found.model || found.cfg.name) || null;
}
var MAX_USER_SCRIPT_CHARS = 2e5;
function userAuthoredTarget(ep2, agentType) {
  return agentType === "script_rewriter" && ep2.scriptSource === "user" ? "script" : agentType === "storyboard_breaker" && (ep2.storyboardSource === "user" || ep2.storyboardSource === "import") ? "storyboard" : null;
}
function videoModelSection(ep2, lang) {
  let label = videoModelLabel(ep2.videoConfigId);
  return label ? tr7(
    lang,
    `## \u89C6\u9891\u6A21\u578B
\u672C\u6B21\u89C6\u9891\u6A21\u578B\uFF1A${label}\uFF0C\u8BF7\u6309\u8BE5\u6A21\u578B\u7684\u7279\u6027\u4E0E\u65F6\u957F\u9650\u5236\u751F\u6210 video_prompt\u3002`,
    `## Video model
Video model for this run: ${label}; write the video_prompt for its strengths and duration limits.`
  ) : "";
}
async function prepareEpisodeAgent(input2) {
  if (input2.agentType === "story_reviewer")
    return prepareStoryReviewer({
      episodeId: input2.episodeId,
      dramaId: input2.dramaId,
      model: input2.model,
      configId: input2.configId,
      live: input2.live,
      abortSignal: input2.abortSignal
    });
  let lang = currentAgentLanguage(), { agentType } = input2, ep2 = loadEpisodeForAgent(input2.episodeId, input2.dramaId, lang), mode = agentType === "storyboard_breaker" ? input2.mode ?? "rule" : void 0;
  if (mode && !STORYBOARD_MODES.includes(mode))
    throw new AgentRunError(tr7(lang, "mode \u53EA\u80FD\u662F rule\u3001ai_plan \u6216 import", "mode must be rule, ai_plan or import"), 400, "invalid_mode");
  if (!input2.force) {
    let target = userAuthoredTarget(ep2, agentType);
    if (target)
      throw new AgentRunError(
        target === "script" ? tr7(lang, "\u672C\u96C6\u5267\u672C\u662F\u624B\u52A8\u4FEE\u6539\u6216\u4E0A\u4F20\u7684\uFF0C\u91CD\u65B0\u751F\u6210\u4F1A\u8986\u76D6\u5B83\uFF1B\u786E\u8BA4\u540E\u5E26 force: true \u91CD\u8BD5", "This episode's script was edited or uploaded by hand; regenerating overwrites it. Retry with force: true to confirm") : tr7(lang, "\u672C\u96C6\u5206\u955C\u662F\u624B\u52A8\u4FEE\u6539\u6216\u5BFC\u5165\u7684\uFF0C\u91CD\u65B0\u751F\u6210\u4F1A\u8986\u76D6\u5B83\uFF1B\u786E\u8BA4\u540E\u5E26 force: true \u91CD\u8BD5", "This episode's storyboards were edited or imported by hand; regenerating overwrites them. Retry with force: true to confirm"),
        409,
        "user_authored",
        [],
        { requires_confirm: !0, episode_id: ep2.id, target, source: target === "script" ? ep2.scriptSource : ep2.storyboardSource }
      );
  }
  let plan = null;
  if (mode === "ai_plan") {
    if (plan = getAiPlan(ep2.id), !plan) throw new AgentRunError(tr7(lang, "\u8BE5\u96C6\u8FD8\u6CA1\u6709 AI \u5EFA\u8BAE\u65B9\u6848\uFF0C\u8BF7\u5148\u751F\u6210", "This episode has no AI storyboard plan yet"), 409, "no_ai_plan");
    if (plan.status === "stale")
      throw new AgentRunError(tr7(lang, "AI \u5EFA\u8BAE\u65B9\u6848\u5DF2\u8FC7\u671F\uFF08\u5267\u672C\u6709\u53D8\u5316\uFF09\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210", "The AI storyboard plan is outdated (the script changed); generate it again"), 409, "ai_plan_stale");
  }
  let userScript = (input2.userScript || "").trim();
  if (mode === "import") {
    if (!userScript) throw new AgentRunError(tr7(lang, "\u8BF7\u63D0\u4F9B\u8981\u6574\u7406\u7684\u5206\u955C\u811A\u672C\uFF08user_script\uFF09", "Provide the storyboard script to structure (user_script)"), 400, "no_user_script");
    if (userScript.length > MAX_USER_SCRIPT_CHARS)
      throw new AgentRunError(tr7(lang, `\u5206\u955C\u811A\u672C\u8FC7\u957F\uFF08\u8D85\u8FC7 ${MAX_USER_SCRIPT_CHARS} \u5B57\u7B26\uFF09`, `The storyboard script is too long (over ${MAX_USER_SCRIPT_CHARS} characters)`), 400, "user_script_too_long");
  }
  let requestContext = buildAgentRequestContext({
    episodeId: ep2.id,
    dramaId: ep2.dramaId,
    modelOverride: input2.model || void 0,
    textConfigId: input2.configId || void 0,
    storyboardMode: mode,
    language: lang
  });
  plan && setRCValue(requestContext, "aiPlan", plan), agentType === "script_rewriter" && setRCValue(requestContext, SCRIPT_BASIS_HASH_KEY, episodeContentHash(ep2.content));
  let content;
  if (agentType === "prompt_generator")
    content = String(input2.message || "");
  else {
    let modeInfo = [];
    plan && modeInfo.push(renderAiPlanForBreaker(plan, lang)), agentType === "storyboard_breaker" && !input2.message?.trim() && modeInfo.push(videoModelSection(ep2, lang));
    let shared3 = buildSharedContext(ep2.dramaId, agentType, lang), episodeBlock = buildEpisodeContext(ep2.dramaId, ep2.id, agentType, {
      lang,
      task: input2.message,
      instruction: input2.instruction,
      mode,
      modeInfo,
      userScript
    });
    content = buildUserContent([shared3, episodeBlock], await resolveTextProvider(input2.configId));
  }
  return {
    execute: async (overrides) => {
      let agent = mastra.getAgent(agentType), started = performance.now();
      logTaskStart("Agent", agentType, { episodeId: ep2.id, mode, instruction: input2.instruction ? "yes" : void 0 });
      let activeLive = overrides?.live ?? input2.live, activeSignal = overrides?.abortSignal ?? input2.abortSignal, result2 = activeLive ? await runAgentStream({
        agent,
        agentName: agentType,
        messages: [{ role: "user", content }],
        maxSteps: 20,
        requestContext,
        onStepFinish: input2.onStepFinish,
        abortSignal: activeSignal,
        live: activeLive
      }) : logAgentRunUsage(agent.id || agent.name || "agent", await agent.generate([{ role: "user", content }], {
        maxSteps: 20,
        requestContext,
        ...input2.onStepFinish ? { onStepFinish: input2.onStepFinish } : {},
        ...activeSignal ? { abortSignal: activeSignal } : {}
      })), elapsedSeconds = ((performance.now() - started) / 1e3).toFixed(1), summary = summarizeAgentResult(result2);
      logTaskProgress("Agent", "tool-summary", {
        agentType,
        toolCalls: summary.toolCalls.map((tc2) => tc2.toolName),
        toolResults: summary.toolResults.map((r) => r.toolName)
      }), logTaskPayload("Agent", `${agentType} tool-results`, summary.toolResults);
      let notSaved = (reason, zh2, en) => {
        throw logTaskError("Agent", agentType, { elapsedSeconds, reason }), new AgentRunError(tr7(lang, zh2, en), 422, reason);
      };
      if (getRCValue(requestContext, SCRIPT_CONTENT_CHANGED_KEY))
        throw logTaskError("Agent", agentType, { elapsedSeconds, reason: "content_changed" }), new AgentRunError(
          tr7(lang, "\u672C\u96C6\u539F\u6587\u5728\u6539\u5199\u671F\u95F4\u88AB\u4FEE\u6539\uFF08\u5982\u91CD\u65B0\u5206\u96C6\u6216\u624B\u52A8\u7F16\u8F91\uFF09\uFF0C\u6539\u5199\u7ED3\u679C\u6CA1\u6709\u4FDD\u5B58\uFF1B\u8BF7\u91CD\u65B0\u8FD0\u884C", "The episode source text changed during the rewrite (re-planning or a manual edit); the result was not saved. Run it again"),
          409,
          "content_changed",
          [],
          { episode_id: ep2.id }
        );
      if (plan) {
        let check3 = checkStoryboardsMatchPlan(ep2.id, plan, lang);
        if (!getRCValue(requestContext, "aiPlanApplied") || !check3.complete)
          throw logTaskError("Agent", agentType, { elapsedSeconds, reason: "ai plan not fully applied", saved: check3.saved, expected: check3.expected }), new AgentRunError(
            tr7(lang, `AI \u5EFA\u8BAE\u65B9\u6848\u672A\u5B8C\u6574\u6267\u884C\uFF1A\u5DF2\u4FDD\u5B58 ${check3.saved} \u6BB5\uFF0C\u65B9\u6848 ${check3.expected} \u6BB5`, `The AI plan was not fully applied: ${check3.saved}/${check3.expected} segments match`),
            422,
            "ai_plan_incomplete",
            check3.errors
          );
      } else agentType === "script_rewriter" && !getRCValue(requestContext, "scriptSaved") ? notSaved("script_not_saved", "\u6A21\u578B\u6CA1\u6709\u4FDD\u5B58\u5267\u672C\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save the script; retry or switch the text model") : agentType === "storyboard_breaker" && !getRCValue(requestContext, "storyboardsSaved") ? notSaved("storyboards_not_saved", "\u6A21\u578B\u6CA1\u6709\u4FDD\u5B58\u5206\u955C\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save any storyboards; retry or switch the text model") : agentType === "extractor" && !getRCValue(requestContext, "extractionSaved") && notSaved("extraction_not_saved", "\u6A21\u578B\u6CA1\u6709\u4FDD\u5B58\u63D0\u53D6\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save any extraction result; retry or switch the text model");
      return logTaskSuccess("Agent", agentType, { elapsedSeconds }), {
        type: "done",
        ...summary,
        ...mode ? { mode } : {},
        ...plan ? { plan_applied: !0, plan_id: plan.id } : {}
      };
    }
  };
}
async function runEpisodeAgent(input2) {
  return (await prepareEpisodeAgent(input2)).execute();
}
function buildAdvisorDirectives(args, lang) {
  let task = tr7(
    lang,
    `\u8BF7\u4E3A\u7B2C ${args.episodeNumber} \u96C6\u300A${args.title}\u300B\u7ED9\u51FA AI \u5EFA\u8BAE\u5206\u955C\u65B9\u6848\uFF1A\u5148\u8C03\u7528 read_storyboard_context\uFF0C\u518D\u8C03\u7528 save_storyboard_plan \u4FDD\u5B58\u3002`,
    `Propose the AI storyboard plan for Episode ${args.episodeNumber} "${args.title}": call read_storyboard_context first, then save_storyboard_plan.`
  ), params = [
    tr7(lang, "## \u5206\u955C\u5EFA\u8BAE\u53C2\u6570", "## Storyboard plan parameters"),
    args.videoModel ? tr7(lang, `\u672C\u6B21\u89C6\u9891\u6A21\u578B\uFF1A${args.videoModel}\u3002`, `Video model: ${args.videoModel}.`) : tr7(lang, "\u89C6\u9891\u6A21\u578B\u672A\u6307\u5B9A\uFF0C\u6309\u901A\u7528\u89C6\u9891\u6A21\u578B\u8003\u8651\u3002", "No video model specified; assume a generic video model."),
    tr7(
      lang,
      `\u89C6\u9891\u6A21\u578B\u5355\u6BB5\u65F6\u957F\u8303\u56F4\uFF1A${args.limits.min}\u2013${args.limits.max}\uFF08\u6574\u6570\u79D2\uFF09\uFF0C\u6BCF\u6BB5 duration \u5FC5\u987B\u5728\u6B64\u8303\u56F4\u5185\u3002`,
      `Per-segment duration range of the video model: ${args.limits.min}\u2013${args.limits.max} (whole seconds); every duration must be within it.`
    )
  ].join(`
`);
  return { task, params };
}
async function prepareStoryboardAdvisor(input2) {
  let lang = currentAgentLanguage(), ep2 = loadEpisodeForAgent(input2.episodeId, input2.dramaId, lang);
  if (!(ep2.scriptContent || ep2.content || "").trim())
    throw new AgentRunError(tr7(lang, "\u8BE5\u96C6\u8FD8\u6CA1\u6709\u5267\u672C\uFF0C\u8BF7\u5148\u5B8C\u6210\u5267\u672C\u6539\u5199", "This episode has no script yet; rewrite the script first"), 400, "no_script");
  let fromConfig = segmentLimitsFromVideoConfig(ep2.videoConfigId), limits = normalizeSegmentLimits(input2.minSegmentSec ?? fromConfig?.min, input2.maxSegmentSec ?? fromConfig?.max), videoModel = input2.videoModel || fromConfig?.label || null, requestContext = buildAgentRequestContext({
    episodeId: ep2.id,
    dramaId: ep2.dramaId,
    modelOverride: input2.model || void 0,
    textConfigId: input2.configId || void 0,
    language: lang
  });
  setRCValue(requestContext, "segmentLimits", limits), setRCValue(requestContext, "modelLabel", await resolveModelLabel(input2.model, input2.configId));
  let directives = buildAdvisorDirectives({ episodeNumber: ep2.episodeNumber, title: ep2.title, limits, videoModel }, lang), shared3 = buildSharedContext(ep2.dramaId, "storyboard_advisor", lang), episodeBlock = buildEpisodeContext(ep2.dramaId, ep2.id, "storyboard_advisor", {
    lang,
    task: directives.task,
    modeInfo: [directives.params],
    instruction: input2.instruction || input2.message
  }), content = buildUserContent([shared3, episodeBlock], await resolveTextProvider(input2.configId));
  return {
    execute: async (overrides) => {
      let agent = mastra.getAgent("storyboard_advisor"), started = performance.now();
      logTaskStart("Agent", "storyboard_advisor", { episodeId: ep2.id, limits: `${limits.min}-${limits.max}` });
      let activeLive = overrides?.live ?? input2.live, activeSignal = overrides?.abortSignal ?? input2.abortSignal, result2 = activeLive ? await runAgentStream({
        agent,
        agentName: "storyboard_advisor",
        messages: [{ role: "user", content }],
        maxSteps: 8,
        requestContext,
        abortSignal: activeSignal,
        live: activeLive
      }) : logAgentRunUsage(agent.id || agent.name || "agent", await agent.generate([{ role: "user", content }], {
        maxSteps: 8,
        requestContext,
        ...activeSignal ? { abortSignal: activeSignal } : {}
      })), elapsedSeconds = ((performance.now() - started) / 1e3).toFixed(1), plan = getRCValue(requestContext, "advisorPlan");
      if (!plan)
        throw logTaskError("Agent", "storyboard_advisor", { elapsedSeconds, reason: "plan not saved" }), new AgentRunError(tr7(lang, "\u6A21\u578B\u6CA1\u6709\u4FDD\u5B58\u5206\u955C\u5EFA\u8BAE\u65B9\u6848\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save a storyboard plan; retry or switch the text model"), 422, "plan_not_saved");
      return logTaskProgress("Agent", "storyboard_advisor-plan", { episodeId: ep2.id, segments: plan.segment_count, total: plan.total_duration }), logTaskSuccess("Agent", "storyboard_advisor", { elapsedSeconds }), { type: "done", ...summarizeAgentResult(result2), plan, limits };
    }
  };
}
async function runStoryboardAdvisor(input2) {
  return (await prepareStoryboardAdvisor(input2)).execute();
}
function buildReviewMessage(ep2, script, lang) {
  return [
    tr7(lang, `# \u5267\u672C\u4F53\u68C0\uFF1A\u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B`, `# Script review: Episode ${ep2.episodeNumber} "${ep2.title}"`),
    tr7(
      lang,
      "\u8BF7\u50CF\u7B2C\u4E00\u6B21\u770B\u8FD9\u90E8\u5267\u7684\u89C2\u4F17\u4E00\u6837\u8BFB\u4E0B\u9762\u8FD9\u4E00\u96C6\u5267\u672C\uFF0C\u6309\u89C4\u5219\u6311\u51FA\u95EE\u9898\u5E76\u7ED9\u51FA\u6539\u6CD5\uFF0C\u6700\u540E\u8C03\u7528 save_story_review \u4FDD\u5B58\u3002\u5267\u672C\u5DF2\u5728\u4E0B\u65B9\u7ED9\u51FA\uFF08read_episode_script \u8FD4\u56DE\u76F8\u540C\u5185\u5BB9\uFF09\u3002",
      "Read the episode script below like a viewer seeing the show for the first time, point out the problems with fixes as the rules say, then call save_story_review. The script is included below (read_episode_script returns the same text)."
    ),
    tr7(lang, "## \u672C\u96C6\u5267\u672C", "## Episode script"),
    script.trim()
  ].join(`

`);
}
async function prepareStoryReviewer(input2) {
  let lang = currentAgentLanguage(), ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, input2.episodeId)).get();
  if (!ep2 || ep2.deletedAt) throw new AgentRunError(tr7(lang, "\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"), 404);
  if (input2.dramaId && ep2.dramaId !== input2.dramaId) throw new AgentRunError(tr7(lang, "episode_id \u4E0D\u5C5E\u4E8E\u8BE5 drama_id", "episode_id does not belong to drama_id"), 400);
  let script = (ep2.scriptContent || "").trim();
  if (!script)
    throw new AgentRunError(tr7(lang, "\u8FD9\u4E00\u96C6\u8FD8\u6CA1\u6709\u5267\u672C\uFF0C\u8BF7\u5148\u6539\u5199\u6216\u4E0A\u4F20\u5267\u672C\u518D\u4F53\u68C0", "This episode has no script yet; rewrite or upload it before reviewing"), 400, "no_script");
  let requestContext = buildAgentRequestContext({
    episodeId: ep2.id,
    dramaId: ep2.dramaId,
    modelOverride: input2.model || void 0,
    textConfigId: input2.configId || void 0,
    language: lang
  });
  setRCValue(requestContext, REVIEW_SCRIPT_KEY, ep2.scriptContent || ""), setRCValue(requestContext, "modelLabel", await resolveModelLabel(input2.model, input2.configId));
  let content = buildReviewMessage(ep2, script, lang);
  return {
    execute: async (overrides) => {
      let agent = mastra.getAgent("story_reviewer"), started = performance.now();
      logTaskStart("Agent", "story_reviewer", { episodeId: ep2.id });
      let activeLive = overrides?.live ?? input2.live, activeSignal = overrides?.abortSignal ?? input2.abortSignal, result2 = activeLive ? await runAgentStream({
        agent,
        agentName: "story_reviewer",
        messages: [{ role: "user", content }],
        maxSteps: 6,
        requestContext,
        abortSignal: activeSignal,
        live: activeLive
      }) : logAgentRunUsage(agent.id || agent.name || "agent", await agent.generate([{ role: "user", content }], {
        maxSteps: 6,
        requestContext,
        ...activeSignal ? { abortSignal: activeSignal } : {}
      })), elapsedSeconds = ((performance.now() - started) / 1e3).toFixed(1), review2 = getRCValue(requestContext, REVIEW_RESULT_KEY);
      if (!review2) {
        let attempts = getRCValue(requestContext, REVIEW_ATTEMPTS_KEY) || [], lastErrors = attempts.length ? attempts[attempts.length - 1].errors : [];
        throw logTaskError("Agent", "story_reviewer", { elapsedSeconds, reason: "review not saved", attempts: attempts.length }), new AgentRunError(
          attempts.length ? tr7(lang, `\u6A21\u578B\u63D0\u4EA4\u7684\u4F53\u68C0\u7ED3\u679C ${attempts.length} \u6B21\u90FD\u672A\u901A\u8FC7\u6821\u9A8C\uFF0C\u6CA1\u6709\u4FDD\u5B58`, `The model submitted ${attempts.length} review(s) that all failed validation; nothing was saved`) : tr7(lang, "\u6A21\u578B\u6CA1\u6709\u4FDD\u5B58\u4F53\u68C0\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save a review; retry or switch the text model"),
          422,
          "review_not_saved",
          lastErrors
        );
      }
      return logTaskSuccess("Agent", "story_reviewer", { elapsedSeconds, issues: review2.counts.total, verdict: review2.result?.verdict }), { type: "done", ...summarizeAgentResult(result2), review: review2 };
    }
  };
}
async function runStoryReviewer(input2) {
  return (await prepareStoryReviewer(input2)).execute();
}
var MAX_REVISION_INSTRUCTION_CHARS = 4e3;
async function prepareGlobalRevision(input2) {
  let lang = currentAgentLanguage();
  getDrama(input2.dramaId, lang);
  let instruction = (input2.instruction || "").trim();
  if (!instruction) throw new AgentRunError(tr7(lang, "\u8BF7\u586B\u5199\u4FEE\u6539\u8981\u6C42", "Provide the change request (instruction)"), 400, "no_instruction");
  if (instruction.length > MAX_REVISION_INSTRUCTION_CHARS)
    throw new AgentRunError(tr7(lang, `\u4FEE\u6539\u8981\u6C42\u8FC7\u957F\uFF08\u8D85\u8FC7 ${MAX_REVISION_INSTRUCTION_CHARS} \u5B57\u7B26\uFF09`, `The change request is too long (over ${MAX_REVISION_INSTRUCTION_CHARS} characters)`), 400, "instruction_too_long");
  if (!db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, input2.dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber)).all().some((ep2) => !isEpisodeLocked(ep2)))
    throw new TextPipelineError(tr7(lang, "\u6CA1\u6709\u53EF\u4FEE\u6539\u7684\u96C6\uFF08\u5168\u90E8\u5DF2\u9501\u5B9A\u6216\u5C1A\u672A\u5206\u96C6\uFF09", "There is no episode to revise (all are locked or none exist)"), 409, "nothing_to_revise");
  let requestContext = buildAgentRequestContext({
    dramaId: input2.dramaId,
    modelOverride: input2.model || void 0,
    textConfigId: input2.configId || void 0,
    language: lang
  }), content = buildUserContent(
    [buildSharedContext(input2.dramaId, "global_reviser", lang), buildRevisionContext(input2.dramaId, instruction, lang)],
    await resolveTextProvider(input2.configId)
  );
  return {
    execute: async (overrides) => {
      let agent = mastra.getAgent("global_reviser"), started = performance.now();
      logTaskStart("Agent", "global_reviser", { dramaId: input2.dramaId });
      let activeLive = overrides?.live ?? input2.live, activeSignal = overrides?.abortSignal ?? input2.abortSignal, result2 = activeLive ? await runAgentStream({
        agent,
        agentName: "global_reviser",
        messages: [{ role: "user", content }],
        maxSteps: 8,
        requestContext,
        abortSignal: activeSignal,
        live: activeLive
      }) : logAgentRunUsage(agent.id || agent.name || "agent", await agent.generate([{ role: "user", content }], {
        maxSteps: 8,
        requestContext,
        ...activeSignal ? { abortSignal: activeSignal } : {}
      })), elapsedSeconds = ((performance.now() - started) / 1e3).toFixed(1), proposal = getRCValue(requestContext, "revisionResult");
      if (!proposal)
        throw logTaskError("Agent", "global_reviser", { elapsedSeconds, reason: "revision not saved" }), new AgentRunError(tr7(lang, "\u6A21\u578B\u6CA1\u6709\u7ED9\u51FA\u6709\u6548\u7684\u5168\u5267\u6539\u52A8\uFF0C\u8BF7\u91CD\u8BD5\u6216\u6362\u4E00\u4E2A\u6587\u672C\u6A21\u578B", "The model did not save a valid revision; retry or switch the text model"), 422, "revision_not_saved");
      let row = saveRevision(input2.dramaId, instruction, proposal, await resolveModelLabel(input2.model, input2.configId));
      return logTaskSuccess("Agent", "global_reviser", { elapsedSeconds, revisionId: row.id, affected: proposal.affected_episodes.length }), { type: "done", ...summarizeAgentResult(result2), revision: revisionView(row) };
    }
  };
}
async function runGlobalRevision(input2) {
  return (await prepareGlobalRevision(input2)).execute();
}
function agentErrorResponse(err) {
  if (err instanceof EpisodeLockedError)
    return { status: 409, body: { code: 409, message: err.message, reason: "episode_locked", episode_id: err.episodeId } };
  if (err instanceof PlanningError || err instanceof AgentRunError) {
    let extra = err.extra || {};
    return {
      status: err.status,
      body: {
        code: err.status,
        message: err.message,
        ...err.reason ? { reason: err.reason } : {},
        ...err.details.length ? { details: err.details } : {},
        ...extra
      }
    };
  }
  let studioErr = extractStudioServiceError(err);
  return studioErr ? { status: studioErr.status, body: studioErr.toJSON() } : { status: 400, body: { code: 400, message: err?.message || "Agent \u6267\u884C\u5931\u8D25" } };
}

export { AgentRunError, MAX_REVISION_INSTRUCTION_CHARS, MAX_USER_SCRIPT_CHARS, PLANNER_RUN_HEADING, agentErrorResponse, buildAdvisorDirectives, buildPlannerMessageParts, buildReviewMessage, buildUserContent, currentAgentLanguage, loadEpisodeForAgent, normalizeToolName, normalizeToolResult, prepareEpisodeAgent, prepareEpisodePlanner, prepareGlobalRevision, prepareStoryReviewer, prepareStoryboardAdvisor, resolveModelLabel, resolveTextProvider, runEpisodeAgent, runEpisodePlanner, runGlobalRevision, runStoryReviewer, runStoryboardAdvisor, segmentLimitsFromVideoConfig, summarizeAgentResult, tr7, userAuthoredTarget, videoConfigModel, videoModelLabel, videoModelSection };
