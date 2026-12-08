// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AgentRunError, runEpisodeAgent, runStoryReviewer, runStoryboardAdvisor, userAuthoredTarget } from "../agents/runners";
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { isLoggedIn, isPlatformTextEnabled } from "../integration/fluxgate";
import { StudioServiceError, extractStudioServiceError } from "../integration/gateway-errors";
import { getConfigById, getTextConfig, getTextProviderBaseUrl } from "./ai";
import { getContentLanguage } from "./app-settings";
import { EpisodeLockedError, isEpisodeLocked } from "./episode-lock";
import { beginPlanningRun, getDrama, isPlanningInFlight, saveStoryBible } from "./episode-plan";
import { REVISION_JOB_TYPE, getRevisionRow, markRevisionApplied, mergeBiblePatch, readStoryBible, revisionParams, revisionView } from "./global-revision";
import { liveStreamRegistry } from "./live-stream";
import { UNSUPPORTED_TEXT_REASONING_TASKS, buildReasoningConfigKey, getTextReasoningEffort, isConfigReasoningUnsupported, mapReasoningEffortToProtocol, parseReasoningConfigMeta } from "./reasoning-effort";
import { hasFreshReview } from "./story-review";
import { TextPipelineError, describeSharedContext, invalidateTextContext, isScriptStale, prefixCacheSupport } from "./text-context";
import { isProviderLocked } from "../utils/provider-lock";
import { now } from "../utils/response";
import { logTaskError, logTaskProgress, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { and, asc, desc, eq, inArray, isNull, lt, ne } from "drizzle-orm";

var textJobChannelKey = (jobId) => `job:${jobId}`, TEXT_JOB_TYPES = ["rewrite", "extract", "storyboard", "advisor", "review"], TEXT_JOB_CONCURRENCY_KEY = "text_job_concurrency", DEFAULT_TEXT_JOB_CONCURRENCY = 4, MIN_TEXT_JOB_CONCURRENCY = 1, MAX_TEXT_JOB_CONCURRENCY = 6, TEXT_JOB_MAX_ATTEMPTS = 2, MAX_JOB_INSTRUCTION_CHARS = 2e3, ACTIVE_STATUSES = ["queued", "running"], AGENT_OF = {
  rewrite: "script_rewriter",
  extract: "extractor",
  storyboard: "storyboard_breaker",
  advisor: "storyboard_advisor",
  review: "story_reviewer"
}, tr8 = (lang, zh2, en) => lang === "en" ? en : zh2;
function currentLang() {
  try {
    return getContentLanguage() === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}
function getTextJobConcurrency() {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, TEXT_JOB_CONCURRENCY_KEY)).get(), n = Number(row?.value);
  return Number.isInteger(n) && n >= MIN_TEXT_JOB_CONCURRENCY && n <= MAX_TEXT_JOB_CONCURRENCY ? n : DEFAULT_TEXT_JOB_CONCURRENCY;
}
function parseConcurrency(v10, lang) {
  let n = Number(v10);
  if (!Number.isInteger(n) || n < MIN_TEXT_JOB_CONCURRENCY || n > MAX_TEXT_JOB_CONCURRENCY)
    throw new TextPipelineError(tr8(lang, `\u5E76\u53D1\u6570\u5FC5\u987B\u662F ${MIN_TEXT_JOB_CONCURRENCY}\u2013${MAX_TEXT_JOB_CONCURRENCY} \u7684\u6574\u6570`, `concurrency must be an integer from ${MIN_TEXT_JOB_CONCURRENCY} to ${MAX_TEXT_JOB_CONCURRENCY}`), 400, "invalid_concurrency");
  return n;
}
function setTextJobConcurrency(v10) {
  let n = parseConcurrency(v10, currentLang()), ts2 = now();
  return db.insert(schema_exports.appSettings).values({ key: TEXT_JOB_CONCURRENCY_KEY, value: String(n), updatedAt: ts2 }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value: String(n), updatedAt: ts2 } }).run(), n;
}
function normalizeTextJobRequest(body6, lang = currentLang()) {
  let b = body6 && typeof body6 == "object" ? body6 : {};
  if (!TEXT_JOB_TYPES.includes(b.type))
    throw new TextPipelineError(tr8(lang, `type \u5FC5\u987B\u662F ${TEXT_JOB_TYPES.join(" / ")} \u4E4B\u4E00`, `type must be one of ${TEXT_JOB_TYPES.join(" / ")}`), 400, "invalid_type");
  let episodeIds = null;
  if (b.episode_ids !== void 0 && b.episode_ids !== null) {
    if (!Array.isArray(b.episode_ids) || !b.episode_ids.every((v10) => Number.isInteger(v10) && v10 > 0))
      throw new TextPipelineError(tr8(lang, "episode_ids \u5FC5\u987B\u662F\u6B63\u6574\u6570\u6570\u7EC4", "episode_ids must be an array of positive integers"), 400, "invalid_episodes");
    episodeIds = [...new Set(b.episode_ids)];
  }
  let instruction = typeof b.instruction == "string" && b.instruction.trim() ? b.instruction.trim() : null;
  if (instruction && instruction.length > MAX_JOB_INSTRUCTION_CHARS)
    throw new TextPipelineError(tr8(lang, `\u4FEE\u6539\u8981\u6C42\u8FC7\u957F\uFF08\u8D85\u8FC7 ${MAX_JOB_INSTRUCTION_CHARS} \u5B57\u7B26\uFF09`, `instruction is too long (over ${MAX_JOB_INSTRUCTION_CHARS} characters)`), 400, "instruction_too_long");
  let configId = Number(b.config_id);
  return {
    type: b.type,
    episode_ids: episodeIds,
    instruction,
    include_user_authored: b.include_user_authored === !0,
    concurrency: b.concurrency === void 0 || b.concurrency === null ? null : parseConcurrency(b.concurrency, lang),
    model: typeof b.model == "string" && b.model.trim() ? b.model.trim() : null,
    config_id: Number.isInteger(configId) && configId > 0 ? configId : null
  };
}
function liveEpisodes4(dramaId) {
  return db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber), asc(schema_exports.episodes.id)).all();
}
function skipReasonFor(ep2, type, includeUserAuthored) {
  return type === "review" ? ep2.scriptContent?.trim() ? hasFreshReview(ep2) ? "reviewed" : null : "no_script" : isEpisodeLocked(ep2) ? "locked" : (type === "rewrite" ? !ep2.content?.trim() : !(ep2.scriptContent || ep2.content || "").trim()) ? type === "rewrite" ? "no_source" : "no_script" : !includeUserAuthored && userAuthoredTarget(ep2, AGENT_OF[type]) ? "user_authored" : null;
}
function selectTextJobEpisodes(dramaId, req2, lang = currentLang()) {
  let episodes2 = liveEpisodes4(dramaId), scope = episodes2;
  if (req2.episode_ids) {
    let ids2 = new Set(episodes2.map((ep2) => ep2.id)), unknown2 = req2.episode_ids.filter((id) => !ids2.has(id));
    if (unknown2.length)
      throw new TextPipelineError(tr8(lang, "\u6709\u96C6\u4E0D\u5C5E\u4E8E\u8BE5\u9879\u76EE\u6216\u5DF2\u5220\u9664", "Some episodes do not belong to this drama or were deleted"), 400, "invalid_episodes", unknown2.map(String));
    let wanted = new Set(req2.episode_ids);
    scope = episodes2.filter((ep2) => wanted.has(ep2.id));
  }
  let process3 = [], skipped = [];
  for (let ep2 of scope) {
    let reason = skipReasonFor(ep2, req2.type, req2.include_user_authored);
    reason ? skipped.push({ episode: ep2, reason }) : process3.push(ep2);
  }
  return { process: process3, skipped };
}
var brief = (ep2) => ({ episode_id: ep2.id, episode_number: ep2.episodeNumber, title: ep2.title });
function activeJobOf(dramaId) {
  return db.select().from(schema_exports.textJobs).where(and(eq(schema_exports.textJobs.dramaId, dramaId), ne(schema_exports.textJobs.type, REVISION_JOB_TYPE), inArray(schema_exports.textJobs.status, [...ACTIVE_STATUSES]))).get();
}
function assertNoActiveJob(dramaId, lang) {
  let active = activeJobOf(dramaId);
  if (active)
    throw new TextPipelineError(tr8(lang, "\u8BE5\u9879\u76EE\u5DF2\u6709\u6279\u5904\u7406\u4EFB\u52A1\u5728\u8FD0\u884C\uFF0C\u8BF7\u7B49\u5B83\u7ED3\u675F\u6216\u5148\u53D6\u6D88", "A batch job is already running for this drama; wait for it or cancel it first"), 409, "job_running", [], { job_id: active.id });
}
function latestJobOf(dramaId) {
  return db.select().from(schema_exports.textJobs).where(and(eq(schema_exports.textJobs.dramaId, dramaId), ne(schema_exports.textJobs.type, REVISION_JOB_TYPE))).orderBy(desc(schema_exports.textJobs.id)).limit(1).get();
}
function blockingTextJobOf(dramaId) {
  let active = activeJobOf(dramaId);
  if (active) return active;
  let latest = latestJobOf(dramaId);
  return latest && latest.status === "interrupted" ? latest : void 0;
}
function assertNoPlanningRun(dramaId, lang) {
  if (isPlanningInFlight(dramaId))
    throw new TextPipelineError(tr8(lang, "\u8BE5\u9879\u76EE\u6B63\u5728\u5206\u96C6\u89C4\u5212\uFF0C\u8BF7\u7B49\u89C4\u5212\u5B8C\u6210\u540E\u518D\u64CD\u4F5C", "Episode planning is running for this drama; wait for it to finish"), 409, "plan_running");
}
function assertPlanningAllowed(dramaId, lang = currentLang()) {
  let job = blockingTextJobOf(dramaId);
  if (job)
    throw new TextPipelineError(
      job.status === "interrupted" ? tr8(lang, "\u8BE5\u9879\u76EE\u6709\u672A\u5B8C\u6210\u7684\u6279\u5904\u7406\u4EFB\u52A1\uFF08\u5DF2\u4E2D\u65AD\uFF0C\u53EF\u7EE7\u7EED\uFF09\uFF1B\u8BF7\u5148\u7EE7\u7EED\u5B8C\u6210\u6216\u53D6\u6D88\u5B83\uFF0C\u518D\u4FEE\u6539\u539F\u6587\u6216\u5206\u96C6", "This drama has an unfinished (interrupted) batch job; resume or cancel it before changing the source text or the episode plan") : tr8(lang, "\u8BE5\u9879\u76EE\u6709\u6279\u5904\u7406\u4EFB\u52A1\u5728\u8FD0\u884C\uFF1B\u8BF7\u7B49\u5B83\u7ED3\u675F\u6216\u5148\u53D6\u6D88\uFF0C\u518D\u4FEE\u6539\u539F\u6587\u6216\u5206\u96C6", "A batch job is running for this drama; wait for it or cancel it before changing the source text or the episode plan"),
      409,
      "job_running",
      [],
      { job_id: job.id, job_status: job.status }
    );
  assertNoPlanningRun(dramaId, lang);
}
async function runExclusivePlanning(dramaId, fn) {
  assertPlanningAllowed(dramaId);
  let end = beginPlanningRun(dramaId);
  try {
    return await fn();
  } finally {
    end();
  }
}
function activeJobForEpisode(episodeId) {
  return db.select({ job: schema_exports.textJobs }).from(schema_exports.textJobItems).innerJoin(schema_exports.textJobs, eq(schema_exports.textJobItems.jobId, schema_exports.textJobs.id)).where(and(
    eq(schema_exports.textJobItems.episodeId, episodeId),
    // 中断任务里尚未完成的集也算占用：否则单独重跑后再「继续」任务会覆盖单跑结果
    inArray(schema_exports.textJobItems.status, ["queued", "running", "interrupted"]),
    ne(schema_exports.textJobs.type, REVISION_JOB_TYPE),
    inArray(schema_exports.textJobs.status, [...ACTIVE_STATUSES, "interrupted"])
  )).get()?.job;
}
function assertEpisodeNotInActiveJob(episodeId, lang = currentLang()) {
  let job = activeJobForEpisode(episodeId);
  if (job)
    throw new TextPipelineError(
      tr8(lang, job.status === "interrupted" ? "\u8FD9\u4E00\u96C6\u5728\u4E00\u4E2A\u5DF2\u4E2D\u65AD\u7684\u6279\u5904\u7406\u4EFB\u52A1\u91CC\uFF0C\u8BF7\u5148\u7EE7\u7EED\u6216\u53D6\u6D88\u8BE5\u4EFB\u52A1\u518D\u5355\u72EC\u8FD0\u884C" : "\u8FD9\u4E00\u96C6\u6B63\u5728\u6279\u5904\u7406\u4EFB\u52A1\u4E2D\u5904\u7406\uFF0C\u8BF7\u7B49\u4EFB\u52A1\u5904\u7406\u5B8C\u8FD9\u4E00\u96C6\u6216\u53D6\u6D88\u4EFB\u52A1\u540E\u518D\u5355\u72EC\u8FD0\u884C", job.status === "interrupted" ? "This episode belongs to an interrupted batch job; resume or cancel it first" : "This episode is being processed by a batch job; wait for the job to finish it or cancel the job first"),
      409,
      "job_running",
      [],
      { job_id: job.id, job_status: job.status, episode_id: episodeId }
    );
}
function supersedeInterruptedJobs(dramaId, newerJobId, ts2, lang) {
  let old = db.select({ id: schema_exports.textJobs.id }).from(schema_exports.textJobs).where(and(
    eq(schema_exports.textJobs.dramaId, dramaId),
    ne(schema_exports.textJobs.type, REVISION_JOB_TYPE),
    eq(schema_exports.textJobs.status, "interrupted"),
    lt(schema_exports.textJobs.id, newerJobId)
  )).all().filter((r) => !activeJobs.has(r.id));
  for (let { id } of old)
    db.update(schema_exports.textJobItems).set({ status: "cancelled", finishedAt: ts2 }).where(and(eq(schema_exports.textJobItems.jobId, id), inArray(schema_exports.textJobItems.status, ["queued", "running", "interrupted"]))).run(), db.update(schema_exports.textJobs).set({
      status: "cancelled",
      finishedAt: ts2,
      updatedAt: ts2,
      error: tr8(lang, `\u5DF2\u88AB\u66F4\u65B0\u7684\u4EFB\u52A1 #${newerJobId} \u53D6\u4EE3\uFF0C\u4E0D\u80FD\u518D\u7EE7\u7EED`, `Superseded by the newer job #${newerJobId}; it can no longer be resumed`)
    }).where(eq(schema_exports.textJobs.id, id)).run();
  return old.length && logTaskProgress("TextJob", "superseded", { dramaId, jobs: old.map((r) => r.id).join(","), by: newerJobId }), old.length;
}
async function describeTextProvider(configId) {
  try {
    let cfg = (configId ? await getConfigById(configId) : null) || await getTextConfig();
    return { provider: cfg.provider, model: cfg.model || null, ...prefixCacheSupport(cfg.provider, getTextProviderBaseUrl(cfg)) };
  } catch {
    return { provider: null, model: null, mode: "unknown", benefits: null };
  }
}
async function resolveEstimateReasoningEffort(configId, modelOverride, agentName) {
  if (UNSUPPORTED_TEXT_REASONING_TASKS.includes(agentName)) return "off";
  let configured = getTextReasoningEffort();
  if (configured === "off") return "off";
  try {
    let cfg = (configId ? await getConfigById(configId) : null) || await getTextConfig(), model = modelOverride || cfg.model, baseURL = getTextProviderBaseUrl(cfg), meta3 = parseReasoningConfigMeta(cfg.settings, model), configKey = buildReasoningConfigKey(cfg.id ?? null, baseURL, model);
    return mapReasoningEffortToProtocol({
      effort: configured,
      provider: cfg.provider,
      model,
      baseURL,
      meta: meta3,
      configUnsupported: isConfigReasoningUnsupported(configKey),
      hasTools: !0,
      disableThinkingEnv: process.env.AI_DISABLE_THINKING,
      thinkingOffPatchEnv: process.env.AI_THINKING_OFF_PATCH
    }).effectiveEffort;
  } catch {
    return configured;
  }
}
async function estimateTextJob(dramaId, body6) {
  let lang = currentLang();
  getDrama(dramaId, lang);
  let req2 = normalizeTextJobRequest(body6, lang), { process: process3, skipped } = selectTextJobEpisodes(dramaId, req2, lang), concurrency = req2.type === "extract" ? 1 : req2.concurrency ?? getTextJobConcurrency(), agent = AGENT_OF[req2.type], sharedAgent = agent === "story_reviewer" ? null : agent, reasoningEffort = await resolveEstimateReasoningEffort(req2.config_id, req2.model, agent);
  return {
    type: req2.type,
    episodes: process3.map(brief),
    skipped: skipped.map((s) => ({ ...brief(s.episode), reason: s.reason })),
    calls: process3.length,
    concurrency,
    sequential: req2.type === "extract",
    reasoning_effort: reasoningEffort,
    prefix_cache: sharedAgent ? await describeTextProvider(req2.config_id) : null,
    shared_context: sharedAgent ? describeSharedContext(dramaId, sharedAgent, lang) : null
  };
}
function parseParams2(row) {
  try {
    return JSON.parse(row.params || "{}");
  } catch {
    return { episode_ids: null, instruction: null, include_user_authored: !1, concurrency: null, model: null, config_id: null };
  }
}
function loadJob(jobId, lang) {
  let row = db.select().from(schema_exports.textJobs).where(eq(schema_exports.textJobs.id, jobId)).get();
  if (!row || row.type === REVISION_JOB_TYPE) throw new TextPipelineError(tr8(lang, "\u4EFB\u52A1\u4E0D\u5B58\u5728", "Job not found"), 404);
  return row;
}
function jobItems(jobId) {
  return db.select().from(schema_exports.textJobItems).where(eq(schema_exports.textJobItems.jobId, jobId)).orderBy(asc(schema_exports.textJobItems.id)).all();
}
function itemCounts(items) {
  let counts = { total: items.length, queued: 0, running: 0, done: 0, failed: 0, skipped: 0, cancelled: 0, interrupted: 0 };
  for (let it of items) it.status in counts && counts[it.status]++;
  return counts;
}
function textJobView(row) {
  let params = parseParams2(row), items = jobItems(row.id), episodes2 = /* @__PURE__ */ new Map();
  if (items.length)
    for (let ep2 of db.select().from(schema_exports.episodes).where(inArray(schema_exports.episodes.id, items.map((i) => i.episodeId))).all()) episodes2.set(ep2.id, ep2);
  return {
    id: row.id,
    drama_id: row.dramaId,
    type: row.type,
    status: row.status,
    cancel_requested: activeJobs.get(row.id)?.cancelRequested ?? !1,
    concurrency: row.type === "extract" ? 1 : params.concurrency ?? getTextJobConcurrency(),
    params: {
      episode_ids: params.episode_ids,
      instruction: params.instruction,
      include_user_authored: params.include_user_authored,
      concurrency: params.concurrency,
      model: params.model,
      config_id: params.config_id,
      ...params.revision_id ? { revision_id: params.revision_id } : {}
    },
    counts: itemCounts(items),
    items: items.map((it) => {
      let ep2 = episodes2.get(it.episodeId);
      return {
        id: it.id,
        episode_id: it.episodeId,
        episode_number: ep2?.episodeNumber ?? null,
        title: ep2?.title ?? null,
        status: it.status,
        attempts: it.attempts,
        // skipped 的 error 列存跳过原因代码；其他状态是错误信息
        skip_reason: it.status === "skipped" ? it.error : null,
        error: it.status === "skipped" ? null : it.error,
        instruction: params.instructions?.[String(it.episodeId)] ?? null,
        started_at: it.startedAt,
        finished_at: it.finishedAt
      };
    }),
    error: row.error,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
    finished_at: row.finishedAt
  };
}
function getTextJob(jobId) {
  return textJobView(loadJob(jobId, currentLang()));
}
function listTextJobs(dramaId, activeOnly) {
  getDrama(dramaId, currentLang());
  let statuses = activeOnly ? ["queued", "running", "interrupted"] : null;
  return db.select().from(schema_exports.textJobs).where(and(
    eq(schema_exports.textJobs.dramaId, dramaId),
    ne(schema_exports.textJobs.type, REVISION_JOB_TYPE),
    ...statuses ? [inArray(schema_exports.textJobs.status, statuses)] : []
  )).orderBy(desc(schema_exports.textJobs.id)).limit(20).all().map(textJobView);
}
function insertJob(dramaId, req2, process3, skipped) {
  let ts2 = now(), { type, ...params } = req2;
  return db.transaction((tx) => {
    let res = tx.insert(schema_exports.textJobs).values({
      dramaId,
      type,
      status: "queued",
      params: JSON.stringify(params),
      total: process3.length + skipped.length,
      createdAt: ts2,
      updatedAt: ts2
    }).run(), jobId = getInsertId(res), rows = [
      ...process3.map((ep2) => ({ ep: ep2, status: "queued", error: null })),
      ...skipped.map((s) => ({ ep: s.episode, status: "skipped", error: s.reason }))
    ].sort((a, b) => a.ep.episodeNumber - b.ep.episodeNumber || a.ep.id - b.ep.id);
    for (let r of rows)
      tx.insert(schema_exports.textJobItems).values({
        jobId,
        episodeId: r.ep.id,
        status: r.status,
        error: r.error,
        finishedAt: r.status === "skipped" ? ts2 : null
      }).run();
    return jobId;
  });
}
function createTextJob(dramaId, body6, extra = {}) {
  let lang = currentLang();
  getDrama(dramaId, lang);
  let req2 = { ...normalizeTextJobRequest(body6, lang), ...extra };
  assertNoActiveJob(dramaId, lang), assertNoPlanningRun(dramaId, lang);
  let { process: process3, skipped } = selectTextJobEpisodes(dramaId, req2, lang);
  if (!process3.length)
    throw new TextPipelineError(
      tr8(lang, "\u6CA1\u6709\u9700\u8981\u5904\u7406\u7684\u96C6", "There is no episode to process"),
      409,
      "nothing_to_process",
      [],
      { skipped: skipped.map((s) => ({ ...brief(s.episode), reason: s.reason })) }
    );
  if (isProviderLocked()) {
    if (!isLoggedIn())
      throw new StudioServiceError({
        status: 401,
        reason: "AUTH_REQUIRED",
        message: "\u8BF7\u5148\u767B\u5F55 Fluxgate Agent \u8D26\u53F7\u540E\u518D\u4F7F\u7528\u6587\u672C\u5904\u7406\u529F\u80FD\u3002"
      });
    if (!isPlatformTextEnabled())
      throw new StudioServiceError({
        status: 503,
        reason: "STUDIO_SERVICE_DISABLED",
        message: "\u5E73\u53F0\u6587\u672C\u6A21\u578B\u6682\u672A\u5F00\u653E\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002"
      });
  }
  let jobId = insertJob(dramaId, req2, process3, skipped);
  return supersedeInterruptedJobs(dramaId, jobId, now(), lang), logTaskStart("TextJob", req2.type, { jobId, dramaId, episodes: process3.length, skipped: skipped.length }), startJob(jobId), getTextJob(jobId);
}
async function executeTextJobItem(x2) {
  let common = {
    episodeId: x2.episodeId,
    dramaId: x2.dramaId,
    instruction: x2.instruction,
    model: x2.model,
    configId: x2.configId,
    live: x2.live
  };
  switch (x2.type) {
    case "rewrite":
      await runEpisodeAgent({ agentType: "script_rewriter", ...common, force: !0 });
      return;
    case "extract":
      await runEpisodeAgent({ agentType: "extractor", ...common, force: !0 });
      return;
    case "storyboard":
      await runEpisodeAgent({ agentType: "storyboard_breaker", mode: "rule", ...common, force: !0 });
      return;
    case "advisor":
      await runStoryboardAdvisor(common);
      return;
    case "review":
      await runStoryReviewer({ episodeId: x2.episodeId, dramaId: x2.dramaId, model: x2.model, configId: x2.configId, live: x2.live });
      return;
  }
}
var textJobRuntime = { execute: executeTextJobItem }, activeJobs = /* @__PURE__ */ new Map();
function updateItem(id, set3) {
  db.update(schema_exports.textJobItems).set(set3).where(eq(schema_exports.textJobItems.id, id)).run();
}
function syncJobCounters(jobId, set3 = {}) {
  let counts = itemCounts(jobItems(jobId));
  return db.update(schema_exports.textJobs).set({ done: counts.done, failed: counts.failed, updatedAt: now(), ...set3 }).where(eq(schema_exports.textJobs.id, jobId)).run(), counts;
}
function skipReasonFromError(err) {
  if (err instanceof EpisodeLockedError) return "locked";
  if (err instanceof AgentRunError) {
    if (err.reason === "user_authored") return "user_authored";
    if (err.reason === "no_script") return "no_script";
    if (err.status === 404) return "not_found";
  }
  return null;
}
function noRetry(err) {
  if (err instanceof AgentRunError && err.reason === "content_changed") return !0;
  let studioErr = extractStudioServiceError(err);
  return !!(studioErr && [
    "AUTH_REQUIRED",
    "SESSION_EXPIRED",
    "STUDIO_PAID_USER_REQUIRED",
    "INSUFFICIENT_BALANCE",
    "STUDIO_DAILY_LIMIT_EXCEEDED",
    "STUDIO_CLIENT_UPDATE_REQUIRED",
    "STUDIO_SERVICE_DISABLED",
    "KEY_UNAVAILABLE"
  ].includes(studioErr.reason));
}
async function processItem(job, params, item, state2) {
  let type = job.type, chKey = textJobChannelKey(job.id), slotKey = `ep:${item.episodeId}`, ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, item.episodeId)).get(), reason = !ep2 || ep2.deletedAt || ep2.dramaId !== job.dramaId ? "not_found" : skipReasonFor(ep2, type, params.include_user_authored);
  if (reason) {
    updateItem(item.id, { status: "skipped", error: reason, finishedAt: now() }), syncJobCounters(job.id);
    return;
  }
  let instruction = params.instructions?.[String(item.episodeId)] ?? params.instruction ?? void 0, attempts = item.attempts;
  for (let tries = 1; tries <= TEXT_JOB_MAX_ATTEMPTS; tries++) {
    attempts++, updateItem(item.id, { status: "running", attempts, error: null, startedAt: item.startedAt || now(), finishedAt: null }), liveStreamRegistry.ensureSlot(chKey, slotKey, { episodeId: item.episodeId, step: "starting" }), tries > 1 && liveStreamRegistry.appendText(chKey, slotKey, "", { reset: !0, episodeId: item.episodeId });
    try {
      await textJobRuntime.execute({
        jobId: job.id,
        type,
        dramaId: job.dramaId,
        episodeId: item.episodeId,
        instruction,
        model: params.model || void 0,
        configId: params.config_id || void 0,
        live: {
          channelKey: chKey,
          slotKey,
          episodeId: item.episodeId,
          proseMode: type === "rewrite" ? "auto" : "none"
        }
      }), updateItem(item.id, { status: "done", finishedAt: now() }), syncJobCounters(job.id), liveStreamRegistry.completeSlot(chKey, slotKey, "done"), logTaskProgress("TextJob", `${type}-item-done`, { jobId: job.id, episodeId: item.episodeId, attempts });
      return;
    } catch (err) {
      let skip = skipReasonFromError(err);
      if (skip) {
        updateItem(item.id, { status: "skipped", error: skip, finishedAt: now() }), syncJobCounters(job.id), liveStreamRegistry.completeSlot(chKey, slotKey, "done");
        return;
      }
      let message = String(err?.message || err || "failed").slice(0, 2e3);
      if (tries < TEXT_JOB_MAX_ATTEMPTS && !state2.cancelRequested && !noRetry(err)) {
        logTaskProgress("TextJob", `${type}-item-retry`, { jobId: job.id, episodeId: item.episodeId, error: message });
        continue;
      }
      updateItem(item.id, { status: "failed", error: message, finishedAt: now() }), syncJobCounters(job.id), liveStreamRegistry.completeSlot(chKey, slotKey, "failed", { error: message }), logTaskError("TextJob", `${type}-item-failed`, { jobId: job.id, episodeId: item.episodeId, error: message });
      return;
    }
  }
}
async function runJob(jobId, state2) {
  let job = db.select().from(schema_exports.textJobs).where(eq(schema_exports.textJobs.id, jobId)).get(), params = parseParams2(job), concurrency = job.type === "extract" ? 1 : params.concurrency ?? getTextJobConcurrency(), chKey = textJobChannelKey(jobId);
  liveStreamRegistry.openChannel(chKey, {
    concurrency,
    meta: { jobId, dramaId: job.dramaId, type: job.type }
  }), db.update(schema_exports.textJobs).set({ status: "running", error: null, finishedAt: null, updatedAt: now() }).where(eq(schema_exports.textJobs.id, jobId)).run();
  let queue = jobItems(jobId).filter((it) => it.status === "queued"), worker = async () => {
    for (; !state2.cancelRequested; ) {
      let item = queue.shift();
      if (!item) return;
      await processItem(job, params, item, state2);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, queue.length)) }, worker)), state2.cancelRequested && db.update(schema_exports.textJobItems).set({ status: "cancelled", finishedAt: now() }).where(and(eq(schema_exports.textJobItems.jobId, jobId), eq(schema_exports.textJobItems.status, "queued"))).run();
  let counts = itemCounts(jobItems(jobId)), status2 = state2.cancelRequested ? "cancelled" : counts.failed > 0 && counts.done === 0 ? "failed" : "completed";
  syncJobCounters(jobId, { status: status2, finishedAt: now() }), liveStreamRegistry.finishChannel(
    chKey,
    status2 === "cancelled" ? "cancelled" : status2 === "failed" ? "failed" : "completed",
    status2 === "failed" ? { error: { code: "job_failed", message: "\u4EFB\u52A1\u6267\u884C\u5931\u8D25" }, result: { job_id: jobId, status: status2, counts } } : { result: { job_id: jobId, status: status2, counts } }
  ), logTaskSuccess("TextJob", job.type, { jobId, status: status2, done: counts.done, failed: counts.failed, skipped: counts.skipped, cancelled: counts.cancelled });
}
function startJob(jobId) {
  let state2 = { cancelRequested: !1, promise: Promise.resolve() };
  activeJobs.set(jobId, state2), state2.promise = runJob(jobId, state2).catch((err) => {
    let msg = String(err?.message || err);
    logTaskError("TextJob", "run", { jobId, error: err?.message }), db.update(schema_exports.textJobs).set({ status: "failed", error: msg, finishedAt: now(), updatedAt: now() }).where(eq(schema_exports.textJobs.id, jobId)).run(), liveStreamRegistry.finishChannel(textJobChannelKey(jobId), "failed", { error: { code: "job_failed", message: msg } });
  }).finally(() => {
    activeJobs.delete(jobId);
  });
}
function cancelTextJob(jobId) {
  let lang = currentLang(), job = loadJob(jobId, lang), active = activeJobs.get(jobId), ts2 = now();
  if (active)
    return active.cancelRequested = !0, db.update(schema_exports.textJobItems).set({ status: "cancelled", finishedAt: ts2 }).where(and(eq(schema_exports.textJobItems.jobId, jobId), eq(schema_exports.textJobItems.status, "queued"))).run(), syncJobCounters(jobId), getTextJob(jobId);
  if (job.status === "queued" || job.status === "running" || job.status === "interrupted")
    return db.update(schema_exports.textJobItems).set({ status: "cancelled", finishedAt: ts2 }).where(and(eq(schema_exports.textJobItems.jobId, jobId), inArray(schema_exports.textJobItems.status, ["queued", "running", "interrupted"]))).run(), syncJobCounters(jobId, { status: "cancelled", finishedAt: ts2 }), getTextJob(jobId);
  throw new TextPipelineError(tr8(lang, "\u4EFB\u52A1\u5DF2\u7ED3\u675F\uFF0C\u65E0\u6CD5\u53D6\u6D88", "The job has already finished"), 409, "job_finished");
}
function resumeTextJob(jobId) {
  let lang = currentLang(), job = loadJob(jobId, lang);
  if (job.status !== "interrupted" || activeJobs.has(jobId))
    throw new TextPipelineError(tr8(lang, "\u53EA\u6709\u4E2D\u65AD\u7684\u4EFB\u52A1\u53EF\u4EE5\u7EE7\u7EED", "Only interrupted jobs can be resumed"), 409, "job_not_resumable");
  let latest = latestJobOf(job.dramaId);
  if (latest && latest.id !== job.id)
    throw supersedeInterruptedJobs(job.dramaId, latest.id, now(), lang), new TextPipelineError(
      tr8(lang, `\u4E4B\u540E\u5DF2\u7ECF\u8FD0\u884C\u8FC7\u65B0\u7684\u4EFB\u52A1 #${latest.id}\uFF0C\u8FD9\u4E2A\u4E2D\u65AD\u7684\u4EFB\u52A1\u4E0D\u80FD\u518D\u7EE7\u7EED`, `A newer job (#${latest.id}) has been started since; this interrupted job can no longer be resumed`),
      409,
      "job_superseded",
      [],
      { job_id: job.id, superseded_by: latest.id }
    );
  return assertNoActiveJob(job.dramaId, lang), assertNoPlanningRun(job.dramaId, lang), db.update(schema_exports.textJobItems).set({ status: "queued", attempts: 0, error: null, finishedAt: null }).where(and(eq(schema_exports.textJobItems.jobId, jobId), eq(schema_exports.textJobItems.status, "interrupted"))).run(), db.update(schema_exports.textJobs).set({ status: "queued", updatedAt: now() }).where(eq(schema_exports.textJobs.id, jobId)).run(), logTaskStart("TextJob", `${job.type}-resume`, { jobId }), startJob(jobId), getTextJob(jobId);
}
function recoverInterruptedTextJobs() {
  let rows = db.select().from(schema_exports.textJobs).where(and(ne(schema_exports.textJobs.type, REVISION_JOB_TYPE), inArray(schema_exports.textJobs.status, [...ACTIVE_STATUSES]))).all().filter((r) => !activeJobs.has(r.id)), ts2 = now();
  for (let r of rows)
    db.update(schema_exports.textJobItems).set({ status: "interrupted" }).where(and(eq(schema_exports.textJobItems.jobId, r.id), eq(schema_exports.textJobItems.status, "running"))).run(), db.update(schema_exports.textJobs).set({ status: "interrupted", updatedAt: ts2 }).where(eq(schema_exports.textJobs.id, r.id)).run();
  rows.length && logTaskProgress("TextJob", "interrupted-on-start", { jobs: rows.map((r) => r.id).join(",") });
  let lang = currentLang(), dramaIds = new Set(db.select({ dramaId: schema_exports.textJobs.dramaId }).from(schema_exports.textJobs).where(and(ne(schema_exports.textJobs.type, REVISION_JOB_TYPE), eq(schema_exports.textJobs.status, "interrupted"))).all().map((r) => r.dramaId));
  for (let dramaId of dramaIds) {
    let latest = latestJobOf(dramaId);
    latest && supersedeInterruptedJobs(dramaId, latest.id, ts2, lang);
  }
  return rows.length;
}
function applyGlobalRevision(dramaId, rid, body6) {
  let lang = currentLang(), row = getRevisionRow(dramaId, rid, lang);
  if (row.status !== "pending")
    throw new TextPipelineError(tr8(lang, "\u8BE5\u6539\u52A8\u5DF2\u7ECF\u5E94\u7528\u8FC7", "This revision has already been applied"), 409, "revision_not_pending");
  let params = revisionParams(row), affectedIds = params.affected_episodes.map((a) => a.episode_id), b = body6 && typeof body6 == "object" ? body6 : {}, selected = affectedIds;
  if (b.episode_ids !== void 0 && b.episode_ids !== null) {
    if (!Array.isArray(b.episode_ids) || !b.episode_ids.every((v10) => Number.isInteger(v10)))
      throw new TextPipelineError(tr8(lang, "episode_ids \u5FC5\u987B\u662F\u6574\u6570\u6570\u7EC4", "episode_ids must be an array of integers"), 400, "invalid_episodes");
    let outside2 = b.episode_ids.filter((id) => !affectedIds.includes(id));
    if (outside2.length)
      throw new TextPipelineError(tr8(lang, "\u53EA\u80FD\u9009\u62E9\u6539\u52A8\u6E05\u5355\u91CC\u7684\u96C6", "Only episodes listed in the revision can be selected"), 400, "not_in_revision", outside2.map(String));
    selected = affectedIds.filter((id) => b.episode_ids.includes(id));
  }
  let episodes2 = new Map(liveEpisodes4(dramaId).map((ep2) => [ep2.id, ep2])), missing = selected.filter((id) => !episodes2.has(id));
  if (missing.length)
    throw new TextPipelineError(tr8(lang, "\u6539\u52A8\u6E05\u5355\u91CC\u6709\u96C6\u5DF2\u88AB\u5220\u9664\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u6539\u52A8", "Some listed episodes were deleted; run the revision again"), 409, "revision_outdated", missing.map(String));
  let locked = selected.filter((id) => isEpisodeLocked(episodes2.get(id)));
  if (locked.length)
    throw new TextPipelineError(
      tr8(lang, "\u5DF2\u9501\u5B9A\u7684\u96C6\u53EA\u4F5C\u8854\u63A5\u53C2\u7167\uFF0C\u4E0D\u80FD\u4FEE\u6539\uFF1B\u8BF7\u53D6\u6D88\u9009\u62E9\u8FD9\u4E9B\u96C6", "Locked episodes are reference only and cannot be changed; deselect them"),
      409,
      "episode_locked",
      locked.map((id) => String(episodes2.get(id).episodeNumber)),
      { episode_ids: locked }
    );
  let jobBody = {
    type: "rewrite",
    episode_ids: selected,
    include_user_authored: b.include_user_authored === !0,
    concurrency: b.concurrency ?? null,
    model: b.model ?? null,
    config_id: b.config_id ?? null
  };
  if (selected.length) {
    assertNoActiveJob(dramaId, lang), assertNoPlanningRun(dramaId, lang);
    let { process: process3, skipped } = selectTextJobEpisodes(dramaId, normalizeTextJobRequest(jobBody, lang), lang);
    if (!process3.length)
      throw new TextPipelineError(
        tr8(lang, "\u9009\u4E2D\u7684\u96C6\u90FD\u4F1A\u88AB\u8DF3\u8FC7\uFF08\u5982\u624B\u52A8\u4FEE\u6539\u8FC7\u7684\u5267\u672C\uFF09\uFF0C\u8BF7\u52FE\u9009\u300C\u5305\u62EC\u624B\u52A8\u4FEE\u6539\u7684\u96C6\u300D\u6216\u8C03\u6574\u9009\u62E9", "Every selected episode would be skipped (e.g. hand-edited scripts); include user-authored episodes or change the selection"),
        409,
        "nothing_to_process",
        [],
        { skipped: skipped.map((s) => ({ ...brief(s.episode), reason: s.reason })) }
      );
  }
  let merged = mergeBiblePatch(readStoryBible(dramaId), params.bible_patch, lang);
  if (!merged.ok)
    throw new TextPipelineError(tr8(lang, "\u8BBE\u5B9A\u8865\u4E01\u4E0E\u5F53\u524D\u5168\u5267\u8BBE\u5B9A\u4E0D\u518D\u517C\u5BB9\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u6539\u52A8", "The bible patch no longer fits the current story bible; run the revision again"), 409, "bible_patch_invalid", merged.errors);
  merged.changed && merged.bible && saveStoryBible(dramaId, merged.bible), invalidateTextContext(dramaId);
  let job = null;
  if (selected.length) {
    let instructions2 = Object.fromEntries(params.affected_episodes.filter((a) => selected.includes(a.episode_id)).map((a) => [String(a.episode_id), a.change]));
    job = createTextJob(dramaId, jobBody, { instructions: instructions2, revision_id: row.id });
  }
  let applied = markRevisionApplied(row, job?.id ?? null, selected);
  return { revision: revisionView(applied), bible_updated: merged.changed, job };
}
function dramaTextStatus(dramaId) {
  let lang = currentLang();
  getDrama(dramaId, lang);
  let episodes2 = liveEpisodes4(dramaId), counts = /* @__PURE__ */ new Map();
  if (episodes2.length)
    for (let sb2 of db.select({ episodeId: schema_exports.storyboards.episodeId, deletedAt: schema_exports.storyboards.deletedAt }).from(schema_exports.storyboards).where(inArray(schema_exports.storyboards.episodeId, episodes2.map((e10) => e10.id))).all())
      sb2.deletedAt || counts.set(sb2.episodeId, (counts.get(sb2.episodeId) || 0) + 1);
  let active = activeJobOf(dramaId);
  return {
    drama_id: dramaId,
    shared_context: describeSharedContext(dramaId, "script_rewriter", lang),
    has_story_bible: !!readStoryBible(dramaId),
    active_job_id: active?.id ?? null,
    episodes: episodes2.map((ep2) => ({
      episode_id: ep2.id,
      episode_number: ep2.episodeNumber,
      title: ep2.title,
      locked: isEpisodeLocked(ep2),
      has_source: !!ep2.content?.trim(),
      has_script: !!ep2.scriptContent?.trim(),
      script_source: ep2.scriptSource,
      script_stale: isScriptStale(ep2),
      storyboard_source: ep2.storyboardSource,
      storyboard_count: counts.get(ep2.id) || 0
    }))
  };
}

