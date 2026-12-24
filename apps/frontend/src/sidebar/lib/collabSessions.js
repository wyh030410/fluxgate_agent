import { reactive } from "vue";
import { isPlainObject } from "@/shared/lib/routes.js";
import { fn_ll } from "@/shared/lib/engineContracts.js";
import { fn_Vy2, shortModelName } from "@/shared/lib/collabTree.js";

const const_Pd2 = /^(协作者|工作者|审核者|Collaborator|Worker|Reviewer)\s*·\s*(.+)$/i;

function fn_is(arg) {
  const value = const_Pd2.exec(arg.trim());
  if (!value) return null;
  const lowerCase = value[1].toLowerCase(),
    topic = value[2].trim();
  return {
    role: lowerCase === '协作者' || lowerCase === 'collaborator' ? 'collaborator' : 'worker',
    topic
  };
}

function fn_Ss2(arg) {
  const value = arg.trim();
  return fn_is(value)?.topic || value;
}

function fn_Td(arg) {
  const value = arg.model ? arg.models?.find(arg2 => arg2.id === arg.model) : undefined,
    value2 = shortModelName(arg.modelLabel || value?.label || arg.model, value?.baseModel),
    value3 = arg.memberName?.trim();
  return value3 && value3 !== value2 ? `${value3} \xB7 ${value2}` : value2;
}

function fn_Ed(arg) {
  return arg.state === 'running' || arg.state === 'starting' || arg.state === 'stopping';
}

function fn_Cs(arg) {
  return arg === 'queued' || arg === 'waiting_confirm' || arg === 'running' || arg === 'retrying';
}

function fn_Rd(arg) {
  return !!arg && (arg.status === 'running' || arg.status === 'retrying');
}

function fn_Qd(arg) {
  const value = arg.replace(/\s+/g, ' ').trim();
  return value.length > 40 ? `${value.slice(0, 39)}\u2026` : value;
}

function fn_Dd(arg, arg2) {
  const value = arg2.trim();
  if (!value) return false;
  if (arg.topic && arg.topic.trim() === value) return true;
  const value2 = fn_Qd(arg.prompt || '');
  return !!(value2 && value2 === value);
}

