<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useId, watch } from "vue";

defineOptions({
  name: 'WbTabs',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {},
  tabs: {},
  variant: {
    default: 'pill'
  },
  size: {
    default: 'md'
  },
  orientation: {
    default: 'horizontal'
  },
  closable: {
    type: Boolean,
    default: false
  },
  keepMounted: {
    type: Boolean,
    default: true
  },
  activationMode: {
    default: 'automatic'
  },
  ariaLabel: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'change', 'close']);
const id = useId();
const tablistRef = ref(null);
const map5 = new Map();
const state4 = ref(null);
const hasOverflowStart = ref(false);
const hasOverflowEnd = ref(false);
function fn(arg, arg2) {
  if (arg2 instanceof HTMLElement || arg2 && typeof arg2 == 'object' && 'focus' in arg2) {
    map5.set(arg, arg2);
  } else {
    map5.delete(arg);
  }
}
const computedValue = computed(() => {
  const value = props.tabs.find(tab => tab.id === props.modelValue && !tab.disabled);
  if (value) return value.id;
  const value2 = props.tabs.find(tab => !tab.disabled);
  return value2 ? value2.id : null;
});
function tabDomId(arg) {
  return `wb-tab-${id}-${arg}`;
}
function panelDomId(arg) {
  return `wb-panel-${id}-${arg}`;
}
provide(Symbol.for('wb-tabs-context'), {
  activeId: computed(() => props.modelValue),
  keepMounted: computed(() => props.keepMounted),
  tabDomId,
  panelDomId
});
function handleScroll() {
  const value = tablistRef.value;
  if (!value || props.orientation === 'vertical') {
    hasOverflowStart.value = false;
    hasOverflowEnd.value = false;
    return;
  }
  const value2 = (value.scrollWidth ?? 0) - (value.clientWidth ?? 0);
  if (value2 <= 1) {
    hasOverflowStart.value = false;
    hasOverflowEnd.value = false;
    return;
  }
  hasOverflowStart.value = (value.scrollLeft ?? 0) > 1;
  hasOverflowEnd.value = (value.scrollLeft ?? 0) < value2 - 1;
}
function fn2() {
  const value = tablistRef.value,
    value2 = map5.get(props.modelValue);
  if (!value || !value2) {
    state4.value = null;
    return;
  }
  const value3 = value2.closest?.('.wb-tabs__tab-wrap') ?? value2,
    value4 = typeof value.getBoundingClientRect == 'function' ? value.getBoundingClientRect() : null,
    value5 = typeof value3.getBoundingClientRect == 'function' ? value3.getBoundingClientRect() : null,
    width = value5 && value5.width > 0 ? value5.width : value3.offsetWidth ?? value2.offsetWidth ?? 0,
    height = value5 && value5.height > 0 ? value5.height : value3.offsetHeight ?? value2.offsetHeight ?? 0;
  if (width <= 0 || height <= 0) {
    state4.value = null;
    return;
  }
  const left = value4 && value5 && (value4.width > 0 || value5.width > 0) ? value5.left - value4.left + (value.scrollLeft ?? 0) : value3.offsetLeft ?? value2.offsetLeft ?? 0,
    top = value4 && value5 && (value4.height > 0 || value5.height > 0) ? value5.top - value4.top + (value.scrollTop ?? 0) : value3.offsetTop ?? value2.offsetTop ?? 0;
  state4.value = {
    left,
    top,
    width,
    height
  };
}
/** In a list too narrow for all tabs the open one is in sight. */
function showOpenTab() {
  const list = tablistRef.value, tab = map5.get(props.modelValue)?.closest?.('.wb-tabs__tab-wrap');
  if (!list || !tab || props.orientation === 'vertical') return;
  const box = list.getBoundingClientRect(), own = tab.getBoundingClientRect();
  if (own.left < box.left || own.width > box.width) list.scrollLeft += own.left - box.left;
  else if (own.right > box.right) list.scrollLeft += own.right - box.right;
}
let resizeObserver = null;
onMounted(async () => {
  if (await nextTick(), fn2(), handleScroll(), typeof ResizeObserver < 'u' && tablistRef.value) {
    resizeObserver = new ResizeObserver(() => {
      fn2();
      showOpenTab();
      handleScroll();
    });
    resizeObserver.observe(tablistRef.value);
    for (const item of map5.values()) {
      resizeObserver.observe(item);
    }
  }
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});
watch([() => props.modelValue, () => props.tabs, () => props.variant, () => props.size, () => props.orientation], async () => {
  await nextTick();
  fn2();
  showOpenTab();
  handleScroll();
}, {
  deep: true
});
function fn3(arg) {
  if (!arg.disabled) {
    if (arg.id !== props.modelValue) {
      emit('update:modelValue', arg.id);
      emit('change', arg.id);
    }
  }
}
function fn4(arg) {
  return arg.closable ?? props.closable;
}
function fn5(arg) {
  arg.disabled || !fn4(arg) || emit('close', arg.id);
}
function fn6(arg, arg2) {
  if (arg.button === 1 && fn4(arg2) && !arg2.disabled) {
    arg.preventDefault();
    arg.stopPropagation();
    fn5(arg2);
  }
}
function handleKeydown(arg) {
  const value = props.tabs.filter(tab => !tab.disabled);
  if (!value.length) return;
  const value2 = props.orientation === 'vertical',
    value3 = value2 ? 'ArrowDown' : 'ArrowRight',
    value4 = value2 ? 'ArrowUp' : 'ArrowLeft',
    index = value.findIndex(item => map5.get(item.id) === arg.target),
    index2 = value.findIndex(item => item.id === props.modelValue),
    value5 = index >= 0 ? index : index2 >= 0 ? index2 : 0;
  let value6 = -1;
  if (arg.key === value3) {
    value6 = (value5 + 1) % value.length;
  } else if (arg.key === value4) {
    value6 = (value5 - 1 + value.length) % value.length;
  } else if (arg.key === 'Home') {
    value6 = 0;
  } else if (arg.key === 'End') {
    value6 = value.length - 1;
  } else return;
  arg.preventDefault();
  arg.stopPropagation();
  const value7 = value[value6];
  if (!value7) return;
  const value8 = map5.get(value7.id);
  value8?.focus();
  value8?.scrollIntoView?.({
    block: 'nearest',
    inline: 'nearest'
  });
  if (props.activationMode === 'automatic') {
    fn3(value7);
  }
}
const computedValue2 = computed(() => {
  if (state4.value) return props.variant === 'underline' ? props.orientation === 'vertical' ? {
    height: `${state4.value.height}px`,
    transform: `translateY(${state4.value.top}px)`
  } : {
    width: `${state4.value.width}px`,
    transform: `translateX(${state4.value.left}px)`
  } : {
    width: `${state4.value.width}px`,
    height: `${state4.value.height}px`,
    transform: `translate(${state4.value.left}px, ${state4.value.top}px)`
  };
});
</script>

