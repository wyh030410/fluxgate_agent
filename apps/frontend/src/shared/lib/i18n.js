import { createI18n } from "vue-i18n";
import { fn_zn } from "@/vendor/nuxt.js";
import { const_DM, const_XM, const_YM, lite, studioDesktop } from "@/shared/lib/theme.js";
import { const_JM } from "@/shared/lib/part-JM.js";

function fn_zh(arg, arg2) {
  for (const [item, item2] of Object.entries(arg2)) {
    if (item2 && typeof item2 == 'object' && !Array.isArray(item2) && arg[item] && typeof arg[item] == 'object') {
      fn_zh(arg[item], item2);
    } else {
      arg[item] = item2;
    }
  }
  return arg;
}

const zh = Object.values(const_XM).reduce((total, item) => fn_zh(total, item), structuredClone(const_DM));

const en = Object.values(const_JM).reduce((total, item) => fn_zh(total, item), structuredClone(const_YM));

const fluxgateAgentLocaleKey = 'fluxgate-agent:locale';

const const_tN = [{
  value: 'zh',
  label: '中文'
}, {
  value: 'en',
  label: 'English'
}];

function fn_nN() {
  try {
    const item = localStorage.getItem(fluxgateAgentLocaleKey);
    if (item && const_tN.some(item2 => item2.value === item)) return item;
  } catch {}
  return 'zh';
}

function fn_oN(arg) {
  try {
    localStorage.setItem(fluxgateAgentLocaleKey, arg);
  } catch {}
}

export const i18n = createI18n({
  legacy: false,
  locale: fn_nN(),
  fallbackLocale: 'zh',
  messages: {
    zh,
    en
  },
  missingWarn: false,
  fallbackWarn: false
});

export function fn_sN(value) {
  i18n.global.locale.value = value;
  fn_oN(value);
  tellMainProcess();
}

// Native dialogs, menus and notifications follow the language of the interface.
function tellMainProcess() {
  try {
    studioDesktop()?.setUiLocale?.(i18n.global.locale.value);
  } catch {}
}

export const const_aN = fn_zn(arg => {
  arg.vueApp.use(i18n);
  tellMainProcess();
});

const weakMap = new WeakMap();

function fn_iN() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function fn_Ik(arg) {
  if (arg === false) return 0;
  const value = Number(arg);
  return Number.isFinite(value) && value > 0 ? Math.min(value, 10) : 4;
}

function fn_rN2(arg, arg2) {
  const max14 = fn_Ik(arg2);
  arg.classList.add('mat-tilt');
  const value = {
    max: max14,
    raf: 0,
    enter: () => {},
    move: arg3 => {
      !value.max || arg3.pointerType === 'touch' || lite.value || fn_iN() || value.raf || (value.raf = requestAnimationFrame(() => {
        value.raf = 0;
        const boundingClientRect = arg.getBoundingClientRect();
        if (!boundingClientRect.width || !boundingClientRect.height) return;
        const value2 = Math.min(1, Math.max(0, (arg3.clientX - boundingClientRect.left) / boundingClientRect.width)),
          value3 = Math.min(1, Math.max(0, (arg3.clientY - boundingClientRect.top) / boundingClientRect.height)),
          value4 = Math.min(1, 420 / Math.max(boundingClientRect.width, boundingClientRect.height)),
          value5 = value.max * (0.45 + 0.55 * value4);
        arg.style.setProperty('--tilt-y', `${((value2 - 0.5) * 2 * value5).toFixed(2)}deg`);
        arg.style.setProperty('--tilt-x', `${((0.5 - value3) * 2 * value5).toFixed(2)}deg`);
        arg.style.setProperty('--glare-x', `${(value2 * 100).toFixed(1)}%`);
        arg.style.setProperty('--glare-y', `${(value3 * 100).toFixed(1)}%`);
        arg.classList.add('is-tilting');
      }));
    },
    leave: () => {
      if (value.raf) {
        cancelAnimationFrame(value.raf);
        value.raf = 0;
      }
      arg.classList.remove('is-tilting');
      arg.style.removeProperty('--tilt-x');
      arg.style.removeProperty('--tilt-y');
    }
  };
  arg.addEventListener('pointermove', value.move, {
    passive: true
  });
  arg.addEventListener('pointerleave', value.leave, {
    passive: true
  });
  arg.addEventListener('pointercancel', value.leave, {
    passive: true
  });
  weakMap.set(arg, value);
}

function fn_lN(arg) {
  const value = weakMap.get(arg);
  if (value) {
    value.leave();
    arg.removeEventListener('pointermove', value.move);
    arg.removeEventListener('pointerleave', value.leave);
    arg.removeEventListener('pointercancel', value.leave);
    weakMap.delete(arg);
  }
}

const const_cN = {
  mounted(arg, arg2) {
    fn_rN2(arg, arg2.value);
  },
  updated(arg, arg2) {
    const value = weakMap.get(arg);
    if (value) {
      value.max = fn_Ik(arg2.value);
    }
  },
  beforeUnmount(arg) {
    fn_lN(arg);
  }
};

export const const_dN = fn_zn(arg => {
  arg.vueApp.directive('tilt', const_cN);
});
