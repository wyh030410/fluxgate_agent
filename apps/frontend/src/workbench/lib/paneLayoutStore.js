// Which panels a session had open, kept across restarts of the app. Only the arrangement: terminals and dev servers
// are not started again.
import { fromTwoGroups, readGrid } from "./paneGroups.js";

const KEY = 'fluxgate-agent:workbench-panes';
/** Where the divider of the two groups of an older version stood, for all sessions. */
const OLD_SPLIT_KEY = 'fluxgate-agent:workbench-panel-split';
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

function oldSplit() {
  try {
    return Number.parseFloat(globalThis.localStorage?.getItem(OLD_SPLIT_KEY) ?? '');
  } catch {
    return Number.NaN;
  }
}

export function loadPanes(sessionId) {
  const all = readAll(),
    saved = Object.hasOwn(all, sessionId) ? all[sessionId] : null;
  if (!saved || !Array.isArray(saved.opened)) return null;
  const preview = typeof saved.preview == 'string' && saved.preview ? saved.preview : null,
    document = typeof saved.document == 'string' && saved.document ? saved.document : null,
    opened = [...new Set(saved.opened)].filter(panel => typeof panel == 'string' && NAME.test(panel) && (panel !== 'preview' || preview) && (panel !== 'document' || document)),
    active = opened.includes(saved.active) ? saved.active : opened[0] ?? null,
    known = panel => opened.includes(panel),
    list = value => Array.isArray(value) ? [...new Set(value)].filter(known) : [],
    grid = readGrid(saved.grid, known);
  return {
    opened,
    active,
    panelsVisible: saved.panelsVisible === true && opened.length > 0,
    preview,
    document,
    minimized: list(saved.minimized),
    // Only when the user closed the details himself.
    ...(saved.details === false ? { details: false } : {}),
    // The user wanted them beside the panels.
    ...(saved.beside === true ? { beside: true } : {}),
    ...(grid ? { grid, recent: list([saved.active, ...(Array.isArray(saved.recent) ? saved.recent : [])]) } : fromTwoGroups({ opened, active, lower: saved.lower, shown: saved.shown }, oldSplit()))
  };
}

/** `patch`: opened, active, panelsVisible, grid, recent, minimized, details, beside, preview or document (paths of the files in these panels). */
export function savePanes(sessionId, patch) {
  const all = readAll(),
    { [sessionId]: { lower: _lower, shown: _shown, ...before } = {}, ...others } = all,
    // Newest last; the ones not used for the longest time are dropped.
    entries = [...Object.entries(others), [sessionId, { opened: [], active: null, panelsVisible: false, ...before, ...patch }]].slice(-MAX_SESSIONS);
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {}
}