export { ACTIVE_STATUSES, AGENT_OF, DEFAULT_TEXT_JOB_CONCURRENCY, MAX_JOB_INSTRUCTION_CHARS, MAX_TEXT_JOB_CONCURRENCY, MIN_TEXT_JOB_CONCURRENCY, TEXT_JOB_CONCURRENCY_KEY, TEXT_JOB_MAX_ATTEMPTS, TEXT_JOB_TYPES, activeJobForEpisode, activeJobOf, activeJobs, applyGlobalRevision, assertEpisodeNotInActiveJob, assertNoActiveJob, assertNoPlanningRun, assertPlanningAllowed, blockingTextJobOf, brief, cancelTextJob, createTextJob, currentLang, describeTextProvider, dramaTextStatus, estimateTextJob, executeTextJobItem, getTextJob, getTextJobConcurrency, insertJob, itemCounts, jobItems, latestJobOf, listTextJobs, liveEpisodes4, loadJob, noRetry, normalizeTextJobRequest, parseConcurrency, parseParams2, processItem, recoverInterruptedTextJobs, resolveEstimateReasoningEffort, resumeTextJob, runExclusivePlanning, runJob, selectTextJobEpisodes, setTextJobConcurrency, skipReasonFor, skipReasonFromError, startJob, supersedeInterruptedJobs, syncJobCounters, textJobChannelKey, textJobRuntime, textJobView, tr8, updateItem };
