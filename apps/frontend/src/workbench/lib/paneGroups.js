// Where the panels of a session stand: columns side by side, each with one or more groups above each other, each group
// with tabs. `grid` is [{ w, groups: [{ h, panels }] }] with shares of 1. `recent` lists the panels by last use: a group
// shows the one of its panels used last, and `active` is the first of all. A minimised panel keeps its place in the grid.

export const COLUMN_MIN = 292;
/** The last column has the buttons of the window above it. */
export const LAST_EXTRA = 80;
export const ROW_MIN = 212;
export const MAX_COLUMNS = 4;
export const MAX_ROWS = 4;
export const SHARE_MIN = 0.1;
export const MINIMIZABLE = ['terminal', 'browser'];

export const noPanes = () => ({ opened: [], active: null, recent: [], grid: [], minimized: [] });

const scaled = (items, key) => {
  const total = items.reduce((sum, item) => sum + item[key], 0) || 1;
  return items.map(item => ({ ...item, [key]: item[key] / total }));
};
/** The grid with only the panels `keep` accepts; what stood empty then gives its space to the others. */
export function prune(grid, keep) {
  return scaled(grid.map(column => ({
    ...column,
    groups: scaled(column.groups.map(group => ({ ...group, panels: group.panels.filter(keep) })).filter(group => group.panels.length), 'h')
  })).filter(column => column.groups.length), 'w');
}

export function locate(grid, panel) {
  for (const [c, column] of grid.entries()) {
    const r = column.groups.findIndex(group => group.panels.includes(panel));
    if (r >= 0) return { c, r };
  }
  return null;
}
const inGrid = (grid, at, change) => grid.map((column, c) => c !== at.c ? column : { ...column, groups: column.groups.map((group, r) => r !== at.r ? group : change(group)) });

/** Puts a layout in order after a change: every open panel has one place, and `active` is the one used last. */
export function settle(layout) {
  const opened = [...new Set(layout.opened)],
    minimized = (layout.minimized ?? []).filter(panel => opened.includes(panel)),
    recent = [...new Set([...(layout.recent ?? []), ...opened])].filter(panel => opened.includes(panel));
  let grid = prune(layout.grid ?? [], panel => opened.includes(panel));
  const missing = opened.filter(panel => !locate(grid, panel));
  if (missing.length) {
    // A new panel becomes a tab beside the one in use.
    const beside = recent.find(panel => !missing.includes(panel) && !minimized.includes(panel)) ?? recent.find(panel => !missing.includes(panel));
    grid = beside ? inGrid(grid, locate(grid, beside), group => ({ ...group, panels: [...group.panels, ...missing] })) : [{ w: 1, groups: [{ h: 1, panels: missing }] }];
  }
  return { ...layout, opened, minimized, recent, grid, active: recent.find(panel => !minimized.includes(panel)) ?? null };
}

/** What can be seen of a layout: without minimised panels and those that are not there (yet). */
export function visible(layout, available) {
  const seen = panel => available.includes(panel) && !layout.minimized.includes(panel);
  const recent = layout.recent.filter(seen);
  return { ...layout, opened: layout.opened.filter(seen), recent, grid: prune(layout.grid, seen), active: recent[0] ?? null };
}

export const shownIn = (group, recent) => recent.find(panel => group.panels.includes(panel)) ?? group.panels[0];

export function openPanel(layout, panel) {
  const next = settle({ ...layout, opened: layout.opened.includes(panel) ? layout.opened : [...layout.opened, panel] });
  return settle({ ...next, minimized: next.minimized.filter(item => item !== panel), recent: [panel, ...next.recent.filter(item => item !== panel)] });
}

/** Takes a panel out of sight; its neighbour in the same group takes its turn. */
function leave(layout, panel, available) {
  const at = locate(layout.grid, panel),
    group = at ? layout.grid[at.c].groups[at.r].panels.filter(item => item === panel || available.includes(item) && !layout.minimized.includes(item)) : [],
    others = group.filter(item => item !== panel);
  if (!others.length || shownIn({ panels: group }, layout.recent) !== panel) return layout.recent.filter(item => item !== panel);
  const neighbour = others[Math.max(0, group.indexOf(panel) - 1)];
  return layout.recent.filter(item => item !== neighbour).map(item => item === panel ? neighbour : item);
}
export function closePanel(layout, panel, available = layout.opened) {
  return settle({ ...layout, opened: layout.opened.filter(item => item !== panel), recent: leave(layout, panel, available) });
}
export function minimizePanel(layout, panel, available = layout.opened) {
  if (!layout.opened.includes(panel) || layout.minimized.includes(panel)) return layout;
  return settle({ ...layout, recent: [...leave(layout, panel, available), panel], minimized: [...layout.minimized, panel] });
}

