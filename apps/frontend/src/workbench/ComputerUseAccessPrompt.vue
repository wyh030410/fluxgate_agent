<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_appsWarnBrowser, fn_qxe } from "@/shared/lib/computerUseApi.js";
import { fn_zd } from "@/workbench/lib/computerUsePrompt.js";

const props = defineProps({
  sessionId: {}
});
const {
  t
} = useI18n();
const value = fn_zd();
const state2 = reactive(new Set());
const state3 = ref(Date.now());
let value2 = null;
const computedValue = computed(() => (value.snapshot.value?.pendingAccess ?? []).filter(item => !props.sessionId || item.sessionId === props.sessionId));
async function fn(arg, arg2) {
  if (!state2.has(arg)) {
    state2.add(arg);
    try {
      await value.answer(arg, arg2);
    } catch {} finally {
      state2.delete(arg);
    }
  }
}
onMounted(() => {
  value2 = setInterval2(() => {
    state3.value = Date.now();
  }, 1000);
});
onBeforeUnmount(() => {
  if (value2) {
    clearInterval(value2);
  }
});
</script>

<template>
  <div
    v-for="item in computedValue"
    :key="item.requestId"
    class="cu-prompt"
    role="alertdialog"
    :aria-label="t('workbench.computerUse.prompt.title', { app: item.appName })"
    data-testid="workbench-cu-access"
  >
    <div class="cu-prompt-head">
      <span class="cu-dot" aria-hidden="true" />
      <span class="cu-title">{{ t('workbench.computerUse.prompt.title', { app: item.appName }) }}</span>
    </div>
    <div v-if="item.exePath" class="cu-path" :title="item.exePath" data-testid="workbench-cu-access-path">{{ item.exePath }}<span v-if="item.signer" class="cu-signer"> · {{ t('workbench.computerUse.prompt.signer', { signer: item.signer }) }}</span></div>
    <div class="cu-meta">
      <span>{{ t('workbench.computerUse.prompt.level', { level: t(`workbench.computerUse.level.${item.level}`) }) }}</span>
      <span v-if="fn_appsWarnBrowser(item, item.level)" class="cu-warn">{{ t(fn_appsWarnBrowser(item, item.level)) }}</span>
      <span class="cu-time">{{ t('workbench.computerUse.prompt.expires', { s: fn_qxe(item, state3) }) }}</span>
    </div>
    <div class="cu-actions">
      <WbButton
        variant="default"
        size="sm"
        :disabled="state2.has(item.requestId)"
        data-testid="workbench-cu-allow"
        @click="fn(item.requestId, 'allow_session')"
      >{{ t('workbench.computerUse.prompt.allow') }}</WbButton>
      <WbButton
        variant="outline"
        size="sm"
        :disabled="state2.has(item.requestId)"
        data-testid="workbench-cu-deny"
        @click="fn(item.requestId, 'deny')"
      >{{ t('workbench.computerUse.prompt.deny') }}</WbButton>
    </div>
  </div>
</template>

<style scoped>
.cu-prompt {
  animation: cu-in var(--wb-dur-normal) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-warning);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
}

.cu-prompt-head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.cu-dot {
  background: var(--wb-warning);
  border-radius: var(--wb-radius-pill);
  flex: none;
  height: 8px;
  width: 8px;
}

.cu-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
}

.cu-path {
  color: var(--wb-fg-2);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cu-signer {
  color: var(--wb-fg-3);
  font-family: var(--font-body,inherit);
}

.cu-meta {
  color: var(--wb-fg-2);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 12px;
}

.cu-warn {
  color: var(--wb-warning-fg);
}

.cu-time {
  color: var(--wb-fg-3);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.cu-actions {
  display: flex;
  gap: 8px;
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

@media (prefers-reduced-motion:reduce) {
  .cu-prompt {
    animation: none;
  }
}
</style>
