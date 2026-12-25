import { reactive } from "vue";
import { request } from "@/shared/lib/api.js";
import { fn_Gle } from "@/shared/lib/planErrors.js";

let const_jy3 = null;

export async function fn_browserEnabled2(arg, arg2) {
  const_jy3 = arg;
  arg2.setPersist(async arg3 => {
    const value = const_jy3;
    if (value) for (const item of fn_Gle(arg3)) {
      await value.setSetting(item.key, item.value);
    }
  });
  const machine = (arg.settings.value ?? (await arg.refreshSettings()))?.machine ?? null;
  if (machine) {
    await arg2.syncSettings({
      'browser.enabled': machine['browser.enabled'],
      'browser.keepCookies': machine['browser.keepCookies'],
      'browser.openLinksIn': machine['browser.openLinksIn']
    });
  }
}

export const const_xue = ['default', 'acceptEdits', 'plan'];

export function fn_Wxe(arg) {
  return {
    lead: arg ? {
      ...arg.lead
    } : {
      model: 'opus-5.5',
      effort: 'low'
    },
    side: arg ? {
      ...arg.side
    } : {
      model: 'opus-5.5',
      effort: 'high'
    },
    permissionMode: arg?.permissionMode ?? null,
    reportToLead: arg?.reportToLead ?? true
  };
}

function fn_iC(arg, arg2, arg3) {
  if (!arg2) return [...arg3];
  const value = arg === null ? arg2.find(item => item.isDefault) : arg2.find(item => item.id === arg);
  return value ? arg3.length ? value.efforts.filter(effort => arg3.includes(effort)) : [...value.efforts] : arg === null ? [...arg3] : [];
}

export function fn_zxe(arg, arg2, arg3) {
  if (arg.model !== null && arg2) {
    const value = arg2.find(item => item.id === arg.model);
    if (!value) return 'model_unknown';
    if (!value.available) return 'model_unavailable';
  }
  return arg.effort !== null && !fn_iC(arg.model, arg2, arg3).includes(arg.effort) ? 'effort_unsupported' : null;
}

export function fn_Kxe2(arg, model, arg2, arg3) {
  const value = fn_iC(model, arg2, arg3);
  if (arg.effort && value.includes(arg.effort)) return {
    model,
    effort: arg.effort
  };
  const value2 = model ? arg2?.find(arg4 => arg4.id === model) : null;
  return {
    model,
    effort: value2?.defaultEffort && value.includes(value2.defaultEffort) ? value2.defaultEffort : null
  };
}

export function fn_Gxe(arg, arg2) {
  const value = {};
  for (const item of ['lead', 'side']) {
    const value2 = {};
    if (arg[item].model !== arg2[item].model) {
      value2.model = arg2[item].model;
    }
    if (arg[item].effort !== arg2[item].effort) {
      value2.effort = arg2[item].effort;
    }
    if (Object.keys(value2).length) {
      value[item] = value2;
    }
  }
  return arg.permissionMode !== arg2.permissionMode && (value.permissionMode = arg2.permissionMode), arg.reportToLead !== arg2.reportToLead && (value.reportToLead = arg2.reportToLead), value;
}

function fn_Eue(arg, arg2) {
  return {
    lead: {
      model: arg.model,
      effort: arg.effort
    },
    side: {
      ...arg2.side
    },
    permissionMode: const_xue.includes(arg.permissionMode) ? arg.permissionMode : null,
    reportToLead: arg2.reportToLead
  };
}

const workbenchLeadPath = '/workbench/lead';

