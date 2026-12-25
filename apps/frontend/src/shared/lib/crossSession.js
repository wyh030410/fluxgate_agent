import { pageTool } from "@/workbench/lib/pageTools.ts";
import { const_a1, fn_uF } from "@/shared/lib/orchestratorState.js";

export function fn_E2e(arg) {
  return arg.map(item => ({
    id: item.childSessionId,
    title: item.title,
    href: item.href,
    dot: const_a1[item.state] ?? 'idle'
  }));
}

export function fn_A2e(arg, arg2) {
  return {
    model: arg.options.model !== undefined ? arg.options.model ?? null : arg2.model,
    effort: arg.options.effort !== undefined ? arg.options.effort ?? null : arg2.effort,
    permissionMode: arg.options.permissionMode ?? arg2.permissionMode,
    worktree: arg.options.worktree ?? (arg2.worktree ? 'auto' : 'project_dir')
  };
}

export function fn_I2e(arg, arg2) {
  const value = {};
  return arg.model !== arg2.model && (value.model = arg.model), arg.effort !== arg2.effort && (value.effort = arg.effort), arg.permissionMode !== arg2.permissionMode && arg.permissionMode && (value.permissionMode = arg.permissionMode), arg.worktree !== arg2.worktree && arg.worktree && (value.worktree = arg.worktree), Object.keys(value).length > 0 ? value : undefined;
}

export function fn_P2e(arg) {
  const map5 = new Map(),
    set25 = new Set();
  for (const item of [...arg].sort((value, value2) => value.createdAt.localeCompare(value2.createdAt))) {
    const value = item.kind === 'report' ? `report:${item.fromSessionId}:${item.toSessionId}` : item.id,
      value2 = map5.get(value),
      deliveredMessageId = value2 ? value2.deliveredMessageId : item.deliveredMessageId;
    if (item.direction === 'inbound' && item.deliveredMessageId && deliveredMessageId !== item.deliveredMessageId) {
      set25.add(item.deliveredMessageId);
    }
    map5.set(value, {
      ...item,
      createdAt: value2?.createdAt ?? item.createdAt,
      deliveredMessageId
    });
  }
  return {
    messages: [...map5.values()],
    hiddenRows: set25
  };
}

export function fn_crossSessionMessage(arg, arg2) {
  const messages = [];
  let sawOrchUser = false;
  for (const item of arg) if (item.kind === 'crossSession.message') {
    const message = item.payload?.message;
    if (message && typeof message.id == 'string' && typeof message.fromSessionId == 'string' && typeof message.toSessionId == 'string') {
      const direction = message.toSessionId === arg2 ? 'inbound' : 'outbound';
      messages.push({
        ...message,
        direction,
        fromHref: `#wb-session:${message.fromSessionId}`,
        toHref: `#wb-session:${message.toSessionId}`
      });
    }
  } else if (item.kind === 'message.user') {
    const client3 = item.payload?.client;
    if (typeof client3?.clientId == 'string' && client3.clientId.startsWith('orch:')) {
      sawOrchUser = true;
    }
  }
  return {
    messages,
    sawOrchUser
  };
}

export function fn_R2e(arg, arg2) {
  if (!arg) return [];
  const set25 = new Set(fn_uF(arg.tasks ?? []).map(item => item.groupId)),
    map5 = new Map();
  for (const task of arg.tasks ?? []) {
    if (!set25.has(task.groupId)) continue;
    const value2 = map5.get(task.groupId);
    if (!value2 || task.createdAt < value2) {
      map5.set(task.groupId, task.createdAt);
    }
  }
  const value = [...map5].map(([groupId, at]) => ({
    kind: 'task',
    key: `t:${groupId}`,
    at,
    groupId
  }));
  for (const message of arg.messages ?? []) {
    message.deliveredMessageId && arg2.has(message.deliveredMessageId) || value.push({
      kind: 'message',
      key: message.kind === 'report' ? `r:${message.fromSessionId}:${message.toSessionId}` : `m:${message.id}`,
      at: message.createdAt,
      id: message.id
    });
  }
  return value.sort((value2, value3) => value2.at.localeCompare(value3.at));
}

const const_IF = 250000;

function fn_fv(arg) {
  return arg === '' ? [] : arg.replace(/\r\n/g, `
`).split(`
`);
}

