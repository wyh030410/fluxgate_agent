import { onBeforeUnmount, ref } from "vue";

const START_AFTER_PX = 6;
/** The outer part of a group in which a tab makes a new group on that side. */
const EDGE = 0.28;

/**
 * Drags a panel's tab with pointer events: onto a group or its tab bar to join it, to an edge of it for a new group there.
 * `groups`: () => [{ c, r, rect, bar }] on the screen, `target`: (panel, target) => may it go there,
 * `preview`: (panel, target) => the place it would take, `drop`: (panel, target).
 * `drag` is null or { panel, target, rect, x, y } for the marks that show where it would land.
 */
export function usePaneTabDrag({ groups, target, preview, drop }) {
  const drag = ref(null);
  let press = null;
  function targetAt(panel, x, y) {
    const group = groups().find(({ rect }) => x >= rect.left && x < rect.left + rect.width && y >= rect.top && y < rect.top + rect.height);
    if (!group) return null;
    const { c, r, rect, bar } = group, into = { c, r, side: 'into' }, joins = target(panel, into);
    if (y < rect.top + bar) return joins ? into : null;
    const height = rect.height - bar, sides = [
      ['left', (x - rect.left) / rect.width], ['right', (rect.left + rect.width - x) / rect.width],
      ['top', (y - rect.top - bar) / height], ['bottom', (rect.top + rect.height - y) / height]
    ].filter(([side]) => target(panel, { c, r, side })).sort((a, b) => a[1] - b[1]);
    // Over its own group there is nothing to join: the whole group counts as edge.
    if (sides.length && (!joins || sides[0][1] < EDGE)) return { c, r, side: sides[0][0] };
    return joins ? into : null;
  }
  function move(event) {
    if (!press || event.pointerId !== press.pointerId) return;
    const { clientX: x, clientY: y } = event;
    if (!drag.value && Math.hypot(x - press.x, y - press.y) < START_AFTER_PX) return;
    const at = targetAt(press.panel, x, y);
    drag.value = { panel: press.panel, target: at, rect: at && preview(press.panel, at), x, y };
    event.preventDefault();
  }
  function stop() {
    press = null;
    drag.value = null;
    window.removeEventListener('pointermove', move, true);
    window.removeEventListener('pointerup', end, true);
    window.removeEventListener('pointercancel', stop, true);
    window.removeEventListener('blur', stop);
    window.removeEventListener('keydown', key, true);
  }
  function end(event) {
    if (!press || event.pointerId !== press.pointerId) return;
    const done = drag.value;
    stop();
    if (!done) return;
    // The click that follows must not choose the tab again.
    const swallow = click => click.stopPropagation();
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, true), 0);
    if (done.target) drop(done.panel, done.target);
  }
  function key(event) {
    if (event.key !== 'Escape' || !drag.value) return;
    event.preventDefault();
    event.stopPropagation();
    stop();
  }
  function start(event) {
    const panel = event.button === 0 && event.target.closest?.('[data-panel-tab]')?.dataset.panelTab;
    if (!panel || !groups().some(({ c, r }) => ['into', 'left', 'right', 'top', 'bottom'].some(side => target(panel, { c, r, side })))) return;
    stop();
    press = { panel, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', stop, true);
    window.addEventListener('blur', stop);
    window.addEventListener('keydown', key, true);
  }
  onBeforeUnmount(stop);
  return { drag, start };
}
