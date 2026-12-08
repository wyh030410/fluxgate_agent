import { createTool } from "@mastra/core/tools";
// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { getAgentLanguage, getEpisodeId, getRCValue, notifyToolSaved, setRCValue } from "../context";
import { db } from "../../db/index";
import { schema_exports } from "../../db/schema";
import { REVIEW_KINDS, REVIEW_SEVERITIES, REVIEW_VERDICTS, reviewScriptHash, reviewView, saveStoryReview, validateStoryReview } from "../../services/story-review";
import { logTaskProgress, logTaskSuccess } from "../../utils/task-logger";

/* ---- */

var REVIEW_SCRIPT_KEY = "reviewScript", REVIEW_ATTEMPTS_KEY = "reviewAttempts", REVIEW_RESULT_KEY = "storyReview";
async function currentScript(rc2) {
  let episodeId = getEpisodeId(rc2);
  if (!episodeId) return null;
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)).get();
  if (!ep2 || ep2.deletedAt) return null;
  let snapshot = getRCValue(rc2, REVIEW_SCRIPT_KEY);
  return { episodeId, dramaId: ep2.dramaId, episodeNumber: ep2.episodeNumber, title: ep2.title, script: snapshot ?? (ep2.scriptContent || "") };
}
var readEpisodeScript2 = createTool({
  id: "read_episode_script",
  description: "Read the formatted script of the episode under review (the same text as in the user message). Nothing else about the drama is available.",
  inputSchema: external_exports.object({}),
  execute: async (_input, context2) => {
    let cur = await currentScript(context2?.requestContext);
    return cur ? cur.script.trim() ? { episode_number: cur.episodeNumber, title: cur.title, script: cur.script } : { error: "This episode has no script" } : { error: "Episode not found" };
  }
}), saveStoryReviewTool = createTool({
  id: "save_story_review",
  description: "Save the review of this episode script (replaces the previous review). Only point out problems with concrete fixes; never rewrite the script. If validation fails, fix every listed problem and call again.",
  inputSchema: external_exports.object({
    one_line: external_exports.string().describe("The one-sentence story of this episode as you understood it"),
    hook: external_exports.object({
      opening: external_exports.string().describe("What the audience sees/hears in the first seconds"),
      strong: external_exports.boolean().describe("Whether the opening grabs attention"),
      note: external_exports.string().optional().describe("One-sentence comment; how to strengthen it when weak")
    }),
    issues: external_exports.array(external_exports.object({
      scene: external_exports.string().describe("Scene number copied from the scene heading, e.g. S03; whole episode: \u5168\u96C6 / ALL"),
      kind: external_exports.enum(REVIEW_KINDS),
      severity: external_exports.enum(REVIEW_SEVERITIES),
      certain: external_exports.boolean().describe("false when unsure"),
      problem: external_exports.string().describe("What is wrong (1\u20132 sentences, point to the line or action)"),
      suggestion: external_exports.string().describe("Concrete fix (1\u20132 sentences)")
    })).describe("Problems ordered from most to least serious; empty array when there are none"),
    verdict: external_exports.enum(REVIEW_VERDICTS)
  }),
  execute: async (input2, context2) => {
    let rc2 = context2?.requestContext, lang = getAgentLanguage(rc2), cur = await currentScript(rc2);
    if (!cur) throw new Error("Episode not found");
    let checked = validateStoryReview(input2, lang), attempts = getRCValue(rc2, REVIEW_ATTEMPTS_KEY) || [];
    if (attempts.push({ ok: checked.ok, errors: checked.errors }), setRCValue(rc2, REVIEW_ATTEMPTS_KEY, attempts), !checked.ok || !checked.review) {
      logTaskProgress("StoryReviewTool", "save-review-rejected", { episodeId: cur.episodeId, errors: checked.errors.length });
      let head2 = lang === "en" ? "The review was NOT saved. Fix every problem below and call save_story_review again:" : "\u4F53\u68C0\u7ED3\u679C\u672A\u4FDD\u5B58\u3002\u8BF7\u9010\u6761\u4FEE\u6B63\u4EE5\u4E0B\u95EE\u9898\u540E\u91CD\u65B0\u8C03\u7528 save_story_review\uFF1A";
      throw new Error([head2, ...checked.errors.map((e10, i) => `${i + 1}. ${e10}`)].join(`
`));
    }
    let row = saveStoryReview({
      episodeId: cur.episodeId,
      dramaId: cur.dramaId,
      // 记录模型实际读到的剧本（运行开始时的快照）：运行期间剧本被改，结果读出时自然显示为过期
      scriptHash: reviewScriptHash(cur.script),
      review: checked.review,
      modelLabel: getRCValue(rc2, "modelLabel") || null
    }), ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, cur.episodeId)).get();
    return setRCValue(rc2, REVIEW_RESULT_KEY, reviewView(row, ep2)), notifyToolSaved(rc2, { kind: "story_review", episodeId: cur.episodeId, count: checked.review.issues.length }), logTaskSuccess("StoryReviewTool", "save-review", { episodeId: cur.episodeId, issues: checked.review.issues.length, verdict: checked.review.verdict }), { ok: !0, review_id: row.id, issues: checked.review.issues.length, verdict: checked.review.verdict };
  }
}), reviewTools = { readEpisodeScript: readEpisodeScript2, saveStoryReview: saveStoryReviewTool };

export { REVIEW_ATTEMPTS_KEY, REVIEW_RESULT_KEY, REVIEW_SCRIPT_KEY, currentScript, readEpisodeScript2, reviewTools, saveStoryReviewTool };
