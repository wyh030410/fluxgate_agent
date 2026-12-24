<script lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import Tip from "@/shared/Tip.vue";

function fn__t(arg, arg2) {
  return arg(arg2.key, arg2.params);
}
</script>

<script setup lang="ts">
const props = defineProps({
  risk: {},
  variant: {
    default: 'dot'
  },
  label: {
    default: ''
  },
  showLow: {
    type: Boolean,
    default: false
  },
  placement: {
    default: 'top'
  },
  focusable: {
    type: Boolean,
    default: true
  }
});
const {
  t
} = useI18n();
const computedValue = computed(() => props.risk);
const computedValue2 = computed(() => !!props.risk && (props.showLow || props.risk.level !== 'low' || props.risk.reasons.length > 0));
const ariaLabel = computed(() => {
  const risk2 = props.risk;
  if (!risk2) return '';
  const value = `${risk2.number ? `${t('shots.seg', {
    n: risk2.number
  })} ` : ''}${t(`shots.level.${risk2.level}`)}`;
  return risk2.reasons.length ? `${value}: ${risk2.reasons.map(reason => fn__t(t, reason)).join('; ')}` : value;
});
</script>

<template>
  <Tip v-if="computedValue2" :placement="placement">
    <span
      class="srb"
      :class="[`srb-${variant}`, `lv-${computedValue.level}`]"
      :tabindex="focusable ? 0 : undefined"
      role="img"
      :aria-label="ariaLabel"
    >
      <i class="srb-dot" aria-hidden="true" />
      <span v-if="variant === 'tag'" class="srb-label">{{ label || t(`shots.level.short.${computedValue.level}`) }}</span>
    </span>
    <template #content>
      <div class="srb-tip">
        <div class="srb-tip-head"><span v-if="computedValue.number">{{ t('shots.seg', { n: computedValue.number }) }} · </span>{{ t(`shots.level.${computedValue.level}`) }}</div>
        <ul v-if="computedValue.reasons.length" class="srb-tip-list">
          <li v-for="(reason, index) in computedValue.reasons" :key="index" :class="`sv-${reason.severity}`">{{ fn__t(t, reason) }}</li>
        </ul>
        <div v-else class="srb-tip-none">{{ t('shots.noReasons') }}</div>
      </div>
    </template>
  </Tip>
</template>

<style scoped>
.srb {
  align-items: center;
  border-radius: 999px;
  cursor: help;
  display: inline-flex;
  flex-shrink: 0;
  gap: 4px;
  outline: none;
  transition: box-shadow .16s var(--ease-out),background .16s var(--ease-out);
}

.srb:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
}

.srb-dot {
  background: var(--srb-color);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--srb-color);
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.lv-high {
  --srb-color: var(--error);
}

.lv-medium {
  --srb-color: var(--warning);
}

.lv-low {
  --srb-color: var(--text-3);
}

.lv-low .srb-dot {
  background: transparent;
}

.srb-tag {
  background: var(--surface-raised);
  box-shadow: inset 0 0 0 1px var(--border);
  color: var(--text-1);
  font: 600 12px var(--font-body);
  height: 20px;
  padding: 0 7px 0 6px;
}

.srb-tag:hover {
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.srb-tag .srb-dot {
  height: 6px;
  width: 6px;
}

.srb-label {
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.srb-tip {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  white-space: normal;
}

.srb-tip-head {
  font-weight: 600;
}

.srb-tip-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0 0 0 14px;
}

.srb-tip-list li {
  list-style: disc;
}

.srb-tip-list li.sv-1,
.srb-tip-none {
  opacity: .78;
}

@media (prefers-reduced-motion:reduce) {
  .srb {
    transition: none;
  }
}
</style>
