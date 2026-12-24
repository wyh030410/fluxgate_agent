import { defineAsyncComponent, isReadonly, reactive, shallowReactive, shallowRef } from "vue";
import { START_LOCATION, createRouter, createWebHistory } from "vue-router";
import { fn_Br, fn_CE, fn_Hc, fn_Hd, fn_Ig, fn_La, fn_Qw, fn_R0, fn_Ua, fn_Xw, fn_a0, fn_bn, fn_c0, fn_g0, fn_or, fn_un, fn_wE, fn_zn } from "@/vendor/nuxt.js";
import { const_Ms, const_account, fn_Rn, fn_ZI } from "@/shared/lib/routes.js";

export function fn_Gc(arg, value, arg2 = '$') {
  const error2 = arg(value, arg2);
  return error2 ? {
    ok: false,
    error: error2
  } : {
    ok: true,
    value
  };
}

export function fn_aP(arg) {
  const all = new URLSearchParams(arg).getAll('workbenchSession');
  return all.length === 1 && fn_Rn(all[0] ?? '');
}

function readWorkbenchRoute(arg) {
  if (!fn_aP(arg)) return null;
  const uRLSearchParams = new URLSearchParams(arg),
    query = {};
  for (const item of new Set(uRLSearchParams.keys())) {
    const all = uRLSearchParams.getAll(item);
    query[item] = all.length > 1 ? all : all[0] ?? '';
  }
  const value = uRLSearchParams.get('workbenchSession');
  return {
    path: uRLSearchParams.has('workbenchPanel') ? '/workbench' : `/workbench/${value}`,
    query
  };
}

const fn_rP = arg => {
  if (arg.path !== '/') return;
  const value = arg.fullPath.includes('?') ? arg.fullPath.slice(arg.fullPath.indexOf('?') + 1).split('#')[0] : '',
    workbenchRoute = readWorkbenchRoute(value);
  if (workbenchRoute) return fn_wE(workbenchRoute, {
    replace: true
  });
};

const fn_lP = arg => {
  const value = fn_g0({
    path: arg.path
  });
  if (value.redirect) {
    const href = value.redirect.includes('#') ? value.redirect : value.redirect + arg.hash;
    return fn_or(href, {
      acceptRelative: true
    }) ? (window.location.href = href, false) : href;
  }
};

const const_cP = [fn_ZI, fn_rP, fn_lP];

export const const_af = {};

function fn_dP(arg, arg2, arg3) {
  const {
      pathname,
      search,
      hash
    } = arg2,
    value = arg.indexOf('#');
  if (value > -1) {
    const value4 = hash.includes(arg.slice(value)) ? arg.slice(value).length : 1;
    let value5 = hash.slice(value4);
    return value5[0] !== '/' && (value5 = '/' + value5), fn_Ig(value5, '');
  }
  const value2 = fn_Ig(pathname, arg),
    value3 = !arg3 || fn_Xw(value2, arg3) ? value2 : arg3;
  return value3 + (value3.includes('?') ? '' : search) + hash;
}

