import { nextTick, onBeforeUnmount, onMounted } from "vue";
import { closeSettings } from "@/shared/lib/settingsDialogState.js";
import { isGlobalShortcut } from "@/shared/lib/globalShortcutRule.js";
import { const_Ka, fn_Ul } from "@/workbench/lib/shortcuts.js";

export const DEFAULT_GLOBAL_SHORTCUT = 'Ctrl+Alt+Space';
export const shortcutBridge = () => globalThis.window?.studioDesktop?.workbench?.globalShortcut ?? null;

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
  return const_Ka.some(id => fn_Ul(id, platform) === value) ? { problem: 'inUse' } : { value };
}

const otherDialog = () => [...document.querySelectorAll('[aria-modal="true"]')].some(el => !el.closest('[data-testid="settings-dialog"]'));
/** The combination was pressed in some program: the main process shows the window, here a new session opens. */
export function useGlobalShortcutHost(router) {
  const bridge = shortcutBridge();
  if (!bridge) return;
  let stop = null, alive = true;
  async function open() {
    if (!(await bridge.consume()) || !alive || otherDialog()) return;
    const path = router.currentRoute.value.path;
    if (path !== '/workbench' && !path.startsWith('/workbench/')) await router.push('/workbench');
    closeSettings();
    // The settings give the focus back first.
    await nextTick();
    await nextTick();
    window.dispatchEvent(new Event('workbench:new-session'));
  }
  const run = () => open().catch(() => {});
  onMounted(() => {
    stop = bridge.onPressed(run);
    run();
  });
  onBeforeUnmount(() => {
    alive = false;
    stop?.();
  });
}
