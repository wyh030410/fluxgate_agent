// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { and, eq, inArray, isNull } from "drizzle-orm";

var STAGE_ORDER = ["plan", "rewrite", "assets", "storyboard", "production", "continue"];
function computeState(done, total2) {
  return total2 > 0 && done === total2 ? "done" : done > 0 ? "active" : "todo";
}
async function getDramaStageProgress(dramaId) {
  let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId));
  if (!drama || drama.deletedAt) return null;
  let episodes2 = await db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))), episodeCount = episodes2.length, hasSource = !!String(drama.sourceText || "").trim(), hasEpisodes = episodeCount > 0, planState;
  hasEpisodes ? planState = "done" : hasSource ? planState = "active" : planState = "todo";
  let rewriteDone = episodes2.filter((e10) => !!String(e10.scriptContent || "").trim()).length, [chars, scns, prps] = await Promise.all([
    db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNull(schema_exports.characters.deletedAt))),
    db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, dramaId), isNull(schema_exports.scenes.deletedAt))),
    db.select().from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, dramaId), isNull(schema_exports.props.deletedAt)))
  ]), assetsTotal = chars.length + scns.length + prps.length, assetsDone = chars.filter((c10) => !!c10.imageUrl).length + scns.filter((s) => !!s.imageUrl).length + prps.filter((p) => !!p.imageUrl).length, assetsState = assetsTotal === 0 ? "todo" : computeState(assetsDone, assetsTotal), storyboardDone = 0, hasAnyStoryboardVideo = !1;
  if (episodeCount > 0) {
    let episodeIds = episodes2.map((e10) => e10.id), allStoryboards = await db.select().from(schema_exports.storyboards).where(and(inArray(schema_exports.storyboards.episodeId, episodeIds), isNull(schema_exports.storyboards.deletedAt))), sbByEp = /* @__PURE__ */ new Map();
    for (let sb2 of allStoryboards) {
      let arr = sbByEp.get(sb2.episodeId) ?? [];
      arr.push(sb2), sbByEp.set(sb2.episodeId, arr);
    }
    storyboardDone = episodes2.filter((e10) => (sbByEp.get(e10.id)?.length ?? 0) > 0).length, hasAnyStoryboardVideo = allStoryboards.some((sb2) => !!sb2.composedVideoUrl || !!sb2.videoUrl);
  }
  let productionDone = episodes2.filter((e10) => !!e10.completedAt).length, productionState;
  episodeCount === 0 ? productionState = "todo" : productionDone === episodeCount ? productionState = "done" : productionDone > 0 || hasAnyStoryboardVideo ? productionState = "active" : productionState = "todo";
  let continueDone = productionDone, stages = {
    plan: { state: planState, done: planState === "done" ? 1 : 0, total: 1 },
    rewrite: { state: computeState(rewriteDone, episodeCount), done: rewriteDone, total: episodeCount },
    assets: { state: assetsState, done: assetsDone, total: assetsTotal },
    storyboard: { state: computeState(storyboardDone, episodeCount), done: storyboardDone, total: episodeCount },
    production: { state: productionState, done: productionDone, total: episodeCount },
    continue: { state: computeState(continueDone, episodeCount), done: continueDone, total: episodeCount }
  }, next_stage = STAGE_ORDER.find((s) => stages[s].state !== "done") ?? "continue";
  return { stages, next_stage };
}

export { STAGE_ORDER, computeState, getDramaStageProgress };
