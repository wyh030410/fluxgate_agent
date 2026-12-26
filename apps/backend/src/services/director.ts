// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createTextModel } from "../agents/index";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getActiveConfig } from "./ai";
import { recoverImageTake, settleImageTake } from "./director-image";
import { onTaskCompletion } from "./generation";
import { runAgentStream } from "./live-stream";
import { UNSUPPORTED_TEXT_REASONING_TASKS, getTextReasoningEffort, idleTimeoutMsForEffort } from "./reasoning-effort";
import { now } from "../utils/response";
import { measureVideoSeconds } from "../utils/video-duration";
import { extractVideoLastFrame } from "../utils/video-frames";
import { posterPathFor } from "../utils/video-poster";
import { asc, eq } from "drizzle-orm";
import { Agent } from "../agents/framework";

/* ---- */



/* ---- */
async function isImageTake(shotId) {
  let [shot] = await db.select({ media: schema_exports.directorShots.media }).from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, shotId));
  return shot?.media === "image";
}
onTaskCompletion(async (sysTaskId, result2) => {
  let [take] = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.taskId, sysTaskId));
  if (take) {
    if (await isImageTake(take.shotId)) {
      await settleImageTake(take.id);
      return;
    }
    if (result2.success && result2.localPath) {
      let lastFrameUrl = await extractVideoLastFrame(result2.localPath), posterUrl = posterPathFor(result2.localPath);
      await db.update(schema_exports.directorTakes).set({
        status: "completed",
        videoUrl: result2.localPath,
        posterUrl,
        lastFrameUrl: lastFrameUrl ?? void 0,
        duration: await measureVideoSeconds(result2.localPath),
        updatedAt: now()
      }).where(eq(schema_exports.directorTakes.id, take.id));
      let [shot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, take.shotId));
      shot && !shot.selectedTakeId && await db.update(schema_exports.directorShots).set({
        selectedTakeId: take.id,
        updatedAt: now()
      }).where(eq(schema_exports.directorShots.id, take.shotId));
    } else
      await db.update(schema_exports.directorTakes).set({
        status: "failed",
        error: result2.error ?? "\u751F\u6210\u5931\u8D25",
        updatedAt: now()
      }).where(eq(schema_exports.directorTakes.id, take.id));
  }
});
async function resumeDirectorTakes() {
  let processingTakes = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.status, "processing"));
  for (let take of processingTakes) {
    if (await isImageTake(take.shotId)) {
      await recoverImageTake(take.id);
      continue;
    }
    if (!take.taskId) {
      await db.update(schema_exports.directorTakes).set({ status: "failed", error: "\u670D\u52A1\u91CD\u542F\uFF0C\u4EFB\u52A1\u4E2D\u65AD", updatedAt: now() }).where(eq(schema_exports.directorTakes.id, take.id));
      continue;
    }
    let [sysTask2] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, take.taskId));
    if (!sysTask2)
      await db.update(schema_exports.directorTakes).set({ status: "failed", error: "\u4EFB\u52A1\u8BB0\u5F55\u4E0D\u5B58\u5728", updatedAt: now() }).where(eq(schema_exports.directorTakes.id, take.id));
    else if (sysTask2.status === "completed" && sysTask2.localPath) {
      let lastFrameUrl = await extractVideoLastFrame(sysTask2.localPath), posterUrl = posterPathFor(sysTask2.localPath);
      await db.update(schema_exports.directorTakes).set({
        status: "completed",
        videoUrl: sysTask2.localPath,
        posterUrl,
        lastFrameUrl: lastFrameUrl ?? void 0,
        duration: await measureVideoSeconds(sysTask2.localPath),
        updatedAt: now()
      }).where(eq(schema_exports.directorTakes.id, take.id));
      let [shot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, take.shotId));
      shot && !shot.selectedTakeId && await db.update(schema_exports.directorShots).set({ selectedTakeId: take.id, updatedAt: now() }).where(eq(schema_exports.directorShots.id, take.shotId));
    } else sysTask2.status === "failed" && await db.update(schema_exports.directorTakes).set({
      status: "failed",
      error: sysTask2.errorMsg ?? "\u751F\u6210\u5931\u8D25",
      updatedAt: now()
    }).where(eq(schema_exports.directorTakes.id, take.id));
  }
  let pendingTakes = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.status, "pending"));
  for (let take of pendingTakes)
    await isImageTake(take.shotId) && await recoverImageTake(take.id);
  backfillTakeDurations().catch((err) => console.warn("[director] \u8865\u91CF\u6210\u7247\u65F6\u957F\u5931\u8D25:", err.message));
}
async function backfillTakeDurations() {
  let rows = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.status, "completed")), filled = 0;
  for (let take of rows) {
    if (take.duration != null || !take.videoUrl) continue;
    let seconds = await measureVideoSeconds(take.videoUrl);
    seconds != null && (await db.update(schema_exports.directorTakes).set({ duration: seconds }).where(eq(schema_exports.directorTakes.id, take.id)), filled++);
  }
  return filled;
}
async function generateShotCode(projectId, sceneId) {
  let scenes2 = await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.projectId, projectId)).orderBy(asc(schema_exports.directorScenes.id)), sceneIdx = scenes2.findIndex((s) => s.id === sceneId), sceneNum = sceneIdx >= 0 ? sceneIdx + 1 : scenes2.length + 1, shotNum = (await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.sceneId, sceneId)).orderBy(asc(schema_exports.directorShots.id))).length + 1;
  return `SC${String(sceneNum).padStart(2, "0")}\xB7SH${String(shotNum).padStart(2, "0")}`;
}
function promptStyleOf(settings) {
  let v10 = settings;
  if (typeof v10 == "string")
    try {
      v10 = JSON.parse(v10);
    } catch {
      v10 = null;
    }
  return v10 && typeof v10 == "object" && v10.video_prompt_style === "refined" ? "refined" : "simple";
}
function paramLines(params) {
  let parts = [];
  return params.shotType && parts.push(`\u666F\u522B\uFF1A${params.shotType}`), params.movement && parts.push(`\u955C\u5934\u8FD0\u52A8\uFF1A${params.movement}`), params.lighting && parts.push(`\u5149\u7EBF\u6C1B\u56F4\uFF1A${params.lighting}`), params.style && parts.push(`\u753B\u9762\u98CE\u683C\uFF1A${params.style}`), params.composition && parts.push(`\u6784\u56FE\uFF1A${params.composition}`), parts;
}
var POLISH_SIMPLE = "\u4F60\u662F\u4E00\u540D\u4E13\u4E1A\u7684\u89C6\u9891\u63D0\u793A\u8BCD\u4F18\u5316\u5E08\u3002\u8BF7\u5C06\u7528\u6237\u7684\u89C6\u9891\u63CF\u8FF0\u6DA6\u8272\u6210\u9002\u5408\u89C6\u9891\u751F\u6210\u6A21\u578B\u7684\u9AD8\u8D28\u91CF\u82F1\u6587\u63D0\u793A\u8BCD\uFF08\u5373\u4F7F\u8F93\u5165\u662F\u4E2D\u6587\uFF0C\u4E5F\u8F93\u51FA\u82F1\u6587\uFF09\u3002\u8981\u6C42\uFF1A\u753B\u9762\u63CF\u8FF0\u5177\u4F53\u3001\u955C\u5934\u8BED\u8A00\u4E13\u4E1A\u3001\u98CE\u683C\u9C9C\u660E\u3002\u53EA\u8F93\u51FA\u6DA6\u8272\u540E\u7684\u63D0\u793A\u8BCD\uFF0C\u4E0D\u52A0\u4EFB\u4F55\u89E3\u91CA\u3002", POLISH_REFINED = `\u4F60\u662F\u4E00\u540D\u4E13\u4E1A\u7684\u89C6\u9891\u63D0\u793A\u8BCD\u7F16\u5199\u5E08\uFF0C\u4E3A\u5355\u4E2A\u955C\u5934\uFF08\u4E00\u6BB5\u51E0\u79D2\u7684\u89C6\u9891\uFF09\u5199\u5206\u6BB5\u63D0\u793A\u8BCD\u3002\u7528\u4E0E\u7528\u6237\u8F93\u5165\u76F8\u540C\u7684\u8BED\u8A00\u8F93\u51FA\uFF08\u4E2D\u6587\u8F93\u5165\u5C31\u8F93\u51FA\u4E2D\u6587\uFF09\u3002
\u53EA\u8F93\u51FA\u63D0\u793A\u8BCD\u672C\u8EAB\uFF0C\u4E0D\u52A0\u89E3\u91CA\uFF0C\u4E25\u683C\u6309\u4E0B\u9762\u7684\u5206\u6BB5\uFF08\u6CA1\u6709\u5185\u5BB9\u7684\u6BB5\u53EF\u4EE5\u7701\u7565\uFF0C\u4F46\u3010\u955C\u5934\u3011\u4E0E\u3010\u7EA6\u675F\u3011\u5FC5\u987B\u6709\uFF09\uFF1A
\u3010\u955C\u5934\u3011\u666F\u522B\u3001\u89D2\u5EA6\u3001\u8FD0\u955C\uFF08\u8FD0\u955C\u8981\u6709\u7406\u7531\uFF1A\u8DDF\u968F\u3001\u63A8\u8FD1\u6216\u62C9\u8FDC\uFF1B\u6CA1\u6709\u7406\u7531\u5C31\u5199\u56FA\u5B9A\u955C\u5934\uFF09
\u3010\u753B\u9762\u3011\u6309\u5148\u540E\u987A\u5E8F\u5199\u6E05\u8C01\u5728\u505A\u4EC0\u4E48\uFF1A\u5148\u2026\u2026\uFF0C\u4E00\u4E24\u79D2\u540E\u2026\u2026\u624D\u2026\u2026\uFF1B\u4EBA\u7269\u4F4D\u7F6E\u4E00\u5F8B\u7528\u300C\u753B\u9762\u5DE6\u4FA7 / \u53F3\u4FA7 / \u4E2D\u95F4\u300D\uFF1B\u5199\u6E05\u6570\u91CF\uFF08\u4E24\u4E2A\u4EBA\u3001\u4E00\u53EA\u676F\u5B50\uFF09\uFF1B\u8868\u60C5\u5199\u51FA\u539F\u56E0\u548C\u624B\u7684\u4F4D\u7F6E\uFF1B\u6574\u4E2A\u955C\u5934\u6700\u591A\u4E00\u4E24\u4E2A\u4E3B\u52A8\u4F5C
\u3010\u58F0\u97F3\u3011\u53EA\u5217\u9700\u8981\u7684\u58F0\u97F3\uFF1A\u53F0\u8BCD\uFF08\u5199\u660E\u8C01\u8BF4\uFF09\u3001\u73AF\u5883\u97F3\u3001\u97F3\u6548\uFF1B\u4E0D\u8BF4\u8BDD\u7684\u4EBA\u5634\u4E0D\u52A8
\u3010\u7EA6\u675F\u3011\u753B\u9762\u91CC\u53EA\u6709\u4E0A\u9762\u5199\u5230\u7684\u4EBA\u7269\u548C\u7269\u4F53\uFF0C\u6570\u91CF\u4E0D\u53D8\uFF1B\u753B\u9762\u5185\u65E0\u6587\u5B57\u3001\u5B57\u5E55\u3001\u6C34\u5370\uFF1B\u4EBA\u7269\u5916\u89C2\u4FDD\u6301\u4E00\u81F4
\u5199\u6CD5\u8981\u6C42\uFF1A\u5C3D\u91CF\u7528\u6B63\u9762\u8BF4\u6CD5\u63CF\u8FF0\u8981\u7684\u753B\u9762\uFF0C\u5C11\u7528\u300C\u4E0D\u8981\u300D\u300C\u7981\u6B62\u300D\uFF08\u3010\u7EA6\u675F\u3011\u6BB5\u9664\u5916\uFF09\uFF1B\u4E0D\u5F15\u5165\u7528\u6237\u6CA1\u5199\u7684\u65B0\u60C5\u8282\uFF1B\u4E0D\u5199\u753B\u98CE\u957F\u4E32\u4FEE\u9970\u8BCD\uFF1B\u5168\u6587\u4E0D\u8D85\u8FC7 400 \u5B57\u3002`;
async function assertDirectorPolishConfig() {
  let config2 = await getActiveConfig("text");
  if (!config2) throw new Error("\u672A\u914D\u7F6E\u6587\u672C\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528\u6587\u672C AI \u670D\u52A1");
  return config2;
}
async function polishShotPrompt(prompt, params, style = "simple", opts) {
  let paramParts = paramLines(params), context2 = paramParts.length ? `
\u9644\u52A0\u53C2\u6570\uFF1A${paramParts.join("\uFF0C")}` : "", config2 = await assertDirectorPolishConfig(), effort = UNSUPPORTED_TEXT_REASONING_TASKS.includes("shot_prompt_polisher") ? "off" : getTextReasoningEffort(), agent = new Agent({
    id: "shot_prompt_polisher",
    name: "shot_prompt_polisher",
    instructions: style === "refined" ? POLISH_REFINED : POLISH_SIMPLE,
    model: createTextModel(config2, config2.model, void 0, { effort, hasTools: !1, sessionScope: opts?.sessionScope })
  }), ask = style === "refined" ? `\u8BF7\u628A\u4E0B\u9762\u7684\u955C\u5934\u63CF\u8FF0\u5199\u6210\u5206\u6BB5\u63D0\u793A\u8BCD${context2}\uFF1A

${prompt}` : `\u8BF7\u6DA6\u8272\u4EE5\u4E0B\u89C6\u9891\u955C\u5934\u63CF\u8FF0${context2}\uFF1A

${prompt}`, ceilingMs = effort === "off" ? 6e4 : idleTimeoutMsForEffort(effort) + 6e4, timeoutSignal = AbortSignal.timeout(ceilingMs), abortSignal = opts?.abortSignal ? AbortSignal.any([timeoutSignal, opts.abortSignal]) : timeoutSignal, content = (opts?.live ? await runAgentStream({
    agent,
    agentName: "shot_prompt_polisher",
    messages: [{ role: "user", content: ask }],
    abortSignal,
    reasoningEffort: effort,
    live: { ...opts.live, proseMode: "text-only" }
  }) : await agent.generate(
    [{ role: "user", content: ask }],
    { abortSignal }
  ))?.text?.trim();
  if (!content) throw new Error("\u6587\u672C\u6A21\u578B\u672A\u8FD4\u56DE\u6709\u6548\u7ED3\u679C");
  return { polished: content, model: config2.model };
}
function buildFinalPrompt(prompt, params, style = "simple", hasFirstFrame = !1) {
  let FIXED_MOVEMENTS = /* @__PURE__ */ new Set(["\u9759\u6B62", "\u56FA\u5B9A"]), isFixed = !!params.movement && FIXED_MOVEMENTS.has(params.movement);
  if (style !== "refined") {
    let parts = [prompt.trim(), ...paramLines(params)];
    return isFixed && parts.push("\u5168\u7A0B\u56FA\u5B9A\u673A\u4F4D\uFF0C\u4E0D\u63A8\u62C9\u6447\u79FB\u53D8\u7126"), hasFirstFrame && parts.push("\u4EE5\u53C2\u8003\u56FE\u4E3A\u9996\u5E27\uFF0C\u4FDD\u6301\u539F\u6709\u6784\u56FE\u3001\u89C6\u89D2\u3001\u4EBA\u7269\u6BD4\u4F8B\u4E0E\u5916\u89C2"), parts.filter(Boolean).join("\uFF0C");
  }
  let text9 = prompt.trim(), camera = [params.shotType, params.movement].filter(Boolean).join("\uFF0C"), look = [
    params.lighting ? `\u5149\u7EBF\u6C1B\u56F4\uFF1A${params.lighting}` : "",
    params.composition ? `\u6784\u56FE\uFF1A${params.composition}` : "",
    params.style ? `\u753B\u9762\u98CE\u683C\uFF1A${params.style}` : ""
  ].filter(Boolean).join("\uFF1B"), constraint = `\u3010\u7EA6\u675F\u3011\u753B\u9762\u91CC\u53EA\u6709\u4E0A\u9762\u5199\u5230\u7684\u4EBA\u7269\u548C\u7269\u4F53\uFF0C\u6570\u91CF\u4E0D\u53D8\uFF1B\u753B\u9762\u5185\u65E0\u6587\u5B57\u3001\u5B57\u5E55\u3001\u6C34\u5370\uFF1B\u4EBA\u7269\u5916\u89C2\u4FDD\u6301\u4E00\u81F4${isFixed ? "\uFF1B\u5168\u7A0B\u56FA\u5B9A\u673A\u4F4D\uFF0C\u4E0D\u63A8\u62C9\u6447\u79FB\u53D8\u7126" : ""}\u3002`, structured = /【(镜头|画面)[】｜|]/.test(text9), lines = [];
  return hasFirstFrame && lines.push("\u4EE5\u53C2\u8003\u56FE\u4E3A\u9996\u5E27\uFF0C\u4FDD\u6301\u539F\u6709\u6784\u56FE\u3001\u89C6\u89D2\u3001\u4EBA\u7269\u6BD4\u4F8B\u4E0E\u5916\u89C2"), structured ? (camera && !/【镜头/.test(text9) && lines.push(`\u3010\u955C\u5934\u3011${camera}`), lines.push(text9), look && !/光线氛围|构图|画面风格/.test(text9) && lines.push(`\u3010\u753B\u9762\u8865\u5145\u3011${look}`), /【约束】/.test(text9) ? isFixed && !/全程固定机位/.test(text9) && lines.push("\u5168\u7A0B\u56FA\u5B9A\u673A\u4F4D\uFF0C\u4E0D\u63A8\u62C9\u6447\u79FB\u53D8\u7126") : lines.push(constraint)) : (camera && lines.push(`\u3010\u955C\u5934\u3011${camera}`), lines.push(`\u3010\u753B\u9762\u3011${[text9, look].filter(Boolean).join("\u3002")}`), lines.push(constraint)), lines.join(`
`);
}

export { POLISH_REFINED, POLISH_SIMPLE, assertDirectorPolishConfig, backfillTakeDurations, buildFinalPrompt, generateShotCode, isImageTake, paramLines, polishShotPrompt, promptStyleOf, resumeDirectorTakes };
