<script setup>
import { ChevronDownIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import { useCopilotBridge } from "@/copilot/lib/copilotBridge.js";
import CopilotEditableField from "@/copilot/CopilotEditableField.vue";

defineProps({
  shots: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: Number,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
});
defineEmits(['select', 'applied']);
const {
  t
} = useI18n();
const copilotBridge = useCopilotBridge();
const list = [{
  key: 'description',
  label: 'copilot.target.shotDescription'
}, {
  key: 'atmosphere',
  label: 'copilot.target.shotAtmosphere'
}, {
  key: 'video_prompt',
  label: 'copilot.target.videoPrompt'
}];
function fn(arg) {
  return copilotBridge.state.proposals.filter(proposal => proposal.status === 'pending' && proposal.target?.type === 'storyboard_field' && proposal.target.id === arg).length;
}
</script>

<template>
  <section class="plan-card" data-testid="sb-shot-list">
    <header class="plan-head">
      <span class="plan-title">{{ t('storyboardStage.shots.title') }}</span>
      <span v-if="shots.length" class="shot-count mono">{{ shots.length }}</span>
    </header>
    <div v-if="loading &amp;&amp; !shots.length" class="plan-body">
      <div class="sk sk-line" style="width:60%" />
      <div class="sk sk-line" style="width:80%;margin-top:10px" />
    </div>
    <div v-else-if="!shots.length" class="plan-body plan-none">{{ t('storyboardStage.shots.empty') }}</div>
    <ul v-else class="shot-list">
      <li
        v-for="shot in shots"
        :key="shot.id"
        class="shot-item"
        :class="{ 'is-selected': shot.id === selectedId }"
        :data-shot-id="shot.id"
      >
        <button
          type="button"
          class="shot-row"
          :aria-expanded="shot.id === selectedId"
          data-testid="sb-shot-row"
          @click="$emit('select', shot.id === selectedId ? null : shot.id)"
        >
          <span class="shot-num mono">{{ String(shot.storyboard_number).padStart(2, '0') }}</span>
          <span class="shot-text">
            <span v-if="shot.title" class="shot-title">{{ shot.title }}</span>
            <span v-if="shot.id !== selectedId" class="shot-desc">{{ shot.description || t('storyboardStage.shots.noDescription') }}</span>
          </span>
          <span v-if="fn(shot.id)" class="shot-pending" :title="t('copilot.review.pending', { n: fn(shot.id) })">{{ fn(shot.id) }}</span>
          <span v-if="shot.duration" class="shot-dur mono">{{ shot.duration }}s</span>
          <ChevronDownIcon :size="14" :stroke-width="1.75" class="shot-caret" />
        </button>
        <div v-if="shot.id === selectedId" class="shot-detail">
          <div v-for="item in list" :key="item.key" class="shot-field">
            <span class="shot-field-label">{{ t(item.label) }}</span>
            <CopilotEditableField
              :target="{ type: 'storyboard_field', id: shot.id, field: item.key }"
              :text="shot[item.key] || ''"
              :label="t(item.label)"
              @applied="$emit('applied', { id: shot.id, field: item.key, text: $event })"
            >
              <p class="shot-field-text" :class="{ 'is-empty': !shot[item.key] }">{{ shot[item.key] || t('storyboardStage.shots.fieldEmpty') }}</p>
            </CopilotEditableField>
          </div>
        </div>
      </li>
    </ul>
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
  font-size: 14px;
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
  font-size: 12.5px;
  justify-content: center;
  min-height: 64px;
}

.plan-hint {
  color: var(--text-3);
  font-size: 12px;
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
  font-size: 11.5px;
  font-weight: 500;
}

.plan-stat-value {
  color: var(--text-2);
  font-size: 12.5px;
}

.plan-stat-value b {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 0;
  line-height: 1.15;
  margin-right: 4px;
}

.plan-stat-sub {
  color: var(--text-2);
  font-size: 12px;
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

.shot-count {
  color: var(--text-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.shot-list {
  display: grid;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 4px 8px 8px;
}

.shot-item {
  border-radius: var(--sh-radius-sm);
  min-width: 0;
}

.shot-item.is-selected {
  background: var(--accent-bg);
}

.shot-row {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 12px;
  min-height: var(--sh-row-h,32px);
  padding: 6px 8px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.shot-item:not(.is-selected) .shot-row:hover {
  background: var(--bg-hover);
}

.shot-row:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.shot-num {
  color: var(--text-3);
  flex: none;
  font-size: 12px;
  font-weight: 600;
  width: 20px;
}

.shot-text {
  align-items: baseline;
  display: flex;
  flex: 1;
  gap: 10px;
  min-width: 0;
}

.shot-title {
  color: var(--text-0);
  flex: none;
  font-size: 13px;
  font-weight: 600;
  max-width: 40%;
}

.shot-desc,
.shot-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shot-desc {
  color: var(--text-2);
  flex: 1;
  font-size: 12.5px;
  min-width: 0;
}

.shot-dur {
  color: var(--text-3);
  flex: none;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.shot-pending {
  background: var(--text-1);
  border-radius: var(--sh-radius-pill);
  color: var(--sh-bg-page);
  flex: none;
  font: 600 10px/16px var(--font-body);
  font-variant-numeric: tabular-nums;
  height: 16px;
  min-width: 16px;
  padding: 0 4px;
  text-align: center;
}

.shot-caret {
  color: var(--text-3);
  flex: none;
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.shot-item.is-selected .shot-caret {
  transform: rotate(180deg);
}

.shot-detail {
  animation: shot-detail-in var(--sh-dur-panel) var(--sh-ease);
  display: grid;
  gap: 12px;
  padding: 4px 12px 14px 40px;
}

@keyframes shot-detail-in {
  0% {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.shot-field {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.shot-field-label {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 500;
}

.shot-field-text {
  color: var(--text-1);
  font-family: var(--font-content);
  font-size: 13px;
  line-height: 1.7;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.shot-field-text.is-empty {
  color: var(--text-3);
}

:global(html.lite) {
  transition: none;
}

:global(html.lite) {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .shot-detail {
    animation: none;
  }
  .shot-caret {
    transition: none;
  }
}
</style>
