<script setup lang="ts">
import { computed, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { toast2 } from "@/vendor/reka-ui.js";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";
import { const_dramas6 } from "@/pages/drama-detail/lib/dramaMeta.js";

const props = defineProps({
  dramaId: {},
  phases: {},
  totalEpisodes: {},
  dramaTitle: {},
  replanDisabled: {
    type: Boolean
  }
});
const emit = defineEmits(['replan', 'targetsUpdated']);
const {
  t
} = useI18n();
const treeEl = ref(null);
const state = ref(null);
const state2 = ref(false);
const state3 = reactive({});
const list = ['setup', 'rising', 'turn', 'climax', 'resolution'];
const computedValue = computed(() => [...props.phases].sort((value, value2) => list.indexOf(value.phase_key) - list.indexOf(value2.phase_key)));
function fn() {
  props.phases.forEach(phas => {
    state3[phas.phase_key] = phas.target_share_pct ?? Math.round(phas.share_pct ?? 0);
  });
}
function fn2(arg) {
  return arg ? Math.round(arg.share_pct ?? 0) : 0;
}
const computedValue2 = computed(() => state.value ? props.phases.find(phas => phas.phase_key === state.value) ?? null : null);
const computedValue3 = computed({
  get: () => state.value ? state3[state.value] ?? 0 : 0,
  set: arg => {
    if (state.value) {
      state3[state.value] = arg;
    }
  }
});
const computedValue4 = computed(() => props.phases.reduce((total, item) => total + (state3[item.phase_key] ?? 0), 0));
function fn3(arg) {
  if (!state.value) return;
  const value = Math.max(0, Math.min(100, (state3[state.value] ?? 0) + arg));
  state3[state.value] = value;
  const value2 = 100 - value,
    value3 = props.phases.filter(phas => phas.phase_key !== state.value),
    value4 = value3.reduce((total, item) => total + (state3[item.phase_key] ?? 0), 0);
  if (value4 > 0 && value3.length > 0) {
    let count = 0;
    value3.forEach((item, index) => {
      if (index === value3.length - 1) {
        state3[item.phase_key] = value2 - count;
      } else {
        const value5 = Math.round((state3[item.phase_key] ?? 0) / value4 * value2);
        state3[item.phase_key] = value5;
        count += value5;
      }
    });
  } else if (value3.length > 0) {
    const value5 = Math.floor(value2 / value3.length);
    let value6 = value2 - value5 * value3.length;
    value3.forEach(item => {
      state3[item.phase_key] = value5 + (value6-- > 0 ? 1 : 0);
    });
  }
}
function handleClick() {
  state.value = null;
  fn();
}
async function handleClick2() {
  if (!(computedValue4.value !== 100 || state2.value)) {
    state2.value = true;
    try {
      await const_dramas6.saveTargets(props.dramaId, {
        ...state3
      });
      emit('targetsUpdated');
      toast2.success(t('common.saved'));
    } catch (error) {
      toast2.error(error?.message || String(error));
    } finally {
      state2.value = false;
    }
  }
}
function handleClick3() {
  emit('replan');
  state.value = null;
}
function fn4(value) {
  if (state.value === value) {
    state.value = null;
  } else {
    state.value = value;
    fn();
  }
}
function fn5(arg) {
  return t(`plan.tree.phaseKey.${arg}`);
}
const links = computed(() => {
  const list2 = [];
  for (const item of computedValue.value) {
    const tone = item.phase_key,
      faint = !item.episode_count;
    list2.push({
      from: 'root',
      to: `phase-${item.phase_key}`,
      tone,
      faint,
      active: state.value === item.phase_key
    });
    list2.push({
      from: `phase-${item.phase_key}`,
      to: `eps-${item.phase_key}`,
      tone,
      faint,
      active: state.value === item.phase_key
    });
  }
  return list2;
});
fn();
</script>

<template>
  <div class="plan-tree-wrap">
    <div class="plan-tree-head">
      <span class="plan-tree-title">{{ t('plan.tree.title') }}</span>
    </div>
    <div v-if="!phases || phases.length === 0 || totalEpisodes === 0" class="plan-tree-empty">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
      <p>{{ t('plan.tree.emptyHint') }}</p>
    </div>
    <template v-else>
      <div ref_key="treeEl" ref="treeEl" class="plan-tree-diagram">
        <FlowLinks :links="links" direction="vertical" :animate="true" :arrow="true" :curvature="0.4" :gap="4" />
        <div class="pt-root-row">
          <div class="pt-root" data-flow-id="root">
            <span class="pt-root-label">{{ dramaTitle }}</span>
            <span class="pt-root-count">{{ totalEpisodes }} {{ t('plan.tree.episodes') }}</span>
          </div>
        </div>
        <div class="pt-phase-row">
          <div v-for="item in computedValue" :key="item.phase_key" class="pt-phase-col">
            <button
              type="button"
              class="pt-phase-node"
              :class="[`pt-phase--${item.phase_key}`, { 'pt-phase--selected': state === item.phase_key }, { 'pt-phase--empty': !item.episode_count }]"
              :data-flow-id="`phase-${item.phase_key}`"
              :aria-pressed="state === item.phase_key"
              @click="fn4(item.phase_key)"
            >
              <span class="pt-phase-band" :class="`band--${item.phase_key}`" aria-hidden="true" />
              <span class="pt-phase-name">{{ item.title || fn5(item.phase_key) }}</span>
              <span class="pt-phase-share">{{ fn2(item) }}%</span>
              <div class="pt-phase-bar">
                <div
                  class="pt-phase-bar-fill"
                  :class="`bar-fill--${item.phase_key}`"
                  :style="{ width: fn2(item) + '%' }"
                />
              </div>
            </button>
            <div
              v-if="item.episodes &amp;&amp; item.episodes.length"
              class="pt-eps-container"
              :class="`pt-eps--${item.phase_key}`"
              :data-flow-id="`eps-${item.phase_key}`"
            >
              <div
                v-for="episode in item.episodes"
                :key="episode.id"
                class="pt-ep-chip"
                :class="{ 'pt-ep-chip--locked': episode.locked }"
                :title="`\u7B2C ${episode.episode_number} \u96C6\uFF1A${episode.title}`"
              >
                <svg
                  v-if="episode.locked"
                  class="pt-ep-lock"
                  width="8"
                  height="8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span class="pt-ep-num">{{ String(episode.episode_number).padStart(2, '0') }}</span>
              </div>
            </div>
            <div v-else class="pt-eps-container pt-eps-empty" :data-flow-id="`eps-${item.phase_key}`">
              <span class="pt-eps-empty-hint">{{ t('plan.tree.noEps') }}</span>
            </div>
          </div>
        </div>
      </div>
      <Transition name="phase-adj">
        <div v-if="computedValue2" class="phase-adj-panel card">
          <div class="phase-adj-head">
            <span class="phase-adj-title">{{ computedValue2.title || fn5(computedValue2.phase_key) }}</span>
            <span class="phase-adj-share">{{ t('plan.tree.phaseShare') }} {{ fn2(computedValue2) }}% <template v-if="state3[computedValue2.phase_key] !== undefined"> → {{ t('plan.tree.targetShare') }} {{ state3[computedValue2.phase_key] }}% </template></span>
          </div>
          <div class="phase-adj-controls">
            <span class="phase-adj-label">{{ t('plan.tree.targetShare') }}</span>
            <div class="phase-adj-stepper">
              <button type="button" class="adj-step-btn" :disabled="computedValue3 <= 0" @click="fn3(-5)">－</button>
              <span class="adj-value">{{ computedValue3 }}%</span>
              <button type="button" class="adj-step-btn" :disabled="computedValue3 >= 100" @click="fn3(5)">＋</button>
            </div>
            <span class="phase-adj-sum" :class="{ error: computedValue4 !== 100 }">{{ t('plan.tree.shareSum', { n: computedValue4 }) }}</span>
          </div>
          <div class="phase-adj-foot">
            <button type="button" class="btn btn-sm" @click="handleClick">{{ t('common.cancel') }}</button>
            <button
              type="button"
              class="btn btn-sm"
              :disabled="computedValue4 !== 100 || state2"
              @click="handleClick2"
            ><span v-if="state2" class="ring-spinner sm" /> {{ t('plan.tree.adjustShare') }}</button>
            <button
              type="button"
              class="btn btn-sm btn-primary"
              :disabled="computedValue4 !== 100 || replanDisabled"
              @click="handleClick3"
            >{{ t('plan.replan') }}</button>
          </div>
        </div>
      </Transition>
    </template>
  </div>
</template>

<style scoped>
.plan-tree-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.plan-tree-head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.plan-tree-title {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}

.plan-tree-empty {
  align-items: center;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-3);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 28px 20px;
  text-align: center;
}