export function fn_Kd(arg) {
  const models = arg.models ?? [],
    unreadIds = arg.unreadIds ?? new Set(),
    members = arg.snapshot?.members ?? [],
    calls = arg.snapshot?.calls ?? [],
    map2 = new Map();
  for (const member of members) {
    map2.set(member.id, member);
  }
  const map3 = new Map();
  for (const call of calls) {
    if (!call.childSessionId) continue;
    const value2 = map3.get(call.childSessionId) ?? [];
    value2.push(call);
    map3.set(call.childSessionId, value2);
  }
  const map4 = new Map(),
    set2 = new Set();
  for (const item of arg.directChildren) if (!(item.role === 'side' || item.role === 'lead') && (item.collabMemberId || item.collabRole)) {
    const call = (map3.get(item.id) ?? []).at(-1) ?? [...calls].reverse().find(item2 => item.collabMemberId && item2.memberId === item.collabMemberId) ?? null;
    if (call) {
      set2.add(call.id);
    }
    const memberKey = item.collabMemberId || call?.memberId || `${item.collabRole ?? 'worker'}`,
      role = item.collabRole ?? call?.role ?? 'worker';
    map4.set(item.id, {
      memberKey,
      memberId: memberKey,
      role,
      call
    });
  }
  for (const item of arg.directChildren) {
    if (map4.has(item.id) || item.role === 'side' || item.role === 'lead') continue;
    const value2 = map3.get(item.id);
    if (!value2?.length) continue;
    const call = value2[value2.length - 1];
    set2.add(call.id);
    map4.set(item.id, {
      memberKey: call.memberId,
      memberId: call.memberId,
      role: call.role,
      call
    });
  }
  for (const item of arg.directChildren) {
    if (map4.has(item.id) || item.role === 'side' || item.role === 'lead') continue;
    const value2 = fn_is(item.title);
    if (!value2) continue;
    const value3 = calls.filter(call2 => !call2.childSessionId && !set2.has(call2.id) && call2.role === value2.role),
      call = value3.find(item2 => fn_Dd(item2, value2.topic)) ?? value3.find(item2 => fn_Cs(item2.status)) ?? value3[0] ?? null;
    if (call) {
      set2.add(call.id);
      map4.set(item.id, {
        memberKey: call.memberId,
        memberId: call.memberId,
        role: call.role,
        call
      });
    } else {
      map4.set(item.id, {
        memberKey: `fallback:${value2.role}:${item.id}`,
        memberId: `fallback:${value2.role}`,
        role: value2.role,
        call: null
      });
    }
  }
  const ordinary = [],
    set3 = new Set(),
    map5 = new Map(),
    map6 = new Map(),
    map7 = new Map();
  members.forEach((member, index) => map7.set(member.id, index));
  let value = members.length + 100;
  function fn(arg2, memberId, role) {
    let value2 = map6.get(arg2);
    if (!value2) {
      const orderIndex = map7.get(memberId) ?? value++;
      value2 = {
        memberId,
        role,
        tasks: [],
        calls: [],
        orderIndex
      };
      map6.set(arg2, value2);
    }
    return value2;
  }
  for (const session of arg.directChildren) {
    const value2 = map4.get(session.id);
    if (!value2) {
      ordinary.push(session);
      continue;
    }
    set3.add(session.id);
    map5.set(session.id, value2.role);
    const value3 = fn(value2.memberKey, value2.memberId, value2.role),
      displayTitle = value2.call?.topic?.trim() || fn_Ss2(session.title) || session.title;
    value3.tasks.push({
      session,
      call: value2.call,
      displayTitle
    });
    if (value2.call) {
      value3.calls.push(value2.call);
    }
  }
  for (const call of calls) {
    !fn_Cs(call.status) || set2.has(call.id) || call.childSessionId && set3.has(call.childSessionId) || fn(call.memberId, call.memberId, call.role).calls.push(call);
  }
  const collabMembers = [];
  for (const [memberKey, item] of map6.entries()) {
    const value2 = map2.get(item.memberId) ?? null,
      activeCall = item.calls[item.calls.length - 1] ?? item.tasks[0]?.call ?? null,
      session = item.tasks[0]?.session ?? null,
      model = value2?.model || activeCall?.model || session?.collabModel || '',
      value3 = model ? models.find(model2 => model2.id === model) : undefined,
      value4 = value2?.provider || activeCall?.provider || session?.collabProvider || (model ? fn_Vy2(model, models) : 'claude'),
      icon4 = value2?.icon ?? value3?.icon ?? null,
      value5 = fn_Td({
        model,
        modelLabel: value2?.label || activeCall?.modelLabel || value3?.label || null,
        memberName: value2?.name ?? activeCall?.memberName ?? null,
        models
      }),
      tasks = [...item.tasks].sort((value6, value7) => (Date.parse(value7.session.updatedAt) || 0) - (Date.parse(value6.session.updatedAt) || 0) || value6.session.id.localeCompare(value7.session.id)),
      running = tasks.some(task => fn_Ed(task.session)) || item.calls.some(call => fn_Rd(call)),
      waiting = tasks.some(task => task.session.state === 'waiting_approval') || item.calls.some(call => call.status === 'waiting_confirm'),
      hasError = tasks.some(task => task.session.state === 'error') || item.calls.some(call => call.status === 'failed' || call.status === 'timed_out'),
      unread = tasks.some(task => unreadIds.has(task.session.id) || task.session.unread && task.session.id !== arg.activeId);
    collabMembers.push({
      memberKey,
      memberId: item.memberId,
      role: value2?.role ?? item.role,
      model,
      modelLabel: value5 === '—' && session ? fn_Ss2(session.title) : value5,
      provider: fn_ll(value4, model),
      icon: icon4,
      memberName: value2?.name ?? activeCall?.memberName ?? null,
      tasks,
      activeCall,
      running,
      waiting,
      hasError,
      unread
    });
  }
  return collabMembers.sort((value2, value3) => {
    if (value2.role !== value3.role) return value2.role === 'collaborator' ? -1 : 1;
    const orderIndex = map6.get(value2.memberKey)?.orderIndex ?? 999,
      orderIndex2 = map6.get(value3.memberKey)?.orderIndex ?? 999;
    return orderIndex - orderIndex2 || value2.memberKey.localeCompare(value3.memberKey);
  }), {
    ordinary,
    collabMembers,
    collabSessionIds: set3,
    collabRoleBySessionId: map5
  };
}

