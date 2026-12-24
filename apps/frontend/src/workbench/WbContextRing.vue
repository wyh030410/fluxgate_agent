<script setup lang="ts">
import { computed, ref } from "vue";
import WbTooltip from "@/shared/WbTooltip.vue";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  percent: {
    default: null
  },
  running: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: true
  },
  label: {},
  valueText: {
    default: undefined
  },
  expanded: {
    type: Boolean,
    default: undefined
  },
  hasPopup: {
    type: [String, Boolean],
    default: undefined
  },
  controlsId: {
    default: undefined
  },
  ariaDisabled: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  tooltipDisabled: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['click', 'keydown']);
const buttonEl = ref(null);
const computedValue = computed(() => {
  const percent2 = props.percent;
  return typeof percent2 != 'number' || !Number.isFinite(percent2) || percent2 < 0 ? null : Math.round(percent2);
});
const computedValue2 = computed(() => computedValue.value === null ? 0 : Math.max(0, Math.min(100, computedValue.value)));
const computedValue3 = computed(() => computedValue.value === null ? 'unknown' : computedValue.value >= 90 ? 'danger' : computedValue.value >= 75 ? 'warning' : 'normal');
const computedValue4 = computed(() => props.valueText ?? (computedValue.value === null ? '--' : `${computedValue.value}%`));
defineExpose({
  focus() {
    buttonEl.value?.focus();
  },
  get el() {
    return buttonEl.value;
  }
});
</script>

<template>
  <WbTooltip :text="label" :disabled="tooltipDisabled || expanded === true" side="top">
    <button
      ref_key="buttonEl"
      ref="buttonEl"
      v-bind="$attrs"
      type="button"
      class="wb-ctx-ring-btn"
      :class="[`is-${computedValue3}`, { 'is-compact': compact, 'is-running': running, 'is-open': expanded === true }]"
      :disabled="disabled || undefined"
      :aria-disabled="ariaDisabled ? 'true' : undefined"
      :aria-haspopup="hasPopup === false ? undefined : hasPopup"
      :aria-expanded="expanded === undefined ? undefined : expanded ? 'true' : 'false'"
      :aria-controls="expanded ? controlsId : undefined"
      :aria-label="label"
      @click="emit('click', $event)"
      @keydown="emit('keydown', $event)"
    >
      <span
        class="wb-ctx-ring-meter"
        role="meter"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="computedValue ?? 0"
        :aria-valuetext="label"
        :aria-label="label"
      >
        <span class="wb-ctx-bar" :class="{ 'is-unknown': computedValue === null }" aria-hidden="true">
          <span class="wb-ctx-bar__value" :style="{ width: `${computedValue2}%` }" />
        </span>
      </span>
      <span v-if="!compact" class="wb-ctx-ring-text wb-context-percent">{{ computedValue4 }}</span>
    </button>
  </WbTooltip>
</template>

<style>
.wb-ctx-ring-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-xs);
  gap: 5px;
  justify-content: center;
  line-height: 1;
  min-height: var(--wb-h-sm);
  outline: none;
  padding: 2px 6px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-ctx-ring-btn.is-compact {
  height: var(--wb-h-sm);
  padding: 0 5px;
}

.wb-ctx-ring-btn.is-open,
.wb-ctx-ring-btn:hover:not(:disabled):not([aria-disabled=true]) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-ctx-ring-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-ctx-ring-btn:disabled,
.wb-ctx-ring-btn[aria-disabled=true] {
  cursor: default;
}

.wb-ctx-ring-meter {
  display: inline-flex;
  flex-shrink: 0;
}

.wb-ctx-bar {
  background: var(--wb-border-strong);
  border-radius: var(--wb-radius-pill);
  box-sizing: border-box;
  display: block;
  height: 12px;
  overflow: hidden;
  padding: 2px;
  width: 30px;
}

.wb-ctx-bar.is-unknown {
  background: transparent;
  border: 1px dashed var(--wb-border-strong);
}

.wb-ctx-bar__value {
  background: var(--wb-primary);
  border-radius: var(--wb-radius-pill);
  display: block;
  height: 100%;
  transition: width .4s var(--wb-ease-out),background-color var(--wb-dur-normal) var(--wb-ease-out);
}

.wb-ctx-bar.is-unknown>.wb-ctx-bar__value {
  display: none;
}

.wb-ctx-ring-btn.is-warning .wb-ctx-bar__value {
  background: var(--wb-warning);
}

.wb-ctx-ring-btn.is-danger .wb-ctx-bar__value {
  background: var(--wb-danger);
}

.wb-ctx-ring-btn.is-running .wb-ctx-bar {
  animation: wb-ctx-bar-pulse 1s ease-in-out infinite alternate;
}

.wb-ctx-ring-text {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  white-space: nowrap;
}

@keyframes wb-ctx-bar-pulse {
  to {
    opacity: .5;
  }
}

html.lite .wb-ctx-ring-btn,
html.lite .wb-ctx-bar__value {
  transition: none !important;
}

html.lite .wb-ctx-bar {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-ctx-ring-btn,
  .wb-ctx-bar__value {
    transition: none !important;
  }
  .wb-ctx-bar {
    animation: none !important;
  }
}
</style>