.plan-tree-empty svg {
  display: none;
}

.plan-tree-empty p {
  font-size: 13px;
  margin: 0;
}

.plan-tree-diagram {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow: visible;
  padding: 24px 12px 28px;
  position: relative;
}

.pt-root-row {
  display: flex;
  justify-content: center;
  margin-bottom: 44px;
  width: 100%;
}

.pt-root {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  cursor: default;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 24px;
  position: relative;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: 1;
}

.pt-root-label {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
}

.pt-root-count {
  color: var(--text-3);
  font-size: 11px;
}

.pt-phase-row {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: center;
  width: 100%;
}

.pt-phase-col {
  align-items: stretch;
  flex: 1 1 0;
  gap: 8px;
  max-width: 220px;
  min-width: 100px;
}

.pt-phase-col,
.pt-phase-node {
  display: flex;
  flex-direction: column;
}

.pt-phase-node {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  cursor: pointer;
  gap: 4px;
  overflow: hidden;
  padding: 10px 12px 8px;
  position: relative;
  text-align: center;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: 1;
}

.pt-phase-node:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.pt-phase-node:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.pt-phase--selected {
  background: var(--bg-active);
  border-color: var(--text-0) !important;
}

.pt-phase--empty {
  opacity: .55;
}

.pt-phase-band {
  border-radius: 0;
  height: 3px;
  left: 0;
  position: absolute;
  right: 0;
  top: 0;
}

