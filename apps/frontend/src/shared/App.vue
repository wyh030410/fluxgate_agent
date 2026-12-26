<script lang="ts">
import { Suspense, computed, defineComponent, h, inject, mergeProps, nextTick, onMounted, onUnmounted, provide, shallowReactive, shallowRef, unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { const_Dg, const_Ka, const_r0, fn_Ud, fn_bn, fn_gA, fn_m0, fn_un } from "@/vendor/nuxt.js";
import { fn_D0, fn_O02, fn_Rn } from "@/shared/lib/routes.js";
import { const_ea3 } from "@/shared/lib/router.js";
import { const_Wd, studioDesktop, useTheme } from "@/shared/lib/theme.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_account, openSettings } from "@/shared/lib/settingsDialogState.js";
import { const_v7 } from "@/shared/lib/workbenchHost.js";
import { ConfigProvider, TooltipProvider } from "@/vendor/reka-ui.js";
import Toaster from "@/shared/Toaster.vue";
import WbAnchoredToast from "@/shared/WbAnchoredToast.vue";
import { fn_settingsAboutCheckFailedToast } from "@/shared/lib/updateCard.js";
import UpdateCard from "@/shared/UpdateCard.vue";
import { fn_migratePhasesMovingProgress } from "@/shared/lib/migrateState.js";
import MigrateOverlay from "@/shared/MigrateOverlay.vue";
import QuitPendingBanner from "@/shared/QuitPendingBanner.vue";
import StartupSplashOverlay from "@/shared/StartupSplashOverlay.vue";
import AccountGlobalDialogs from "@/shared/AccountGlobalDialogs.vue";
import { applyDiffColors, fn_appearanceCodeFontFamily } from "@/shared/lib/codeThemes.js";
import SettingsDialog from "@/shared/SettingsDialog.vue";
import WorkbenchWellbeingReminders from "@/shared/WorkbenchWellbeingReminders.vue";

function fn_sP(arg, arg2) {
  const all = new URLSearchParams(arg).getAll('workbenchSession'),
    sessionId3 = all[0];
  return all.length !== 1 || !sessionId3 || !fn_Rn(sessionId3) ? null : {
    sessionId: sessionId3,
    view: arg2.session(sessionId3),
    state: arg2.sessionState?.(sessionId3) ?? null,
    retry: () => arg2.retrySession?.(sessionId3)
  };
}
const const_k7 = defineComponent({
  name: 'LayoutLoader',
  inheritAttrs: false,
  props: {
    name: String,
    layoutProps: Object
  },
  setup(arg, arg2) {
    return () => h(const_ea3[arg.name], arg.layoutProps, arg2.slots);
  }
});
const props2 = {
  name: {
    type: [String, Boolean, Object],
    default: null
  },
  fallback: {
    type: [String, Object],
    default: null
  }
};
const const_C7 = defineComponent({
  name: 'NuxtLayout',
  inheritAttrs: false,
  props: props2,
  setup(arg, arg2) {
    const value = fn_un(),
      value2 = inject(const_Ka),
      value3 = !value2 || value2 === fn_Ud() ? useRoute() : value2,
      name = computed(() => {
        let value6 = unref(arg.name) ?? value3?.meta.layout ?? fn_m0(value3?.path).appLayout ?? 'default';
        return value6 && !(value6 in const_ea3) && arg.fallback && (value6 = unref(arg.fallback)), value6;
      }),
      layoutRef = shallowRef();
    arg2.expose({
      layoutRef
    });
    const value4 = value.deferHydration();
    if (value.isHydrating) {
      const value6 = value.hooks.hookOnce('app:error', value4);
      fn_bn().beforeEach(value6);
    }
    let value5;
    return () => {
      const hasTransition = !!name.value && name.value in const_ea3 && !!(value3?.meta.layoutTransition ?? const_Dg),
        value6 = hasTransition && fn_D0([value3?.meta.layoutTransition, const_Dg, {
          onBeforeLeave() {
            value['~transitionPromise'] = new Promise(resolve => {
              value['~transitionFinish'] = resolve;
            });
          },
          onAfterLeave() {
            value['~transitionFinish']?.();
            delete value['~transitionFinish'];
            delete value['~transitionPromise'];
          }
        }]),
        value7 = value5;
      return value5 = name.value, fn_O02(value6, {
        default: () => h(Suspense, {
          suspensible: true,
          onResolve: async () => {
            await nextTick(value4);
          }
        }, {
          default: () => h(const_T7, {
            layoutProps: mergeProps(arg2.attrs, value3.meta.layoutProps ?? {}, {
              ref: layoutRef
            }),
            key: name.value || undefined,
            name: name.value,
            shouldProvide: !arg.name,
            isRenderingNewLayout: arg3 => arg3 !== value7 && arg3 === name.value,
            hasTransition
          }, arg2.slots)
        })
      }).default();
    };
  }
});
const const_T7 = defineComponent({
  name: 'NuxtLayoutProvider',
  inheritAttrs: false,
  props: {
    name: {
      type: [String, Boolean]
    },
    layoutProps: {
      type: Object
    },
    hasTransition: {
      type: Boolean
    },
    shouldProvide: {
      type: Boolean
    },
    isRenderingNewLayout: {
      type: Function,
      required: true
    }
  },
  setup(arg, arg2) {
    const name = arg.name;
    if (arg.shouldProvide) {
      provide(const_r0, {
        isCurrent: arg3 => name === false || name === (arg3.meta.layout ?? fn_m0(arg3.path).appLayout ?? 'default')
      });
    }
    const value = inject(const_Ka);
    if (value && value === fn_Ud()) {
      const route = useRoute(),
        value2 = {};
      for (const value3 in route) {
        const value4 = value3;
        Object.defineProperty(value2, value4, {
          enumerable: true,
          get: () => arg.isRenderingNewLayout(arg.name) ? route[value4] : value[value4]
        });
      }
      provide(const_Ka, shallowReactive(value2));
    }
    return () => !name || typeof name == 'string' && !(name in const_ea3) ? arg2.slots.default?.() : h(const_k7, {
      key: name,
      layoutProps: arg.layoutProps,
      name
    }, arg2.slots);
  }
});
function fn_o2e2(arg, arg2) {
  function fn(arg3) {
    const value = arg3;
    value.key !== 'F11' || value.defaultPrevented || value.isComposing || value.repeat || value.ctrlKey || value.altKey || value.metaKey || value.shiftKey || !arg2.documentElement.requestFullscreen || !arg2.exitFullscreen || (value.preventDefault(), (arg2.fullscreenElement ? arg2.exitFullscreen() : arg2.documentElement.requestFullscreen()).catch(() => {}));
  }
  return arg.addEventListener('keydown', fn), () => arg.removeEventListener('keydown', fn);
}
</script>

<script setup lang="ts">
const {
  t
} = useI18n();
const {
  resolvedTheme: resolvedTheme2
} = useTheme();
const closeButton = computed(() => const_Wd.value === 'code');
const position = computed(() => closeButton.value ? 'bottom-right' : 'top-right');
const value = fn_bn();
const workbenchHost = useWorkbenchHost();
const value2 = typeof window < 'u' && fn_sP(window.location.search, workbenchHost) ? fn_o2e2(window, document) : () => {};
fn_gA(() => ({
  title: t('app.title')
}));
const value3 = studioDesktop();
const {
  state: state4,
  begin,
  update,
  end
} = fn_migratePhasesMovingProgress();
const list = [];
typeof window < 'u' && (window.__studioRegisterFlush = arg => (list.push(arg), () => {
  const value8 = list.indexOf(arg);
  if (value8 >= 0) {
    list.splice(value8, 1);
  }
}));
async function fn() {
  await Promise.allSettled(list.map(item => item()));
}
async function fn2(arg = 1500) {
  if (list.length === 0) return;
  let value8 = null;
  try {
    await Promise.race([fn(), new Promise(resolve => {
      value8 = setTimeout(resolve, arg);
    })]);
  } catch {} finally {
    if (value8) {
      clearTimeout(value8);
    }
  }
}
const value4 = value.beforeEach(async (arg, arg2) => {
  const value8 = fn_account(arg.path, arg.query?.tab);
  if (value8) return openSettings(value8), arg2.matched.length > 0 ? false : {
    path: '/',
    replace: true
  };
  if (arg2.matched.length > 0 && arg.path !== arg2.path) {
    await fn2(1500);
  }
});
function fn3() {
  fn();
}
const value5 = fn_settingsAboutCheckFailedToast();
let value6 = null;
let value7 = null;
onMounted(() => {
  try {
    const value8 = Number(localStorage.getItem('fluxgate-agent:ui-zoom'));
    if ([0.75, 0.9, 1, 1.1, 1.25, 1.5].includes(value8)) {
      document.documentElement.style.zoom = String(value8);
    }
  } catch {}
  workbenchHost.refreshSettings().then(result => {
    if (result && typeof document < 'u') {
      fn_appearanceCodeFontFamily(document.documentElement, result);
      applyDiffColors(document.documentElement, result);
    }
  });
  if (typeof window < 'u') {
    window.addEventListener('blur', fn3);
    window.addEventListener('beforeunload', () => {
      fn();
    });
  }
  if (value3) {
    value3.onMigrateProgress(arg => {
      if (arg.phase === 'done') {
        update(arg);
        setTimeout(() => {
          end();
          location.reload();
        }, 800);
        return;
      }
      if (arg.phase === 'error') {
        end();
        return;
      }
      if (!state4.active) {
        begin();
      }
      update(arg);
    });
    if (value3.onFlushRequest) {
      value3.onFlushRequest(async () => {
        await fn();
        value3.flushDone?.();
      });
    }
    value6 = value3.onUpdateState?.(arg => value5.pushed(arg)) ?? null;
    value7 = value3.onUpdateProgress?.(arg => value5.progress(arg)) ?? null;
    value3.getUpdateState?.().then(arg => value5.pushed(arg, {
      snapshot: true
    })).catch(() => {});
  }
});
onUnmounted(() => {
  value2();
  value6?.();
  value7?.();
  value4();
  if (typeof window < 'u') {
    window.removeEventListener('blur', fn3);
  }
});
</script>

<template>
  <ConfigProvider :use-id="() => useId()" :scroll-body="false">
    <TooltipProvider :delay-duration="350" :skip-delay-duration="300">
      <const_C7>
        <const_v7 />
      </const_C7>
      <Toaster :position="position" :duration="3000" :theme="resolvedTheme2" :close-button="closeButton" />
      <WbAnchoredToast />
      <UpdateCard />
      <MigrateOverlay />
      <AccountGlobalDialogs />
      <SettingsDialog />
      <WorkbenchWellbeingReminders />
      <QuitPendingBanner />
      <StartupSplashOverlay />
    </TooltipProvider>
  </ConfigProvider>
</template>
