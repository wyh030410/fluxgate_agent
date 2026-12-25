import { const_U82, max8, max9 } from "@/shared/lib/environmentContracts.js";
import { ENVIRONMENTS, STATUSES } from "@/sidebar/lib/sessionFilter.js";

const fluxgateWorkbenchSessionSidebarV1Text = 'fluxgate.workbench.session-sidebar.v1';

export const sessionsText = '__sessions__';

export const noFolderText = '__no_folder__';

/** The group of the sessions that scheduled tasks started. */
export const scheduledText = '__scheduled__';

export function fn_dt(arg) {
  return arg.noFolder === true;
}

export function fn_dd(arg) {
  try {
    const value = JSON.parse(arg?.getItem(fluxgateWorkbenchSessionSidebarV1Text) ?? '{}');
    return {
      groupBy: value?.groupBy === 'date' ? 'date' : 'project',
      sortBy: ['title', 'manual'].includes(value?.sortBy) ? value.sortBy : 'updated',
      status: STATUSES.includes(value?.status) ? value.status : 'all',
      environment: ENVIRONMENTS.includes(value?.environment) ? value.environment : 'all',
      ...(Array.isArray(value?.order) ? {
        order: [...new Set(value.order.filter(item => typeof item == 'string'))]
      } : {})
    };
  } catch {
    return {
      groupBy: 'project',
      sortBy: 'updated',
      status: 'all',
      environment: 'all'
    };
  }
}

export function fn_cd(arg, arg2) {
  try {
    return arg?.setItem(fluxgateWorkbenchSessionSidebarV1Text, JSON.stringify(arg2)), !!arg;
  } catch {
    return false;
  }
}

export function fn_ud(arg) {
  const value = arg.trim();
  return value && value.length <= 200 ? value : null;
}

export function fn_Wt(arg) {
  const value = arg.trim();
  return value.length >= 1 && value.length <= max8 ? value : null;
}

export function fn_Li(arg, arg2 = new Date()) {
  const time = new Date(arg).getTime(),
    time2 = new Date(arg2.getFullYear(), arg2.getMonth(), arg2.getDate()).getTime(),
    time3 = new Date(arg2.getFullYear(), arg2.getMonth(), arg2.getDate() - 1).getTime(),
    time4 = new Date(arg2.getFullYear(), arg2.getMonth(), arg2.getDate() - 6).getTime();
  return time >= time2 ? 'today' : time >= time3 ? 'yesterday' : time >= time4 ? 'week' : 'older';
}

export function isLeadSession(arg) {
  return arg.role === 'lead';
}

export function fn_pt(arg) {
  return arg.role === 'side' || !!arg.leadSessionId;
}

export function fn_Je(arg) {
  return !!arg.archivedAt || arg.state === 'archived';
}

export function fn_Ui(arg, arg2) {
  if (!fn_pt(arg)) return false;
  if (arg.orphanSide === true) return true;
  if (arg.orphanSide === false) return false;
  if (!arg.leadSessionId) return true;
  const value = arg2.get(arg.leadSessionId);
  return !!value && fn_Je(value);
}

export function isLeadEnabled(arg) {
  return typeof arg.leadEnabled == 'boolean' ? arg.leadEnabled : !!(arg.leadSessionId || arg.goal?.trim());
}

export function projectTitle(arg) {
  const value = arg.title?.trim();
  if (value) return value;
  const value2 = arg.rootPath?.trim() ?? '';
  return value2.split(/[\\/]/).filter(Boolean).pop() || value2;
}

