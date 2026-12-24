<script setup lang="ts">
// The /goal the engine works towards: it checks it after every turn and goes on until it is met.
import { TargetIcon, XIcon } from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";

defineProps({
  goal: {},
  running: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['clear']);
const {
  t
} = useI18n();
</script>

<template>
  <div class="wb-goal" role="status" data-testid="workbench-goal">
    <TargetIcon class="wb-goal__icon" :size="14" :stroke-width="1.75" aria-hidden="true" />
    <span class="wb-goal__label">{{ t('workbenchMsg.goal.label') }}</span>
    <WbTooltip :text="goal.lastReason || goal.condition">
      <span class="wb-goal__text" tabindex="0">{{ goal.condition }}</span>
    </WbTooltip>
    <span v-if="goal.iterations > 0" class="wb-goal__count">{{ t('workbenchMsg.goal.checked', { n: goal.iterations }, goal.iterations) }}</span>
    <WbTooltip v-if="!readonly" :text="t(running ? 'workbenchMsg.goal.clearBusy' : 'workbenchMsg.goal.clear')">
      <button
        type="button"
        class="wb-goal__clear"
        :aria-label="t('workbenchMsg.goal.clear')"
        :aria-disabled="running"
        data-testid="workbench-goal-clear"
        @click="running || emit('clear')"
      >
        <XIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </WbTooltip>
  </div>
</template>

<style scoped>
.wb-goal {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  margin-bottom: 6px;
  min-height: 32px;
  min-width: 0;
  padding: 0 6px 0 10px;
}

.wb-goal__icon,
.wb-goal__label,
.wb-goal__count,
.wb-goal__clear {
  flex: none;
}

.wb-goal__label,
.wb-goal__count {
  color: var(--wb-fg-3);
}

.wb-goal__text {
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  flex: 1;
  min-width: 0;
  outline: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-goal__clear {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  width: 24px;
}

.wb-goal__clear:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wb-goal__clear[aria-disabled=true] {
  cursor: default;
  opacity: .5;
}

.wb-goal__clear:focus-visible,
.wb-goal__text:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}
</style>
