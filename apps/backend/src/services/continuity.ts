// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isEpisodeLocked } from "./episode-lock";
import { and, asc, eq, isNull } from "drizzle-orm";

var CONTINUITY_EXCERPT_CHARS = 300, PHASE_NAMES = {
  zh: { setup: "\u5F00\u7AEF", rising: "\u53D1\u5C55", turn: "\u8F6C\u6298", climax: "\u9AD8\u6F6E", resolution: "\u7ED3\u5C40" },
  en: { setup: "Setup", rising: "Rising action", turn: "Turn", climax: "Climax", resolution: "Resolution" }
};
function bodyOf(ep2) {
  return (ep2.scriptContent || ep2.content || "").trim();
}
function head(text9, n = CONTINUITY_EXCERPT_CHARS) {
  return text9.length <= n ? text9 : `${text9.slice(0, n)}\u2026`;
}
function tail(text9, n = CONTINUITY_EXCERPT_CHARS) {
  return text9.length <= n ? text9 : `\u2026${text9.slice(text9.length - n)}`;
}
function describe3(ep2, lang) {
  let phase = ep2.phaseKey ? PHASE_NAMES[lang][ep2.phaseKey] || ep2.phaseKey : "", range2 = ep2.sourceFrom != null && ep2.sourceTo != null ? `${ep2.sourceFrom}\u2013${ep2.sourceTo}` : "";
  if (lang === "en") {
    let meta4 = [phase && `phase: ${phase}`, range2 && `source paragraphs ${range2}`].filter(Boolean).join("; ");
    return `- Episode ${ep2.episodeNumber} "${ep2.title}"${meta4 ? ` (${meta4})` : ""}: ${ep2.summary || ep2.description || "(no summary)"}`;
  }
  let meta3 = [phase && `\u9636\u6BB5\uFF1A${phase}`, range2 && `\u539F\u6587\u6BB5\u843D ${range2}`].filter(Boolean).join("\uFF1B");
  return `- \u7B2C ${ep2.episodeNumber} \u96C6\u300A${ep2.title}\u300B${meta3 ? `\uFF08${meta3}\uFF09` : ""}\uFF1A${ep2.summary || ep2.description || "\uFF08\u65E0\u6897\u6982\uFF09"}`;
}
function excerptBlock(label, text9) {
  return text9 ? `### ${label}
${text9}` : "";
}
function buildContinuityContext(dramaId, episodeId, lang = "zh") {
  let episodes2 = db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).orderBy(asc(schema_exports.episodes.episodeNumber), asc(schema_exports.episodes.id)).all(), locked = episodes2.filter((ep2) => isEpisodeLocked(ep2));
  if (!locked.length) return "";
  let en = lang === "en", lines = [
    en ? "## Completed (locked) episodes \u2014 continuity requirements" : "## \u5DF2\u5B8C\u6210\uFF08\u9501\u5B9A\uFF09\u7684\u96C6 \u2014 \u8854\u63A5\u8981\u6C42",
    en ? "The videos of the episodes below are finished. They must NOT be changed. Any new content must connect seamlessly with them; do not rewrite or repeat their plot." : "\u4EE5\u4E0B\u5404\u96C6\u89C6\u9891\u5DF2\u5B8C\u6210\uFF0C\u7981\u6B62\u4FEE\u6539\uFF1B\u65B0\u5185\u5BB9\u5FC5\u987B\u4E0E\u5B83\u4EEC\u8854\u63A5\uFF0C\u4E0D\u8981\u6539\u5199\u6216\u91CD\u590D\u5B83\u4EEC\u7684\u60C5\u8282\u3002",
    ...locked.map((ep2) => describe3(ep2, lang))
  ], byNumber = /* @__PURE__ */ new Map();
  for (let ep2 of episodes2) byNumber.has(ep2.episodeNumber) || byNumber.set(ep2.episodeNumber, ep2);
  let blocks = [];
  if (episodeId) {
    let current = episodes2.find((ep2) => ep2.id === episodeId);
    if (current) {
      let prev = byNumber.get(current.episodeNumber - 1), next = byNumber.get(current.episodeNumber + 1);
      prev && isEpisodeLocked(prev) && blocks.push(excerptBlock(
        en ? `Ending of the previous episode (Episode ${prev.episodeNumber}, locked) \u2014 this episode must pick up from here` : `\u7D27\u90BB\u7684\u4E0A\u4E00\u96C6\uFF08\u7B2C ${prev.episodeNumber} \u96C6\uFF0C\u5DF2\u9501\u5B9A\uFF09\u7ED3\u5C3E \u2014 \u672C\u96C6\u5FC5\u987B\u4ECE\u8FD9\u91CC\u63A5\u4E0A`,
        tail(bodyOf(prev))
      )), next && isEpisodeLocked(next) && blocks.push(excerptBlock(
        en ? `Opening of the next episode (Episode ${next.episodeNumber}, locked) \u2014 this episode must lead into it` : `\u7D27\u90BB\u7684\u4E0B\u4E00\u96C6\uFF08\u7B2C ${next.episodeNumber} \u96C6\uFF0C\u5DF2\u9501\u5B9A\uFF09\u5F00\u5934 \u2014 \u672C\u96C6\u7ED3\u5C3E\u5FC5\u987B\u80FD\u5F15\u51FA\u5B83`,
        head(bodyOf(next))
      ));
    }
  } else
    for (let ep2 of locked) {
      let prev = byNumber.get(ep2.episodeNumber - 1), next = byNumber.get(ep2.episodeNumber + 1), body6 = bodyOf(ep2);
      ep2.episodeNumber > 1 && (!prev || !isEpisodeLocked(prev)) && blocks.push(excerptBlock(en ? `Opening of Episode ${ep2.episodeNumber} (locked)` : `\u7B2C ${ep2.episodeNumber} \u96C6\uFF08\u5DF2\u9501\u5B9A\uFF09\u5F00\u5934`, head(body6))), (!next || !isEpisodeLocked(next)) && blocks.push(excerptBlock(en ? `Ending of Episode ${ep2.episodeNumber} (locked)` : `\u7B2C ${ep2.episodeNumber} \u96C6\uFF08\u5DF2\u9501\u5B9A\uFF09\u7ED3\u5C3E`, tail(body6)));
    }
  return [...lines, ...blocks.filter(Boolean)].join(`

`).replace(/\n\n- /g, `
- `);
}

export { CONTINUITY_EXCERPT_CHARS, PHASE_NAMES, bodyOf, buildContinuityContext, describe3, excerptBlock, head, tail };
