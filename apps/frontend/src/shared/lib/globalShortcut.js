import { nextTick, onBeforeUnmount, onMounted } from "vue";
import { closeSettings } from "@/shared/lib/settingsDialogState.js";

export const shortcutBridge = () => globalThis.window?.studioDesktop?.workbench?.globalShortcut ?? null;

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
