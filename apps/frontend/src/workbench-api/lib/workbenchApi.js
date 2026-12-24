import { apiHeaders } from "@/shared/lib/api.js";

async function workbenchRequest(method, arg, arg2) {
  const value = await fetch('/api/v1/workbench/' + arg, {
      method,
      headers: apiHeaders(),
      cache: 'no-store',
      body: arg2 === undefined ? undefined : JSON.stringify(arg2)
    }),
    value2 = await value.json();
  if (!value.ok || !value2.ok) throw Object.assign(new Error('Environment request failed'), {
    hint: value2.error?.hint,
    line: Number(value2.error?.detail) || undefined
  });
  return value2.data;
}

async function pick() {
  const value = await window.studioDesktop?.workbench?.pickFolder();
  if (value?.canceled) return null;
  if (!value?.ok) throw new Error('Folder unavailable');
  return value;
}

function fn_c(type, arg) {
  return workbenchRequest('POST', 'commands', {
    v: 1,
    commandId: crypto.randomUUID(),
    clientId: 'environment-editor',
    clientKind: 'desktop',
    type,
    ...arg
  });
}

export const const_sessionAddDirectory = {
  list: () => workbenchRequest('GET', 'environments'),
  sources: arg => workbenchRequest('GET', 'environments/sources' + (arg ? '?id=' + encodeURIComponent(arg) : '')),
  save: (arg, arg2) => workbenchRequest(arg ? 'PUT' : 'POST', 'environments' + (arg ? '/' + arg : ''), arg2),
  local: (variables, revision) => workbenchRequest('PUT', 'environments/local', {
    variables,
    revision
  }),
  remove: arg => workbenchRequest('DELETE', 'environments/' + arg),
  pick,
  async append(sessionId) {
    const value = await pick();
    return value && (await fn_c('session.add_directory', {
      sessionId,
      folderHandle: value.folderHandle
    })), !!value;
  }
};
