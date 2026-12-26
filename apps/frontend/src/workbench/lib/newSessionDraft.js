import { TURN_LINE_MS } from "@/workbench/lib/engineMessages.js";
import { createVNode, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, onUpdated, render, watch } from "vue";
import { fn_O2e, fn_OF } from "@/shared/lib/crossSession.js";

const const_Ur = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';

const regExp = new RegExp(`[\\\\/]workbench[\\\\/]projects[\\\\/]${const_Ur}[\\\\/](?:memory|library)[\\\\/]?$`, 'i');

const regExp2 = new RegExp(`[\\\\/]workbench-(?:scratch|memories)(?:[\\\\/]${const_Ur})?[\\\\/]?$`, 'i');

export function fn_la(arg) {
  return regExp.test(arg) || regExp2.test(arg);
}

export const const_Ko = ['terminal', 'diff', 'browser', 'files', 'preview', 'document', 'plan', 'decisions', 'tasks'];

const const__w = 90;

export function fn_Kr(arg) {
  const percent = arg?.percent;
  return percent == null || !Number.isFinite(percent) ? 'unknown' : percent >= 100 ? 'over' : percent >= const__w ? 'warning' : 'normal';
}

export function fn_Gr(arg) {
  return arg?.percent == null || !Number.isFinite(arg.percent) ? '--' : `${Math.round(arg.percent)}%`;
}

export function fn_Qr(arg) {
  return arg == null || !Number.isFinite(arg) ? '--' : arg < 1000 ? `${Math.round(arg)}` : arg < 1000000 ? `${(arg / 1000).toFixed(arg >= 10000 ? 0 : 1)}k` : `${(arg / 1000000).toFixed(arg >= 10000000 ? 0 : 1)}m`;
}

export function fn_Yr(arg) {
  if (!arg?.categories?.length) return null;
  const value = arg.categories.map(category => category.tokens);
  return value.some(item => !Number.isFinite(item) || item < 0) ? null : value.reduce((total, item) => total + item, 0);
}

function fn_fi(arg) {
  if (!arg) return null;
  const question = typeof arg.question == 'string' ? arg.question.trim() : '',
    actions = Array.isArray(arg.actions) ? arg.actions.map(action => action.trim()).filter(Boolean).slice(0, 2) : [];
  if (!question || actions.length === 0) return null;
  const recap = typeof arg.recap == 'string' && arg.recap.trim() ? arg.recap.trim() : null;
  return {
    question,
    actions,
    ...(recap ? {
      recap
    } : {})
  };
}

function fn_cg(arg, arg2) {
  const list = [];
  let value = null;
  for (const item of arg) {
    if (item.type === 'user' && item.delivery !== 'steer') {
      value = {
        userMessageId: item.id,
        items: [],
        hasPendingPermission: false
      };
      list.push(value);
      continue;
    }
    if (value) {
      value.items.push(item);
      if (item.type === 'permission' && item.status === 'pending' && !arg2?.has(item.id)) {
        value.hasPendingPermission = true;
      }
    }
  }
  return list;
}

function fn_vi(arg, arg2) {
  if (arg2) for (let value = arg.length - 1; value >= 0; value--) {
    const value2 = arg[value];
    if (value2.type === 'assistant' && !value2.parentToolUseId && value2.messageId === arg2) return value2;
  }
  for (let value = arg.length - 1; value >= 0; value--) {
    const value2 = arg[value];
    if (value2.type === 'assistant' && !value2.parentToolUseId) return value2;
  }
  return null;
}

export function fn_Xr(arg, arg2) {
  const inlineQuestions = new Map(),
    summaries = arg?.summaries ?? [];
  if (!arg || summaries.length === 0) return {
    activeDecision: null,
    inlineQuestions
  };
  const transcript = arg.transcript ?? [],
    value = (arg.pendingApprovals ?? []).some(pendingApproval => !arg2?.has(pendingApproval)),
    value2 = fn_cg(transcript, arg2);
  if (!(value2.length > 0 && summaries.some(summary => !!summary.userMessageId))) {
    let value4 = false,
      activeDecision2 = null;
    for (let count = 0; count < summaries.length; count++) {
      const value5 = summaries[count],
        value6 = count === summaries.length - 1,
        value7 = fn_fi(value5);
      if (!value7 || value6 && value) {
        value4 = false;
        if (value6) {
          activeDecision2 = null;
        }
      } else if (value4) {
        value4 = false;
        if (value6) {
          activeDecision2 = null;
        }
        const value8 = fn_vi(transcript, value5.messageId);
        if (value8) {
          inlineQuestions.set(value8.id, value7.question);
        }
      } else {
        value4 = true;
        if (value6) {
          activeDecision2 = value7;
        }
      }
    }
    return {
      activeDecision: activeDecision2,
      inlineQuestions
    };
  }
  const map2 = new Map();
  for (const summary of summaries) {
    if (summary.userMessageId) {
      map2.set(summary.userMessageId, summary);
    }
  }
  let value3 = false,
    activeDecision = null;
  for (let count = 0; count < value2.length; count++) {
    const value4 = value2[count],
      value5 = count === value2.length - 1,
      value6 = map2.get(value4.userMessageId) ?? null,
      value7 = fn_fi(value6),
      hasPendingPermission = value4.hasPendingPermission || value5 && value;
    if (!value7 || hasPendingPermission) {
      value3 = false;
      if (value5) {
        activeDecision = null;
      }
    } else if (value3) {
      value3 = false;
      if (value5) {
        activeDecision = null;
      }
      const value8 = fn_vi(value4.items, value6?.messageId ?? null);
      if (value8) {
        inlineQuestions.set(value8.id, value7.question);
      }
    } else {
      value3 = true;
      if (value5) {
        activeDecision = value7;
      }
    }
  }
  return {
    activeDecision,
    inlineQuestions
  };
}

