import { computed, ref } from "vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";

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

const const_stepsComposerTitle = [{
  id: 'composer',
  selectors: ['[data-testid="workbench-composer"]', '[data-testid="workbench-model-trigger"]'],
  preferredSide: 'top',
  titleKey: 'workbenchCollab.tour.steps.composer.title',
  descKey: 'workbenchCollab.tour.steps.composer.desc'
}, {
  id: 'collab',
  selectors: ['[data-testid="collab-entry-trigger"]', '[data-testid="workbench-composer"]'],
  preferredSide: 'top',
  titleKey: 'workbenchCollab.tour.steps.collab.title',
  descKey: 'workbenchCollab.tour.steps.collab.desc'
}, {
  id: 'decisions',
  selectors: ['[data-panel-open="decisions"]', '[data-testid="collab-decision-card"]', '[data-testid="workbench-transcript"]', '[data-testid="workbench-new-session-draft"]'],
  preferredSide: 'bottom',
  titleKey: 'workbenchCollab.tour.steps.decisions.title',
  descKey: 'workbenchCollab.tour.steps.decisions.desc'
}, {
  id: 'billing',
  selectors: ['[data-testid="sidebar-settings"]', '[data-testid="workbench-settings-trigger"]', '[data-testid="workbench-composer"]'],
  preferredSide: 'right',
  titleKey: 'workbenchCollab.tour.steps.billing.title',
  descKey: 'workbenchCollab.tour.steps.billing.desc'
}, {
  id: 'help',
  selectors: ['[data-testid="help-menu-trigger"]', '[data-testid="sidebar-settings"]'],
  preferredSide: 'right',
  titleKey: 'workbenchCollab.tour.steps.help.title',
  descKey: 'workbenchCollab.tour.steps.help.desc'
}];

const fluxgateAgentWbTourV1Key = 'fluxgate-agent:wb-tour:v1:';

function fn_mC(arg) {
  return `${fluxgateAgentWbTourV1Key}${arg.trim() || 'anonymous'}`;
}

function fn_dSe(arg, arg2) {
  if (!arg || !arg.trim()) return true;
  const value = arg2 ?? (typeof globalThis < 'u' ? globalThis.localStorage : null);
  if (!value) return false;
  try {
    return value.getItem(fn_mC(arg)) === '1';
  } catch {
    return false;
  }
}

function fn_gC2(arg, arg2) {
  if (!arg || !arg.trim()) return;
  const value = arg2 ?? (typeof globalThis < 'u' ? globalThis.localStorage : null);
  if (value) try {
    value.setItem(fn_mC(arg), '1');
  } catch {}
}

const onboardingWorkbenchTourSeenText = 'onboarding.workbenchTourSeen';

async function fn_pSe(arg, arg2 = {}) {
  if (!arg || !arg.trim()) return true;
  const value = fn_dSe(arg, arg2.storage);
  let value2 = null;
  try {
    value2 = arg2.remote ? await arg2.remote.read() : null;
  } catch {
    value2 = null;
  }
  return value2 === true ? (value || fn_gC2(arg, arg2.storage), true) : value ? (value2 === false && arg2.remote && arg2.remote.write().catch(() => {}), true) : false;
}

async function fn_e_(arg, arg2 = {}) {
  if (!(!arg || !arg.trim())) {
    fn_gC2(arg, arg2.storage);
    try {
      await arg2.remote?.write();
    } catch {}
  }
}

export function fn_cEe(arg, arg2) {
  const tourSteps = arg2?.strings?.tourSteps,
    map5 = new Map();
  if (Array.isArray(tourSteps)) {
    tourSteps.forEach((tourStep, index) => {
      if (!tourStep || typeof tourStep != 'object') return;
      const id = tourStep.id || const_stepsComposerTitle[index]?.id;
      if (id) {
        map5.set(id, tourStep);
      }
    });
  } else if (tourSteps && typeof tourSteps == 'object') for (const [item, item2] of Object.entries(tourSteps)) {
    if (item2 && typeof item2 == 'object') {
      map5.set(item, item2);
    }
  }
  return const_stepsComposerTitle.map(item => {
    const value = map5.get(item.id),
      title = typeof value?.title == 'string' && value.title.trim() ? value.title.trim() : arg(item.titleKey),
      description = typeof value?.description == 'string' && value.description.trim() ? value.description.trim() : arg(item.descKey);
    return {
      id: item.id,
      selectors: item.selectors,
      preferredSide: item.preferredSide,
      title,
      description
    };
  });
}

function fn_workbench3(arg) {
  return arg ? arg === '/workbench' || arg.startsWith('/workbench/') : false;
}

const active = ref(false);

const stepIndex = ref(0);

const const_fi = ref(null);

const totalSteps = const_stepsComposerTitle.length;

let const_xr = null;

let const_kp = null;

function fn_Sp4() {
  let workbenchHost;
  try {
    workbenchHost = useWorkbenchHost();
  } catch {
    return null;
  }
  const value = onboardingWorkbenchTourSeenText;
  return {
    async read() {
      const value2 = (workbenchHost.settings.value ?? (await workbenchHost.refreshSettings()))?.account?.[value];
      return typeof value2 == 'boolean' ? value2 : null;
    },
    async write() {
      const value2 = await workbenchHost.setSetting(value, true);
      if (value2) throw new Error(value2.message);
    }
  };
}

export function fn_hSe() {
  const stepId = computed(() => const_stepsComposerTitle[stepIndex.value]?.id ?? const_stepsComposerTitle[0].id);
  function maybeAutoStart(value, arg) {
    if (!value || !fn_workbench3(arg) || (const_fi.value = value, active.value)) return Promise.resolve(false);
    if (const_xr && const_kp === value) return const_xr;
    const_kp = value;
    const value2 = (async () => (await fn_pSe(value, {
      remote: fn_Sp4()
    })) || active.value || const_fi.value !== value ? false : (stepIndex.value = 0, active.value = true, true))().finally(() => {
      if (const_xr === value2) {
        const_xr = null;
        const_kp = null;
      }
    });
    return const_xr = value2, value2;
  }
  function replay(value) {
    if (value) {
      const_fi.value = value;
    }
    stepIndex.value = 0;
    active.value = true;
  }
  function next() {
    if (stepIndex.value + 1 >= totalSteps) {
      finish();
      return;
    }
    stepIndex.value += 1;
  }
  function prev() {
    if (stepIndex.value > 0) {
      stepIndex.value -= 1;
    }
  }
  function finish() {
    active.value = false;
    fn_e_(const_fi.value, {
      remote: fn_Sp4()
    });
  }
  function skip() {
    active.value = false;
    fn_e_(const_fi.value, {
      remote: fn_Sp4()
    });
  }
  function setAccount(value) {
    const_fi.value = value;
  }
  return {
    active,
    stepIndex,
    stepId,
    totalSteps,
    maybeAutoStart,
    replay,
    next,
    prev,
    finish,
    skip,
    setAccount
  };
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
