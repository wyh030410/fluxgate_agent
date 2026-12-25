import { buildSessionTree, fn_Je, fn_Li, fn_Ui, fn_dt, fn_pt, isLeadEnabled, isLeadSession, noFolderText, projectTitle, scheduledText } from "@/ssh/lib/sessionSidebarState.js";

export function fn_Id(arg, arg2, arg3, arg4) {
  let value = false,
    value2 = false,
    value3 = false;
  const list = [...(arg2.get(arg) ?? [])],
    set = new Set();
  for (; list.length;) {
    const value4 = list.pop();
    if (set.has(value4.id)) continue;
    if (set.add(value4.id), value4.state === 'running' || value4.state === 'starting' || value4.state === 'stopping') return 'running';
    if (value4.state === 'waiting_approval') {
      value = true;
    } else {
      if (value4.state === 'error') {
        value2 = true;
      } else {
        if (value4.unread && value4.id !== arg4 || arg3.has(value4.id)) {
          value3 = true;
        }
      }
    }
    const value5 = arg2.get(value4.id);
    if (value5) {
      list.push(...value5);
    }
  }
  return value ? 'warn' : value2 ? 'error' : value3 ? 'unread' : null;
}

export function fn_Ed2(arg, arg2, arg3, arg4 = 10) {
  const sessionTree = buildSessionTree(arg2, arg3.manualParents);
  return [...sessionTree.activeById.values()].filter(item => item.id !== arg && !sessionTree.parentOf.has(item.id) && !sessionTree.isDescendant(item.id, arg)).sort((value, value2) => (Date.parse(value2.updatedAt) || 0) - (Date.parse(value.updatedAt) || 0) || value.id.localeCompare(value2.id)).slice(0, arg4);
}

export function fn_Mi(arg, arg2) {
  const pinnedIds = arg2.pinnedIds ?? [],
    set = new Set(pinnedIds),
    order = arg2.order ?? [];
  return [...arg].sort((value, value2) => {
    const value3 = set.has(value.id),
      value4 = set.has(value2.id);
    if (value3 !== value4) return value3 ? -1 : 1;
    if (value3 && value4) {
      if (arg2.sortBy === 'manual' && order.length) {
        const value6 = order.indexOf(value.id),
          value7 = order.indexOf(value2.id),
          value8 = (value6 < 0 ? 1 / 0 : value6) - (value7 < 0 ? 1 / 0 : value7);
        if (value8) return value8;
      }
      const value5 = pinnedIds.indexOf(value.id) - pinnedIds.indexOf(value2.id);
      if (value5) return value5;
    }
    if (arg2.sortBy === 'manual' && order.length) {
      const value5 = order.indexOf(value.id),
        value6 = order.indexOf(value2.id),
        value7 = (value5 < 0 ? 1 / 0 : value5) - (value6 < 0 ? 1 / 0 : value6);
      if (value7) return value7;
    }
    return (arg2.sortBy === 'title' ? value.title.localeCompare(value2.title, 'zh-Hans', {
      numeric: true
    }) : (Date.parse(value2.updatedAt) || 0) - (Date.parse(value.updatedAt) || 0)) || value.id.localeCompare(value2.id);
  });
}

export function fn_Pd2(arg, arg2, arg3) {
  const value = arg.indexOf(arg2);
  if (value < 0) return null;
  const value2 = arg3 === 'up' ? value - 1 : value + 1;
  if (value2 < 0 || value2 >= arg.length) return null;
  const list = [...arg];
  return list[value] = list[value2], list[value2] = arg2, list;
}

