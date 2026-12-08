import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SCRIPT_BASIS_HASH_KEY, SCRIPT_CONTENT_CHANGED_KEY, getAgentLanguage, getEpisodeId, getRCValue, notifyToolSaved, setRCValue } from "../context";
import { assertToolEpisodeUnlocked } from "./guards";
import { instructions } from "../voice-reference-instructions";
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { EpisodeLockedError, isEpisodeLocked } from "../../services/episode-lock";
import { markEpisodePlansStale } from "../../services/storyboard-plan";
import { episodeContentHash } from "../../services/text-context";
import { now } from "../../utils/response";

/* ---- */
var readEpisodeScript = createTool({
  id: "read_episode_script",
  description: "Read the script content of the current episode.",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let episodeId = getEpisodeId(context2?.requestContext);
    if (!episodeId) return { error: "Missing episodeId in request context" };
    let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
    if (!ep2) return { error: `Episode not found (id=${episodeId})` };
    let content = ep2.content || ep2.scriptContent;
    return content ? { content, word_count: content.length, episode_id: episodeId } : { error: `Episode has no content (id=${episodeId})` };
  }
}), rewriteToScreenplay = createTool({
  id: "rewrite_to_screenplay",
  description: "Read the original content for AI rewriting. Returns the source text with formatting instructions.",
  inputSchema: external_exports.object({
    instructions: external_exports.string().optional().describe("Additional rewrite instructions")
  }),
  execute: async ({ instructions: instructions2 }, context2) => {
    let episodeId = getEpisodeId(context2?.requestContext);
    if (!episodeId) return { error: "Missing episodeId in request context" };
    let [ep2] = await db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId));
    if (!ep2) return { error: "Episode not found" };
    let source = ep2.content || ep2.scriptContent;
    return source ? {
      source_content: source,
      instruction: `\u8BF7\u5C06\u4EE5\u4E0B\u5185\u5BB9\u6539\u5199\u4E3A\u683C\u5F0F\u5316\u5267\u672C\u3002

\u683C\u5F0F\u89C4\u8303\uFF1A
- \u573A\u666F\u5934\uFF1A## S\u7F16\u53F7 | \u5185\u666F/\u5916\u666F \xB7 \u5730\u70B9 | \u65F6\u95F4\u6BB5
- \u52A8\u4F5C\u63CF\u5199\uFF1A\u81EA\u7136\u6BB5\u843D\uFF0C\u4E0D\u5305\u542B\u955C\u5934\u8BED\u8A00
- \u5BF9\u767D\uFF1A\u89D2\u8272\u540D\uFF1A\uFF08\u72B6\u6001/\u8868\u60C5\uFF09\u53F0\u8BCD\u5185\u5BB9
- \u6BCF\u4E2A\u573A\u666F 30-60 \u79D2\u5185\u5BB9

${instructions2 || ""}

\u3010\u539F\u59CB\u5185\u5BB9\u3011
${source}`
    } : { error: "Episode has no content to rewrite" };
  }
}), saveScript = createTool({
  id: "save_script",
  description: "Save the rewritten screenplay content to the current episode.",
  inputSchema: external_exports.object({
    content: external_exports.string().describe("The formatted screenplay content to save")
  }),
  execute: async ({ content }, context2) => {
    let rc2 = context2?.requestContext, episodeId = getEpisodeId(rc2);
    if (!episodeId) return { error: "Missing episodeId in request context" };
    await assertToolEpisodeUnlocked(episodeId, rc2);
    let basis = getRCValue(rc2, SCRIPT_BASIS_HASH_KEY), saved = db.transaction((tx) => {
      let ep2 = tx.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)).get();
      if (!ep2 || ep2.deletedAt) return "missing";
      if (isEpisodeLocked(ep2)) throw new EpisodeLockedError(ep2.id, ep2.episodeNumber);
      let currentHash = episodeContentHash(ep2.content);
      return basis && basis !== currentHash ? "changed" : (tx.update(schema_exports.episodes).set({ scriptContent: content, scriptSource: "ai", scriptBasisHash: currentHash, updatedAt: now() }).where(eq(schema_exports.episodes.id, episodeId)).run(), "saved");
    });
    if (saved === "missing") throw new Error(`Episode not found (id=${episodeId})`);
    if (saved === "changed")
      throw setRCValue(rc2, SCRIPT_CONTENT_CHANGED_KEY, !0), new Error(getAgentLanguage(rc2) === "en" ? "The episode source text was changed while you were rewriting it, so this script was NOT saved. Stop now; the user has to run the rewrite again." : "\u672C\u96C6\u539F\u6587\u5728\u6539\u5199\u671F\u95F4\u5DF2\u88AB\u4FEE\u6539\uFF0C\u8FD9\u4EFD\u5267\u672C\u6CA1\u6709\u4FDD\u5B58\u3002\u8BF7\u7ACB\u5373\u505C\u6B62\uFF0C\u9700\u8981\u7528\u6237\u91CD\u65B0\u8FD0\u884C\u6539\u5199\u3002");
    return markEpisodePlansStale([episodeId]), setRCValue(context2?.requestContext, "scriptSaved", !0), notifyToolSaved(rc2, { kind: "script", episodeId, count: content.length }), { message: "Script saved", word_count: content.length };
  }
}), scriptTools = { readEpisodeScript, rewriteToScreenplay, saveScript };

export { readEpisodeScript, rewriteToScreenplay, saveScript, scriptTools };