const const_hg = 8;

function fn_Jr2(arg) {
  return arg.site ? false : !!(arg.kind === 'plan' || arg.kind === 'elicitation' || arg.kind === 'question' && Array.isArray(arg.input?.questions));
}

export function fn_ao(arg, arg2) {
  return Array.isArray(arg) ? arg.filter(item => item.type === 'permission' && !fn_Jr2(item) && item.status === 'pending' && !arg2?.has(item.id)) : [];
}

function fn_mg(arg) {
  return arg.stopReason === 'end_turn' && !(arg.durationMs >= TURN_LINE_MS);
}

function fn_bg(arg, arg2) {
  if (arg.type !== 'tool' && arg.type !== 'assistant' && arg.type !== 'thinking') return null;
  const parentToolUseId = arg.parentToolUseId;
  return parentToolUseId && parentToolUseId !== arg.id && arg2.has(parentToolUseId) ? parentToolUseId : null;
}

function fn_wg(arg, arg2) {
  const value = arg[arg2],
    value2 = arg[arg2 + 1];
  if (value.streaming || !value2) return null;
  const value3 = Math.round((Date.parse(value2.ts) - Date.parse(value.ts)) / 1000);
  return Number.isFinite(value3) && value3 >= 1 ? value3 : null;
}

function fn_kg(arg, arg2) {
  let status;
  if (arg.status === 'allowed') {
    status = 'ok';
  } else {
    if (arg.status === 'denied') {
      status = 'denied';
    } else {
      if (arg.status === 'cancelled' || arg2) {
        status = 'interrupted';
      } else {
        status = 'waiting_approval';
      }
    }
  }
  const input = arg.input ? arg.input : arg.site ? {
    url: arg.site
  } : arg.blockedPath ? {
    file_path: arg.blockedPath
  } : null;
  return {
    type: 'tool',
    id: arg.id,
    name: arg.toolName || (arg.site ? 'WebFetch' : 'Tool'),
    input,
    status,
    elapsedSeconds: null,
    result: null,
    parentToolUseId: null,
    permissionRequestId: arg.id,
    ts: arg.ts
  };
}

function fn_xo(arg, arg2) {
  if (!arg2) return arg;
  if (arg.status === 'waiting_approval') {
    if (arg2.expired || arg2.item.status === 'cancelled') return {
      ...arg,
      status: 'interrupted'
    };
    if (arg2.item.status === 'denied') return {
      ...arg,
      status: 'denied'
    };
  }
  return arg;
}

