// Links in a reply that name a file on this computer, and the files a chat has made.
// "F:\a\b.pdf" reads as an address with the scheme "f:", so the sanitizer drops it: the Markdown renderer turns such a
// target into "#wb-file:<path>" (fileLinkHref), and the click turns it back (fileOfLink).

const PREFIX = '#wb-file:';
const DRIVE = /^[a-z]:[\\/]/i;
const SHARE = /^(?:\\\\|\/\/)/;

const DOCUMENTS = ['pdf', 'doc', 'docx', 'odt', 'rtf', 'epub', 'xls', 'xlsx', 'xlsm', 'ods', 'csv', 'ppt', 'pptx', 'odp', 'zip', '7z', 'rar', 'gz', 'tar', 'mp3', 'wav', 'm4a', 'mp4', 'mov', 'webm'];
const MADE = new Set(DOCUMENTS);
const LINKED = new Set([...DOCUMENTS, 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'html', 'htm']);
// Neither the preview nor the text editor shows these; they are shown in their folder.
const IN_FOLDER = new Set(['doc', 'docx', 'odt', 'rtf', 'epub', 'xls', 'xlsx', 'xlsm', 'ods', 'ppt', 'pptx', 'odp', 'zip', '7z', 'rar', 'gz', 'tar', 'mp3', 'wav', 'm4a']);

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
function extension(path) {
  return /[^\\/]\.([a-z0-9]+)$/i.exec(path)?.[1].toLowerCase() ?? '';
}
const slashes = path => path.replace(/\\/g, '/');

/** The target as it was written: Markdown takes a backslash before punctuation away ("C:\_out" becomes "C:_out"). */
function written(raw) {
  const match = /\]\(\s*(?:<([^<>\n]*)>|([^\s()]+))[^\]]*\)$/.exec(raw ?? '');
  return match ? match[1] ?? match[2] : null;
}
/** What to put in href for a link target that is a local file; null for any other target. */
export function fileLinkHref(href, raw) {
  const source = written(raw);
  for (let target of [source, href]) {
    if (typeof target !== 'string') continue;
    target = target.trim();
    const url = /^file:\/\/(?:localhost)?\/(.*)$/i.exec(target);
    let path = decode(url ? url[1] : target.replace(/^\/(?=[a-z]:)/i, ''));
    if (url && !DRIVE.test(path)) path = `/${path}`;
    if ((url || DRIVE.test(path)) && !SHARE.test(path)) return PREFIX + encodeURIComponent(path);
  }
  return null;
}
/** The file a clicked link names, { path, relative }, or null when it is no file link. */
export function fileOfLink(href) {
  if (typeof href !== 'string' || !href) return null;
  if (href.startsWith(PREFIX)) {
    const path = decode(href.slice(PREFIX.length));
    return path && !SHARE.test(path) ? { path, relative: false } : null;
  }
  if (/^(?:[a-z][a-z\d+.-]*:|[#?]|www\.)/i.test(href)) return null;
  const path = decode(href.replace(/\?.*$/, '')).replace(/^(?:\.[\\/])+/, '');
  if (!path || SHARE.test(path)) return null;
  return { path, relative: !path.startsWith('/') };
}
export function opensInFolder(path) {
  return IN_FOLDER.has(extension(path));
}
/** Office files without macros: the only ones that the card of a sent file opens in their own program (desktop: open-in.ts). */
export function opensInProgram(path) {
  return ['docx', 'xlsx', 'pptx'].includes(extension(path));
}

/** `path` below `cwd`, with forward slashes; null when it is elsewhere. */
export function pathInside(cwd, path) {
  if (!cwd || !path) return null;
  const root = slashes(cwd).replace(/\/+$/, '');
  let target = slashes(path);
  if (DRIVE.test(target) || target.startsWith('/')) {
    const fold = text => DRIVE.test(root) ? text.toLowerCase() : text;
    if (!fold(target).startsWith(`${fold(root)}/`)) return null;
    target = target.slice(root.length + 1);
  }
  const parts = target.split('/').filter(part => part && part !== '.');
  return !parts.length || parts.includes('..') ? null : parts.join('/');
}
export function absolutePath(cwd, inside) {
  const separator = cwd.includes('\\') ? '\\' : '/';
  return `${cwd.replace(/[\\/]+$/, '')}${separator}${inside.split('/').join(separator)}`;
}

/** Files below `cwd` that the replies link to, the newest reply first. */
export function linkedFiles(transcript, cwd) {
  const found = new Set();
  for (let i = transcript.length - 1; i >= 0; i--) {
    const item = transcript[i];
    if (item.type !== 'assistant' || !item.text) continue;
    for (const [raw, wrapped, plain] of item.text.matchAll(/\[[^\]\n]*\]\(\s*(?:<([^<>\n]*)>|([^\s()]+))[^)\n]*\)/g)) {
      const target = wrapped ?? plain;
      const file = fileOfLink(fileLinkHref(target, raw) ?? target);
      const inside = file && pathInside(cwd, file.path);
      if (inside) found.add(inside);
    }
  }
  return [...found];
}
/**
 * The finished files of a chat, absolute paths. `get(path)` reads a files endpoint of the backend and returns its data
 * or null. In a chat without a folder of the user's, everything in its own folder was made here; in a project only a
 * linked file that changed since the chat began counts.
 */
export async function finishedFiles({ transcript, cwd, noFolder, get }) {
  const began = Date.parse(transcript.find(item => item.type === 'user')?.ts ?? '') || 0;
  const linked = linkedFiles(transcript, cwd).filter(path => LINKED.has(extension(path))).slice(0, 20);
  const [listing, ...probes] = await Promise.all([noFolder ? get('list?path=') : null, ...linked.map(path => get(`probe?path=${encodeURIComponent(path)}`))]);
  const files = linked.filter((_, i) => probes[i]?.exists && (noFolder || probes[i].mtimeMs >= began));
  const made = (listing?.entries ?? []).filter(entry => entry.type === 'file' && MADE.has(extension(entry.name)) && !/^[.~]/.test(entry.name)).sort((a, b) => b.mtimeMs - a.mtimeMs);
  return [...new Set([...files, ...made.map(entry => entry.path)])].map(path => absolutePath(cwd, path));
}
