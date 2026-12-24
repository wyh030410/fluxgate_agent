import { Transition, h } from "vue";
import { START_LOCATION } from "vue-router";
import { const_Bd, fn_Br, fn_Ua, fn_bn, fn_un } from "@/vendor/nuxt.js";

const const_HI = {
  layout: false
};

const const_qI = {
  layout: false
};

const const_VI = {
  layout: 'studio'
};

const const_WI = {
  layout: 'studio'
};

const const_zI = {
  key: 'workbench'
};

export const const_account = [{
  name: 'index',
  path: '/',
  component: () => import('@/pages/home/Index.vue')
}, {
  name: 'account',
  path: '/account',
  component: () => import('@/pages/account/Account.vue')
}, {
  name: 'dev-flow',
  path: '/dev/flow',
  component: () => import('@/pages/dev-flow/Flow.vue')
}, {
  name: 'dev-tree',
  path: '/dev/tree',
  component: () => import('@/pages/dev-tree/Tree.vue')
}, {
  name: 'settings',
  path: '/settings',
  component: () => import('@/pages/settings/Settings3.vue')
}, {
  name: 'dev-quick',
  path: '/dev/quick',
  component: () => import('@/pages/dev-quick/Quick.vue')
}, {
  name: 'dev-collab',
  path: '/dev/collab',
  component: () => import('@/pages/dev-collab/Collab.vue')
}, {
  name: 'dev-models',
  path: '/dev/models',
  component: () => import('@/pages/dev-models/Models.vue')
}, {
  name: 'dev-account',
  path: '/dev/account',
  component: () => import('@/pages/dev-account/Account.vue')
}, {
  name: 'dev-media-chat',
  path: '/dev/media-chat',
  component: () => import('@/pages/dev-media-chat/MediaChat.vue')
}, {
  name: 'dev-usage-meter',
  path: '/dev/usage-meter',
  component: () => import('@/pages/dev-usage-meter/UsageMeter.vue')
}, {
  name: 'dev-project-icons',
  path: '/dev/project-icons',
  component: () => import('@/pages/dev-project-icons/ProjectIcons.vue')
}, {
  name: 'workbench-ui-basic',
  path: '/workbench-ui-basic',
  meta: const_HI || {},
  component: () => import('@/pages/dev-ui-basic/WorkbenchUiBasic.vue')
}, {
  name: 'workbench-ui-overlay',
  path: '/workbench-ui-overlay',
  meta: const_qI || {},
  component: () => import('@/pages/dev-ui-overlay/WorkbenchUiOverlay.vue')
}, {
  name: 'drama-detail',
  path: '/drama/:id',
  component: () => import('@/pages/drama-detail/Detail.vue')
}, {
  name: 'drama-episode',
  path: '/drama/:id/episode/:episodeNumber',
  meta: const_VI || {},
  component: () => import('@/pages/drama-episode/Episode.vue')
}, {
  name: 'director-workspace',
  path: '/director/:id',
  meta: const_WI || {},
  component: () => import('@/pages/director/Workspace.vue')
}, {
  name: 'quick-session',
  path: '/quick/:id',
  component: () => import('@/pages/quick-session/Session.vue')
}, {
  name: 'workbench',
  path: '/workbench/:sessionId?',
  meta: const_zI || {},
  component: () => import('@/workbench/WorkbenchPage.vue')
}, {
  name: 'dev-tree',
  path: '/dev/tree',
  component: () => import('@/pages/dev-tree/Tree.vue')
}];

export const fn_O02 = (arg, arg2) => ({
  default: () => arg ? h(Transition, arg === true ? {} : arg, arg2) : arg2.default?.()
});

const const_KI = /(:\w+)\([^)]+\)/g;

const const_GI = /(:\w+)[?+*]/g;

const const_QI2 = /:\w+/g;

function fn_ab(arg) {
  const value = arg?.meta.key ?? arg.path.replace(const_KI, '$1').replace(const_GI, '$1').replace(const_QI2, arg2 => arg.params[arg2.slice(1)]?.toString() || '');
  return typeof value == 'function' ? value(arg) : value;
}

function fn_YI(arg, arg2) {
  return arg === arg2 || arg2 === START_LOCATION ? false : fn_ab(arg) !== fn_ab(arg2) ? true : !arg.matched.every((item, index) => item.components && item.components.default === arg2.matched[index]?.components?.default);
}

function fn_ib(arg) {
  return Array.isArray(arg) ? arg : [arg];
}

export function fn_D0(arg) {
  const list = [];
  for (const item of arg) {
    if (item) {
      list.push({
        ...item,
        onAfterLeave: item.onAfterLeave ? fn_ib(item.onAfterLeave) : undefined,
        onBeforeLeave: item.onBeforeLeave ? fn_ib(item.onBeforeLeave) : undefined
      });
    }
  }
  return const_Bd(...list);
}

const const_XI = {
  scrollBehavior(arg, arg2, arg3) {
    const value = fn_un(),
      scrollBehaviorType = fn_bn().options?.scrollBehaviorType ?? 'auto';
    return arg.path.replace(/\/$/, '') === arg2.path.replace(/\/$/, '') ? arg2.hash && !arg.hash ? {
      left: 0,
      top: 0
    } : arg.hash ? {
      el: arg.hash,
      top: fn_L0(arg.hash),
      behavior: scrollBehaviorType
    } : false : (typeof arg.meta.scrollToTop == 'function' ? arg.meta.scrollToTop(arg, arg2) : arg.meta.scrollToTop) === false ? false : arg2 === START_LOCATION ? fn_rb(arg, arg2, arg3, scrollBehaviorType) : new Promise(resolve => {
      const fn = () => {
        requestAnimationFrame(() => resolve(fn_rb(arg, arg2, arg3, scrollBehaviorType)));
      };
      value.hooks.hookOnce('page:loading:end', () => {
        const value2 = value['~transitionPromise'];
        if (value2) {
          value2.then(fn);
        } else {
          fn();
        }
      });
    });
  }
};

