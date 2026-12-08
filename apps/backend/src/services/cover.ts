// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { cover_templates_default } from "../db/cover-templates";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { onTaskCompletion } from "./generation";
import { getDramaStylePrompt } from "./style-preset";
import { now } from "../utils/response";
import { and, eq } from "drizzle-orm";

/* ---- */
var coverTemplates = cover_templates_default;
onTaskCompletion(async (sysTaskId, result2) => {
  let [cover] = await db.select().from(schema_exports.episodeCovers).where(eq(schema_exports.episodeCovers.taskId, sysTaskId));
  cover && (result2.success && result2.localPath ? await db.update(schema_exports.episodeCovers).set({
    status: "completed",
    artUrl: result2.localPath,
    updatedAt: now()
  }).where(eq(schema_exports.episodeCovers.id, cover.id)) : await db.update(schema_exports.episodeCovers).set({
    status: "failed",
    error: result2.error ?? "\u751F\u6210\u5931\u8D25",
    updatedAt: now()
  }).where(eq(schema_exports.episodeCovers.id, cover.id)));
});
async function buildCoverPrompt(params) {
  let { dramaId, episodeId, templateId, extra = "", lang = "zh" } = params, stylePrompt = await getDramaStylePrompt(dramaId), tpl = coverTemplates.find((t2) => t2.id === templateId), compositionDesc = tpl ? lang === "zh" ? tpl.prompt_zh : tpl.prompt_en : "", textZone = tpl?.text_zone ?? "bottom", [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)), [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)), plotHint = ep2?.summary || ep2?.description || (drama ? `${drama.title}\uFF0C${drama.genre || "\u5267\u60C5"}\u77ED\u5267\uFF0C\u7B2C ${ep2?.episodeNumber ?? 1} \u96C6` : "");
  return [stylePrompt, compositionDesc, plotHint, `\u753B\u9762\u4E2D\u4E0D\u8981\u51FA\u73B0\u4EFB\u4F55\u6587\u5B57\u3001\u5B57\u5E55\u3001\u6C34\u5370\u3001logo\uFF1B\u5728${textZone === "bottom" ? "\u5E95\u90E8" : textZone === "top" ? "\u9876\u90E8" : textZone === "center" ? "\u4E2D\u592E" : textZone === "left" ? "\u5DE6\u4FA7" : "\u53F3\u4FA7"}\u4FDD\u7559\u5E72\u51C0\u7684\u7559\u767D\u533A\u57DF\u7528\u4E8E\u6392\u7248`, extra].filter(Boolean).join("\uFF0C");
}
async function getEpisodeCharacterRefImages(episodeId) {
  let rows = await db.select({
    imageUrl: schema_exports.characters.imageUrl,
    localPath: schema_exports.characters.localPath
  }).from(schema_exports.episodeCharacters).innerJoin(schema_exports.characters, eq(schema_exports.episodeCharacters.characterId, schema_exports.characters.id)).where(and(
    eq(schema_exports.episodeCharacters.episodeId, episodeId)
  )), images = [];
  for (let row of rows) {
    if (images.length >= 3) break;
    row.localPath ? images.push(row.localPath) : row.imageUrl && images.push(row.imageUrl);
  }
  return images;
}

export { buildCoverPrompt, coverTemplates, getEpisodeCharacterRefImages };
