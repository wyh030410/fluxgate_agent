// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { and, eq, isNull } from "drizzle-orm";

function computeEpisodeStatus(ep2, storyboardCount, videoDoneCount) {
  return ep2.completedAt ? "completed" : ep2.scriptContent?.trim() || storyboardCount > 0 || videoDoneCount > 0 || ep2.videoUrl ? "in_progress" : "not_started";
}
async function buildDramaOverview(dramaId) {
  let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId));
  if (!drama || drama.deletedAt) return null;
  let episodes2 = await db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(schema_exports.episodes.episodeNumber), phases = await db.select().from(schema_exports.storyPhases).where(eq(schema_exports.storyPhases.dramaId, dramaId)).orderBy(schema_exports.storyPhases.sortOrder), allStoryboards = await db.select().from(schema_exports.storyboards), allMerges = await db.select().from(schema_exports.videoMerges), episodeRows = episodes2.map((ep2) => {
    let sbs = allStoryboards.filter((s) => s.episodeId === ep2.id && !s.deletedAt), videoDone = sbs.filter((s) => s.videoUrl).length, latestMerge = allMerges.filter((m) => m.episodeId === ep2.id && !m.deletedAt).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).find((m) => m.status === "completed");
    return {
      id: ep2.id,
      episode_number: ep2.episodeNumber,
      title: ep2.title,
      summary: ep2.summary ?? null,
      phase_key: ep2.phaseKey ?? null,
      status: computeEpisodeStatus(
        { completedAt: ep2.completedAt, scriptContent: ep2.scriptContent, videoUrl: ep2.videoUrl },
        sbs.length,
        videoDone
      ),
      locked: !!ep2.completedAt,
      completed_at: ep2.completedAt ?? null,
      storyboard_count: sbs.length,
      video_done_count: videoDone,
      merged_video_url: latestMerge?.mergedUrl ?? null
    };
  });
  return {
    drama: { id: drama.id, title: drama.title, style: drama.style, default_video_config_id: drama.defaultVideoConfigId ?? null },
    phases: phases.map((p) => ({
      id: p.id,
      phase_key: p.phaseKey,
      title: p.title,
      summary: p.summary,
      sort_order: p.sortOrder || 0,
      share_pct: p.sharePct,
      target_share_pct: p.targetSharePct
    })),
    episodes: episodeRows
  };
}
async function buildAssetLinks(dramaId) {
  let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId));
  if (!drama || drama.deletedAt) return null;
  let episodes2 = await db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(schema_exports.episodes.episodeNumber), epMap = new Map(episodes2.map((ep2) => [ep2.id, ep2])), linkOf = (ep2) => ({
    episode_id: ep2.id,
    episode_number: ep2.episodeNumber,
    episode_title: ep2.title,
    phase_key: ep2.phaseKey ?? null
  }), sorted = (links) => {
    let seen = /* @__PURE__ */ new Set();
    return (links || []).filter((l2) => !seen.has(l2.episode_id) && seen.add(l2.episode_id)).sort((a, b) => a.episode_number - b.episode_number);
  }, chars = await db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNull(schema_exports.characters.deletedAt))), epChars = await db.select().from(schema_exports.episodeCharacters), characterMap = /* @__PURE__ */ new Map();
  for (let link of epChars) {
    let ep2 = epMap.get(link.episodeId);
    if (!ep2) continue;
    let arr = characterMap.get(link.characterId) || [];
    arr.push(linkOf(ep2)), characterMap.set(link.characterId, arr);
  }
  let scenes2 = await db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, dramaId), isNull(schema_exports.scenes.deletedAt))), epScenes = await db.select().from(schema_exports.episodeScenes), sceneMap = /* @__PURE__ */ new Map();
  for (let link of epScenes) {
    let ep2 = epMap.get(link.episodeId);
    if (!ep2) continue;
    let arr = sceneMap.get(link.sceneId) || [];
    arr.push(linkOf(ep2)), sceneMap.set(link.sceneId, arr);
  }
  for (let scene of scenes2)
    if (scene.episodeId) {
      let ep2 = epMap.get(scene.episodeId);
      if (!ep2) continue;
      let arr = sceneMap.get(scene.id) || [];
      arr.some((a) => a.episode_id === ep2.id) || (arr.push(linkOf(ep2)), sceneMap.set(scene.id, arr));
    }
  let props2 = await db.select().from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, dramaId), isNull(schema_exports.props.deletedAt))), epProps = await db.select().from(schema_exports.episodeProps), propMap = /* @__PURE__ */ new Map();
  for (let link of epProps) {
    let ep2 = epMap.get(link.episodeId);
    if (!ep2) continue;
    let arr = propMap.get(link.propId) || [];
    arr.push({
      ...linkOf(ep2),
      importance: link.importance ?? null,
      importance_reason: link.importanceReason ?? null
    }), propMap.set(link.propId, arr);
  }
  return {
    characters: chars.map((ch2) => ({
      id: ch2.id,
      name: ch2.name,
      image_url: ch2.imageUrl,
      episodes: sorted(characterMap.get(ch2.id))
    })),
    scenes: scenes2.map((sc2) => ({
      id: sc2.id,
      location: sc2.location,
      image_url: sc2.imageUrl,
      episodes: sorted(sceneMap.get(sc2.id))
    })),
    props: props2.map((p) => ({
      id: p.id,
      name: p.name,
      image_url: p.imageUrl,
      episodes: sorted(propMap.get(p.id))
    }))
  };
}

export { buildAssetLinks, buildDramaOverview, computeEpisodeStatus };