export const const_uP = fn_zn({
  name: 'nuxt:router',
  enforce: 'pre',
  async setup(arg) {
    let value,
      value2,
      baseURL = fn_a0().app.baseURL;
    const history2 = const_Ms.history?.(baseURL) ?? createWebHistory(baseURL),
      routes = const_Ms.routes ? ([value, value2] = fn_Br(() => const_Ms.routes(const_account)), value = await value, value2(), value ?? const_account) : const_account;
    let value3;
    const router = createRouter({
      ...const_Ms,
      scrollBehavior: (arg2, arg3, arg4) => {
        if (arg3 === START_LOCATION) {
          value3 = arg4;
          return;
        }
        if (const_Ms.scrollBehavior) {
          if (router.options.scrollBehavior = const_Ms.scrollBehavior, 'scrollRestoration' in window.history) {
            const value9 = router.beforeEach(() => {
              value9();
              window.history.scrollRestoration = 'manual';
            });
          }
          return const_Ms.scrollBehavior(arg2, START_LOCATION, value3 || arg4);
        }
      },
      history: history2,
      routes
    });
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'auto';
    }
    arg.vueApp.use(router);
    const state4 = shallowRef(router.currentRoute.value);
    router.afterEach((arg2, value9) => {
      state4.value = value9;
    });
    Object.defineProperty(arg.vueApp.config.globalProperties, 'previousRoute', {
      get: () => state4.value
    });
    const value4 = fn_dP(baseURL, window.location, arg.payload.path),
      currentRoute = shallowRef(router.currentRoute.value),
      sync = () => {
        currentRoute.value = router.currentRoute.value;
      };
    router.afterEach((arg2, arg3) => {
      if (arg2.matched.at(-1)?.components?.default === arg3.matched.at(-1)?.components?.default) {
        sync();
      }
    });
    const value5 = {
      sync
    };
    for (const value9 in currentRoute.value) {
      Object.defineProperty(value5, value9, {
        get: () => currentRoute.value[value9],
        enumerable: true
      });
    }
    arg._route = shallowReactive(value5);
    arg._middleware ||= {
      global: [],
      named: {}
    };
    const value6 = fn_Hd();
    router.afterEach(async (arg2, arg3, arg4) => {
      delete arg._processingMiddleware;
      if (!arg.isHydrating && value6.value) {
        await arg.runWithContext(fn_CE);
      }
      if (arg4) {
        await arg.callHook('page:loading:end');
      }
    });
    try {
      [value, value2] = fn_Br(() => router.isReady());
      await value;
      value2();
    } catch (error2) {
      [value, value2] = fn_Br(() => arg.runWithContext(() => fn_La(error2)));
      await value;
      value2();
    }
    const value7 = value4 !== router.currentRoute.value.fullPath ? router.resolve(value4) : router.currentRoute.value,
      value8 = arg.isHydrating && arg.payload.prerenderedAt && arg.payload.path && value4 !== arg.payload.path && fn_Xw(router.currentRoute.value.path, arg.payload.path);
    sync();
    const _layout = arg.payload.state._layout;
    return router.beforeEach(async (arg2, arg3) => {
      await arg.callHook('page:loading:start');
      arg2.meta = reactive(arg2.meta);
      if (arg.isHydrating && _layout && !isReadonly(arg2.meta.layout)) {
        arg2.meta.layout = _layout;
      }
      arg._processingMiddleware = true;
      {
        const set25 = new Set([...const_cP, ...arg._middleware.global]);
        for (const item of arg2.matched) {
          const middleware = item.meta.middleware;
          if (middleware) for (const item2 of fn_R0(middleware)) {
            set25.add(item2);
          }
        }
        const value9 = fn_g0({
          path: arg2.path
        });
        if (value9.appMiddleware) for (const value10 in value9.appMiddleware) {
          if (value9.appMiddleware[value10]) {
            set25.add(value10);
          } else {
            set25.delete(value10);
          }
        }
        for (const item of set25) {
          const value10 = typeof item == 'string' ? arg._middleware.named[item] || (await const_af[item]?.().then(arg4 => arg4.default || arg4)) : item;
          if (!value10) throw new Error(`Unknown route middleware: '${item}'.`);
          try {
            const value11 = await arg.runWithContext(() => value10(arg2, arg3));
            if (!arg.payload.serverRendered && arg.isHydrating && (value11 === false || value11 instanceof Error)) {
              const value12 = value11 || fn_Ua({
                status: 404,
                statusText: `Page Not Found: ${value4}`
              });
              return await arg.runWithContext(() => fn_La(value12)), false;
            }
            if (value11 === true) continue;
            if (value11 === false) return value11;
            if (value11) return fn_c0(value11) && value11.fatal && (await arg.runWithContext(() => fn_La(value11))), value11;
          } catch (error2) {
            const value11 = fn_Ua(error2);
            return value11.fatal && (await arg.runWithContext(() => fn_La(value11))), value11;
          }
        }
      }
    }), router.onError(async () => {
      delete arg._processingMiddleware;
      await arg.callHook('page:loading:end');
    }), router.afterEach(arg2 => {
      if (arg2.matched.length === 0 && !value6.value) return arg.runWithContext(() => fn_La(fn_Ua({
        status: 404,
        fatal: false,
        statusText: `Page not found: ${arg2.fullPath}`,
        data: {
          path: arg2.fullPath
        }
      })));
    }), arg.hooks.hookOnce('app:created', async () => {
      try {
        if ('name' in value7 && (value7.name = undefined), value8) {
          const value9 = router.resolve(arg.payload.path);
          if ('name' in value9) {
            value9.name = undefined;
          }
          await router.replace({
            ...value9,
            force: true
          });
          arg.hooks.hookOnce('app:suspense:resolve', async () => {
            await router.replace({
              ...value7,
              force: true
            });
          });
        } else {
          await router.replace({
            ...value7,
            force: true
          });
        }
        router.options.scrollBehavior = const_Ms.scrollBehavior;
      } catch (error2) {
        await arg.runWithContext(() => fn_La(error2));
      }
    }), {
      provide: {
        router
      }
    };
  }
});

