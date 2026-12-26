// Changes of a text as small as they can be, so that the cursor and the scroll position stay where they are.

/** { from, to, insert } that turns `old` into `next`; null when they are the same. */
export function minimalChange(old, next) {
  if (old === next) return null;
  const most = Math.min(old.length, next.length);
  let from = 0, end = 0;
  while (from < most && old.charCodeAt(from) === next.charCodeAt(from)) from++;
  while (end < most - from && old.charCodeAt(old.length - 1 - end) === next.charCodeAt(next.length - 1 - end)) end++;
  // Never between the two halves of one character.
  const second = (text, at) => { const code = text.charCodeAt(at); return code >= 0xdc00 && code <= 0xdfff; };
  if (from > 0 && (second(old, from) || second(next, from))) from--;
  if (end > 0 && second(old, old.length - end)) end--;
  return { from, to: old.length - end, insert: next.slice(from, next.length - end) };
}

function changedLines(base, other) {
  const most = Math.min(base.length, other.length);
  let from = 0, end = 0;
  while (from < most && base[from] === other[from]) from++;
  while (end < most - from && base[base.length - 1 - end] === other[other.length - 1 - end]) end++;
  return { from, to: base.length - end, lines: other.slice(from, other.length - end) };
}
/** Both changes in one text when they are in different places; null when they touch. */
export function mergeText(base, mine, theirs) {
  if (mine === theirs || theirs === base) return mine;
  if (mine === base) return theirs;
  const lines = base.split('\n'), a = changedLines(lines, mine.split('\n')), b = changedLines(lines, theirs.split('\n'));
  const [first, second] = a.from < b.from || a.from === b.from && a.to <= b.to ? [a, b] : [b, a];
  if (first.to >= second.from) return null;
  return [...lines.slice(0, first.from), ...first.lines, ...lines.slice(first.to, second.from), ...second.lines, ...lines.slice(second.to)].join('\n');
}