<template>
  <div
    class="wb-tabs"
    :class="[`wb-tabs--${orientation}`, `wb-tabs--${variant}`]"
    :data-orientation="orientation"
    data-slot="tabs"
    v-bind="$attrs"
  >
    <div
      ref_key="tablistRef"
      ref="tablistRef"
      role="tablist"
      class="wb-tabs__list"
      :class="[`wb-tabs__list--${variant}`, `wb-tabs__list--size-${size}`, { 'has-overflow-start': hasOverflowStart, 'has-overflow-end': hasOverflowEnd }]"
      :aria-orientation="orientation"
      :aria-label="ariaLabel"
      data-slot="tabs-list"
      @scroll="handleScroll"
      @keydown="handleKeydown"
    >
      <span
        v-if="state4"
        class="wb-tabs__indicator"
        :class="`wb-tabs__indicator--${variant}`"
        :style="computedValue2"
        data-slot="tab-indicator"
        aria-hidden="true"
      />
      <div
        v-for="tab in tabs"
        :key="tab.id"
        class="wb-tabs__tab-wrap"
        :class="{ 'is-active': modelValue === tab.id, 'is-closable': fn4(tab) }"
      >
        <button
          :id="tabDomId(tab.id)"
          :ref="arg => fn(tab.id, arg)"
          type="button"
          role="tab"
          class="wb-tabs__tab"
          :class="{ 'is-active': modelValue === tab.id, 'is-fallback-surface': modelValue === tab.id &amp;&amp; !state4, 'is-disabled': tab.disabled, 'has-close': fn4(tab) }"
          :disabled="tab.disabled"
          :tabindex="tab.disabled ? -1 : computedValue === tab.id ? 0 : -1"
          :aria-selected="modelValue === tab.id ? 'true' : 'false'"
          :aria-controls="tab.tabAttrs?.['aria-controls'] ?? panelDomId(tab.id)"
          :aria-disabled="tab.disabled ? 'true' : undefined"
          :data-state="modelValue === tab.id ? 'active' : 'inactive'"
          :data-value="tab.id"
          :data-testid="tab.testId"
          data-slot="tabs-tab"
          v-bind="{ ...(tab.tabAttrs ?? {}), ...(tab.attrs ?? {}) }"
          @click="fn3(tab)"
          @auxclick="fn6($event, tab)"
        >
          <component v-if="tab.icon" :is="tab.icon" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span class="wb-tabs__label">{{ tab.label }}</span>
        </button>
        <button
          v-if="fn4(tab) &amp;&amp; !tab.disabled"
          type="button"
          class="wb-tabs__close"
          tabindex="-1"
          :aria-label="tab.closeLabel ?? `\u5173\u95ED ${tab.label}`"
          data-slot="tabs-close"
          @click.stop="fn5(tab)"
        >
          <XIcon :size="12" :stroke-width="2" aria-hidden="true" />
        </button>
      </div>
    </div>
    <div v-if="$slots.default" class="wb-tabs__panels">
      <slot />
    </div>
  </div>
