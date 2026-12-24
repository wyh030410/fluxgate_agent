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
const value = 2 * Math.PI * 8.5;
const strokeDasharray = computed(() => `${computedValue2.value / 100 * value} ${value}`);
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
        <svg class="wb-ctx-ring-svg" viewBox="0 0 22 22" aria-hidden="true">
          <circle
            class="wb-ctx-ring-track"
            :class="{ 'is-unknown': computedValue === null }"
            cx="11"
            cy="11"
            r="8.5"
          />
          <circle
            v-if="computedValue !== null"
            class="wb-ctx-ring-value"
            :class="{ 'is-high': computedValue3 === 'danger', 'is-warn': computedValue3 === 'warning' }"
            cx="11"
            cy="11"
            r="8.5"
            :stroke-dasharray="strokeDasharray"
          />
          <circle
            v-if="running"
            class="wb-ctx-ring-spin wb-spin"
            cx="11"
            cy="11"
            r="8.5"
            :stroke-dasharray="`${value * 0.24} ${value}`"
          />
        </svg>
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
  padding: 0;
  width: var(--wb-h-sm);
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
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  height: 18px;
  justify-content: center;
  width: 18px;
}

.wb-ctx-ring-svg {
  fill: none;
  height: 18px;
  overflow: visible;
  width: 18px;
}

.wb-ctx-ring-track {
  stroke: var(--wb-border-strong);
  stroke-width: 2.2;
}

.wb-ctx-ring-track.is-unknown {
  stroke-dasharray: 2 3;
}

.wb-ctx-ring-value {
  stroke: var(--wb-fg-1);
  stroke-linecap: round;
  stroke-width: 2.2;
  transform: rotate(-90deg);
  transform-origin: 11px 11px;
  transition: stroke-dasharray .4s var(--wb-ease-out),stroke var(--wb-dur-normal) var(--wb-ease-out);
}

.wb-ctx-ring-btn.is-warning .wb-ctx-ring-value,
.wb-ctx-ring-value.is-warn {
  stroke: var(--wb-warning);
}

.wb-ctx-ring-btn.is-danger .wb-ctx-ring-value,
.wb-ctx-ring-value.is-high {
  stroke: var(--wb-danger);
}

.wb-ctx-ring-spin {
  animation: wb-ctx-ring-spin 1s linear infinite;
  stroke: var(--wb-info);
  stroke-linecap: round;
  stroke-width: 2.2;
  transform-origin: 11px 11px;
}

.wb-ctx-ring-text {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  white-space: nowrap;
}

@keyframes wb-ctx-ring-spin {
  to {
    transform: rotate(1turn);
  }
}

html.lite .wb-ctx-ring-btn,
html.lite .wb-ctx-ring-value {
  transition: none !important;
}

html.lite .wb-ctx-ring-spin {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-ctx-ring-btn,
  .wb-ctx-ring-value {
    transition: none !important;
  }
  .wb-ctx-ring-spin {
    animation: none !important;
  }
}
</style>