export const requestIdleCallback = globalThis.requestIdleCallback || (arg => {
  const value = Date.now(),
    value2 = {
      didTimeout: false,
      timeRemaining: () => Math.max(0, 50 - (Date.now() - value))
    };
  return setTimeout(() => {
    arg(value2);
  }, 1);
});

export const cancelIdleCallback = globalThis.cancelIdleCallback || (arg => {
  clearTimeout(arg);
});

export const fn_pP = arg => {
  const value = fn_un();
  if (value.isHydrating) {
    value.hooks.hookOnce('app:suspense:resolve', () => {
      requestIdleCallback(() => arg());
    });
  } else {
    requestIdleCallback(() => arg());
  }
};

export const const_fP = fn_zn(() => {
  const value = fn_bn();
  fn_pP(() => {
    value.beforeResolve(async () => {
      await new Promise(resolve => {
        setTimeout(resolve, 100);
        requestAnimationFrame(() => {
          setTimeout(resolve, 0);
        });
      });
    });
  });
});

function fn_hP(arg = {}) {
  const path3 = arg.path || window.location.pathname;
  let value = {};
  try {
    value = fn_Hc(sessionStorage.getItem('nuxt:reload') || '{}');
  } catch {}
  if (arg.force || value?.path !== path3 || value?.expires < Date.now()) {
    try {
      sessionStorage.setItem('nuxt:reload', JSON.stringify({
        path: path3,
        expires: Date.now() + (arg.ttl ?? 10000)
      }));
    } catch {}
    if (arg.persistState) try {
      sessionStorage.setItem('nuxt:reload:state', JSON.stringify({
        state: fn_un().payload.state
      }));
    } catch {}
    if (window.location.pathname !== path3) {
      window.location.href = path3;
    } else {
      window.location.reload();
    }
  }
}

export const const_mP = fn_zn({
  name: 'nuxt:chunk-reload',
  setup(arg) {
    const value = fn_bn(),
      value2 = fn_a0(),
      set25 = new Set();
    value.beforeEach(() => {
      set25.clear();
    });
    arg.hook('app:chunkError', ({
      error: error2
    }) => {
      set25.add(error2);
    });
    function fn(arg2) {
      const path3 = fn_Qw(value2.app.baseURL, arg2.fullPath);
      fn_hP({
        path: path3,
        persistState: true
      });
    }
    arg.hook('app:manifest:update', () => {
      value.beforeResolve(fn);
    });
    value.onError((arg2, arg3) => {
      if (set25.has(arg2)) {
        fn(arg3);
      }
    });
  }
});

export const const_gP = fn_zn({
  name: 'nuxt:global-components'
});

export const const_ea3 = {
  default: defineAsyncComponent(() => import('@/layouts/default/index.js').then(result => result.default || result)),
  studio: defineAsyncComponent(() => import('@/layouts/studio/index.js').then(result => result.default || result))
};
