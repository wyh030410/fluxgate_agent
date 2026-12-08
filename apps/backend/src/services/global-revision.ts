// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { isEpisodeLocked } from "./episode-lock";
import { checkStoryBible, getDrama } from "./episode-plan";
import { TextPipelineError } from "./text-context";
import { now } from "../utils/response";
import { and, asc, eq, isNull } from "drizzle-orm";

var REVISION_JOB_TYPE = "revision", BIBLE_PATCH_KEYS = ["logline", "world", "tone", "characters", "threads", "episode_outline"], tr5 = (lang, zh2, en) => lang === "en" ? en : zh2, MAX_REPORTED = 30;
function liveEpisodes3(dramaId) {
  return db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber), asc(schema_exports.episodes.id)).all();
}
function readStoryBible(dramaId) {
  let raw2 = db.select({ storyBible: schema_exports.dramas.storyBible }).from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get()?.storyBible;
  if (!raw2) return null;
  try {
    return JSON.parse(raw2);
  } catch {
    return null;
  }
}
function patchKeys(patch) {
  return !patch || typeof patch != "object" ? [] : Object.keys(patch).filter((k2) => patch[k2] !== void 0 && patch[k2] !== null);
}
function mergeBiblePatch(current, patch, lang = "zh") {
  let keys2 = patchKeys(patch);
  if (!keys2.length) return { ok: !0, errors: [], bible: current, changed: !1 };
  let unknown2 = keys2.filter((k2) => !BIBLE_PATCH_KEYS.includes(k2));
  if (unknown2.length)
    return {
      ok: !1,
      errors: [tr5(lang, `bible_patch \u53EA\u80FD\u5305\u542B ${BIBLE_PATCH_KEYS.join(" / ")}\uFF0C\u591A\u51FA\u4E86 ${unknown2.join("\u3001")}`, `bible_patch may only contain ${BIBLE_PATCH_KEYS.join(" / ")}; got ${unknown2.join(", ")}`)],
      bible: null,
      changed: !1
    };
  let merged = { ...current || {} };
  for (let k2 of keys2) merged[k2] = patch[k2];
  let checked = checkStoryBible(merged, lang);
  if (!checked.ok) {
    let prefix = current ? "" : tr5(lang, "\u5F53\u524D\u8FD8\u6CA1\u6709\u5168\u5267\u8BBE\u5B9A\uFF0Cbible_patch \u5FC5\u987B\u662F\u4E00\u4EFD\u5B8C\u6574\u8BBE\u5B9A\u3002", "There is no story bible yet, so bible_patch must be a complete story bible. ");
    return { ok: !1, errors: checked.errors.map((e10, i) => i === 0 && prefix ? `${prefix}${e10}` : e10), bible: null, changed: !1 };
  }
  return { ok: !0, errors: [], bible: checked.bible, changed: !0 };
}
function checkGlobalRevision(dramaId, input2, lang = "zh") {
  let errors = [], raw2 = input2 && typeof input2 == "object" ? input2 : {}, episodes2 = new Map(liveEpisodes3(dramaId).map((ep2) => [ep2.id, ep2])), list = Array.isArray(raw2.affected_episodes) ? raw2.affected_episodes : null;
  list || errors.push(tr5(lang, "affected_episodes \u5FC5\u987B\u662F\u6570\u7EC4\uFF08\u6CA1\u6709\u96C6\u9700\u8981\u4FEE\u6539\u65F6\u4F20\u7A7A\u6570\u7EC4\uFF09", "affected_episodes must be an array (pass [] when no episode needs changes)"));
  let seen = /* @__PURE__ */ new Set(), affected = [];
  for (let [i, item] of (list || []).entries()) {
    let id = Number(item?.episode_id), reason = typeof item?.reason == "string" ? item.reason.trim() : "", change = typeof item?.change == "string" ? item.change.trim() : "", ep2 = Number.isInteger(id) ? episodes2.get(id) : void 0;
    if (!ep2) {
      errors.push(tr5(lang, `affected_episodes[${i}]\uFF1Aepisode_id ${item?.episode_id} \u4E0D\u662F\u672C\u5267\u7684\u96C6\uFF0C\u8BF7\u4ECE\u300C\u672A\u9501\u5B9A\u7684\u96C6\u300D\u91CC\u53D6 episode_id`, `affected_episodes[${i}]: episode_id ${item?.episode_id} is not an episode of this drama; take it from the unlocked episode list`));
      continue;
    }
    if (isEpisodeLocked(ep2)) {
      errors.push(tr5(lang, `\u7B2C ${ep2.episodeNumber} \u96C6\uFF08episode_id ${id}\uFF09\u5DF2\u9501\u5B9A\uFF0C\u89C6\u9891\u5DF2\u5B8C\u6210\uFF0C\u53EA\u80FD\u4F5C\u8854\u63A5\u53C2\u7167\uFF0C\u4E0D\u80FD\u5217\u5165\u4FEE\u6539`, `Episode ${ep2.episodeNumber} (episode_id ${id}) is locked (finished video); it is reference only and cannot be changed`));
      continue;
    }
    if (seen.has(id)) {
      errors.push(tr5(lang, `episode_id ${id} \u91CD\u590D\u51FA\u73B0`, `episode_id ${id} appears twice`));
      continue;
    }
    seen.add(id), reason || errors.push(tr5(lang, `\u7B2C ${ep2.episodeNumber} \u96C6\u7F3A\u5C11 reason`, `Episode ${ep2.episodeNumber}: reason is required`)), change || errors.push(tr5(lang, `\u7B2C ${ep2.episodeNumber} \u96C6\u7F3A\u5C11 change\uFF08\u4EA4\u7ED9\u5267\u672C\u6539\u5199\u7684\u5177\u4F53\u4FEE\u6539\u8981\u6C42\uFF09`, `Episode ${ep2.episodeNumber}: change (the concrete rewrite instruction) is required`)), affected.push({ episode_id: id, reason, change });
  }
  let patch = raw2.bible_patch && typeof raw2.bible_patch == "object" && !Array.isArray(raw2.bible_patch) ? raw2.bible_patch : null;
  raw2.bible_patch != null && !patch && errors.push(tr5(lang, "bible_patch \u5FC5\u987B\u662F\u5BF9\u8C61\u6216 null", "bible_patch must be an object or null"));
  let merged = mergeBiblePatch(readStoryBible(dramaId), patch, lang);
  if (errors.push(...merged.errors), errors.length) return { ok: !1, errors: errors.slice(0, MAX_REPORTED), proposal: null };
  let cleanPatch = patchKeys(patch).length ? Object.fromEntries(patchKeys(patch).map((k2) => [k2, patch[k2]])) : null;
  return affected.sort((a, b) => episodes2.get(a.episode_id).episodeNumber - episodes2.get(b.episode_id).episodeNumber), { ok: !0, errors: [], proposal: { bible_patch: cleanPatch, affected_episodes: affected } };
}
function parseParams(row) {
  try {
    return JSON.parse(row.params || "{}");
  } catch {
    return { instruction: "", model: null, bible_patch: null, affected_episodes: [] };
  }
}
function saveRevision(dramaId, instruction, proposal, model) {
  let ts2 = now(), params = { instruction, model, ...proposal }, res = db.insert(schema_exports.textJobs).values({
    dramaId,
    type: REVISION_JOB_TYPE,
    status: "pending",
    params: JSON.stringify(params),
    total: proposal.affected_episodes.length,
    createdAt: ts2,
    updatedAt: ts2
  }).run();
  return db.select().from(schema_exports.textJobs).where(eq(schema_exports.textJobs.id, getInsertId(res))).get();
}
function getRevisionRow(dramaId, rid, lang = "zh") {
  getDrama(dramaId, lang);
  let row = db.select().from(schema_exports.textJobs).where(eq(schema_exports.textJobs.id, rid)).get();
  if (!row || row.type !== REVISION_JOB_TYPE || row.dramaId !== dramaId)
    throw new TextPipelineError(tr5(lang, "\u5168\u5267\u6539\u52A8\u4E0D\u5B58\u5728", "Revision not found"), 404);
  return row;
}
function revisionParams(row) {
  return parseParams(row);
}
function revisionView(row) {
  let params = parseParams(row), episodes2 = new Map(liveEpisodes3(row.dramaId).map((ep2) => [ep2.id, ep2]));
  return {
    id: row.id,
    drama_id: row.dramaId,
    status: row.status,
    instruction: params.instruction,
    bible_patch: params.bible_patch,
    bible_patch_keys: patchKeys(params.bible_patch),
    affected_episodes: params.affected_episodes.map((a) => {
      let ep2 = episodes2.get(a.episode_id);
      return {
        ...a,
        episode_number: ep2?.episodeNumber ?? null,
        title: ep2?.title ?? null,
        exists: !!ep2,
        locked: ep2 ? isEpisodeLocked(ep2) : !1,
        script_source: ep2?.scriptSource ?? null,
        user_authored: ep2?.scriptSource === "user"
      };
    }),
    model: params.model,
    applied_job_id: params.applied_job_id ?? null,
    applied_episode_ids: params.applied_episode_ids ?? null,
    created_at: row.createdAt,
    applied_at: row.finishedAt
  };
}
function markRevisionApplied(row, jobId, episodeIds) {
  let ts2 = now(), params = { ...parseParams(row), applied_job_id: jobId, applied_episode_ids: episodeIds };
  return db.update(schema_exports.textJobs).set({ status: "applied", params: JSON.stringify(params), updatedAt: ts2, finishedAt: ts2 }).where(eq(schema_exports.textJobs.id, row.id)).run(), db.select().from(schema_exports.textJobs).where(eq(schema_exports.textJobs.id, row.id)).get();
}

export { BIBLE_PATCH_KEYS, MAX_REPORTED, REVISION_JOB_TYPE, checkGlobalRevision, getRevisionRow, liveEpisodes3, markRevisionApplied, mergeBiblePatch, parseParams, patchKeys, readStoryBible, revisionParams, revisionView, saveRevision, tr5 };
