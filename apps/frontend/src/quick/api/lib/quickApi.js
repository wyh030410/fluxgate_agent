import { ApiError, apiHeaders, request } from "@/shared/lib/api.js";
import { fn_fs2 } from "@/shared/lib/assistantStream.js";

const quickPath = '/quick';

export const quickAPI = {
  listSessions: () => request('GET', `${quickPath}/sessions`),
  createSession: (title, arg) => request('POST', `${quickPath}/sessions`, {
    ...(title ? {
      title
    } : {}),
    ...(arg?.kind ? {
      kind: arg.kind
    } : {}),
    ...(arg?.reuseEmpty ? {
      reuse_empty: true
    } : {})
  }),
  getSession: arg => request('GET', `${quickPath}/sessions/${arg}`),
  saveDraft: (arg, draft) => request('PUT', `${quickPath}/sessions/${arg}/draft`, {
    draft
  }),
  submitWorkflowRun: (arg, arg2) => request('POST', `${quickPath}/sessions/${arg}/workflow-run`, arg2),
  cancelWorkflowRun: (arg, arg2) => request('POST', `${quickPath}/sessions/${arg}/workflow-run/${encodeURIComponent(arg2)}/cancel`),
  rerunWorkflowMessage: arg => request('POST', `${quickPath}/messages/${arg}/workflow-rerun`),
  renameSession: (arg, title) => request('PUT', `${quickPath}/sessions/${arg}`, {
    title
  }),
  deleteSession: arg => request('DELETE', `${quickPath}/sessions/${arg}`),
  async streamChat(arg, text, arg2, signal, arg3) {
    const value = await fetch(`/api/v1/quick/sessions/${arg}/chat`, {
      method: 'POST',
      headers: apiHeaders(true),
      body: JSON.stringify({
        text,
        ...(arg3?.configId ? {
          config_id: arg3.configId
        } : {}),
        ...(arg3?.model ? {
          model: arg3.model
        } : {}),
        ...(arg3?.reasoningEffort ? {
          reasoning_effort: arg3.reasoningEffort
        } : {})
      }),
      signal
    });
    if (!value.ok) {
      let value5 = {};
      try {
        value5 = await value.json();
      } catch {}
      throw new ApiError(value5?.message || `${value.status}`, value.status, value5 && typeof value5 == 'object' ? value5 : {});
    }
    if (!value.body) throw new Error('No response body');
    const reader = value.body.getReader(),
      textDecoder = new TextDecoder();
    let value2 = '',
      value3 = 'message',
      value4 = null;
    try {
      for (;;) {
        const {
          done,
          value: value5
        } = await reader.read();
        if (done) break;
        value2 += textDecoder.decode(value5, {
          stream: true
        });
        const value6 = value2.split(`
`);
        value2 = value6.pop() ?? '';
        for (const item of value6) if (item.startsWith('event: ')) {
          value3 = item.slice(7).trim();
        } else if (item.startsWith('data: ')) {
          const value7 = item.slice(6);
          if (arg2(value3, value7), value3 === 'done') try {
            value4 = JSON.parse(value7);
          } catch {}
          value3 = 'message';
        }
      }
    } finally {
      reader.releaseLock();
    }
    return value4 ?? {
      message_id: 0
    };
  },
  generateMedia: (arg, arg2) => request('POST', `${quickPath}/sessions/${arg}/media`, arg2),
  streamPolish: (mode, text, arg, signal) => fn_fs2(`${quickPath}/polish`, {
    method: 'POST',
    body: {
      mode,
      text
    },
    signal,
    ...(arg || {})
  }),
  setFavorite: (arg, favorite) => request('POST', `${quickPath}/messages/${arg}/favorite`, {
    favorite
  }),
  getMediaFilePath: arg => request('GET', `${quickPath}/messages/${arg}/file`),
  exportMedia: (arg, message_ids, target_dir) => request('POST', `${quickPath}/sessions/${arg}/export`, {
    message_ids,
    target_dir
  }),
  getProgress: arg => request('GET', `${quickPath}/sessions/${arg}/progress`)
};
