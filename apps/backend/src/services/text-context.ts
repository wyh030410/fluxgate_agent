// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { getContentLanguage } from "./app-settings";
import { buildExclusionNote, getExclusionList } from "./asset-trash";
import { buildContinuityContext } from "./continuity";
import { isEpisodeLocked } from "./episode-lock";
import { PHASE_LABELS, PlanningError, isPhaseKey } from "./episode-plan";
import { countEffectiveChars, renderNumberedParagraphs, splitSourceParagraphs } from "./source-text";

import { createHash as createHash7 } from "node:crypto";
import { and, asc, eq, isNull } from "drizzle-orm";

/* ---- */
var TextPipelineError = class extends PlanningError {
  constructor(message, status2 = 400, reason, details = [], extra = {}) {
    super(message, status2, reason, details);
    this.extra = extra;
  }
  extra;
}, FULL_SOURCE_MAX_CHARS = 4e4, NEIGHBOR_EXCERPT_CHARS = 600, EPISODE_BLOCK_HEADING = { zh: "# \u672C\u96C6\u5757", en: "# This episode" }, tr3 = (lang, zh2, en) => lang === "en" ? en : zh2;
function resolveLang(lang) {
  if (lang) return lang;
  try {
    return getContentLanguage() === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}
function episodeContentHash(content) {
  return createHash7("sha256").update(content || "", "utf8").digest("hex");
}
function isScriptStale(ep2) {
  return !ep2.scriptContent?.trim() || !ep2.scriptBasisHash ? !1 : episodeContentHash(ep2.content) !== ep2.scriptBasisHash;
}
function liveEpisodes2(dramaId) {
  return db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber), asc(schema_exports.episodes.id)).all();
}
function loadDrama(dramaId) {
  let drama = db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get();
  if (!drama || drama.deletedAt) throw new Error(`Drama not found (id=${dramaId})`);
  return drama;
}
function phaseLabel(key, lang) {
  return key && isPhaseKey(key) ? PHASE_LABELS[lang][key] : "";
}
var USAGE = {
  script_rewriter: {
    zh: "\u7528\u9014\uFF1A\u672C\u6B21\u53EA\u6539\u5199\u300C\u672C\u96C6\u5757\u300D\u91CC\u7684\u8FD9\u4E00\u96C6\u3002\u4EE5\u4E0B\u8D44\u6599\u7528\u4E8E\u4FDD\u6301\u4EBA\u7269\u3001\u8BBE\u5B9A\u3001\u4F0F\u7B14\u4E0E\u524D\u540E\u96C6\u4E00\u81F4\uFF1B\u4E0D\u8981\u628A\u5176\u4ED6\u96C6\u7684\u60C5\u8282\u5199\u8FDB\u672C\u96C6\u3002",
    en: `Purpose: rewrite only the episode in "This episode" below. These materials keep characters, setting, foreshadowing and neighbouring episodes consistent; do not write other episodes' plot into this one.`
  },
  extractor: {
    zh: "\u7528\u9014\uFF1A\u672C\u6B21\u53EA\u63D0\u53D6\u300C\u672C\u96C6\u5757\u300D\u91CC\u8FD9\u4E00\u96C6\u5B9E\u9645\u51FA\u73B0\u7684\u89D2\u8272\u3001\u573A\u666F\u548C\u9053\u5177\u3002\u4EE5\u4E0B\u8D44\u6599\u7528\u4E8E\u7EDF\u4E00\u540D\u5B57\u3001\u8EAB\u4EFD\u4E0E\u4EBA\u7269\u5173\u7CFB\u3002",
    en: 'Purpose: extract only the characters, scenes and props that actually appear in the episode under "This episode". These materials keep names, identities and relationships consistent.'
  },
  storyboard_breaker: {
    zh: "\u7528\u9014\uFF1A\u672C\u6B21\u53EA\u4E3A\u300C\u672C\u96C6\u5757\u300D\u91CC\u7684\u8FD9\u4E00\u96C6\u62C6\u5206\u5206\u955C\u3002\u4EE5\u4E0B\u8D44\u6599\u7528\u4E8E\u7406\u89E3\u4EBA\u7269\u5173\u7CFB\u4E0E\u524D\u540E\u5267\u60C5\u3002",
    en: 'Purpose: break down only the episode under "This episode" into storyboards. These materials explain the characters and the surrounding plot.'
  },
  storyboard_advisor: {
    zh: "\u7528\u9014\uFF1A\u672C\u6B21\u53EA\u4E3A\u300C\u672C\u96C6\u5757\u300D\u91CC\u7684\u8FD9\u4E00\u96C6\u7ED9\u51FA\u5206\u955C\u5EFA\u8BAE\u65B9\u6848\u3002\u4EE5\u4E0B\u8D44\u6599\u7528\u4E8E\u7406\u89E3\u5267\u60C5\u8D70\u5411\u4E0E\u60C5\u7EEA\u8282\u594F\u3002",
    en: 'Purpose: propose the storyboard plan only for the episode under "This episode". These materials explain where the story is going and its emotional rhythm.'
  },
  global_reviser: {
    zh: "\u7528\u9014\uFF1A\u8BC4\u4F30\u7528\u6237\u5BF9\u5168\u5267\u7684\u4FEE\u6539\u8981\u6C42\u4F1A\u5F71\u54CD\u54EA\u4E9B\u96C6\u3002\u5DF2\u9501\u5B9A\u7684\u96C6\u53EA\u4F5C\u8854\u63A5\u53C2\u7167\uFF0C\u4E0D\u80FD\u5217\u5165\u4FEE\u6539\u3002",
    en: "Purpose: assess which episodes a whole-drama change request affects. Locked episodes are reference only and must never be listed for changes."
  }
};
function storyBibleJson(raw2) {
  if (!raw2) return null;
  try {
    let parsed = JSON.parse(raw2);
    return parsed && typeof parsed == "object" ? JSON.stringify(parsed) : null;
  } catch {
    return null;
  }
}
function outlineLine(ep2, lang) {
  let phase = phaseLabel(ep2.phaseKey, lang), summary = (ep2.summary || ep2.description || "").trim() || tr3(lang, "\uFF08\u65E0\u6897\u6982\uFF09", "(no summary)");
  if (lang === "en") {
    let meta4 = [phase, isEpisodeLocked(ep2) ? "locked" : ""].filter(Boolean).join(" | ");
    return `- Episode ${ep2.episodeNumber} "${ep2.title}"${meta4 ? ` | ${meta4}` : ""}: ${summary}`;
  }
  let meta3 = [phase, isEpisodeLocked(ep2) ? "\u5DF2\u9501\u5B9A" : ""].filter(Boolean).join("\uFF5C");
  return `- \u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B${meta3 ? `\uFF5C${meta3}` : ""}\uFF1A${summary}`;
}
function renderSharedContext(dramaId, agentType, lang) {
  let drama = loadDrama(dramaId), episodes2 = liveEpisodes2(dramaId), paragraphs = splitSourceParagraphs(drama.sourceText), effectiveChars = countEffectiveChars(drama.sourceText), fullSource = paragraphs.length > 0 && effectiveChars <= FULL_SOURCE_MAX_CHARS, project2 = [
    tr3(lang, `\u5267\u540D\uFF1A\u300A${drama.title}\u300B`, `Title: "${drama.title}"`),
    drama.genre?.trim() ? tr3(lang, `\u7C7B\u578B\uFF1A${drama.genre.trim()}`, `Genre: ${drama.genre.trim()}`) : "",
    drama.description?.trim() ? tr3(lang, `\u7B80\u4ECB\uFF1A${drama.description.trim()}`, `Synopsis: ${drama.description.trim()}`) : ""
  ].filter(Boolean), bible = storyBibleJson(drama.storyBible), sections = [
    tr3(lang, "# \u5168\u5267\u8D44\u6599\uFF08\u5404\u96C6\u5171\u7528\uFF09", "# Whole-drama materials (shared by every episode)"),
    USAGE[agentType][lang],
    tr3(lang, "## \u9879\u76EE", "## Project"),
    project2.join(`
`),
    tr3(lang, "## \u5168\u5267\u8BBE\u5B9A\uFF08story bible\uFF0CJSON\uFF09", "## Story bible (JSON)"),
    bible || tr3(lang, "\uFF08\u5C1A\u672A\u751F\u6210\u5168\u5267\u8BBE\u5B9A\uFF0C\u4EE5\u5206\u96C6\u5927\u7EB2\u4E0E\u539F\u6587\u4E3A\u51C6\uFF09", "(No story bible yet; rely on the outline and the source text)"),
    tr3(lang, `## \u5206\u96C6\u5927\u7EB2\uFF08\u5171 ${episodes2.length} \u96C6\uFF0C\u4EE5\u6B64\u4E3A\u51C6\uFF09`, `## Episode outline (${episodes2.length} episodes; authoritative)`),
    episodes2.length ? episodes2.map((ep2) => outlineLine(ep2, lang)).join(`
`) : tr3(lang, "\uFF08\u5C1A\u672A\u5206\u96C6\uFF09", "(Not split into episodes yet)")
  ], continuity = buildContinuityContext(dramaId, null, lang);
  return continuity && sections.push(continuity), fullSource ? sections.push(
    tr3(
      lang,
      `## \u5B8C\u6574\u539F\u6587\uFF08\u6709\u6548\u5B57\u6570 ${effectiveChars}\uFF0C\u5171 ${paragraphs.length} \u6BB5\uFF0C\u6BCF\u884C\u300C[\u5E8F\u53F7] \u5185\u5BB9\u300D\uFF0C\u5E8F\u53F7\u4ECE 0 \u5F00\u59CB\uFF09`,
      `## Full source text (${effectiveChars} effective characters, ${paragraphs.length} paragraphs, one per line as "[index] text", 0-based)`
    ),
    renderNumberedParagraphs(paragraphs)
  ) : paragraphs.length && sections.push(
    tr3(lang, "## \u539F\u6587", "## Source text"),
    tr3(
      lang,
      `\u539F\u6587\u6709\u6548\u5B57\u6570 ${effectiveChars}\uFF0C\u8D85\u8FC7 ${FULL_SOURCE_MAX_CHARS}\uFF0C\u8FD9\u91CC\u4E0D\u9644\u5168\u6587\uFF1B\u4EE5\u5168\u5267\u8BBE\u5B9A\u3001\u5206\u96C6\u5927\u7EB2\u4E0E\u672C\u96C6\u5185\u5BB9\u4E3A\u51C6\u3002`,
      `The source has ${effectiveChars} effective characters (over ${FULL_SOURCE_MAX_CHARS}), so it is not included here; rely on the story bible, the outline and this episode's text.`
    )
  ), { text: sections.join(`

`), fullSource, effectiveChars };
}
var sharedCache = /* @__PURE__ */ new Map(), SHARED_CACHE_LIMIT = 64;
function dataStamp(dramaId) {
  let drama = db.select({ updatedAt: schema_exports.dramas.updatedAt, bibleAt: schema_exports.dramas.storyBibleUpdatedAt }).from(schema_exports.dramas).where(eq(schema_exports.dramas.id, dramaId)).get(), eps = db.select({ id: schema_exports.episodes.id, updatedAt: schema_exports.episodes.updatedAt, completedAt: schema_exports.episodes.completedAt }).from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.id)).all();
  return [drama?.updatedAt ?? "", drama?.bibleAt ?? "", ...eps.map((e10) => `${e10.id}:${e10.updatedAt}:${e10.completedAt ?? ""}`)].join("|");
}
function invalidateTextContext(dramaId) {
  if (dramaId === void 0) {
    sharedCache.clear();
    return;
  }
  for (let key of [...sharedCache.keys()]) key.startsWith(`${dramaId}|`) && sharedCache.delete(key);
}
function sharedEntry(dramaId, agentType, lang) {
  let key = `${dramaId}|${agentType}|${lang}`, stamp = dataStamp(dramaId), hit = sharedCache.get(key);
  if (hit && hit.stamp === stamp) return hit;
  let entry2 = { stamp, ...renderSharedContext(dramaId, agentType, lang) };
  for (sharedCache.delete(key), sharedCache.set(key, entry2); sharedCache.size > SHARED_CACHE_LIMIT; ) sharedCache.delete(sharedCache.keys().next().value);
  return entry2;
}
function buildSharedContext(dramaId, agentType, lang) {
  return sharedEntry(dramaId, agentType, resolveLang(lang)).text;
}
function describeSharedContext(dramaId, agentType, lang) {
  let entry2 = sharedEntry(dramaId, agentType, resolveLang(lang));
  return { chars: entry2.text.length, full_source_included: entry2.fullSource, effective_chars: entry2.effectiveChars };
}
var DEFAULT_TASKS = {
  script_rewriter: {
    zh: "\u8BF7\u628A\u672C\u96C6\u539F\u6587\u6539\u5199\u4E3A\u683C\u5F0F\u5316\u5267\u672C\uFF0C\u5E76\u8C03\u7528 save_script \u4FDD\u5B58\u5B8C\u6574\u5267\u672C\u3002\u672C\u96C6\u539F\u6587\u5DF2\u5728\u4E0B\u65B9\u7ED9\u51FA\uFF08read_episode_script \u8FD4\u56DE\u76F8\u540C\u5185\u5BB9\uFF09\u3002",
    en: "Rewrite this episode's source text into a formatted screenplay and call save_script with the complete script. The source text is included below (read_episode_script returns the same content)."
  },
  extractor: {
    zh: "\u8BF7\u63D0\u53D6\u672C\u96C6\u5267\u672C\u4E2D\u7684\u89D2\u8272\u3001\u573A\u666F\u548C\u9053\u5177\uFF0C\u5148\u8BFB\u53D6\u9879\u76EE\u5DF2\u6709\u6570\u636E\u53BB\u91CD\uFF0C\u518D\u5206\u522B\u8C03\u7528 save_dedup_characters\u3001save_dedup_scenes\u3001save_dedup_props \u4FDD\u5B58\u3002\u672C\u96C6\u5267\u672C\u5DF2\u5728\u4E0B\u65B9\u7ED9\u51FA\uFF08read_script_for_extraction \u8FD4\u56DE\u76F8\u540C\u5185\u5BB9\uFF09\u3002",
    en: "Extract the characters, scenes and props of this episode: read the existing project data for de-duplication first, then save with save_dedup_characters, save_dedup_scenes and save_dedup_props. The script is included below (read_script_for_extraction returns the same content)."
  },
  storyboard_breaker: {
    zh: "\u8BF7\u57FA\u4E8E\u672C\u96C6\u5267\u672C\u62C6\u5206\u5206\u955C\uFF0C\u5E76\u4E3A\u6BCF\u4E2A\u5206\u955C\u6BB5\u843D\u540C\u65F6\u751F\u6210 video_prompt\u3002\u5148\u8C03\u7528 read_storyboard_context \u83B7\u53D6\u89D2\u8272\u3001\u573A\u666F\u3001\u9053\u5177\u7684 ID\u3002",
    en: "Break this episode's script into storyboards and write the video_prompt of every segment at the same time. Call read_storyboard_context first to get the character, scene and prop IDs."
  },
  "storyboard_breaker:ai_plan": {
    zh: "\u8BF7\u6309\u91C7\u7528\u7684 AI \u5EFA\u8BAE\u65B9\u6848\u62C6\u5206\u672C\u96C6\u5206\u955C\uFF0C\u5E76\u4E3A\u6BCF\u4E2A\u5206\u955C\u6BB5\u843D\u540C\u65F6\u751F\u6210 video_prompt\u3002",
    en: "Break this episode into storyboards following the adopted AI plan, and write the video_prompt for every segment."
  },
  "storyboard_breaker:import": {
    zh: "\u8BF7\u628A\u4E0B\u65B9\u300C\u7528\u6237\u63D0\u4F9B\u7684\u5206\u955C\u811A\u672C\u300D\u5FE0\u5B9E\u6574\u7406\u4E3A\u7ED3\u6784\u5316\u5206\u955C\u6BB5\u843D\u5E76\u4FDD\u5B58\uFF1A\u4E0D\u6539\u5199\u5185\u5BB9\uFF0C\u53EA\u62C6\u5206\u4E0E\u8865\u9F50\u5B57\u6BB5\u3002\u5148\u8C03\u7528 read_storyboard_context \u83B7\u53D6\u89D2\u8272\u3001\u573A\u666F\u3001\u9053\u5177\u7684 ID\u3002",
    en: "Faithfully structure the user's storyboard script below into storyboard segments and save them: do not rewrite the content, only split it and fill in the fields. Call read_storyboard_context first to get the character, scene and prop IDs."
  },
  storyboard_advisor: {
    zh: "\u8BF7\u4E3A\u672C\u96C6\u7ED9\u51FA AI \u5EFA\u8BAE\u5206\u955C\u65B9\u6848\uFF1A\u5148\u8C03\u7528 read_storyboard_context\uFF0C\u518D\u8C03\u7528 save_storyboard_plan \u4FDD\u5B58\u3002",
    en: "Propose the AI storyboard plan for this episode: call read_storyboard_context first, then save_storyboard_plan."
  }
};
function defaultEpisodeTask(agentType, mode, lang) {
  let key = agentType === "storyboard_breaker" && mode && mode !== "rule" ? `${agentType}:${mode}` : agentType;
  return (DEFAULT_TASKS[key] || DEFAULT_TASKS[agentType])?.[lang] || "";
}
function bodyOf2(ep2) {
  return (ep2.scriptContent || ep2.content || "").trim();
}
function headExcerpt(text9, n = NEIGHBOR_EXCERPT_CHARS) {
  return text9.length <= n ? text9 : `${text9.slice(0, n)}\u2026`;
}
function tailExcerpt(text9, n = NEIGHBOR_EXCERPT_CHARS) {
  return text9.length <= n ? text9 : `\u2026${text9.slice(text9.length - n)}`;
}
function neighborBlock(ep2, side2, lang) {
  let text9 = bodyOf2(ep2);
  if (!text9) return "";
  let locked = isEpisodeLocked(ep2), heading;
  return side2 === "prev" ? heading = locked ? tr3(lang, `## \u7D27\u90BB\u7684\u4E0A\u4E00\u96C6\uFF08\u7B2C ${ep2.episodeNumber} \u96C6\uFF0C\u5DF2\u9501\u5B9A\uFF09\u7ED3\u5C3E \u2014 \u672C\u96C6\u5FC5\u987B\u4ECE\u8FD9\u91CC\u63A5\u4E0A`, `## Ending of the previous episode (Episode ${ep2.episodeNumber}, locked) \u2014 this episode must pick up from here`) : tr3(lang, `## \u4E0A\u4E00\u96C6\uFF08\u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B\uFF09\u7ED3\u5C3E`, `## Ending of the previous episode (Episode ${ep2.episodeNumber} "${ep2.title}")`) : heading = locked ? tr3(lang, `## \u7D27\u90BB\u7684\u4E0B\u4E00\u96C6\uFF08\u7B2C ${ep2.episodeNumber} \u96C6\uFF0C\u5DF2\u9501\u5B9A\uFF09\u5F00\u5934 \u2014 \u672C\u96C6\u7ED3\u5C3E\u5FC5\u987B\u80FD\u5F15\u51FA\u5B83`, `## Opening of the next episode (Episode ${ep2.episodeNumber}, locked) \u2014 this episode must lead into it`) : tr3(lang, `## \u4E0B\u4E00\u96C6\uFF08\u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B\uFF09\u5F00\u5934`, `## Opening of the next episode (Episode ${ep2.episodeNumber} "${ep2.title}")`), `${heading}
${side2 === "prev" ? tailExcerpt(text9) : headExcerpt(text9)}`;
}
function mainTextBlock(ep2, agentType, opts, lang) {
  if (agentType === "storyboard_breaker" && opts.mode === "import")
    return `${tr3(lang, "## \u7528\u6237\u63D0\u4F9B\u7684\u5206\u955C\u811A\u672C\uFF08\u5FE0\u5B9E\u6574\u7406\uFF0C\u4E0D\u8981\u6539\u5199\u5185\u5BB9\uFF09", "## Storyboard script provided by the user (structure it faithfully; do not rewrite)")}
${(opts.userScript || "").trim()}`;
  if (agentType === "script_rewriter") {
    let source = (ep2.content || "").trim();
    return source ? `${tr3(lang, "## \u672C\u96C6\u539F\u6587", "## Source text of this episode")}
${source}` : `${tr3(lang, "## \u672C\u96C6\u73B0\u6709\u5267\u672C\uFF08\u6CA1\u6709\u539F\u6587\uFF09", "## Current script of this episode (no source text)")}
${(ep2.scriptContent || "").trim()}`;
  }
  let script = (ep2.scriptContent || "").trim();
  return script ? `${tr3(lang, "## \u672C\u96C6\u5267\u672C", "## Script of this episode")}
${script}` : `${tr3(lang, "## \u672C\u96C6\u539F\u6587\uFF08\u5C1A\u65E0\u5267\u672C\uFF09", "## Source text of this episode (no script yet)")}
${(ep2.content || "").trim()}`;
}
function buildEpisodeContext(dramaId, episodeId, agentType, opts = {}) {
  let lang = resolveLang(opts.lang), episodes2 = liveEpisodes2(dramaId), index = episodes2.findIndex((ep3) => ep3.id === episodeId);
  if (index < 0) throw new Error(`Episode ${episodeId} not found in drama ${dramaId}`);
  let ep2 = episodes2[index], prev = index > 0 ? episodes2[index - 1] : null, next = index < episodes2.length - 1 ? episodes2[index + 1] : null, phase = phaseLabel(ep2.phaseKey, lang), heading = lang === "en" ? `${EPISODE_BLOCK_HEADING.en}: Episode ${ep2.episodeNumber} "${ep2.title}"${phase ? ` (phase: ${phase})` : ""}` : `${EPISODE_BLOCK_HEADING.zh}\uFF1A\u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B${phase ? `\uFF08\u5267\u60C5\u9636\u6BB5\uFF1A${phase}\uFF09` : ""}`, task = opts.task?.trim() || defaultEpisodeTask(agentType, opts.mode, lang), exclusionNote = agentType === "extractor" || agentType === "storyboard_breaker" || agentType === "storyboard_advisor" ? buildExclusionNote(getExclusionList(dramaId), lang) : "";
  return [
    task ? `${heading}
${task}` : heading,
    prev ? neighborBlock(prev, "prev", lang) : "",
    mainTextBlock(ep2, agentType, opts, lang),
    next ? neighborBlock(next, "next", lang) : "",
    ...opts.modeInfo || [],
    opts.instruction?.trim() ? `${tr3(lang, "## \u4FEE\u6539\u8981\u6C42\uFF08\u7528\u6237\u672C\u6B21\u7684\u8981\u6C42\uFF0C\u4F18\u5148\u6EE1\u8DB3\uFF09", "## Change request (from the user for this run; give it priority)")}
${opts.instruction.trim()}` : "",
    exclusionNote
  ].filter((p) => p && p.trim()).join(`

`);
}
var REVISION_ENDING_CHARS = 400, SCRIPT_SOURCE_LABELS = {
  zh: { ai: "AI \u751F\u6210", user: "\u7528\u6237\u624B\u6539/\u4E0A\u4F20", none: "\u5C1A\u65E0\u5267\u672C" },
  en: { ai: "AI generated", user: "edited/uploaded by the user", none: "no script yet" }
};
function buildRevisionContext(dramaId, instruction, lang) {
  let L10 = resolveLang(lang), episodes2 = liveEpisodes2(dramaId), unlocked = episodes2.filter((ep2) => !isEpisodeLocked(ep2)), locked = episodes2.filter((ep2) => isEpisodeLocked(ep2)), lines = unlocked.map((ep2) => {
    let body6 = bodyOf2(ep2), source = SCRIPT_SOURCE_LABELS[L10][ep2.scriptContent?.trim() ? ep2.scriptSource === "user" ? "user" : "ai" : "none"], head2 = L10 === "en" ? `- episode_id ${ep2.id} | Episode ${ep2.episodeNumber} "${ep2.title}" | script: ${source}` : `- episode_id ${ep2.id}\uFF5C\u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B\uFF5C\u5267\u672C\uFF1A${source}`;
    return body6 ? `${head2}
  ${tr3(L10, "\u7ED3\u5C3E\uFF1A", "Ending: ")}${tailExcerpt(body6, REVISION_ENDING_CHARS).replace(/\n+/g, " ")}` : head2;
  }), lockedLine = locked.length ? L10 === "en" ? `Episodes ${locked.map((ep2) => ep2.episodeNumber).join(", ")} are locked (finished videos): reference only, never list them in affected_episodes.` : `\u7B2C ${locked.map((ep2) => ep2.episodeNumber).join("\u3001")} \u96C6\u5DF2\u9501\u5B9A\uFF08\u89C6\u9891\u5DF2\u5B8C\u6210\uFF09\uFF1A\u53EA\u4F5C\u8854\u63A5\u53C2\u7167\uFF0C\u4E0D\u80FD\u5217\u5165 affected_episodes\u3002` : tr3(L10, "\u6CA1\u6709\u5DF2\u9501\u5B9A\u7684\u96C6\u3002", "No episode is locked.");
  return [
    tr3(L10, "# \u5168\u5267\u4FEE\u6539", "# Whole-drama revision"),
    tr3(L10, "## \u672A\u9501\u5B9A\u7684\u96C6\uFF08\u53EA\u80FD\u4FEE\u6539\u8FD9\u4E9B\uFF1Baffected_episodes \u7684 episode_id \u53D6\u81EA\u8FD9\u91CC\uFF09", "## Unlocked episodes (only these may change; take affected_episodes[].episode_id from here)"),
    lines.join(`
`) || tr3(L10, "\uFF08\u6CA1\u6709\u672A\u9501\u5B9A\u7684\u96C6\uFF09", "(no unlocked episode)"),
    tr3(L10, "## \u5DF2\u9501\u5B9A\u7684\u96C6", "## Locked episodes"),
    lockedLine,
    tr3(L10, "## \u4FEE\u6539\u8981\u6C42", "## Change request"),
    instruction.trim(),
    tr3(
      L10,
      "\u8BF7\u8C03\u7528 save_global_revision \u4E00\u6B21\u63D0\u4EA4 bible_patch \u4E0E affected_episodes\u3002",
      "Call save_global_revision once with bible_patch and affected_episodes."
    )
  ].join(`

`);
}
function prefixCacheSupport(provider2, baseUrl) {
  let p = provider2.toLowerCase();
  return p === "anthropic" ? { mode: "explicit", benefits: !0 } : p === "gemini" ? { mode: "automatic", benefits: !0 } : p === "openai" ? /api\.openai\.com/.test(baseUrl) ? { mode: "automatic", benefits: !0 } : { mode: "relay", benefits: null } : { mode: "unknown", benefits: null };
}

export { DEFAULT_TASKS, EPISODE_BLOCK_HEADING, FULL_SOURCE_MAX_CHARS, NEIGHBOR_EXCERPT_CHARS, REVISION_ENDING_CHARS, SCRIPT_SOURCE_LABELS, SHARED_CACHE_LIMIT, TextPipelineError, USAGE, bodyOf2, buildEpisodeContext, buildRevisionContext, buildSharedContext, dataStamp, defaultEpisodeTask, describeSharedContext, episodeContentHash, headExcerpt, invalidateTextContext, isScriptStale, liveEpisodes2, loadDrama, mainTextBlock, neighborBlock, outlineLine, phaseLabel, prefixCacheSupport, renderSharedContext, resolveLang, sharedCache, sharedEntry, storyBibleJson, tailExcerpt, tr3 };
