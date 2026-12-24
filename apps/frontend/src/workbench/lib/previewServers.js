

const const_Zl = 3000;

export const workbenchPreviewServersText = 'workbench.previewServers';

function fn_mh(arg) {
  return arg.program ? ['node', arg.program, ...(arg.args ?? [])].join(' ') : arg.runtimeExecutable ? [arg.runtimeExecutable, ...(arg.runtimeArgs ?? [])].join(' ') : arg.url ?? '';
}

function fn_bh(arg) {
  try {
    const lowerCase = new URL(arg).hostname.toLowerCase();
    return lowerCase === 'localhost' || lowerCase.endsWith('.localhost') || lowerCase === '127.0.0.1' || lowerCase === '[::1]';
  } catch {
    return false;
  }
}

export function fn_p4(arg) {
  return arg.line ? `${arg.line}:${arg.column ?? 1}` : null;
}

export function fn_wh(arg) {
  return arg.issues.filter(issue => issue.configIndex === null);
}

export function fn_h4(arg, arg2) {
  const list = [],
    map2 = new Map(arg2.map(item => [item.name, item])),
    set21 = new Set(),
    value = !!arg && (!arg.syntaxOk || fn_wh(arg).some(item => item.severity === 'error'));
  for (const configuration of arg?.configurations ?? []) {
    const name = configuration.name ?? `#${configuration.index + 1}`;
    if (set21.has(name)) continue;
    set21.add(name);
    const value2 = arg.issues.filter(issue => issue.configIndex === configuration.index),
      value3 = value || value2.some(item => item.severity === 'error') || !configuration.name;
    list.push(fn_ei(name, fn_mh(configuration), configuration, map2.get(name) ?? null, value2, value3));
  }
  for (const item of arg2) {
    if (!set21.has(item.name)) {
      set21.add(item.name);
      list.push(fn_ei(item.name, item.command ?? item.url ?? '', null, item, [], true));
    }
  }
  return list;
}

function fn_ei(name, command, arg, arg2, issues, arg3) {
  const status = arg2?.status ?? 'idle',
    canStop = status === 'running' || status === 'starting',
    url = arg2?.url ?? arg?.url ?? (arg && (arg.runtimeExecutable || arg.program) ? `http://localhost:${arg.port ?? const_Zl}` : null),
    port = arg2?.port ?? arg?.port ?? (arg?.url ? null : const_Zl);
  let portNote = null;
  if (arg2?.portReassigned && arg2.preferredPort && arg2.port) {
    portNote = {
      key: `${workbenchPreviewServersText}.port.moved`,
      params: {
        from: arg2.preferredPort,
        to: arg2.port
      }
    };
  } else {
    if (arg2?.portStillInUse && arg2.port) {
      portNote = {
        key: `${workbenchPreviewServersText}.port.stillInUse`,
        params: {
          port: arg2.port
        }
      };
    }
  }
  const value = status === 'failed' ? arg2?.error ?? null : null;
  return {
    name,
    command,
    status,
    url,
    port,
    portNote,
    errorKey: value ? `${workbenchPreviewServersText}.error.${value.code}` : null,
    errorDetail: value?.message ?? null,
    errorHint: value?.hint ?? null,
    issues,
    attached: !!(arg2?.attached ?? (arg && arg.url && !arg.runtimeExecutable && !arg.program)),
    external: !!url && !fn_bh(url),
    secretWarning: issues.some(issue => issue.code === 'env_secret'),
    canStart: !canStop && !arg3,
    canStop,
    canOpen: status === 'running' && !!url
  };
}

export function fn_m4(arg) {
  const running = arg.filter(item => item.status === 'running' || item.status === 'starting').length;
  return {
    running,
    failed: arg.filter(item => item.status === 'failed').length,
    canStopAll: running > 0
  };
}

