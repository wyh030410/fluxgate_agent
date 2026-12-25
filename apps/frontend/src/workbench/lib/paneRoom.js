// How the space beside the sidebar is shared between the conversation, the open panels and the details.
import { COLUMN_MIN } from "./paneGroups.js";

export const CHAT_MIN = 360;
export const RAIL = 360;
/** What a panel needs for its bars, a web page or two versions of a file. The details make way for it. */
export const PANE_ROOM = 560;
/** The user can drag a panel narrower than that, but not until its bar breaks. */
export const PANE_MIN = 400;
export const PANE_MAX = 1200;

export const needOf = columns => Math.max(PANE_ROOM, columns * COLUMN_MIN);
export const paneMin = columns => columns > 1 ? columns * COLUMN_MIN : PANE_MIN;
export const paneMax = columns => Math.max(PANE_MAX, columns * 600);

/** Panels stand beside the conversation as soon as both have room; the details alone only where the text stays wide. */
const PANES_BESIDE = CHAT_MIN + PANE_ROOM;
const RAIL_BESIDE = 1016;
export const isNarrow = (width, panels) => width < (panels ? PANES_BESIDE : RAIL_BESIDE);
/** Changes when a drawer may become something beside the conversation, or the other way round. */
export const widthClass = width => (width >= PANES_BESIDE ? 1 : 0) + (width >= RAIL_BESIDE ? 1 : 0);

/** Whether the details have room beside what else is there. `columns`: of panels, 0 without any. */
export const railFits = (width, columns, taken = 0) => width - CHAT_MIN - taken - (columns ? needOf(columns) : 0) >= RAIL;

/** The width of the panels: what the user chose, else half of the space, within what is left. */
export function paneWidth(chosen, width, columns = 1, taken = 0, chatMin = CHAT_MIN) {
  const min = paneMin(columns), free = width > 0 ? width - taken - chatMin : paneMax(columns),
    wanted = typeof chosen == 'number' && !Number.isNaN(chosen) ? chosen : Math.max(needOf(columns), (width - taken) / 2);
  return Math.round(Math.min(Math.max(min, Math.min(paneMax(columns), free)), Math.max(min, wanted)));
}
/** In a narrow window the panels lie over the conversation and leave an edge of it. */
export const drawerWidth = width => Math.max(0, Math.round(Math.min(width - 24, Math.max(PANE_ROOM, width * 0.62))));

const KEY = 'fluxgate-agent:workbench-pane-width', OLD_KEY = 'fluxgate-agent:workbench-panel-width';
const named = (key, columns) => key + (columns > 1 ? `-${columns}` : '');
/** Earlier versions squeezed the panels beside the details; a width from then counts only when it is enough. */
export function loadPaneWidth(columns, most) {
  const read = key => {
    try {
      const text = globalThis.localStorage?.getItem(named(key, columns)), value = text ? Number(text) : Number.NaN;
      return Number.isFinite(value) ? Math.round(value) : null;
    } catch {
      return null;
    }
  };
  const own = read(KEY), old = read(OLD_KEY);
  if (own !== null) return Math.min(paneMax(most), Math.max(paneMin(columns), own));
  return old !== null && old >= needOf(columns) ? Math.min(paneMax(most), old) : null;
}
export const paneWidthKey = columns => named(KEY, columns);
/** Without this the width of an earlier version would come back after a reset. */
export function forgetOldPaneWidth(columns) {
  try {
    globalThis.localStorage?.removeItem(named(OLD_KEY, columns));
  } catch {}
}

/** The strip between the conversation and the panels that the width is dragged with; it belongs to the panels. */
export const GUTTER = 16;
/** The space between the cards is the strip to drag there; half of it belongs to each. */
const HALF = 6;
/** What a card leaves free on each side of its place. */
export const insetOf = ({ left, top, width, height }, drawer) => ({
  l: left < 0.001 ? drawer ? 8 : GUTTER : HALF,
  r: left + width > 0.999 ? 8 : HALF,
  t: top < 0.001 ? drawer ? 8 : 0 : HALF,
  b: top + height > 0.999 ? 8 : HALF
});

/** The height of a row of buttons: 32 px and a margin of 4 on both sides. */
export const BAR_ROW = 40;
/** What the tools of a panel need to stand beside the tabs. The browser keeps its own with the tabs of its pages. */
const TOOLS_ROOM = { terminal: 250, diff: 260, files: 240, preview: 260, decisions: 110 };
const BUTTON = 34, OPEN_TAB = 136, OTHER_TAB = 38;
/** One row when tabs and tools fit beside each other without being squeezed, else the tools get a row of their own. */
export function barRows(panel, width, tabs, buttons) {
  const need = TOOLS_ROOM[panel] ?? 0, free = width - 22 - buttons * BUTTON - OPEN_TAB - Math.max(0, tabs - 1) * OTHER_TAB;
  return need && need > free ? 2 : 1;
}
export const toolsRoom = panel => TOOLS_ROOM[panel] ?? 0;
