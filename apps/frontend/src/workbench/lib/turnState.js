

const set10 = new Set(['starting', 'running', 'stopping']);

const set11 = new Set(['error', 'max_tokens', 'max_turns', 'max_budget', 'refusal']);

const set12 = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);

function fn_ls(arg, arg2) {
  const value = Array.from(arg);
  return value.length > arg2 ? `${value.slice(0, arg2).join('')}\u2026` : arg;
}

function fn_Bn(arg) {
  return typeof arg == 'string' && arg.trim() ? arg : null;
}

function fn_X8(arg) {
  const value = arg.split(/[\\/]/).filter(Boolean);
  return value[value.length - 1] ?? arg;
}

function fn_J8(arg, arg2, arg3) {
  const value = arg2 ?? {};
  if (arg === 'Bash' || arg === 'PowerShell') {
    const value2 = fn_Bn(value.command);
    return {
      kind: 'command',
      detail: value2 ? fn_ls(value2.split(/\r?\n/)[0].trim(), 80) : null,
      count: null
    };
  }
  if (set12.has(arg)) return {
    kind: 'edit',
    detail: null,
    count: Math.max(1, arg3)
  };
  if (arg === 'Read') {
    const value2 = fn_Bn(value.file_path) ?? fn_Bn(value.path);
    return {
      kind: 'read',
      detail: value2 ? fn_ls(fn_X8(value2), 60) : null,
      count: null
    };
  }
  if (arg === 'Grep' || arg === 'Glob') {
    const value2 = fn_Bn(value.pattern) ?? fn_Bn(value.query);
    return {
      kind: 'search',
      detail: value2 ? fn_ls(value2, 60) : null,
      count: null
    };
  }
  if (arg === 'WebFetch' || arg === 'WebSearch') {
    const value2 = fn_Bn(value.url) ?? fn_Bn(value.query);
    return {
      kind: 'web',
      detail: value2 ? fn_ls(value2, 80) : null,
      count: null
    };
  }
  if (arg === 'Task' || arg === 'Agent') {
    const value2 = fn_Bn(value.description);
    return {
      kind: 'subagent',
      detail: value2 ? fn_ls(value2, 60) : null,
      count: null
    };
  }
  return {
    kind: 'tool',
    detail: fn_ls(arg.replace(/^mcp__[^_]+(?:_[^_]+)*__/, ''), 60),
    count: null
  };
}

function fn_Z8(arg, arg2, arg3 = Date.now()) {
  const transcript = arg.transcript;
  let value = null,
    value2 = -1,
    activeMs = 0;
  for (let count = 0; count < transcript.length; count++) {
    const value8 = transcript[count];
    if (value8.type === 'turn') {
      value = value8;
      value2 = count;
      activeMs += value8.durationMs ?? 0;
    }
  }
  const value3 = transcript.slice(value2 + 1),
    value4 = set10.has(arg.state);
  if (value4 || arg.state === 'waiting_approval') {
    const value8 = value3.find(item => item.type === 'user' && item.delivery === 'turn'),
      value9 = value8 ? Date.parse(value8.ts) : NaN;
    if (Number.isFinite(value9)) {
      activeMs += Math.max(0, arg3 - value9);
    }
  }
  const value5 = arg.pendingApprovals.length > 0 || arg.state === 'waiting_approval',
    value6 = arg.lastError !== null && arg.lastError.scope !== 'turn' && value3.some(item => item.type === 'error');
  let status;
  if (value5) {
    status = 'needs_you';
  } else {
    if (value4) {
      status = 'running';
    } else {
      if (arg2) {
        status = 'resolved';
      } else {
        if (arg.state === 'error' || value6 || value !== null && set11.has(value.stopReason)) {
          status = 'error';
        } else {
          if (value?.stopReason === 'interrupted') {
            status = 'stopped';
          } else {
            status = 'idle';
          }
        }
      }
    }
  }
  let activity = null;
  if (status === 'running') {
    const value8 = [...value3].reverse().find(item => item.type === 'tool' && item.parentToolUseId === null && (item.status === 'running' || item.status === 'pending_input')),
      set21 = new Set(value3.filter(item => item.type === 'tool' && item.parentToolUseId === null && set12.has(item.name)).map(item => String(item.input?.file_path ?? item.input?.notebook_path ?? item.id).toLowerCase()));
    activity = value8 ? fn_J8(value8.name, value8.input, set21.size) : {
      kind: 'working',
      detail: null,
      count: null
    };
  }
  let waitingFor = null;
  if (status === 'needs_you') {
    const value8 = arg.pendingApprovals[arg.pendingApprovals.length - 1],
      value9 = transcript.find(item => item.type === 'permission' && item.id === value8);
    waitingFor = value9 && value9.type === 'permission' ? value9.kind === 'question' || value9.kind === 'elicitation' ? 'question' : value9.kind === 'plan' ? 'plan' : 'approval' : 'approval';
  }
  const value7 = [...transcript].reverse().find(item => item.type === 'assistant' && item.parentToolUseId === null && !item.streaming && item.text.trim()),
    tasks = arg.tasks.length ? {
      done: arg.tasks.filter(task => task.status === 'completed').length,
      total: arg.tasks.length
    } : null;
  return {
    status,
    waitingFor,
    tasks,
    activity,
    activeMs,
    startedAt: transcript[0]?.ts ?? null,
    updatedAt: transcript[transcript.length - 1]?.ts ?? null,
    lastReply: value7 && value7.type === 'assistant' ? fn_ls(value7.text.replace(/\s+/g, ' ').trim(), 200) : null,
    lastTurnId: value?.id ?? null,
    lastStopReason: value?.stopReason ?? null
  };
}

export function fn_eE(arg, arg2, arg3 = Date.now()) {
  return arg2 ? {
    ...arg,
    title: arg2.title || arg.title,
    state: arg2.state,
    model: arg2.model,
    effort: arg2.effort,
    permissionMode: arg2.permissionMode,
    status: fn_Z8(arg2, arg.resolved, arg3)
  } : arg;
}

export function fn_nl(arg, arg2) {
  if (arg2 === 'all') return true;
  const value = arg.status.status === 'resolved';
  return arg2 === 'resolved' ? value : !value;
}

const const_Fi = {
  needs_you: 0,
  running: 1,
  error: 2,
  stopped: 3,
  idle: 4,
  resolved: 5
};

export function fn_ql(arg, arg2, arg3 = []) {
  const value = arg.filter(item => fn_nl(item, arg2)),
    fn = arg4 => arg4.status.updatedAt ?? arg4.updatedAt,
    fn2 = arg4 => {
      const value2 = arg3.indexOf(arg4);
      return value2 >= 0 ? value2 : Number.MAX_SAFE_INTEGER;
    },
    fn3 = (arg4, arg5) => fn2(arg4.id) - fn2(arg5.id) || const_Fi[arg4.status.status] - const_Fi[arg5.status.status] || fn(arg5).localeCompare(fn(arg4)) || arg4.id.localeCompare(arg5.id);
  return {
    open: value.filter(item => item.status.status !== 'resolved').sort(fn3),
    resolved: value.filter(item => item.status.status === 'resolved').sort((value2, value3) => (value3.resolved?.at ?? '').localeCompare(value2.resolved?.at ?? '') || value2.id.localeCompare(value3.id))
  };
}
