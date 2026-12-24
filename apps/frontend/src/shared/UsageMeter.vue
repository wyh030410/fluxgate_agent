<script lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_kS } from "@/shared/lib/desktopStatus.js";

function fn_mW(arg, arg2 = Date.now(), arg3 = true) {
  if (!arg) return '';
  const value = Date.parse(arg);
  if (!Number.isFinite(value)) return '';
  const value2 = value - arg2;
  if (value2 <= 0) return arg3 ? '即将重置' : 'Resetting soon';
  const value3 = Math.max(1, Math.floor(value2 / 60000));
  if (value3 >= 1440) {
    const value4 = Math.floor(value3 / 1440),
      value5 = Math.floor(value3 % 1440 / 60);
    return arg3 ? value5 > 0 ? `${value4} \u5929 ${value5} \u5C0F\u65F6\u540E\u91CD\u7F6E` : `${value4} \u5929\u540E\u91CD\u7F6E` : value5 > 0 ? `Resets in ${value4}d ${value5}h` : `Resets in ${value4}d`;
  }
  if (value3 >= 60) {
    const value4 = Math.floor(value3 / 60),
      value5 = value3 % 60;
    return arg3 ? value5 > 0 ? `${value4} \u5C0F\u65F6 ${value5} \u5206\u540E\u91CD\u7F6E` : `${value4} \u5C0F\u65F6\u540E\u91CD\u7F6E` : value5 > 0 ? `Resets in ${value4}h ${value5}m` : `Resets in ${value4}h`;
  }
  return arg3 ? `${value3} \u5206\u949F\u540E\u91CD\u7F6E` : `Resets in ${value3}m`;
}
</script>

<script setup lang="ts">
const props = defineProps({
  mode: {
    default: 'quota'
  },
  label: {},
  subLabel: {
    default: ''
  },
  used: {
    default: 0
  },
  limit: {
    default: 0
  },
  resetsAt: {
    default: null
  },
  nowMs: {
    default: undefined
  },
  sharePct: {
    default: 0
  },
  amountLabel: {
    default: '$0.00'
  }
});
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.mode !== 'quota' ? null : fn_kS(props.used, props.limit));
const computedValue2 = computed(() => {
  const value = Number(props.sharePct);
  return !Number.isFinite(value) || value <= 0 ? 0 : Math.min(100, Math.max(0, value));
});
const computedValue3 = computed(() => props.subLabel ? props.subLabel : props.resetsAt ? fn_mW(props.resetsAt, props.nowMs ?? Date.now(), locale.value === 'zh') : '');
</script>

<template>
  <div
    class="um-row"
    :class="{ 'is-unlimited': mode === 'quota' &amp;&amp; !computedValue, 'is-share': mode === 'share' }"
    data-testid="usage-meter"
  >
    <div class="um-left">
      <div class="um-label">{{ label }}</div>
      <div v-if="computedValue3" class="um-sub">{{ computedValue3 }}</div>
    </div>
    <div class="um-mid">
      <div
        v-if="mode === 'share'"
        class="um-track um-track--share"
        aria-hidden="true"
        data-testid="usage-meter-share-track"
      >
        <div
          class="um-fill um-fill--share sh-no-lite-anim"
          :style="{ width: `${computedValue2}%` }"
          data-testid="usage-meter-share-fill"
        />
      </div>
      <div
        v-else-if="computedValue"
        class="um-track"
        role="progressbar"
        :aria-label="label"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="computedValue.displayPct"
        data-testid="usage-meter-track"
      >
        <div
          class="um-fill sh-no-lite-anim"
          :class="`is-${computedValue.tone}`"
          :style="{ width: `${computedValue.exactPct}%` }"
          :data-tone="computedValue.tone"
          data-testid="usage-meter-fill"
        />
      </div>
      <div v-else class="um-unlimited-spacer" aria-hidden="true" data-testid="usage-meter-unlimited-spacer" />
    </div>
    <div class="um-right">
      <template v-if="mode === 'share'">
        <span class="um-amount">{{ amountLabel }}</span>
        <span class="um-share-pct">{{ Math.round(computedValue2) }}%</span>
      </template>
      <span
        v-else-if="computedValue"
        class="um-pct"
        :class="`is-${computedValue.tone}`"
        data-testid="usage-meter-value"
      >{{ t('account.meter.percentUsed', { pct: computedValue.displayPct }) }}</span>
      <span v-else class="um-unlimited" data-testid="usage-meter-unlimited">{{ t('account.meter.unlimited') }}</span>
    </div>
  </div>
</template>

<style scoped>
.um-row {
  align-items: center;
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(156px,212px) minmax(120px,1fr) minmax(96px,auto);
  min-height: 40px;
}

.um-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.um-label {
  color: var(--text-0);
  font-size: var(--sh-font-body);
  font-weight: 500;
}

.um-label,
.um-sub {
  line-height: 1.35;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.um-sub {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
}

.um-mid {
  align-items: center;
  display: flex;
  min-width: 0;
}

.um-track {
  background: var(--bg-3);
  border-radius: var(--sh-radius-pill);
  height: 8px;
  overflow: hidden;
  width: 100%;
}

.um-track--share {
  height: 6px;
}

.um-fill {
  border-radius: var(--sh-radius-pill);
  height: 100%;
  transition: width .18s var(--sh-ease),background-color .18s var(--sh-ease);
}

.um-fill,
.um-fill.is-normal {
  background: var(--info);
}

.um-fill.is-warning {
  background: var(--warning);
}

.um-fill.is-danger {
  background: var(--error);
}

.um-fill--share {
  background: var(--info);
  opacity: .82;
}

.um-unlimited-spacer {
  height: 8px;
  width: 100%;
}

.um-right {
  align-items: baseline;
  display: inline-flex;
  font-variant-numeric: tabular-nums;
  gap: 8px;
  justify-content: flex-end;
  text-align: right;
  white-space: nowrap;
}

.um-pct {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  font-weight: 500;
}

.um-pct.is-warning {
  color: var(--warning);
}

.um-pct.is-danger {
  color: var(--error);
  font-weight: 600;
}

.um-unlimited {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
}

.um-amount {
  color: var(--text-0);
  font-size: var(--sh-font-body);
  font-weight: 600;
}

.um-share-pct {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  min-width: 34px;
}

@media (max-width:560px) {
  .um-row {
    grid-template-columns: 1fr auto;
    row-gap: 6px;
  }
  .um-mid {
    grid-column: 1/-1;
    order: 3;
  }
}
</style>
