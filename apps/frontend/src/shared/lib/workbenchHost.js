import { Fragment, Suspense, defineComponent, h, inject, nextTick, onBeforeUnmount, provide, ref, shallowReactive, shallowRef, watch } from "vue";
import { RouterView } from "vue-router";
import { const_CA, const_IA2, const_Ka, const_Lg, const_iE, const_r0, fn_bn, fn_jI, fn_sf, fn_un, fn_zn } from "@/vendor/nuxt.js";
import { fn_D0, fn_O02 } from "@/shared/lib/routes.js";
import { const_fP, const_gP, const_mP, const_uP } from "@/shared/lib/router.js";
import { const_FP2, const_yP, fn_W0, fn_q0 } from "@/shared/lib/theme.js";
import { const_aN, const_dN } from "@/shared/lib/i18n.js";
import { const_o7, const_uiMode, useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { useSettingsDialog } from "@/shared/lib/settingsDialogState.js";

function fn_d7(arg) {
  const value = arg.indexOf('#'),
    path3 = value >= 0 ? arg.slice(0, value) : arg,
    value2 = path3.indexOf('?');
  return value2 < 0 ? {
    path: path3,
    search: ''
  } : {
    path: path3.slice(0, value2),
    search: path3.slice(value2)
  };
}

const const_u7 = fn_zn(() => {
  const value = fn_bn(),
    {
      isOpen,
      activeSection
    } = useSettingsDialog(),
    fn = (arg, isColdStart = false) => {
      const {
          path: path3,
          search
        } = fn_d7(arg),
        value2 = fn_q0({
          path: path3,
          search,
          isColdStart,
          settingsOpen: isOpen.value,
          settingsSection: activeSection.value
        });
      fn_W0(value2);
    };
  fn(value.currentRoute.value.fullPath, true);
  value.beforeEach(arg => {
    fn(arg.fullPath, false);
  });
  value.afterEach(arg => {
    fn(arg.fullPath, false);
  });
  watch([isOpen, activeSection], () => {
    fn(value.currentRoute.value.fullPath, false);
  });
});

const const_sm = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const const_Qo = shallowRef([]);

export function fn_am() {
  return globalThis.window?.studioDesktop?.workbench ?? null;
}

function fn_p7(arg) {
  const value = /^\/workbench\/([^/?#]+)/.exec(String(arg || ''));
  return value && const_sm.test(value[1]) ? value[1] : null;
}

function fn_f7(arg) {
  const value = fn_p7(arg);
  if (!value) return [];
  const value2 = String(arg).split('?', 2)[1]?.split('#', 1)[0] ?? '',
    value3 = new URLSearchParams(value2).get('splitSession');
  return value3 && const_sm.test(value3) && value3 !== value ? [value, value3] : [value];
}

function fn_h1(arg, arg2) {
  const status = arg2.status;
  if (status !== 'failed' && status !== 'unavailable') return arg.filter(item => item.key !== arg2.key);
  const value = {
    key: arg2.key,
    sessionId: arg2.sessionId,
    title: arg2.title,
    kind: arg2.kind,
    status
  };
  return arg.some(item => item.key === arg2.key) ? arg.map(item => item.key === arg2.key ? value : item) : [...arg, value];
}

export function fn_exe(arg) {
  const_Qo.value = const_Qo.value.filter(item => item.key !== arg);
}

function fn_workbench2(arg, arg2 = fn_am()) {
  if (!arg2) return () => {};
  let value;
  const fn = arg3 => {
    const value4 = fn_f7(arg3),
      value5 = JSON.stringify(value4);
    if (value5 !== value) {
      value = value5;
      try {
        arg2.setVisibleSession?.(value4.length > 1 ? value4 : value4[0] ?? null);
      } catch {}
    }
  };
  fn(arg.currentPath());
  arg.afterEach(fn);
  const value2 = arg2.onOpenSession?.(arg3 => {
      if (const_sm.test(arg3)) {
        arg.push(`/workbench/${arg3}`);
      }
    }) ?? (() => {}),
    value3 = arg2.onNotifyStatus?.(arg3 => {
      const_Qo.value = fn_h1(const_Qo.value, arg3);
      // The session list then shows at once that it waits.
      if (arg3.kind === 'approvalNeeded') useWorkbenchHost().refreshLists().catch(() => {});
    }) ?? (() => {}),
    fn2 = () => fn(globalThis.document?.visibilityState === 'hidden' ? '' : arg.currentPath());
  return globalThis.document?.addEventListener?.('visibilitychange', fn2), () => {
    value2();
    value3();
    globalThis.document?.removeEventListener?.('visibilitychange', fn2);
  };
}

export async function fn_txe(arg, arg2 = fn_am()) {
  if (!arg2?.retryNotice) return false;
  try {
    const value = await arg2.retryNotice(arg);
    return value.ok && value.retried ? (const_Qo.value = const_Qo.value.filter(item => item.key !== arg), true) : value.ok && value.retried === false ? (const_Qo.value = const_Qo.value.filter(item => item.key !== arg), true) : false;
  } catch {
    return false;
  }
}

export async function fn_nxe(arg = fn_am()) {
  if (arg?.pendingNotices) try {
    const value = await arg.pendingNotices();
    if (!value.ok || !Array.isArray(value.notices)) return;
    let value2 = const_Qo.value;
    for (const notice of value.notices) {
      value2 = fn_h1(value2, notice);
    }
    const_Qo.value = value2;
  } catch {}
}

const const_m7 = fn_zn(() => {
  const value = fn_bn();
  fn_workbench2({
    currentPath: () => value.currentRoute.value.fullPath,
    afterEach: arg => {
      value.afterEach(arg2 => arg(arg2.fullPath));
    },
    push: arg => value.push(arg)
  });
});

export const const_g7 = [const_CA, const_IA2, const_uP, const_fP, const_mP, const_gP, const_yP, const_FP2, const_aN, const_dN, const_uiMode, const_o7, const_u7, const_m7];

const fn_m1 = (name = 'RouteProvider') => defineComponent({
  name,
  props: {
    route: {
      type: Object,
      required: true
    },
    vnode: Object,
    vnodeRef: Object,
    renderKey: String,
    trackRootNodes: Boolean
  },
  setup(arg) {
    const renderKey = arg.renderKey,
      route = arg.route,
      value = {};
    for (const value2 in arg.route) {
      Object.defineProperty(value, value2, {
        get: () => renderKey === arg.renderKey ? arg.route[value2] : route[value2],
        enumerable: true
      });
    }
    return provide(const_Ka, shallowReactive(value)), () => arg.vnode ? h(arg.vnode, {
      ref: arg.vnodeRef
    }) : arg.vnode;
  }
});

const const_b7 = fn_m1();

const weakMap2 = new WeakMap();

export const const_v7 = defineComponent({
  name: 'NuxtPage',
  inheritAttrs: false,
  props: {
    name: {
      type: String
    },
    transition: {
      type: [Boolean, Object],
      default: undefined
    },
    keepalive: {
      type: [Boolean, Object],
      default: undefined
    },
    route: {
      type: Object
    },
    pageKey: {
      type: [Function, String],
      default: null
    }
  },
  setup(arg, {
    attrs,
    slots,
    expose
  }) {
    const value = fn_un(),
      vnodeRef = ref(),
      value2 = inject(const_Ka, null);
    let value3;
    expose({
      pageRef: vnodeRef
    });
    const value4 = inject(const_r0, null);
    let value5;
    const value6 = value.deferHydration();
    let value7 = false,
      count = 0;
    if (value.isHydrating) {
      const value9 = value.hooks.hookOnce('app:error', value6);
      fn_bn().beforeEach(value9);
    }
    if (arg.pageKey) {
      watch(() => arg.pageKey, (arg2, arg3) => {
        if (arg2 !== arg3) {
          value.callHook('page:loading:start');
        }
      });
    }
    let value8 = false;
    {
      const value9 = fn_bn().beforeResolve(() => {
        value8 = false;
      });
      onBeforeUnmount(() => {
        value9();
        value6();
      });
    }
    return () => h(RouterView, {
      name: arg.name,
      route: arg.route,
      ...attrs
    }, {
      default: arg2 => {
        const value9 = fn_y7(value2, arg2.route, arg2.Component),
          value10 = value2 && value2.matched.length === arg2.route.matched.length;
        if (!arg2.Component) {
          if (value5 && !value10) return value5;
          value6();
          return;
        }
        if (value5 && value4 && !value4.isCurrent(arg2.route)) return value5;
        if (value9 && value2 && (!value4 || value4?.isCurrent(value2))) return value10 || value5 ? value5 : null;
        const value11 = fn_sf(arg2, arg.pageKey),
          value12 = fn__7(value2, arg2.route, arg2.Component);
        if (!value.isHydrating && value3 === value11 && !value12) {
          nextTick(() => {
            if (!value8) {
              value8 = true;
              value.callHook('page:loading:end');
            }
          });
        }
        if (value7 && value3 !== value11) {
          count++;
        }
        value3 = value11;
        const trackRootNodes = !!(arg.transition ?? arg2.route.meta.pageTransition ?? const_Lg),
          value13 = trackRootNodes && fn_D0([arg.transition, arg2.route.meta.pageTransition, const_Lg, {
            onAfterLeave() {
              value['~transitionFinish']?.();
              delete value['~transitionFinish'];
              delete value['~transitionPromise'];
              value.callHook('page:transition:finish', arg2.Component);
            }
          }]),
          value14 = arg.keepalive ?? arg2.route.meta.keepalive ?? const_iE;
        return value5 = fn_O02(trackRootNodes && value13, fn_jI(value14, h(Suspense, {
          key: count,
          suspensible: true,
          onPending: () => {
            value7 = true;
            if (trackRootNodes && !value['~transitionPromise']) {
              value['~transitionPromise'] = new Promise(resolve => {
                value['~transitionFinish'] = resolve;
              });
            }
            value.callHook('page:start', arg2.Component);
          },
          onResolve: async () => {
            value7 = false;
            try {
              await nextTick();
              value._route.sync?.();
              await value.callHook('page:finish', arg2.Component);
              if (!value8 && !value12) {
                value8 = true;
                await value.callHook('page:loading:end');
              }
            } finally {
              value6();
            }
          }
        }, {
          default: () => {
            const value15 = {
              key: value11 || undefined,
              vnode: slots.default ? fn_w7(slots.default, arg2) : arg2.Component,
              route: arg2.route,
              renderKey: value11 || undefined,
              trackRootNodes,
              vnodeRef
            };
            if (!value14) return h(const_b7, value15);
            const type = arg2.Component.type,
              value16 = type;
            let value17 = weakMap2.get(value16);
            return value17 || (value17 = fn_m1(type.name || type.__name), weakMap2.set(value16, value17)), h(value17, value15);
          }
        }))).default(), value5;
      }
    });
  }
});

function fn_y7(route, route2, Component) {
  if (!route) return false;
  const index = route2.matched.findIndex(item => item.components?.default === Component?.type);
  return !index || index === -1 ? false : route2.matched.slice(0, index).some((item, index2) => item.components?.default !== route.matched[index2]?.components?.default) || Component && fn_sf({
    route: route2,
    Component
  }) !== fn_sf({
    route,
    Component
  });
}

function fn__7(arg, arg2, arg3) {
  return arg ? arg2.matched.findIndex(item => item.components?.default === arg3?.type) < arg2.matched.length - 1 : false;
}

function fn_w7(arg, arg2) {
  const value = arg(arg2);
  return value.length === 1 ? h(value[0]) : h(Fragment, undefined, value);
}
