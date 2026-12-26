

const const_xi3 = Object.freeze({
  status: 'idle',
  error: null,
  destinations: []
});

function fn_B2(arg) {
  if (!arg || typeof arg != 'object') return null;
  const value = arg;
  if (value.source !== 'engine_report' || !Array.isArray(value.categories)) return null;
  const fn = arg2 => typeof arg2 == 'number' && Number.isFinite(arg2) && arg2 >= 0 ? arg2 : null,
    categories = value.categories.filter(category => !!category && typeof category == 'object' && typeof category.name == 'string' && fn(category.tokens) !== null).map(item => ({ ...item }));
  return {
    usedTokens: fn(value.usedTokens),
    contextWindow: fn(value.contextWindow),
    percent: fn(value.percent),
    categories,
    source: 'engine_report',
    autoCompact: value.autoCompact ?? null,
    compactAt: fn(value.compactAt),
    groups: Array.isArray(value.groups) ? value.groups : [],
    compaction: 'idle'
  };
}

export function fn_contextUsage(arg) {
  const timeoutMs = arg.timeoutMs ?? 30000,
    timers = arg.timers ?? {
      set: (arg2, arg3) => setTimeout(arg2, arg3),
      clear: arg2 => clearTimeout(arg2)
    },
    map2 = new Map(),
    map3 = new Map(),
    map4 = new Map(),
    set21 = new Set();
  let value = false;
  function fn(arg2, arg3) {
    map3.set(arg2, arg3);
    for (const item of set21) try {
      item(arg2, arg3);
    } catch {}
  }
  function fn2(arg2, arg3, arg4) {
    if (map2.get(arg2) === arg3) {
      map2.delete(arg2);
      timers.clear(arg3.timer);
      if ('report' in arg4) {
        map4.set(arg2, arg4.report);
        fn(arg2, const_xi3);
        arg3.resolve(arg4.report);
      } else {
        fn(arg2, {
          status: 'error',
          error: arg4.error,
          destinations: []
        });
        arg3.reject(new Error(arg4.error));
      }
    }
  }
  function request(arg2) {
    if (value) return Promise.reject(new Error('disposed'));
    const value2 = map2.get(arg2.sessionId);
    // A new threshold needs a report of its own, from an engine that knows it.
    if (value2 && arg2.destination === 'threshold') {
      const after = value2.promise.catch(() => {}).then(() => request(arg2));
      after.catch(() => {});
      return after;
    }
    if (value2) return value2.destinations.add(arg2.destination), typeof arg2.afterSeq == 'number' && (value2.afterSeq = Math.max(value2.afterSeq, arg2.afterSeq)), fn(arg2.sessionId, {
      status: 'loading',
      error: null,
      destinations: [...value2.destinations]
    }), value2.promise;
    let resolve, reject;
    const promise = new Promise((resolve2, reject2) => {
      resolve = resolve2;
      reject = reject2;
    });
    promise.catch(() => {});
    const value3 = {
      destinations: new Set([arg2.destination]),
      afterSeq: typeof arg2.afterSeq == 'number' ? arg2.afterSeq : -1,
      promise,
      resolve,
      reject,
      timer: null
    };
    map2.set(arg2.sessionId, value3);
    value3.timer = timers.set(() => fn2(arg2.sessionId, value3, {
      error: 'timeout'
    }), timeoutMs);
    fn(arg2.sessionId, {
      status: 'loading',
      error: null,
      destinations: [arg2.destination]
    });
    let value4;
    try {
      value4 = Promise.resolve(arg.send(arg2.sessionId, arg2.destination));
    } catch (error) {
      value4 = Promise.reject(error);
    }
    return value4.then(result => {
      if (result) {
        if (result.seq === null) {
          // No engine runs, so no report will come. The last one counts, marked as such; without one, say so now.
          fn2(arg2.sessionId, value3, result.stored ? {
            report: {
              sessionId: arg2.sessionId,
              context: { ...result.stored, stale: true },
              seq: null
            }
          } : {
            error: 'engine_not_running'
          });
          return;
        }
        if (typeof result.seq == 'number') {
          value3.afterSeq = Math.max(value3.afterSeq, result.seq - 1);
        }
        if (result.context && result.context.source === 'engine_report') {
          fn2(arg2.sessionId, value3, {
            report: {
              sessionId: arg2.sessionId,
              context: result.context,
              seq: typeof result.seq == 'number' ? result.seq : null
            }
          });
        }
      }
    }, result => {
      fn2(arg2.sessionId, value3, {
        error: result instanceof Error && result.message ? result.message : String(result ?? 'request_failed')
      });
    }), promise;
  }
  return {
    request,
    handleEvents(sessionId, arg2) {
      const value2 = map2.get(sessionId);
      if (value2) for (const item of arg2) {
        if (!item || typeof item != 'object') continue;
        const value3 = item;
        if (value3.kind !== 'context.usage' || value3.sessionId !== undefined && value3.sessionId !== sessionId) continue;
        const seq = typeof value3.seq == 'number' ? value3.seq : null;
        if (seq !== null && seq <= value2.afterSeq) continue;
        const context = fn_B2(value3.payload);
        if (context) {
          fn2(sessionId, value2, {
            report: {
              sessionId,
              context,
              seq
            }
          });
          return;
        }
      }
    },
    state: arg2 => map3.get(arg2) ?? const_xi3,
    lastReport: arg2 => map4.get(arg2) ?? null,
    subscribe(arg2) {
      return set21.add(arg2), () => {
        set21.delete(arg2);
      };
    },
    dispose() {
      value = true;
      for (const [item, item2] of [...map2]) {
        map2.delete(item);
        timers.clear(item2.timer);
        item2.reject(new Error('disposed'));
      }
      map3.clear();
      map4.clear();
      set21.clear();
    }
  };
}

