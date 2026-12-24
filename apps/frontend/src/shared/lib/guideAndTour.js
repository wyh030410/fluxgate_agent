export async function fn_commands(arg, type, arg2) {
  const value = {
      type,
      ...arg2
    },
    value2 = await arg.command(value);
  if (value2.ok) return value2;
  if (value2.error.code === 'INVALID_COMMAND' && (type === 'session.set_collab_config' || type === 'collab.defaults.set')) {
    const value3 = type === 'session.set_collab_config' ? arg2.config.members : arg2.defaults.members;
    if ((Array.isArray(value3) ? value3.filter(item => item.role === 'worker').length : 0) > 3) try {
      const value4 = {
          ...value,
          v: 1,
          commandId: arg.api.newCommandId(),
          clientId: 'collab-ui',
          clientKind: 'desktop'
        },
        value5 = await arg.api.post('/commands', value4);
      return value5 && typeof value5 == 'object' ? {
        ok: true,
        ...value5
      } : {
        ok: true
      };
    } catch {
      return value2;
    }
  }
  return value2;
}

export class Class_cn extends Error {
  reason;
  constructor(reason2) {
    super(reason2);
    this.reason = reason2;
  }
}

export function fn_workbenchSupport(arg) {
  const fetch3 = arg.fetch ?? globalThis.fetch,
    fn = async (arg2, arg3) => {
      const XStudioToken = arg.apiToken();
      if (!XStudioToken) throw new Class_cn('unavailable');
      const value = await fetch3(`/api/v1/workbench/support/${arg2}`, {
        method: arg3 === undefined ? 'GET' : 'POST',
        headers: {
          'X-Studio-Token': XStudioToken,
          ...(arg3 === undefined ? {} : {
            'Content-Type': 'application/json'
          })
        },
        ...(arg3 === undefined ? {} : {
          body: JSON.stringify(arg3)
        }),
        credentials: 'same-origin',
        redirect: 'error'
      });
      if (!value.ok) {
        let error2 = '';
        try {
          error2 = (await value.json()).error;
        } catch {}
        throw new Class_cn(error2 === 'preview_expired' ? 'preview_expired' : 'unavailable');
      }
      return value;
    },
    fn2 = async (arg2, arg3) => {
      const value = await (await fn(arg2, arg3)).json();
      if (value?.ok !== true || !value.data) throw new Class_cn('unavailable');
      return value.data;
    };
  return {
    overview: () => fn2('overview'),
    async appVersion() {
      const value = arg.bridge ? (await arg.bridge.getAppInfo()).version : (await fn2('overview')).applicationVersion;
      if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(value)) throw new Class_cn('unavailable');
      return value;
    },
    updatePolicy: arg.updatePolicy,
    async checkUpdate() {
      const value = arg.updatePolicy();
      if (value.disabled) throw new Class_cn(value.reason === 'administrator' ? 'administrator' : 'unavailable');
      if (!arg.bridge) throw new Class_cn('unavailable');
      if ((await arg.bridge.getUpdateState()).disabled) throw new Class_cn('unavailable');
      const value2 = arg.updatePolicy();
      if (value2.disabled) throw new Class_cn(value2.reason === 'administrator' ? 'administrator' : 'unavailable');
      const value3 = await arg.bridge.checkUpdate();
      return {
        status: value3.status,
        currentVersion: value3.currentVersion,
        latestVersion: value3.latestVersion,
        disabled: value3.disabled,
        ...(typeof value3.error == 'string' && value3.error.trim() ? {
          error: value3.error
        } : {})
      };
    },
    async copy(arg2) {
      try {
        await (arg.copy ?? (arg3 => navigator.clipboard.writeText(arg3)))(arg2);
      } catch {
        throw new Class_cn('copy_failed');
      }
    },
    async revealLogs() {
      if (!arg.revealLogs) throw new Class_cn('unavailable');
      try {
        const value = await arg.revealLogs();
        if (!value?.ok) throw new Class_cn('unavailable');
        return value;
      } catch {
        throw new Class_cn('unavailable');
      }
    },
    previewReport: logs => fn2('preview', {
      logs
    }),
    async exportZip(previewId, arg2) {
      if (!arg2) throw new Class_cn('review_required');
      const value = await fn('export', {
        previewId,
        reviewed: true
      });
      if (!(value.headers.get('content-type') ?? '').startsWith('application/zip')) throw new Class_cn('unavailable');
      const value2 = /filename="([^"]+)"/.exec(value.headers.get('content-disposition') ?? '')?.[1],
        filename = value2 && /^fluxgate-support-[0-9TZ.-]+\.zip$/.test(value2) ? value2 : 'fluxgate-support.zip';
      return {
        blob: await value.blob(),
        filename
      };
    },
    saveZip: arg.saveZip ?? (async arg2 => {
      const objectURL = URL.createObjectURL(arg2.blob),
        element = document.createElement('a');
      element.href = objectURL;
      element.download = arg2.filename;
      element.hidden = true;
      document.body.append(element);
      try {
        element.click();
      } finally {
        element.remove();
        setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
      }
    }),
    diagnose: () => fn2('network', {}),
    openFluxgateSupport: arg.openFluxgateSupport
  };
}
