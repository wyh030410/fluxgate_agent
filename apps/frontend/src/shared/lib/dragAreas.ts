// Which parts of the page move the window (app-region) is worked out when the page is laid out, and the desktop goes by it
// even where a menu covers a header. A menu is laid out first and only then moved to its button by a transform, which is no
// layout: its area stayed where it was first put, and a click on an entry over a header moved the window instead of choosing
// it. So after every such move the page is laid out once more.
const MOVED = '[data-reka-popper-content-wrapper]';
const ANIMATED = '[role=menu],[role=listbox],[role=dialog],[role=alertdialog],[data-sonner-toast]';

export function keepDragAreas(): void {
  const nudge = document.createElement('i');
  nudge.setAttribute('aria-hidden', 'true');
  nudge.dataset.dragAreas = '';
  nudge.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none';
  document.body.append(nudge);
  let waiting = false;
  const layOut = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      nudge.style.width = nudge.style.width === '1px' ? '0' : '1px';
    });
  };
  new MutationObserver(changes => {
    // Nothing in a tooltip can be clicked.
    if (changes.some(({ target }) => target instanceof HTMLElement && target.matches(MOVED) && !target.querySelector('.wb-tooltip-popup'))) layOut();
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['style'] });
  for (const end of ['animationend', 'transitionend']) document.addEventListener(end, ({ target }) => {
    if (target instanceof Element && target.matches(ANIMATED)) layOut();
  });
}

if (typeof document !== 'undefined') {
  if (document.body) keepDragAreas();
  else document.addEventListener('DOMContentLoaded', keepDragAreas, { once: true });
}