export function fn_hv(arg, arg2, arg3 = const_IF) {
  const value = fn_fv(arg),
    value2 = fn_fv(arg2);
  let count = 0;
  for (; count < value.length && count < value2.length && value[count] === value2[count];) {
    count++;
  }
  let length = value.length,
    length2 = value2.length;
  for (; length > count && length2 > count && value[length - 1] === value2[length2 - 1];) {
    length--;
    length2--;
  }
  const value3 = value.slice(0, count).map(text => ({
      type: 'same',
      text
    })),
    value4 = value.slice(length).map(text => ({
      type: 'same',
      text
    })),
    value5 = value.slice(count, length),
    value6 = value2.slice(count, length2),
    list = [];
  if (value5.length * value6.length > arg3) {
    for (const text of value5) {
      list.push({
        type: 'remove',
        text
      });
    }
    for (const text of value6) {
      list.push({
        type: 'add',
        text
      });
    }
    return [...value3, ...list, ...value4];
  }
  const length3 = value5.length,
    length4 = value6.length,
    value7 = Array.from({
      length: length3 + 1
    }, () => new Uint32Array(length4 + 1));
  for (let value8 = length3 - 1; value8 >= 0; value8--) for (let value9 = length4 - 1; value9 >= 0; value9--) {
    value7[value8][value9] = value5[value8] === value6[value9] ? value7[value8 + 1][value9 + 1] + 1 : Math.max(value7[value8 + 1][value9], value7[value8][value9 + 1]);
  }
  let count2 = 0,
    count3 = 0;
  for (; count2 < length3 && count3 < length4;) {
    if (value5[count2] === value6[count3]) {
      list.push({
        type: 'same',
        text: value5[count2]
      });
      count2++;
      count3++;
    } else {
      if (value7[count2 + 1][count3] >= value7[count2][count3 + 1]) {
        list.push({
          type: 'remove',
          text: value5[count2]
        });
        count2++;
      } else {
        list.push({
          type: 'add',
          text: value6[count3]
        });
        count3++;
      }
    }
  }
  for (; count2 < length3;) {
    list.push({
      type: 'remove',
      text: value5[count2++]
    });
  }
  for (; count3 < length4;) {
    list.push({
      type: 'add',
      text: value6[count3++]
    });
  }
  return [...value3, ...list, ...value4];
}

const const_mv = {
  Read: 'read',
  NotebookRead: 'read',
  LS: 'list',
  Edit: 'edit',
  MultiEdit: 'edit',
  NotebookEdit: 'edit',
  Write: 'write',
  Bash: 'command',
  PowerShell: 'command',
  BashOutput: 'command',
  KillShell: 'command',
  KillBash: 'command',
  Grep: 'search',
  Glob: 'search',
  WebFetch: 'fetch',
  WebSearch: 'websearch',
  Task: 'task',
  Agent: 'task',
  TodoWrite: 'todo',
  AskUserQuestion: 'question',
  ExitPlanMode: 'plan'
};

const const_i1 = {
  read: 'read',
  list: 'read',
  edit: 'edit',
  write: 'edit',
  command: 'command',
  search: 'search',
  fetch: 'web',
  websearch: 'web',
  task: 'task',
  todo: 'other',
  question: 'other',
  plan: 'other',
  mcp: 'other',
  other: 'other'
};

export function fn_sr(arg) {
  return Object.hasOwn(const_mv, arg) ? const_mv[arg] : arg.startsWith('mcp__') ? 'mcp' : 'other';
}

export function fn_PF(arg) {
  return const_i1[fn_sr(arg)];
}

export function fn_O2e(arg) {
  return fn_sr(arg) === 'task';
}

export function fn_D2e(arg) {
  return arg === 'running' || arg === 'pending_input' || arg === 'waiting_approval';
}

const const_r1 = /-heartbeat(?:-\d+)?$/i;

const const_SF = /^(?:toolu_|call_|srvtoolu_)[A-Za-z0-9_-]+$/;

export function fn_Pf2(arg) {
  return typeof arg == 'string' && const_r1.test(arg.trim());
}

export function fn_RF(arg) {
  return arg.trim().replace(const_r1, '');
}

export function fn_OF(arg) {
  return !!(fn_Pf2(arg.id) || fn_Pf2(arg.name) || arg.id === arg.name && const_SF.test(arg.name) && arg.input === null && arg.result === null);
}

const const_yr = 2000;

export function fn_Xt(arg, ...arg2) {
  if (!arg) return '';
  for (const item of arg2) {
    const value = arg[item];
    if (typeof value == 'string' && value.trim()) return value;
  }
  return '';
}

function fn_Bo(arg, arg2) {
  return arg.length > arg2 ? `${arg.slice(0, arg2 - 1)}\u2026` : arg;
}

function fn_tp2(arg) {
  const value = arg.replace(/[\\/]+$/, ''),
    value2 = Math.max(value.lastIndexOf('/'), value.lastIndexOf('\\'));
  return value2 >= 0 ? value.slice(value2 + 1) : value;
}

