import { useWorkbenchHost } from "@/shared/lib/uiMode.js";

const slashed = path => path.replace(/\\/g, '/').replace(/\/+$/, '');

/** Path of `file` inside `root`, or null. Windows folders compare without case. */
function inside(file, root) {
  const a = slashed(file),
    b = slashed(root),
    windows = /^[A-Za-z]:\//.test(b),
    same = windows ? a.toLowerCase().startsWith(b.toLowerCase() + '/') : a.startsWith(b + '/');
  return same ? a.slice(b.length + 1) : null;
}

/**
 * What the file holds now, read through the session's own files API (its folders only).
 * { state: 'ready', text } | { state: 'missing' } for a new file | { state: 'unknown' } when it cannot be shown.
 */
export async function readCurrentFile(sessionId, file) {
  const unknown = { state: 'unknown' };
  if (!sessionId || !file) return unknown;
  const { api } = useWorkbenchHost();
  try {
    const { roots } = await api.get(`/files/roots?${new URLSearchParams({ sessionId })}`);
    for (const root of roots) {
      const path = inside(file, root.path);
      if (path === null) continue;
      const query = new URLSearchParams({ sessionId, root: root.id, path });
      if (!(await api.get(`/files/probe?${query}`)).exists) return { state: 'missing' };
      return { state: 'ready', text: (await api.get(`/files/read?${query}`)).content };
    }
  } catch {}
  return unknown;
}
