// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { EpisodeLockedError, assertEpisodeUnlocked, assertStoryboardEpisodeUnlocked } from "../services/episode-lock";
import { badRequest, conflict, created, now, success } from "../utils/response";
import { logTaskPayload, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { toSnakeCase2 } from "../utils/transform";
import { Hono } from "hono";
import { and, eq, inArray, isNull } from "drizzle-orm";

var app3 = new Hono();
async function syncStoryboardCharacters2(storyboardId, characterIds) {
  await db.delete(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, storyboardId));
  let uniqueIds = [...new Set((characterIds || []).filter(Boolean))];
  if (uniqueIds.length)
    for (let characterId of uniqueIds)
      await db.insert(schema_exports.storyboardCharacters).values({
        storyboardId,
        characterId
      });
}
async function getStoryboardCharacterIds(storyboardId) {
  return (await db.select().from(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, storyboardId))).map((link) => link.characterId);
}
async function syncStoryboardProps2(storyboardId, propIds) {
  await db.delete(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, storyboardId));
  let uniqueIds = [...new Set((propIds || []).filter(Boolean))];
  if (uniqueIds.length)
    for (let propId of uniqueIds)
      await db.insert(schema_exports.storyboardProps).values({
        storyboardId,
        propId
      });
}
async function getStoryboardPropIds(storyboardId) {
  return (await db.select().from(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, storyboardId))).map((link) => link.propId);
}
async function validateStoryboardBindings2(episodeId, sceneId, characterIds, propIds) {
  let sceneLinks = await db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId)), episodeSceneIds = new Set(sceneLinks.map((link) => link.sceneId)), characterLinks = await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId)), episodeCharacterIds = new Set(characterLinks.map((link) => link.characterId)), propLinks = await db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId)), episodePropIds = new Set(propLinks.map((link) => link.propId));
  if (sceneId != null) {
    if (!episodeSceneIds.has(sceneId)) throw new Error("scene_id \u5FC5\u987B\u6765\u81EA\u5F53\u524D\u96C6\u5DF2\u5173\u8054\u573A\u666F");
    let scene = db.select({ deletedAt: schema_exports.scenes.deletedAt }).from(schema_exports.scenes).where(eq(schema_exports.scenes.id, sceneId)).get();
    if (!scene || scene.deletedAt) throw new Error("scene_id \u5BF9\u5E94\u573A\u666F\u5DF2\u88AB\u5220\u9664\uFF0C\u65E0\u6CD5\u7ED1\u5B9A");
  }
  if ((characterIds || []).filter((id) => !episodeCharacterIds.has(id)).length) throw new Error("character_ids \u5FC5\u987B\u6765\u81EA\u5F53\u524D\u96C6\u5DF2\u5173\u8054\u89D2\u8272");
  let charIds = (characterIds || []).filter(Boolean);
  if (charIds.length) {
    let liveChars = db.select({ id: schema_exports.characters.id }).from(schema_exports.characters).where(and(inArray(schema_exports.characters.id, charIds), isNull(schema_exports.characters.deletedAt))).all(), liveCharSet = new Set(liveChars.map((c10) => c10.id));
    if (charIds.filter((id) => !liveCharSet.has(id)).length) throw new Error("character_ids \u5305\u542B\u5DF2\u5220\u9664\u7684\u89D2\u8272\uFF0C\u65E0\u6CD5\u7ED1\u5B9A");
  }
  if ((propIds || []).filter((id) => !episodePropIds.has(id)).length) throw new Error("prop_ids \u5FC5\u987B\u6765\u81EA\u5F53\u524D\u96C6\u5DF2\u5173\u8054\u9053\u5177");
  let pIds = (propIds || []).filter(Boolean);
  if (pIds.length) {
    let liveProps = db.select({ id: schema_exports.props.id }).from(schema_exports.props).where(and(inArray(schema_exports.props.id, pIds), isNull(schema_exports.props.deletedAt))).all(), livePropSet = new Set(liveProps.map((p) => p.id));
    if (pIds.filter((id) => !livePropSet.has(id)).length) throw new Error("prop_ids \u5305\u542B\u5DF2\u5220\u9664\u7684\u9053\u5177\uFF0C\u65E0\u6CD5\u7ED1\u5B9A");
  }
}
app3.post("/", async (c10) => {
  let body6 = await c10.req.json();
  try {
    if (!await assertEpisodeUnlocked(body6.episode_id)) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
  let ts2 = now();
  logTaskStart("StoryboardAPI", "create", {
    episodeId: body6.episode_id,
    shotNumber: body6.storyboard_number || 1,
    sceneId: body6.scene_id,
    characterIds: body6.character_ids
  }), logTaskPayload("StoryboardAPI", "create body", body6), await validateStoryboardBindings2(body6.episode_id, body6.scene_id, body6.character_ids, body6.prop_ids);
  let res = await db.insert(schema_exports.storyboards).values({
    episodeId: body6.episode_id,
    storyboardNumber: body6.storyboard_number || 1,
    title: body6.title,
    description: body6.description,
    sceneId: body6.scene_id,
    duration: body6.duration || 10,
    createdAt: ts2,
    updatedAt: ts2
  });
  await syncStoryboardCharacters2(getInsertId(res), body6.character_ids || []), await syncStoryboardProps2(getInsertId(res), body6.prop_ids || []);
  let [result2] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, getInsertId(res)));
  return logTaskSuccess("StoryboardAPI", "create", {
    storyboardId: result2.id,
    episodeId: result2.episodeId,
    shotNumber: result2.storyboardNumber
  }), created(c10, {
    ...toSnakeCase2(result2),
    character_ids: await getStoryboardCharacterIds(result2.id),
    prop_ids: await getStoryboardPropIds(result2.id)
  });
});
app3.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json();
  try {
    if (!await assertStoryboardEpisodeUnlocked(id)) return badRequest(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
  let [storyboard] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, id));
  if (!storyboard) return badRequest(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  logTaskStart("StoryboardAPI", "update", {
    storyboardId: id,
    episodeId: storyboard.episodeId,
    fields: Object.keys(body6)
  }), logTaskPayload("StoryboardAPI", "update body", body6);
  let fieldMap = {
    title: "title",
    description: "description",
    shot_type: "shotType",
    angle: "angle",
    movement: "movement",
    duration: "duration",
    video_prompt: "videoPrompt",
    image_prompt: "imagePrompt",
    scene_id: "sceneId",
    location: "location",
    time: "time",
    atmosphere: "atmosphere",
    result: "result",
    bgm_prompt: "bgmPrompt",
    sound_effect: "soundEffect",
    video_url: "videoUrl"
  }, updates = { updatedAt: now() };
  for (let [snakeKey, camelKey] of Object.entries(fieldMap))
    snakeKey in body6 && (updates[camelKey] = body6[snakeKey]);
  return await validateStoryboardBindings2(
    storyboard.episodeId,
    "scene_id" in body6 ? body6.scene_id : storyboard.sceneId,
    "character_ids" in body6 ? body6.character_ids : await getStoryboardCharacterIds(id),
    "prop_ids" in body6 ? body6.prop_ids : await getStoryboardPropIds(id)
  ), await db.update(schema_exports.storyboards).set(updates).where(eq(schema_exports.storyboards.id, id)), "character_ids" in body6 && await syncStoryboardCharacters2(id, body6.character_ids || []), "prop_ids" in body6 && await syncStoryboardProps2(id, body6.prop_ids || []), (Object.keys(fieldMap).some((k2) => k2 !== "video_url" && k2 in body6) || "character_ids" in body6 || "prop_ids" in body6) && await db.update(schema_exports.episodes).set({ storyboardSource: "user", updatedAt: now() }).where(eq(schema_exports.episodes.id, storyboard.episodeId)), logTaskSuccess("StoryboardAPI", "update", {
    storyboardId: id,
    updatedFields: Object.keys(updates),
    characterIds: body6.character_ids,
    propIds: body6.prop_ids
  }), success(c10);
});
app3.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  try {
    if (!await assertStoryboardEpisodeUnlocked(id)) return badRequest(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  } catch (e10) {
    if (e10 instanceof EpisodeLockedError) return conflict(c10, e10.message, e10.reason);
    throw e10;
  }
  return logTaskStart("StoryboardAPI", "delete", { storyboardId: id }), await db.delete(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, id)), await db.delete(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, id)), await db.delete(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, id)), logTaskSuccess("StoryboardAPI", "delete", { storyboardId: id }), success(c10);
});
var storyboards_default = app3;

export { app3, getStoryboardCharacterIds, getStoryboardPropIds, storyboards_default, syncStoryboardCharacters2, syncStoryboardProps2, validateStoryboardBindings2 };
