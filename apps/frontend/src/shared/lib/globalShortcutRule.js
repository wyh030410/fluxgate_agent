import { const_Ka, fn_Ul } from "@/workbench/lib/shortcuts.js";

/** The same rule as in the backend: at least two modifier keys in this order, and one key. */
export const isGlobalShortcut = value => typeof value == 'string' && /^(?=(?:\w+\+){2})(?:Ctrl\+)?(?:Alt\+)?(?:Shift\+)?(?:Cmd\+)?(?:[A-Z]|[0-9]|F(?:[1-9]|1[0-2])|Space)$/.test(value);

/** On a Mac Ctrl+Alt+Space switches the input method. */
export const defaultShortcut = platform => platform === 'mac' ? 'Alt+Shift+Space' : 'Ctrl+Alt+Space';
const MAC_KEYS = { Ctrl: '⌃', Alt: '⌥', Shift: '⇧', Cmd: '⌘' };
export const keyLabel = (key, platform) => platform === 'mac' ? MAC_KEYS[key] ?? key : key;
/** The list of the app writes Option for Alt, and the keys of a Mac in another order. */
const sameKeys = value => value.replace('Option', 'Alt').split('+').sort().join('+');

/**
 * What a key press means while a combination is recorded: { value } to save, { problem } to show, or null while only
 * modifier keys are down.
 */
export function readShortcut(event, platform = 'win') {
  if (event.isComposing || event.repeat || ['Control', 'Alt', 'Shift', 'Meta', 'AltGraph'].includes(event.key)) return null;
  if (event.getModifierState?.('AltGraph')) return { problem: 'key' };
  const mac = platform === 'mac',
    key = /^[a-z]$/i.test(event.key) ? event.key.toUpperCase() : /^(?:Key|Digit)(.)$/.exec(event.code)?.[1] ?? (event.code === 'Space' ? 'Space' : event.code);
  if (event.metaKey && !mac || !isGlobalShortcut(`Ctrl+Alt+${key}`)) return { problem: 'key' };
  const value = [event.ctrlKey && 'Ctrl', event.altKey && 'Alt', event.shiftKey && 'Shift', event.metaKey && 'Cmd', key].filter(Boolean).join('+');
  if (!isGlobalShortcut(value)) return { problem: 'modifiers' };
  // It would no longer do what it does inside this app.
  return const_Ka.some(id => sameKeys(fn_Ul(id, platform)) === sameKeys(value)) ? { problem: 'inUse' } : { value };
}
