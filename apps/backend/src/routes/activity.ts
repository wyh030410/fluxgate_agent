// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getInFlightPlanDramaIds } from "../services/episode-plan";
import { success } from "../utils/response";
import { Hono } from "hono";
import { and, eq, inArray, isNull } from "drizzle-orm";

var app27 = new Hono(), ACTIVE_MEDIA_STATUSES = ["pending", "processing"], ACTIVE_TEXT_JOB_STATUSES = ["queued", "running"];
function sortedUniquePositiveIds(ids2) {
  let set3 = /* @__PURE__ */ new Set();
  for (let id of ids2)
    typeof id == "number" && Number.isInteger(id) && id > 0 && set3.add(id);
  return [...set3].sort((a, b) => a - b);
}
async function queryActiveDirectorIds() {
  let [takeRows, exportRows] = await Promise.all([
    db.select({ projectId: schema_exports.directorShots.projectId }).from(schema_exports.directorTakes).innerJoin(
      schema_exports.directorShots,
      and(
        eq(schema_exports.directorShots.id, schema_exports.directorTakes.shotId),
        isNull(schema_exports.directorShots.deletedAt)
      )
    ).where(inArray(schema_exports.directorTakes.status, [...ACTIVE_MEDIA_STATUSES])),
    db.select({ projectId: schema_exports.directorExports.projectId }).from(schema_exports.directorExports).where(inArray(schema_exports.directorExports.status, [...ACTIVE_MEDIA_STATUSES]))
  ]), candidateIds = sortedUniquePositiveIds([
    ...takeRows.map((r) => r.projectId),
    ...exportRows.map((r) => r.projectId)
  ]);
  if (candidateIds.length === 0) return [];
  let validProjects = await db.select({ id: schema_exports.directorProjects.id }).from(schema_exports.directorProjects).where(
    and(
      inArray(schema_exports.directorProjects.id, candidateIds),
      isNull(schema_exports.directorProjects.deletedAt)
    )
  );
  return sortedUniquePositiveIds(validProjects.map((p) => p.id));
}
async function queryActiveDramaIds() {
  let candidateIds = new Set(getInFlightPlanDramaIds()), [textJobRows, coverRows, mergeRows, sysTaskRows] = await Promise.all([
    db.select({ dramaId: schema_exports.textJobs.dramaId }).from(schema_exports.textJobs).where(inArray(schema_exports.textJobs.status, [...ACTIVE_TEXT_JOB_STATUSES])),
    db.select({ dramaId: schema_exports.episodeCovers.dramaId }).from(schema_exports.episodeCovers).where(inArray(schema_exports.episodeCovers.status, [...ACTIVE_MEDIA_STATUSES])),
    db.select({
      dramaId: schema_exports.videoMerges.dramaId,
      episodeId: schema_exports.videoMerges.episodeId
    }).from(schema_exports.videoMerges).where(
      and(
        inArray(schema_exports.videoMerges.status, [...ACTIVE_MEDIA_STATUSES]),
        isNull(schema_exports.videoMerges.deletedAt)
      )
    ),
    db.select({
      dramaId: schema_exports.sysTask.dramaId,
      storyboardId: schema_exports.sysTask.storyboardId,
      characterId: schema_exports.sysTask.characterId,
      sceneId: schema_exports.sysTask.sceneId,
      propId: schema_exports.sysTask.propId
    }).from(schema_exports.sysTask).where(inArray(schema_exports.sysTask.status, [...ACTIVE_MEDIA_STATUSES]))
  ]);
  for (let r of textJobRows)
    r.dramaId && candidateIds.add(r.dramaId);
  for (let r of coverRows)
    r.dramaId && candidateIds.add(r.dramaId);
  let unresolvedEpisodeIds = /* @__PURE__ */ new Set();
  for (let r of mergeRows)
    r.dramaId ? candidateIds.add(r.dramaId) : r.episodeId && unresolvedEpisodeIds.add(r.episodeId);
  let unresolvedStoryboardIds = /* @__PURE__ */ new Set(), unresolvedCharacterIds = /* @__PURE__ */ new Set(), unresolvedSceneIds = /* @__PURE__ */ new Set(), unresolvedPropIds = /* @__PURE__ */ new Set();
  for (let r of sysTaskRows) {
    if (r.dramaId) {
      candidateIds.add(r.dramaId);
      continue;
    }
    r.storyboardId && unresolvedStoryboardIds.add(r.storyboardId), r.characterId && unresolvedCharacterIds.add(r.characterId), r.sceneId && unresolvedSceneIds.add(r.sceneId), r.propId && unresolvedPropIds.add(r.propId);
  }
  if (unresolvedStoryboardIds.size > 0) {
    let sbRows = await db.select({ dramaId: schema_exports.episodes.dramaId }).from(schema_exports.storyboards).innerJoin(
      schema_exports.episodes,
      and(
        eq(schema_exports.episodes.id, schema_exports.storyboards.episodeId),
        isNull(schema_exports.episodes.deletedAt)
      )
    ).where(
      and(
        inArray(schema_exports.storyboards.id, [...unresolvedStoryboardIds]),
        isNull(schema_exports.storyboards.deletedAt)
      )
    );
    for (let r of sbRows)
      r.dramaId && candidateIds.add(r.dramaId);
  }
  if (unresolvedEpisodeIds.size > 0) {
    let epRows = await db.select({ dramaId: schema_exports.episodes.dramaId }).from(schema_exports.episodes).where(
      and(
        inArray(schema_exports.episodes.id, [...unresolvedEpisodeIds]),
        isNull(schema_exports.episodes.deletedAt)
      )
    );
    for (let r of epRows)
      r.dramaId && candidateIds.add(r.dramaId);
  }
  if (unresolvedCharacterIds.size > 0) {
    let chRows = await db.select({ dramaId: schema_exports.characters.dramaId }).from(schema_exports.characters).where(
      and(
        inArray(schema_exports.characters.id, [...unresolvedCharacterIds]),
        isNull(schema_exports.characters.deletedAt)
      )
    );
    for (let r of chRows)
      r.dramaId && candidateIds.add(r.dramaId);
  }
  if (unresolvedSceneIds.size > 0) {
    let scRows = await db.select({ dramaId: schema_exports.scenes.dramaId }).from(schema_exports.scenes).where(
      and(
        inArray(schema_exports.scenes.id, [...unresolvedSceneIds]),
        isNull(schema_exports.scenes.deletedAt)
      )
    );
    for (let r of scRows)
      r.dramaId && candidateIds.add(r.dramaId);
  }
  if (unresolvedPropIds.size > 0) {
    let prRows = await db.select({ dramaId: schema_exports.props.dramaId }).from(schema_exports.props).where(
      and(
        inArray(schema_exports.props.id, [...unresolvedPropIds]),
        isNull(schema_exports.props.deletedAt)
      )
    );
    for (let r of prRows)
      r.dramaId && candidateIds.add(r.dramaId);
  }
  let rawIds = sortedUniquePositiveIds(candidateIds);
  if (rawIds.length === 0) return [];
  let validDramas = await db.select({ id: schema_exports.dramas.id }).from(schema_exports.dramas).where(
    and(
      inArray(schema_exports.dramas.id, rawIds),
      isNull(schema_exports.dramas.deletedAt)
    )
  );
  return sortedUniquePositiveIds(validDramas.map((d) => d.id));
}
function queryStreamingAssistantThreads() {
  return db.select({ id: schema_exports.assistantThreads.id, projectId: schema_exports.assistantThreads.projectId }).from(schema_exports.assistantThreads).where(
    and(
      eq(schema_exports.assistantThreads.status, "streaming"),
      eq(schema_exports.assistantThreads.isArchived, 0),
      eq(schema_exports.assistantThreads.projectType, "drama")
    )
  ).all();
}
app27.get("/", async (c10) => {
  let [drama, director] = await Promise.all([
    queryActiveDramaIds(),
    queryActiveDirectorIds()
  ]), threads = queryStreamingAssistantThreads();
  return success(c10, {
    drama: sortedUniquePositiveIds([...drama, ...threads.map((t2) => t2.projectId)]),
    director,
    assistant_threads: sortedUniquePositiveIds(threads.map((t2) => t2.id))
  });
});
var activity_default = app27;

export { ACTIVE_MEDIA_STATUSES, ACTIVE_TEXT_JOB_STATUSES, activity_default, app27, queryActiveDirectorIds, queryActiveDramaIds, queryStreamingAssistantThreads, sortedUniquePositiveIds };