.band--setup {
  background: var(--phase-setup);
}

.band--rising {
  background: var(--phase-rising);
}

.band--turn {
  background: var(--phase-turn);
}

.band--climax {
  background: var(--phase-climax);
}

.band--resolution {
  background: var(--phase-resolution);
}

.pt-phase-name {
  color: var(--text-0);
  font-size: 12px;
  font-weight: 600;
  margin-top: 2px;
}

.pt-phase-share {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 10.5px;
}

.pt-phase-bar {
  background: var(--bg-3);
  border-radius: 2px;
  height: 3px;
  margin-top: 2px;
  overflow: hidden;
  width: 80%;
}

.pt-phase-bar-fill {
  border-radius: 2px;
  height: 100%;
  transition: width .3s var(--ease-out);
}

.bar-fill--setup {
  background: var(--phase-setup);
}

.bar-fill--rising {
  background: var(--phase-rising);
}

.bar-fill--turn {
  background: var(--phase-turn);
}

.bar-fill--climax {
  background: var(--phase-climax);
}

.bar-fill--resolution {
  background: var(--phase-resolution);
}

.pt-eps-container {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 36px;
  padding: 8px;
  position: relative;
  transition: border-color .2s var(--ease-out);
  z-index: 1;
}

.pt-eps--setup {
  background: #3b7ff008;
  border-color: #3b7ff033;
}

.pt-eps--rising {
  background: #0d9f9a08;
  border-color: #0d9f9a33;
}

.pt-eps--turn {
  background: #8457e808;
  border-color: #8457e833;
}

.pt-eps--climax {
  background: #e8552f08;
  border-color: #e8552f33;
}

.pt-eps--resolution {
  background: #1f9d5708;
  border-color: #1f9d5733;
}

.pt-eps-empty {
  align-items: center;
  justify-content: center;
  opacity: .5;
}

.pt-eps-empty-hint {
  color: var(--text-3);
  font-size: 11px;
}

.pt-ep-chip {
  align-items: center;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-2);
  cursor: default;
  display: inline-flex;
  font-family: var(--font-mono);
  font-size: 10px;
  gap: 2px;
  padding: 2px 5px;
  transition: border-color .15s var(--ease-out),background .15s var(--ease-out),transform .12s var(--ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
}

.pt-ep-chip:hover {
  background: var(--bg-2);
  border-color: var(--border-hover);
  transform: translateY(-1px);
}

.pt-ep-chip--locked {
  cursor: not-allowed;
  opacity: .6;
}

.pt-ep-lock {
  color: var(--text-3);
  flex-shrink: 0;
}

.pt-ep-num {
  line-height: 1;
}

.phase-adj-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;
  padding: 14px 16px;
}

.phase-adj-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.phase-adj-title {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 600;
}

.phase-adj-share {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 12px;
}

.phase-adj-controls {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.phase-adj-label {
  color: var(--text-2);
  font-size: 12.5px;
}

.phase-adj-stepper {
  align-items: center;
  display: flex;
  gap: 8px;
}

.adj-step-btn {
  align-items: center;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font-size: 16px;
  height: 28px;
  justify-content: center;
  line-height: 1;
  transition: background .15s,border-color .15s;
  width: 28px;
}

.adj-step-btn:hover:not(:disabled) {
  background: var(--bg-hover);
  border-color: var(--border-strong);
}

.adj-step-btn:disabled {
  cursor: not-allowed;
  opacity: .35;
}

.adj-value {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 600;
  min-width: 40px;
  text-align: center;
}

.adj-value,
.phase-adj-sum {
  font-family: var(--font-mono);
}

.phase-adj-sum {
  color: var(--text-3);
  font-size: 11.5px;
}

.phase-adj-sum.error {
  color: var(--error);
  font-weight: 600;
}

.phase-adj-foot {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.phase-adj-enter-active {
  transition: opacity .2s var(--ease-out),transform .2s var(--ease-out);
}

.phase-adj-leave-active {
  transition: opacity .15s var(--ease-out),transform .15s var(--ease-out);
}

.phase-adj-enter-from,
.phase-adj-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion:reduce) {
  .phase-adj-enter-active,
  .phase-adj-leave-active,
  .pt-ep-chip,
  .pt-phase-bar-fill,
  .pt-phase-node {
    transition: none;
  }
  .pt-ep-chip:hover,
  .pt-phase-node:hover {
    transform: none;
  }
}
</style>
