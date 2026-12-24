import { request } from "@/shared/lib/api.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_projects } from "@/shared/lib/workbenchSettings.js";
import { useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";

const workbenchOrchestratorPath = '/workbench/orchestrator';

export function fn_taskStart(arg) {
  const newId = arg.newId ?? (() => globalThis.crypto.randomUUID()),
    fn = arg2 => arg.request('POST', `${workbenchOrchestratorPath}/commands`, {
      ...arg2,
      commandId: newId(),
      clientId: arg.clientId,
      clientKind: arg.clientKind ?? 'desktop'
    });
  return {
    cards: arg2 => arg.request('GET', `${workbenchOrchestratorPath}/sessions/${encodeURIComponent(arg2)}`),
    start: (proposalId, options) => fn({
      type: 'task.start',
      proposalId,
      ...(options ? {
        options
      } : {})
    }),
    startAll: (groupId, options) => fn({
      type: 'task.start_all',
      groupId,
      ...(options ? {
        options
      } : {})
    }),
    doHere: proposalId => fn({
      type: 'task.do_here',
      proposalId
    }),
    dismiss: proposalId => fn({
      type: 'task.dismiss',
      proposalId
    }),
    release: messageId => fn({
      type: 'message.release',
      messageId
    }),
    discard: messageId => fn({
      type: 'message.discard',
      messageId
    }),
    setInbound: (sessionId, policy) => fn({
      type: 'inbound.set',
      sessionId,
      policy
    })
  };
}

export const const_Qr = Symbol('workbench-project-lead-source');

let const_Ct = null;

function fn_It() {
  return const_Ct ??= `win-${globalThis.crypto.randomUUID()}`, const_Ct;
}

export function fn_qr() {
  const workbenchHost = useWorkbenchHost(),
    transcriptViewMode = useTranscriptViewMode(workbenchHost),
    request2 = (arg, arg2, arg3) => request(arg, arg2, arg3),
    value = fn_taskStart({
      request: request2,
      clientId: fn_It()
    }),
    workbench = globalThis.window?.studioDesktop?.workbench;
  return {
    pickFolder: workbench?.pickFolder ? async () => {
      const value2 = await workbench.pickFolder();
      if (!value2.ok && !value2.canceled) throw new Error(value2.error);
      return value2.folderHandle ?? null;
    } : undefined,
    sessionState: arg => workbenchHost.sessionState(arg),
    sessionTitle: arg => workbenchHost.sessions.value.find(session => session.id === arg)?.title || null,
    command: (arg, arg2) => workbenchHost.command(arg, arg2),
    lead: fn_projects({
      request: request2,
      clientId: fn_It()
    }),
    releaseMessage: arg => value.release(arg),
    draftOf: arg => transcriptViewMode.draftOf(arg),
    transcriptMode: () => transcriptViewMode.transcriptMode.value,
    upload: (arg, arg2) => workbenchHost.api.uploadAttachment(arg, arg2),
    listFiles: arg => workbenchHost.api.listFiles(arg, {
      recursive: true,
      limit: 2000
    }),
    searchFiles: (arg, arg2, arg3) => workbenchHost.api.searchFiles(arg, arg2, arg3),
    now: () => Date.now()
  };
}
