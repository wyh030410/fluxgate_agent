import { onBeforeUnmount, ref } from "vue";

const START_AFTER_PX = 6;

/**
 * Drags a panel's tab to the upper or lower half of the panel area with pointer events.
 * `area`: () => element, `target`: (panel, group) => may it go there, `drop`: (panel, group).
 * `drag` is null or { panel, group, rects: { upper, lower } } for the marks that show where it would land.
 */
export function usePaneTabDrag({ area, divider, target, drop }) {
  const drag = ref(null);
  let press = null;
  function zones() {
    const box = area().getBoundingClientRect(),
      middle = divider()?.getBoundingClientRect().top ?? box.top + box.height / 2,
      rect = (top, bottom) => ({ left: box.left, top, width: box.width, height: bottom - top });
    return { upper: rect(box.top, middle), lower: rect(middle, box.bottom), box };
  }
  function move(event) {
    if (!press || event.pointerId !== press.pointerId) return;
    if (!drag.value && Math.hypot(event.clientX - press.x, event.clientY - press.y) < START_AFTER_PX) return;
    const { box, ...rects } = zones(),
      inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom,
      group = inside ? event.clientY < rects.lower.top ? 'upper' : 'lower' : null;
    drag.value = { panel: press.panel, rects, group: group && target(press.panel, group) ? group : null, x: event.clientX, y: event.clientY };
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
    if (done.group) drop(done.panel, done.group);
  }
  function key(event) {
    if (event.key !== 'Escape' || !drag.value) return;
    event.preventDefault();
    event.stopPropagation();
    stop();
  }
  function start(event) {
    const panel = event.button === 0 && event.target.closest?.('[data-panel-tab]')?.dataset.panelTab;
    if (!panel || !target(panel, 'upper') && !target(panel, 'lower')) return;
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