const fluxgatePreviewText = 'fluxgate-preview';

const const_q2 = {
  '.html': {
    kind: 'html',
    mimeType: 'text/html; charset=utf-8'
  },
  '.htm': {
    kind: 'html',
    mimeType: 'text/html; charset=utf-8'
  },
  '.pdf': {
    kind: 'pdf',
    mimeType: 'application/pdf'
  },
  '.png': {
    kind: 'image',
    mimeType: 'image/png'
  },
  '.jpg': {
    kind: 'image',
    mimeType: 'image/jpeg'
  },
  '.jpeg': {
    kind: 'image',
    mimeType: 'image/jpeg'
  },
  '.gif': {
    kind: 'image',
    mimeType: 'image/gif'
  },
  '.webp': {
    kind: 'image',
    mimeType: 'image/webp'
  },
  '.svg': {
    kind: 'image',
    mimeType: 'image/svg+xml; charset=utf-8'
  },
  '.bmp': {
    kind: 'image',
    mimeType: 'image/bmp'
  },
  '.ico': {
    kind: 'image',
    mimeType: 'image/x-icon'
  },
  '.avif': {
    kind: 'image',
    mimeType: 'image/avif'
  },
  '.mp4': {
    kind: 'video',
    mimeType: 'video/mp4'
  },
  '.m4v': {
    kind: 'video',
    mimeType: 'video/mp4'
  },
  '.webm': {
    kind: 'video',
    mimeType: 'video/webm'
  },
  '.ogg': {
    kind: 'video',
    mimeType: 'video/ogg'
  },
  '.ogv': {
    kind: 'video',
    mimeType: 'video/ogg'
  },
  '.mov': {
    kind: 'video',
    mimeType: 'video/quicktime'
  }
};