/**
 * The grid as it fits: columns that have no room stand below the last one, rows that have none become tabs. The layout
 * itself does not change, so it is back when there is room again. Returns the same grid when all of it fits.
 */
export function fit(grid, columns, rows) {
  if (grid.length <= columns && grid.every(column => column.groups.length <= rows)) return grid;
  let next = grid.map(column => ({ ...column, groups: [...column.groups] }));
  while (next.length > Math.max(1, columns)) {
    const last = next.pop(), before = next[next.length - 1];
    next[next.length - 1] = { ...before, w: before.w + last.w, groups: scaled([...before.groups, ...last.groups], 'h') };
  }
  for (const column of next) {
    while (column.groups.length > Math.max(1, rows)) {
      const last = column.groups.pop(), before = column.groups[column.groups.length - 1];
      column.groups[column.groups.length - 1] = { h: before.h + last.h, panels: [...before.panels, ...last.panels] };
    }
  }
  return next;
}

/**
 * Moves a panel. `target`: { c, r, side } with side "into" (a tab of that group), "top" / "bottom" (a new group above or
 * below it) or "left" / "right" (a new column beside its column). Null when nothing would change or there is no room.
 */
export function place(grid, panel, { c, r, side }, room = { columns: MAX_COLUMNS, rows: MAX_ROWS }) {
  const from = locate(grid, panel), column = grid[c], group = column?.groups[r];
  if (!from || !group) return null;
  const alone = grid[from.c].groups[from.r].panels.length === 1, own = from.c === c && from.r === r;
  const without = inGrid(grid, from, item => ({ ...item, panels: item.panels.filter(other => other !== panel) }));
  const clean = next => prune(next, () => true);
  if (side === 'into') return own ? null : clean(inGrid(without, { c, r }, item => ({ ...item, panels: [...item.panels, panel] })));
  if (side === 'top' || side === 'bottom') {
    const count = column.groups.length + 1 - (alone && from.c === c ? 1 : 0);
    // Beside its own neighbour it would stand where it is already.
    if (alone && from.c === c && (own || from.r === r + (side === 'top' ? -1 : 1)) || count > Math.min(room.rows, MAX_ROWS)) return null;
    const h = 1 / column.groups.length, at = side === 'top' ? r : r + 1;
    return clean(without.map((item, i) => i !== c ? item : { ...item, groups: [...item.groups.slice(0, at), { h, panels: [panel] }, ...item.groups.slice(at)] }));
  }
  const sole = alone && grid[from.c].groups.length === 1, count = grid.length + 1 - (sole ? 1 : 0);
  if (sole && (from.c === c || from.c === c + (side === 'left' ? -1 : 1)) || count > Math.min(room.columns, MAX_COLUMNS)) return null;
  const at = side === 'left' ? c : c + 1;
  return clean([...without.slice(0, at), { w: 1 / grid.length, groups: [{ h: 1, panels: [panel] }] }, ...without.slice(at)]);
}

/** Where one step with the keyboard or the menu goes: into the group on that side, or a new one there. */
export function stepTarget(grid, panel, direction) {
  const from = locate(grid, panel);
  if (!from) return null;
  const { c, r } = from, up = direction === 'up', left = direction === 'left';
  if (up || direction === 'down') {
    const next = r + (up ? -1 : 1);
    return grid[c].groups[next] ? { c, r: next, side: 'into' } : { c, r, side: up ? 'top' : 'bottom' };
  }
  const next = c + (left ? -1 : 1);
  return grid[next] ? { c: next, r: Math.min(r, grid[next].groups.length - 1), side: 'into' } : { c, r, side: left ? 'left' : 'right' };
}

/**
 * Moves a panel of a layout. `seen` is what `visible` gave and `grid` what `fit` made of it, the one the user sees. While
 * it is folded, what the user sees becomes the arrangement; otherwise the panels out of sight keep their places.
 */
export function movePanel(layout, seen, grid, panel, target, room) {
  const moved = target && place(grid, panel, target, room);
  if (!moved) return null;
  const { panels } = grid[target.c].groups[target.r], anchor = panels.find(item => item !== panel) ?? panel;
  const whole = grid === seen.grid ? place(layout.grid, panel, { ...locate(layout.grid, anchor), side: target.side }) : null;
  return settle({ ...layout, grid: whole ?? moved, recent: [panel, ...layout.recent.filter(item => item !== panel)] });
}

