import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getDramaId, notifyToolSaved } from "../context";
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { getDramaStylePrompt } from "../../services/style-preset";
import { now } from "../../utils/response";

/* ---- */
var readCharacters = createTool({
  id: "read_characters",
  description: "\u8BFB\u53D6\u5F53\u524D\u5267\u96C6\u4E2D\u7684\u6240\u6709\u89D2\u8272\u4FE1\u606F\uFF0C\u7528\u4E8E\u751F\u6210\u89D2\u8272\u4E09\u89C6\u56FE\u6700\u7EC8\u63D0\u793A\u8BCD\u3002",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let dramaId = getDramaId(context2?.requestContext);
    return dramaId ? {
      characters: (await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.dramaId, dramaId))).filter((c10) => !c10.deletedAt).map((c10) => ({
        id: c10.id,
        name: c10.name,
        role: c10.role || "",
        description: c10.description || "",
        appearance: c10.appearance || "",
        styling: c10.styling || "",
        final_prompt: c10.finalPrompt || ""
      }))
    } : { error: "Missing dramaId in request context" };
  }
}), saveCharacterFinalPrompt = createTool({
  id: "save_character_final_prompt",
  description: "\u4FDD\u5B58\u4E3A\u89D2\u8272\u521B\u4F5C\u7684\u4E09\u89C6\u56FE\u6700\u7EC8\u63D0\u793A\u8BCD\u3002\u9879\u76EE\u89C6\u89C9\u98CE\u683C\u4F1A\u7531\u5DE5\u5177\u81EA\u52A8\u62FC\u63A5\uFF0Cprompt \u53C2\u6570\u4E2D\u4E0D\u8981\u5305\u542B\u98CE\u683C\u8BCD\u3002",
  inputSchema: external_exports.object({
    character_id: external_exports.number(),
    prompt: external_exports.string().describe("\u89D2\u8272\u4E09\u89C6\u56FE\u6700\u7EC8\u63D0\u793A\u8BCD\uFF08\u4F7F\u7528\u4F1A\u8BDD\u8BED\u8A00\u6307\u4EE4\u6307\u5B9A\u7684\u76EE\u6807\u8BED\u8A00\uFF0C\u4E0D\u542B\u98CE\u683C\u8BCD\uFF09")
  }),
  execute: async ({ character_id, prompt }, context2) => {
    let dramaId = getDramaId(context2?.requestContext);
    if (!dramaId) return { error: "Missing dramaId in request context" };
    let [c10] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, character_id));
    if (!c10) return { error: "Character not found" };
    let stylePrompt = await getDramaStylePrompt(dramaId), finalPrompt = stylePrompt ? `${stylePrompt}, ${prompt}` : prompt;
    return await db.update(schema_exports.characters).set({ finalPrompt, updatedAt: now() }).where(eq(schema_exports.characters.id, character_id)), notifyToolSaved(context2?.requestContext, { kind: "final_prompt", targetId: c10.id, count: finalPrompt.length }), {
      character_id: c10.id,
      character_name: c10.name,
      saved: !0,
      final_prompt: finalPrompt
    };
  }
}), readScenes = createTool({
  id: "read_scenes",
  description: "\u8BFB\u53D6\u5F53\u524D\u5267\u96C6\u4E2D\u7684\u6240\u6709\u573A\u666F\u4FE1\u606F\uFF0C\u7528\u4E8E\u751F\u6210\u573A\u666F\u56FA\u5B9A\u89C6\u89D2\u6700\u7EC8\u63D0\u793A\u8BCD\u3002",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let dramaId = getDramaId(context2?.requestContext);
    return dramaId ? {
      scenes: (await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.dramaId, dramaId))).filter((s) => !s.deletedAt).map((s) => ({
        id: s.id,
        location: s.location,
        time: s.time || "",
        prompt: s.prompt || "",
        lighting: s.lighting || "",
        final_prompt: s.finalPrompt || ""
      }))
    } : { error: "Missing dramaId in request context" };
  }
}), saveSceneFinalPrompt = createTool({
  id: "save_scene_final_prompt",
  description: "\u4FDD\u5B58\u4E3A\u573A\u666F\u521B\u4F5C\u7684\u56FA\u5B9A\u89C6\u89D2\uFF08\u524D\u666F/\u4E2D\u666F/\u540E\u666F\uFF09\u6700\u7EC8\u63D0\u793A\u8BCD\u3002\u9879\u76EE\u89C6\u89C9\u98CE\u683C\u4F1A\u7531\u5DE5\u5177\u81EA\u52A8\u62FC\u63A5\uFF0Cprompt \u53C2\u6570\u4E2D\u4E0D\u8981\u5305\u542B\u98CE\u683C\u8BCD\u3002",
  inputSchema: external_exports.object({
    scene_id: external_exports.number(),
    prompt: external_exports.string().describe("\u573A\u666F\u56FA\u5B9A\u89C6\u89D2\u6700\u7EC8\u63D0\u793A\u8BCD\uFF08\u4F7F\u7528\u4F1A\u8BDD\u8BED\u8A00\u6307\u4EE4\u6307\u5B9A\u7684\u76EE\u6807\u8BED\u8A00\uFF0C\u4E0D\u542B\u98CE\u683C\u8BCD\uFF09")
  }),
  execute: async ({ scene_id, prompt }, context2) => {
    let dramaId = getDramaId(context2?.requestContext);
    if (!dramaId) return { error: "Missing dramaId in request context" };
    let [s] = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, scene_id));
    if (!s) return { error: "Scene not found" };
    let stylePrompt = await getDramaStylePrompt(dramaId), finalPrompt = stylePrompt ? `${stylePrompt}, ${prompt}` : prompt;
    return await db.update(schema_exports.scenes).set({ finalPrompt, updatedAt: now() }).where(eq(schema_exports.scenes.id, scene_id)), notifyToolSaved(context2?.requestContext, { kind: "final_prompt", targetId: s.id, count: finalPrompt.length }), {
      scene_id: s.id,
      location: s.location,
      saved: !0,
      final_prompt: finalPrompt
    };
  }
}), readProps = createTool({
  id: "read_props",
  description: "\u8BFB\u53D6\u5F53\u524D\u5267\u96C6\u9879\u76EE\u4E2D\u7684\u6240\u6709\u9053\u5177\u4FE1\u606F\uFF0C\u7528\u4E8E\u751F\u6210\u9053\u5177\u767D\u5E95\u5355\u54C1\u6700\u7EC8\u63D0\u793A\u8BCD\u3002",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let dramaId = getDramaId(context2?.requestContext);
    return dramaId ? {
      props: (await db.select().from(schema_exports.props).where(eq(schema_exports.props.dramaId, dramaId))).filter((p) => !p.deletedAt).map((p) => ({
        id: p.id,
        name: p.name,
        type: p.type || "",
        description: p.description || "",
        final_prompt: p.finalPrompt || ""
      }))
    } : { error: "Missing dramaId in request context" };
  }
}), savePropFinalPrompt = createTool({
  id: "save_prop_final_prompt",
  description: "\u4FDD\u5B58\u4E3A\u9053\u5177\u521B\u4F5C\u7684\u767D\u5E95\u5355\u54C1\u6700\u7EC8\u63D0\u793A\u8BCD\u3002\u9879\u76EE\u89C6\u89C9\u98CE\u683C\u4F1A\u7531\u5DE5\u5177\u81EA\u52A8\u62FC\u63A5\uFF0Cprompt \u53C2\u6570\u4E2D\u4E0D\u8981\u5305\u542B\u98CE\u683C\u8BCD\u3002",
  inputSchema: external_exports.object({
    prop_id: external_exports.number(),
    prompt: external_exports.string().describe("\u9053\u5177\u767D\u5E95\u5355\u54C1\u6700\u7EC8\u63D0\u793A\u8BCD\uFF08\u4F7F\u7528\u4F1A\u8BDD\u8BED\u8A00\u6307\u4EE4\u6307\u5B9A\u7684\u76EE\u6807\u8BED\u8A00\uFF0C\u4E0D\u542B\u98CE\u683C\u8BCD\uFF09")
  }),
  execute: async ({ prop_id, prompt }, context2) => {
    let dramaId = getDramaId(context2?.requestContext);
    if (!dramaId) return { error: "Missing dramaId in request context" };
    let [p] = await db.select().from(schema_exports.props).where(eq(schema_exports.props.id, prop_id));
    if (!p) return { error: "Prop not found" };
    let stylePrompt = await getDramaStylePrompt(dramaId), finalPrompt = stylePrompt ? `${stylePrompt}, ${prompt}` : prompt;
    return await db.update(schema_exports.props).set({ finalPrompt, updatedAt: now() }).where(eq(schema_exports.props.id, prop_id)), notifyToolSaved(context2?.requestContext, { kind: "final_prompt", targetId: p.id, count: finalPrompt.length }), {
      prop_id: p.id,
      prop_name: p.name,
      saved: !0,
      final_prompt: finalPrompt
    };
  }
}), imagePromptTools = {
  readCharacters,
  saveCharacterFinalPrompt,
  readScenes,
  saveSceneFinalPrompt,
  readProps,
  savePropFinalPrompt
};

export { imagePromptTools, readCharacters, readProps, readScenes, saveCharacterFinalPrompt, savePropFinalPrompt, saveSceneFinalPrompt };
