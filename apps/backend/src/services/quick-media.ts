// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { quickSessionScope } from "../integration/platform-session";
import { getContentLanguage } from "./app-settings";
import { polishShotPrompt } from "./director";
import { generateImage, generateVideo } from "./generation";
import { getImageBatchConcurrency } from "./image-concurrency";
import { MEDIA_CREATION_ENABLED, MEDIA_RETIRED_MESSAGE } from "./media-retired";
import { polishImagePrompt } from "./image-polish";
import { appendStageReferenceHint, resolveQuickStageReference } from "./stage-reference";
import { STAGE_SOURCE, planShotSend } from "../utils/flow/send-plan";
import { clampToList, resolveImageCapabilities, resolveVideoCapabilities } from "../utils/media-capabilities";
import { planExportNames } from "../utils/media-filename";
import { DATA_ROOT, STORAGE_ROOT } from "../utils/paths";
import { now } from "../utils/response";

import fs13 from "node:fs";
import fsp2 from "node:fs/promises";
import path14 from "node:path";
import { and, eq, inArray, isNull } from "drizzle-orm";

/* ---- */


/* ---- */

var toPosInt = (v10) => {
  let n = Number(v10);
  return Number.isInteger(n) && n > 0 ? n : void 0;
};
function resolveQuickMediaParams(mode, body6, configSettings) {
  let refs = Array.isArray(body6.reference_images) ? body6.reference_images.filter((x2) => typeof x2 == "string" && x2.length > 0) : [];
  if (mode === "image") {
    let caps2 = resolveImageCapabilities(configSettings);
    return {
      mode,
      ratio: clampToList(body6.ratio, caps2.aspect_ratios, "16:9") ?? "16:9",
      count: Math.min(Math.max(toPosInt(body6.count) ?? 1, 1), caps2.max_count),
      duration: 0,
      resolution: clampToList(body6.resolution, caps2.resolutions, caps2.default_resolution),
      quality: clampToList(body6.quality, caps2.qualities, caps2.default_quality),
      generate_audio: !1,
      ...stageFields("image", refs.slice(0, caps2.max_refs), body6.stage_reference_url, !0)
    };
  }
  let caps = resolveVideoCapabilities(configSettings);
  return {
    mode,
    ratio: clampToList(body6.ratio, caps.aspect_ratios, "16:9") ?? "16:9",
    count: 1,
    duration: clampToList(toPosInt(body6.duration), caps.durations, caps.default_duration) ?? caps.default_duration,
    resolution: clampToList(body6.resolution, caps.resolutions, caps.default_resolution),
    quality: null,
    generate_audio: caps.audio && body6.generate_audio === !0,
    ...videoRefFields(refs.slice(0, caps.max_refs), body6.stage_reference_url, caps)
  };
}
function videoRefFields(refs, stageReferenceUrl, caps) {
  let stage = typeof stageReferenceUrl == "string" && stageReferenceUrl && refs.includes(stageReferenceUrl) ? stageReferenceUrl : null, plan = planShotSend({
    media: "video",
    wired: [],
    panelRefs: refs.map((url2) => ({ url: url2, source: url2 === stage ? STAGE_SOURCE : "upload" })),
    caps: { maxRefs: caps.max_refs, referenceImages: caps.reference_images, lastFrame: caps.last_frame }
  }), stageSent = !!stage && plan.imageUrls.includes(stage), withheld = plan.dropped.some((d) => d.skip === "reference_needs_first_frame");
  return {
    reference_images: plan.imageUrls,
    stage_reference_url: stageSent ? stage : null,
    ...stage && !stageSent ? { stage_reference_skipped: !0 } : {},
    ...plan.imageRoles.length ? { image_roles: plan.imageRoles } : {},
    ...withheld ? { refs_withheld: "reference_needs_first_frame" } : {}
  };
}
function stageFields(mode, refs, stageReferenceUrl, supportsReferenceImages) {
  let r = resolveQuickStageReference({ mode, refs, stageReferenceUrl, supportsReferenceImages });
  return {
    reference_images: r.referenceImages,
    stage_reference_url: r.stageReferenceUrl,
    ...r.skipped ? { stage_reference_skipped: !0 } : {}
  };
}
async function submitQuickMediaTask(job) {
  let refs = job.params.reference_images, prompt = job.params.stage_reference_url && refs.includes(job.params.stage_reference_url) ? appendStageReferenceHint(job.prompt, getContentLanguage()) : job.prompt;
  return job.mode === "image" ? generateImage({
    prompt,
    model: job.model,
    requireSelectedModel: !0,
    aspectRatio: job.params.ratio,
    resolution: job.params.resolution,
    quality: job.params.quality,
    referenceImages: refs.length > 0 ? refs : void 0,
    configId: job.configId
  }) : generateVideo({
    prompt,
    model: job.model,
    aspectRatio: job.params.ratio,
    duration: job.params.duration,
    ...job.params.resolution ? { resolution: job.params.resolution } : {},
    ...job.params.generate_audio ? { generateAudio: !0 } : {},
    referenceImageUrls: refs.length > 0 ? refs : void 0,
    // 每张图在上游的角色；适配器只在模型声明了参考图 / 尾帧时才发出去
    imageRoles: refs.length > 0 && job.params.image_roles?.length === refs.length ? job.params.image_roles : void 0,
    configId: job.configId
  });
}
async function polishQuickPrompt(mode, text9, opts) {
  return mode === "video" ? polishShotPrompt(text9, {}, "simple", opts) : polishImagePrompt(text9, null, opts);
}
var pendingJobs = [], inFlight = 0, pollIntervalMs = 800;
function parseParams3(raw2) {
  if (!raw2) return {};
  try {
    let v10 = JSON.parse(raw2);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    return {};
  }
}
async function patchMessageParams(messageId, patch) {
  let [row] = await db.select({ params: schema_exports.quickMessages.params }).from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, messageId)), next = { ...parseParams3(row?.params), ...patch };
  for (let k2 of Object.keys(next)) next[k2] === void 0 && delete next[k2];
  await db.update(schema_exports.quickMessages).set({ params: JSON.stringify(next), updatedAt: now() }).where(eq(schema_exports.quickMessages.id, messageId));
}
async function failMessage(messageId, error48) {
  await db.update(schema_exports.quickMessages).set({ status: "failed", error: error48, updatedAt: now() }).where(eq(schema_exports.quickMessages.id, messageId)), await patchMessageParams(messageId, { queued: void 0, polishing: void 0 });
}
async function waitForTask(taskId) {
  let deadline = Date.now() + 18e5;
  for (; Date.now() < deadline; ) {
    await new Promise((r) => setTimeout(r, pollIntervalMs));
    let [task] = await db.select({ status: schema_exports.sysTask.status }).from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, taskId));
    if (!task || task.status === "completed" || task.status === "failed") return;
  }
}
async function runJob2(job) {
  try {
    await runJobInner(job);
  } finally {
    if (job.onSettled)
      try {
        await job.onSettled();
      } catch (err) {
        console.error("[quick-media] onSettled error:", err);
      }
  }
}
async function runJobInner(job) {
  let [session] = await db.select({ id: schema_exports.quickSessions.id }).from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, job.sessionId), isNull(schema_exports.quickSessions.deletedAt))), [msg] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, job.messageId));
  if (!session || !msg || msg.status !== "processing") return;
  let prompt = job.prompt;
  try {
    if (job.polish) {
      await patchMessageParams(job.messageId, { queued: void 0, polishing: !0 });
      try {
        let { polished } = await polishQuickPrompt(job.mode, job.prompt, { sessionScope: quickSessionScope(job.sessionId) });
        prompt = polished, await patchMessageParams(job.messageId, { polishing: void 0, polished_prompt: polished });
      } catch (err) {
        await patchMessageParams(job.messageId, {
          polishing: void 0,
          polish_error: err instanceof Error ? err.message : String(err)
        });
      }
    } else
      await patchMessageParams(job.messageId, { queued: void 0 });
    let taskId = await submitQuickMediaTask({ ...job, prompt });
    await db.update(schema_exports.quickMessages).set({ taskId, updatedAt: now() }).where(eq(schema_exports.quickMessages.id, job.messageId)), await waitForTask(taskId);
  } catch (err) {
    await failMessage(job.messageId, err instanceof Error ? err.message : String(err));
  }
}
function dispatch() {
  if (!MEDIA_CREATION_ENABLED) return;
  let max3 = getImageBatchConcurrency();
  for (; pendingJobs.length > 0 && inFlight < max3; ) {
    let job = pendingJobs.shift();
    inFlight++, runJob2(job).catch((err) => console.error("[quick-media] job error:", err)).finally(() => {
      inFlight--, dispatch();
    });
  }
}
function enqueueQuickMediaJobs(jobs) {
  if (!MEDIA_CREATION_ENABLED) {
    // Media creation is retired: a job that reaches the queue (e.g. a workflow dependent released
    // after restart) is marked failed instead of being dispatched.
    for (let job of jobs)
      failMessage(job.messageId, MEDIA_RETIRED_MESSAGE).catch((err) => console.error("[quick-media] retire job error:", err));
    return;
  }
  pendingJobs.push(...jobs), dispatch();
}
function toAbsPath2(relativePath) {
  return path14.isAbsolute(relativePath) ? relativePath : relativePath.startsWith("static/") ? path14.join(DATA_ROOT, relativePath) : path14.join(STORAGE_ROOT, relativePath);
}
function resolveMediaAbsPath(mediaUrl) {
  if (!mediaUrl) return null;
  let abs = path14.resolve(toAbsPath2(mediaUrl.replace(/^\/+/, ""))), root2 = path14.resolve(DATA_ROOT), storage = path14.resolve(STORAGE_ROOT), inside2 = (base7) => abs === base7 || abs.startsWith(base7 + path14.sep);
  return !inside2(root2) && !inside2(storage) ? null : fs13.existsSync(abs) ? abs : null;
}
async function exportQuickMedia(sessionId2, messageIds, targetDir) {
  let dir = path14.resolve(targetDir), stat3 = await fsp2.stat(dir).catch(() => null);
  if (!stat3 || !stat3.isDirectory()) throw new Error("\u76EE\u6807\u6587\u4EF6\u5939\u4E0D\u5B58\u5728");
  let rows = messageIds.length > 0 ? await db.select().from(schema_exports.quickMessages).where(and(eq(schema_exports.quickMessages.sessionId, sessionId2), inArray(schema_exports.quickMessages.id, messageIds))) : [], byId = new Map(rows.map((r) => [r.id, r])), result2 = { exported: [], failed: [], target_dir: dir }, sources = [];
  for (let id of [...new Set(messageIds)]) {
    let row = byId.get(id);
    if (!row || row.kind === "text") {
      result2.failed.push({ message_id: id, error: "\u4E0D\u662F\u56FE\u7247\u6216\u89C6\u9891" });
      continue;
    }
    let abs = resolveMediaAbsPath(row.mediaUrl);
    if (!abs) {
      result2.failed.push({ message_id: id, error: "\u6587\u4EF6\u4E0D\u5B58\u5728" });
      continue;
    }
    sources.push({ id, createdAt: row.createdAt, model: row.model, url: abs, kind: row.kind, abs });
  }
  let taken = new Set((await fsp2.readdir(dir).catch(() => [])).map((name40) => name40.toLowerCase()));
  for (let { item, name: name40 } of planExportNames(sources, taken))
    try {
      let target = path14.join(dir, name40);
      await fsp2.copyFile(item.abs, target, fs13.constants.COPYFILE_EXCL), result2.exported.push({ message_id: item.id, file: target });
    } catch (err) {
      result2.failed.push({ message_id: item.id, error: err instanceof Error ? err.message : String(err) });
    }
  return result2;
}

export { dispatch, enqueueQuickMediaJobs, exportQuickMedia, failMessage, inFlight, parseParams3, patchMessageParams, pendingJobs, polishQuickPrompt, pollIntervalMs, resolveMediaAbsPath, resolveQuickMediaParams, runJob2, runJobInner, stageFields, submitQuickMediaTask, toAbsPath2, toPosInt, videoRefFields, waitForTask };