/** Takes over the sizes of what is seen into the whole arrangement. */
export function takeSizes(whole, grid) {
  const columns = whole.map(column => grid.find(item => item.groups.some(group => column.groups.some(own => own.panels.includes(group.panels[0])))));
  const width = whole.reduce((sum, column, i) => sum + (columns[i] ? column.w : 0), 0);
  return whole.map((column, i) => {
    if (!columns[i]) return column;
    const rows = column.groups.map(own => columns[i].groups.find(group => own.panels.includes(group.panels[0])));
    const height = column.groups.reduce((sum, own, j) => sum + (rows[j] ? own.h : 0), 0);
    return { w: columns[i].w * width, groups: column.groups.map((own, j) => rows[j] ? { ...own, h: rows[j].h * height } : own) };
  });
}

/** The place of every group in an area of that size, in shares of it. */
export function rects(grid, width, height) {
  const list = [], widths = columnShares(grid.map(column => column.w), width);
  let left = 0;
  grid.forEach((column, c) => {
    const heights = atLeast(column.groups.map(group => group.h), height, ROW_MIN);
    let top = 0;
    column.groups.forEach((group, r) => {
      list.push({ c, r, panels: group.panels, left, top, width: widths[c], height: heights[r] });
      top += heights[r];
    });
    left += widths[c];
  });
  return list;
}

/** The widths of the columns; the last one gets its extra when all of them have room. */
export function columnShares(shares, width) {
  const last = shares.length - 1, least = (COLUMN_MIN + LAST_EXTRA) / width;
  if (!(width >= shares.length * COLUMN_MIN + LAST_EXTRA) || !last) return atLeast(shares, width, COLUMN_MIN);
  const even = atLeast(shares, width, COLUMN_MIN);
  if (even[last] >= least) return even;
  const others = even.slice(0, last), sum = others.reduce((total, share) => total + share, 0), left = 1 - least;
  return [...atLeast(others.map(share => share / sum), width * left, COLUMN_MIN).map(share => share * left), least];
}

/** Shares of `total` pixels, none below `min` when there is room for that. */
export function atLeast(shares, total, min) {
  if (!(total > 0) || shares.length < 2) return shares;
  const least = Math.min(min / total, 1 / shares.length), short = shares.map(share => share < least);
  if (!short.some(Boolean)) return shares;
  const rest = shares.reduce((sum, share, i) => short[i] ? sum : sum + share - least, 0), left = 1 - least * shares.length;
  return shares.map((share, i) => short[i] || rest <= 0 ? least + (rest <= 0 ? left / shares.length : 0) : least + (share - least) * left / rest);
}

/** Moves the line between part `i` and the next one; both keep `min`, the next one `minNext`. */
export function resizeShares(shares, i, change, min = SHARE_MIN, minNext = min) {
  const both = shares[i] + shares[i + 1], least = Math.min(min, both / 2), most = Math.max(least, both - minNext), first = Math.min(most, Math.max(least, shares[i] + change));
  return shares.map((share, at) => at === i ? first : at === i + 1 ? both - first : share);
}

/** A stored grid that can be used, or null. */
export function readGrid(value, isPanel) {
  if (!Array.isArray(value)) return null;
  const share = number => Number.isFinite(number) && number > 0 && number <= 1 ? number : 0.5, seen = new Set();
  const grid = value.slice(0, MAX_COLUMNS).map(column => ({
    w: share(column?.w),
    groups: (Array.isArray(column?.groups) ? column.groups : []).slice(0, MAX_ROWS).map(group => ({
      h: share(group?.h),
      panels: (Array.isArray(group?.panels) ? group.panels : []).filter(panel => isPanel(panel) && !seen.has(panel) && seen.add(panel))
    }))
  }));
  const kept = prune(grid, () => true);
  return kept.length ? kept : null;
}

/** The arrangement of an older version: one group, or `lower` below the others, with the open tab of both in `shown`. */
export function fromTwoGroups({ opened, active, lower, shown }, ratio) {
  const below = opened.filter(panel => Array.isArray(lower) && lower.includes(panel)), above = opened.filter(panel => !below.includes(panel));
  const split = Number.isFinite(ratio) ? Math.min(0.8, Math.max(0.2, ratio)) : 0.5;
  return {
    grid: prune([{ w: 1, groups: [{ h: split, panels: above }, { h: 1 - split, panels: below }] }], () => true),
    recent: [...new Set([active, shown?.upper, shown?.lower, ...opened])].filter(panel => opened.includes(panel))
  };
}