</template>

<style>
.wb-tabs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.wb-tabs--vertical {
  align-items: flex-start;
  flex-direction: row;
  gap: 12px;
}

.wb-tabs__list {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 2px;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  position: relative;
  scrollbar-width: none;
  z-index: 0;
}

.wb-tabs__list::-webkit-scrollbar {
  display: none;
}

.wb-tabs--vertical .wb-tabs__list {
  align-items: stretch;
  flex-direction: column;
  flex-shrink: 0;
  overflow-x: hidden;
  overflow-y: auto;
}

.wb-tabs__list--pill {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  padding: 2px;
  width: -moz-fit-content;
  width: fit-content;
}

.wb-tabs__list--underline {
  border-bottom: 1px solid var(--wb-border);
  padding-bottom: 1px;
}

.wb-tabs--vertical .wb-tabs__list--underline {
  border-bottom: 0;
  border-right: 1px solid var(--wb-border);
  padding-bottom: 0;
  padding-right: 1px;
}

.wb-tabs__list.has-overflow-start:not(.has-overflow-end) {
  -webkit-mask-image: linear-gradient(90deg,transparent,#000 24px);
  mask-image: linear-gradient(90deg,transparent,#000 24px);
}

.wb-tabs__list.has-overflow-end:not(.has-overflow-start) {
  -webkit-mask-image: linear-gradient(270deg,transparent,#000 24px);
  mask-image: linear-gradient(270deg,transparent,#000 24px);
}

.wb-tabs__list.has-overflow-start.has-overflow-end {
  -webkit-mask-image: linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
  mask-image: linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
}

.wb-tabs__indicator {
  pointer-events: none;
  position: absolute;
  transition: transform var(--wb-dur-normal,.2s) var(--wb-ease-in-out),width var(--wb-dur-normal,.2s) var(--wb-ease-in-out),height var(--wb-dur-normal,.2s) var(--wb-ease-in-out);
}

.wb-tabs__indicator--pill {
  background: var(--wb-bg-surface);
  border-radius: var(--wb-radius-sm,6px);
  box-shadow: var(--wb-shadow-xs);
  left: 0;
  top: 0;
  z-index: 0;
}

:root[data-theme=dark] .wb-tabs__indicator--pill,
[data-theme=dark] .wb-tabs__indicator--pill {
  background: var(--wb-bg-popover);
  box-shadow: var(--wb-shadow-xs),inset 0 0 0 1px var(--wb-border);
}

.wb-tabs__indicator--underline {
  background: var(--wb-primary);
  border-radius: 1px;
  bottom: 0;
  height: 2px;
  left: 0;
  z-index: 2;
}

.wb-tabs--vertical .wb-tabs__indicator--underline {
  height: auto;
  inset: 0 0 auto auto;
  width: 2px;
}

.wb-tabs__tab-wrap {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
}

.wb-tabs--vertical .wb-tabs__tab-wrap {
  width: 100%;
}

.wb-tabs__tab {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--wb-radius-sm,6px);
  box-sizing: border-box;
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 6px;
  justify-content: center;
  line-height: 1;
  outline: none;
  position: relative;
  transition: color var(--wb-dur-fast,.15s) var(--wb-ease-out),background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
}

.wb-tabs--vertical .wb-tabs__tab {
  justify-content: flex-start;
  width: 100%;
}

.wb-tabs__tab.has-close {
  padding-right: 26px;
}

.wb-tabs__list--underline .wb-tabs__tab:hover:not(.is-disabled):not(.is-active) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wb-tabs__list--pill .wb-tabs__tab:hover:not(.is-disabled):not(.is-active) {
  color: var(--wb-fg-1);
}

.wb-tabs__tab.is-active {
  color: var(--wb-fg-0);
}

.wb-tabs__list--pill .wb-tabs__tab.is-fallback-surface {
  background: var(--wb-bg-surface);
  box-shadow: var(--wb-shadow-xs);
}

.wb-tabs__list--underline .wb-tabs__tab.is-fallback-surface:after {
  background: var(--wb-primary);
  bottom: -2px;
  content: "";
  height: 2px;
  left: 0;
  position: absolute;
  right: 0;
}

.wb-tabs__tab:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-tabs__tab.is-disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-tabs__list--size-sm .wb-tabs__tab {
  font-size: var(--wb-text-xs,12px);
  height: 24px;
  padding: 0 8px;
}

.wb-tabs__list--size-sm .wb-tabs__tab.has-close {
  padding-right: 24px;
}

.wb-tabs__list--size-md .wb-tabs__tab {
  height: 28px;
  padding: 0 10px;
}

.wb-tabs__list--size-md .wb-tabs__tab.has-close {
  padding-right: 26px;
}

.wb-tabs__list--size-lg .wb-tabs__tab {
  height: 32px;
  padding: 0 12px;
}

.wb-tabs__list--size-lg .wb-tabs__tab.has-close {
  padding-right: 28px;
}

.wb-tabs__close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-xs,4px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  opacity: 0;
  outline: none;
  padding: 0;
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out),background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 18px;
}

/* Small to look at, large enough to hit: 24 px in each direction. */
.wb-tabs__close:before {
  content: "";
  height: 24px;
  left: 50%;
  position: absolute;
  top: 50%;
  transform: translate(-50%,-50%);
  width: 24px;
}

.wb-tabs__tab-wrap.is-active .wb-tabs__close,
.wb-tabs__tab-wrap:focus-within .wb-tabs__close,
.wb-tabs__tab-wrap:hover .wb-tabs__close {
  opacity: 1;
}

.wb-tabs__close:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-tabs__close:focus-visible {
  box-shadow: var(--wb-ring);
  opacity: 1;
}

.wb-tabs__panels {
  flex: 1;
  min-height: 0;
  min-width: 0;
}

html.lite .wb-tabs__close,
html.lite .wb-tabs__indicator,
html.lite .wb-tabs__tab {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-tabs__close,
  .wb-tabs__indicator,
  .wb-tabs__tab {
    transition: none !important;
  }
}
</style>