export function fn_b4(arg, arg2) {
  const value = arg.find(item => item.serverId === arg2.serverId),
    value2 = {
      ...(value ?? {}),
      serverId: arg2.serverId,
      name: arg2.name ?? value?.name ?? arg2.serverId,
      status: arg2.status,
      url: arg2.url,
      port: arg2.port,
      command: arg2.command,
      source: arg2.source,
      exitCode: arg2.exitCode,
      ...(arg2.preferredPort !== undefined ? {
        preferredPort: arg2.preferredPort,
        portReassigned: !!(arg2.preferredPort && arg2.port && arg2.preferredPort !== arg2.port)
      } : {}),
      ...(arg2.attached !== undefined ? {
        attached: arg2.attached
      } : {}),
      error: arg2.error !== undefined ? arg2.error : arg2.status === 'failed' ? value?.error ?? null : null
    };
  return [...arg.filter(item => item.serverId !== arg2.serverId), value2];
}

export function fn_w4(arg) {
  return arg ? arg.exists ? arg.syntaxOk ? arg.configurations.length === 0 ? `${workbenchPreviewServersText}.empty.noConfigurations` : null : `${workbenchPreviewServersText}.empty.invalidFile` : `${workbenchPreviewServersText}.empty.noFile` : null;
}

export function fn_k4(arg) {
  return `${workbenchPreviewServersText}.issue.${arg}`;
}

export function fn_g4(arg, arg2, arg3) {
  return arg2 ? `${workbenchPreviewServersText}.detect.written` : arg3 === 'exists' ? `${workbenchPreviewServersText}.detect.exists` : arg === 'parent_folder' ? `${workbenchPreviewServersText}.detect.parentFolder` : `${workbenchPreviewServersText}.detect.none`;
}

const const_kh = 5;

export function elementRefKey(arg) {
  return `${arg.tabId}\0${arg.documentToken}\0${arg.selector}`;
}

export function fn_gh(arg, arg2) {
  const value = elementRefKey(arg2);
  return arg.some(item => elementRefKey(item) === value) ? {
    list: [...arg],
    added: false,
    limit: false
  } : arg.length >= const_kh ? {
    list: [...arg],
    added: false,
    limit: true
  } : {
    list: [...arg, arg2],
    added: true,
    limit: false
  };
}

export function fn_ti(arg, arg2) {
  return arg.filter(item => elementRefKey(item) !== arg2);
}

export function fn_Nr(arg) {
  const value = arg.attributes?.id ? `#${arg.attributes.id}` : '',
    value2 = !value && arg.attributes?.class ? `.${arg.attributes.class.trim().split(/\s+/)[0]}` : '',
    value3 = (arg.text ?? '').replace(/\s+/g, ' ').trim(),
    value4 = value3.length > 40 ? `${value3.slice(0, 39)}\u2026` : value3,
    value5 = `${arg.tagName || 'element'}${value}${value2}`;
  return value4 ? `${value5} "${value4}"` : value5;
}

function fn_ni(arg) {
  return arg.map((item, index) => [`[Selected element ${index + 1}] ${fn_Nr(item)} on ${item.url}`, `selector: ${item.selector}`, item.html ? `html: ${item.html}` : null].filter(Boolean).join(`
`)).join(`

`);
}

function fn_yh(arg, arg2) {
  if (arg2.length === 0) return arg;
  const value = arg.trimEnd();
  return value ? `${value}

${fn_ni(arg2)}` : fn_ni(arg2);
}

export async function fn__h(arg, arg2, arg3) {
  const stale = [];
  for (const item of arg2) {
    let value;
    try {
      value = await arg3(item);
    } catch {
      value = {
        ok: false,
        error: 'UNAVAILABLE'
      };
    }
    if (value.ok) {
      if (!value.valid) {
        stale.push({
          ref: item,
          reason: value.reason
        });
      }
    } else {
      stale.push({
        ref: item,
        reason: 'unavailable'
      });
    }
  }
  return stale.length > 0 ? {
    ok: false,
    stale
  } : {
    ok: true,
    text: fn_yh(arg, arg2)
  };
}

export function fn_previewServersElementRefStaleNavigated(arg) {
  switch (arg) {
    case 'navigated':
      return 'workbench.previewServers.elementRef.staleNavigated';
    case 'missing':
      return 'workbench.previewServers.elementRef.staleMissing';
    case 'tab_closed':
      return 'workbench.previewServers.elementRef.staleClosed';
    default:
      return 'workbench.previewServers.elementRef.stale';
  }
}

export const ELEMENT_PICKING = Symbol('workbench-element-picking');
