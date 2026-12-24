<script lang="ts">
import { CheckIcon, ChevronRightIcon, LogInIcon, RotateCcwIcon, SlidersHorizontalIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { resolvedTheme } from "@/shared/lib/theme.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { fn_KS2, fn_icons, fn_ml, useModelSettings } from "@/shared/lib/providerIcons.js";

function fn_hp2(arg, arg2, arg3) {
  return (arg.x - arg3.x) * (arg2.y - arg3.y) - (arg2.x - arg3.x) * (arg.y - arg3.y);
}
function fn_DQ2(arg, arg2, arg3, arg4) {
  const value = fn_hp2(arg, arg2, arg3),
    value2 = fn_hp2(arg, arg3, arg4),
    value3 = fn_hp2(arg, arg4, arg2),
    value4 = value < 0 || value2 < 0 || value3 < 0,
    value5 = value > 0 || value2 > 0 || value3 > 0;
  return !(value4 && value5);
}
function fn_lc(arg) {
  return fn_icons(arg, resolvedTheme.value);
}
const const_modelsPriceUnitImage = {
  per_image: 'models.priceUnit.image',
  per_request: 'models.priceUnit.request',
  per_second: 'models.priceUnit.second'
};
function fn_BQ2(arg) {
  return typeof arg == 'string' && Object.hasOwn(const_modelsPriceUnitImage, arg) ? const_modelsPriceUnitImage[arg] : null;
}
function fn__y(arg, arg2, arg3) {
  const value = fn_BQ2(arg2);
  return value ? `${arg}/${arg3(value)}` : arg;
}
const const_yY = 120;
const const__Y = 260;
const const_wy = 250;
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  serviceType: {},
  anchorEl: {},
  preferPlacement: {
    default: 'auto'
  },
  controlled: {
    type: Boolean,
    default: false
  },
  customOptions: {
    default: null
  },
  customSelected: {
    default: null
  },
  clearLabel: {
    default: ''
  }
});
const emit = defineEmits(['update:open', 'selected']);
const {
  t,
  locale
} = useI18n();
const {
  models: models2,
  options: options3,
  hasModels,
  effectiveOption,
  groupedVendorOptions,
  selectOption,
  clearDefault
} = useModelSettings();
const panelEl = ref(null);
const subPanelEl = ref(null);
const settingsBtnRef = ref(null);
const state4 = ref({});
const state5 = ref({});
const dataSubmenuSide = ref('right');
const state6 = ref(null);
const state7 = ref('vendor');
const state8 = ref(0);
const state9 = ref(0);
const map5 = new Map();
const map6 = new Map();
const map7 = new Map();
let value = null;
let value2 = null;
let value3 = null;
let value4 = null;
let count = 0;
const computedValue = computed(() => props.customOptions !== null && props.customOptions !== undefined ? props.customOptions : options3.value[props.serviceType] || []);
const computedValue2 = computed(() => props.customOptions !== null && props.customOptions !== undefined ? computedValue.value.length > 0 : hasModels(props.serviceType));
const computedValue3 = computed(() => props.controlled ? !!props.customSelected : !!models2.value[props.serviceType]);
const computedValue4 = computed(() => {
  if (props.controlled || props.customOptions !== null && props.customOptions !== undefined) {
    const value5 = computedValue.value;
    let value6 = null;
    if (props.controlled) {
      if (props.customSelected) {
        value6 = value5.find(item => item.config_id === props.customSelected.config_id && item.model === props.customSelected.model) ?? null;
      } else {
        const value7 = effectiveOption(props.serviceType);
        value6 = (value7 && value5.find(item => item.config_id === value7.config_id && item.model === value7.model)) ?? value5[0] ?? null;
      }
    } else {
      value6 = effectiveOption(props.serviceType);
    }
    return fn_KS2(value5, value6, locale.value);
  }
  return groupedVendorOptions(props.serviceType, locale.value);
});
const computedValue5 = computed(() => computedValue4.value.vendors);
const computedValue6 = computed(() => computedValue4.value.singleVendorMode);
const computedValue7 = computed(() => state6.value ? computedValue5.value.find(item => item.key === state6.value) ?? null : null);
const isKbFocus = computed(() => {
  if (computedValue6.value) {
    const length = computedValue5.value[0]?.items.length ?? 0;
    return state7.value === 'model' && state9.value === length;
  }
  return state7.value === 'vendor' && state8.value === computedValue5.value.length;
});
function fn(arg) {
  if (!arg) return null;
  if (arg instanceof HTMLElement) return arg;
  const $el = arg.$el;
  return $el instanceof HTMLElement ? $el : null;
}
function fn2(arg, arg2) {
  const value5 = fn(arg2);
  if (value5) {
    map5.set(arg, value5);
  } else {
    map5.delete(arg);
  }
}
function fn3(arg, arg2) {
  const value5 = fn(arg2);
  if (value5) {
    map6.set(arg, value5);
  } else {
    map6.delete(arg);
  }
}
function fn4(arg, arg2) {
  const value5 = fn(arg2);
  if (value5) {
    map7.set(arg, value5);
  } else {
    map7.delete(arg);
  }
}
function fn5() {
  if (value) {
    clearTimeout(value);
    value = null;
  }
}
function handlePointerenter() {
  if (value2) {
    clearTimeout(value2);
    value2 = null;
  }
}
function fn6() {
  fn5();
  handlePointerenter();
}
function fn7() {
  fn6();
  state6.value = null;
  emit('update:open', false);
}
function fn8() {
  const anchorEl2 = props.anchorEl;
  if (!anchorEl2 || typeof window > 'u') return;
  const boundingClientRect = anchorEl2.getBoundingClientRect(),
    value5 = panelEl.value,
    offsetWidth = value5?.offsetWidth || (computedValue6.value ? 260 : 228),
    offsetHeight = value5?.offsetHeight || 220,
    innerWidth = window.innerWidth,
    innerHeight = window.innerHeight,
    count2 = 6;
  let value6 = boundingClientRect.bottom + count2,
    value7 = boundingClientRect.right - offsetWidth;
  if (props.preferPlacement === 'right') {
    value7 = boundingClientRect.right + count2;
    if (value7 + offsetWidth > innerWidth - 8) {
      value7 = Math.max(8, boundingClientRect.left - offsetWidth - count2);
    }
    value6 = Math.min(boundingClientRect.top, innerHeight - offsetHeight - 8);
    value6 = Math.max(8, value6);
  } else {
    if (props.preferPlacement === 'top' || props.preferPlacement === 'auto' && boundingClientRect.bottom + count2 + offsetHeight > innerHeight - 12 && boundingClientRect.top > offsetHeight + 16 || value6 + offsetHeight > innerHeight - 8) {
      value6 = Math.max(8, boundingClientRect.top - offsetHeight - count2);
    }
    const value8 = computedValue6.value ? 8 : 226;
    if (!computedValue6.value && value7 + offsetWidth > innerWidth - value8) {
      value7 = Math.max(boundingClientRect.right - offsetWidth - 48, innerWidth - offsetWidth - value8);
    }
    value7 = Math.max(8, Math.min(value7, innerWidth - offsetWidth - 8));
  }
  state4.value = {
    position: 'fixed',
    top: `${Math.round(value6)}px`,
    left: `${Math.round(value7)}px`,
    minWidth: computedValue6.value ? '244px' : '220px',
    maxWidth: '320px',
    maxHeight: 'min(360px, calc(100vh - 16px))',
    zIndex: 'calc(var(--z-menu, 1000) + 10)'
  };
}
function fn9() {
  if (typeof window > 'u' || !panelEl.value || !computedValue7.value) return;
  const index = computedValue5.value.findIndex(item => item.key === computedValue7.value?.key),
    value5 = index >= 0 ? map5.get(index) : null,
    boundingClientRect = panelEl.value.getBoundingClientRect(),
    value6 = value5 ? value5.getBoundingClientRect() : boundingClientRect,
    value7 = subPanelEl.value,
    offsetWidth = value7?.offsetWidth || 208,
    offsetHeight = value7?.offsetHeight || 200,
    innerWidth = window.innerWidth,
    innerHeight = window.innerHeight,
    count2 = 4,
    value8 = boundingClientRect.right + count2 + offsetWidth <= innerWidth - 8,
    value9 = boundingClientRect.left - count2 - offsetWidth >= 8;
  let value10 = 'right';
  if (value8) {
    value10 = 'right';
  } else {
    if (value9) {
      value10 = 'left';
    } else {
      value10 = innerWidth - boundingClientRect.right >= boundingClientRect.left ? 'right' : 'left';
    }
  }
  dataSubmenuSide.value = value10;
  const value11 = value10 === 'right' ? Math.min(boundingClientRect.right + count2, Math.max(8, innerWidth - offsetWidth - 8)) : Math.max(8, boundingClientRect.left - count2 - offsetWidth),
    value12 = Math.max(8, Math.min(value6.top - 6, innerHeight - offsetHeight - 8));
  state5.value = {
    position: 'fixed',
    top: `${Math.round(value12)}px`,
    left: `${Math.round(value11)}px`,
    minWidth: '196px',
    maxWidth: 'min(320px, calc(100vw - 16px))',
    maxHeight: 'min(340px, calc(100vh - 16px))',
    zIndex: 'calc(var(--z-menu, 1000) + 12)'
  };
}
function handlePointermove(arg) {
  const value5 = performance.now(),
    value6 = {
      x: arg.clientX,
      y: arg.clientY
    };
  if (!value4 || value5 - count > 45) {
    value3 = value4 ?? value6;
    value4 = value6;
    count = value5;
  } else {
    value4 = value6;
  }
}
function fn10(arg) {
  if (!subPanelEl.value || !value3) return false;
  const boundingClientRect = subPanelEl.value.getBoundingClientRect(),
    value5 = dataSubmenuSide.value === 'right' ? boundingClientRect.left : boundingClientRect.right;
  return (dataSubmenuSide.value === 'right' ? arg.x >= value3.x - 1 : arg.x <= value3.x + 1) ? fn_DQ2(arg, value3, {
    x: value5,
    y: boundingClientRect.top - 10
  }, {
    x: value5,
    y: boundingClientRect.bottom + 10
  }) : false;
}
function fn11(arg, value5) {
  state6.value = arg.key;
  state8.value = value5;
  const index = arg.items.findIndex(item => item.isCurrent);
  state9.value = index >= 0 ? index : 0;
  nextTick(() => {
    fn9();
    nextTick(fn9);
  });
}
function fn12(arg, value5, arg2) {
  if (arg2.pointerType === 'touch') return;
  if (handlePointerenter(), fn5(), state6.value === arg.key) {
    state7.value = 'vendor';
    state8.value = value5;
    return;
  }
  const value6 = {
      x: arg2.clientX,
      y: arg2.clientY
    },
    value7 = !!(state6.value && fn10(value6));
  if (!value7) {
    state7.value = 'vendor';
    state8.value = value5;
  }
  value = setTimeout(() => {
    value = null;
    state7.value = 'vendor';
    fn11(arg, value5);
  }, value7 ? const__Y : const_yY);
}
function handlePointerenter2(arg) {
  if (arg.pointerType === 'touch' || (fn5(), !state6.value)) return;
  const value5 = {
      x: arg.clientX,
      y: arg.clientY
    },
    value6 = fn10(value5) ? const_wy : 160;
  handlePointerenter();
  value2 = setTimeout(() => {
    value2 = null;
    state6.value = null;
  }, value6);
}
function handlePointerenter3() {
  fn5();
  handlePointerenter();
  state7.value = 'model';
}
function handlePointerleave() {
  fn5();
  if (state6.value) {
    handlePointerenter();
    value2 = setTimeout(() => {
      value2 = null;
      state6.value = null;
      state7.value = 'vendor';
    }, const_wy);
  }
}
function fn13(arg, arg2) {
  fn6();
  fn11(arg, arg2);
}
async function fn14(arg) {
  if (!props.controlled) {
    await selectOption(props.serviceType, arg);
  }
  emit('selected', arg);
  fn7();
}
async function handleClick() {
  if (!props.controlled) {
    await clearDefault(props.serviceType);
  }
  emit('selected', null);
  fn7();
}
function handleClick2() {
  const anchorEl2 = props.anchorEl;
  fn7();
  openSettings('models', anchorEl2);
}
const {
  showLoginRequired: showLoginRequired2
} = useDesktopStatus();
function handleClick3() {
  fn7();
  showLoginRequired2();
}
function fn15() {
  if (computedValue6.value) {
    const length = computedValue5.value[0]?.items.length ?? 0;
    if (state9.value === length) {
      settingsBtnRef.value?.focus();
    } else {
      map7.get(state9.value)?.focus();
    }
    return;
  }
  if (state7.value === 'vendor') {
    if (state8.value === computedValue5.value.length) {
      settingsBtnRef.value?.focus();
    } else {
      map5.get(state8.value)?.focus();
    }
  } else {
    map6.get(state9.value)?.focus();
  }
}
watch(() => [props.open, props.serviceType], async ([arg]) => {
  if (fn6(), !arg) {
    state6.value = null;
    return;
  }
  if (state6.value = null, computedValue6.value) {
    state7.value = 'model';
    const value5 = computedValue5.value[0]?.items.findIndex(arg2 => arg2.isCurrent) ?? -1;
    state9.value = value5 >= 0 ? value5 : 0;
  } else {
    state7.value = 'vendor';
    const index = computedValue5.value.findIndex(item => item.hasActiveModel);
    state8.value = index >= 0 ? index : 0;
  }
  fn8();
  await nextTick();
  fn8();
}, {
  immediate: true
});
watch(state6, async arg => {
  if (arg) {
    await nextTick();
    fn9();
  }
});
function fn16(arg) {
  if (!props.open) return;
  const target = arg.target;
  if (target) {
    panelEl.value?.contains(target) || subPanelEl.value?.contains(target) || props.anchorEl?.contains(target) || fn7();
  }
}
function fn17(arg) {
  if (!props.open) return;
  if (arg.key === 'Escape') {
    if (arg.stopPropagation(), arg.preventDefault(), !computedValue6.value && state6.value) {
      fn6();
      const index = computedValue5.value.findIndex(item => item.key === state6.value);
      if (index >= 0) {
        state8.value = index;
      }
      state6.value = null;
      state7.value = 'vendor';
      nextTick(fn15);
      return;
    }
    fn7();
    props.anchorEl?.focus();
    return;
  }
  if (!computedValue2.value) return;
  if (computedValue6.value) {
    const items2 = computedValue5.value[0]?.items ?? [],
      value5 = items2.length + 1;
    if (arg.key === 'ArrowDown') {
      arg.preventDefault();
      state9.value = (state9.value + 1) % value5;
      fn15();
    } else {
      if (arg.key === 'ArrowUp') {
        arg.preventDefault();
        state9.value = (state9.value - 1 + value5) % value5;
        fn15();
      } else {
        if (arg.key === 'Enter') {
          arg.preventDefault();
          if (state9.value === items2.length) {
            handleClick2();
          } else {
            if (items2[state9.value]) {
              fn14(items2[state9.value].option);
            }
          }
        }
      }
    }
    return;
  }
  if (state7.value === 'vendor') {
    const value5 = computedValue5.value.length + 1;
    if (arg.key === 'ArrowDown') {
      arg.preventDefault();
      state8.value = (state8.value + 1) % value5;
      fn15();
    } else if (arg.key === 'ArrowUp') {
      arg.preventDefault();
      state8.value = (state8.value - 1 + value5) % value5;
      fn15();
    } else if (arg.key === 'ArrowRight' || arg.key === 'Enter') {
      if (state8.value === computedValue5.value.length) {
        if (arg.key === 'Enter') {
          arg.preventDefault();
          handleClick2();
        }
        return;
      }
      const value6 = computedValue5.value[state8.value];
      if (!value6) return;
      arg.preventDefault();
      fn6();
      fn11(value6, state8.value);
      state7.value = 'model';
      nextTick(() => {
        fn9();
        fn15();
      });
    }
    return;
  }
  const items = computedValue7.value?.items ?? [];
  if (items.length) {
    if (arg.key === 'ArrowDown') {
      arg.preventDefault();
      state9.value = (state9.value + 1) % items.length;
      fn15();
    } else if (arg.key === 'ArrowUp') {
      arg.preventDefault();
      state9.value = (state9.value - 1 + items.length) % items.length;
      fn15();
    } else if (arg.key === 'ArrowLeft') {
      arg.preventDefault();
      fn6();
      const index = computedValue5.value.findIndex(item => item.key === state6.value);
      if (index >= 0) {
        state8.value = index;
      }
      state6.value = null;
      state7.value = 'vendor';
      nextTick(fn15);
    } else if (arg.key === 'Enter') {
      arg.preventDefault();
      const value5 = items[state9.value];
      if (value5) {
        fn14(value5.option);
      }
    }
  }
}
function fn18() {
  if (props.open) {
    fn8();
    if (state6.value) {
      fn9();
    }
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', fn16, true);
  document.addEventListener('keydown', fn17, true);
  window.addEventListener('resize', fn18);
});
onBeforeUnmount(() => {
  fn6();
  document.removeEventListener('pointerdown', fn16, true);
  document.removeEventListener('keydown', fn17, true);
  window.removeEventListener('resize', fn18);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      ref_key="panelEl"
      ref="panelEl"
      class="mp-panel sh-float sh-scroll"
      :style="state4"
      role="menu"
      :data-testid="`model-picker-popover-${serviceType}`"
      :data-single-vendor="computedValue6 ? 'true' : 'false'"
      @click.stop
      @pointermove="handlePointermove"
      @pointerenter="handlePointerenter"
      @pointerleave="handlePointerleave"
    >
      <template v-if="computedValue2">
        <button
          v-if="computedValue3"
          type="button"
          role="menuitem"
          class="sh-row mp-clear-row"
          data-testid="model-picker-clear"
          @pointerenter="handlePointerenter2"
          @click="handleClick"
        >
          <span class="sh-row-icon">
            <RotateCcwIcon :size="14" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ clearLabel || t('models.clearDefault') }}</span>
        </button>
        <template v-if="computedValue6 &amp;&amp; computedValue5[0]">
          <div class="mp-single-head" data-testid="model-picker-single-vendor-head">
            <img
              v-if="fn_lc(computedValue5[0].iconFile)"
              :src="fn_lc(computedValue5[0].iconFile)"
              alt=""
              width="15"
              height="15"
              class="mp-vendor-icon"
            >
            <span v-else class="mp-vendor-initial" :data-tone="computedValue5[0].fallbackToneIndex">{{ computedValue5[0].fallbackInitial }}</span>
            <span class="mp-single-head-label">{{ computedValue5[0].label }}</span>
          </div>
          <div class="sh-list">
            <button
              v-for="(item, value5) in computedValue5[0].items"
              :key="item.uid"
              :ref="arg => fn4(value5, arg)"
              type="button"
              role="menuitemradio"
              :aria-checked="item.isCurrent"
              class="sh-row mp-item-row"
              :class="{ 'is-active': item.isCurrent, 'is-kb-focus': state7 === 'model' &amp;&amp; state9 === value5 }"
              :data-testid="`model-picker-item-${item.option.model}`"
              @pointerenter="state9 = value5"
              @click="fn14(item.option)"
            >
              <span class="sh-row-icon mp-check-slot">
                <CheckIcon v-if="item.isCurrent" :size="14" :stroke-width="2" />
              </span>
              <span class="sh-row-title mp-model-name">{{ item.friendlyName }}</span>
              <span v-if="item.subTag" class="mp-badge">{{ item.subTag }}</span>
              <span v-if="item.price" class="mp-price">{{ fn__y(fn_ml(item.price.cny), item.price.unit, t) }}</span>
            </button>
          </div>
        </template>
        <div v-else class="sh-list" data-testid="model-picker-vendor-list">
          <button
            v-for="(item, index) in computedValue5"
            :key="item.key"
            :ref="arg => fn2(index, arg)"
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            :aria-expanded="state6 === item.key"
            class="sh-row mp-vendor-row"
            :class="{ 'is-expanded': state6 === item.key, 'is-current-vendor': item.hasActiveModel, 'is-kb-focus': state7 === 'vendor' &amp;&amp; state8 === index }"
            :data-testid="`model-picker-vendor-${item.key}`"
            @pointerenter="fn12(item, index, $event)"
            @click="fn13(item, index)"
          >
            <img
              v-if="fn_lc(item.iconFile)"
              :src="fn_lc(item.iconFile)"
              alt=""
              width="16"
              height="16"
              class="mp-vendor-icon"
              :data-testid="`model-picker-vendor-icon-${item.key}`"
            >
            <span
              v-else
              class="mp-vendor-initial"
              :data-tone="item.fallbackToneIndex"
              :data-testid="`model-picker-vendor-fallback-${item.key}`"
            >{{ item.fallbackInitial }}</span>
            <span class="mp-vendor-title-wrap">
              <span class="mp-vendor-name">{{ item.label }}</span>
              <span
                v-if="item.hasActiveModel"
                class="mp-vendor-active-dot"
                data-testid="model-picker-vendor-active-mark"
                aria-hidden="true"
              />
            </span>
            <span
              v-if="item.activeShortModelName"
              class="mp-vendor-cur-model"
              data-testid="model-picker-vendor-cur-model"
            >{{ item.activeShortModelName }}</span>
            <ChevronRightIcon :size="14" :stroke-width="1.8" class="mp-vendor-chevron" />
          </button>
        </div>
        <div class="sh-sep mp-foot-sep" />
        <button
          ref_key="settingsBtnRef"
          ref="settingsBtnRef"
          type="button"
          role="menuitem"
          class="sh-row mp-settings-row"
          :class="{ 'is-kb-focus': isKbFocus }"
          data-testid="model-picker-open-settings"
          @pointerenter="handlePointerenter2"
          @click="handleClick2"
        >
          <span class="sh-row-icon">
            <SlidersHorizontalIcon :size="14" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('models.openModelSettings') }}</span>
        </button>
      </template>
      <button
        v-else
        type="button"
        role="menuitem"
        class="sh-row mp-settings-row"
        data-testid="model-picker-empty-login"
        @click="handleClick3"
      >
        <span class="sh-row-icon">
          <LogInIcon :size="14" :stroke-width="1.75" />
        </span>
        <span class="sh-row-title">{{ t('account.login') }}</span>
      </button>
    </div>
    <div
      v-if="open &amp;&amp; !computedValue6 &amp;&amp; computedValue7"
      ref_key="subPanelEl"
      ref="subPanelEl"
      class="mp-subpanel mp-panel sh-float sh-scroll"
      :style="state5"
      role="menu"
      :data-submenu-side="dataSubmenuSide"
      :data-vendor="computedValue7.key"
      data-testid="model-picker-subpanel"
      @click.stop
      @pointerenter="handlePointerenter3"
      @pointerleave="handlePointerleave"
    >
      <div class="sh-list">
        <button
          v-for="(item, value5) in computedValue7.items"
          :key="item.uid"
          :ref="arg => fn3(value5, arg)"
          type="button"
          role="menuitemradio"
          :aria-checked="item.isCurrent"
          class="sh-row mp-item-row"
          :class="{ 'is-active': item.isCurrent, 'is-kb-focus': state7 === 'model' &amp;&amp; state9 === value5 }"
          :data-testid="`model-picker-item-${item.option.model}`"
          @pointerenter="state9 = value5"
          @click="fn14(item.option)"
        >
          <span class="sh-row-icon mp-check-slot">
            <CheckIcon v-if="item.isCurrent" :size="14" :stroke-width="2" />
          </span>
          <span class="sh-row-title mp-model-name">{{ item.friendlyName }}</span>
          <span v-if="item.subTag" class="mp-badge">{{ item.subTag }}</span>
          <span v-if="item.price" class="mp-price">{{ fn__y(fn_ml(item.price.cny), item.price.unit, t) }}</span>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.mp-panel {
  overflow-y: auto;
  padding: 6px;
}

