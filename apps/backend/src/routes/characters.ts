// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getDeleteImpact, restoreAsset, softDeleteAsset } from "../services/asset-trash";
import { EpisodeLockedError, isEpisodeLocked } from "../services/episode-lock";
import { ensureCharacterFinalPrompt } from "../services/final-prompt";
import { generateImage } from "../services/generation";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { getDramaStylePrompt } from "../services/style-preset";
import { AUDIO_MAX_BYTES, AudioUploadError, saveAudioUpload } from "../utils/audio-upload";
import { badRequest, conflict, created, notFound, now, success } from "../utils/response";
import { getAbsolutePath2 } from "../utils/storage";
import { logTaskError, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { toSnakeCase2 } from "../utils/transform";

import fs11 from "node:fs/promises";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { and, eq, isNull } from "drizzle-orm";

/* ---- */


var app5 = new Hono(), CHARACTER_IMAGE_SIZE = "1920x1080";
app5.post("/:id/voice", bodyLimit({
  maxSize: AUDIO_MAX_BYTES + 64 * 1024,
  onError: (c10) => badRequest(c10, "\u97F3\u9891\u6587\u4EF6\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 20MB")
}), async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u89D2\u8272\u7F16\u53F7\u65E0\u6548");
  let condition = and(eq(schema_exports.characters.id, id), isNull(schema_exports.characters.deletedAt));
  if (!db.select({ id: schema_exports.characters.id }).from(schema_exports.characters).where(condition).get()) return notFound(c10, "\u89D2\u8272\u4E0D\u5B58\u5728");
  let uploadedPath;
  try {
    let body6 = await c10.req.parseBody(), audio = await saveAudioUpload(body6.file);
    return uploadedPath = audio.path, db.update(schema_exports.characters).set({ voiceAudioUrl: audio.path, voiceAudioName: audio.name, updatedAt: now() }).where(condition).returning({ id: schema_exports.characters.id }).get() ? success(c10, { voice_audio_url: audio.path, voice_audio_name: audio.name }) : (await fs11.unlink(getAbsolutePath2(audio.path)), notFound(c10, "\u89D2\u8272\u4E0D\u5B58\u5728"));
  } catch (error48) {
    if (uploadedPath && await fs11.unlink(getAbsolutePath2(uploadedPath)).catch(() => {
    }), error48 instanceof AudioUploadError) return badRequest(c10, error48.message);
    throw error48;
  }
});
app5.delete("/:id/voice", async (c10) => {
  let id = Number(c10.req.param("id"));
  return !Number.isSafeInteger(id) || id <= 0 ? badRequest(c10, "\u89D2\u8272\u7F16\u53F7\u65E0\u6548") : db.update(schema_exports.characters).set({ voiceAudioUrl: null, voiceAudioName: null, updatedAt: now() }).where(and(eq(schema_exports.characters.id, id), isNull(schema_exports.characters.deletedAt))).returning({ id: schema_exports.characters.id }).get() ? success(c10, { voice_audio_url: null, voice_audio_name: null }) : notFound(c10, "\u89D2\u8272\u4E0D\u5B58\u5728");
});
app5.post("/", async (c10) => {
  let body6 = await c10.req.json();
  if (!body6.drama_id) return badRequest(c10, "drama_id \u5FC5\u586B");
  if (!body6.name?.trim()) return badRequest(c10, "\u540D\u79F0\u5FC5\u586B");
  let linkEpisodeId = null;
  if (body6.episode_id) {
    let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id))).get();
    if (!ep2 || ep2.deletedAt || ep2.dramaId !== Number(body6.drama_id)) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728\u6216\u4E0D\u5C5E\u4E8E\u8BE5\u9879\u76EE");
    if (isEpisodeLocked(ep2)) return conflict(c10, new EpisodeLockedError(ep2.id, ep2.episodeNumber).message, "episode_locked");
    linkEpisodeId = ep2.id;
  }
  let ts2 = now(), res = await db.insert(schema_exports.characters).values({
    name: body6.name.trim(),
    role: body6.role || "",
    description: body6.description || "",
    appearance: body6.appearance || "",
    styling: body6.styling || "",
    dramaId: body6.drama_id,
    createdAt: ts2,
    updatedAt: ts2
  }), charId = getInsertId(res);
  linkEpisodeId && ((await db.select().from(schema_exports.episodeCharacters).where(and(eq(schema_exports.episodeCharacters.episodeId, linkEpisodeId), eq(schema_exports.episodeCharacters.characterId, charId)))).length || await db.insert(schema_exports.episodeCharacters).values({ episodeId: linkEpisodeId, characterId: charId, createdAt: ts2 }));
  let [row] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, charId));
  return created(c10, toSnakeCase2(row));
});
function characterImagePrompt(char, stylePrompt = "") {
  return [
    stylePrompt || "",
    char.name,
    char.appearance || char.description || "\u4EBA\u7269\u7ACB\u7ED8",
    char.styling || "",
    "16:9 \u6A2A\u7248\u89D2\u8272\u5B9A\u5986\u7167",
    "\u534A\u8EAB\u89D2\u8272\u6D77\u62A5\u6784\u56FE",
    "\u6B63\u9762",
    "\u9AD8\u8D28\u91CF",
    "\u767D\u8272\u80CC\u666F"
  ].filter(Boolean).join(", ");
}
app5.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), updates = { updatedAt: now() };
  for (let key of ["name", "role", "description", "appearance", "styling", "imageUrl", "localPath"]) {
    let snakeKey = key.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase());
    snakeKey in body6 ? updates[key] = body6[snakeKey] : key in body6 && (updates[key] = body6[key]);
  }
  return body6.final_prompt !== void 0 ? updates.finalPrompt = body6.final_prompt || null : body6.finalPrompt !== void 0 && (updates.finalPrompt = body6.finalPrompt || null), await db.update(schema_exports.characters).set(updates).where(eq(schema_exports.characters.id, id)), success(c10);
});
app5.get("/:id/delete-impact", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u89D2\u8272\u7F16\u53F7\u65E0\u6548");
  let impact = getDeleteImpact("characters", id);
  return impact ? success(c10, impact) : notFound(c10, "\u89D2\u8272\u4E0D\u5B58\u5728");
});
app5.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u89D2\u8272\u7F16\u53F7\u65E0\u6548");
  let result2 = softDeleteAsset("characters", id);
  return result2.blocked ? conflict(c10, result2.blocked_reason || "\u89D2\u8272\u51FA\u73B0\u5728\u5DF2\u9501\u5B9A\u96C6", "episode_locked") : success(c10, { deleted: result2.deleted, affected_episode_ids: result2.affected_episode_ids });
});
app5.post("/:id/restore", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u89D2\u8272\u7F16\u53F7\u65E0\u6548");
  let result2 = restoreAsset("characters", id);
  return result2 ? "conflict" in result2 ? conflict(c10, result2.reason, "name_conflict") : success(c10, result2) : notFound(c10, "\u89D2\u8272\u4E0D\u5B58\u5728");
});
app5.post("/:id/generate-image", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [char] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, id));
  if (!char) return badRequest(c10, "\u89D2\u8272\u4E0D\u5B58\u5728");
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let stylePrompt = await getDramaStylePrompt(char.dramaId), prompt = await ensureCharacterFinalPrompt(char, ep2.id, !1, { model: body6.text_model, configId: body6.text_config_id ?? void 0 }) || characterImagePrompt(char, stylePrompt);
  try {
    logTaskStart("CharacterImage", "generate", { characterId: id, episodeId: ep2.id, dramaId: char.dramaId });
    let genId = await generateImage({ characterId: id, dramaId: char.dramaId, prompt, model: body6.model, size: CHARACTER_IMAGE_SIZE, configId: body6.config_id ?? ep2.imageConfigId ?? void 0, quality: body6.quality, resolution: body6.resolution });
    return logTaskSuccess("CharacterImage", "generate", { characterId: id, generationId: genId }), success(c10, { image_generation_id: genId });
  } catch (err) {
    return logTaskError("CharacterImage", "generate", { characterId: id, error: err.message }), badRequest(c10, err.message);
  }
});
app5.post("/:id/generate-prompt", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [char] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, id));
  if (!char) return badRequest(c10, "\u89D2\u8272\u4E0D\u5B58\u5728");
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  if (wantsEventStream(c10))
    return serveDirectRunSse(c10, async ({ signal, channelKey }) => {
      logTaskStart("FinalPrompt", "character-generate", { characterId: id, episodeId: ep2.id, force: !!body6.force });
      let finalPrompt2 = await ensureCharacterFinalPrompt(char, ep2.id, !!body6.force, {
        model: body6.text_model,
        configId: body6.text_config_id ?? void 0,
        abortSignal: signal,
        rethrowOnAbort: !0,
        live: { channelKey, episodeId: ep2.id, targetId: id, proseMode: "auto" }
      });
      if (!finalPrompt2)
        throw logTaskError("FinalPrompt", "character-generate", { characterId: id, error: "agent returned empty prompt" }), Object.assign(new Error("\u6700\u7EC8\u63D0\u793A\u8BCD\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"), { code: "empty_final_prompt", status: 400 });
      return logTaskSuccess("FinalPrompt", "character-generate", { characterId: id }), { final_prompt: finalPrompt2 };
    });
  logTaskStart("FinalPrompt", "character-generate", { characterId: id, episodeId: ep2.id, force: !!body6.force });
  let finalPrompt = await ensureCharacterFinalPrompt(char, ep2.id, !!body6.force, { model: body6.text_model, configId: body6.text_config_id ?? void 0 });
  return finalPrompt ? (logTaskSuccess("FinalPrompt", "character-generate", { characterId: id }), success(c10, { final_prompt: finalPrompt })) : (logTaskError("FinalPrompt", "character-generate", { characterId: id, error: "agent returned empty prompt" }), badRequest(c10, "\u6700\u7EC8\u63D0\u793A\u8BCD\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"));
});
app5.post("/batch-generate-images", async (c10) => {
  let body6 = await c10.req.json(), ids2 = body6.character_ids || [];
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let results = [], stylePrompt = await getDramaStylePrompt(ep2.dramaId);
  for (let cid of ids2) {
    let [char] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, cid));
    if (!char) continue;
    let prompt = await ensureCharacterFinalPrompt(char, ep2.id, !1, { model: body6.text_model, configId: body6.text_config_id ?? void 0 }) || characterImagePrompt(char, stylePrompt);
    try {
      let genId = await generateImage({ characterId: cid, dramaId: char.dramaId, prompt, model: body6.model, size: CHARACTER_IMAGE_SIZE, configId: body6.config_id ?? ep2.imageConfigId ?? void 0, quality: body6.quality, resolution: body6.resolution });
      results.push(genId);
    } catch {
    }
  }
  return logTaskSuccess("CharacterImage", "batch-generate", { episodeId: ep2.id, requested: ids2.length, started: results.length }), success(c10, { count: results.length, ids: results });
});
var characters_default = app5;

export { CHARACTER_IMAGE_SIZE, app5, characterImagePrompt, characters_default };
