// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { CopilotError, loadEpisode2, loadProject } from "./store";
import { isEpisodeLocked } from "../episode-lock";
import { MAX_SOURCE_CHARS, PlanningError, replaceSource } from "../episode-plan";
import { countEffectiveChars } from "../source-text";
import { markEpisodePlansStale } from "../storyboard-plan";
import { episodeContentHash, invalidateTextContext } from "../text-context";
import { now } from "../../utils/response";

import { createHash as createHash10 } from "node:crypto";
import { and, asc, desc, eq, isNull, lte } from "drizzle-orm";

/* ---- */
var TARGET_TYPES = [
  "drama_source",
  "episode_raw",
  "episode_script",
  "character_prompt",
  "scene_prompt",
  "prop_prompt",
  "storyboard_field"
], STORYBOARD_FIELDS = ["video_prompt", "description", "atmosphere"], STORYBOARD_FIELD_LABELS = {
  video_prompt: "\u89C6\u9891\u63D0\u793A\u8BCD",
  description: "\u753B\u9762\u63CF\u8FF0",
  atmosphere: "\u6C1B\u56F4"
}, MAX_SCRIPT_BYTES = 1024 * 1024, VERSION_KEEP = 50, SHOT_STAGES = /* @__PURE__ */ new Set(["ep_videos", "ep_storyboard"]), sha256 = (text9) => createHash10("sha256").update(text9, "utf8").digest("hex");
function targetKey(ref) {
  return ref.type === "storyboard_field" ? `${ref.type}:${ref.id}:${ref.field || ""}` : `${ref.type}:${ref.id}`;
}
function parseTargetRef(raw2) {
  let input2 = raw2;
  if (!input2 || typeof input2 != "object") throw new CopilotError("\u7F3A\u5C11\u7F16\u8F91\u76EE\u6807 target");
  if (!TARGET_TYPES.includes(input2.type)) throw new CopilotError("\u672A\u77E5\u7684\u7F16\u8F91\u76EE\u6807\u7C7B\u578B");
  let id = Number(input2.id);
  if (!Number.isSafeInteger(id) || id <= 0) throw new CopilotError("\u7F16\u8F91\u76EE\u6807 id \u65E0\u6548");
  let type = input2.type;
  if (type !== "storyboard_field") return { type, id };
  if (!STORYBOARD_FIELDS.includes(input2.field))
    throw new CopilotError("\u955C\u5934\u5B57\u6BB5\u53EA\u652F\u6301 video_prompt / description / atmosphere");
  return { type, id, field: input2.field };
}
function assetTargets(thread) {
  let dramaId = thread.projectId, episodeId = thread.episodeId, linked = (rows, ids2) => ids2 ? rows.filter((r) => ids2.has(r.id)) : rows, characterIds = episodeId == null ? null : new Set(db.select({ id: schema_exports.episodeCharacters.characterId }).from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId)).all().map((r) => r.id)), sceneIds = episodeId == null ? null : new Set(db.select({ id: schema_exports.episodeScenes.sceneId }).from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId)).all().map((r) => r.id)), propIds = episodeId == null ? null : new Set(db.select({ id: schema_exports.episodeProps.propId }).from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId)).all().map((r) => r.id)), characters2 = linked(db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNull(schema_exports.characters.deletedAt))).orderBy(asc(schema_exports.characters.id)).all(), characterIds), allScenes = db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, dramaId), isNull(schema_exports.scenes.deletedAt))).orderBy(asc(schema_exports.scenes.id)).all(), scenes2 = sceneIds ? allScenes.filter((s) => sceneIds.has(s.id) || s.episodeId === episodeId) : allScenes, props2 = linked(db.select().from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, dramaId), isNull(schema_exports.props.deletedAt))).orderBy(asc(schema_exports.props.id)).all(), propIds), make = (type, id, label, content) => ({
    ref: { type, id },
    key: targetKey({ type, id }),
    label,
    dramaId,
    episodeId,
    content: content || ""
  });
  return [
    ...characters2.map((c10) => make("character_prompt", c10.id, `\u89D2\u8272\u300C${c10.name}\u300D\u751F\u56FE\u63D0\u793A\u8BCD`, c10.finalPrompt)),
    ...scenes2.map((s) => make("scene_prompt", s.id, `\u573A\u666F\u300C${[s.location, s.time].filter(Boolean).join(" \xB7 ")}\u300D\u751F\u56FE\u63D0\u793A\u8BCD`, s.finalPrompt)),
    ...props2.map((p) => make("prop_prompt", p.id, `\u9053\u5177\u300C${p.name}\u300D\u751F\u56FE\u63D0\u793A\u8BCD`, p.finalPrompt))
  ];
}
function stageTargets(thread) {
  let stage = thread.stageKey, dramaId = thread.projectId;
  if (stage === "plan") {
    let drama = loadProject(dramaId);
    return [{
      ref: { type: "drama_source", id: dramaId },
      key: targetKey({ type: "drama_source", id: dramaId }),
      label: "\u5168\u5267\u539F\u6587",
      dramaId,
      episodeId: null,
      content: drama.sourceText || ""
    }];
  }
  if (stage === "assets" || stage === "ep_assets") return assetTargets(thread);
  if (stage !== "ep_script" && !SHOT_STAGES.has(stage)) return [];
  let ep2 = thread.episodeId ? loadEpisode2(thread.episodeId) : null;
  return !ep2 || ep2.dramaId !== dramaId ? [] : stage === "ep_script" ? [
    {
      ref: { type: "episode_raw", id: ep2.id },
      key: targetKey({ type: "episode_raw", id: ep2.id }),
      label: `\u7B2C ${ep2.episodeNumber} \u96C6\u539F\u6587`,
      dramaId,
      episodeId: ep2.id,
      content: ep2.content || ""
    },
    {
      ref: { type: "episode_script", id: ep2.id },
      key: targetKey({ type: "episode_script", id: ep2.id }),
      label: `\u7B2C ${ep2.episodeNumber} \u96C6\u5267\u672C`,
      dramaId,
      episodeId: ep2.id,
      content: ep2.scriptContent || ""
    }
  ] : db.select().from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, ep2.id), isNull(schema_exports.storyboards.deletedAt))).orderBy(asc(schema_exports.storyboards.storyboardNumber), asc(schema_exports.storyboards.id)).all().flatMap((shot) => STORYBOARD_FIELDS.map((field) => ({
    ref: { type: "storyboard_field", id: shot.id, field },
    key: targetKey({ type: "storyboard_field", id: shot.id, field }),
    label: `\u955C\u5934 ${shot.storyboardNumber} ${STORYBOARD_FIELD_LABELS[field]}`,
    dramaId,
    episodeId: ep2.id,
    content: (field === "video_prompt" ? shot.videoPrompt : field === "description" ? shot.description : shot.atmosphere) || ""
  })));
}
var MAX_REFERENCE_CHARS = 3e4;
function stageReference(thread) {
  if (thread.stageKey !== "ep_storyboard" || !thread.episodeId) return "";
  let ep2 = loadEpisode2(thread.episodeId);
  if (!ep2 || ep2.dramaId !== thread.projectId) return "";
  let script = (ep2.scriptContent || "").trim(), head2 = `## \u7B2C ${ep2.episodeNumber} \u96C6\u5267\u672C\uFF08\u53EA\u8BFB\u53C2\u8003\uFF0C\u8F7D\u5165\u5FEB\u7167\u65F6\u7684\u7248\u672C\uFF1B\u4E0D\u80FD\u5728\u8FD9\u6761\u5BF9\u8BDD\u91CC\u4FEE\u6539\uFF0C\u9700\u8981\u6700\u65B0\u5185\u5BB9\u65F6\u7528 read_episode_context \u8BFB\u53D6\uFF09`;
  if (!script) return `${head2}
\uFF08\u672C\u96C6\u8FD8\u6CA1\u6709\u5267\u672C\uFF09`;
  let clipped = script.length > MAX_REFERENCE_CHARS, note = clipped ? `
\uFF08\u5267\u672C\u8F83\u957F\uFF0C\u8FD9\u91CC\u53EA\u8F7D\u5165\u524D ${MAX_REFERENCE_CHARS} \u5B57\uFF09` : "";
  return `${head2}${note}
<reference>
${clipped ? script.slice(0, MAX_REFERENCE_CHARS) : script}
</reference>`;
}
function resolveTarget2(thread, raw2) {
  let ref = parseTargetRef(raw2), key = targetKey(ref), found = stageTargets(thread).find((t2) => t2.key === key);
  if (!found) throw new CopilotError("\u8FD9\u6BB5\u5185\u5BB9\u4E0D\u5C5E\u4E8E\u5F53\u524D\u9636\u6BB5\uFF0C\u65E0\u6CD5\u5728\u8FD9\u6761\u5BF9\u8BDD\u91CC\u4FEE\u6539", 403, "TARGET_OUT_OF_SCOPE");
  return found;
}
function hasLockedEpisode(dramaId) {
  return db.select({ id: schema_exports.episodes.id, completedAt: schema_exports.episodes.completedAt }).from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).all().some((ep2) => isEpisodeLocked(ep2));
}
function writeTarget(target, content) {
  let ts2 = now(), { ref, dramaId } = target;
  switch (ref.type) {
    case "drama_source": {
      if (hasLockedEpisode(dramaId)) {
        if (!content.startsWith(target.content))
          throw new CopilotError("\u6709\u5DF2\u9501\u5B9A\u7684\u96C6\uFF0C\u539F\u6587\u53EA\u80FD\u5728\u672B\u5C3E\u7EED\u5199\uFF0C\u4E0D\u80FD\u4FEE\u6539\u5DF2\u6709\u6BB5\u843D", 409, "EPISODE_LOCKED");
        if (countEffectiveChars(content) > MAX_SOURCE_CHARS)
          throw new CopilotError(`\u539F\u6587\u8FC7\u957F\uFF08\u4E0A\u9650 ${MAX_SOURCE_CHARS / 1e4} \u4E07\u5B57\uFF09`, 400, "SOURCE_TOO_LONG");
        db.update(schema_exports.dramas).set({ sourceText: content, updatedAt: ts2 }).where(eq(schema_exports.dramas.id, dramaId)).run();
      } else
        try {
          replaceSource(dramaId, content);
        } catch (e10) {
          throw e10 instanceof PlanningError ? new CopilotError(e10.message, e10.status === 409 ? 409 : 400, "SOURCE_REJECTED") : e10;
        }
      break;
    }
    case "episode_raw":
      db.update(schema_exports.episodes).set({ content, updatedAt: ts2 }).where(eq(schema_exports.episodes.id, ref.id)).run();
      break;
    case "episode_script": {
      if (Buffer.byteLength(content, "utf8") > MAX_SCRIPT_BYTES) throw new CopilotError("\u5267\u672C\u4E0D\u80FD\u8D85\u8FC7 1 MB", 400, "SCRIPT_TOO_LARGE");
      let ep2 = loadEpisode2(ref.id), empty = !content.trim();
      db.update(schema_exports.episodes).set({
        scriptContent: empty ? "" : content,
        scriptSource: empty ? null : "ai",
        scriptBasisHash: empty ? null : episodeContentHash(ep2?.content),
        updatedAt: ts2
      }).where(eq(schema_exports.episodes.id, ref.id)).run(), markEpisodePlansStale([ref.id]);
      break;
    }
    case "character_prompt":
      db.update(schema_exports.characters).set({ finalPrompt: content || null, updatedAt: ts2 }).where(eq(schema_exports.characters.id, ref.id)).run();
      break;
    case "scene_prompt":
      db.update(schema_exports.scenes).set({ finalPrompt: content || null, updatedAt: ts2 }).where(eq(schema_exports.scenes.id, ref.id)).run();
      break;
    case "prop_prompt":
      db.update(schema_exports.props).set({ finalPrompt: content || null, updatedAt: ts2 }).where(eq(schema_exports.props.id, ref.id)).run();
      break;
    case "storyboard_field": {
      let patch = ref.field === "video_prompt" ? { videoPrompt: content } : ref.field === "description" ? { description: content } : { atmosphere: content };
      db.update(schema_exports.storyboards).set({ ...patch, updatedAt: ts2 }).where(eq(schema_exports.storyboards.id, ref.id)).run(), target.episodeId && db.update(schema_exports.episodes).set({ updatedAt: ts2 }).where(eq(schema_exports.episodes.id, target.episodeId)).run();
      break;
    }
  }
  invalidateTextContext(dramaId);
}
function versionScope(ref) {
  return and(
    eq(schema_exports.contentVersions.targetType, ref.type),
    eq(schema_exports.contentVersions.targetId, ref.id),
    eq(schema_exports.contentVersions.fieldName, ref.field || "")
  );
}
function listVersions(ref) {
  return db.select().from(schema_exports.contentVersions).where(versionScope(ref)).orderBy(desc(schema_exports.contentVersions.versionNo)).all();
}
function getVersion(ref, versionId) {
  let row = db.select().from(schema_exports.contentVersions).where(and(versionScope(ref), eq(schema_exports.contentVersions.id, versionId))).get();
  if (!row) throw new CopilotError("\u7248\u672C\u4E0D\u5B58\u5728", 404, "VERSION_NOT_FOUND");
  return row;
}
function recordVersion(target, content, meta3) {
  let versionNo = (listVersions(target.ref)[0]?.versionNo ?? 0) + 1, inserted = db.insert(schema_exports.contentVersions).values({
    projectType: "drama",
    projectId: target.dramaId,
    episodeId: target.episodeId,
    targetType: target.ref.type,
    targetId: target.ref.id,
    fieldName: target.ref.field || "",
    versionNo,
    source: meta3.source,
    contentSnapshot: content,
    contentHash: sha256(content),
    summary: meta3.summary,
    threadId: meta3.threadId ?? null,
    proposalId: meta3.proposalId ?? null,
    createdAt: now()
  }).run();
  return db.delete(schema_exports.contentVersions).where(and(versionScope(target.ref), lte(schema_exports.contentVersions.versionNo, versionNo - VERSION_KEEP))).run(), db.select().from(schema_exports.contentVersions).where(eq(schema_exports.contentVersions.id, Number(inserted.lastInsertRowid))).get();
}
function ensureBaselineVersion(target, meta3) {
  let latest = listVersions(target.ref)[0];
  return latest && latest.contentSnapshot === target.content ? latest : recordVersion(target, target.content, meta3);
}

export { MAX_REFERENCE_CHARS, MAX_SCRIPT_BYTES, SHOT_STAGES, STORYBOARD_FIELDS, STORYBOARD_FIELD_LABELS, TARGET_TYPES, VERSION_KEEP, assetTargets, ensureBaselineVersion, getVersion, hasLockedEpisode, listVersions, parseTargetRef, recordVersion, resolveTarget2, sha256, stageReference, stageTargets, targetKey, versionScope, writeTarget };
