import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getAgentLanguage, getDramaId, getEpisodeId, getRCValue, getStoryboardMode, notifyToolSaved, setRCValue } from "../context";
import { assertToolEpisodeUnlocked } from "./guards";
import { db, getInsertId } from "../../db/index";
import { schema_exports, storyboards } from "../../db/schema";
import { resolveVoiceMentions } from "../../services/character-voice-references";
import { getPipelineOptions } from "../../services/pipeline-options";
import { checkSegmentAgainstPlan, checkStoryboardsMatchPlan, getAiPlan, markAiPlanApplied, markRulePlanApplied } from "../../services/storyboard-plan";
import { now } from "../../utils/response";
import { logTaskProgress, logTaskSuccess } from "../../utils/task-logger";

/* ---- */
function normShotType(v10) {
  return (v10 || "").replace(/\s+/g, "").replace(/(镜头|shots?)$/i, "").toLowerCase();
}
function findShotLanguageProblems(incoming, saved, lang) {
  let en = lang === "en", problems = [];
  for (let sb2 of incoming)
    sb2.shot_type?.trim() || problems.push(en ? `Segment ${sb2.shot_number} is missing shot_type (the shot size).` : `\u7B2C ${sb2.shot_number} \u6BB5\u7F3A\u5C11 shot_type\uFF08\u666F\u522B\uFF09`), sb2.angle?.trim() || problems.push(en ? `Segment ${sb2.shot_number} is missing angle.` : `\u7B2C ${sb2.shot_number} \u6BB5\u7F3A\u5C11 angle\uFF08\u89D2\u5EA6\uFF09`);
  let byNumber = /* @__PURE__ */ new Map();
  for (let sb2 of saved) byNumber.set(sb2.shot_number, { shotType: normShotType(sb2.shot_type), label: (sb2.shot_type || "").trim(), incoming: !1 });
  for (let sb2 of incoming) byNumber.set(sb2.shot_number, { shotType: normShotType(sb2.shot_type), label: (sb2.shot_type || "").trim(), incoming: !0 });
  let seq = [...byNumber.entries()].sort((a, b) => a[0] - b[0]), i = 0;
  for (; i < seq.length; ) {
    let j10 = i;
    for (; j10 + 1 < seq.length && seq[i][1].shotType && seq[j10 + 1][1].shotType === seq[i][1].shotType; ) j10++;
    let run3 = seq.slice(i, j10 + 1);
    if (run3.length >= 3 && run3.some(([, v10]) => v10.incoming)) {
      let nums = run3.map(([n]) => n).join(en ? ", " : "\u3001"), label = run3[0][1].label;
      problems.push(en ? `Segments ${nums} are ${run3.length} consecutive segments with the same shot_type "${label}"; change at least one of them so that adjacent segments vary their shot size.` : `\u7B2C ${nums} \u6BB5\u8FDE\u7EED ${run3.length} \u6BB5\u666F\u522B\u90FD\u662F\u300C${label}\u300D\uFF0C\u8BF7\u81F3\u5C11\u6539\u6389\u5176\u4E2D\u4E00\u6BB5\uFF0C\u8BA9\u76F8\u90BB\u6BB5\u843D\u7684\u666F\u522B\u6709\u53D8\u5316`);
    }
    i = j10 + 1;
  }
  return problems;
}
async function validateVideoPromptVoices(prompt, dramaId, characterIds = []) {
  if (!prompt?.includes("#")) return;
  let characters2 = await db.select({ id: schema_exports.characters.id, name: schema_exports.characters.name, voiceAudioUrl: schema_exports.characters.voiceAudioUrl }).from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNull(schema_exports.characters.deletedAt)));
  resolveVoiceMentions(prompt, characters2.map((c10) => ({ ...c10, bound: characterIds.includes(c10.id) })));
}
async function syncStoryboardCharacters(storyboardId, characterIds) {
  await db.delete(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, storyboardId));
  let uniqueIds = [...new Set(characterIds.filter(Boolean))];
  if (uniqueIds.length)
    for (let characterId of uniqueIds)
      await db.insert(schema_exports.storyboardCharacters).values({
        storyboardId,
        characterId
      });
}
async function syncStoryboardProps(storyboardId, propIds) {
  await db.delete(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, storyboardId));
  let uniqueIds = [...new Set(propIds.filter(Boolean))];
  if (uniqueIds.length)
    for (let propId of uniqueIds)
      await db.insert(schema_exports.storyboardProps).values({
        storyboardId,
        propId
      });
}
async function getEpisodeSceneIds(episodeId) {
  let links = await db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId));
  return new Set(links.map((link) => link.sceneId));
}
async function getEpisodeCharacterIds(episodeId) {
  let links = await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId));
  return new Set(links.map((link) => link.characterId));
}
async function getEpisodePropIds(episodeId) {
  let links = await db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId));
  return new Set(links.map((link) => link.propId));
}
async function validateStoryboardBindings(episodeId, dramaId, sceneId, characterIds, propIds) {
  let episodeSceneIds = await getEpisodeSceneIds(episodeId), episodeCharacterIds = await getEpisodeCharacterIds(episodeId), episodePropIds = await getEpisodePropIds(episodeId), skippedDeleted = [];
  if (sceneId != null && !episodeSceneIds.has(sceneId)) {
    let [scene] = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, sceneId));
    if (!scene || scene.dramaId !== dramaId)
      throw new Error(`scene_id ${sceneId} \u4E0D\u5C5E\u4E8E\u5F53\u524D\u9879\u76EE`);
    scene.deletedAt ? skippedDeleted.push(`scene:${sceneId}(${scene.location})`) : await db.insert(schema_exports.episodeScenes).values({ episodeId, sceneId, createdAt: now() });
  }
  let uniqueCharacterIds = [...new Set((characterIds || []).filter(Boolean))];
  for (let characterId of uniqueCharacterIds) {
    if (episodeCharacterIds.has(characterId)) continue;
    let [character] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, characterId));
    if (!character || character.dramaId !== dramaId)
      throw new Error(`character_id ${characterId} \u4E0D\u5C5E\u4E8E\u5F53\u524D\u9879\u76EE`);
    character.deletedAt ? skippedDeleted.push(`character:${characterId}(${character.name})`) : await db.insert(schema_exports.episodeCharacters).values({ episodeId, characterId, createdAt: now() });
  }
  let uniquePropIds = [...new Set((propIds || []).filter(Boolean))];
  for (let propId of uniquePropIds) {
    if (episodePropIds.has(propId)) continue;
    let [prop] = await db.select().from(schema_exports.props).where(eq(schema_exports.props.id, propId));
    if (!prop || prop.dramaId !== dramaId)
      throw new Error(`prop_id ${propId} \u4E0D\u5C5E\u4E8E\u5F53\u524D\u9879\u76EE`);
    prop.deletedAt ? skippedDeleted.push(`prop:${propId}(${prop.name})`) : await db.insert(schema_exports.episodeProps).values({ episodeId, propId, createdAt: now() });
  }
  return { skipped_deleted: skippedDeleted };
}
function resolveActivePlan(context2, episodeId) {
  if (getStoryboardMode(context2?.requestContext) !== "ai_plan") return null;
  let plan = getRCValue(context2?.requestContext, "aiPlan") || getAiPlan(episodeId);
  if (!plan || plan.episode_id !== episodeId)
    throw new Error(getAgentLanguage(context2?.requestContext) === "en" ? "This episode has no AI storyboard plan to follow; stop and ask the user to generate one first." : "\u8BE5\u96C6\u6CA1\u6709\u53EF\u91C7\u7528\u7684 AI \u5EFA\u8BAE\u65B9\u6848\uFF0C\u8BF7\u505C\u6B62\u5E76\u63D0\u793A\u7528\u6237\u5148\u751F\u6210\u65B9\u6848\u3002");
  return plan;
}
function requireIds2(context2) {
  let episodeId = getEpisodeId(context2?.requestContext), dramaId = getDramaId(context2?.requestContext);
  return !episodeId || !dramaId ? { error: "Missing episodeId/dramaId in request context" } : { episodeId, dramaId };
}
var readStoryboardContext = createTool({
  id: "read_storyboard_context",
  description: "Read the screenplay, characters, scenes, and props for storyboard breakdown.",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let ids2 = requireIds2(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2, [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
    if (!ep2) return { error: "Episode not found" };
    let script = ep2.scriptContent || ep2.content;
    if (!script) return { error: "Episode has no script" };
    let charLinks = await db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.episodeId, episodeId)), sceneLinks = await db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.episodeId, episodeId)), propLinks = await db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.episodeId, episodeId)), linkedCharacterIds = new Set(charLinks.map((link) => link.characterId)), linkedSceneIds = new Set(sceneLinks.map((link) => link.sceneId)), linkedPropIds = new Set(propLinks.map((link) => link.propId)), chars = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.dramaId, dramaId)), scns = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.dramaId, dramaId)), prps = await db.select().from(schema_exports.props).where(eq(schema_exports.props.dramaId, dramaId)), existingStoryboards = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)), characters2 = chars.filter((c10) => !c10.deletedAt).filter((c10) => !linkedCharacterIds.size || linkedCharacterIds.has(c10.id)).map((c10) => ({
      id: c10.id,
      name: c10.name,
      role: c10.role || "",
      description: c10.description || "",
      appearance: c10.appearance || "",
      styling: c10.styling || "",
      image_url: c10.imageUrl || "",
      reference_images: c10.referenceImages || "",
      has_voice: !!c10.voiceAudioUrl?.trim(),
      voice_reference: c10.voiceAudioUrl?.trim() ? `#${c10.name}` : null
    })), scenes2 = scns.filter((s) => !s.deletedAt).filter((s) => !linkedSceneIds.size || linkedSceneIds.has(s.id)).map((s) => ({
      id: s.id,
      location: s.location,
      time: s.time,
      prompt: s.prompt || "",
      lighting: s.lighting || "",
      image_url: s.imageUrl || "",
      storyboard_count: s.storyboardCount || 0
    })), props2 = prps.filter((p) => !p.deletedAt).filter((p) => !linkedPropIds.size || linkedPropIds.has(p.id)).map((p) => ({
      id: p.id,
      name: p.name,
      type: p.type || "",
      description: p.description || "",
      image_url: p.imageUrl || ""
    })), existingStoryboardPayload = await Promise.all(existingStoryboards.filter((sb2) => !sb2.deletedAt).map(async (sb2) => {
      let links = await db.select().from(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, sb2.id)), sbPropLinks = await db.select().from(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, sb2.id));
      return {
        id: sb2.id,
        shot_number: sb2.storyboardNumber,
        title: sb2.title || "",
        scene_id: sb2.sceneId,
        character_ids: links.map((link) => link.characterId),
        available_voice_references: characters2.filter((c10) => c10.has_voice && links.some((link) => link.characterId === c10.id)).map((c10) => ({ character_id: c10.id, name: c10.name, voice_reference: c10.voice_reference })),
        prop_ids: sbPropLinks.map((link) => link.propId),
        shot_type: sb2.shotType || "",
        duration: sb2.duration || 0,
        description: sb2.description || "",
        atmosphere: sb2.atmosphere || "",
        video_prompt: sb2.videoPrompt || ""
      };
    })), payload = {
      episode: {
        id: ep2.id,
        title: ep2.title,
        episode_number: ep2.episodeNumber,
        description: ep2.description || ""
      },
      script,
      characters: characters2,
      scenes: scenes2,
      props: props2,
      existing_storyboards: existingStoryboardPayload
    };
    return logTaskSuccess("StoryboardTool", "read-context", {
      episodeId,
      dramaId,
      characters: characters2.length,
      scenes: scenes2.length,
      props: props2.length,
      existingStoryboards: payload.existing_storyboards.length,
      scriptLength: script.length
    }), payload;
  }
}), storyboardFields = external_exports.object({
  shot_number: external_exports.number(),
  title: external_exports.string().optional(),
  shot_type: external_exports.string().optional(),
  angle: external_exports.string().optional(),
  movement: external_exports.string().optional(),
  location: external_exports.string().optional(),
  time: external_exports.string().optional(),
  description: external_exports.string().optional(),
  result: external_exports.string().optional(),
  atmosphere: external_exports.string().optional(),
  image_prompt: external_exports.string().optional(),
  video_prompt: external_exports.string().optional(),
  bgm_prompt: external_exports.string().optional(),
  sound_effect: external_exports.string().optional(),
  duration: external_exports.number().optional(),
  scene_id: external_exports.number().nullable().optional(),
  character_ids: external_exports.array(external_exports.number()).optional(),
  prop_ids: external_exports.array(external_exports.number()).optional()
}), saveStoryboards = createTool({
  id: "save_storyboards",
  description: "Save storyboards for this episode. Call in batches of at most 8 storyboards: the first batch must set replace_existing: true (clears all old storyboards for the episode, then writes), every following batch omits replace_existing (appends). Rows are upserted by shot_number, so overlapping batches and retries never create duplicates. When an AI storyboard plan is being applied, shot_number and duration must match the plan segment by segment.",
  inputSchema: external_exports.object({
    replace_existing: external_exports.boolean().optional(),
    storyboards: external_exports.array(storyboardFields)
  }),
  execute: async ({ storyboards: storyboards2, replace_existing }, context2) => {
    let ids2 = requireIds2(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2;
    await assertToolEpisodeUnlocked(episodeId, context2?.requestContext);
    let lang = getAgentLanguage(context2?.requestContext), plan = resolveActivePlan(context2, episodeId);
    if (plan) {
      let problems = storyboards2.map((sb2) => checkSegmentAgainstPlan(plan, sb2.shot_number, sb2.duration, lang)).filter((m) => !!m);
      if (problems.length)
        throw new Error((lang === "en" ? `These storyboards do not match the adopted AI plan; fix them and call save_storyboards again:
` : `\u5206\u955C\u4E0E\u91C7\u7528\u7684 AI \u5EFA\u8BAE\u65B9\u6848\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FEE\u6B63\u540E\u91CD\u65B0\u8C03\u7528 save_storyboards\uFF1A
`) + problems.map((p, i) => `${i + 1}. ${p}`).join(`
`));
    }
    if (getStoryboardMode(context2?.requestContext) !== "import" && getPipelineOptions(dramaId).shotLanguage) {
      let saved = replace_existing === !0 ? [] : (await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId))).filter((sb2) => !sb2.deletedAt).map((sb2) => ({ shot_number: sb2.storyboardNumber, shot_type: sb2.shotType })), problems = findShotLanguageProblems(storyboards2, saved, lang);
      if (problems.length)
        throw new Error((lang === "en" ? `Shot language enhancement is on for this project; fix these storyboards and call save_storyboards again (nothing was saved):
` : `\u672C\u9879\u76EE\u5F00\u542F\u4E86\u955C\u5934\u8BED\u8A00\u589E\u5F3A\uFF0C\u4EE5\u4E0B\u5206\u955C\u9700\u8981\u4FEE\u6539\u540E\u91CD\u65B0\u8C03\u7528 save_storyboards\uFF08\u672C\u6279\u672A\u4FDD\u5B58\uFF09\uFF1A
`) + problems.map((p, i) => `${i + 1}. ${p}`).join(`
`));
    }
    let ts2 = now();
    logTaskProgress("StoryboardTool", "save-begin", {
      episodeId,
      dramaId,
      replaceExisting: replace_existing === !0,
      count: storyboards2.length,
      shotNumbers: storyboards2.map((sb2) => sb2.shot_number).join(",")
    });
    for (let sb2 of storyboards2)
      await validateVideoPromptVoices(sb2.video_prompt, dramaId, sb2.character_ids);
    if (replace_existing === !0) {
      let existingStoryboardRows = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId));
      for (let storyboardId of existingStoryboardRows.map((sb2) => sb2.id))
        await db.delete(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, storyboardId)), await db.delete(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, storyboardId));
      await db.delete(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId));
    }
    let existingRows = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId)), shotToId = new Map(
      existingRows.filter((sb2) => !sb2.deletedAt).map((sb2) => [sb2.storyboardNumber, sb2.id])
    ), allSkippedDeleted = [];
    for (let sb2 of storyboards2) {
      let { skipped_deleted } = await validateStoryboardBindings(episodeId, dramaId, sb2.scene_id, sb2.character_ids, sb2.prop_ids);
      skipped_deleted.length && allSkippedDeleted.push(...skipped_deleted);
      let existingId = shotToId.get(sb2.shot_number);
      if (existingId !== void 0)
        await db.update(schema_exports.storyboards).set({
          title: sb2.title,
          shotType: sb2.shot_type,
          angle: sb2.angle,
          movement: sb2.movement,
          location: sb2.location,
          time: sb2.time,
          description: sb2.description,
          result: sb2.result,
          atmosphere: sb2.atmosphere,
          imagePrompt: sb2.image_prompt,
          videoPrompt: sb2.video_prompt,
          bgmPrompt: sb2.bgm_prompt,
          soundEffect: sb2.sound_effect,
          sceneId: sb2.scene_id,
          duration: sb2.duration || 10,
          updatedAt: ts2
        }).where(eq(schema_exports.storyboards.id, existingId)), await syncStoryboardCharacters(existingId, sb2.character_ids || []), await syncStoryboardProps(existingId, sb2.prop_ids || []);
      else {
        let res = await db.insert(schema_exports.storyboards).values({
          episodeId,
          storyboardNumber: sb2.shot_number,
          title: sb2.title,
          shotType: sb2.shot_type,
          angle: sb2.angle,
          movement: sb2.movement,
          location: sb2.location,
          time: sb2.time,
          description: sb2.description,
          result: sb2.result,
          atmosphere: sb2.atmosphere,
          imagePrompt: sb2.image_prompt,
          videoPrompt: sb2.video_prompt,
          bgmPrompt: sb2.bgm_prompt,
          soundEffect: sb2.sound_effect,
          sceneId: sb2.scene_id,
          duration: sb2.duration || 10,
          createdAt: ts2,
          updatedAt: ts2
        }), newId = getInsertId(res);
        shotToId.set(sb2.shot_number, newId), await syncStoryboardCharacters(newId, sb2.character_ids || []), await syncStoryboardProps(newId, sb2.prop_ids || []);
      }
    }
    let totalDuration = (await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.episodeId, episodeId))).filter((sb2) => !sb2.deletedAt).reduce((sum2, sb2) => sum2 + (sb2.duration || 0), 0), importing = getStoryboardMode(context2?.requestContext) === "import";
    await db.update(schema_exports.episodes).set({ duration: Math.ceil(totalDuration / 60), storyboardSource: importing ? "import" : "ai", updatedAt: ts2 }).where(eq(schema_exports.episodes.id, episodeId));
    let totalSaved = (getRCValue(context2?.requestContext, "storyboardsSaved") || 0) + storyboards2.length;
    if (setRCValue(context2?.requestContext, "storyboardsSaved", totalSaved), notifyToolSaved(context2?.requestContext, { kind: "storyboards", episodeId, count: storyboards2.length, totalCount: totalSaved }), logTaskSuccess("StoryboardTool", "save-complete", {
      episodeId,
      count: storyboards2.length,
      totalDuration
    }), importing) {
      db.transaction((tx) => {
        tx.update(schema_exports.episodes).set({ storyboardPlanKind: null, updatedAt: ts2 }).where(eq(schema_exports.episodes.id, episodeId)).run(), tx.update(schema_exports.storyboardPlans).set({ status: "ready", updatedAt: ts2 }).where(and(eq(schema_exports.storyboardPlans.episodeId, episodeId), eq(schema_exports.storyboardPlans.status, "applied"))).run();
      });
      let skippedNote2 = allSkippedDeleted.length ? `\uFF1B\u5FFD\u7565\u5DF2\u5220\u9664\u8D44\u4EA7\u7ED1\u5B9A\uFF1A${allSkippedDeleted.join("\u3001")}` : "";
      return { message: `Saved ${storyboards2.length} storyboards${skippedNote2}`, count: storyboards2.length, total_duration: totalDuration, skipped_deleted: allSkippedDeleted };
    }
    if (plan) {
      let check3 = checkStoryboardsMatchPlan(episodeId, plan, lang);
      check3.complete && (markAiPlanApplied(episodeId, plan.id), setRCValue(context2?.requestContext, "aiPlanApplied", !0));
      let skippedNote2 = allSkippedDeleted.length ? `\uFF1B\u5FFD\u7565\u5DF2\u5220\u9664\u8D44\u4EA7\u7ED1\u5B9A\uFF1A${allSkippedDeleted.join("\u3001")}` : "";
      return {
        message: `Saved ${storyboards2.length} storyboards${skippedNote2}`,
        count: storyboards2.length,
        total_duration: totalDuration,
        plan_progress: { saved: check3.saved, expected: check3.expected, complete: check3.complete },
        skipped_deleted: allSkippedDeleted
      };
    }
    markRulePlanApplied(episodeId);
    let skippedNote = allSkippedDeleted.length ? `\uFF1B\u5FFD\u7565\u5DF2\u5220\u9664\u8D44\u4EA7\u7ED1\u5B9A\uFF1A${allSkippedDeleted.join("\u3001")}` : "";
    return { message: `Saved ${storyboards2.length} storyboards${skippedNote}`, count: storyboards2.length, total_duration: totalDuration, skipped_deleted: allSkippedDeleted };
  }
}), updateStoryboard = createTool({
  id: "update_storyboard",
  description: "Update a specific storyboard shot.",
  inputSchema: external_exports.object({
    storyboard_id: external_exports.number(),
    title: external_exports.string().optional(),
    shot_type: external_exports.string().optional(),
    angle: external_exports.string().optional(),
    movement: external_exports.string().optional(),
    location: external_exports.string().optional(),
    time: external_exports.string().optional(),
    result: external_exports.string().optional(),
    atmosphere: external_exports.string().optional(),
    image_prompt: external_exports.string().optional(),
    video_prompt: external_exports.string().optional(),
    bgm_prompt: external_exports.string().optional(),
    sound_effect: external_exports.string().optional(),
    description: external_exports.string().optional(),
    scene_id: external_exports.number().nullable().optional(),
    character_ids: external_exports.array(external_exports.number()).optional(),
    prop_ids: external_exports.array(external_exports.number()).optional(),
    duration: external_exports.number().optional()
  }),
  execute: async ({ storyboard_id, ...fields }, context2) => {
    let ids2 = requireIds2(context2);
    if ("error" in ids2) return ids2;
    let { episodeId, dramaId } = ids2, [storyboard] = await db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, storyboard_id));
    if (!storyboard || storyboard.episodeId !== episodeId || storyboard.deletedAt) return { error: `Storyboard ${storyboard_id} not found in this episode` };
    await assertToolEpisodeUnlocked(episodeId, context2?.requestContext);
    let plan = resolveActivePlan(context2, episodeId);
    if (plan && "duration" in fields) {
      let problem = checkSegmentAgainstPlan(plan, storyboard.storyboardNumber, fields.duration, getAgentLanguage(context2?.requestContext));
      if (problem) throw new Error(problem);
    }
    for (let key of Object.keys(fields)) {
      let v10 = fields[key];
      typeof v10 == "string" && (v10 === "null" || v10 === "undefined" || v10 === "NULL" || v10 === "Null") && delete fields[key];
    }
    logTaskProgress("StoryboardTool", "update-begin", {
      episodeId,
      storyboardId: storyboard_id,
      fields: Object.keys(fields)
    });
    let currentCharacterIds = "character_ids" in fields ? fields.character_ids : (await db.select().from(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.storyboardId, storyboard_id))).map((link) => link.characterId), currentPropIds = "prop_ids" in fields ? fields.prop_ids : (await db.select().from(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.storyboardId, storyboard_id))).map((link) => link.propId);
    await validateVideoPromptVoices(fields.video_prompt, dramaId, currentCharacterIds);
    let { skipped_deleted: updateSkipped } = await validateStoryboardBindings(
      episodeId,
      dramaId,
      "scene_id" in fields ? fields.scene_id : storyboard.sceneId,
      currentCharacterIds,
      currentPropIds
    ), updates = { updatedAt: now() };
    "title" in fields && (updates.title = fields.title), "shot_type" in fields && (updates.shotType = fields.shot_type), "angle" in fields && (updates.angle = fields.angle), "movement" in fields && (updates.movement = fields.movement), "location" in fields && (updates.location = fields.location), "time" in fields && (updates.time = fields.time), "result" in fields && (updates.result = fields.result), "atmosphere" in fields && (updates.atmosphere = fields.atmosphere), "image_prompt" in fields && (updates.imagePrompt = fields.image_prompt), "video_prompt" in fields && (updates.videoPrompt = fields.video_prompt), "bgm_prompt" in fields && (updates.bgmPrompt = fields.bgm_prompt), "sound_effect" in fields && (updates.soundEffect = fields.sound_effect), "description" in fields && (updates.description = fields.description), "scene_id" in fields && (updates.sceneId = fields.scene_id), "duration" in fields && (updates.duration = fields.duration), await db.update(schema_exports.storyboards).set(updates).where(eq(schema_exports.storyboards.id, storyboard_id)), "character_ids" in fields && await syncStoryboardCharacters(storyboard_id, fields.character_ids || []), "prop_ids" in fields && await syncStoryboardProps(storyboard_id, fields.prop_ids || []), notifyToolSaved(context2?.requestContext, { kind: "video_prompt", episodeId, targetId: storyboard_id, count: 1 }), logTaskSuccess("StoryboardTool", "update-complete", {
      episodeId,
      storyboardId: storyboard_id,
      updatedFields: Object.keys(updates),
      characterIds: "character_ids" in fields ? (fields.character_ids || []).join(",") : void 0,
      propIds: "prop_ids" in fields ? (fields.prop_ids || []).join(",") : void 0
    });
    let updateSkippedNote = updateSkipped.length ? `\uFF1B\u5FFD\u7565\u5DF2\u5220\u9664\u8D44\u4EA7\u7ED1\u5B9A\uFF1A${updateSkipped.join("\u3001")}` : "";
    return { message: `Storyboard ${storyboard_id} updated${updateSkippedNote}`, skipped_deleted: updateSkipped };
  }
}), storyboardTools = { readStoryboardContext, saveStoryboards, updateStoryboard };

export { findShotLanguageProblems, getEpisodeCharacterIds, getEpisodePropIds, getEpisodeSceneIds, normShotType, readStoryboardContext, requireIds2, resolveActivePlan, saveStoryboards, storyboardFields, storyboardTools, syncStoryboardCharacters, syncStoryboardProps, updateStoryboard, validateStoryboardBindings, validateVideoPromptVoices };
