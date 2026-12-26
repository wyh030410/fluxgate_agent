// Lines of an edit card: line numbers from the engine's patch, colours of the language and marks on changed words.
import { highlightHunk, languageOfFile } from "./highlight.js";

/** Hunks of a tool result ({ oldStart, newStart, lines: ["-a", "+b", " c"] }) as lines with their numbers. */
export function numberedHunks(diff) {
  return (diff ?? []).map((hunk) => {
    let oldLine = hunk.oldStart, newLine = hunk.newStart;
    const lines = [];
    for (const line of hunk.lines) {
      const text = line.slice(1);
      if (line[0] === "+") lines.push({ type: "add", text, newLine: newLine++ });
      else if (line[0] === "-") lines.push({ type: "remove", text, oldLine: oldLine++ });
      else if (line[0] !== "\\") lines.push({ type: "same", text, oldLine: oldLine++, newLine: newLine++ });
    }
    return { lines, replaceAll: false };
  }).filter((hunk) => hunk.lines.length);
}

const WORDS = /[\p{L}\p{N}_$]+|\s+|[^\p{L}\p{N}_$\s]/gu, MAX_CELLS = 40_000;
/** The parts of two versions of a line that differ, as [start, end] pairs, or null when they have little in common. */
export function changedParts(before, after) {
  const a = before.match(WORDS) ?? [], b = after.match(WORDS) ?? [];
  let start = 0, endA = a.length, endB = b.length;
  while (start < endA && start < endB && a[start] === b[start]) start++;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) endA--, endB--;
  const n = endA - start, m = endB - start, keepA = new Set(), keepB = new Set();
  if (n * m > MAX_CELLS) return null;
  if (n && m) {
    const width = m + 1, table = new Uint16Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) table[i * width + j] = a[start + i] === b[start + j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    for (let i = 0, j = 0; i < n && j < m;) {
      if (a[start + i] === b[start + j]) { keepA.add(start + i++); keepB.add(start + j++); }
      else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i++;
      else j++;
    }
  }
  const parts = (words, end, keep) => {
    const out = [];
    let at = 0, changed = 0;
    words.forEach((word, i) => {
      if (i >= start && i < end && !(keep.has(i) && word.trim())) {
        const last = out.at(-1);
        if (last && last[1] === at) last[1] += word.length; else out.push([at, at + word.length]);
        changed += word.trim().length;
      }
      at += word.length;
    });
    return { out: out.filter(([from, to]) => words.join("").slice(from, to).trim()), changed };
  };
  const left = parts(a, endA, keepA), right = parts(b, endB, keepB);
  const size = before.trim().length + after.trim().length;
  // Two lines with hardly a word in common are a replacement: marking all of it says nothing.
  return size && (left.changed + right.changed) / size < 0.7 ? [left.out, right.out] : null;
}

/** Each removed line next to the added line that replaced it: line -> changed parts. */
export function changedWords(lines) {
  const marks = new Map();
  for (let i = 0; i < lines.length;) {
    if (lines[i].type !== "remove") { i++; continue; }
    let added = i;
    while (lines[added]?.type === "remove") added++;
    let end = added;
    while (lines[end]?.type === "add") end++;
    for (let k = 0; k < Math.min(added - i, end - added); k++) {
      const parts = changedParts(lines[i + k].text, lines[added + k].text);
      if (parts) { marks.set(lines[i + k], parts[0]); marks.set(lines[added + k], parts[1]); }
    }
    i = end;
  }
  return marks;
}

/** Puts <span class="is-changed"> around the parts (counted in characters of the text) of escaped, flat HTML. */
export function markParts(html, parts) {
  if (!parts?.length) return html;
  let out = "", at = 0, part = 0, open = false;
  for (const piece of html.match(/<[^>]*>|&[#\w]+;|[\s\S]/g) ?? []) {
    if (piece.length > 1 && piece[0] === "<") { out += open ? `</span>${piece}` : piece; open = false; continue; }
    while (parts[part] && at >= parts[part][1]) part++;
    const inside = !!parts[part] && at >= parts[part][0];
    if (inside !== open) { out += inside ? '<span class="is-changed">' : "</span>"; open = inside; }
    out += piece;
    at++;
  }
  return open ? `${out}</span>` : out;
}

const escape = (text) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** The lines of a hunk with `html`: always escaped, coloured when the language is known. */
export function decorateHunk(lines, path, highlight) {
  const coloured = highlightHunk(lines, { text: (line) => line.text, kind: (line) => line.type, language: languageOfFile(path), highlight });
  const marks = changedWords(lines);
  return lines.map((line, i) => ({ ...line, html: markParts(coloured?.[i] ?? escape(line.text), marks.get(line)) }));
}
