// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { buildCoverPrompt, coverTemplates, getEpisodeCharacterRefImages } from "../services/cover";
import { generateImage } from "../services/generation";
import { STORAGE_ROOT } from "../utils/paths";
import { badRequest, notFound, now, success } from "../utils/response";

import fs16 from "node:fs";
import path16 from "node:path";
import { Hono } from "hono";
import { v4 } from "uuid";
import { and, desc, eq } from "drizzle-orm";
import { bodyLimit } from "hono/body-limit";

/* ---- */

var app24 = new Hono(), IMAGE_EXTS = /* @__PURE__ */ new Set([".png", ".jpg", ".jpeg", ".webp"]), IMAGE_MIMES = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]), COVER_MAX_BYTES = 15 * 1024 * 1024, COVERS_SUBDIR = "covers";
function extOf2(name40) {
  let i = name40.lastIndexOf(".");
  return i >= 0 ? name40.slice(i).toLowerCase() : "";
}
function isImageFile(file4) {
  let ext = extOf2(file4.name);
  return !(!IMAGE_EXTS.has(ext) || file4.type && file4.type !== "application/octet-stream" && !IMAGE_MIMES.has(file4.type));
}
async function saveCoverFile(buffer) {
  let dir = path16.join(STORAGE_ROOT, COVERS_SUBDIR);
  fs16.mkdirSync(dir, { recursive: !0 });
  let filename = `${v4()}.png`, filePath = path16.join(dir, filename);
  return fs16.writeFileSync(filePath, Buffer.from(buffer)), `static/${COVERS_SUBDIR}/${filename}`;
}
app24.get("/templates", (c10) => success(c10, coverTemplates));
app24.get("/episodes/:episodeId", async (c10) => {
  let episodeId = Number(c10.req.param("episodeId"));
  if (!episodeId) return badRequest(c10, "\u96C6 ID \u65E0\u6548");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
  if (!ep2) return notFound(c10, "\u96C6\u4E0D\u5B58\u5728");
  let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, ep2.dramaId)), covers = await db.select().from(schema_exports.episodeCovers).where(eq(schema_exports.episodeCovers.episodeId, episodeId)).orderBy(desc(schema_exports.episodeCovers.id));
  return success(c10, {
    // The cover studio reads art_url / image_url (snake case); the rows carry artUrl / imageUrl, so
    // finished covers showed a spinner instead of their thumbnail. Both spellings are sent.
    covers: covers.map((cover) => ({ ...cover, art_url: cover.artUrl ?? null, image_url: cover.imageUrl ?? null })),
    defaults: {
      title: drama?.title ?? "",
      episode_label: `\u7B2C ${ep2.episodeNumber} \u96C6`,
      subtitle: ep2.title ?? "",
      ratio: "9:16"
    }
  });
});
app24.post("/episodes/:episodeId/generate", async (c10) => {
  let episodeId = Number(c10.req.param("episodeId"));
  if (!episodeId) return badRequest(c10, "\u96C6 ID \u65E0\u6548");
  let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
  if (!ep2) return notFound(c10, "\u96C6\u4E0D\u5B58\u5728");
  let body6 = await c10.req.json(), templateId = body6.template_id ?? coverTemplates[0]?.id ?? "portrait-closeup", count4 = Math.max(1, Math.min(4, Number(body6.count ?? 1))), ratio = body6.ratio ?? "9:16", artPrompt = await buildCoverPrompt({
    dramaId: ep2.dramaId,
    episodeId,
    templateId,
    extra: body6.extra
  }), referenceImages;
  if (body6.use_character_refs) {
    let refs = await getEpisodeCharacterRefImages(episodeId);
    refs.length > 0 && (referenceImages = refs);
  }
  let ts2 = now(), created_covers = [];
  for (let i = 0; i < count4; i++) {
    let insertResult = await db.insert(schema_exports.episodeCovers).values({
      dramaId: ep2.dramaId,
      episodeId,
      templateId,
      layout: "title_episode",
      ratio,
      artPrompt,
      status: "processing",
      selected: 0,
      createdAt: ts2,
      updatedAt: ts2
    }), coverId = getInsertId(insertResult);
    try {
      let taskId = await generateImage({
        dramaId: ep2.dramaId,
        prompt: artPrompt,
        aspectRatio: ratio,
        referenceImages,
        model: body6.model,
        configId: body6.config_id,
        quality: body6.quality,
        resolution: body6.resolution
      });
      await db.update(schema_exports.episodeCovers).set({ taskId, updatedAt: now() }).where(eq(schema_exports.episodeCovers.id, coverId)), created_covers.push({ id: coverId, status: "processing" });
    } catch (err) {
      await db.update(schema_exports.episodeCovers).set({
        status: "failed",
        error: err.message ?? "\u63D0\u4EA4\u5931\u8D25",
        updatedAt: now()
      }).where(eq(schema_exports.episodeCovers.id, coverId)), created_covers.push({ id: coverId, status: "failed" });
    }
  }
  return success(c10, { queued: count4, covers: created_covers });
});
app24.post("/:id/compose", bodyLimit({
  maxSize: COVER_MAX_BYTES + 64 * 1024,
  onError: (c10) => badRequest(c10, `\u6210\u54C1\u56FE\u7247\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 ${COVER_MAX_BYTES / 1024 / 1024} MB`)
}), async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!id) return badRequest(c10, "ID \u65E0\u6548");
  let [cover] = await db.select().from(schema_exports.episodeCovers).where(eq(schema_exports.episodeCovers.id, id));
  if (!cover) return notFound(c10, "\u5C01\u9762\u8BB0\u5F55\u4E0D\u5B58\u5728");
  let body6 = await c10.req.parseBody(), file4 = body6.image;
  if (!file4 || !(file4 instanceof File)) return badRequest(c10, "\u5B57\u6BB5 image \u5FC5\u586B\uFF0C\u7C7B\u578B\u4E3A\u56FE\u7247\u6587\u4EF6");
  if (!isImageFile(file4)) return badRequest(c10, "\u4EC5\u652F\u6301 PNG/JPG/WEBP \u56FE\u7247\u683C\u5F0F");
  let buffer = await file4.arrayBuffer();
  if (buffer.byteLength > COVER_MAX_BYTES)
    return badRequest(c10, `\u6210\u54C1\u56FE\u7247\u5927\u5C0F\u4E0D\u80FD\u8D85\u8FC7 ${COVER_MAX_BYTES / 1024 / 1024} MB`);
  let textConfigRaw = body6.text_config, layout = typeof body6.layout == "string" ? body6.layout : cover.layout ?? "title_episode", textConfig = null;
  if (typeof textConfigRaw == "string" && textConfigRaw)
    try {
      textConfig = JSON.parse(textConfigRaw);
    } catch {
    }
  let imageUrl = await saveCoverFile(buffer);
  return await db.update(schema_exports.episodeCovers).set({
    imageUrl,
    layout,
    textConfig: textConfig ? JSON.stringify(textConfig) : cover.textConfig,
    updatedAt: now()
  }).where(eq(schema_exports.episodeCovers.id, id)), success(c10, { image_url: imageUrl });
});
app24.post("/:id/select", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!id) return badRequest(c10, "ID \u65E0\u6548");
  let [cover] = await db.select().from(schema_exports.episodeCovers).where(eq(schema_exports.episodeCovers.id, id));
  if (!cover) return notFound(c10, "\u5C01\u9762\u8BB0\u5F55\u4E0D\u5B58\u5728");
  let ts2 = now();
  await db.update(schema_exports.episodeCovers).set({ selected: 0, updatedAt: ts2 }).where(and(
    eq(schema_exports.episodeCovers.episodeId, cover.episodeId),
    eq(schema_exports.episodeCovers.selected, 1)
  )), await db.update(schema_exports.episodeCovers).set({ selected: 1, updatedAt: ts2 }).where(eq(schema_exports.episodeCovers.id, id));
  let thumbnail = cover.imageUrl || cover.artUrl;
  if (thumbnail) {
    await db.update(schema_exports.episodes).set({ thumbnail, updatedAt: ts2 }).where(eq(schema_exports.episodes.id, cover.episodeId));
    let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, cover.episodeId));
    if (ep2 && ep2.episodeNumber === 1) {
      let [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, cover.dramaId));
      drama && !drama.thumbnail && await db.update(schema_exports.dramas).set({ thumbnail, updatedAt: ts2 }).where(eq(schema_exports.dramas.id, cover.dramaId));
    }
  }
  return success(c10, { selected: !0, thumbnail });
});
app24.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  if (!id) return badRequest(c10, "ID \u65E0\u6548");
  let [cover] = await db.select().from(schema_exports.episodeCovers).where(eq(schema_exports.episodeCovers.id, id));
  return cover ? (await db.delete(schema_exports.episodeCovers).where(eq(schema_exports.episodeCovers.id, id)), success(c10, { deleted: !0 })) : notFound(c10, "\u5C01\u9762\u8BB0\u5F55\u4E0D\u5B58\u5728");
});
var covers_default = app24;

export { COVERS_SUBDIR, COVER_MAX_BYTES, IMAGE_EXTS, IMAGE_MIMES, app24, covers_default, extOf2, isImageFile, saveCoverFile };
