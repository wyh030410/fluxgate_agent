// In a session, a notice that stays until it is closed is a line above the message box, where it covers nothing. Outside of a
// session, and while the side chat lies over the conversation, it stands at the bottom right of the window like the short
// toasts; with panels open those move aside. Those places are CSS variables of the document: they are drawn outside of the
// session layout.
import { shallowRef } from "vue";

const places = new Map(), docks = new Map();

/** The element above the message box that takes the notices now, or null. */
export const noticeDock = shallowRef(null);

export function offerNoticeDock(id, el) {
  docks.delete(id);
  if (el) docks.set(id, el);
  noticeDock.value = [...docks.values()].at(-1) ?? null;
}

/** `place`: { right, bottom, width } in pixels: what the panels and the message box take, and the room beside them; or null. */
export function reserveToastPlace(id, place) {
  if (place) places.set(id, place);else places.delete(id);
  const root = globalThis.document?.documentElement, all = [...places.values()];
  if (!root) return;
  root.toggleAttribute('data-panes-open', all.length > 0);
  for (const side of ['right', 'bottom', 'width']) {
    if (all.length) root.style.setProperty(`--wb-toast-${side}`, `${Math.round(side === 'width' ? Math.min(...all.map(item => item.width)) : Math.max(...all.map(item => item[side])))}px`);
    else root.style.removeProperty(`--wb-toast-${side}`);
  }
}
