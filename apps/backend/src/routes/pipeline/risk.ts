// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { assessEpisodeShotRisks } from "../../services/shot-risk";
import { VIDEO_MODEL_CATALOG, findCatalogModel } from "../../services/video-model-catalog";
import { badRequest, notFound, success } from "../../utils/response";
import { Hono } from "hono";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";

/* ---- */
var app31 = new Hono();
function parseModels2(raw2) {
  if (!raw2) return [];
  try {
    let v10 = JSON.parse(raw2);
    return Array.isArray(v10) ? v10.map(String).filter(Boolean) : [];
  } catch {
    return raw2.split(",").map((s) => s.trim()).filter(Boolean);
  }
}
var norm2 = (s) => (s || "").trim().toLowerCase();
function catalogRefLimit(provider2, model) {
  let exact = findCatalogModel(provider2, model);
  if (exact) return exact.max_reference_images;
  let prefix = VIDEO_MODEL_CATALOG.find((c10) => c10.provider === norm2(provider2) && norm2(model).startsWith(norm2(c10.model)));
  return prefix ? prefix.max_reference_images : null;
}
function videoConfig(id) {
  if (!id) return null;
  let row = db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, id)).get();
  return row && row.serviceType === "video" && row.isActive !== !1 ? row : null;
}
function resolveRefLimit(query, episode) {
  let q10 = Number(query.ref_limit);
  if (Number.isInteger(q10) && q10 >= 1 && q10 <= 20) return { ref_limit: q10, ref_limit_source: "query", video_model: null };
  let drama = db.select({ v: schema_exports.dramas.defaultVideoConfigId }).from(schema_exports.dramas).where(eq(schema_exports.dramas.id, episode.dramaId)).get(), active = db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.serviceType, "video")).all().filter((c10) => c10.isActive !== !1).sort((a, b) => (b.priority || 0) - (a.priority || 0) || a.id - b.id)[0] || null, cfg = videoConfig(Number(query.config_id) || null) || videoConfig(episode.videoConfigId) || videoConfig(drama?.v) || active;
  if (cfg) {
    let model = (query.model || "").trim() || parseModels2(cfg.model)[0] || "", limit = catalogRefLimit(cfg.provider || "", model), video_model = { config_id: cfg.id, provider: norm2(cfg.provider), model };
    return limit ? { ref_limit: limit, ref_limit_source: "catalog", video_model } : { ref_limit: 9, ref_limit_source: "default", video_model };
  }
  return { ref_limit: 9, ref_limit_source: "default", video_model: null };
}
app31.get("/episodes/:id/shot-risks", (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest(c10, "\u65E0\u6548\u7684\u5267\u96C6 ID");
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, id)).get();
  if (!ep2 || ep2.deletedAt) return notFound(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let limit = resolveRefLimit(c10.req.query(), { videoConfigId: ep2.videoConfigId, dramaId: ep2.dramaId }), rows = db.select().from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, id), isNull(schema_exports.storyboards.deletedAt))).orderBy(asc(schema_exports.storyboards.storyboardNumber)).all(), sbIds = rows.map((r) => r.id), liveChars = db.select({ id: schema_exports.characters.id, name: schema_exports.characters.name }).from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, ep2.dramaId), isNull(schema_exports.characters.deletedAt))).all(), liveCharIds = new Set(liveChars.map((ch2) => ch2.id)), liveProps = new Set(db.select({ id: schema_exports.props.id }).from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, ep2.dramaId), isNull(schema_exports.props.deletedAt))).all().map((p) => p.id)), liveScenes = new Set(db.select({ id: schema_exports.scenes.id }).from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, ep2.dramaId), isNull(schema_exports.scenes.deletedAt))).all().map((s) => s.id)), charLinks = sbIds.length ? db.select().from(schema_exports.storyboardCharacters).where(inArray(schema_exports.storyboardCharacters.storyboardId, sbIds)).all() : [], propLinks = sbIds.length ? db.select().from(schema_exports.storyboardProps).where(inArray(schema_exports.storyboardProps.storyboardId, sbIds)).all() : [], speakerNames = liveChars.map((ch2) => ch2.name), result2 = assessEpisodeShotRisks(rows.map((sb2) => ({
    storyboard_id: sb2.id,
    number: sb2.storyboardNumber,
    title: sb2.title,
    duration: sb2.duration,
    description: sb2.description,
    scene_id: sb2.sceneId != null && liveScenes.has(sb2.sceneId) ? sb2.sceneId : null,
    character_ids: charLinks.filter((l2) => l2.storyboardId === sb2.id && liveCharIds.has(l2.characterId)).map((l2) => l2.characterId),
    prop_ids: propLinks.filter((l2) => l2.storyboardId === sb2.id && liveProps.has(l2.propId)).map((l2) => l2.propId),
    speaker_names: speakerNames
  })), { refLimit: limit.ref_limit });
  return success(c10, { episode_id: id, ...limit, ...result2 });
});
var risk_default = app31;

export { app31, catalogRefLimit, norm2, parseModels2, resolveRefLimit, risk_default, videoConfig };
