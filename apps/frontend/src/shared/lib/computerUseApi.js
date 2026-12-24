import { fn_browserEnabled, fn_jle } from "@/shared/lib/planErrors.js";

let const_dc = null;

export function useComputerUse() {
  return const_dc || (const_dc = fn_browserEnabled(fn_jle()), const_dc.loadSettings()), const_dc;
}

const workbenchComputerUsePath = '/workbench/computer-use';

export function fn_kce(arg) {
  const value = encodeURIComponent;
  return {
    state: () => arg('GET', workbenchComputerUsePath),
    updateSettings: arg2 => arg('PATCH', `${workbenchComputerUsePath}/settings`, arg2),
    check: () => arg('POST', `${workbenchComputerUsePath}/check`, {}),
    runningApps: () => arg('GET', `${workbenchComputerUsePath}/apps/running`),
    setApp: (arg2, arg3) => arg('PUT', `${workbenchComputerUsePath}/apps/${value(arg2)}`, arg3),
    revokeApp: arg2 => arg('POST', `${workbenchComputerUsePath}/apps/${value(arg2)}/revoke`, {}),
    resetApp: arg2 => arg('DELETE', `${workbenchComputerUsePath}/apps/${value(arg2)}`),
    answerAccess: (arg2, decision) => arg('POST', `${workbenchComputerUsePath}/access/${value(arg2)}`, {
      decision
    }),
    stop: sessionId3 => arg('POST', `${workbenchComputerUsePath}/stop`, {
      source: 'button',
      ...(sessionId3 ? {
        sessionId: sessionId3
      } : {})
    }),
    activity: (arg2, arg3) => arg('GET', `${workbenchComputerUsePath}/activity?after=${arg2}&waitMs=${arg3}`),
    ackIndicator: arg2 => arg('POST', `${workbenchComputerUsePath}/indicator/ack`, {
      key: arg2
    }),
    restoreHidden: () => arg('POST', `${workbenchComputerUsePath}/hidden/restore`, {})
  };
}

export function fn_appsWarnBrowser(arg, arg2 = null) {
  return arg.category === 'browser' ? arg2 && arg2 !== 'view' ? 'workbench.computerUse.apps.warn.browser' : null : arg.category === 'file_manager' ? 'workbench.computerUse.apps.warn.fileManager' : arg.broadReach ? 'workbench.computerUse.apps.broadReach' : null;
}

export function fn_computerUseIndicatorViewing(arg) {
  const active2 = arg?.active;
  return active2 ? {
    key: active2.action === 'screenshot' ? 'workbench.computerUse.indicator.viewing' : active2.action === 'open' ? 'workbench.computerUse.indicator.opening' : 'workbench.computerUse.indicator.controlling',
    params: {
      app: active2.appName
    }
  } : null;
}

export function fn_qxe(arg, arg2 = Date.now()) {
  const value = Date.parse(arg.expiresAt) - arg2;
  return Number.isFinite(value) ? Math.max(0, Math.ceil(value / 1000)) : 0;
}

export function fn_Vxe2(arg) {
  return Math.min(15000, 1000 * 2 ** Math.max(0, Math.min(arg, 4)));
}
