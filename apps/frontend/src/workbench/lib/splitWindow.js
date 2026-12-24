

export const const_Bd = Symbol.for('fluxgate.workbench.split-open');

export function fn_jd() {
  return globalThis.window?.studioDesktop?.workbench ?? null;
}

export function fn_al2(arg) {
  if (arg === true) return true;
  if (!arg || typeof arg != 'object') return false;
  const value = arg;
  return value.ok === true && value.opened !== false && value.docked !== false;
}

function fn_Ui(arg) {
  if (!arg || typeof arg != 'object') return null;
  const {
    sessionId,
    panel
  } = arg;
  return typeof sessionId == 'string' && (panel === 'terminal' || panel === 'diff') ? {
    sessionId,
    panel
  } : null;
}

export function fn_Vd2(arg = fn_jd()) {
  if (!arg?.openPanelWindow || !arg.dockPanelWindow) return null;
  const openPanelWindow = arg.openPanelWindow,
    dockPanelWindow = arg.dockPanelWindow;
  return {
    open: async (arg2, arg3) => fn_al2(await openPanelWindow(arg2, arg3)),
    dock: async (arg2, arg3) => fn_al2(await dockPanelWindow(arg2, arg3)),
    list: arg.panelWindowState ? async arg2 => {
      const value = await arg.panelWindowState(arg2),
        value2 = Array.isArray(value) ? value : value?.panels;
      return Array.isArray(value2) ? value2.filter(item => item === 'terminal' || item === 'diff') : [];
    } : undefined,
    subscribe: arg2 => {
      const list = [arg.onPanelDetached?.(arg3 => {
        const value = fn_Ui(arg3);
        if (value) {
          arg2(value.sessionId, value.panel, true);
        }
      }), arg.onPanelDocked?.(arg3 => {
        const value = fn_Ui(arg3);
        if (value) {
          arg2(value.sessionId, value.panel, false);
        }
      })];
      return () => {
        for (const item of list) {
          if (typeof item == 'function') {
            item();
          }
        }
      };
    }
  };
}