export function fn_projects(arg) {
  const newId = arg.newId ?? (() => globalThis.crypto.randomUUID()),
    fn = arg2 => arg.request('POST', `${workbenchLeadPath}/commands`, {
      ...arg2,
      commandId: newId(),
      clientId: arg.clientId,
      clientKind: arg.clientKind ?? 'desktop'
    }),
    fn2 = (arg2, arg3) => arg.request('GET', `${workbenchLeadPath}/projects/${encodeURIComponent(arg2)}/${arg3}`);
  return {
    async applyWizard(projectId2, arg2, arg3) {
      await fn({
        type: 'project.initialize',
        projectId: projectId2,
        goal: arg2.goal,
        defaults: fn_Eue(arg2, arg3)
      });
    },
    settings: arg2 => fn2(arg2, 'settings'),
    usage: arg2 => fn2(arg2, 'usage'),
    memory: arg2 => fn2(arg2, 'memory'),
    memoryFile: (arg2, arg3) => fn2(arg2, 'memory-file?name=' + encodeURIComponent(arg3)),
    library: arg2 => fn2(arg2, 'library'),
    libraryFile: (arg2, arg3) => fn2(arg2, 'library-file?name=' + encodeURIComponent(arg3)),
    projects: () => arg.request('GET', workbenchLeadPath + '/projects'),
    projectCommand: (projectId2, type, arg2 = {}) => fn({
      ...arg2,
      projectId: projectId2,
      type
    }),
    info: arg2 => arg.request('GET', `${workbenchLeadPath}/sessions/${encodeURIComponent(arg2)}`),
    projectDefaults: arg2 => arg.request('GET', `${workbenchLeadPath}/projects/${encodeURIComponent(arg2)}`),
    setRole: (sessionId3, role2) => fn({
      type: 'session.set_role',
      sessionId: sessionId3,
      role: role2
    }),
    markResolved: (sessionId3, summary = '') => fn({
      type: 'session.mark_resolved',
      sessionId: sessionId3,
      summary
    }),
    reopen: sessionId3 => fn({
      type: 'session.reopen',
      sessionId: sessionId3
    }),
    updateDefaults: (projectId2, defaults3) => fn({
      type: 'project.update_defaults',
      projectId: projectId2,
      defaults: defaults3
    })
  };
}

function fn_Iue(arg) {
  return !arg || typeof arg != 'object' || !arg.session || typeof arg.session.id != 'string' || !Array.isArray(arg.sides) ? null : {
    sessionId: arg.session.id,
    projectId: arg.session.projectId,
    role: arg.session.role,
    sides: arg.sides.length,
    projectPaused: arg.projectPaused === true,
    leadId: arg.lead?.id ?? null
  };
}

export function fn_Qxe2(arg) {
  return !!arg && (arg.role === 'lead' || arg.sides > 0);
}

export function fn_Yxe2(arg) {
  return arg ? arg.role === 'lead' ? 'unsetLead' : 'setLead' : null;
}

export function fn_Xxe2(arg) {
  return arg === 'setLead' ? 'lead' : 'normal';
}

export function fn_Jxe2(arg, arg2, arg3 = {
  set: (arg4, arg5, ...arg6) => globalThis.setTimeout(arg4, arg5, ...arg6),
  clear: arg4 => globalThis.clearTimeout(arg4)
}) {
  let value = null,
    count = 0;
  return Object.assign((arg4 = Date.now()) => {
    if (value) return;
    const value2 = Math.max(0, count + arg2 - arg4);
    value = arg3.set(() => {
      value = null;
      count = Date.now();
      arg();
    }, value2);
  }, {
    dispose: () => {
      if (value) {
        arg3.clear(value);
      }
      value = null;
    }
  });
}

const state3 = reactive({
  marks: {},
  sideIds: {},
  pendingSideByParent: {},
  schedules: null,
  projectTick: 0
});

let const_By4 = null;

let clientId = null;

const map3 = new Map();

const map4 = new Map();

function client2() {
  return clientId ??= `win-${globalThis.crypto.randomUUID()}`, const_By4 ??= fn_projects({
    request: (arg, arg2, arg3) => request(arg, arg2, arg3),
    clientId
  }), const_By4;
}

