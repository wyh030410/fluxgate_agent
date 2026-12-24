<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import WbTooltip from "@/shared/WbTooltip.vue";

defineOptions({
  name: 'WbSegmentedControl',
  inheritAttrs: false
});
const props = defineProps({
  modelValue: {
    default: null
  },
  options: {},
  size: {
    default: 'md'
  },
  orientation: {
    default: 'horizontal'
  },
  iconOnly: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  ariaLabel: {
    default: undefined
  }
});
const emit = defineEmits(['update:modelValue', 'change']);
const trackRef = ref(null);
const map5 = new Map();
const state4 = ref(null);
function fn(arg, arg2) {
  if (arg2 instanceof HTMLElement || arg2 && typeof arg2 == 'object' && 'focus' in arg2) {
    map5.set(arg, arg2);
  } else {
    map5.delete(arg);
  }
}
const computedValue = computed(() => {
  const value = props.options.find(option => option.value === props.modelValue && !option.disabled);
  if (value) return value.value;
  const value2 = props.options.find(option => !option.disabled);
  return value2 ? value2.value : null;
});
function fn2() {
  const value = trackRef.value,
    modelValue2 = props.modelValue;
  if (!value || modelValue2 === null || modelValue2 === undefined) {
    state4.value = null;
    return;
  }
  const value2 = map5.get(modelValue2);
  if (!value2) {
    state4.value = null;
    return;
  }
  const offsetWidth = value2.offsetWidth ?? 0,
    offsetHeight = value2.offsetHeight ?? 0;
  if (offsetWidth <= 0 || offsetHeight <= 0) {
    state4.value = null;
    return;
  }
  state4.value = {
    left: value2.offsetLeft ?? 0,
    top: value2.offsetTop ?? 0,
    width: offsetWidth,
    height: offsetHeight
  };
}
let resizeObserver = null;
onMounted(async () => {
  if (await nextTick(), fn2(), typeof ResizeObserver < 'u' && trackRef.value) {
    resizeObserver = new ResizeObserver(() => fn2());
    resizeObserver.observe(trackRef.value);
    for (const item of map5.values()) {
      resizeObserver.observe(item);
    }
  }
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});
watch([() => props.modelValue, () => props.options, () => props.size, () => props.orientation], async () => {
  await nextTick();
  fn2();
}, {
  deep: true
});
function fn3(arg) {
  props.disabled || arg.disabled || arg.value !== props.modelValue && (emit('update:modelValue', arg.value), emit('change', arg.value));
}
function handleKeydown(arg) {
  const value = props.options.filter(option => !props.disabled && !option.disabled);
  if (!value.length) return;
  const value2 = props.orientation === 'vertical',
    value3 = value2 ? 'ArrowDown' : 'ArrowRight',
    value4 = value2 ? 'ArrowUp' : 'ArrowLeft';
  let value5 = -1;
  const index = value.findIndex(item => item.value === props.modelValue || map5.get(item.value) === arg.target),
    value6 = index >= 0 ? index : 0;
  if (arg.key === value3) {
    value5 = (value6 + 1) % value.length;
  } else if (arg.key === value4) {
    value5 = (value6 - 1 + value.length) % value.length;
  } else if (arg.key === 'Home') {
    value5 = 0;
  } else if (arg.key === 'End') {
    value5 = value.length - 1;
  } else return;
  arg.preventDefault();
  arg.stopPropagation();
  const value7 = value[value5];
  if (value7) {
    fn3(value7);
    map5.get(value7.value)?.focus();
  }
}
const computedValue2 = computed(() => {
  if (state4.value) return {
    width: `${state4.value.width}px`,
    height: `${state4.value.height}px`,
    transform: `translate(${state4.value.left}px, ${state4.value.top}px)`
  };
});
</script>

