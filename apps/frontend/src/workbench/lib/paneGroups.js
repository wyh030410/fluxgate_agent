// The panels stand in one group, or in two: `lower` names the ones below the divider. `shown` is the open tab of each
// group and `active` the one used last. Without `lower` everything is as with a single group.

export function groupOf(layout, panel) {
  return layout.lower?.includes(panel) ? 'lower' : 'upper';
}

export function panelsIn(layout, group) {
  return layout.opened.filter(panel => groupOf(layout, panel) === group);
}

/** Puts a layout in order after a change; an empty group gives its space back. `before` tells which neighbour to show. */
export function settle(layout, before = layout) {
  let lower = (layout.lower ?? []).filter(panel => layout.opened.includes(panel));
  if (lower.length === layout.opened.length) lower = [];
  if (!lower.length) return layout.lower?.length || layout.shown ? { ...layout, lower: [], shown: null } : layout;
  let active = layout.active;
  if (before.active !== active && !layout.opened.includes(before.active)) {
    // The closed panel's neighbour in its own group comes before one of the other group.
    const group = panelsIn(before, groupOf(before, before.active)),
      rest = group.filter(panel => layout.opened.includes(panel));
    active = rest.length ? rest[Math.min(rest.length - 1, Math.max(0, group.indexOf(before.active) - 1))] : active;
  }
  const next = { ...layout, lower, active },
    shown = {};
  for (const group of ['upper', 'lower']) {
    const panels = panelsIn(next, group);
    shown[group] = panels.includes(active) ? active : panels.includes(layout.shown?.[group]) ? layout.shown[group] : panels[0];
  }
  return { ...next, shown };
}

export function canMove(layout, panel, group) {
  return layout.opened.includes(panel) && groupOf(layout, panel) !== group && panelsIn(layout, groupOf(layout, panel)).length > (layout.lower?.length ? 0 : 1);
}

export function movePanel(layout, panel, group) {
  if (!canMove(layout, panel, group)) return layout;
  const others = (layout.lower ?? []).filter(item => item !== panel);
  // Show what stood beside it in the group it leaves.
  const from = panelsIn(layout, groupOf(layout, panel)).filter(item => item !== panel),
    shown = layout.shown ?? { upper: layout.active, lower: null };
  return settle({
    ...layout,
    active: panel,
    lower: group === 'lower' ? [...others, panel] : others,
    shown: { ...shown, [groupOf(layout, panel)]: from.includes(shown[groupOf(layout, panel)]) ? shown[groupOf(layout, panel)] : from[from.length - 1] ?? null }
  });
}

export function isShown(layout, panel) {
  return layout.opened.includes(panel) && (layout.lower?.length ? layout.shown[groupOf(layout, panel)] === panel : layout.active === panel);
}

export const SPLIT_MIN = 0.2;
export const SPLIT_MAX = 0.8;
export function splitRatio(value) {
  const ratio = value == null || value === '' ? Number.NaN : Number(value);
  return Number.isFinite(ratio) ? Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, ratio)) : 0.5;
}
