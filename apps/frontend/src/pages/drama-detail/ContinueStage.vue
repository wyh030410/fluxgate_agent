<script setup>
import { ArrowRightIcon, CheckIcon, InfoIcon, PenLineIcon } from "lucide-vue-next";
import { computed, onActivated, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_wE } from "@/vendor/nuxt.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { dramaOverviewAPI } from "@/shared/lib/dramasStore.js";
import { fn_hxe, fn_mxe } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";

const props = defineProps({
  drama: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['continue-story', 'goto']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => props.drama?.id || null);
const state = ref(null);
const state2 = ref(false);
const computedValue2 = computed(() => (state.value?.episodes || []).map(episode => ({
  ...episode,
  number: episode.episode_number
})).sort((value, value2) => value.number - value2.number));
const done = computed(() => computedValue2.value.filter(item => item.status === 'completed').length);
const computedValue3 = computed(() => computedValue2.value.filter(item => item.locked));
const computedValue4 = computed(() => fn_hxe(computedValue2.value));
function fn(arg) {
  return t('workbench.epShort', {
    n: String(arg).padStart(2, '0')
  });
}
function fn2(arg) {
  if (!arg) return '';
  const date = new Date(arg);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(locale.value === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric'
  });
}
function fn3(arg) {
  fn_wE(fn_mxe(computedValue.value, arg.number, 'resume'));
}
function handleClick() {
  if (computedValue4.value) {
    fn3(computedValue4.value);
  }
}
async function fn4() {
  const value = computedValue.value;
  if (value) {
    state2.value = true;
    try {
      state.value = await dramaOverviewAPI.overview(value);
    } catch (error) {
      if (!state.value) {
        showError(error);
      }
    } finally {
      state2.value = false;
    }
  }
}
onMounted(fn4);
onActivated(() => {
  if (state.value) {
    fn4();
  }
});
watch(computedValue, () => {
  state.value = null;
  fn4();
});
</script>

<template>
  <div class="stage-wrap">
    <div v-if="state2 &amp;&amp; !state" class="ct-grid" aria-hidden="true">
      <div class="sec ct-card"><div class="sk sk-line" style="width:40%;"></div><div class="sk" style="height:64px;margin-top:16px;"></div></div><div class="sec ct-card"><div class="sk sk-line" style="width:30%;"></div><div class="sk" style="height:64px;margin-top:16px;"></div></div>
    </div>
    <div v-else-if="!computedValue2.length" class="stage-empty">
      <div class="stage-empty-icon">
        <PenLineIcon :size="22" />
      </div>
      <p class="stage-empty-title">{{ t('continueStage.emptyTitle') }}</p>
      <p class="stage-empty-desc">{{ t('continueStage.emptyDesc') }}</p>
      <button type="button" class="btn btn-primary btn-sm" @click="emit('continue-story')">{{ t('continueStage.toPlan') }}</button>
    </div>
    <template v-else>
      <div class="ct-grid">
        <section class="sec ct-card">
          <span class="ct-label">{{ t('continueStage.progress') }}</span>
          <div class="ct-big">
            <span class="ct-num">{{ done }}</span>
            <span class="ct-of">/ {{ computedValue2.length }}</span>
            <span class="ct-unit">{{ t('continueStage.completedEps') }}</span>
          </div>
          <div
            class="ct-segbar"
            role="img"
            :aria-label="t('continueStage.progressAria', { done: done, total: computedValue2.length })"
          >
            <Tip
              v-for="item in computedValue2"
              :key="item.id"
              class="ct-seg-wrap"
              :text="`${fn(item.number)} \xB7 ${item.title || ''} \xB7 ${t(`productionStage.status.${item.status}`)}`"
            >
              <span class="ct-seg" :class="`s-${item.status}`" />
            </Tip>
          </div>
        </section>
        <section class="sec ct-card ct-next">
          <span class="ct-label">{{ computedValue4 ? t('continueStage.next') : t('continueStage.allDone') }}</span>
          <template v-if="computedValue4">
            <div class="ct-next-main">
              <span class="mono ct-next-num">{{ fn(computedValue4.number) }}</span>
              <h3 class="ct-next-title truncate">{{ computedValue4.title || fn(computedValue4.number) }}</h3>
              <span class="chip" :class="computedValue4.status === 'in_progress' ? 'outline' : ''">{{ t(`productionStage.status.${computedValue4.status}`) }}</span>
            </div>
            <p v-if="computedValue4.summary" class="ct-next-summary">{{ computedValue4.summary }}</p>
          </template>
          <p v-else class="ct-next-summary">{{ t('continueStage.allDoneDesc') }}</p>
          <div class="ct-actions">
            <Tip :text="t('continueStage.storyTip')">
              <button
                type="button"
                class="btn"
                :class="{ 'btn-primary': !computedValue4 }"
                @click="emit('continue-story')"
              ><PenLineIcon :size="14" />{{ t('continueStage.story') }}</button>
            </Tip>
            <button v-if="computedValue4" type="button" class="btn btn-primary" @click="handleClick">{{ t('continueStage.nextEpisode') }}<ArrowRightIcon :size="14" /></button>
          </div>
        </section>
      </div>
      <section class="sec">
        <div class="sec-head">
          <span class="sec-title">{{ t('continueStage.locked') }}</span>
          <span class="sec-sub">{{ computedValue3.length }}</span>
          <Tip :text="t('continueStage.lockedTip')">
            <span class="ct-help">
              <InfoIcon :size="13" />
            </span>
          </Tip>
        </div>
        <div class="sec-body">
          <p v-if="!computedValue3.length" class="ct-none">{{ t('continueStage.noneLocked') }}</p>
          <TransitionGroup v-else tag="ul" name="ct-list" class="ct-locked">
            <li v-for="item in computedValue3" :key="item.id">
              <button type="button" class="ct-locked-item" @click="fn3(item)">
                <span class="ct-locked-check">
                  <CheckIcon :size="11" :stroke-width="3" />
                </span>
                <span class="mono ct-locked-num">{{ fn(item.number) }}</span>
                <span class="ct-locked-title truncate">{{ item.title }}</span>
                <span class="ct-locked-date mono">{{ fn2(item.completed_at) }}</span>
              </button>
            </li>
          </TransitionGroup>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.ct-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(0,1fr) minmax(0,1.25fr);
}