const state = reactive({
  snapshots: {}
});

const map = new Map();

const set = new Set();

function fn_Wd(arg) {
  if (!isPlainObject(arg)) return null;
  const value = isPlainObject(arg.config) ? arg.config : null,
    members = Array.isArray(value?.members) ? value.members : [],
    calls = Array.isArray(arg.calls) ? arg.calls : [];
  return {
    members,
    calls
  };
}

export function fn_collabSessions() {
  function snapshotOf(arg) {
    return arg ? state.snapshots[arg] ?? null : null;
  }
  async function ensureLoaded(arg, arg2, arg3) {
    if (!arg2) return null;
    if (!arg3?.force && (state.snapshots[arg2] || set.has(arg2))) return state.snapshots[arg2] ?? null;
    const value = map.get(arg2);
    if (value && !arg3?.force) return value;
    const value2 = arg.get(`/collab/sessions/${encodeURIComponent(arg2)}`).then(result => {
      set.add(arg2);
      const value3 = fn_Wd(result);
      return value3 && (state.snapshots[arg2] = value3), value3;
    }).catch(() => (set.add(arg2), state.snapshots[arg2] ?? null)).finally(() => {
      if (map.get(arg2) === value2) {
        map.delete(arg2);
      }
    });
    return map.set(arg2, value2), value2;
  }
  function applyEvents(arg, arg2) {
    let sawCallUpdate = false,
      needsListRefresh = false;
    for (const item of arg2) if (!(!isPlainObject(item) || typeof item.kind != 'string')) {
      if (item.kind === 'collab.config.updated' && isPlainObject(item.payload) && isPlainObject(item.payload.config)) {
        const config = item.payload.config,
          value = state.snapshots[arg] ?? {
            members: [],
            calls: []
          };
        state.snapshots[arg] = {
          ...value,
          members: Array.isArray(config.members) ? config.members : value.members
        };
      } else if (item.kind === 'collab.call.updated' && isPlainObject(item.payload) && isPlainObject(item.payload.call)) {
        sawCallUpdate = true;
        const call = item.payload.call,
          value = state.snapshots[arg] ?? {
            members: [],
            calls: []
          },
          calls = [...value.calls],
          index = calls.findIndex(call2 => call2.id === call.id);
        if (index < 0) {
          calls.push(call);
          needsListRefresh = true;
        } else {
          if (calls[index].childSessionId !== call.childSessionId || calls[index].status !== call.status) {
            needsListRefresh = true;
          }
          calls[index] = call;
        }
        state.snapshots[arg] = {
          ...value,
          calls
        };
      }
    }
    return {
      sawCallUpdate,
      needsListRefresh
    };
  }
  function collabRoleOf(arg) {
    if (!arg || arg.role === 'side' || arg.role === 'lead') return null;
    if (arg.collabRole === 'collaborator' || arg.collabRole === 'worker') return arg.collabRole;
    const startedBySessionId = arg.startedBySessionId || arg.parentSessionId;
    if (startedBySessionId) {
      const value = state.snapshots[startedBySessionId];
      if (value) {
        const value2 = [...value.calls].reverse().find(item => item.childSessionId === arg.id);
        if (value2) return value2.role;
      }
    }
    if (arg.collabMemberId) return 'worker';
    if (startedBySessionId) {
      const value = fn_is(arg.title);
      if (value) return value.role;
    }
    return null;
  }
  function isCollabSession(arg) {
    return collabRoleOf(arg) !== null;
  }
  return {
    state,
    snapshotOf,
    ensureLoaded,
    applyEvents,
    collabRoleOf,
    isCollabSession
  };
}