export function fn_hd(arg) {
  if (!arg || typeof arg != 'object' || Array.isArray(arg)) return {
    ...const_U82,
    pinnedIds: [],
    unreadIds: [],
    sections: [],
    manualParents: {},
    sessionOrder: []
  };
  const value = arg,
    fn = arg2 => Array.isArray(arg2) ? [...new Set(arg2.filter(item => typeof item == 'string' && item.length > 0))] : [],
    sections = Array.isArray(value.sections) ? value.sections.filter(section => !!section && typeof section == 'object' && typeof section.id == 'string' && typeof section.name == 'string' && section.name.trim().length > 0).slice(0, max9).map(item => ({
      id: item.id,
      name: item.name.trim().slice(0, max8),
      ...(item.collapsed !== undefined ? {
        collapsed: !!item.collapsed
      } : {}),
      sessionIds: fn(item.sessionIds),
      ...(item.sortBy === 'updated' || item.sortBy === 'title' || item.sortBy === 'manual' ? {
        sortBy: item.sortBy
      } : {})
    })) : [],
    manualParents = {};
  if (value.manualParents && typeof value.manualParents == 'object' && !Array.isArray(value.manualParents)) for (const [item, item2] of Object.entries(value.manualParents)) {
    if (typeof item == 'string' && typeof item2 == 'string' && item && item2 && item !== item2) {
      manualParents[item] = item2;
    }
  }
  const sortOverrides = {};
  if (value.sortOverrides && typeof value.sortOverrides == 'object' && !Array.isArray(value.sortOverrides)) for (const [item, item2] of Object.entries(value.sortOverrides)) {
    if (item2 === 'updated' || item2 === 'title' || item2 === 'manual') {
      sortOverrides[item] = item2;
    }
  }
  return {
    pinnedIds: fn(value.pinnedIds),
    unreadIds: fn(value.unreadIds),
    sections,
    manualParents,
    sessionOrder: fn(value.sessionOrder),
    ...(Object.keys(sortOverrides).length ? {
      sortOverrides
    } : {}),
    ...(value.projectsCollapsed !== undefined ? {
      projectsCollapsed: !!value.projectsCollapsed
    } : {}),
    ...(Array.isArray(value.collapsedParents) ? {
      collapsedParents: fn(value.collapsedParents)
    } : {})
  };
}

export function fn_md(arg, arg2) {
  const value = arg.pinnedIds.includes(arg2);
  return {
    ...arg,
    pinnedIds: value ? arg.pinnedIds.filter(pinnedId => pinnedId !== arg2) : [arg2, ...arg.pinnedIds]
  };
}

export function fn_vd(arg, arg2) {
  const value = arg.unreadIds.includes(arg2);
  return {
    ...arg,
    unreadIds: value ? arg.unreadIds.filter(unreadId => unreadId !== arg2) : [...arg.unreadIds, arg2]
  };
}

export function fn_pd(arg, arg2) {
  return arg.unreadIds.includes(arg2) ? {
    ...arg,
    unreadIds: arg.unreadIds.filter(unreadId => unreadId !== arg2)
  } : arg;
}

export function fn_fd(arg, arg2, arg3, arg4) {
  const name = fn_Wt(arg2);
  if (!name || arg.sections.length >= max9) return null;
  const id = `sec_${globalThis.crypto?.randomUUID?.().replace(/-/g, '').slice(0, 12) ?? String(Date.now())}`,
    value = arg3 ? arg.sections.map(section2 => ({
      ...section2,
      sessionIds: section2.sessionIds.filter(sessionId => sessionId !== arg3)
    })) : [...arg.sections],
    section = {
      id,
      name,
      collapsed: false,
      sessionIds: arg3 ? [arg3] : []
    },
    manualParents = {
      ...arg.manualParents
    };
  return arg3 && delete manualParents[arg3], {
    section,
    org: {
      ...arg,
      sections: [...value, section],
      manualParents
    }
  };
}

export function fn__d(arg, arg2, arg3) {
  const name = fn_Wt(arg3);
  return name ? {
    ...arg,
    sections: arg.sections.map(section => section.id === arg2 ? {
      ...section,
      name
    } : section)
  } : arg;
}

export function fn_bd(arg, arg2) {
  const sortOverrides = arg.sortOverrides ? {
    ...arg.sortOverrides
  } : undefined;
  return sortOverrides && delete sortOverrides[arg2], {
    ...arg,
    sections: arg.sections.filter(section => section.id !== arg2),
    ...(sortOverrides && Object.keys(sortOverrides).length ? {
      sortOverrides
    } : {
      sortOverrides: undefined
    })
  };
}

export function fn_yd(arg, arg2) {
  return {
    ...arg,
    sections: arg.sections.map(section => section.id === arg2 ? {
      ...section,
      collapsed: !section.collapsed
    } : section)
  };
}

export function fn_wd(arg, arg2, arg3) {
  const sections = arg.sections.map(section => {
      const sessionIds = section.sessionIds.filter(sessionId => sessionId !== arg2);
      return section.id === arg3 ? {
        ...section,
        sessionIds: [arg2, ...sessionIds]
      } : {
        ...section,
        sessionIds
      };
    }),
    manualParents = {
      ...arg.manualParents
    };
  return delete manualParents[arg2], {
    ...arg,
    sections,
    manualParents
  };
}

