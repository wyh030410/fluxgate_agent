<script setup>
import { CheckIcon, InfoIcon, LoaderCircleIcon, RotateCcwIcon, StarsIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_yxe } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import DurationBars from "@/pages/drama-detail/DurationBars.vue";

const props = defineProps({
  plans: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  running: {
    type: Boolean,
    default: false
  },
  step: {
    type: String,
    default: 'advising_storyboards'
  },
  hintCount: {
    type: Number,
    default: 0
  },
  cancellable: {
    type: Boolean,
    default: false
  },
  adopting: {
    type: Boolean,
    default: false
  },
  locked: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['run', 'adopt', 'cancel']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.plans?.ai || null);
const computedValue2 = computed(() => !!computedValue.value && computedValue.value.status === 'ready' && !props.locked);
const computedValue3 = computed(() => computedValue.value?.status === 'applied' ? 'solid' : computedValue.value?.status === 'stale' ? 'outline' : '');
const text = computed(() => props.locked ? t('workbench.lockedTip') : computedValue.value?.status === 'stale' ? t('storyboardStage.ai.staleTip') : computedValue.value?.status === 'applied' ? t('storyboardStage.ai.appliedTip') : t('storyboardStage.ai.adoptTip'));
const segments = computed(() => (computedValue.value?.segments || []).map(segment => ({
  duration: segment.duration,
  tip: `${String(segment.index).padStart(2, '0')} \xB7 ${segment.beat || segment.title || ''} \xB7 ${segment.duration}s${segment.summary ? `
${segment.summary}` : ''}`
})));
function fn(arg) {
  return fn_yxe(arg, locale.value);
}
</script>

<template>
  <section class="plan-card">
    <header class="plan-head">
      <span class="plan-title">{{ t('storyboardStage.ai.title') }}</span>
      <Tip :text="t('storyboardStage.ai.help')">
        <span class="plan-help">
          <InfoIcon :size="13" />
        </span>
      </Tip>
      <span v-if="computedValue &amp;&amp; !running" class="chip" :class="computedValue3">{{ t(`storyboardStage.ai.status.${computedValue.status}`) }}</span>
      <div v-if="computedValue &amp;&amp; !running" class="plan-head-actions">
        <Tip :text="locked ? t('workbench.lockedTip') : t('storyboardStage.ai.rerunTip')">
          <button type="button" class="btn btn-sm btn-ghost" :disabled="locked || adopting" @click="emit('run')"><RotateCcwIcon :size="13" />{{ t('storyboardStage.regen') }}</button>
        </Tip>
        <Tip :text="text">
          <button
            type="button"
            class="btn btn-sm btn-primary ai-adopt"
            :disabled="!computedValue2 || adopting"
            @click="emit('adopt')"
          >
            <span class="btn-busy-wrap" :class="{ busy: adopting }">
              <CheckIcon :size="13" />
              <span>{{ computedValue.status === 'applied' ? t('storyboardStage.applied') : t('storyboardStage.ai.adopt') }}</span>
              <LoaderCircleIcon v-if="adopting" :size="14" class="animate-spin btn-spin" />
            </span>
          </button>
        </Tip>
      </div>
    </header>
    <div v-if="running || loading &amp;&amp; !plans" class="plan-body">
      <LiveStatusLine
        v-if="running"
        :step="step || 'advising_storyboards'"
        :hint-count="hintCount"
        :cancellable="cancellable"
        @cancel="emit('cancel')"
      />
      <div class="sk sk-line" style="width:100%;height:12px" />
      <div v-for="item in 4" :key="item" class="ai-sk-row">
        <div class="sk sk-line" style="width:28px" />
        <div class="sk sk-line" style="flex:1" />
        <div class="sk sk-line" style="width:36px" />
      </div>
    </div>
    <div v-else-if="!computedValue" class="plan-body ai-empty">
      <p class="plan-hint">{{ plans?.has_script ? t('storyboardStage.ai.emptyDesc') : t('storyboardStage.noScript') }}</p>
      <Tip :text="locked ? t('workbench.lockedTip') : ''">
        <button type="button" class="btn btn-sm" :disabled="locked || !plans?.has_script" @click="emit('run')"><StarsIcon :size="13" />{{ t('storyboardStage.ai.generate') }}</button>
      </Tip>
    </div>
    <div v-else class="plan-body">
      <div class="plan-stats">
        <div class="plan-stat">
          <span class="plan-stat-label">{{ t('storyboardStage.ai.suggested') }}</span>
          <span class="plan-stat-value"><b>{{ computedValue.segment_count }}</b>{{ t('storyboardStage.segUnit') }}</span>
          <span class="plan-stat-sub">{{ fn(computedValue.total_duration) }}</span>
        </div>
        <p v-if="computedValue.rationale" class="ai-rationale">{{ computedValue.rationale }}</p>
      </div>
      <DurationBars :segments="segments" :dim="computedValue.status === 'stale'" />
      <ol class="ai-segs" :class="{ stale: computedValue.status === 'stale' }">
        <li v-for="segment in computedValue.segments" :key="segment.index" class="ai-seg">
          <span class="ai-seg-idx mono">{{ String(segment.index).padStart(2, '0') }}</span>
          <div class="ai-seg-main">
            <div class="ai-seg-line">
              <span class="ai-seg-beat">{{ segment.beat || segment.title || t('storyboardStage.segN', { n: segment.index }) }}</span>
              <span
                v-if="segment.title &amp;&amp; segment.beat &amp;&amp; segment.title !== segment.beat"
                class="ai-seg-title truncate"
              >{{ segment.title }}</span>
            </div>
            <p v-if="segment.summary" class="ai-seg-summary">{{ segment.summary }}</p>
            <p v-if="segment.reason" class="ai-seg-reason">{{ segment.reason }}</p>
          </div>
          <span class="ai-seg-dur mono">{{ segment.duration }}s</span>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.ai-adopt {
  min-width: 76px;
}

.ai-running {
  align-items: center;
  color: var(--text-2);
  display: inline-flex;
  font-size: 13.5px;
  gap: 6px;
}

.ai-sk-row {
  align-items: center;
  display: flex;
  gap: 12px;
}

.plan-body.ai-empty {
  align-items: center;
  flex-direction: row;
  gap: 16px;
  justify-content: space-between;
  min-height: 64px;
}

.ai-rationale {
  border-left: 2px solid var(--border-strong);
  color: var(--text-2);
  flex: 1;
  font-size: 13.5px;
  line-height: 1.7;
  margin: 0;
  min-width: 220px;
  padding: 2px 0 2px 12px;
}

.ai-segs {
  display: flex;
  flex-direction: column;
  list-style: none;
  margin: 0 -6px;
  max-height: 380px;
  overflow-y: auto;
  padding: 0 6px;
}

.ai-segs.stale {
  opacity: .6;
}

.ai-seg {
  align-items: flex-start;
  border-radius: 8px;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 12px;
  padding: 9px 6px;
  transition: background .16s var(--ease-out);
}

.ai-seg:first-child {
  border-top: none;
}

.ai-seg:hover {
  background: var(--bg-hover);
}

.ai-seg-idx {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  padding-top: 1px;
  width: 22px;
}

.ai-seg-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.ai-seg-line {
  align-items: baseline;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.ai-seg-beat {
  color: var(--text-0);
  flex-shrink: 0;
  font-size: 13.5px;
  font-weight: 650;
}

.ai-seg-title {
  color: var(--text-2);
  font-size: 13px;
  min-width: 0;
}

.ai-seg-summary {
  color: var(--text-1);
  font-size: 13.5px;
  line-height: 1.6;
}

.ai-seg-reason {
  color: var(--text-3);
  font-size: 12.5px;
  line-height: 1.55;
}

.ai-seg-dur {
  color: var(--text-0);
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 650;
  padding-top: 1px;
}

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
