// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { logAgentRunUsage } from "../agents/run-usage";
import { buildAgentRequestContext } from "../agents/context";
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { mastra } from "../mastra/index";
import { runAgentStream } from "./live-stream";
import { logTaskError, logTaskProgress } from "../utils/task-logger";
import { eq } from "drizzle-orm";

async function runPromptAgent(episodeId, dramaId, message, opts) {
  let agent = mastra.getAgent("prompt_generator");
  if (!agent) throw new Error("\u56FE\u7247\u63D0\u793A\u8BCD Agent \u4E0D\u53EF\u7528");
  let requestContext = buildAgentRequestContext({
    episodeId,
    dramaId,
    modelOverride: opts?.model || void 0,
    textConfigId: opts?.configId || void 0
  });
  opts?.live ? await runAgentStream({
    agent,
    agentName: "prompt_generator",
    messages: [{ role: "user", content: message }],
    maxSteps: 12,
    requestContext,
    abortSignal: opts.abortSignal,
    live: opts.live
  }) : logAgentRunUsage("prompt_generator", await agent.generate([{ role: "user", content: message }], { maxSteps: 12, requestContext }));
}
async function ensureCharacterFinalPrompt(char, episodeId, force = !1, opts) {
  if (char.finalPrompt && !force) return char.finalPrompt;
  try {
    logTaskProgress("FinalPrompt", "character-generate", { characterId: char.id, episodeId }), await runPromptAgent(
      episodeId,
      char.dramaId,
      `\u4E3A\u89D2\u8272\u300C${char.name}\u300D(character_id=${char.id}) \u751F\u6210\u4E09\u89C6\u56FE\u6700\u7EC8\u63D0\u793A\u8BCD\uFF0C\u5E76\u8C03\u7528 save_character_final_prompt \u4FDD\u5B58\u3002`,
      opts
    );
    let [fresh] = await db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, char.id));
    return fresh?.finalPrompt || "";
  } catch (err) {
    if (opts?.rethrowOnAbort && opts.abortSignal?.aborted) throw err;
    return logTaskError("FinalPrompt", "character-generate", { characterId: char.id, error: err.message }), "";
  }
}
async function ensureSceneFinalPrompt(scene, episodeId, force = !1, opts) {
  if (scene.finalPrompt && !force) return scene.finalPrompt;
  try {
    logTaskProgress("FinalPrompt", "scene-generate", { sceneId: scene.id, episodeId }), await runPromptAgent(
      episodeId,
      scene.dramaId,
      `\u4E3A\u573A\u666F\u300C${scene.location}\u300D(scene_id=${scene.id}) \u751F\u6210\u56FA\u5B9A\u89C6\u89D2\uFF08\u524D\u666F/\u4E2D\u666F/\u540E\u666F\uFF09\u6700\u7EC8\u63D0\u793A\u8BCD\uFF0C\u5E76\u8C03\u7528 save_scene_final_prompt \u4FDD\u5B58\u3002\u6CE8\u610F\uFF1A\u8FD9\u662F\u65E0\u4EBA\u7269\u7A7A\u955C\u2014\u2014\u573A\u666F\u56FE\u4E2D\u4E0D\u80FD\u51FA\u73B0\u4EFB\u4F55\u7684\u4EBA\uFF08\u542B\u80CC\u5F71\u3001\u526A\u5F71\u3001\u5012\u5F71\u3001\u7167\u7247\u91CC\u7684\u4EBA\uFF09\uFF0C\u5373\u4F7F\u573A\u666F\u63CF\u8FF0\u63D0\u5230\u4EBA\u7269\u6D3B\u52A8\u4E5F\u5FC5\u987B\u5254\u9664\uFF0C\u53EA\u4FDD\u7559\u573A\u666F\u672C\u8EAB\u3002`,
      opts
    );
    let [fresh] = await db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, scene.id));
    return fresh?.finalPrompt || "";
  } catch (err) {
    if (opts?.rethrowOnAbort && opts.abortSignal?.aborted) throw err;
    return logTaskError("FinalPrompt", "scene-generate", { sceneId: scene.id, error: err.message }), "";
  }
}
async function ensurePropFinalPrompt(prop, episodeId, force = !1, opts) {
  if (prop.finalPrompt && !force) return prop.finalPrompt;
  try {
    logTaskProgress("FinalPrompt", "prop-generate", { propId: prop.id, episodeId }), await runPromptAgent(
      episodeId,
      prop.dramaId,
      `\u4E3A\u9053\u5177\u300C${prop.name}\u300D(prop_id=${prop.id}) \u751F\u6210\u767D\u5E95\u5355\u54C1\u6700\u7EC8\u63D0\u793A\u8BCD\uFF0C\u5E76\u8C03\u7528 save_prop_final_prompt \u4FDD\u5B58\u3002`,
      opts
    );
    let [fresh] = await db.select().from(schema_exports.props).where(eq(schema_exports.props.id, prop.id));
    return fresh?.finalPrompt || "";
  } catch (err) {
    if (opts?.rethrowOnAbort && opts.abortSignal?.aborted) throw err;
    return logTaskError("FinalPrompt", "prop-generate", { propId: prop.id, error: err.message }), "";
  }
}

export { ensureCharacterFinalPrompt, ensurePropFinalPrompt, ensureSceneFinalPrompt, runPromptAgent };