export function fn_W2(arg) {
  if (typeof arg != 'string' || !arg.trim()) return null;
  const value = arg.trim().replace(/\\/g, '/').replace(/[?#].*$/, '').split('/').filter(Boolean),
    fileName = value[value.length - 1] ?? '',
    value2 = fileName.lastIndexOf('.');
  if (value2 <= 0) return null;
  const lowerCase = fileName.slice(value2).toLowerCase(),
    value3 = const_q2[lowerCase];
  return value3 ? {
    kind: value3.kind,
    mimeType: value3.mimeType,
    ext: lowerCase,
    fileName
  } : null;
}

function fn_Ci2(arg) {
  const value = arg.toLowerCase().split('/').filter(Boolean);
  if (value.some(item => item === '.git' || item === '.claude' || item === '.env' || item.startsWith('.env.'))) return true;
  const value2 = value[value.length - 1] ?? '';
  return value2 === '.mcp.json' || value2.endsWith('.map');
}

function fn_Si2(arg, arg2) {
  const value = arg.replace(/\\/g, '/').replace(/\/+$/, '');
  return arg2 ? value.toLowerCase() : value;
}

export function fn_S4(arg, arg2, arg3 = {}) {
  if (typeof arg != 'string' || typeof arg2 != 'string') return {
    ok: false,
    error: 'LOAD_FAILED'
  };
  const value = arg.trim(),
    value2 = arg2.trim();
  if (!value || !value2) return {
    ok: false,
    error: 'NOT_FOUND'
  };
  if (value.includes('\0') || value2.includes('\0') || /[\x00-\x1f]/.test(value) || /[\x00-\x1f]/.test(value2) || /^(?:\\\\|\/\/)/.test(value) || /^(?:\\\\|\/\/)/.test(value2)) return {
    ok: false,
    error: 'WORKSPACE_PATH_OUTSIDE'
  };
  const caseInsensitive = arg3.caseInsensitive ?? /^[A-Za-z]:/.test(value);
  if (!(value2.startsWith('/') || /^[A-Za-z]:[\\/]/.test(value2))) {
    const value8 = value2.split(/[/\\]+/).filter(item => item.length > 0 && item !== '.');
    if (value8.length === 0) return {
      ok: false,
      error: 'NOT_A_FILE'
    };
    if (value8.includes('..') || value8.some(item => item.includes(':'))) return {
      ok: false,
      error: 'WORKSPACE_PATH_OUTSIDE'
    };
    const relativePath2 = value8.join('/');
    return fn_Ci2(relativePath2) ? {
      ok: false,
      error: 'FORBIDDEN'
    } : {
      ok: true,
      relativePath: relativePath2
    };
  }
  if (value2.split(/[/\\]+/).filter(Boolean).includes('..')) return {
    ok: false,
    error: 'WORKSPACE_PATH_OUTSIDE'
  };
  const value3 = fn_Si2(value, caseInsensitive),
    value4 = fn_Si2(value2, caseInsensitive);
  if (value4 === value3) return {
    ok: false,
    error: 'NOT_A_FILE'
  };
  if (!value4.startsWith(`${value3}/`)) return {
    ok: false,
    error: 'WORKSPACE_PATH_OUTSIDE'
  };
  const value5 = value2.replace(/\\/g, '/').replace(/\/+$/, ''),
    value6 = value.replace(/\\/g, '/').replace(/\/+$/, ''),
    value7 = value5.slice(value6.length).replace(/^\/+/, '').split('/').filter(item => item.length > 0 && item !== '.');
  if (value7.length === 0 || value7.includes('..')) return {
    ok: false,
    error: 'WORKSPACE_PATH_OUTSIDE'
  };
  const relativePath = value7.join('/');
  return fn_Ci2(relativePath) ? {
    ok: false,
    error: 'FORBIDDEN'
  } : {
    ok: true,
    relativePath
  };
}

export function fn_apiV1(arg, arg2) {
  if (typeof arg != 'string' || !arg || arg.startsWith('/api/') || arg.includes('/api/v1/') || arg2 && arg2.length >= 8 && arg.includes(arg2)) return false;
  if (arg.startsWith('blob:')) return !/[?&](?:token|api[_-]?token|studio[_-]?token|x-studio-token)=/i.test(arg);
  try {
    const uRL = new URL(arg);
    if (uRL.protocol !== `${fluxgatePreviewText}:` || uRL.username || uRL.password || !/^[0-9a-f]{48}$/.test(uRL.host)) return false;
    for (const item of uRL.searchParams.keys()) if (/^(?:token|api[_-]?token|studio[_-]?token|x-studio-token|auth|secret|key)$/i.test(item)) return false;
    return true;
  } catch {
    return false;
  }
}
