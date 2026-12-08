// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getActiveConfigId, getConfigById } from "../services/ai";
import { EpisodeLockedError, assertEpisodeUnlocked, isEpisodeLocked } from "../services/episode-lock";
import { recomputePhaseShares } from "../services/episode-plan";
import { EXTRACT_TARGETS, episodeExtractChannelKey, getExtractionStatus, startExtraction } from "../services/extraction";
import { liveStreamRegistry, serveLiveChannelSse } from "../services/live-stream";
import { markEpisodePlansStale } from "../services/storyboard-plan";
import { TextPipelineError, episodeContentHash } from "../services/text-context";
import { assertEpisodeNotInActiveJob } from "../services/text-jobs";
import { episodeVideoPromptsChannelKey, getVideoPromptBatchStatus, startVideoPromptBatch } from "../services/video-prompts";
import { badRequest, conflict, notFound, now, success } from "../utils/response";
import { toSnakeCase2, toSnakeCaseArray } from "../utils/transform";
import { Hono } from "hono";
import { and, eq, isNull } from "drizzle-orm";

/* ---- */
var app2 = new Hono();
function episodeJobConflict(c10, episodeId) {
  try {
    return assertEpisodeNotInActiveJob(episodeId), null;
  } catch (e10) {
    if (e10 instanceof TextPipelineError) return c10.json({ code: 409, message: e10.message, reason: e10.reason, ...e10.extra }, 409);
    throw e10;
  }
}
app2.post("/", async (c10) => {
  let body6 = await c10.req.json();
  if (!body6.drama_id) return badRequest(c10, "drama_id \u5FC5\u586B");
  let imageConfigId = body6.image_config_id ?? await getActiveConfigId("image"), videoConfigId = body6.video_config_id ?? await getActiveConfigId("video");
  if (body6.video_config_id == null) {
    let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, body6.drama_id));
    drama?.defaultVideoConfigId && await getConfigById(drama.defaultVideoConfigId) && (videoConfigId = drama.defaultVideoConfigId);
  }
  if (!imageConfigId) return badRequest(c10, "\u672A\u627E\u5230\u542F\u7528\u7684\u56FE\u7247\u751F\u6210\u914D\u7F6E\uFF0C\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u5FC3\u6DFB\u52A0");
  if (!videoConfigId) return badRequest(c10, "\u672A\u627E\u5230\u542F\u7528\u7684\u89C6\u9891\u751F\u6210\u914D\u7F6E\uFF0C\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u5FC3\u6DFB\u52A0");
  let ts2 = now(), existing = await db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, body6.drama_id), isNull(schema_exports.episodes.deletedAt))).orderBy(schema_exports.episodes.episodeNumber), nextNum = existing.length ? Math.max(...existing.map((e10) => e10.episodeNumber)) + 1 : 1, res = await db.insert(schema_exports.episodes).values({
    dramaId: body6.drama_id,
    episodeNumber: nextNum,
    title: body6.title || `\u7B2C${nextNum}\u96C6`,
    imageConfigId,
    videoConfigId,
    // 视频分辨率在创建集时固定（480p/720p/1080p），后续可通过 PUT 修改；各视频适配器再映射为厂商档位
    resolution: ["480p", "720p", "1080p"].includes(body6.resolution) ? body6.resolution : "720p",
    createdAt: ts2,
    updatedAt: ts2
  }), [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, getInsertId(res)));
  return success(c10, {
    id: ep2.id,
    episode_number: ep2.episodeNumber,
    title: ep2.title,
    image_config_id: ep2.imageConfigId,
    video_config_id: ep2.videoConfigId,
    resolution: ep2.resolution
  });
});
app2.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), allowed = ["content", "script_content", "title", "description", "status", "resolution", "phase_key", "summary"], updates = {};
  for (let key of allowed)
    key in body6 && (updates[key] = body6[key]);
  if (Object.keys(updates).length === 0) return badRequest(c10, "\u6CA1\u6709\u53EF\u66F4\u65B0\u7684\u5B57\u6BB5");
  if ("resolution" in updates && !["480p", "720p", "1080p"].includes(updates.resolution))
    return badRequest(c10, "resolution \u53EA\u652F\u6301 480p / 720p / 1080p");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id));
  if (!ep2 || ep2.deletedAt) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let current = {
    content: ep2.content,
    script_content: ep2.scriptContent,
    title: ep2.title,
    description: ep2.description,
    status: ep2.status,
    resolution: ep2.resolution,
    phase_key: ep2.phaseKey,
    summary: ep2.summary
  }, changed = new Set(Object.keys(updates).filter((k2) => String(updates[k2] ?? "") !== String(current[k2] ?? "")));
  if (!changed.size) return success(c10);
  if (isEpisodeLocked(ep2)) {
    let e10 = new EpisodeLockedError(ep2.id, ep2.episodeNumber);
    return conflict(c10, e10.message, e10.reason);
  }
  let drizzleUpdates = { updatedAt: now() };
  if (changed.has("content") && (drizzleUpdates.content = updates.content), changed.has("script_content")) {
    let empty = !String(updates.script_content ?? "").trim();
    drizzleUpdates.scriptContent = updates.script_content, drizzleUpdates.scriptSource = empty ? null : "user", drizzleUpdates.scriptBasisHash = empty ? null : episodeContentHash(changed.has("content") ? updates.content : ep2.content);
  }
  return changed.has("title") && (drizzleUpdates.title = updates.title), changed.has("description") && (drizzleUpdates.description = updates.description), changed.has("status") && (drizzleUpdates.status = updates.status), changed.has("resolution") && (drizzleUpdates.resolution = updates.resolution), changed.has("phase_key") && (drizzleUpdates.phaseKey = updates.phase_key), changed.has("summary") && (drizzleUpdates.summary = updates.summary), await db.update(schema_exports.episodes).set(drizzleUpdates).where(eq(schema_exports.episodes.id, id)), changed.has("script_content") && markEpisodePlansStale([id]), changed.has("phase_key") && recomputePhaseShares(ep2.dramaId), success(c10);
});
app2.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), ep2;
  try {
    let result2 = await assertEpisodeUnlocked(id);
    if (!result2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
    ep2 = result2;
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
  return await db.update(schema_exports.episodes).set({ deletedAt: now(), updatedAt: now() }).where(eq(schema_exports.episodes.id, id)), recomputePhaseShares(ep2.dramaId), success(c10);
});
app2.get("/:id/characters", async (c10) => {
  let episodeId = Number(c10.req.param("id")), charIds = (await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId))).map((l2) => l2.characterId);
  if (!charIds.length) return success(c10, []);
  let result2 = (await db.select().from(schema_exports.characters)).filter((ch2) => charIds.includes(ch2.id) && !ch2.deletedAt);
  return success(c10, toSnakeCaseArray(result2));
});
app2.get("/:id/scenes", async (c10) => {
  let episodeId = Number(c10.req.param("id")), sceneIds = (await db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId))).map((l2) => l2.sceneId);
  if (!sceneIds.length) return success(c10, []);
  let result2 = (await db.select().from(schema_exports.scenes)).filter((sc2) => sceneIds.includes(sc2.id) && !sc2.deletedAt);
  return success(c10, toSnakeCaseArray(result2));
});
app2.get("/:id/props", async (c10) => {
  let episodeId = Number(c10.req.param("id")), propIds = (await db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId))).map((l2) => l2.propId);
  if (!propIds.length) return success(c10, []);
  let result2 = (await db.select().from(schema_exports.props)).filter((p) => propIds.includes(p.id) && !p.deletedAt);
  return success(c10, toSnakeCaseArray(result2));
});
app2.post("/:id/extract", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), target = body6.target;
  if (!EXTRACT_TARGETS.includes(target)) return badRequest(c10, "target \u5FC5\u987B\u662F characters / scenes / props");
  try {
    let ep2 = await assertEpisodeUnlocked(id);
    if (!ep2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
    let busy = episodeJobConflict(c10, ep2.id);
    if (busy) return busy;
    let started = startExtraction(ep2.id, ep2.dramaId, target, { model: body6.model || void 0, configId: body6.config_id ?? void 0 });
    return success(c10, { target, status: "running", already_running: !started });
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
});
app2.get("/:id/extract-status", async (c10) => {
  let id = Number(c10.req.param("id"));
  return success(c10, getExtractionStatus(id));
});
app2.get("/:id/extract/live", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id));
  return !ep2 || ep2.deletedAt ? notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728") : serveLiveChannelSse(c10, episodeExtractChannelKey(id), liveStreamRegistry, {
    extract_status: getExtractionStatus(id)
  });
});
app2.post("/:id/generate-video-prompts", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json().catch(() => ({}));
  try {
    let ep2 = await assertEpisodeUnlocked(id);
    if (!ep2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
    let busy = episodeJobConflict(c10, ep2.id);
    if (busy) return busy;
    let storyboardIds = Array.isArray(body6.storyboard_ids) ? body6.storyboard_ids.map(Number).filter((n) => Number.isInteger(n) && n > 0) : void 0, result2 = await startVideoPromptBatch(ep2.id, ep2.dramaId, { model: body6.model || void 0, configId: body6.config_id ?? void 0 }, storyboardIds);
    return result2.total === -1 ? success(c10, { status: "running", already_running: !0 }) : result2.started ? success(c10, { status: "running", total: result2.total }) : success(c10, { status: "idle", total: 0 });
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
});
app2.get("/:id/video-prompts-status", async (c10) => {
  let id = Number(c10.req.param("id"));
  return success(c10, getVideoPromptBatchStatus(id));
});
app2.get("/:id/video-prompts/live", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id));
  return !ep2 || ep2.deletedAt ? notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728") : serveLiveChannelSse(c10, episodeVideoPromptsChannelKey(id), liveStreamRegistry, {
    batch_status: getVideoPromptBatchStatus(id)
  });
});
app2.get("/:episode_id/storyboards", async (c10) => {
  let episodeId = Number(c10.req.param("episode_id")), rows = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)).orderBy(schema_exports.storyboards.storyboardNumber), links = await db.select().from(schema_exports.storyboardCharacters), charIdsByStoryboard = /* @__PURE__ */ new Map();
  for (let link of links) {
    let arr = charIdsByStoryboard.get(link.storyboardId) || [];
    arr.push(link.characterId), charIdsByStoryboard.set(link.storyboardId, arr);
  }
  let propLinks = await db.select().from(schema_exports.storyboardProps), propIdsByStoryboard = /* @__PURE__ */ new Map();
  for (let link of propLinks) {
    let arr = propIdsByStoryboard.get(link.storyboardId) || [];
    arr.push(link.propId), propIdsByStoryboard.set(link.storyboardId, arr);
  }
  let episodeCharIds = (await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId))).map((link) => link.characterId), allChars = (await db.select().from(schema_exports.characters)).filter((ch2) => episodeCharIds.includes(ch2.id) && !ch2.deletedAt), episodePropIds = (await db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId))).map((link) => link.propId), allProps = (await db.select().from(schema_exports.props)).filter((p) => episodePropIds.includes(p.id) && !p.deletedAt);
  return success(c10, rows.map((row) => ({
    ...toSnakeCase2(row),
    character_ids: charIdsByStoryboard.get(row.id) || [],
    prop_ids: propIdsByStoryboard.get(row.id) || [],
    characters: allChars.filter((ch2) => (charIdsByStoryboard.get(row.id) || []).includes(ch2.id)).map((ch2) => toSnakeCase2(ch2)),
    props: allProps.filter((p) => (propIdsByStoryboard.get(row.id) || []).includes(p.id)).map((p) => toSnakeCase2(p))
  })));
});
app2.get("/:id/generation-tasks", async (c10) => {
  let episodeId = Number(c10.req.param("id")), [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
  if (!ep2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let sbs = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)), storyboardIds = new Set(sbs.map((s) => s.id)), epScenes = await db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId)), sceneIds = new Set(epScenes.map((r) => r.sceneId));
  (await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.episodeId, episodeId))).forEach((s) => sceneIds.add(s.id));
  let epChars = await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId)), characterIds = new Set(epChars.map((r) => r.characterId)), dramaProps = await db.select().from(schema_exports.props).where(eq(schema_exports.props.dramaId, ep2.dramaId)), propIds = new Set(dramaProps.map((p) => p.id)), tasks3 = (await db.select().from(schema_exports.sysTask).where(eq(schema_exports.sysTask.dramaId, ep2.dramaId))).filter(
    (t2) => t2.storyboardId && storyboardIds.has(t2.storyboardId) || t2.sceneId && sceneIds.has(t2.sceneId) || t2.characterId && characterIds.has(t2.characterId) || t2.propId && propIds.has(t2.propId)
  ).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")), merges = (await db.select().from(schema_exports.videoMerges).where(and(eq(schema_exports.videoMerges.episodeId, episodeId), isNull(schema_exports.videoMerges.deletedAt)))).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).slice(0, 20);
  return success(c10, {
    tasks: toSnakeCaseArray(tasks3),
    merges: toSnakeCaseArray(merges)
  });
});
app2.post("/:id/complete", async (c10) => {
  let id = Number(c10.req.param("id")), [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id));
  return !ep2 || ep2.deletedAt ? notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728") : ep2.completedAt ? conflict(c10, "\u8BE5\u96C6\u5DF2\u6807\u8BB0\u5B8C\u6210", "already_completed") : !(await db.select().from(schema_exports.videoMerges).where(and(eq(schema_exports.videoMerges.episodeId, id), isNull(schema_exports.videoMerges.deletedAt)))).some((m) => m.status === "completed") && !ep2.videoUrl ? conflict(c10, "\u8BF7\u5148\u5B8C\u6210\u62FC\u63A5\u5BFC\u51FA\u518D\u6807\u8BB0\u6210\u7247\u5B8C\u6210", "no_completed_merge") : (await db.update(schema_exports.episodes).set({ completedAt: now(), updatedAt: now() }).where(eq(schema_exports.episodes.id, id)), success(c10, { locked: !0 }));
});
app2.post("/:id/reopen", async (c10) => {
  let id = Number(c10.req.param("id")), [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id));
  return ep2 ? (await db.update(schema_exports.episodes).set({ completedAt: null, updatedAt: now() }).where(eq(schema_exports.episodes.id, id)), success(c10, { locked: !1 })) : notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
});
app2.delete("/:id/props/:propId", async (c10) => {
  let episodeId = Number(c10.req.param("id")), propId = Number(c10.req.param("propId"));
  try {
    if (!await assertEpisodeUnlocked(episodeId)) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
  await db.delete(schema_exports.episodeProps).where(and(eq(schema_exports.episodeProps.episodeId, episodeId), eq(schema_exports.episodeProps.propId, propId)));
  let sbs = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId));
  for (let sb2 of sbs)
    await db.delete(schema_exports.storyboardProps).where(and(eq(schema_exports.storyboardProps.storyboardId, sb2.id), eq(schema_exports.storyboardProps.propId, propId)));
  return success(c10);
});
app2.get("/:id/pipeline-status", async (c10) => {
  let episodeId = Number(c10.req.param("id")), [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
  if (!ep2) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let chars = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.dramaId, ep2.dramaId)), scenes2 = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.dramaId, ep2.dramaId)), sbs = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)), merges = await db.select().from(schema_exports.videoMerges).where(eq(schema_exports.videoMerges.episodeId, episodeId)), sbsWithImage = sbs.filter((s) => s.composedImage), sbsWithVideo = sbs.filter((s) => s.videoUrl), latestMerge = merges[merges.length - 1];
  function stepStatus(done, partial3) {
    return done ? "done" : partial3 ? "partial" : "pending";
  }
  return success(c10, {
    episode_id: episodeId,
    steps: {
      script_rewrite: { status: ep2.scriptContent ? "done" : ep2.content ? "ready" : "pending" },
      extract_characters: { status: stepStatus(chars.length > 0), count: chars.length },
      extract_scenes: { status: stepStatus(scenes2.length > 0), count: scenes2.length },
      extract_storyboards: { status: stepStatus(sbs.length > 0), count: sbs.length },
      generate_images: { status: stepStatus(sbsWithImage.length === sbs.length && sbs.length > 0, sbsWithImage.length > 0), completed: sbsWithImage.length, total: sbs.length },
      generate_videos: { status: stepStatus(sbsWithVideo.length === sbs.length && sbs.length > 0, sbsWithVideo.length > 0), completed: sbsWithVideo.length, total: sbs.length },
      merge_episode: { status: latestMerge?.status === "completed" ? "done" : latestMerge ? latestMerge.status : "pending", merged_url: latestMerge?.mergedUrl }
    }
  });
});
var episodes_default = app2;

export { app2, episodeJobConflict, episodes_default };
