import { createWorkbenchFetch } from "@/ssh/lib/sshApi.js";

export function fn_sshProvision(arg = createWorkbenchFetch()) {
  return async (arg2, arg3, arg4) => {
    const value = await arg(arg2, '/ssh/provision/' + arg3, arg4);
    if (!value.ok) throw new Error(value.error?.message);
    return value.data;
  };
}

export async function fn_qi2(arg, dialogOpen, previousEnvironmentId, arg2 = fn_sshProvision()) {
  if (typeof arg != 'string' && arg.status === 'blocked') return arg;
  if (dialogOpen) return {
    status: 'blocked',
    blockedReason: 'dialog_open'
  };
  if (typeof arg != 'string' && arg.proposalId) return arg;
  let url = arg;
  if (typeof arg != 'string') {
    const uRLSearchParams = new URLSearchParams(),
      proposed = arg.proposed ?? arg;
    if (proposed.sshHost) {
      uRLSearchParams.set('ssh_host', proposed.sshHost);
    }
    if (proposed.sshPort != null) {
      uRLSearchParams.set('ssh_port', String(proposed.sshPort));
    }
    if (proposed.sshFolder) {
      uRLSearchParams.set('ssh_folder', proposed.sshFolder);
    }
    if (arg.promptDraft != null) {
      uRLSearchParams.set('q', arg.promptDraft);
    }
    url = 'fluxgate://code/new?' + uRLSearchParams;
  }
  return arg2('POST', 'deeplink/prepare', {
    url,
    dialogOpen,
    previousEnvironmentId
  });
}

const workbenchChatErrorHintsText = 'workbenchChat.errorHints.';

const const_hn = ['ssh_terminal_'];

export function fn_mn(arg, arg2) {
  if (!arg) return null;
  const value = workbenchChatErrorHintsText + arg;
  if (arg2(value)) return value;
  const value2 = const_hn.find(item => arg.startsWith(item));
  if (!value2) return null;
  const value3 = workbenchChatErrorHintsText + value2.slice(0, -1);
  return arg2(value3) ? value3 : null;
}

export function fn_vn(arg, arg2, arg3) {
  const value = fn_mn(arg, arg3);
  return value ? arg2(value) : null;
}
