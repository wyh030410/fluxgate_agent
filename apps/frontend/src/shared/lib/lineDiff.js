import { fn_hv } from "@/shared/lib/crossSession.js";

const CONTEXT = 3;
const lf = text => String(text ?? '').replace(/\r\n/g, '\n');

/** Numbers the lines of a diff and folds long unchanged stretches, like a unified diff. */
export function foldDiff(lines, start = 1) {
  let before = start,
    after = start;
  const numbered = lines.map(line => ({
    ...line,
    before: line.type === 'add' ? null : before++,
    after: line.type === 'remove' ? null : after++
  }));
  const near = new Set();
  numbered.forEach((line, index) => {
    if (line.type !== 'same') for (let i = index - CONTEXT; i <= index + CONTEXT; i++) near.add(i);
  });
  const rows = [];
  for (let i = 0; i < numbered.length;) {
    if (near.has(i)) {
      rows.push(numbered[i++]);
      continue;
    }
    let end = i;
    while (end < numbered.length && !near.has(end)) end++;
    rows.push({ type: 'gap', count: end - i });
    i = end;
  }
  return rows;
}

function counted(rows) {
  return {
    rows,
    added: rows.filter(row => row.type === 'add').length,
    removed: rows.filter(row => row.type === 'remove').length
  };
}

/** A whole-file write. `current` = the file's text now, '' for a new file. */
export function writeDiff(current, next) {
  const before = lf(current),
    after = lf(next);
  if (!before) return counted(after.replace(/\n$/, '').split('\n').map((text, index) => ({ type: 'add', text, before: null, after: index + 1 })));
  return counted(foldDiff(fn_hv(before, after)));
}

/**
 * One hunk per edit with the lines around it. `current` null (the file cannot be read) or text that is not
 * found leaves the hunk without line numbers: the two strings are compared as they are.
 */
export function editDiffs(current, edits) {
  let text = current === null ? null : lf(current);
  return edits.map(edit => {
    const before = lf(edit.before),
      after = lf(edit.after),
      at = text === null || !before ? -1 : text.indexOf(before);
    if (at < 0) {
      const same = before ? fn_hv(before, after) : after.split('\n').map(line => ({ type: 'add', text: line }));
      return { ...counted(same.map(line => ({ ...line, before: null, after: null }))), replaceAll: !!edit.replaceAll };
    }
    let from = text.lastIndexOf('\n', at - 1) + 1,
      to = at + before.length;
    if (at === 0) from = 0;
    for (let i = 0; i < CONTEXT && from > 0; i++) from = from < 2 ? 0 : text.lastIndexOf('\n', from - 2) + 1;
    for (let i = 0; i <= CONTEXT && to < text.length; i++) {
      const next = text.indexOf('\n', i === 0 ? to : to + 1);
      to = next < 0 ? text.length : next;
    }
    const segment = text.slice(from, to),
      changed = segment.slice(0, at - from) + after + segment.slice(at - from + before.length),
      start = text.slice(0, from).split('\n').length,
      hunk = counted(foldDiff(fn_hv(segment, changed), start).filter(row => row.type !== 'gap'));
    text = edit.replaceAll ? text.split(before).join(after) : text.slice(0, at) + after + text.slice(at + before.length);
    return { ...hunk, replaceAll: !!edit.replaceAll };
  });
}