<template>
  <div
    ref_key="trackRef"
    ref="trackRef"
    role="radiogroup"
    class="wb-seg"
    :class="[`wb-seg--size-${size}`, `wb-seg--${orientation}`, { 'is-icon-only': iconOnly, 'is-disabled': disabled }]"
    :aria-orientation="orientation"
    :aria-label="ariaLabel"
    :aria-disabled="disabled ? 'true' : undefined"
    data-slot="segmented-control"
    v-bind="$attrs"
    @keydown="handleKeydown"
  >
    <span
      v-if="state4"
      class="wb-seg__indicator"
      :style="computedValue2"
      data-slot="segmented-control-indicator"
      aria-hidden="true"
    />
    <WbTooltip
      v-for="option in options"
      :key="String(option.value)"
      :text="option.tooltip || ''"
      :disabled="!option.tooltip"
      :side="orientation === 'vertical' ? 'right' : 'bottom'"
    >
      <button
        :ref="arg => fn(option.value, arg)"
        type="button"
        role="radio"
        class="wb-seg__item"
        :class="{ 'is-active': modelValue === option.value, 'is-fallback-surface': modelValue === option.value &amp;&amp; !state4, 'is-disabled': disabled || option.disabled }"
        :disabled="disabled || option.disabled"
        :tabindex="disabled || option.disabled ? -1 : computedValue === option.value ? 0 : -1"
        :aria-checked="modelValue === option.value ? 'true' : 'false'"
        :aria-disabled="disabled || option.disabled ? 'true' : undefined"
        :aria-label="option.ariaLabel ?? (option.label ? undefined : String(option.value))"
        :data-state="modelValue === option.value ? 'checked' : 'unchecked'"
        :data-value="String(option.value)"
        :data-testid="option.testId"
        data-slot="segmented-control-item"
        v-bind="option.attrs"
        @click="fn3(option)"
      >
        <slot name="item" :option="option" :active="modelValue === option.value">
          <component v-if="option.icon" :is="option.icon" :size="16" :stroke-width="1.75" aria-hidden="true" />
          <span v-if="option.label &amp;&amp; !iconOnly" class="wb-seg__label">{{ option.label }}</span>
        </slot>
      </button>
    </WbTooltip>
  </div>
</template>

<style>
.wb-seg {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  box-sizing: border-box;
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  position: relative;
  width: -moz-fit-content;
  width: fit-content;
  z-index: 0;
}

.wb-seg--vertical {
  align-items: stretch;
  flex-direction: column;
}

.wb-seg__indicator {
  background: var(--wb-bg-surface);
  border-radius: var(--wb-radius-sm,6px);
  box-shadow: var(--wb-shadow-xs);
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  transition: transform var(--wb-dur-normal,.2s) var(--wb-ease-in-out),width var(--wb-dur-normal,.2s) var(--wb-ease-in-out),height var(--wb-dur-normal,.2s) var(--wb-ease-in-out);
  z-index: 0;
}

:root[data-theme=dark] .wb-seg__indicator,
[data-theme=dark] .wb-seg__indicator {
  background: var(--wb-bg-popover);
  box-shadow: var(--wb-shadow-xs),inset 0 0 0 1px var(--wb-border);
}

.wb-seg__item {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--wb-radius-sm,6px);
  box-sizing: border-box;
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 6px;
  justify-content: center;
  line-height: 1;
  outline: none;
  position: relative;
  transition: color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
  z-index: 1;
}

.wb-seg--vertical .wb-seg__item {
  justify-content: flex-start;
  width: 100%;
}

.wb-seg__item svg {
  flex-shrink: 0;
  height: 16px;
  opacity: .8;
  width: 16px;
}

.wb-seg__item:hover:not(.is-disabled):not(.is-active) {
  color: var(--wb-fg-1);
}

.wb-seg__item.is-active {
  color: var(--wb-fg-0);
}

.wb-seg__item.is-active svg {
  opacity: 1;
}

.wb-seg__item.is-fallback-surface {
  background: var(--wb-bg-surface);
  box-shadow: var(--wb-shadow-xs);
}

:root[data-theme=dark] .wb-seg__item.is-fallback-surface,
[data-theme=dark] .wb-seg__item.is-fallback-surface {
  background: var(--wb-bg-popover);
}

.wb-seg__item:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-seg__item.is-disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-seg--size-sm .wb-seg__item {
  font-size: var(--wb-text-xs,12px);
  height: 24px;
  padding: 0 8px;
}

.wb-seg--size-md .wb-seg__item {
  height: 28px;
  padding: 0 10px;
}

.wb-seg--size-lg .wb-seg__item {
  height: 32px;
  padding: 0 12px;
}

.wb-seg.is-icon-only.wb-seg--size-sm .wb-seg__item {
  padding: 0;
  width: 24px;
}

.wb-seg.is-icon-only.wb-seg--size-md .wb-seg__item {
  padding: 0;
  width: 28px;
}

.wb-seg.is-icon-only.wb-seg--size-lg .wb-seg__item {
  padding: 0;
  width: 32px;
}

html.lite .wb-seg__indicator,
html.lite .wb-seg__item {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-seg__indicator,
  .wb-seg__item {
    transition: none !important;
  }
}
</style>
