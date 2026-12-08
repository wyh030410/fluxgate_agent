// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getDeleteImpact, restoreAsset, softDeleteAsset } from "../services/asset-trash";
import { EpisodeLockedError, isEpisodeLocked } from "../services/episode-lock";
import { ensureSceneFinalPrompt } from "../services/final-prompt";
import { generateImage } from "../services/generation";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { getDramaStylePrompt } from "../services/style-preset";
import { badRequest, conflict, created, notFound, now, success } from "../utils/response";
import { logTaskError, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { Hono } from "hono";
import { and, eq } from "drizzle-orm";

/* ---- */

var app4 = new Hono();
app4.post("/", async (c10) => {
  let body6 = await c10.req.json();
  if (!body6.drama_id) return badRequest(c10, "drama_id \u5FC5\u586B");
  if (!body6.location?.trim()) return badRequest(c10, "\u5730\u70B9\u5FC5\u586B");
  let linkEpisodeId = null;
  if (body6.episode_id) {
    let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id))).get();
    if (!ep2 || ep2.deletedAt || ep2.dramaId !== Number(body6.drama_id)) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728\u6216\u4E0D\u5C5E\u4E8E\u8BE5\u9879\u76EE");
    if (isEpisodeLocked(ep2)) return conflict(c10, new EpisodeLockedError(ep2.id, ep2.episodeNumber).message, "episode_locked");
    linkEpisodeId = ep2.id;
  }
  let ts2 = now(), res = await db.insert(schema_exports.scenes).values({
    dramaId: body6.drama_id,
    episodeId: linkEpisodeId,
    location: body6.location.trim(),
    time: body6.time || "",
    prompt: body6.prompt || body6.description || body6.location,
    lighting: body6.lighting || "",
    createdAt: ts2,
    updatedAt: ts2
  }), sceneId = getInsertId(res);
  linkEpisodeId && ((await db.select().from(schema_exports.episodeScenes).where(and(eq(schema_exports.episodeScenes.episodeId, linkEpisodeId), eq(schema_exports.episodeScenes.sceneId, sceneId)))).length || await db.insert(schema_exports.episodeScenes).values({ episodeId: linkEpisodeId, sceneId, createdAt: ts2 }));
  let [result2] = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, sceneId));
  return created(c10, result2);
});
app4.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), updates = { updatedAt: now() };
  body6.location !== void 0 && (updates.location = body6.location), body6.time !== void 0 && (updates.time = body6.time), body6.prompt !== void 0 && (updates.prompt = body6.prompt), body6.description !== void 0 && (updates.prompt = body6.description), body6.lighting !== void 0 && (updates.lighting = body6.lighting);
  let uploadedImage = body6.image_url ?? body6.imageUrl;
  return uploadedImage !== void 0 && (updates.imageUrl = uploadedImage, uploadedImage && (updates.status = "completed")), body6.local_path !== void 0 ? updates.localPath = body6.local_path : body6.localPath !== void 0 && (updates.localPath = body6.localPath), body6.final_prompt !== void 0 ? updates.finalPrompt = body6.final_prompt || null : body6.finalPrompt !== void 0 && (updates.finalPrompt = body6.finalPrompt || null), await db.update(schema_exports.scenes).set(updates).where(eq(schema_exports.scenes.id, id)), success(c10);
});
app4.post("/:id/generate-image", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [scene] = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, id));
  if (!scene) return badRequest(c10, "\u573A\u666F\u4E0D\u5B58\u5728");
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let stylePrompt = await getDramaStylePrompt(scene.dramaId), prompt = await ensureSceneFinalPrompt(scene, ep2.id, !1, { model: body6.text_model, configId: body6.text_config_id ?? void 0 }) || [
    stylePrompt || "",
    scene.location,
    scene.time || "",
    scene.prompt || "\u9AD8\u8D28\u91CF\u573A\u666F",
    scene.lighting || "\u7535\u5F71\u611F\u5149\u5F71",
    "\u753B\u9762\u4E2D\u6CA1\u6709\u4EFB\u4F55\u4EBA\u7269\uFF0C\u7A7A\u573A\u666F\uFF0C\u53EA\u6709\u573A\u666F\u672C\u8EAB"
  ].filter(Boolean).join(", ");
  try {
    logTaskStart("SceneImage", "generate", { sceneId: id, episodeId: ep2.id, dramaId: scene.dramaId, location: scene.location }), await db.update(schema_exports.scenes).set({ status: "processing", updatedAt: now() }).where(eq(schema_exports.scenes.id, id));
    let genId = await generateImage({ sceneId: id, dramaId: scene.dramaId, prompt, model: body6.model, configId: body6.config_id ?? ep2.imageConfigId ?? void 0, quality: body6.quality, resolution: body6.resolution });
    return logTaskSuccess("SceneImage", "generate", { sceneId: id, generationId: genId }), success(c10, { image_generation_id: genId });
  } catch (err) {
    return logTaskError("SceneImage", "generate", { sceneId: id, error: err.message }), await db.update(schema_exports.scenes).set({ status: "failed", updatedAt: now() }).where(eq(schema_exports.scenes.id, id)), badRequest(c10, err.message);
  }
});
app4.post("/:id/generate-prompt", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [scene] = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, id));
  if (!scene) return badRequest(c10, "\u573A\u666F\u4E0D\u5B58\u5728");
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  if (wantsEventStream(c10))
    return serveDirectRunSse(c10, async ({ signal, channelKey }) => {
      logTaskStart("FinalPrompt", "scene-generate", { sceneId: id, episodeId: ep2.id, force: !!body6.force });
      let finalPrompt2 = await ensureSceneFinalPrompt(scene, ep2.id, !!body6.force, {
        model: body6.text_model,
        configId: body6.text_config_id ?? void 0,
        abortSignal: signal,
        rethrowOnAbort: !0,
        live: { channelKey, episodeId: ep2.id, targetId: id, proseMode: "auto" }
      });
      if (!finalPrompt2)
        throw logTaskError("FinalPrompt", "scene-generate", { sceneId: id, error: "agent returned empty prompt" }), Object.assign(new Error("\u6700\u7EC8\u63D0\u793A\u8BCD\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"), { code: "empty_final_prompt", status: 400 });
      return logTaskSuccess("FinalPrompt", "scene-generate", { sceneId: id }), { final_prompt: finalPrompt2 };
    });
  logTaskStart("FinalPrompt", "scene-generate", { sceneId: id, episodeId: ep2.id, force: !!body6.force });
  let finalPrompt = await ensureSceneFinalPrompt(scene, ep2.id, !!body6.force, { model: body6.text_model, configId: body6.text_config_id ?? void 0 });
  return finalPrompt ? (logTaskSuccess("FinalPrompt", "scene-generate", { sceneId: id }), success(c10, { final_prompt: finalPrompt })) : (logTaskError("FinalPrompt", "scene-generate", { sceneId: id, error: "agent returned empty prompt" }), badRequest(c10, "\u6700\u7EC8\u63D0\u793A\u8BCD\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"));
});
app4.get("/:id/delete-impact", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u573A\u666F\u7F16\u53F7\u65E0\u6548");
  let impact = getDeleteImpact("scenes", id);
  return impact ? success(c10, impact) : notFound(c10, "\u573A\u666F\u4E0D\u5B58\u5728");
});
app4.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u573A\u666F\u7F16\u53F7\u65E0\u6548");
  let result2 = softDeleteAsset("scenes", id);
  return result2.blocked ? conflict(c10, result2.blocked_reason || "\u573A\u666F\u51FA\u73B0\u5728\u5DF2\u9501\u5B9A\u96C6", "episode_locked") : success(c10, { deleted: result2.deleted, affected_episode_ids: result2.affected_episode_ids });
});
app4.post("/:id/restore", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u573A\u666F\u7F16\u53F7\u65E0\u6548");
  let result2 = restoreAsset("scenes", id);
  return result2 ? "conflict" in result2 ? conflict(c10, result2.reason, "name_conflict") : success(c10, result2) : notFound(c10, "\u573A\u666F\u4E0D\u5B58\u5728");
});
var scenes_default = app4;

export { app4, scenes_default };