export function useSessionMarks() {
  function fn(arg) {
    return client2().info(arg).then(result => {
      const value = fn_Iue(result);
      return value ? (state3.marks[arg] = value, state3.sideIds[arg] = Array.isArray(result?.sides) ? result.sides.map(side => side.id) : []) : (delete state3.marks[arg], delete state3.sideIds[arg]), value;
    }, () => (delete state3.marks[arg], delete state3.sideIds[arg], null));
  }
  function load(arg, arg2) {
    const value = map3.get(arg);
    if (value) {
      if (!arg2?.fresh) return value;
      let value3 = map4.get(arg);
      return value3 || (value3 = value.then(() => {
        map4.delete(arg);
        const value4 = fn(arg).finally(() => {
          if (map3.get(arg) === value4) {
            map3.delete(arg);
          }
        });
        return map3.set(arg, value4), value4;
      }), map4.set(arg, value3)), value3;
    }
    const value2 = fn(arg).finally(() => {
      if (map3.get(arg) === value2) {
        map3.delete(arg);
      }
    });
    return map3.set(arg, value2), value2;
  }
  async function setRole(arg, arg2) {
    const value = await client2().setRole(arg, arg2),
      projectId2 = state3.marks[arg]?.projectId,
      value2 = Object.values(state3.marks).filter(item => item.sessionId === arg || projectId2 && item.projectId === projectId2).map(item => item.sessionId);
    return await Promise.all([...new Set([arg, ...value2])].map(item => load(item))), value;
  }
  return {
    state: state3,
    client: client2,
    load,
    setRole,
    mark: arg => arg ? state3.marks[arg] ?? null : null,
    sideIds: arg => arg ? state3.sideIds[arg] ?? [] : [],
    openSideInParent(arg, arg2) {
      state3.pendingSideByParent[arg] = arg2;
    },
    consumePendingSide(arg) {
      const value = state3.pendingSideByParent[arg] ?? null;
      return value !== null && delete state3.pendingSideByParent[arg], value;
    },
    openSchedules(projectId2 = null) {
      state3.schedules = {
        projectId: projectId2
      };
    },
    closeSchedules() {
      state3.schedules = null;
    },
    requestOpenSide(arg, arg2) {
      state3.pendingSideByParent[arg] = arg2;
    },
    peekPendingSide(arg) {
      return state3.pendingSideByParent[arg] ?? null;
    },
    async projectChanged(arg) {
      state3.projectTick++;
      const value = Object.values(state3.marks).filter(item => !arg || item.projectId === arg).map(item => item.sessionId);
      await Promise.all(value.map(item => load(item)));
    }
  };
}

export const const_sessionStatusEnabled = {
  'sessionStatus.enabled': true,
  'hooks.enabled': true,
  'sessionTitles.enabled': true,
  'skills.overrides': {},
  'workflows.dynamic': true,
  'summaries.enabled': true,
  'unrelatedTask.mode': 'ask',
  outputStyle: 'default',
  'outputStyle.custom': '',
  'autoArchive.afterDays': 0,
  'pr.autoCreate': false,
  'pr.createAsDraft': false,
  'pr.autoFix': false,
  'pr.autoArchive': false,
  'browser.enabled': true,
  'computerUse.enabled': false,
  'keepAwake.enabled': true,
  'keepAwake.schedules': false,
  'appearance.codeTheme': 'default',
  'appearance.diffColors': 'default',
  'appearance.codeFontFamily': '',
  'appearance.codeFontSize': 14,
  'notifications.taskDone': true,
  'notifications.approvalNeeded': true,
  'notifications.scheduledResult': true,
  'wellbeing.breakReminderMinutes': 0,
  'wellbeing.lateNightReminder': false,
  'desktop.launchOnStartup': false,
  'desktop.minimizeToTray': true,
  'desktop.globalShortcut': null,
  'desktop.autoUpdate': true
};

export const const_promptAdditionsEnabled2 = {
  'promptAdditions.enabled': true,
  customInstructions: '',
  'defaults.model': null,
  'defaults.effort': null,
  'defaults.permissionMode': 'default',
  'permissions.allowBypass': false,
  'worktree.enabledByDefault': false,
  'worktree.branchPrefix': 'fluxgate/',
  'suggestions.enabled': false,
  'agents.progressSummaries': false,
  'models.askBeforeSwitch': false,
  'defaults.fallbackModels': [],
  'transcript.viewMode': 'normal',
  locale: 'zh',
  'auth.mode': 'fluxgate',
  'worktree.root': null,
  'notifications.enabled': true,
  'browser.keepCookies': false,
  'network.proxyUrl': null,
  'webFetch.skipDomainCheck': false,
  'ui.mode': 'code'
};