.ct-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 20px;
}

.ct-label {
  color: var(--text-3);
  font-size: 12px;
  font-weight: 500;
}

.ct-big {
  align-items: baseline;
  display: flex;
  gap: 6px;
}

.ct-num {
  color: var(--text-0);
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 0;
  line-height: 1.1;
}

.ct-num,
.ct-of {
  font-family: var(--font-body);
}

.ct-of {
  color: var(--text-3);
  font-size: 16px;
}

.ct-unit {
  color: var(--text-2);
  font-size: 12.5px;
  margin-left: 4px;
}

.ct-segbar {
  display: flex;
  gap: 3px;
  height: 8px;
}

.ct-seg-wrap {
  display: flex;
  flex: 1 1 0;
  min-width: 3px;
}

.ct-seg {
  background: var(--overlay-track);
  border-radius: 2px;
  display: block;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.ct-seg.s-in_progress {
  background: var(--brand);
  opacity: .45;
}

.ct-seg.s-completed {
  background: var(--state-done);
}

.ct-next-main {
  align-items: center;
  display: flex;
  gap: 10px;
  min-width: 0;
}

.ct-next-num {
  color: var(--text-3);
  font-size: 12px;
  font-weight: 600;
}

.ct-next-title {
  color: var(--text-0);
  font-size: 16px;
  font-weight: 600;
  min-width: 0;
}

.ct-next-summary {
  color: var(--text-2);
  display: -webkit-box;
  font-size: 13px;
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.ct-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: auto;
  padding-top: 4px;
}

.ct-actions .btn :deep(svg) {
  flex-shrink: 0;
}

.ct-help {
  cursor: help;
  display: inline-flex;
}

.ct-help,
.ct-none {
  color: var(--text-3);
}

.ct-none {
  font-size: 12.5px;
}

.ct-locked {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill,minmax(240px,1fr));
  list-style: none;
}

.ct-locked-item {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  box-shadow: none;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: 13px;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.ct-locked-item:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.ct-locked-item:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.ct-locked-check {
  align-items: center;
  color: var(--state-done);
  display: inline-flex;
  flex-shrink: 0;
  height: 16px;
  justify-content: center;
  width: 16px;
}

.ct-locked-num {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 500;
}

.ct-locked-title {
  color: var(--text-0);
  flex: 1;
  font-weight: 500;
  min-width: 0;
}

.ct-locked-date {
  color: var(--text-3);
  font-size: 11.5px;
}

.ct-list-enter-active,
.ct-list-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease);
}

.ct-list-enter-from,
.ct-list-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion:reduce) {
  .ct-list-enter-active,
  .ct-list-leave-active,
  .ct-locked-item {
    transition: none;
  }
}

@media (max-width:980px) {
  .ct-grid {
    grid-template-columns: 1fr;
  }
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
  font-size: 15px;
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
  font-size: 14px;
  font-weight: 600;
}

.sec-sub {
  color: var(--text-3);
  font-size: 12px;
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
  font-size: 12px;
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
  font-size: 11.5px;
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
  font-size: 14px;
  font-weight: 400;
  margin: 0;
}

.stage-empty-desc {
  color: var(--text-3);
  font-size: 12.5px;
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
