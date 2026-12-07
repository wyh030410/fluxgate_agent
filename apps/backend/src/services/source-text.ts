// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function splitSourceParagraphs(text9) {
  return text9 ? text9.replace(/\r\n?/g, `
`).split(`
`).map((p) => p.trim()).filter((p) => p.length > 0) : [];
}
function joinParagraphRange(paragraphs, from, to2) {
  if (!paragraphs.length || to2 < from) return "";
  let start = Math.max(0, from), end = Math.min(paragraphs.length - 1, to2);
  return paragraphs.slice(start, end + 1).join(`
`);
}
function countEffectiveChars(text9) {
  return text9 ? text9.replace(/\s/g, "").length : 0;
}
function renderNumberedParagraphs(paragraphs, from = 0, to2 = paragraphs.length - 1) {
  let lines = [];
  for (let i = Math.max(0, from); i <= Math.min(paragraphs.length - 1, to2); i++)
    lines.push(`[${i}] ${paragraphs[i]}`);
  return lines.join(`
`);
}

export { countEffectiveChars, joinParagraphRange, renderNumberedParagraphs, splitSourceParagraphs };
