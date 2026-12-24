<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { fn_computerUseIndicatorViewing } from "@/shared/lib/computerUseApi.js";
import { fn_zd } from "@/workbench/lib/computerUsePrompt.js";

const props = defineProps({
  sessionId: {}
});
const {
  t
} = useI18n();
const {
  snapshot,
  stop
} = fn_zd({
  ackWhenVisible: true
});
const computedValue = computed(() => {
  const value = snapshot.value;
  return !value?.active || props.sessionId && value.active.sessionId !== props.sessionId ? null : fn_computerUseIndicatorViewing(value);
});
function handleClick() {
  stop(snapshot.value?.active?.sessionId);
}
</script>

<template>
  <div
    v-if="computedValue"
    class="cu-indicator"
    role="status"
    aria-live="polite"
    data-testid="workbench-cu-indicator"
  >
    <span class="cu-dot" aria-hidden="true" />
    <span class="cu-text">
      <span class="cu-main">{{ t(computedValue.key, computedValue.params) }}</span>
      <span v-if="snapshot?.active?.windowTitle" class="cu-sub">{{ snapshot.active.windowTitle }}</span>
      <span v-if="snapshot?.active?.exePath" class="cu-sub cu-path" :title="snapshot.active.exePath">{{ snapshot.active.exePath }}</span>
    </span>
    <span class="cu-hint">{{ t('workbench.computerUse.indicator.esc') }}</span>
    <WbButton variant="destructive-outline" size="xs" data-testid="workbench-cu-stop" @click="handleClick">{{ t('workbench.computerUse.indicator.stop') }}</WbButton>
  </div>
</template>

<style scoped>
.cu-indicator {
  align-items: center;
  animation: cu-in var(--wb-dur-normal) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 12px;
  padding: 6px 10px 6px 14px;
}

.cu-dot,
.cu-indicator {
  border-radius: var(--wb-radius-pill);
}

.cu-dot {
  background: var(--wb-warning);
  flex: none;
  height: 8px;
  width: 8px;
}

.cu-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.cu-main {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.cu-main,
.cu-sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cu-sub {
  color: var(--wb-fg-3);
}

.cu-path {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.cu-hint {
  color: var(--wb-fg-3);
  white-space: nowrap;
}

@keyframes cu-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

:global(html.lite) {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .cu-indicator {
    animation: none;
  }
}

@media (max-width:640px) {
  .cu-hint,
  .cu-sub {
    display: none;
  }
}
</style>
