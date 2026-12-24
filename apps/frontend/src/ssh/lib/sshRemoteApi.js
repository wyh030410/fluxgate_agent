import { createWorkbenchFetch } from "@/ssh/lib/sshApi.js";

function fn_sshRemoteLayout(arg) {
  const fn = async arg2 => {
      const value = await arg2;
      if (!value.ok) throw Object.assign(new Error(value.error?.message ?? 'ssh remote request failed'), {
        error: value.error
      });
      return value.data;
    },
    fn2 = arg2 => encodeURIComponent(arg2),
    fn3 = arg2 => encodeURIComponent(arg2);
  return {
    layout: () => fn(arg('GET', '/ssh/remote/layout')),
    host: arg2 => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}`)),
    pollHost: (arg2, arg3) => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}?after=${Math.max(0, Math.floor(arg3))}`)),
    retry: arg2 => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/retry`, {})),
    setAutoReconnect: (arg2, enabled) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/auto-reconnect`, {
      enabled
    })),
    answerPrompt: (arg2, arg3, arg4) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/prompts/${fn2(arg3)}`, arg4)),
    processes: arg2 => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}/processes`)),
    cleanup: (arg2, removeFolder) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/cleanup`, {
      removeFolder
    })),
    logs: arg2 => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}/logs`)),
    downloadLog: (arg2, which) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/logs/download`, {
      which,
      confirmed: true
    })),
    attribution: arg2 => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}/attribution`)),
    skills: arg2 => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}/skills`)),
    syncSkills: (arg2, authMode, approved) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/skills/sync`, {
      authMode,
      approved
    })),
    plugins: arg2 => fn(arg('GET', `/ssh/remote/hosts/${fn2(arg2)}/plugins`)),
    installPlugin: (arg2, arg3) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/plugins`, arg3)),
    setPluginEnabled: (arg2, arg3, enabled) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/plugins/${fn2(arg3)}/enabled`, {
      enabled
    })),
    removePlugin: (arg2, arg3) => fn(arg('DELETE', `/ssh/remote/hosts/${fn2(arg2)}/plugins/${fn2(arg3)}`)),
    worktreeLocation: (arg2, projectRoot, approvedRemoteSetting) => fn(arg('POST', `/ssh/remote/hosts/${fn2(arg2)}/worktree-location`, {
      projectRoot,
      approvedRemoteSetting
    })),
    retryHeld: (arg2, messageId) => fn(arg('POST', `/ssh/remote/sessions/${fn2(arg2)}/held/retry`, {
      messageId
    })),
    capabilities: (arg2, arg3) => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/capabilities${arg3 ? '?worktree=1' : ''}`)),
    longTaskCheck: arg2 => fn(arg('POST', `/ssh/remote/environments/${fn2(arg2)}/long-task-check`, {})),
    files: (arg2, arg3 = '', arg4 = false) => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/files?path=${fn3(arg3)}${arg4 ? '&recursive=1' : ''}`)),
    file: (arg2, arg3) => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/file?path=${fn3(arg3)}`)),
    preview: (arg2, arg3, arg4 = false) => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/preview?path=${fn3(arg3)}${arg4 ? '&scripts=1' : ''}`)),
    exportFile: (arg2, arg3) => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/export?path=${fn3(arg3)}`)),
    mcp: arg2 => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/mcp`)),
    terminal: arg2 => fn(arg('GET', `/ssh/remote/environments/${fn2(arg2)}/terminal`))
  };
}

export const const_ce = fn_sshRemoteLayout(createWorkbenchFetch());

export function fn_ed(arg, arg2) {
  const value = arg2?.replace(/\/+$/, '');
  return value && arg.startsWith(value + '/') ? arg.slice(value.length + 1) : arg;
}

export function downloadBlob(arg, arg2) {
  const objectURL = URL.createObjectURL(arg),
    element = document.createElement('a');
  element.href = objectURL;
  element.download = arg2.split(/[\\/]/).pop() || 'download';
  element.click();
  setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
}