export function fn_kd(arg, arg2, arg3) {
  const manualParents = {
    ...arg.manualParents
  };
  if (!arg3 || arg3 === arg2) return delete manualParents[arg2], {
    ...arg,
    manualParents
  };
  const set = new Set([arg2]);
  let value = arg3;
  for (; value;) {
    if (set.has(value)) return arg;
    set.add(value);
    value = manualParents[value];
  }
  manualParents[arg2] = arg3;
  const sections = arg.sections.map(section => ({
    ...section,
    sessionIds: section.sessionIds.filter(sessionId => sessionId !== arg2)
  }));
  return {
    ...arg,
    manualParents,
    sections
  };
}

export function fn_gd(arg, arg2, arg3) {
  const list = [...new Set(arg3)],
    sortOverrides = {
      ...(arg.sortOverrides ?? {}),
      [arg2]: 'manual'
    };
  if (arg2 === sessionsText) {
    const value = arg.sessionOrder.filter(item => !list.includes(item));
    return {
      ...arg,
      sessionOrder: [...list, ...value],
      sortOverrides
    };
  }
  const sections = arg.sections.map(section => {
    if (section.id !== arg2) return section;
    const value = section.sessionIds.filter(sessionId => !list.includes(sessionId));
    return {
      ...section,
      sessionIds: [...list, ...value],
      sortBy: 'manual'
    };
  });
  return {
    ...arg,
    sections,
    sortOverrides
  };
}

export function fn_Sd(arg, arg2, sortBy) {
  const sortOverrides = {
    ...(arg.sortOverrides ?? {}),
    [arg2]: sortBy
  };
  if (arg2 === sessionsText) return {
    ...arg,
    sortOverrides
  };
  const sections = arg.sections.map(section => section.id === arg2 ? {
    ...section,
    sortBy
  } : section);
  return {
    ...arg,
    sections,
    sortOverrides
  };
}

export function fn_Sd2(arg, arg2) {
  const collapsedParents = arg.collapsedParents ?? [],
    collapsedParents2 = collapsedParents.includes(arg2) ? collapsedParents.filter(collapsedParent => collapsedParent !== arg2) : [...collapsedParents, arg2];
  return {
    ...arg,
    collapsedParents: collapsedParents2
  };
}

export function fn_Cd2(arg) {
  return {
    ...arg,
    projectsCollapsed: !arg.projectsCollapsed
  };
}

function fn_zi(arg, arg2) {
  const value = arg2[arg.id];
  if (value && value !== arg.id) return value;
  const value2 = !!arg.forkFromMessageId;
  return !value2 && arg.parentSessionId && arg.parentSessionId !== arg.id ? arg.parentSessionId : arg.role === 'side' && arg.leadSessionId && arg.leadSessionId !== arg.id ? arg.leadSessionId : !value2 && arg.startedBySessionId && arg.startedBySessionId !== arg.id ? arg.startedBySessionId : null;
}

export function buildSessionTree(arg, arg2 = {}) {
  const map = new Map();
  for (const item of arg) {
    if (!fn_Je(item)) {
      map.set(item.id, item);
    }
  }
  const map2 = new Map();
  for (const item of map.values()) {
    const value = fn_zi(item, arg2);
    if (value && map.has(value) && value !== item.id) {
      map2.set(item.id, value);
    }
  }
  const map3 = new Map();
  for (const [item, item2] of map2.entries()) {
    const set = new Set([item]);
    let value = item2,
      value2 = false;
    for (; value;) {
      if (set.has(value)) {
        value2 = true;
        break;
      }
      set.add(value);
      value = map2.get(value);
    }
    if (!value2) {
      map3.set(item, item2);
    }
  }
  const map4 = new Map();
  for (const [item, item2] of map3.entries()) {
    const value = map.get(item);
    if (!value) continue;
    const value2 = map4.get(item2) ?? [];
    value2.push(value);
    map4.set(item2, value2);
  }
  for (const item of map4.values()) {
    item.sort((value, value2) => (Date.parse(value2.updatedAt) || 0) - (Date.parse(value.updatedAt) || 0) || value.id.localeCompare(value2.id));
  }
  function isDescendant(arg3, arg4) {
    let value = map3.get(arg3);
    const set = new Set();
    for (; value && !set.has(value);) {
      if (value === arg4) return true;
      set.add(value);
      value = map3.get(value);
    }
    return false;
  }
  return {
    activeById: map,
    parentOf: map3,
    childrenByParent: map4,
    isDescendant
  };
}
