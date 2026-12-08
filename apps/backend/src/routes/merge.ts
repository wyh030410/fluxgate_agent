// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { EpisodeLockedError, assertEpisodeUnlocked } from "../services/episode-lock";
import { mergeEpisodeVideos } from "../services/ffmpeg-merge";
import { badRequest, conflict, success } from "../utils/response";
import { logTaskError, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { toSnakeCase2 } from "../utils/transform";
import { Hono } from "hono";
import { and, eq, isNull } from "drizzle-orm";

/* ---- */

var app12 = new Hono();
app12.post("/episodes/:id/merge", async (c10) => {
  let episodeId = Number(c10.req.param("id")), ep2;
  try {
    if (ep2 = await assertEpisodeUnlocked(episodeId), !ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
  let storyboardIds;
  try {
    let body6 = await c10.req.json();
    Array.isArray(body6?.storyboard_ids) && (storyboardIds = body6.storyboard_ids.map(Number).filter(Boolean));
  } catch {
  }
  try {
    logTaskStart("MergeAPI", "episode-merge", { episodeId, dramaId: ep2.dramaId, storyboardIds });
    let mergeId = await mergeEpisodeVideos(episodeId, ep2.dramaId, storyboardIds);
    return logTaskSuccess("MergeAPI", "episode-merge", { episodeId, mergeId }), success(c10, { merge_id: mergeId, status: "processing" });
  } catch (err) {
    return logTaskError("MergeAPI", "episode-merge", { episodeId, error: err.message }), badRequest(c10, err.message);
  }
});
app12.get("/episodes/:id/merge", async (c10) => {
  let episodeId = Number(c10.req.param("id")), merges = await db.select().from(schema_exports.videoMerges).where(eq(schema_exports.videoMerges.episodeId, episodeId)), latest = merges[merges.length - 1];
  return latest ? success(c10, toSnakeCase2(latest)) : success(c10, null);
});
app12.get("/episodes/:id/merges", async (c10) => {
  let episodeId = Number(c10.req.param("id")), merges = await db.select().from(schema_exports.videoMerges).where(and(eq(schema_exports.videoMerges.episodeId, episodeId), isNull(schema_exports.videoMerges.deletedAt)));
  return merges.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")), success(c10, merges.slice(0, 30).map(toSnakeCase2));
});
var merge_default = app12;

export { app12, merge_default };