export function fn_xd(arg, arg2, arg3) {
  const map = new Map(arg2.map(item => [item.id, item])),
    map2 = new Map(arg.map(item => [item.id, item])),
    sessionTree = buildSessionTree(arg, arg3.manualParents ?? {}),
    localeLowerCase = (arg3.query ?? '').normalize('NFKC').trim().toLocaleLowerCase(),
    value = arg.filter(item => {
      const value3 = fn_Je(item),
        value4 = fn_pt(item),
        value5 = isLeadSession(item),
        value6 = value4 && fn_Ui(item, map2);
      if (arg3.archived) {
        if (!value3 && !value6) return false;
      } else if (value3 || arg3.excludeIds?.has(item.id) || !localeLowerCase && sessionTree.parentOf.has(item.id) || (value4 || value5) && !localeLowerCase || arg3.filter && !arg3.filter(item)) return false;
      return !localeLowerCase || `${item.title}
${map.get(item.projectId)?.title ?? ''}
${item.firstMessage ?? ''}`.normalize('NFKC').toLocaleLowerCase().includes(localeLowerCase);
    }),
    value2 = fn_Mi(value, {
      sortBy: arg3.sortBy,
      order: arg3.order,
      pinnedIds: arg3.archived ? [] : arg3.pinnedIds
    }),
    map3 = new Map();
  for (const item of value2) {
    const value3 = arg3.groupBy === 'project' && fn_dt(item),
      id = !arg3.archived && item.scheduleId ? scheduledText : arg3.groupBy === 'project' ? value3 ? noFolderText : item.projectId : fn_Li(item.updatedAt, arg3.now),
      label = id === scheduledText ? '' : arg3.groupBy === 'project' ? value3 ? '' : map.get(id)?.title ?? '' : id;
    if (!map3.has(id)) {
      map3.set(id, {
        id,
        label,
        items: []
      });
    }
    map3.get(id).items.push(item);
  }
  // Sessions of scheduled tasks come first, however the rest is grouped.
  return [...map3.values()].sort((value3, value4) => Number(value4.id === scheduledText) - Number(value3.id === scheduledText) || (arg3.groupBy === 'date' ? ['today', 'yesterday', 'week', 'older'].indexOf(value3.id) - ['today', 'yesterday', 'week', 'older'].indexOf(value4.id) : value3.id === noFolderText && value4.id !== noFolderText ? -1 : value4.id === noFolderText && value3.id !== noFolderText ? 1 : value3.label.localeCompare(value4.label, 'zh-Hans', {
    numeric: true
  }) || value3.id.localeCompare(value4.id)));
}

export function fn_Nd(arg, arg2, arg3) {
  const value = arg.indexOf(arg2),
    value2 = arg.indexOf(arg3);
  if (value < 0 || value2 < 0 || value === value2) return [...arg];
  const list = [...arg];
  return list.splice(value, 1), list.splice(value2, 0, arg2), list;
}

export function fn_assistantMessage(arg) {
  for (let value = arg.length - 1; value >= 0; value--) {
    const value2 = arg[value];
    if (!value2 || typeof value2 != 'object') continue;
    const value3 = value2;
    if ((value3.kind === 'assistant.message' || value3.kind === 'message.user') && typeof value3.payload?.messageId == 'string') return value3.payload.messageId;
  }
  return null;
}

export const const_Td2 = ['all', 'sessions', 'projects', 'schedules'];

export function fn_Rd2(text, arg) {
  if (!text) return [];
  const value = arg.normalize('NFKC').trim();
  if (!value) return [{
    text,
    match: false
  }];
  const localeLowerCase = text.toLocaleLowerCase(),
    localeLowerCase2 = value.toLocaleLowerCase(),
    list = [];
  let count = 0;
  for (; count < text.length;) {
    const value2 = localeLowerCase.indexOf(localeLowerCase2, count);
    if (value2 < 0) {
      list.push({
        text: text.slice(count),
        match: false
      });
      break;
    }
    if (value2 > count) {
      list.push({
        text: text.slice(count, value2),
        match: false
      });
    }
    list.push({
      text: text.slice(value2, value2 + localeLowerCase2.length),
      match: true
    });
    count = value2 + localeLowerCase2.length;
  }
  return list;
}

