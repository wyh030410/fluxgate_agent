<script setup lang="ts">
import { computed, useId } from "vue";

defineOptions({
  name: 'WbMeter',
  inheritAttrs: false
});
const props = defineProps({
  value: {},
  min: {
    default: 0
  },
  max: {
    default: 100
  },
  label: {
    default: undefined
  },
  showValue: {
    type: Boolean,
    default: false
  },
  valueText: {
    default: undefined
  },
  ariaLabel: {
    default: undefined
  }
});
const id = `wb-meter-label-${useId()}`;
const ariaValuenow = computed(() => Math.min(props.max, Math.max(props.min, Number(props.value))));
const computedValue = computed(() => {
  const value2 = props.max - props.min;
  return value2 <= 0 ? 0 : Math.round((ariaValuenow.value - props.min) / value2 * 100);
});
const dataTone = computed(() => computedValue.value > 95 ? 'danger' : computedValue.value > 80 ? 'warning' : 'normal');
</script>

<template>
  <div
    class="wb-meter"
    :class="`is-${dataTone}`"
    role="meter"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :aria-valuenow="ariaValuenow"
    :aria-valuetext="valueText ?? `${computedValue}%`"
    :aria-labelledby="label ? id : undefined"
    :aria-label="label ? undefined : ariaLabel"
    :data-tone="dataTone"
    data-slot="meter"
    v-bind="$attrs"
  >
    <div v-if="label || showValue" class="wb-meter__meta">
      <span v-if="label" :id="id" class="wb-meter__label" data-slot="meter-label">{{ label }}</span>
      <span v-if="showValue" class="wb-meter__value" data-slot="meter-value">{{ valueText ?? `${computedValue}%` }}</span>
    </div>
    <div class="wb-meter__track" data-slot="meter-track">
      <div
        class="wb-meter__indicator"
        :style="{ width: `${computedValue}%`, minWidth: computedValue > 0 ? '3px' : undefined }"
        data-slot="meter-indicator"
      />
    </div>
  </div>
</template>

<style>
.wb-meter {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  width: 100%;
}

.wb-meter__meta {
  align-items: center;
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  justify-content: space-between;
}

.wb-meter__label {
  color: var(--wb-fg-1);
  font-weight: 500;
}

.wb-meter__value {
  color: var(--wb-fg-3);
  font-variant-numeric: tabular-nums;
}

.wb-meter__track {
  background: var(--wb-border-control);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  height: 7px;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.wb-meter__indicator {
  background: var(--wb-primary);
  border-radius: inherit;
  height: 100%;
  transition: width .35s var(--wb-ease-out),background-color var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-meter.is-warning .wb-meter__indicator {
  background: var(--wb-warning);
}

.wb-meter.is-danger .wb-meter__indicator {
  background: var(--wb-danger);
}

html.lite .wb-meter__indicator {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-meter__indicator {
    transition: none !important;
  }
}
</style>
