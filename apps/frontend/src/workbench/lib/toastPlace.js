// Notices stand at the bottom right of the window; while panels are open there they stand over the conversation instead.
// The places are CSS variables of the document: notices are drawn outside of the session layout.
const places = new Map();

/** `place`: { right, bottom } in pixels taken by the panels and the message box, or null. */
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
