<script setup>
import { InfoIcon, ShieldAlertIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import Tip from "@/shared/Tip.vue";
import ShotRiskBadge from "@/copilot/ShotRiskBadge.vue";

const props = defineProps({
  report: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
});
const {
  t
} = useI18n();
const list = ['high', 'medium', 'low'];
function fn(arg) {
  return String(arg).padStart(2, '0');
}
const computedValue = computed(() => new Set((props.report?.hardest || []).map(item => item.storyboard_id)));
const list2 = computed(() => (props.report?.hardest || []).map(item => item.number).join(t('shots.strip.listSep')));
</script>

<template>
  <section v-if="report &amp;&amp; report.segments.length" class="srs" :aria-label="t('shots.strip.title')">
    <span class="srs-title">
      <ShieldAlertIcon :size="13" />
      <span>{{ t('shots.strip.title') }}</span>
      <Tip :text="t('shots.strip.tip')">
        <span class="srs-info" tabindex="0">
          <InfoIcon :size="12" />
        </span>
      </Tip>
    </span>
    <span class="srs-sum">
      <span v-for="item in list" :key="item" class="srs-sum-item" :class="`lv-${item}`"><i aria-hidden="true" />{{ t(`shots.level.short.${item}`) }} <b>{{ report.summary[item] || 0 }}</b></span>
    </span>
    <span class="srs-chips">
      <ShotRiskBadge
        v-for="risk in report.segments"
        :key="risk.storyboard_id"
        :risk="risk"
        variant="tag"
        show-low=""
        :label="fn(risk.number)"
        :class="{ 'srs-hard': computedValue.has(risk.storyboard_id) }"
      />
    </span>
    <Tip v-if="report.hardest.length" :text="t('shots.strip.trialTip')">
      <span class="srs-trial" tabindex="0">{{ t('shots.strip.trial', { list: list2 }) }}</span>
    </Tip>
    <span v-else class="srs-none">{{ t('shots.strip.none') }}</span>
  </section>
  <div v-else-if="loading" class="srs srs-loading" aria-hidden="true">
    <span class="sk" />
  </div>
</template>

<style scoped>
.srs {
  align-items: center;
  animation: srsIn .26s var(--ease-out);
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-2);
  display: flex;
  flex-wrap: wrap;
  font-size: 13px;
  gap: 8px 14px;
  min-height: 38px;
  padding: 7px 12px;
}

@keyframes srsIn {
  0% {
    opacity: 0;
    transform: translateY(-3px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.srs-title {
  align-items: center;
  color: var(--text-0);
  display: inline-flex;
  font-weight: 600;
  gap: 5px;
}

.srs-info {
  border-radius: 50%;
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
  outline: none;
}

.srs-info:focus-visible,
.srs-info:hover {
  color: var(--text-0);
}

.srs-sum {
  gap: 10px;
}

.srs-sum,
.srs-sum-item {
  align-items: center;
  display: inline-flex;
}

.srs-sum-item {
  gap: 4px;
}

.srs-sum-item b {
  color: var(--text-0);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

.srs-sum-item i {
  background: var(--c);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--c);
  height: 7px;
  width: 7px;
}

.srs-sum-item.lv-high {
  --c: var(--error);
}

.srs-sum-item.lv-medium {
  --c: var(--warning);
}

.srs-sum-item.lv-low {
  --c: var(--text-3);
}

.srs-sum-item.lv-low i {
  background: transparent;
}

.srs-chips {
  display: inline-flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
}

.srs-chips :deep(.srs-hard .srb-tag) {
  box-shadow: inset 0 0 0 1.5px var(--text-0);
  color: var(--text-0);
}

.srs-trial {
  align-items: center;
  background: var(--inverse-surface);
  border-radius: 999px;
  color: var(--on-inverse);
  cursor: help;
  display: inline-flex;
  font-weight: 600;
  height: 22px;
  outline: none;
  padding: 0 9px;
  white-space: nowrap;
}

.srs-trial:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
}

.srs-none {
  color: var(--text-3);
  white-space: nowrap;
}

.srs-loading .sk {
  background: var(--surface-muted);
  border-radius: 5px;
  display: block;
  height: 10px;
  width: 260px;
}

@media (prefers-reduced-motion:reduce) {
  .srs {
    animation: none;
  }
}
</style>
