// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { isEpisodeLocked } from "./episode-lock";
import { TextPipelineError } from "./text-context";
import { now } from "../utils/response";

import { createHash as createHash8 } from "node:crypto";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
var REVIEW_KINDS = ["logic", "reaction", "hook", "clarity", "hard_to_shoot"], REVIEW_SEVERITIES = ["major", "minor"], REVIEW_VERDICTS = ["pass", "revise"], MAX_REVIEW_ISSUES = 20, MAX_TEXT = 600, MAX_SCENE = 24, INSTRUCTION_ITEM_CHARS = 300, tr6 = (lang, zh2, en) => lang === "en" ? en : zh2;
function reviewScriptHash(script) {
  return createHash8("sha256").update(script || "", "utf8").digest("hex");
}
function normalizeSceneLabel(raw2) {
  let s = raw2.trim(), m = /^(?:s|场)?\s*0*(\d{1,3})$/i.exec(s);
  return m ? `S${m[1].padStart(2, "0")}` : s;
}
var str3 = (v10) => typeof v10 == "string" ? v10.trim() : "";
function validateStoryReview(input2, lang = "zh") {
  let errors = [], b = input2 && typeof input2 == "object" ? input2 : {}, oneLine2 = str3(b.one_line);
  oneLine2 ? oneLine2.length > MAX_TEXT && errors.push(tr6(lang, `one_line \u8FC7\u957F\uFF08\u8D85\u8FC7 ${MAX_TEXT} \u5B57\uFF09`, `one_line is too long (over ${MAX_TEXT} characters)`)) : errors.push(tr6(lang, "one_line\uFF08\u4E00\u53E5\u8BDD\u6545\u4E8B\uFF09\u4E0D\u80FD\u4E3A\u7A7A", "one_line is required"));
  let h = b.hook && typeof b.hook == "object" ? b.hook : {}, opening = str3(h.opening);
  opening || errors.push(tr6(lang, "hook.opening\uFF08\u5F00\u5934\u51E0\u79D2\u662F\u4EC0\u4E48\uFF09\u4E0D\u80FD\u4E3A\u7A7A", "hook.opening is required")), typeof h.strong != "boolean" && errors.push(tr6(lang, "hook.strong \u5FC5\u987B\u662F true \u6216 false", "hook.strong must be true or false"));
  let rawIssues = Array.isArray(b.issues) ? b.issues : [];
  Array.isArray(b.issues) || errors.push(tr6(lang, "issues \u5FC5\u987B\u662F\u6570\u7EC4\uFF08\u6CA1\u6709\u95EE\u9898\u4F20\u7A7A\u6570\u7EC4\uFF09", "issues must be an array (empty when there is no problem)")), rawIssues.length > MAX_REVIEW_ISSUES && errors.push(tr6(lang, `issues \u6700\u591A ${MAX_REVIEW_ISSUES} \u6761\uFF0C\u8BF7\u5408\u5E76\u540C\u7C7B\u95EE\u9898\u3001\u53EA\u4FDD\u7559\u6700\u91CD\u8981\u7684`, `issues allows at most ${MAX_REVIEW_ISSUES} items; merge similar problems and keep the most important ones`));
  let issues = [];
  rawIssues.slice(0, MAX_REVIEW_ISSUES).forEach((it, i) => {
    let n = i + 1, o = it && typeof it == "object" ? it : {}, scene = normalizeSceneLabel(str3(o.scene)), problem = str3(o.problem), suggestion = str3(o.suggestion), bad3 = (zh2, en) => errors.push(tr6(lang, `\u7B2C ${n} \u6761\u95EE\u9898\uFF1A${zh2}`, `issue ${n}: ${en}`));
    scene ? scene.length > MAX_SCENE && bad3("scene \u53EA\u5199\u573A\u6B21\u7F16\u53F7", "scene must be just the scene number") : bad3("scene\uFF08\u573A\u6B21\u7F16\u53F7\uFF0C\u5982 S03\uFF1B\u6574\u96C6\u5199\u300C\u5168\u96C6\u300D\uFF09\u4E0D\u80FD\u4E3A\u7A7A", 'scene is required (e.g. S03; "ALL" for the whole episode)'), REVIEW_KINDS.includes(o.kind) || bad3(`kind \u53EA\u80FD\u662F ${REVIEW_KINDS.join(" / ")}`, `kind must be one of ${REVIEW_KINDS.join(" / ")}`), REVIEW_SEVERITIES.includes(o.severity) || bad3("severity \u53EA\u80FD\u662F major \u6216 minor", "severity must be major or minor"), typeof o.certain != "boolean" && bad3("certain \u5FC5\u987B\u662F true \u6216 false", "certain must be true or false"), problem || bad3("problem \u4E0D\u80FD\u4E3A\u7A7A", "problem is required"), suggestion || bad3("suggestion\uFF08\u6539\u6CD5\uFF09\u4E0D\u80FD\u4E3A\u7A7A", "suggestion is required"), (problem.length > MAX_TEXT || suggestion.length > MAX_TEXT) && bad3(`problem / suggestion \u5404\u4E0D\u8D85\u8FC7 ${MAX_TEXT} \u5B57`, `problem / suggestion must each stay under ${MAX_TEXT} characters`), issues.push({ scene, kind: o.kind, severity: o.severity, certain: o.certain === !0, problem, suggestion });
  });
  let verdict = b.verdict;
  return REVIEW_VERDICTS.includes(verdict) ? verdict === "pass" && issues.some((i) => i.severity === "major" && i.certain) ? errors.push(tr6(lang, "\u6709\u786E\u5B9A\u7684\u786C\u4F24\uFF08severity=major \u4E14 certain=true\uFF09\u65F6 verdict \u5FC5\u987B\u662F revise", "verdict must be revise when there is a certain major issue (severity=major and certain=true)")) : verdict === "revise" && !issues.length && errors.push(tr6(lang, "verdict \u4E3A revise \u65F6 issues \u81F3\u5C11\u8981\u6709\u4E00\u6761", "verdict revise needs at least one issue")) : errors.push(tr6(lang, "verdict \u53EA\u80FD\u662F pass \u6216 revise", "verdict must be pass or revise")), errors.length ? { ok: !1, review: null, errors } : {
    ok: !0,
    errors: [],
    review: { one_line: oneLine2, hook: { opening, strong: h.strong === !0, note: str3(h.note) }, issues, verdict }
  };
}
function parseResult(raw2) {
  try {
    let v10 = JSON.parse(raw2 || "null");
    return v10 && typeof v10 == "object" ? v10 : null;
  } catch {
    return null;
  }
}
function saveStoryReview(args) {
  let ts2 = now();
  return db.transaction((tx) => {
    tx.delete(schema_exports.episodeReviews).where(eq(schema_exports.episodeReviews.episodeId, args.episodeId)).run();
    let res = tx.insert(schema_exports.episodeReviews).values({
      episodeId: args.episodeId,
      dramaId: args.dramaId,
      scriptHash: args.scriptHash,
      result: JSON.stringify(args.review),
      modelLabel: args.modelLabel,
      createdAt: ts2
    }).run();
    return tx.select().from(schema_exports.episodeReviews).where(eq(schema_exports.episodeReviews.id, getInsertId(res))).get();
  });
}
function latestReviewRow(episodeId) {
  return db.select().from(schema_exports.episodeReviews).where(eq(schema_exports.episodeReviews.episodeId, episodeId)).orderBy(desc(schema_exports.episodeReviews.id)).limit(1).get();
}
function issueCounts(result2) {
  let issues = result2?.issues || [];
  return {
    total: issues.length,
    major: issues.filter((i) => i.severity === "major").length,
    minor: issues.filter((i) => i.severity === "minor").length,
    uncertain: issues.filter((i) => !i.certain).length
  };
}
function reviewView(row, ep2) {
  let result2 = parseResult(row.result);
  return {
    id: row.id,
    episode_id: row.episodeId,
    drama_id: row.dramaId,
    result: result2,
    counts: issueCounts(result2),
    stale: ep2 ? reviewScriptHash(ep2.scriptContent) !== row.scriptHash : !1,
    locked: ep2 ? isEpisodeLocked(ep2) : !1,
    script_hash: row.scriptHash,
    model: row.modelLabel,
    created_at: row.createdAt
  };
}
function loadLiveEpisode(episodeId, lang) {
  let ep2 = db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)).get();
  if (!ep2 || ep2.deletedAt) throw new TextPipelineError(tr6(lang, "\u5267\u96C6\u4E0D\u5B58\u5728", "Episode not found"), 404);
  return ep2;
}
function getEpisodeReview(episodeId, lang = "zh") {
  let ep2 = loadLiveEpisode(episodeId, lang), row = latestReviewRow(episodeId);
  return row ? reviewView(row, ep2) : null;
}
function dramaReviewSummary(dramaId, lang = "zh") {
  let drama = db.select({ id: schema_exports.dramas.id, deletedAt: schema_exports.dramas.deletedAt }).from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get();
  if (!drama || drama.deletedAt) throw new TextPipelineError(tr6(lang, "\u9879\u76EE\u4E0D\u5B58\u5728", "Drama not found"), 404);
  let episodes2 = db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).all(), byId = new Map(episodes2.map((ep2) => [ep2.id, ep2])), rows = episodes2.length ? db.select().from(schema_exports.episodeReviews).where(inArray(schema_exports.episodeReviews.episodeId, episodes2.map((e10) => e10.id))).orderBy(desc(schema_exports.episodeReviews.id)).all() : [], seen = /* @__PURE__ */ new Set(), reviews = [];
  for (let row of rows) {
    if (seen.has(row.episodeId)) continue;
    seen.add(row.episodeId);
    let ep2 = byId.get(row.episodeId), view = reviewView(row, ep2);
    reviews.push({
      episode_id: row.episodeId,
      episode_number: ep2.episodeNumber,
      verdict: view.result?.verdict ?? null,
      issue_count: view.counts.total,
      major_count: view.counts.major,
      stale: view.stale,
      created_at: row.createdAt
    });
  }
  return reviews.sort((a, b) => a.episode_number - b.episode_number), { drama_id: dramaId, reviews };
}
function hasFreshReview(ep2) {
  let row = latestReviewRow(ep2.id);
  return !!row && row.scriptHash === reviewScriptHash(ep2.scriptContent);
}
function sceneHeadings(script) {
  let out2 = /* @__PURE__ */ new Map();
  for (let line of String(script || "").split(/\r?\n/)) {
    let m = /^#{1,4}\s*(S\s*\d{1,3})\s*[|｜]\s*(.+)$/i.exec(line.trim());
    if (m) {
      let key = normalizeSceneLabel(m[1].replace(/\s+/g, ""));
      out2.has(key) || out2.set(key, m[2].trim());
    }
  }
  return out2;
}
var clip = (s, n = INSTRUCTION_ITEM_CHARS) => s.length > n ? `${s.slice(0, n)}\u2026` : s, KIND_LABELS = {
  zh: { logic: "\u903B\u8F91", reaction: "\u53CD\u5E94", hook: "\u5F00\u5934", clarity: "\u6E05\u6670", hard_to_shoot: "\u96BE\u62CD" },
  en: { logic: "logic", reaction: "reactions", hook: "opening", clarity: "clarity", hard_to_shoot: "hard to shoot" }
};
function buildReviewInstruction(result2, indexes, script, lang) {
  let headings = sceneHeadings(script), lines = indexes.map((idx, i) => {
    let it = result2.issues[idx], where2 = headings.has(it.scene) ? tr6(lang, `${it.scene}\uFF08${headings.get(it.scene)}\uFF09`, `${it.scene} (${headings.get(it.scene)})`) : it.scene, severity = it.severity === "major" ? tr6(lang, "\u786C\u4F24", "major") : tr6(lang, "\u5C0F\u95EE\u9898", "minor");
    return tr6(
      lang,
      `${i + 1}. ${where2}\uFF5C${KIND_LABELS.zh[it.kind]}\uFF5C${severity}\uFF1A${clip(it.problem)} \u6539\u6CD5\uFF1A${clip(it.suggestion)}`,
      `${i + 1}. ${where2} | ${KIND_LABELS.en[it.kind]} | ${severity}: ${clip(it.problem)} Fix: ${clip(it.suggestion)}`
    );
  });
  return [tr6(
    lang,
    "\u91CD\u5199\u65F6\u4E00\u5E76\u89E3\u51B3\u5267\u672C\u4F53\u68C0\u53D1\u73B0\u7684\u4E0B\u5217\u95EE\u9898\uFF08\u573A\u6B21\u7F16\u53F7\u4E0E\u573A\u666F\u5934\u6765\u81EA\u4E0A\u4E00\u7248\u5267\u672C\uFF0C\u53EA\u7528\u4E8E\u5B9A\u4F4D\uFF09\u3002\u96BE\u62CD\u7C7B\u95EE\u9898\u53EA\u6539\u5448\u73B0\u65B9\u5F0F\uFF0C\u4E0D\u6539\u60C5\u8282\uFF1B\u6CA1\u6709\u5217\u51FA\u7684\u60C5\u8282\u3001\u4EBA\u7269\u4E0E\u53F0\u8BCD\u6309\u539F\u6587\u6B63\u5E38\u6539\u5199\uFF0C\u4E0D\u8981\u53E6\u52A0\u65B0\u60C5\u8282\uFF1A",
    "While rewriting, also fix the problems below found by the script review (scene numbers and headings refer to the previous version of the script and are only for locating them). For hard-to-shoot problems change only how it is presented, not the plot; rewrite everything not listed normally from the source and do not add new plot:"
  ), ...lines].join(`
`);
}
function reviewRewriteInstruction(episodeId, body6, lang = "zh") {
  let ep2 = loadLiveEpisode(episodeId, lang);
  if (isEpisodeLocked(ep2))
    throw new TextPipelineError(
      tr6(lang, `\u7B2C ${ep2.episodeNumber} \u96C6\u5DF2\u9501\u5B9A\uFF0C\u4E0D\u80FD\u6309\u5EFA\u8BAE\u91CD\u5199\uFF08\u4F53\u68C0\u7ED3\u679C\u4ECD\u53EF\u67E5\u770B\uFF09`, `Episode ${ep2.episodeNumber} is locked; it cannot be rewritten from the review (the review stays readable)`),
      409,
      "episode_locked",
      [],
      { episode_id: ep2.id }
    );
  let row = latestReviewRow(episodeId), result2 = row ? parseResult(row.result) : null;
  if (!row || !result2) throw new TextPipelineError(tr6(lang, "\u8FD9\u4E00\u96C6\u8FD8\u6CA1\u6709\u4F53\u68C0\u7ED3\u679C", "This episode has not been reviewed yet"), 409, "no_review");
  if (reviewScriptHash(ep2.scriptContent) !== row.scriptHash)
    throw new TextPipelineError(tr6(lang, "\u5267\u672C\u5728\u4F53\u68C0\u540E\u6539\u52A8\u8FC7\uFF0C\u8BF7\u91CD\u65B0\u4F53\u68C0\u518D\u6309\u5EFA\u8BAE\u91CD\u5199", "The script changed after the review; review it again before rewriting from it"), 409, "review_stale");
  let raw2 = (body6 && typeof body6 == "object" ? body6 : {}).issues;
  if (!Array.isArray(raw2) || !raw2.length || !raw2.every((v10) => Number.isInteger(v10) && v10 >= 0 && v10 < result2.issues.length))
    throw new TextPipelineError(tr6(lang, "\u8BF7\u52FE\u9009\u81F3\u5C11\u4E00\u6761\u95EE\u9898", "Select at least one issue"), 400, "invalid_issues");
  let indexes = [...new Set(raw2)].sort((x2, y2) => x2 - y2);
  return {
    episode_id: ep2.id,
    review_id: row.id,
    issues: indexes,
    instruction: buildReviewInstruction(result2, indexes, ep2.scriptContent, lang)
  };
}

export { INSTRUCTION_ITEM_CHARS, KIND_LABELS, MAX_REVIEW_ISSUES, MAX_SCENE, MAX_TEXT, REVIEW_KINDS, REVIEW_SEVERITIES, REVIEW_VERDICTS, buildReviewInstruction, clip, dramaReviewSummary, getEpisodeReview, hasFreshReview, issueCounts, latestReviewRow, loadLiveEpisode, normalizeSceneLabel, parseResult, reviewRewriteInstruction, reviewScriptHash, reviewView, saveStoryReview, sceneHeadings, str3, tr6, validateStoryReview };