.mp-clear-row {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  margin-bottom: 2px;
}

.mp-single-head {
  align-items: center;
  color: var(--text-2);
  display: flex;
  font-size: 12px;
  font-weight: 600;
  gap: 7px;
  padding: 4px 8px 6px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.mp-single-head-label {
  line-height: 1.3;
}

.mp-vendor-row {
  font-size: 13.5px;
  gap: 8px;
  height: 34px;
  min-height: 34px;
  padding: 0 8px;
}

.mp-vendor-row.is-expanded,
.mp-vendor-row.is-kb-focus {
  background: var(--bg-hover);
  color: var(--text-0);
}

.mp-vendor-row.is-current-vendor .mp-vendor-name {
  color: var(--text-0);
  font-weight: 600;
}

.mp-vendor-icon {
  display: block;
  -o-object-fit: contain;
  object-fit: contain;
}

.mp-vendor-icon,
.mp-vendor-initial {
  flex-shrink: 0;
  height: 16px;
  width: 16px;
}

.mp-vendor-initial {
  align-items: center;
  background: #78726d29;
  border-radius: 4px;
  color: var(--text-1);
  display: inline-flex;
  font: 600 10px/1 var(--font-body);
  justify-content: center;
}

.mp-vendor-initial[data-tone="0"] {
  background: var(--sh-vendor-t0-bg);
  color: var(--sh-vendor-t0-fg);
}

.mp-vendor-initial[data-tone="1"] {
  background: var(--sh-vendor-t1-bg);
  color: var(--sh-vendor-t1-fg);
}

.mp-vendor-initial[data-tone="2"] {
  background: var(--sh-vendor-t2-bg);
  color: var(--sh-vendor-t2-fg);
}

.mp-vendor-initial[data-tone="3"] {
  background: var(--sh-vendor-t3-bg);
  color: var(--sh-vendor-t3-fg);
}

.mp-vendor-initial[data-tone="4"] {
  background: var(--sh-vendor-t4-bg);
  color: var(--sh-vendor-t4-fg);
}

.mp-vendor-initial[data-tone="5"] {
  background: var(--sh-vendor-t5-bg);
  color: var(--sh-vendor-t5-fg);
}

.mp-vendor-title-wrap {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 5px;
  min-width: 0;
}

.mp-vendor-name {
  white-space: nowrap;
}

.mp-vendor-active-dot {
  background: var(--text-0);
  border-radius: 50%;
  flex-shrink: 0;
  height: 5px;
  width: 5px;
}

.mp-vendor-cur-model {
  color: var(--text-3);
  font-size: 11.5px;
  margin-left: auto;
  max-width: 112px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mp-vendor-chevron {
  color: var(--text-3);
  flex-shrink: 0;
  margin-left: auto;
  transition: transform var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.mp-vendor-cur-model+.mp-vendor-chevron {
  margin-left: 2px;
}

.mp-vendor-row.is-expanded .mp-vendor-chevron,
.mp-vendor-row:hover .mp-vendor-chevron {
  color: var(--text-0);
}

.mp-item-row {
  font-size: var(--sh-font-sub);
  gap: 7px;
  height: 34px;
  min-height: 34px;
}

.mp-item-row.is-kb-focus:not(.is-active) {
  background: var(--bg-hover);
  color: var(--text-0);
}

.mp-check-slot {
  height: 15px;
  width: 15px;
}

.mp-model-name {
  font-size: 13px;
}

.mp-badge {
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  font-size: 11px;
  line-height: 1.3;
  padding: 1px 6px;
}

.mp-badge,
.mp-price {
  color: var(--text-3);
  flex-shrink: 0;
}

.mp-price {
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.mp-foot-sep {
  margin: 4px 6px;
}

.mp-settings-row {
  color: var(--text-2);
  font-size: 12.5px;
  height: 32px;
  min-height: 32px;
}

.mp-settings-row.is-kb-focus {
  background: var(--bg-hover);
  color: var(--text-0);
}
</style>