export function fn_gg(arg, arg2, arg3) {
  const value = Array.isArray(arg) ? arg : [],
    expiredPermissionIds = arg3?.expiredPermissionIds ?? null,
    splitAfterToolIds = arg3?.splitAfterToolIds ?? null,
    map2 = new Map(),
    map3 = new Map();
  for (const item of value) {
    item.type !== 'tool' || fn_OF(item) || (map2.set(item.id, item), item.permissionRequestId && map3.set(item.permissionRequestId, item));
  }
  const map4 = new Map(),
    list = [];
  // Text of a subagent whose call is not here (taken back with a refused reply) belongs to nobody.
  const orphan = item => (item.type === 'assistant' || item.type === 'thinking') && !!item.parentToolUseId && !map2.has(item.parentToolUseId);
  for (const item of value) if (!(item.type === 'tool' && fn_OF(item)) && !orphan(item)) {
    if (item.type === 'permission' && !fn_Jr2(item)) {
      const expired = item.status === 'pending' && !!expiredPermissionIds?.has(item.id),
        value3 = {
          item,
          expired
        },
        value4 = (item.toolUseId ? map2.get(item.toolUseId) : undefined) ?? map3.get(item.id);
      if (value4) {
        map4.set(value4.id, value3);
      } else {
        const value5 = fn_kg(item, expired);
        map4.set(value5.id, value3);
        map2.set(value5.id, value5);
        list.push(value5);
      }
      continue;
    }
    list.push(item);
  }
  const set21 = new Set(list.filter(item => item.type === 'tool').map(item => item.id)),
    map5 = new Map(),
    map6 = new Map(),
    set22 = new Set();
  for (const item of list) {
    const value3 = fn_bg(item, set21);
    if (value3 !== null) {
      set22.add(item);
      map5.set(value3, [...(map5.get(value3) ?? []), item]);
      if (item.type === 'tool') {
        map6.set(value3, (map6.get(value3) ?? 0) + 1);
      }
    }
  }
  const map7 = new Map(list.map((item, index) => [item, index])),
    fn = (item, arg4, arg5) => {
      switch (item.type) {
        case 'thinking':
          return arg2 === 'normal' ? null : {
            kind: 'thinking',
            key: `thinking:${item.id}`,
            item,
            seconds: fn_wg(list, map7.get(item) ?? -1)
          };
        case 'turn':
          return fn_mg(item) ? null : {
            kind: 'item',
            key: `turn:${item.id}`,
            item
          };
        case 'tool':
          {
            const approval = map4.get(item.id) ?? null,
              tool = fn_xo(item, approval ?? undefined),
              children = arg2 === 'verbose' && arg4 < const_hg && !arg5.has(item.id) ? fn2(map5.get(item.id) ?? [], arg4 + 1, new Set([...arg5, item.id])) : [];
            return {
              kind: 'tool',
              key: `tool:${tool.id}`,
              tool,
              childCount: map6.get(tool.id) ?? 0,
              children,
              ...(approval ? {
                approval
              } : {})
            };
          }
        default:
          return {
            kind: 'item',
            key: `${item.type}:${item.id}`,
            item
          };
      }
    };
  function fn2(arg4, arg5, arg6) {
    return arg4.map(item => fn(item, arg5, arg6)).filter(item => item !== null);
  }
  const value2 = list.filter(item => !set22.has(item));
  if (arg2 === 'verbose') return fn2(value2, 0, new Set());
  const list2 = [];
  let list3 = [];
  const fn3 = () => {
    if (list3.length === 1) {
      const value3 = list3[0],
        approval = map4.get(value3.id) ?? null;
      list2.push({
        kind: 'tool',
        key: `tool:${value3.id}`,
        tool: fn_xo(value3, approval ?? undefined),
        childCount: map6.get(value3.id) ?? 0,
        children: [],
        ...(approval ? {
          approval
        } : {})
      });
    } else if (list3.length > 1) {
      const map8 = new Map(),
        tools = list3.map(item => {
          const value3 = map4.get(item.id);
          return value3 && map8.set(item.id, value3), fn_xo(item, value3);
        });
      list2.push({
        kind: 'group',
        key: `group:${tools[0].id}`,
        tools,
        ...(map8.size ? {
          approvals: map8
        } : {})
      });
    }
    list3 = [];
  };
  for (const item of value2) {
    if (item.type === 'tool' && !fn_O2e(item.name) && !map6.has(item.id)) {
      list3.push(item);
      if (splitAfterToolIds?.has(item.id)) {
        fn3();
      }
      continue;
    }
    if (item.type === 'thinking' && arg2 === 'normal') continue;
    fn3();
    const value3 = fn(item, 0, new Set());
    if (value3) {
      list2.push(value3);
    }
  }
  return fn3(), list2;
}

export function fn_Ol(arg, arg2, arg3) {
  const currentInstance = getCurrentInstance(),
    list = [];
  function fn(arg4) {
    try {
      render(null, arg4);
    } catch {}
  }
  function fn2() {
    for (let value = list.length - 1; value >= 0; value--) {
      const value2 = list[value];
      if (!value2.isConnected) {
        list.splice(value, 1);
        fn(value2);
      }
    }
  }
  function fn3() {
    for (; list.length > 0;) {
      fn(list.pop());
    }
  }
  function fn4() {
    fn2();
    const value = arg.value;
    if (!value || typeof value.querySelectorAll != 'function') return;
    const value2 = value.querySelectorAll('.wb-md-code__actions');
    for (const item of value2) {
      if (item.getAttribute('data-wb-hydrated') === 'true') continue;
      const element = item.closest('.wb-md-code');
      if (!element) continue;
      item.setAttribute('data-wb-hydrated', 'true');
      item.textContent = '';
      const vNode = createVNode(arg3.actionsComponent, {
        boxEl: element,
        foldLabel: arg3.foldLabel(),
        unfoldLabel: arg3.unfoldLabel(),
        wrapLabel: arg3.wrapLabel(),
        copyLabel: arg3.copyLabel(),
        copiedLabel: arg3.copiedLabel(),
        onCopy: arg3.onCopy
      });
      if (currentInstance?.appContext) {
        vNode.appContext = currentInstance.appContext;
      }
      render(vNode, item);
      list.push(item);
    }
  }
  watch(arg2, () => {
    nextTick(fn4);
  }, {
    flush: 'post'
  });
  onMounted(fn4);
  onUpdated(fn4);
  onBeforeUnmount(fn3);
}
