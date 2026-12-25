// How the space beside the sidebar is shared between the conversation, the open panels and the details.
import { COLUMN_MIN, LAST_EXTRA } from "./paneGroups.js";

export const CHAT_MIN = 360;
/** What the conversation keeps by itself where there is room; the user can drag it narrower. */
export const CHAT_GOOD = 520;
export const RAIL = 360;
/** What a panel needs for its bars, a web page or two versions of a file. The details make way for it. */
export const PANE_ROOM = 560;
/** The user can drag a panel narrower than that, but not until its bar breaks. */
export const PANE_MIN = 400;
/** Several columns with their tabs in the top row of the window, beside its buttons. */
export const topRowNeeds = columns => columns > 1 ? columns * COLUMN_MIN + LAST_EXTRA : PANE_MIN;

export const needOf = columns => Math.max(PANE_ROOM, topRowNeeds(columns));
/** `free`: the most the panels can get now. */
export const paneMin = (columns, free = Infinity) => Math.min(topRowNeeds(columns), Math.max(columns > 1 ? columns * COLUMN_MIN : PANE_MIN, free));

/** Panels stand beside the conversation as soon as both have room; the details alone only where the text stays wide. */
const PANES_BESIDE = CHAT_MIN + PANE_ROOM;
const RAIL_BESIDE = 1016;
export const isNarrow = (width, panels) => width < (panels ? PANES_BESIDE : RAIL_BESIDE);
/** Changes when a drawer may become something beside the conversation, or the other way round. */
export const widthClass = width => (width >= PANES_BESIDE ? 1 : 0) + (width >= RAIL_BESIDE ? 1 : 0);

/** Whether the details have room beside what else is there. `columns`: of panels, 0 without any. */
export const railFits = (width, columns, taken = 0) => width - CHAT_MIN - taken - (columns ? needOf(columns) : 0) >= RAIL;

/** The width of the panels: what the user chose, else two thirds of the space but not at the cost of the conversation. */
export function paneWidth(chosen, width, columns = 1, taken = 0, chatMin = CHAT_MIN) {
  if (!(width > 0)) return needOf(columns);
  const room = width - taken, free = room - chatMin, min = paneMin(columns, free),
    wanted = typeof chosen == 'number' && !Number.isNaN(chosen) ? chosen : Math.max(needOf(columns), Math.min(room * 2 / 3, room - CHAT_GOOD));
  return Math.round(Math.min(Math.max(min, free), Math.max(min, wanted)));
}
/** In a narrow window the panels lie over the conversation and leave an edge of it. */
export const drawerWidth = width => Math.max(0, Math.round(Math.min(width - 24, Math.max(PANE_ROOM, width * 0.62))));

const KEY = 'fluxgate-agent:workbench-pane-width', OLD_KEY = 'fluxgate-agent:workbench-panel-width';
const named = (key, columns) => key + (columns > 1 ? `-${columns}` : '');
/** Earlier versions squeezed the panels beside the details; a width from then counts only when it is enough. */
export function loadPaneWidth(columns) {
  const read = key => {
    try {
      const text = globalThis.localStorage?.getItem(named(key, columns)), value = text ? Number(text) : Number.NaN;
      return Number.isFinite(value) ? Math.round(value) : null;
    } catch {
      return null;
    }
  };
  const own = read(KEY), old = read(OLD_KEY);
  if (own !== null) return Math.max(paneMin(columns, 0), own);
  return old !== null && old >= needOf(columns) ? old : null;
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
/** What a card leaves free on each side of its place: at the edges of the window nothing. */
export const insetOf = ({ left, top, width, height }, drawer) => ({
  l: left < 0.001 ? drawer ? 0 : GUTTER : HALF,
  r: left + width > 0.999 ? 0 : HALF,
  t: top < 0.001 ? 0 : HALF,
  b: top + height > 0.999 ? 0 : HALF
});

/** The height of a row of buttons: 32 px and a margin of 4 on both sides. */
export const BAR_ROW = 40;
/** The top row of the window (--titlebar-h) and the line under it. */
export const TITLE_ROW = 48;
export const TOP_BAR = TITLE_ROW + 1;
/** What the tools of a panel need to stand beside the tabs. The browser keeps its own with the tabs of its pages. */
const TOOLS_ROOM = { terminal: 250, diff: 260, files: 240, preview: 260, decisions: 110 };
const BUTTON = 34, OPEN_TAB = 136, OTHER_TAB = 38;
/** One row when tabs and tools fit beside each other without being squeezed, else the tools get a row of their own. */
export function barRows(panel, width, tabs, buttons) {
  const need = TOOLS_ROOM[panel] ?? 0, free = width - 22 - buttons * BUTTON - OPEN_TAB - Math.max(0, tabs - 1) * OTHER_TAB;
  return need && need > free ? 2 : 1;
}
/** Without this much for its tabs a bar keeps only one menu and the button that hides the panels. */
export const isTight = (room, buttons) => room < 130 + buttons * BUTTON;
export const toolsRoom = panel => TOOLS_ROOM[panel] ?? 0;
