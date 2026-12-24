// Which panels a session had open, kept across restarts of the app. Only the arrangement: terminals and dev servers
// are not started again.
const KEY = 'fluxgate-agent:workbench-panes';
const MAX_SESSIONS = 100;
const NAME = /^[a-z]{1,20}$/;

function readAll() {
  try {
    const all = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}');
    return all && typeof all == 'object' && !Array.isArray(all) ? all : {};
  } catch {
    return {};
  }
}

export function loadPanes(sessionId) {
  const all = readAll(),
    saved = Object.hasOwn(all, sessionId) ? all[sessionId] : null;
  if (!saved || !Array.isArray(saved.opened)) return null;
  const preview = typeof saved.preview == 'string' && saved.preview ? saved.preview : null,
    opened = [...new Set(saved.opened)].filter(panel => typeof panel == 'string' && NAME.test(panel) && (panel !== 'preview' || preview));
  return {
    opened,
    active: opened.includes(saved.active) ? saved.active : opened[0] ?? null,
    panelsVisible: saved.panelsVisible === true && opened.length > 0,
    preview,
    // Which of them stand below the divider, and the open tab of both groups.
    ...(Array.isArray(saved.lower) && saved.lower.some(panel => opened.includes(panel)) ? {
      lower: opened.filter(panel => saved.lower.includes(panel)),
      shown: { upper: saved.shown?.upper ?? null, lower: saved.shown?.lower ?? null }
    } : {})
  };
}

/** `patch`: opened, active, panelsVisible, lower, shown or preview (path of the file in the preview panel). */
export function savePanes(sessionId, patch) {
  const all = readAll(),
    { [sessionId]: before, ...others } = all,
    // Newest last; the ones not used for the longest time are dropped.
    entries = [...Object.entries(others), [sessionId, { opened: [], active: null, panelsVisible: false, ...before, ...patch }]].slice(-MAX_SESSIONS);
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {}
}
