import { apiHeaders } from "@/shared/lib/api.js";

export function fn_sshClient(arg) {
  const fn = async arg2 => {
      const value = await arg2;
      if (!value.ok) throw Object.assign(new Error(value.error?.message ?? 'ssh request failed'), {
        error: value.error,
        fields: value.fields ?? null
      });
      return value.data;
    },
    fn2 = arg2 => encodeURIComponent(arg2);
  return {
    clientDiagnostics: () => fn(arg('GET', '/ssh/client')),
    listConnections: () => fn(arg('GET', '/ssh/connections')),
    addConnection: arg2 => fn(arg('POST', '/ssh/connections', arg2)),
    updateConnection: (arg2, arg3) => fn(arg('PATCH', `/ssh/connections/${fn2(arg2)}`, arg3)),
    deleteConnection: arg2 => fn(arg('DELETE', `/ssh/connections/${fn2(arg2)}`)),
    listEnvironments: () => fn(arg('GET', '/ssh/environments')),
    createEnvironment: arg2 => fn(arg('POST', '/ssh/environments', arg2)),
    deleteEnvironment: arg2 => fn(arg('DELETE', `/ssh/environments/${fn2(arg2)}`)),
    startAttempt: arg2 => fn(arg('POST', `/ssh/connections/${fn2(arg2)}/attempts`, {})),
    pollAttempt: (arg2, arg3) => fn(arg('GET', `/ssh/attempts/${fn2(arg2)}?after=${Math.max(0, Math.floor(arg3))}`)),
    getAttempt: arg2 => fn(arg('GET', `/ssh/attempts/${fn2(arg2)}`)),
    answerPrompt: (arg2, arg3, arg4) => fn(arg('POST', `/ssh/attempts/${fn2(arg2)}/prompts/${fn2(arg3)}`, arg4)),
    cancelAttempt: arg2 => fn(arg('POST', `/ssh/attempts/${fn2(arg2)}/cancel`, {})),
    trustNewKey: (arg2, confirmedIndependentCheck) => fn(arg('POST', `/ssh/attempts/${fn2(arg2)}/trust-new-key`, {
      confirmedIndependentCheck
    }))
  };
}

export function createWorkbenchFetch(arg = (...arg2) => globalThis.fetch(...arg2)) {
  return async (method, arg2, arg3) => {
    const value = await arg(`/api/v1/workbench${arg2}`, {
      method,
      headers: apiHeaders(arg3 !== undefined),
      ...(arg3 !== undefined ? {
        body: JSON.stringify(arg3)
      } : {})
    });
    try {
      const value2 = await value.json();
      return {
        ok: value2?.ok === true && value.ok,
        data: value2?.data,
        error: value2?.error,
        fields: value2?.fields
      };
    } catch {
      return {
        ok: false,
        error: {
          code: 'NETWORK_ERROR',
          message: String(value.status)
        }
      };
    }
  };
}
