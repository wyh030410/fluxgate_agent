// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getDeleteImpact, restoreAsset, softDeleteAsset } from "../services/asset-trash";
import { EpisodeLockedError, isEpisodeLocked } from "../services/episode-lock";
import { ensurePropFinalPrompt } from "../services/final-prompt";
import { generateImage } from "../services/generation";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { getDramaStylePrompt } from "../services/style-preset";
import { badRequest, conflict, created, notFound, now, success } from "../utils/response";
import { logTaskError, logTaskStart, logTaskSuccess } from "../utils/task-logger";
import { toSnakeCase2 } from "../utils/transform";
import { Hono } from "hono";
import { and, eq } from "drizzle-orm";

var app14 = new Hono(), PROP_IMAGE_SIZE = "1024x1024";
app14.post("/", async (c10) => {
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
  let ts2 = now(), res = await db.insert(schema_exports.props).values({
    name: body6.name.trim(),
    type: body6.type || "",
    description: body6.description || "",
    dramaId: body6.drama_id,
    createdAt: ts2,
    updatedAt: ts2
  }), propId = getInsertId(res);
  linkEpisodeId && ((await db.select().from(schema_exports.episodeProps).where(and(eq(schema_exports.episodeProps.episodeId, linkEpisodeId), eq(schema_exports.episodeProps.propId, propId)))).length || await db.insert(schema_exports.episodeProps).values({ episodeId: linkEpisodeId, propId, createdAt: ts2 }));
  let [row] = await db.select().from(schema_exports.props).where(eq(schema_exports.props.id, propId));
  return created(c10, toSnakeCase2(row));
});
app14.get("/:id/delete-impact", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u9053\u5177\u7F16\u53F7\u65E0\u6548");
  let impact = getDeleteImpact("props", id);
  return impact ? success(c10, impact) : notFound(c10, "\u9053\u5177\u4E0D\u5B58\u5728");
});
app14.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u9053\u5177\u7F16\u53F7\u65E0\u6548");
  let result2 = softDeleteAsset("props", id);
  return result2.blocked ? conflict(c10, result2.blocked_reason || "\u9053\u5177\u51FA\u73B0\u5728\u5DF2\u9501\u5B9A\u96C6", "episode_locked") : success(c10, { deleted: result2.deleted, affected_episode_ids: result2.affected_episode_ids });
});
app14.post("/:id/restore", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!Number.isSafeInteger(id) || id <= 0) return badRequest(c10, "\u9053\u5177\u7F16\u53F7\u65E0\u6548");
  let result2 = restoreAsset("props", id);
  return result2 ? "conflict" in result2 ? conflict(c10, result2.reason, "name_conflict") : success(c10, result2) : notFound(c10, "\u9053\u5177\u4E0D\u5B58\u5728");
});
app14.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), updates = { updatedAt: now() };
  return body6.name !== void 0 && (updates.name = body6.name), body6.type !== void 0 && (updates.type = body6.type), body6.description !== void 0 && (updates.description = body6.description), body6.image_url !== void 0 ? updates.imageUrl = body6.image_url : body6.imageUrl !== void 0 && (updates.imageUrl = body6.imageUrl), body6.local_path !== void 0 ? updates.localPath = body6.local_path : body6.localPath !== void 0 && (updates.localPath = body6.localPath), body6.final_prompt !== void 0 ? updates.finalPrompt = body6.final_prompt || null : body6.finalPrompt !== void 0 && (updates.finalPrompt = body6.finalPrompt || null), await db.update(schema_exports.props).set(updates).where(eq(schema_exports.props.id, id)), success(c10);
});
function propImagePrompt(prop, stylePrompt = "") {
  return [
    stylePrompt || "",
    `single product photo of ${prop.name}`,
    prop.description || "",
    "isolated on a pure white background",
    "no other objects, no people, no scenery",
    "soft even studio lighting",
    "high detail",
    "no text, no watermark"
  ].filter(Boolean).join(", ");
}
app14.post("/:id/generate-prompt", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [prop] = await db.select().from(schema_exports.props).where(eq(schema_exports.props.id, id));
  if (!prop) return badRequest(c10, "\u9053\u5177\u4E0D\u5B58\u5728");
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  if (wantsEventStream(c10))
    return serveDirectRunSse(c10, async ({ signal, channelKey }) => {
      logTaskStart("FinalPrompt", "prop-generate", { propId: id, episodeId: ep2.id, force: !!body6.force });
      let finalPrompt2 = await ensurePropFinalPrompt(prop, ep2.id, !!body6.force, {
        model: body6.text_model,
        configId: body6.text_config_id ?? void 0,
        abortSignal: signal,
        rethrowOnAbort: !0,
        live: { channelKey, episodeId: ep2.id, targetId: id, proseMode: "auto" }
      });
      if (!finalPrompt2)
        throw logTaskError("FinalPrompt", "prop-generate", { propId: id, error: "agent returned empty prompt" }), Object.assign(new Error("\u6700\u7EC8\u63D0\u793A\u8BCD\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"), { code: "empty_final_prompt", status: 400 });
      return logTaskSuccess("FinalPrompt", "prop-generate", { propId: id }), { final_prompt: finalPrompt2 };
    });
  logTaskStart("FinalPrompt", "prop-generate", { propId: id, episodeId: ep2.id, force: !!body6.force });
  let finalPrompt = await ensurePropFinalPrompt(prop, ep2.id, !!body6.force, { model: body6.text_model, configId: body6.text_config_id ?? void 0 });
  return finalPrompt ? (logTaskSuccess("FinalPrompt", "prop-generate", { propId: id }), success(c10, { final_prompt: finalPrompt })) : (logTaskError("FinalPrompt", "prop-generate", { propId: id, error: "agent returned empty prompt" }), badRequest(c10, "\u6700\u7EC8\u63D0\u793A\u8BCD\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"));
});
app14.post("/:id/generate-image", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), [prop] = await db.select().from(schema_exports.props).where(eq(schema_exports.props.id, id));
  if (!prop) return badRequest(c10, "\u9053\u5177\u4E0D\u5B58\u5728");
  if (!body6.episode_id) return badRequest(c10, "episode_id \u5FC5\u586B");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, Number(body6.episode_id)));
  if (!ep2) return badRequest(c10, "\u5267\u96C6\u4E0D\u5B58\u5728");
  let stylePrompt = await getDramaStylePrompt(prop.dramaId), prompt = await ensurePropFinalPrompt(prop, ep2.id, !1, { model: body6.text_model, configId: body6.text_config_id ?? void 0 }) || propImagePrompt(prop, stylePrompt);
  try {
    logTaskStart("PropImage", "generate", { propId: id, episodeId: ep2.id, dramaId: prop.dramaId });
    let genId = await generateImage({ propId: id, dramaId: prop.dramaId, prompt, model: body6.model, size: PROP_IMAGE_SIZE, configId: body6.config_id ?? ep2.imageConfigId ?? void 0, quality: body6.quality, resolution: body6.resolution });
    return logTaskSuccess("PropImage", "generate", { propId: id, generationId: genId }), success(c10, { image_generation_id: genId });
  } catch (err) {
    return logTaskError("PropImage", "generate", { propId: id, error: err.message }), badRequest(c10, err.message);
  }
});
var props_default = app14;

export { PROP_IMAGE_SIZE, app14, propImagePrompt, props_default };