function fn_L0(arg) {
  try {
    const element = document.querySelector(arg);
    if (element) return (Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0) + (Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
  } catch {}
  return 0;
}

function fn_rb(arg, arg2, arg3, arg4) {
  if (arg3) return arg3;
  const value = fn_YI(arg, arg2);
  return arg.hash ? {
    el: arg.hash,
    top: fn_L0(arg.hash),
    behavior: value ? arg4 : 'instant'
  } : {
    left: 0,
    top: 0
  };
}

const const_JI = {
  hashMode: false,
  scrollBehaviorType: 'auto'
};

export const const_Ms = {
  ...const_JI,
  ...const_XI
};

export const fn_ZI = async (arg, arg2) => {
  let value, value2;
  if (!arg.meta?.validate) return;
  const value3 = ([value, value2] = fn_Br(() => Promise.resolve(arg.meta.validate(arg))), value = await value, value2(), value);
  if (value3 === true) return;
  const value4 = fn_Ua({
    fatal: true,
    status: value3 && (value3.status || value3.statusCode) || 404,
    statusText: value3 && (value3.statusText || value3.statusMessage) || `Page Not Found: ${arg.fullPath}`,
    data: {
      path: arg.fullPath
    }
  });
  return typeof window < 'u' && window.history.pushState({}, '', arg2.fullPath), value4;
};

export const const_M0 = 1;

const const_eP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const const_tP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

const const_nP = /^(fluxgate|local|pending):[A-Za-z0-9_.-]{1,128}$/;

export function fn_Rn(arg) {
  return typeof arg == 'string' && const_eP.test(arg);
}

export function fn_Kc(arg) {
  return typeof arg == 'string' && const_tP.test(arg) && !Number.isNaN(Date.parse(arg));
}

export function fn_Oh(arg) {
  return typeof arg == 'string' && const_nP.test(arg);
}

export function fn_oP() {
  return globalThis.crypto.randomUUID();
}

function fn_ri(arg) {
  return arg === null ? 'null' : Array.isArray(arg) ? 'array' : typeof arg;
}

export const schema = {
  unknown: () => null,
  string: (arg = {}) => (arg2, arg3) => typeof arg2 != 'string' ? `${arg3}: expected string, got ${fn_ri(arg2)}` : arg.min !== undefined && arg2.length < arg.min ? `${arg3}: shorter than ${arg.min}` : arg.max !== undefined && arg2.length > arg.max ? `${arg3}: longer than ${arg.max}` : null,
  number: (arg = {}) => (arg2, arg3) => typeof arg2 != 'number' || !Number.isFinite(arg2) ? `${arg3}: expected finite number, got ${fn_ri(arg2)}` : arg.int && !Number.isInteger(arg2) ? `${arg3}: expected integer` : arg.min !== undefined && arg2 < arg.min ? `${arg3}: below ${arg.min}` : arg.max !== undefined && arg2 > arg.max ? `${arg3}: above ${arg.max}` : null,
  boolean: () => (arg, arg2) => typeof arg == 'boolean' ? null : `${arg2}: expected boolean, got ${fn_ri(arg)}`,
  uuid: () => (arg, arg2) => fn_Rn(arg) ? null : `${arg2}: expected uuid`,
  iso: () => (arg, arg2) => fn_Kc(arg) ? null : `${arg2}: expected ISO time`,
  account: () => (arg, arg2) => fn_Oh(arg) ? null : `${arg2}: expected account id`,
  literal: (...arg) => (arg2, arg3) => arg.includes(arg2) ? null : `${arg3}: expected one of ${arg.map(item => JSON.stringify(item)).join(', ')}`,
  oneOf: arg => (arg2, arg3) => typeof arg2 == 'string' && arg.includes(arg2) ? null : `${arg3}: expected one of ${arg.join(', ')}`,
  optional: arg => (arg2, arg3) => arg2 === undefined ? null : arg(arg2, arg3),
  nullable: arg => (arg2, arg3) => arg2 === null ? null : arg(arg2, arg3),
  array: (arg, arg2 = {}) => (arg3, arg4) => {
    if (!Array.isArray(arg3)) return `${arg4}: expected array, got ${fn_ri(arg3)}`;
    if (arg2.max !== undefined && arg3.length > arg2.max) return `${arg4}: more than ${arg2.max} items`;
    for (let count = 0; count < arg3.length; count++) {
      const value = arg(arg3[count], `${arg4}[${count}]`);
      if (value) return value;
    }
    return null;
  },
  record: arg => (arg2, arg3) => {
    if (!isPlainObject(arg2)) return `${arg3}: expected object, got ${fn_ri(arg2)}`;
    for (const [item, item2] of Object.entries(arg2)) {
      const value = arg(item2, `${arg3}.${item}`);
      if (value) return value;
    }
    return null;
  },
  object: arg => (arg2, arg3) => {
    if (!isPlainObject(arg2)) return `${arg3}: expected object, got ${fn_ri(arg2)}`;
    for (const [item, item2] of Object.entries(arg)) {
      const value = item2(arg2[item], `${arg3}.${item}`);
      if (value) return value;
    }
    return null;
  },
  json: () => (arg, arg2) => {
    try {
      return JSON.stringify(arg), arg === undefined ? `${arg2}: undefined is not JSON` : null;
    } catch {
      return `${arg2}: not JSON-serializable`;
    }
  }
};

export function isPlainObject(arg) {
  return typeof arg == 'object' && arg !== null && !Array.isArray(arg);
}
