const norm = p => p.replace(/\\/g, '/').replace(/\/+$/, '');

/** True when `file` is `folder` or lies in it, judged by the text of the paths; Windows paths ignore case. */
export function isInside(file, folder) {
  if (!file || !folder) return false;
  const windows = /^[a-z]:/i.test(folder), [a, b] = [file, folder].map(p => windows ? norm(p).toLowerCase() : norm(p));
  return a === b || a.startsWith(`${b}/`);
}
