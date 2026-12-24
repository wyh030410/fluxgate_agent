<script setup>
import { InfoIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_yxe } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";
import DurationBars from "@/pages/drama-detail/DurationBars.vue";

const props = defineProps({
  plans: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
});
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.plans?.rule?.estimate || null);
const computedValue2 = computed(() => props.plans?.rule?.actual || null);
const computedValue3 = computed(() => props.plans?.applied_kind === 'rule' || !props.plans?.applied_kind && !!computedValue2.value);
function fn(arg) {
  return fn_yxe(arg, locale.value);
}
</script>

<template>
  <section class="plan-card">
    <header class="plan-head">
      <span class="plan-title">{{ t('storyboardStage.rule.title') }}</span>
      <Tip :text="t('storyboardStage.rule.help')">
        <span class="plan-help">
          <InfoIcon :size="13" />
        </span>
      </Tip>
      <span v-if="computedValue3" class="chip solid">{{ t('storyboardStage.applied') }}</span>
    </header>
    <div v-if="loading &amp;&amp; !plans" class="plan-body">
      <div class="sk sk-line" style="width:40%" />
      <div class="sk sk-line" style="width:100%;height:12px;margin-top:14px" />
    </div>
    <div v-else-if="!plans?.has_script &amp;&amp; !computedValue2" class="plan-body plan-none">{{ t('storyboardStage.noScript') }}</div>
    <div v-else class="plan-body">
      <div class="plan-stats">
        <div v-if="computedValue" class="plan-stat">
          <span class="plan-stat-label">{{ t('storyboardStage.rule.estimate') }}</span>
          <span class="plan-stat-value"><b>{{ computedValue.segment_count }}</b>{{ t('storyboardStage.segUnit') }}</span>
          <span class="plan-stat-sub">{{ fn(computedValue.total_duration) }} · {{ t('storyboardStage.rule.range', { min: computedValue.min_count, max: computedValue.max_count }) }}</span>
        </div>
        <div v-if="computedValue2" class="plan-stat">
          <span class="plan-stat-label">{{ t('storyboardStage.rule.actual') }}</span>
          <span class="plan-stat-value"><b>{{ computedValue2.segment_count }}</b>{{ t('storyboardStage.segUnit') }}</span>
          <span class="plan-stat-sub">{{ fn(computedValue2.total_duration) }}</span>
        </div>
      </div>
      <DurationBars v-if="computedValue2?.durations?.length" :segments="computedValue2.durations" />
      <p v-else class="plan-hint">{{ t('storyboardStage.rule.notGenerated') }}</p>
    </div>
  </section>
</template>

<style scoped>
.plan-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.plan-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 44px;
  padding: 10px 16px 0;
}

.plan-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.plan-help {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
}

.plan-head-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.plan-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 12px 16px 16px;
}

.plan-none {
  color: var(--text-3);
  font-size: 13.5px;
  justify-content: center;
  min-height: 64px;
}

.plan-hint {
  color: var(--text-3);
  font-size: 13px;
}

.plan-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
}

.plan-stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 120px;
}

.plan-stat-label {
  color: var(--text-3);
  font-size: 12.5px;
  font-weight: 500;
}

.plan-stat-value {
  color: var(--text-2);
  font-size: 13.5px;
}

.plan-stat-value b {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 21px;
  font-weight: 600;
  letter-spacing: 0;
  line-height: 1.15;
  margin-right: 4px;
}

.plan-stat-sub {
  color: var(--text-2);
  font-size: 13px;
}

.stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  position: relative;
}

.stage-bar {
  gap: 12px;
  min-height: 36px;
}

.stage-bar,
.stage-bar-meta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.stage-bar-meta {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  gap: 16px;
}

.stage-bar-meta b {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0;
  margin-right: 4px;
}

.stage-bar-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.sec {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  min-width: 0;
}

.sec-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 44px;
  padding: 12px 16px 0;
}

.sec-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.sec-sub {
  color: var(--text-3);
  font-size: 13px;
}

.sec-body {
  min-width: 0;
  padding: 14px 16px 16px;
}

.sec-head .seg {
  margin-left: auto;
}

.seg.seg-sm {
  padding: 2px;
}

.seg.seg-sm .seg-item {
  font-size: 13px;
  padding: 4px 12px;
}

.btn-busy-wrap {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  justify-content: center;
  position: relative;
}

.btn-busy-wrap.busy > :deep(:not(.btn-spin)) {
  visibility: hidden;
}

.btn-spin {
  left: 50%;
  margin: -7px 0 0 -7px;
  position: absolute;
  top: 50%;
}

.chip {
  align-items: center;
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  box-shadow: none;
  color: var(--text-2);
  display: inline-flex;
  font-size: 12.5px;
  font-weight: 500;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  white-space: nowrap;
}

.chip.solid {
  background: var(--text-0);
  border-color: var(--text-0);
  color: var(--surface-base);
}

.chip.outline {
  border-color: var(--border);
  color: var(--text-2);
}

.chip-x,
.chip.outline {
  background: transparent;
}

.chip-x {
  align-items: center;
  border: none;
  border-radius: 50%;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  height: 16px;
  justify-content: center;
  margin-right: -4px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 16px;
}

.chip-x:hover {
  background: var(--bg-active);
}

.sk {
  background: var(--overlay-track);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
}

.sk:after {
  animation: skShimmer 1.4s ease-in-out infinite;
  background: linear-gradient(90deg,transparent,var(--bg-hover),transparent);
  content: "";
  inset: 0;
  position: absolute;
  transform: translate(-100%);
}

@keyframes skShimmer {
  to {
    transform: translate(100%);
  }
}

.sk-tree {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px 0 8px;
}

.sk-root {
  border-radius: var(--sh-radius-md);
  height: 44px;
  width: 200px;
}

.sk-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 12px;
  justify-content: center;
  max-width: 100%;
  overflow: hidden;
}

.sk-node {
  border-radius: var(--sh-radius-md);
  flex-shrink: 0;
  height: 64px;
  width: 96px;
}

.sk-line {
  height: 12px;
}

.view-swap-enter-active,
.view-swap-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease),transform var(--sh-dur-panel) var(--sh-ease);
}

.view-swap-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.view-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.stage-empty {
  align-items: center;
  background: transparent;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  min-height: 160px;
  padding: 28px 20px;
  text-align: center;
}

.stage-empty-icon {
  display: none;
}

.stage-empty-title {
  color: var(--text-2);
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 400;
  margin: 0;
}

.stage-empty-desc {
  color: var(--text-3);
  font-size: 13.5px;
  line-height: 1.5;
  margin: 0;
  max-width: 360px;
}

.stars {
  align-items: center;
  color: var(--text-0);
  display: inline-flex;
  flex-shrink: 0;
  gap: 1px;
}

.stars .off {
  color: var(--border-strong);
}

@media (prefers-reduced-motion:reduce) {
  .sk:after {
    animation: none;
  }
  .view-swap-enter-active,
  .view-swap-leave-active {
    transition: none;
  }
}
</style>
