import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getDramaId, getEpisodeId, notifyToolSaved, setRCValue } from "../context";
import { assertToolEpisodeUnlocked } from "./guards";
import { db, getInsertId } from "../../db/index";
import { characters, props, scenes, schema_exports } from "../../db/schema";
import { getExclusionList, normalizeForExclusion } from "../../services/asset-trash";
import { now } from "../../utils/response";
import { logTaskProgress, logTaskSuccess } from "../../utils/task-logger";

async function linkCharToEpisode(episodeId, characterId) {
  let ts2 = now();
  (await db.select().from(schema_exports.episodeCharacters).where(and(eq(schema_exports.episodeCharacters.episodeId, episodeId), eq(schema_exports.episodeCharacters.characterId, characterId)))).length || await db.insert(schema_exports.episodeCharacters).values({ episodeId, characterId, createdAt: ts2 });
}
async function linkSceneToEpisode(episodeId, sceneId) {
  let ts2 = now();
  (await db.select().from(schema_exports.episodeScenes).where(and(eq(schema_exports.episodeScenes.episodeId, episodeId), eq(schema_exports.episodeScenes.sceneId, sceneId)))).length || await db.insert(schema_exports.episodeScenes).values({ episodeId, sceneId, createdAt: ts2 });
}
async function linkPropToEpisode(episodeId, propId, importance, importanceReason) {
  let ts2 = now();
  (await db.select().from(schema_exports.episodeProps).where(and(eq(schema_exports.episodeProps.episodeId, episodeId), eq(schema_exports.episodeProps.propId, propId)))).length ? importance != null && await db.update(schema_exports.episodeProps).set({ importance, importanceReason: importanceReason ?? null }).where(and(eq(schema_exports.episodeProps.episodeId, episodeId), eq(schema_exports.episodeProps.propId, propId))) : await db.insert(schema_exports.episodeProps).values({ episodeId, propId, importance: importance ?? null, importanceReason: importanceReason ?? null, createdAt: ts2 });
}
function normalizeImportance(v10) {
  let n = Math.round(Number(v10));
  return Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : 3;
}
function normalizeName(name40) {
  return (name40 || "").replace(/[（(][^（()）]*[）)]/g, "").replace(/[（(].*$/, "").replace(/[\s　]+/g, "").toLowerCase().trim();
}
function normalizeLocation(loc) {
  return (loc || "").replace(/[\s　]+/g, "").toLowerCase().trim();
}
function requireIds(context2) {
  let episodeId = getEpisodeId(context2?.requestContext), dramaId = getDramaId(context2?.requestContext);
  return !episodeId || !dramaId ? { error: "Missing episodeId/dramaId in request context" } : { episodeId, dramaId };
}
var readScriptForExtraction = createTool({
  id: "read_script_for_extraction",
  description: "Read the formatted screenplay for character/scene extraction.",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2, [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
    if (!ep2) return { error: "Episode not found" };
    let content = ep2.scriptContent || ep2.content;
    return content ? (logTaskSuccess("ExtractTool", "read-script", { episodeId, dramaId, scriptLength: content.length }), { script: content }) : { error: "Episode has no script content" };
  }
}), readExistingCharacters = createTool({
  id: "read_existing_characters",
  description: "Read all characters already existing in this drama project (for deduplication).",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2, links = await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId)), linkedIds = new Set(links.map((link) => link.characterId)), visibleChars = (await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.dramaId, dramaId))).filter((c10) => !c10.deletedAt).map((c10) => ({
      id: c10.id,
      name: c10.name,
      role: c10.role || "",
      appearance: c10.appearance || "",
      styling: c10.styling || "",
      normalized_name: normalizeName(c10.name)
      // 用于判断近名复用：括号定位/别名视为同名
    })), payload = {
      count: visibleChars.length,
      characters: visibleChars,
      current_episode_characters: visibleChars.filter((c10) => linkedIds.has(c10.id))
    };
    return logTaskSuccess("ExtractTool", "read-characters", {
      episodeId,
      dramaId,
      projectCharacters: payload.count,
      episodeCharacters: payload.current_episode_characters.length
    }), payload;
  }
}), readExistingScenes = createTool({
  id: "read_existing_scenes",
  description: "Read all scenes already existing in this drama project (for deduplication).",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2, links = await db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId)), linkedIds = new Set(links.map((link) => link.sceneId)), visibleScenes = (await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.dramaId, dramaId))).filter((s) => !s.deletedAt).map((s) => ({
      id: s.id,
      location: s.location,
      time: s.time || "",
      prompt: s.prompt || "",
      lighting: s.lighting || "",
      normalized_location: normalizeLocation(s.location)
      // 用于判断近名复用（仅空白/大小写）
    })), payload = {
      count: visibleScenes.length,
      scenes: visibleScenes,
      current_episode_scenes: visibleScenes.filter((s) => linkedIds.has(s.id))
    };
    return logTaskSuccess("ExtractTool", "read-scenes", {
      episodeId,
      dramaId,
      projectScenes: payload.count,
      episodeScenes: payload.current_episode_scenes.length
    }), payload;
  }
}), saveDedupCharacters = createTool({
  id: "save_dedup_characters",
  description: "Save extracted characters with deduplication. Existing characters (same name) are merged/updated; new ones are created. All are linked to the current episode.",
  inputSchema: external_exports.object({
    characters: external_exports.array(external_exports.object({
      name: external_exports.string(),
      role: external_exports.string().optional(),
      description: external_exports.string().optional(),
      appearance: external_exports.string().optional(),
      styling: external_exports.string().optional()
    }))
  }),
  execute: async ({ characters: characters2 }, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2;
    await assertToolEpisodeUnlocked(episodeId, context2?.requestContext);
    let ts2 = now(), results = { created: 0, merged: 0 };
    logTaskProgress("ExtractTool", "save-characters-begin", {
      episodeId,
      dramaId,
      names: characters2.map((char) => char.name).join(",")
    });
    let exclusionList = getExclusionList(dramaId), excludedCharNames = new Set(exclusionList.characters.map(normalizeForExclusion)), skippedChars = [], filteredChars = characters2.filter((char) => excludedCharNames.has(normalizeForExclusion(char.name)) ? (skippedChars.push(char.name), !1) : !0);
    skippedChars.length && logTaskProgress("ExtractTool", "save-characters-skipped-excluded", { episodeId, dramaId, skipped: skippedChars.join(",") });
    for (let char of filteredChars) {
      let charsInProject = (await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.dramaId, dramaId))).filter((c10) => !c10.deletedAt), exact = charsInProject.find((c10) => c10.name === char.name), normName = normalizeName(char.name), existing = exact || (normName ? charsInProject.find((c10) => c10.name && normalizeName(c10.name) === normName) : void 0), matchedViaNorm = !!existing && existing !== exact;
      if (existing)
        matchedViaNorm && logTaskProgress("ExtractTool", "save-characters-reuse", { episodeId, dramaId, extracted: char.name, reused: existing.name }), await db.update(schema_exports.characters).set({
          role: char.role || existing.role,
          description: char.description || existing.description,
          appearance: char.appearance || existing.appearance,
          styling: char.styling || char.description || existing.styling,
          updatedAt: ts2
        }).where(eq(schema_exports.characters.id, existing.id)), await linkCharToEpisode(episodeId, existing.id), results.merged++;
      else {
        let res = await db.insert(schema_exports.characters).values({
          name: char.name,
          role: char.role || "",
          description: char.description || "",
          appearance: char.appearance || "",
          styling: char.styling || char.description || "",
          dramaId,
          createdAt: ts2,
          updatedAt: ts2
        }), charId = getInsertId(res);
        await linkCharToEpisode(episodeId, charId), results.created++;
      }
    }
    let skippedNote = skippedChars.length ? `\uFF1B\u8DF3\u8FC7\u5DF2\u5220\u9664\u89D2\u8272 ${skippedChars.map((n) => `\u300C${n}\u300D`).join("\u3001")}\uFF08\u6392\u9664\u6E05\u5355\uFF09` : "", payload = {
      message: `\u89D2\u8272\u4FDD\u5B58\u5B8C\u6210\uFF1A\u65B0\u589E ${results.created}\uFF0C\u5408\u5E76\u66F4\u65B0 ${results.merged}${skippedNote}`,
      ...results,
      skipped_excluded: skippedChars
    };
    return logTaskSuccess("ExtractTool", "save-characters-complete", { episodeId, ...results }), setRCValue(context2?.requestContext, "extractionSaved", !0), notifyToolSaved(context2?.requestContext, { kind: "characters", episodeId, count: results.created + results.merged }), payload;
  }
}), saveDedupScenes = createTool({
  id: "save_dedup_scenes",
  description: "Save extracted scenes with deduplication. Existing scenes (same location+time) are reused; new ones are created. All are linked to the current episode.",
  inputSchema: external_exports.object({
    scenes: external_exports.array(external_exports.object({
      location: external_exports.string(),
      time: external_exports.string().optional(),
      prompt: external_exports.string().optional(),
      description: external_exports.string().optional(),
      lighting: external_exports.string().optional()
    }))
  }),
  execute: async ({ scenes: scenes2 }, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2;
    await assertToolEpisodeUnlocked(episodeId, context2?.requestContext);
    let ts2 = now(), results = { created: 0, reused: 0 };
    logTaskProgress("ExtractTool", "save-scenes-begin", {
      episodeId,
      dramaId,
      scenes: scenes2.map((scene) => `${scene.location}@${scene.time || ""}`).join(",")
    });
    let exclusionList = getExclusionList(dramaId), excludedSceneNames = new Set(exclusionList.scenes.map(normalizeForExclusion)), skippedScenes = [], filteredScenes = scenes2.filter((scene) => excludedSceneNames.has(normalizeForExclusion(scene.location)) ? (skippedScenes.push(scene.location), !1) : !0);
    skippedScenes.length && logTaskProgress("ExtractTool", "save-scenes-skipped-excluded", { episodeId, dramaId, skipped: skippedScenes.join(",") });
    for (let scene of filteredScenes) {
      let scenesInProject = (await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.dramaId, dramaId))).filter((s) => !s.deletedAt), normLocation = normalizeLocation(scene.location), existing = scenesInProject.find((s) => s.location === scene.location && s.time === (scene.time || "")) || (normLocation ? scenesInProject.find((s) => normalizeLocation(s.location) === normLocation && s.time === (scene.time || "")) : void 0);
      if (existing)
        await db.update(schema_exports.scenes).set({
          prompt: scene.prompt || scene.description || existing.prompt,
          lighting: scene.lighting || existing.lighting,
          updatedAt: ts2
        }).where(eq(schema_exports.scenes.id, existing.id)), await linkSceneToEpisode(episodeId, existing.id), results.reused++;
      else {
        let res = await db.insert(schema_exports.scenes).values({
          dramaId,
          location: scene.location,
          time: scene.time || "",
          prompt: scene.prompt || scene.description || scene.location,
          lighting: scene.lighting || "",
          createdAt: ts2,
          updatedAt: ts2
        }), sceneId = getInsertId(res);
        await linkSceneToEpisode(episodeId, sceneId), results.created++;
      }
    }
    let skippedNote = skippedScenes.length ? `\uFF1B\u8DF3\u8FC7\u5DF2\u5220\u9664\u573A\u666F ${skippedScenes.map((n) => `\u300C${n}\u300D`).join("\u3001")}\uFF08\u6392\u9664\u6E05\u5355\uFF09` : "", payload = {
      message: `\u573A\u666F\u4FDD\u5B58\u5B8C\u6210\uFF1A\u65B0\u589E ${results.created}\uFF0C\u590D\u7528\u5DF2\u6709 ${results.reused}${skippedNote}`,
      ...results,
      skipped_excluded: skippedScenes
    };
    return logTaskSuccess("ExtractTool", "save-scenes-complete", { episodeId, ...results }), setRCValue(context2?.requestContext, "extractionSaved", !0), notifyToolSaved(context2?.requestContext, { kind: "scenes", episodeId, count: results.created + results.reused }), payload;
  }
}), readExistingProps = createTool({
  id: "read_existing_props",
  description: "Read all props already existing in this drama project (for deduplication).",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2, links = await db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId)), linkedIds = new Set(links.map((link) => link.propId)), visibleProps = (await db.select().from(schema_exports.props).where(eq(schema_exports.props.dramaId, dramaId))).filter((p) => !p.deletedAt).map((p) => ({
      id: p.id,
      name: p.name,
      type: p.type || "",
      description: p.description || "",
      normalized_name: normalizeName(p.name)
      // 用于判断近名复用：括号定位/别名视为同名
    })), payload = {
      count: visibleProps.length,
      props: visibleProps,
      current_episode_props: visibleProps.filter((p) => linkedIds.has(p.id))
    };
    return logTaskSuccess("ExtractTool", "read-props", {
      episodeId,
      dramaId,
      projectProps: payload.count,
      episodeProps: payload.current_episode_props.length
    }), payload;
  }
}), saveDedupProps = createTool({
  id: "save_dedup_props",
  description: "Save the props of the current episode with deduplication. Existing props (same name) are merged/updated; new ones are created. All are linked to the current episode together with their importance in this episode (5 core: drives the main plot; 4 key; 3 important; 2 ordinary; 1 background) and a one-sentence importance_reason.",
  inputSchema: external_exports.object({
    props: external_exports.array(external_exports.object({
      name: external_exports.string(),
      type: external_exports.string().optional(),
      description: external_exports.string().optional(),
      importance: external_exports.number().describe("Importance of this prop in the current episode, integer 1\u20135 (5 core, 4 key, 3 important, 2 ordinary, 1 background)"),
      importance_reason: external_exports.string().describe("One sentence explaining the importance in this episode")
    }))
  }),
  execute: async ({ props: props2 }, context2) => {
    let ids2 = requireIds(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2;
    await assertToolEpisodeUnlocked(episodeId, context2?.requestContext);
    let ts2 = now(), results = { created: 0, merged: 0 };
    logTaskProgress("ExtractTool", "save-props-begin", {
      episodeId,
      dramaId,
      names: props2.map((prop) => prop.name).join(",")
    });
    let exclusionList = getExclusionList(dramaId), excludedPropNames = new Set(exclusionList.props.map(normalizeForExclusion)), skippedProps = [], filteredProps = props2.filter((prop) => excludedPropNames.has(normalizeForExclusion(prop.name)) ? (skippedProps.push(prop.name), !1) : !0);
    skippedProps.length && logTaskProgress("ExtractTool", "save-props-skipped-excluded", { episodeId, dramaId, skipped: skippedProps.join(",") });
    for (let prop of filteredProps) {
      let propsInProject = (await db.select().from(schema_exports.props).where(eq(schema_exports.props.dramaId, dramaId))).filter((p) => !p.deletedAt), exact = propsInProject.find((p) => p.name === prop.name), normName = normalizeName(prop.name), existing = exact || (normName ? propsInProject.find((p) => p.name && normalizeName(p.name) === normName) : void 0), matchedViaNorm = !!existing && existing !== exact;
      if (existing)
        matchedViaNorm && logTaskProgress("ExtractTool", "save-props-reuse", { episodeId, dramaId, extracted: prop.name, reused: existing.name }), await db.update(schema_exports.props).set({
          type: prop.type || existing.type,
          description: prop.description || existing.description,
          finalPrompt: prop.description ? null : existing.finalPrompt,
          updatedAt: ts2
        }).where(eq(schema_exports.props.id, existing.id)), await linkPropToEpisode(episodeId, existing.id, normalizeImportance(prop.importance), prop.importance_reason?.trim() || null), results.merged++;
      else {
        let res = await db.insert(schema_exports.props).values({
          name: prop.name,
          type: prop.type || "",
          description: prop.description || "",
          dramaId,
          createdAt: ts2,
          updatedAt: ts2
        }), propId = getInsertId(res);
        await linkPropToEpisode(episodeId, propId, normalizeImportance(prop.importance), prop.importance_reason?.trim() || null), results.created++;
      }
    }
    let skippedNote = skippedProps.length ? `\uFF1B\u8DF3\u8FC7\u5DF2\u5220\u9664\u9053\u5177 ${skippedProps.map((n) => `\u300C${n}\u300D`).join("\u3001")}\uFF08\u6392\u9664\u6E05\u5355\uFF09` : "", payload = {
      message: `\u9053\u5177\u4FDD\u5B58\u5B8C\u6210\uFF1A\u65B0\u589E ${results.created}\uFF0C\u5408\u5E76\u66F4\u65B0 ${results.merged}${skippedNote}`,
      ...results,
      skipped_excluded: skippedProps
    };
    return logTaskSuccess("ExtractTool", "save-props-complete", { episodeId, ...results }), setRCValue(context2?.requestContext, "extractionSaved", !0), notifyToolSaved(context2?.requestContext, { kind: "props", episodeId, count: results.created + results.merged }), payload;
  }
}), extractTools = {
  readScriptForExtraction,
  readExistingCharacters,
  readExistingScenes,
  readExistingProps,
  saveDedupCharacters,
  saveDedupScenes,
  saveDedupProps
};

export { extractTools, linkCharToEpisode, linkPropToEpisode, linkSceneToEpisode, normalizeImportance, normalizeLocation, normalizeName, readExistingCharacters, readExistingProps, readExistingScenes, readScriptForExtraction, requireIds, saveDedupCharacters, saveDedupProps, saveDedupScenes };
