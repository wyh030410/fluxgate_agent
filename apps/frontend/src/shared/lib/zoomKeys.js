// Ctrl/Cmd with "=", "-" and "0" step the interface size, like the size picker in Settings > Appearance.
// The built-in browser is a page of its own: keys pressed there never arrive here.

/** "in" | "out" | "reset" for a key press, or null. */
export function zoomKeyAction(event, isMac) {
  if (event.isComposing || event.altKey) return null;
  if (isMac ? !event.metaKey || event.ctrlKey : !event.ctrlKey || event.metaKey) return null;
  // "+" needs Shift on most keyboards; the other chords are without it.
  if (event.key === '+' || event.key === '=' && !event.shiftKey) return 'in';
  if (event.shiftKey) return null;
  if (event.key === '-') return 'out';
  return event.key === '0' ? 'reset' : null;
}

export function nextZoomLevel(levels, current, action) {
  if (action === 'reset') return 1;
  const index = levels.indexOf(current),
    from = index < 0 ? levels.indexOf(1) : index;
  return levels[Math.min(levels.length - 1, Math.max(0, from + (action === 'in' ? 1 : -1)))];
}

/** `zoom` is the ref of the current level; whoever watches it applies and saves the value. */
export function installZoomKeys(target, { isMac, levels, zoom }) {
  const onKeydown = event => {
    const action = zoomKeyAction(event, isMac);
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    zoom.value = nextZoomLevel(levels, zoom.value, action);
  };
  target.addEventListener('keydown', onKeydown, true);
  return () => target.removeEventListener('keydown', onKeydown, true);
}
