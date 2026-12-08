// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getActiveConfig, getConfigById } from "./ai";
import { enqueueQuickMediaJobs, resolveMediaAbsPath, resolveQuickMediaParams } from "./quick-media";
import { resolveImageCapabilities } from "../utils/media-capabilities";
import { now } from "../utils/response";
import { sessionId } from "../workbench/orchestrator/mcp";
import { and, eq, isNull } from "drizzle-orm";

var QUICK_WORKFLOW_KINDS = ["ecom", "outfit"];
function isQuickWorkflowKind(v10) {
  return typeof v10 == "string" && QUICK_WORKFLOW_KINDS.includes(v10);
}
var MAX_WORKFLOW_JOBS = 12, MAX_WORKFLOW_DRAFT_BYTES = 256 * 1024, MAX_PROMPT_CHARS = 8e3, MAX_ANCHOR_NOTE_CHARS = 500, MAX_SLOT_LABEL_CHARS = 24, SLOT_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/, RUN_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/, WORKFLOW_ERRORS = {
  anchorFailed: "\u4E3B\u56FE\u6CA1\u6709\u751F\u6210\u6210\u529F\uFF0C\u8FD9\u5F20\u56FE\u6CA1\u6709\u63D0\u4EA4\uFF0C\u4E5F\u6CA1\u6709\u6263\u8D39",
  cancelled: "\u5DF2\u505C\u6B62\uFF0C\u8FD9\u5F20\u56FE\u6CA1\u6709\u63D0\u4EA4",
  anchorMissing: "\u8FD9\u4E00\u5957\u7684\u4E3B\u56FE\u5DF2\u7ECF\u4E0D\u5728\u4E86\uFF0C\u65E0\u6CD5\u4FDD\u6301\u5546\u54C1\u4E00\u81F4\uFF1B\u8BF7\u5148\u91CD\u65B0\u751F\u6210\u4E3B\u56FE\uFF0C\u6216\u91CD\u65B0\u751F\u6210\u6574\u5957",
  modelGone: "\u6240\u9009\u56FE\u7247\u6A21\u578B\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9",
  tierGone: "\u6240\u9009\u56FE\u7247\u6863\u4F4D\u5DF2\u4E0D\u5728\u6E05\u5355\u4E2D\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9",
  sessionGone: "\u4F1A\u8BDD\u5DF2\u5220\u9664"
}, WorkflowRequestError = class extends Error {
  status;
  constructor(message, status2 = 400) {
    super(message), this.name = "WorkflowRequestError", this.status = status2;
  }
};
function parseParams4(raw2) {
  if (!raw2) return {};
  try {
    let v10 = JSON.parse(raw2);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    return {};
  }
}
function isWorkflowMessageParams(raw2) {
  return isQuickWorkflowKind(parseParams4(raw2).workflow);
}
var str4 = (v10) => typeof v10 == "string" ? v10 : "", strList = (v10) => Array.isArray(v10) ? v10.filter((x2) => typeof x2 == "string" && x2.length > 0) : [];
async function patchParams(messageId, patch, extra = {}) {
  let [row] = await db.select({ params: schema_exports.quickMessages.params }).from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, messageId)), next = { ...parseParams4(row?.params), ...patch };
  for (let k2 of Object.keys(next)) next[k2] === void 0 && delete next[k2];
  await db.update(schema_exports.quickMessages).set({ ...extra, params: JSON.stringify(next), updatedAt: now() }).where(eq(schema_exports.quickMessages.id, messageId));
}
async function failUnsubmitted(messageId, error48, flag2) {
  await patchParams(
    messageId,
    { queued: void 0, waiting_anchor: void 0, anchor_image: void 0, [flag2]: !0 },
    { status: "failed", error: error48 }
  );
}
async function runMessages(sessionId2, runId) {
  return (await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, sessionId2))).map((row) => ({ row, params: parseParams4(row.params) })).filter((m) => m.params.run_id === runId && isQuickWorkflowKind(m.params.workflow)).sort((a, b) => a.row.id - b.row.id);
}
function parseWorkflowDraft(raw2) {
  if (!raw2) return null;
  try {
    let v10 = JSON.parse(raw2);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : null;
  } catch {
    return null;
  }
}
function serializeWorkflowDraft(draft) {
  if (!draft || typeof draft != "object" || Array.isArray(draft))
    throw new WorkflowRequestError("draft \u5FC5\u987B\u662F\u4E00\u4E2A\u5BF9\u8C61");
  let json3 = JSON.stringify(draft);
  if (Buffer.byteLength(json3, "utf8") > MAX_WORKFLOW_DRAFT_BYTES)
    throw new WorkflowRequestError("\u8349\u7A3F\u5185\u5BB9\u8FC7\u5927\uFF08\u4E0A\u9650 256 KB\uFF09");
  return json3;
}
var WORKFLOW_GROUP_META_KEYS = [
  "costume_key",
  "costume_title",
  "costume_thumb",
  "portrait_key",
  "portrait_title",
  "portrait_thumb",
  "pose_key",
  "pose_title",
  "pose_thumb"
], GROUP_KEY_RE = /^[A-Za-z0-9:_+-]{1,600}$/, GROUP_THUMB_RE = /^\/static(-asset|-thumb)?\/[^?#]{1,280}$/;
function parseGroupMeta(j10) {
  let out2 = {};
  for (let key of WORKFLOW_GROUP_META_KEYS) {
    let raw2 = j10[key];
    if (raw2 == null) continue;
    if (typeof raw2 != "string") throw new WorkflowRequestError(`${key} \u4E0D\u5408\u6CD5`);
    let value = raw2.trim();
    if (value)
      if (key.endsWith("_key")) {
        if (!GROUP_KEY_RE.test(value)) throw new WorkflowRequestError(`${key} \u4E0D\u5408\u6CD5`);
        out2[key] = value;
      } else if (key.endsWith("_thumb")) {
        if (!GROUP_THUMB_RE.test(value) || value.includes("..")) throw new WorkflowRequestError(`${key} \u4E0D\u5408\u6CD5`);
        out2[key] = value;
      } else
        out2[key] = value.replace(/\s+/g, " ").slice(0, 200);
  }
  return out2;
}
var MAX_ASSET_REFS = 8;
function parseAssetRefs(raw2) {
  if (raw2 == null) return [];
  if (!Array.isArray(raw2) || raw2.length > MAX_ASSET_REFS) throw new WorkflowRequestError("asset_refs \u4E0D\u5408\u6CD5");
  return raw2.map((item) => {
    let r = item && typeof item == "object" ? item : {}, title2 = str4(r.title).slice(0, 80);
    if (r.source === "library" && typeof r.library == "string" && /^[a-z0-9_-]{1,40}$/i.test(r.library) && Number.isInteger(r.item_id) && typeof r.sha256 == "string" && /^[a-f0-9]{64}$/.test(r.sha256))
      return { source: "library", library: r.library, item_id: r.item_id, sha256: r.sha256, title: title2 };
    if (r.source === "mine" && typeof r.id == "string" && r.id.length > 0 && r.id.length <= 80)
      return { source: "mine", id: r.id, title: title2 };
    throw new WorkflowRequestError("asset_refs \u4E0D\u5408\u6CD5");
  });
}
function unavailableAssetReason(rawRefs) {
  let refs;
  try {
    refs = parseAssetRefs(rawRefs);
  } catch {
    return null;
  }
  for (let ref of refs) {
    let name40 = ref.title ? `\u300C${ref.title}\u300D` : "";
    if (ref.source === "library") {
      let item = db.select({ status: schema_exports.assetItems.status }).from(schema_exports.assetItems).where(and(eq(schema_exports.assetItems.id, ref.item_id), eq(schema_exports.assetItems.library, ref.library))).get();
      if (!item || item.status !== "live") return `\u53C2\u8003\u7D20\u6750${name40}\u5DF2\u4E0B\u67B6\uFF0C\u8BF7\u6362\u4E00\u5F20\u540E\u91CD\u65B0\u751F\u6210`;
    } else if (!db.select({ id: schema_exports.myAssets.id }).from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, ref.id)).get()) return `\u53C2\u8003\u7D20\u6750${name40}\u5DF2\u4ECE\u300C\u6211\u7684\u7D20\u6750\u300D\u5220\u9664\uFF0C\u8BF7\u6362\u4E00\u5F20\u540E\u91CD\u65B0\u751F\u6210`;
  }
  return null;
}
function isStoredImagePath2(v10) {
  return /^\/?static\//.test(v10) && !v10.includes("..");
}
function parseJobs(raw2) {
  if (!Array.isArray(raw2) || raw2.length === 0) throw new WorkflowRequestError("\u9700\u8981 jobs");
  if (raw2.length > MAX_WORKFLOW_JOBS) throw new WorkflowRequestError(`\u4E00\u6B21\u6700\u591A\u751F\u6210 ${MAX_WORKFLOW_JOBS} \u5F20`);
  let seen = /* @__PURE__ */ new Set(), jobs = [];
  for (let item of raw2) {
    let j10 = item && typeof item == "object" ? item : {}, slotKey = str4(j10.slot_key).trim();
    if (!SLOT_KEY_RE.test(slotKey)) throw new WorkflowRequestError("slot_key \u4E0D\u5408\u6CD5");
    if (seen.has(slotKey)) throw new WorkflowRequestError(`slot_key \u91CD\u590D\uFF1A${slotKey}`);
    seen.add(slotKey);
    let prompt = str4(j10.prompt).trim();
    if (!prompt) throw new WorkflowRequestError(`\u300C${slotKey}\u300D\u7F3A\u5C11\u63D0\u793A\u8BCD`);
    if (prompt.length > MAX_PROMPT_CHARS) throw new WorkflowRequestError(`\u300C${slotKey}\u300D\u7684\u63D0\u793A\u8BCD\u8FC7\u957F`);
    let refsRaw = j10.reference_images === void 0 || j10.reference_images === null ? [] : j10.reference_images;
    if (!Array.isArray(refsRaw) || refsRaw.some((r) => typeof r != "string" || !isStoredImagePath2(r)))
      throw new WorkflowRequestError("\u53C2\u8003\u56FE\u5FC5\u987B\u662F\u5DF2\u4E0A\u4F20\u7684\u7D20\u6750");
    let anchor = j10.anchor === "source" || j10.anchor === "dependent" ? j10.anchor : null, purpose = str4(j10.purpose).trim();
    if (purpose && !/^[a-z][a-z0-9_-]{0,23}$/.test(purpose)) throw new WorkflowRequestError("purpose \u4E0D\u5408\u6CD5");
    if (j10.anchor !== void 0 && j10.anchor !== null && anchor === null)
      throw new WorkflowRequestError("anchor \u53EA\u80FD\u662F source / dependent / null");
    jobs.push({
      slotKey,
      slotLabel: str4(j10.slot_label).trim().slice(0, MAX_SLOT_LABEL_CHARS) || slotKey,
      prompt,
      refs: refsRaw,
      ratio: str4(j10.ratio).trim(),
      anchor,
      assetRefs: parseAssetRefs(j10.asset_refs),
      purpose,
      groupMeta: parseGroupMeta(j10)
    });
  }
  let sources = jobs.filter((j10) => j10.anchor === "source"), dependents = jobs.filter((j10) => j10.anchor === "dependent");
  if (sources.length > 1) throw new WorkflowRequestError("\u4E00\u6B21\u53EA\u80FD\u6709\u4E00\u5F20\u4E3B\u56FE\u4F5C\u4E3A\u57FA\u51C6");
  if (dependents.length > 0 && sources.length === 0) throw new WorkflowRequestError("\u6CA1\u6709\u4E3B\u56FE\u65F6\uFF0C\u5176\u4F59\u56FE\u7247\u4E0D\u80FD\u6807\u4E3A\u4F9D\u8D56\u4E3B\u56FE");
  return jobs;
}
async function resolveImageConfig(configId, model) {
  let config2 = configId ? await getConfigById(configId, "image") : await getActiveConfig("image");
  if (!config2 && configId) throw new WorkflowRequestError(WORKFLOW_ERRORS.modelGone);
  if (!config2) throw new WorkflowRequestError("\u672A\u914D\u7F6E\u56FE\u7247\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528 AI \u670D\u52A1");
  if (model && !config2.models?.includes(model)) throw new WorkflowRequestError(WORKFLOW_ERRORS.modelGone);
  return { config: config2, model: model ?? config2.model };
}
function resolveJobParams(config2, want) {
  let params = resolveQuickMediaParams("image", {
    ratio: want.ratio,
    resolution: want.resolution,
    quality: want.quality,
    count: 1,
    reference_images: want.refs
  }, config2.settings);
  if (want.ratio && params.ratio !== want.ratio || want.resolution && params.resolution !== want.resolution || want.quality && params.quality !== want.quality)
    throw new WorkflowRequestError(WORKFLOW_ERRORS.tierGone);
  return params;
}
function maxRefsOf(config2) {
  return resolveImageCapabilities(config2.settings).max_refs;
}
var toPosInt2 = (v10) => {
  let n = Number(v10);
  return Number.isInteger(n) && n > 0 ? n : void 0;
};
async function submitWorkflowRun(sessionId2, body6) {
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, sessionId2), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) throw new WorkflowRequestError("\u4F1A\u8BDD\u4E0D\u5B58\u5728", 404);
  if (!isQuickWorkflowKind(body6.workflow)) throw new WorkflowRequestError("workflow \u4E0D\u5408\u6CD5");
  let workflow = body6.workflow;
  if (session.kind !== workflow) throw new WorkflowRequestError("\u8FD9\u4E2A\u4F1A\u8BDD\u4E0D\u662F\u8BE5\u7C7B\u578B\u7684\u6D41\u7A0B\u4F1A\u8BDD");
  let runId = str4(body6.run_id).trim();
  if (!RUN_ID_RE.test(runId)) throw new WorkflowRequestError("run_id \u4E0D\u5408\u6CD5");
  if ((await runMessages(sessionId2, runId)).length > 0) throw new WorkflowRequestError("\u8FD9\u4E00\u6279\u5DF2\u7ECF\u63D0\u4EA4\u8FC7\u4E86", 409);
  let jobs = parseJobs(body6.jobs), anchorNote = str4(body6.anchor_note);
  if (anchorNote.length > MAX_ANCHOR_NOTE_CHARS) throw new WorkflowRequestError("anchor_note \u8FC7\u957F");
  let modelWanted = str4(body6.model).trim() || void 0, { config: config2, model } = await resolveImageConfig(toPosInt2(body6.config_id), modelWanted), maxRefs = maxRefsOf(config2);
  if (jobs.some((j10) => j10.anchor === "dependent") && maxRefs < 1) throw new WorkflowRequestError("\u6240\u9009\u6A21\u578B\u4E0D\u652F\u6301\u53C2\u8003\u56FE\uFF0C\u65E0\u6CD5\u4EE5\u4E3B\u56FE\u4E3A\u57FA\u51C6");
  let resolved = jobs.map((job) => {
    if (job.refs.length > maxRefs)
      throw new WorkflowRequestError(`\u300C${job.slotLabel}\u300D\u7684\u53C2\u8003\u56FE\u8D85\u8FC7\u6240\u9009\u6A21\u578B\u7684\u4E0A\u9650\uFF08${maxRefs} \u5F20\uFF09`);
    return { job, params: resolveJobParams(config2, { ratio: job.ratio, resolution: body6.resolution, quality: body6.quality, refs: job.refs }) };
  }), ts2 = now(), [anyMessage] = await db.select({ id: schema_exports.quickMessages.id }).from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, sessionId2)).limit(1), title2 = str4(body6.title).trim().replace(/\s+/g, " ").slice(0, 20), messages = [], toEnqueue = [];
  for (let { job, params } of resolved) {
    let waiting = job.anchor === "dependent", res = await db.insert(schema_exports.quickMessages).values({
      sessionId: sessionId2,
      role: "assistant",
      kind: "image",
      content: null,
      status: "processing",
      model,
      configId: config2.id,
      params: JSON.stringify({
        mode: "image",
        ratio: params.ratio,
        count: 1,
        duration: 0,
        resolution: params.resolution,
        quality: params.quality,
        generate_audio: !1,
        reference_images: params.reference_images,
        prompt: job.prompt,
        workflow,
        run_id: runId,
        slot_key: job.slotKey,
        slot_label: job.slotLabel,
        anchor: job.anchor,
        ...job.assetRefs.length > 0 ? { asset_refs: job.assetRefs } : {},
        ...job.purpose ? { purpose: job.purpose } : {},
        ...job.groupMeta,
        ...waiting ? { anchor_note: anchorNote, waiting_anchor: !0 } : {},
        queued: !0
      }),
      createdAt: ts2,
      updatedAt: ts2
    }), id = getInsertId(res), [row] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, id));
    messages.push(row), waiting || toEnqueue.push(buildJob(row, job.prompt, params));
  }
  return await db.update(schema_exports.quickSessions).set({
    ...!anyMessage && title2 ? { title: title2 } : {},
    lastMessage: `${workflow === "ecom" ? "\u751F\u6210\u5546\u54C1\u5957\u56FE" : "\u751F\u6210\u8BD5\u7A7F\u56FE"}\uFF1A${jobs.length} \u5F20`,
    updatedAt: now()
  }).where(eq(schema_exports.quickSessions.id, sessionId2)), enqueueQuickMediaJobs(toEnqueue), { run_id: runId, messages };
}
function buildJob(row, prompt, params) {
  return {
    messageId: row.id,
    sessionId: row.sessionId,
    mode: "image",
    prompt,
    model: row.model ?? "",
    configId: row.configId,
    params,
    polish: !1,
    onSettled: () => settleWorkflowMessage(row.id)
  };
}
async function syncMessageFromTask(messageId) {
  let [msg] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, messageId));
  if (!msg) return null;
  if (msg.status !== "processing" || !msg.taskId) return msg;
  let [task] = await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.id, msg.taskId));
  if (!task)
    await db.update(schema_exports.quickMessages).set({ status: "failed", error: "\u4EFB\u52A1\u8BB0\u5F55\u4E0D\u5B58\u5728\uFF0C\u53EF\u91CD\u8BD5", updatedAt: now() }).where(eq(schema_exports.quickMessages.id, messageId));
  else if (task.status === "completed" && task.localPath)
    await db.update(schema_exports.quickMessages).set({ status: "done", mediaUrl: task.localPath, updatedAt: now() }).where(eq(schema_exports.quickMessages.id, messageId)), await db.update(schema_exports.quickSessions).set({ updatedAt: now() }).where(eq(schema_exports.quickSessions.id, msg.sessionId));
  else if (task.status === "failed")
    await db.update(schema_exports.quickMessages).set({ status: "failed", error: task.errorMsg ?? "\u751F\u6210\u5931\u8D25", updatedAt: now() }).where(eq(schema_exports.quickMessages.id, messageId));
  else
    return msg;
  let [next] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, messageId));
  return next ?? null;
}
async function settleWorkflowMessage(messageId) {
  let msg = await syncMessageFromTask(messageId);
  if (!msg) return;
  let params = parseParams4(msg.params);
  params.anchor === "source" && typeof params.run_id == "string" && await releaseDependents(msg.sessionId, params.run_id);
}
var releaseLocks = /* @__PURE__ */ new Map();
function releaseDependents(sessionId2, runId) {
  let key = `${sessionId2}:${runId}`, next = (releaseLocks.get(key) ?? Promise.resolve()).catch(() => {
  }).then(() => doReleaseDependents(sessionId2, runId));
  return releaseLocks.set(key, next), next.catch(() => {
  }).finally(() => {
    releaseLocks.get(key) === next && releaseLocks.delete(key);
  }), next;
}
function latestAnchorImage(run3) {
  for (let i = run3.length - 1; i >= 0; i--) {
    let { row, params } = run3[i];
    if (params.anchor === "source" && row.status === "done" && row.mediaUrl && resolveMediaAbsPath(row.mediaUrl))
      return row.mediaUrl;
  }
  return null;
}
async function doReleaseDependents(sessionId2, runId) {
  let run3 = await runMessages(sessionId2, runId), waiting = run3.filter((m) => m.row.status === "processing" && !m.row.taskId && m.params.waiting_anchor === !0);
  if (waiting.length === 0 || run3.some((m) => m.params.anchor === "source" && m.row.status === "processing")) return;
  let anchorImage = latestAnchorImage(run3);
  if (!anchorImage) {
    for (let m of waiting) await failUnsubmitted(m.row.id, WORKFLOW_ERRORS.anchorFailed, "anchor_failed");
    return;
  }
  let jobs = [];
  for (let m of waiting) {
    let job = await attachAnchor(m.row, m.params, anchorImage);
    job && jobs.push(job);
  }
  enqueueQuickMediaJobs(jobs);
}
async function attachAnchor(row, params, anchorImage) {
  let config2 = null;
  try {
    config2 = row.configId ? await getConfigById(row.configId, "image") : null;
  } catch (err) {
    return await failUnsubmitted(row.id, err instanceof Error ? err.message : String(err), "anchor_failed"), null;
  }
  if (!config2)
    return await failUnsubmitted(row.id, WORKFLOW_ERRORS.modelGone, "anchor_failed"), null;
  let maxRefs = Math.max(maxRefsOf(config2), 1), own = strList(params.reference_images), refs = [anchorImage, ...own.filter((r) => r !== anchorImage)].slice(0, maxRefs), jobParams = {
    mode: "image",
    ratio: str4(params.ratio) || "1:1",
    count: 1,
    duration: 0,
    resolution: typeof params.resolution == "string" ? params.resolution : null,
    quality: typeof params.quality == "string" ? params.quality : null,
    generate_audio: !1,
    reference_images: refs,
    stage_reference_url: null
  };
  return await patchParams(row.id, { waiting_anchor: void 0, anchor_failed: void 0, anchor_image: anchorImage, queued: !0 }), buildJob(row, `${str4(params.anchor_note)}${str4(params.prompt)}`, jobParams);
}
async function cancelWorkflowRun(sessionId2, runId) {
  let run3 = await runMessages(sessionId2, runId);
  if (run3.length === 0) throw new WorkflowRequestError("\u6CA1\u6709\u8FD9\u4E00\u6279", 404);
  for (let m of run3)
    m.row.status === "processing" && !m.row.taskId && await failUnsubmitted(m.row.id, WORKFLOW_ERRORS.cancelled, "cancelled");
  return (await runMessages(sessionId2, runId)).map((m) => m.row);
}
function baseParamsForRerun(params) {
  let next = { ...params };
  for (let k2 of ["queued", "waiting_anchor", "anchor_image", "anchor_failed", "cancelled", "polishing", "polish_error", "rerun_of"])
    delete next[k2];
  return next;
}
async function rerunWorkflowMessage(messageId) {
  let [msg] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, messageId));
  if (!msg) throw new WorkflowRequestError("\u6D88\u606F\u4E0D\u5B58\u5728", 404);
  let params = parseParams4(msg.params);
  if (!isQuickWorkflowKind(params.workflow) || typeof params.run_id != "string")
    throw new WorkflowRequestError("\u8FD9\u4E0D\u662F\u6D41\u7A0B\u4F1A\u8BDD\u91CC\u7684\u56FE\u7247");
  if (msg.status === "processing") throw new WorkflowRequestError("\u8FD9\u5F20\u56FE\u8FD8\u5728\u751F\u6210\u4E2D", 409);
  let [session] = await db.select().from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, msg.sessionId), isNull(schema_exports.quickSessions.deletedAt)));
  if (!session) throw new WorkflowRequestError("\u4F1A\u8BDD\u4E0D\u5B58\u5728", 404);
  let prompt = str4(params.prompt).trim();
  if (!prompt) throw new WorkflowRequestError("\u8FD9\u5F20\u56FE\u6CA1\u6709\u8BB0\u5F55\u63D0\u793A\u8BCD\uFF0C\u65E0\u6CD5\u91CD\u505A");
  let assetProblem = unavailableAssetReason(params.asset_refs);
  if (assetProblem) throw new WorkflowRequestError(assetProblem, 409);
  let { config: config2, model } = await resolveImageConfig(msg.configId ?? void 0, msg.model ?? void 0), ownRefs = strList(params.reference_images), jobParams = resolveJobParams(config2, {
    ratio: str4(params.ratio),
    resolution: params.resolution,
    quality: params.quality,
    refs: ownRefs
  }), runId = params.run_id, run3 = await runMessages(msg.sessionId, runId), isDependent = params.anchor === "dependent", sourceBusy = run3.some((m) => m.params.anchor === "source" && m.row.status === "processing"), anchorImage = isDependent ? latestAnchorImage(run3) : null;
  if (isDependent && !sourceBusy && !anchorImage) throw new WorkflowRequestError(WORKFLOW_ERRORS.anchorMissing, 409);
  let ts2 = now(), res = await db.insert(schema_exports.quickMessages).values({
    sessionId: msg.sessionId,
    role: "assistant",
    kind: "image",
    content: null,
    status: "processing",
    model,
    configId: config2.id,
    params: JSON.stringify({
      ...baseParamsForRerun(params),
      ratio: jobParams.ratio,
      resolution: jobParams.resolution,
      quality: jobParams.quality,
      reference_images: jobParams.reference_images,
      rerun_of: msg.id,
      queued: !0,
      ...isDependent ? { waiting_anchor: !0 } : {}
    }),
    createdAt: ts2,
    updatedAt: ts2
  }), newId = getInsertId(res), changed = /* @__PURE__ */ new Set([newId]);
  if (params.anchor === "source")
    for (let m of run3)
      m.row.status === "failed" && m.params.anchor === "dependent" && m.params.anchor_failed === !0 && !m.row.taskId && (await patchParams(
        m.row.id,
        { anchor_failed: void 0, waiting_anchor: !0, queued: !0 },
        { status: "processing", error: null }
      ), changed.add(m.row.id));
  await db.update(schema_exports.quickSessions).set({ updatedAt: now() }).where(eq(schema_exports.quickSessions.id, msg.sessionId));
  let [row] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, newId));
  return isDependent ? await releaseDependents(msg.sessionId, runId) : enqueueQuickMediaJobs([buildJob(row, prompt, jobParams)]), (await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.sessionId, msg.sessionId))).filter((r) => changed.has(r.id)).sort((a, b) => a.id - b.id);
}
async function recoverWorkflowRuns() {
  let processing = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.status, "processing")), runs2 = /* @__PURE__ */ new Map(), toEnqueue = [];
  for (let msg of processing) {
    let params = parseParams4(msg.params);
    if (!isQuickWorkflowKind(params.workflow)) continue;
    let runId = str4(params.run_id);
    runId && runs2.set(`${msg.sessionId}:${runId}`, { sessionId: msg.sessionId, runId });
    let [session] = await db.select({ id: schema_exports.quickSessions.id }).from(schema_exports.quickSessions).where(and(eq(schema_exports.quickSessions.id, msg.sessionId), isNull(schema_exports.quickSessions.deletedAt)));
    if (!session) {
      await db.update(schema_exports.quickMessages).set({ status: "failed", error: WORKFLOW_ERRORS.sessionGone, updatedAt: now() }).where(eq(schema_exports.quickMessages.id, msg.id));
      continue;
    }
    if (msg.taskId) {
      await syncMessageFromTask(msg.id);
      continue;
    }
    if (params.anchor === "dependent") {
      params.waiting_anchor !== !0 && await patchParams(msg.id, { waiting_anchor: !0, anchor_image: void 0 });
      continue;
    }
    let jobParams = {
      mode: "image",
      ratio: str4(params.ratio) || "1:1",
      count: 1,
      duration: 0,
      resolution: typeof params.resolution == "string" ? params.resolution : null,
      quality: typeof params.quality == "string" ? params.quality : null,
      generate_audio: !1,
      reference_images: strList(params.reference_images),
      stage_reference_url: null
    };
    await patchParams(msg.id, { queued: !0 }), toEnqueue.push(buildJob(msg, str4(params.prompt), jobParams));
  }
  enqueueQuickMediaJobs(toEnqueue);
  for (let { sessionId: sessionId2, runId } of runs2.values())
    await releaseDependents(sessionId2, runId);
}

export { GROUP_KEY_RE, GROUP_THUMB_RE, MAX_ANCHOR_NOTE_CHARS, MAX_ASSET_REFS, MAX_PROMPT_CHARS, MAX_SLOT_LABEL_CHARS, MAX_WORKFLOW_DRAFT_BYTES, MAX_WORKFLOW_JOBS, QUICK_WORKFLOW_KINDS, RUN_ID_RE, SLOT_KEY_RE, WORKFLOW_ERRORS, WORKFLOW_GROUP_META_KEYS, WorkflowRequestError, attachAnchor, baseParamsForRerun, buildJob, cancelWorkflowRun, doReleaseDependents, failUnsubmitted, isQuickWorkflowKind, isStoredImagePath2, isWorkflowMessageParams, latestAnchorImage, maxRefsOf, parseAssetRefs, parseGroupMeta, parseJobs, parseParams4, parseWorkflowDraft, patchParams, recoverWorkflowRuns, releaseDependents, releaseLocks, rerunWorkflowMessage, resolveImageConfig, resolveJobParams, runMessages, serializeWorkflowDraft, settleWorkflowMessage, str4, strList, submitWorkflowRun, syncMessageFromTask, toPosInt2, unavailableAssetReason };