function fn_Aa2(arg) {
  return (arg.trim().split(/\r?\n/)[0] ?? '').trim();
}

export function fn_L2e(arg) {
  const kind = fn_sr(arg.name),
    input = arg.input,
    value = {
      kind,
      category: const_i1[kind],
      primary: '',
      title: '',
      secondary: '',
      name: arg.name
    };
  switch (kind) {
    case 'read':
    case 'edit':
    case 'write':
      {
        const title = fn_Xt(input, 'file_path', 'notebook_path', 'path');
        return {
          ...value,
          primary: fn_tp2(title) || title,
          title
        };
      }
    case 'list':
      {
        const title = fn_Xt(input, 'path');
        return {
          ...value,
          primary: fn_tp2(title) || title,
          title
        };
      }
    case 'command':
      {
        const value2 = fn_Xt(input, 'command') || fn_Xt(input, 'bash_id', 'shell_id'),
          value3 = fn_Xt(input, 'description').trim(),
          value4 = fn_Aa2(value2);
        return {
          ...value,
          primary: value3 || fn_Bo(value4, 120),
          title: fn_Bo(value2 || value3, const_yr),
          secondary: value3 ? value4 : '',
          ...(value3 ? {
            hasDescription: true
          } : {})
        };
      }
    case 'search':
      {
        const primary = fn_Xt(input, 'pattern', 'query'),
          value2 = fn_Xt(input, 'path');
        return {
          ...value,
          primary,
          title: value2 ? `${primary}  ${value2}` : primary,
          secondary: value2 ? fn_tp2(value2) || value2 : ''
        };
      }
    case 'fetch':
      {
        const primary = fn_Xt(input, 'url');
        return {
          ...value,
          primary,
          title: primary
        };
      }
    case 'websearch':
      {
        const primary = fn_Xt(input, 'query');
        return {
          ...value,
          primary,
          title: primary
        };
      }
    case 'task':
      {
        const primary = fn_Xt(input, 'description');
        return {
          ...value,
          primary,
          title: primary,
          secondary: fn_Xt(input, 'subagent_type')
        };
      }
    case 'question':
      {
        const value2 = (input && Array.isArray(input.questions) ? input.questions : []).find(item => !!item && typeof item == 'object' && typeof item.question == 'string'),
          primary = value2 ? fn_Aa2(String(value2.question)) : '';
        return {
          ...value,
          primary,
          title: primary
        };
      }
    case 'plan':
      {
        const primary = fn_Aa2(fn_Xt(input, 'plan')).replace(/^#+\s*/, '');
        return {
          ...value,
          primary,
          title: primary
        };
      }
    case 'mcp':
      {
        const [, secondary = '', ...value2] = arg.name.split('__'),
          name = value2.join('__');
        if (secondary === 'fluxgate_collab' || name === 'consult_collaborator' || name === 'dispatch_worker' || name === 'report_decisions' || name === 'grant_role_permission') {
          if (name === 'consult_collaborator') {
            const value3 = fn_Xt(input, 'topic', 'question');
            return {
              ...value,
              name,
              primary: fn_Bo(fn_Aa2(value3), 80),
              title: fn_Bo(value3, const_yr),
              secondary,
              hasDescription: true,
              collabVerb: 'consult'
            };
          }
          if (name === 'dispatch_worker') {
            const value3 = fn_Xt(input, 'title', 'task');
            return {
              ...value,
              name,
              primary: fn_Bo(fn_Aa2(value3), 80),
              title: fn_Bo(value3, const_yr),
              secondary,
              hasDescription: true,
              collabVerb: 'dispatch'
            };
          }
          if (name === 'report_decisions') {
            const value3 = fn_Xt(input, 'title', 'topic');
            return {
              ...value,
              name,
              primary: fn_Bo(fn_Aa2(value3), 80),
              title: fn_Bo(value3, const_yr),
              secondary,
              hasDescription: true,
              collabVerb: 'decisions'
            };
          }
          if (name === 'grant_role_permission') {
            const value3 = fn_Xt(input, 'reason', 'target');
            return {
              ...value,
              name,
              primary: fn_Bo(fn_Aa2(value3), 80),
              title: fn_Bo(value3, const_yr),
              secondary,
              hasDescription: true,
              collabVerb: 'permission'
            };
          }
        }
        const page = pageTool(arg.name, input);
        if (page) return {
          ...value,
          name,
          primary: fn_Bo(fn_Aa2(page.detail), 200),
          title: fn_Bo(page.detail, const_yr),
          pageVerb: page.verb
        };
        return {
          ...value,
          name: name || arg.name,
          secondary
        };
      }
    default:
      return value;
  }
}
