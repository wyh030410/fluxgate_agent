export const SHORTCUT_STATUS_CHANNEL = "studio:workbench:shortcut:status";
export const SHORTCUT_APPLY_CHANNEL = "studio:workbench:shortcut:apply";
export const SHORTCUT_PAUSE_CHANNEL = "studio:workbench:shortcut:pause";
export const SHORTCUT_CONSUME_CHANNEL = "studio:workbench:shortcut:consume";
export const SHORTCUT_PRESSED_CHANNEL = "studio:workbench:shortcut:pressed";

export function createGlobalShortcutPreloadBridge(ipc: { invoke(c: string, ...a: unknown[]): Promise<unknown>; on(c: string, f: () => void): unknown; removeListener(c: string, f: () => void): unknown }) {
  return Object.freeze({
    /** { accelerator, state: "off" | "on" | "taken" }, or null when it cannot be told. */
    status: () => ipc.invoke(SHORTCUT_STATUS_CHANNEL),
    /** The setting was saved: use it now. Answers like status. */
    apply: () => ipc.invoke(SHORTCUT_APPLY_CHANNEL),
    pause: (value: boolean) => ipc.invoke(SHORTCUT_PAUSE_CHANNEL, value === true),
    /** Whether it was pressed since the last question. One yes for each press or series of presses. */
    consume: () => ipc.invoke(SHORTCUT_CONSUME_CHANNEL),
    onPressed: (cb: () => void) => {
      const listener = () => cb();
      ipc.on(SHORTCUT_PRESSED_CHANNEL, listener);
      return () => ipc.removeListener(SHORTCUT_PRESSED_CHANNEL, listener);
    }
  });
}