export function fn_Kd2(arg) {
  const map = new Map(arg.projects.map(project => [project.id, project])),
    map2 = new Map();
  for (const leadProject of arg.leadProjects) {
    if (!leadProject.archived && isLeadEnabled(leadProject) && leadProject.leadSessionId) {
      map2.set(leadProject.leadSessionId, leadProject);
    }
  }
  const sessionTree = buildSessionTree(arg.sessions, arg.manualParents ?? {}),
    localeLowerCase = arg.query.normalize('NFKC').trim().toLocaleLowerCase(),
    value = arg.tab === 'all' || arg.tab === 'sessions',
    value2 = arg.tab === 'all' || arg.tab === 'projects',
    value3 = arg.tab === 'all' || arg.tab === 'schedules',
    list = [];
  if (value) for (const session of arg.sessions) {
    if (fn_Je(session)) continue;
    const value5 = map.get(session.projectId),
      value6 = fn_dt(session) ? '' : value5?.title || value5?.rootPath || '',
      badge = isLeadSession(session) ? 'project' : session.collabRole === 'collaborator' ? 'collaborator' : session.collabRole === 'worker' ? 'worker' : fn_pt(session) ? 'side' : null;
    if (localeLowerCase) {
      const localeLowerCase2 = session.title.normalize('NFKC').toLocaleLowerCase(),
        value7 = fn_dt(session) ? '' : `${value5?.title ?? ''}
${value5?.rootPath ?? ''}`.normalize('NFKC').toLocaleLowerCase(),
        localeLowerCase3 = (session.firstMessage ?? '').normalize('NFKC').toLocaleLowerCase();
      if (!localeLowerCase2.includes(localeLowerCase) && !value7.includes(localeLowerCase) && !localeLowerCase3.includes(localeLowerCase)) continue;
      const snippet = !localeLowerCase2.includes(localeLowerCase) && localeLowerCase3.includes(localeLowerCase) ? session.firstMessage ?? '' : undefined;
      list.push({
        key: `session:${session.id}`,
        kind: 'session',
        id: session.id,
        title: session.title,
        subtitle: value6 || undefined,
        snippet,
        badge,
        updatedAt: session.updatedAt,
        parentSessionId: sessionTree.parentOf.get(session.id) ?? null,
        projectId: session.projectId
      });
    } else {
      if (arg.tab === 'all' && map2.has(session.id) || badge === 'collaborator' || badge === 'worker') continue;
      list.push({
        key: `session:${session.id}`,
        kind: 'session',
        id: session.id,
        title: session.title,
        subtitle: value6 || undefined,
        badge,
        updatedAt: session.updatedAt,
        parentSessionId: sessionTree.parentOf.get(session.id) ?? null,
        projectId: session.projectId
      });
    }
  }
  const list2 = [];
  if (value2) for (const leadProject of arg.leadProjects) {
    if (leadProject.archived || !isLeadEnabled(leadProject)) continue;
    const title = projectTitle(leadProject);
    localeLowerCase && !`${title}
${leadProject.rootPath ?? ''}
${leadProject.goal ?? ''}`.normalize('NFKC').toLocaleLowerCase().includes(localeLowerCase) || list2.push({
      key: `project:${leadProject.id}`,
      kind: 'project',
      id: leadProject.id,
      title,
      subtitle: leadProject.rootPath || undefined,
      badge: 'project',
      icon: leadProject.icon,
      updatedAt: leadProject.lastActiveAt ?? '',
      leadSessionId: leadProject.leadSessionId ?? null,
      projectId: leadProject.id
    });
  }
  const list3 = [];
  if (value3) for (const schedule of arg.schedules) {
    if (localeLowerCase) {
      if (!`${schedule.name}
${schedule.prompt ?? ''}`.normalize('NFKC').toLocaleLowerCase().includes(localeLowerCase)) continue;
    } else if (arg.tab === 'all') continue;
    list3.push({
      key: `schedule:${schedule.id}`,
      kind: 'schedule',
      id: schedule.id,
      title: schedule.name,
      subtitle: schedule.prompt?.slice(0, 80),
      updatedAt: schedule.updatedAt ?? '',
      projectId: schedule.projectId ?? null
    });
  }
  const set = new Set(list2.map(item => item.leadSessionId).filter(item => !!item)),
    value4 = [...(arg.tab === 'all' && localeLowerCase ? list.filter(item => !set.has(item.id)) : list), ...list2, ...list3].sort((value5, value6) => (Date.parse(value6.updatedAt) || 0) - (Date.parse(value5.updatedAt) || 0) || value5.title.localeCompare(value6.title, 'zh-Hans', {
      numeric: true
    }) || value5.id.localeCompare(value6.id));
  return localeLowerCase ? value4.slice(0, 40) : value4.slice(0, arg.recentLimit);
}

export class Class_Hi extends Error {
  code;
  constructor(code, arg) {
    super(arg ?? code);
    this.code = code;
  }
}

export function fn_workbenchSchedules(arg, arg2) {
  const fn = async arg3 => {
    const value = await arg2(arg3);
    if (!value.ok) throw new Class_Hi(value.error?.code ?? 'INTERNAL', value.error?.message);
    return value;
  };
  return {
    list: () => arg('GET', '/workbench/schedules'),
    runs: arg3 => arg('GET', `/workbench/schedules/${encodeURIComponent(arg3)}/runs`),
    rules: scheduleId => arg('GET', `/workbench/schedules/${encodeURIComponent(scheduleId)}/rules`),
    revokeRule: (scheduleId, ruleId) => fn({
      type: 'schedule.revoke_rule',
      scheduleId,
      ruleId
    }),
    previewTimes: (cronExpr, timezone, arg3) => arg('POST', '/workbench/schedules/preview-times', {
      cronExpr,
      timezone,
      n: arg3
    }),
    create: input => fn({
      type: 'schedule.create',
      input
    }),
    update: (scheduleId, patch) => fn({
      type: 'schedule.update',
      scheduleId,
      patch
    }),
    pause: scheduleId => fn({
      type: 'schedule.pause',
      scheduleId
    }),
    resume: scheduleId => fn({
      type: 'schedule.resume',
      scheduleId
    }),
    remove: scheduleId => fn({
      type: 'schedule.delete',
      scheduleId
    }),
    runNow: scheduleId => fn({
      type: 'schedule.run_now',
      scheduleId
    })
  };
}
