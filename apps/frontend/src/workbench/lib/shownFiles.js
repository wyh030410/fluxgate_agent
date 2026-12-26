// The files Claude put in front of the user (send_file), one entry per call (ShownFiles.vue).
import { opensInFolder } from "@/workbench/lib/fileLinks.js";

const keyOf = path => path.replace(/\\/g, '/').toLowerCase();

/** Sent again before the user wrote again, a file is shown once: the last time. */
export function shownFiles(view) {
  const calls = view?.shownFiles;
  if (!calls?.length) return [];
  const turnOf = new Map(), starts = [];
  for (const item of view.transcript ?? []) {
    if (item.type === 'user') starts.push(item.ts);
    else if (item.type === 'tool') turnOf.set(item.id, starts.length);
  }
  const taken = new Set(), shown = [];
  for (let i = calls.length - 1; i >= 0; i--) {
    const call = calls[i], turn = turnOf.get(call.toolUseId) ?? starts.filter(ts => ts <= call.ts).length;
    const files = call.files.filter(file => !taken.has(`${turn}:${keyOf(file.path)}`));
    for (const file of files) taken.add(`${turn}:${keyOf(file.path)}`);
    if (files.length) shown.unshift({ ...call, files, key: `files:${call.toolUseId ?? call.ts}` });
  }
  return shown;
}

/** As entries of WorkbenchTranscript, each at the tool call that sent them. */
export function shownFileEntries(view) {
  const calls = shownFiles(view);
  if (!calls.length) return [];
  const startOf = new Map((view.transcript ?? []).filter(item => item.type === 'tool').map(item => [item.id, item.ts]));
  return calls.map(sent => ({
    key: sent.key,
    createdAt: startOf.get(sent.toolUseId) ?? sent.ts,
    aboveToolId: sent.toolUseId,
    inlineByTime: true,
    data: { kind: 'shown_files', sent }
  }));
}

/** Every file that was sent, the newest first. */
export function sentPaths(view) {
  const paths = new Map();
  for (const call of view?.shownFiles ?? []) for (const file of call.files) {
    paths.delete(keyOf(file.path));
    paths.set(keyOf(file.path), file.path);
  }
  return [...paths.values()].reverse();
}

/** What the document panel offers, { path, title }: the documents Claude opened and other Markdown files it sent, the newest first. */
export function sessionDocuments(view) {
  const found = new Map();
  for (const call of view?.shownFiles ?? []) for (const file of call.files) if (call.as === 'document' || /\.(md|markdown)$/i.test(file.name)) {
    const key = keyOf(file.path), title = call.title || found.get(key)?.title || file.name;
    found.delete(key);
    found.set(key, { path: file.path, title });
  }
  return [...found.values()].reverse();
}
export const documentAt = (view, path) => sessionDocuments(view).find(one => keyOf(one.path) === keyOf(path)) ?? null;
/** 'writing', 'edited' (the user changed it and Claude has not seen it yet) or null. */
export function documentState(view, path) {
  if (view?.writing?.state === 'writing' && keyOf(view.writing.path) === keyOf(path)) return 'writing';
  return Object.entries(view?.editedFiles ?? {}).some(([file, edited]) => edited && keyOf(file) === keyOf(path)) ? 'edited' : null;
}

export function fileKind(name) {
  const type = /\.([a-z0-9]+)$/i.exec(name)?.[1].toUpperCase() ?? '';
  return { type, inFolder: opensInFolder(name) };
}
export function sizeText(bytes, locale) {
  const [value, unit] = bytes < 1000 ? [bytes, 'byte'] : bytes < 1e6 ? [bytes / 1e3, 'kilobyte'] : [bytes / 1e6, 'megabyte'];
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: value < 10 && unit !== 'byte' ? 1 : 0 }).format(value);
}
