import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getAgentLanguage, getDramaId, notifyToolSaved, setRCValue } from "../context";
import { storyBibleSchema } from "../../services/episode-plan";
import { checkGlobalRevision } from "../../services/global-revision";

/* ---- */
var saveGlobalRevision = createTool({
  id: "save_global_revision",
  description: "Submit the whole-drama revision once: bible_patch (top-level story bible fields to replace, or null) and affected_episodes (unlocked episodes that must change, each with reason and a concrete rewrite instruction in change). Locked episodes are reference only and are rejected. Nothing is written until the user confirms.",
  inputSchema: external_exports.object({
    bible_patch: storyBibleSchema.partial().nullable().optional().describe("Story bible fields to replace as a whole (logline / world / tone / characters / threads / episode_outline); omit unchanged fields; null when the bible needs no change. characters and episode_outline must be complete arrays when given."),
    affected_episodes: external_exports.array(external_exports.object({
      episode_id: external_exports.number().int().describe("episode_id from the unlocked episode list"),
      reason: external_exports.string().describe("Why this episode is affected (one sentence)"),
      change: external_exports.string().describe("Concrete instruction for the script rewrite of this episode (1\u20133 sentences)")
    })).describe("Only episodes that really need changes; [] when none")
  }),
  execute: async (input2, context2) => {
    let rc2 = context2?.requestContext, lang = getAgentLanguage(rc2), dramaId = getDramaId(rc2);
    if (!dramaId) return { error: "Missing dramaId in request context" };
    let checked = checkGlobalRevision(dramaId, input2, lang);
    if (!checked.ok || !checked.proposal)
      throw new Error((lang === "en" ? `The revision was not saved; fix these problems and call save_global_revision again:
` : `\u5168\u5267\u6539\u52A8\u672A\u4FDD\u5B58\uFF0C\u8BF7\u6309\u4EE5\u4E0B\u95EE\u9898\u4FEE\u6B63\u540E\u91CD\u65B0\u8C03\u7528 save_global_revision\uFF1A
`) + checked.errors.map((e10, i) => `${i + 1}. ${e10}`).join(`
`));
    return setRCValue(rc2, "revisionResult", checked.proposal), notifyToolSaved(rc2, { kind: "global_revision", count: checked.proposal.affected_episodes.length }), {
      message: lang === "en" ? "Revision saved for review" : "\u5168\u5267\u6539\u52A8\u5DF2\u4FDD\u5B58\uFF0C\u7B49\u5F85\u7528\u6237\u786E\u8BA4",
      affected: checked.proposal.affected_episodes.length,
      bible_fields: checked.proposal.bible_patch ? Object.keys(checked.proposal.bible_patch) : []
    };
  }
}), revisionTools = { saveGlobalRevision };

export { revisionTools, saveGlobalRevision };
