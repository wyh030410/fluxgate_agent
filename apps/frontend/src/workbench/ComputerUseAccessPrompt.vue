<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import PermissionMark from "@/shared/PermissionMark.vue";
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
// The question runs out by itself, so its buttons have to be in view when it comes.
const promptEls = ref([]);
watch(() => computedValue.value.map(item => item.requestId).join('|'), ids => {
  if (ids) nextTick(() => promptEls.value.at(-1)?.scrollIntoView({
    block: 'nearest'
  }));
}, {
  immediate: true
});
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
    ref="promptEls"
    class="cu-prompt"
    role="alertdialog"
    :aria-label="t('workbench.computerUse.prompt.title', { app: item.appName })"
    data-testid="workbench-cu-access"
  >
    <div class="cu-prompt-head px-night is-warning">
      <PermissionMark name="computer" />
      <span class="cu-title">{{ t('workbench.computerUse.prompt.title', { app: item.appName }) }}</span>
    </div>
    <div v-if="item.exePath" class="cu-path px-subject" data-testid="workbench-cu-access-path"><code>{{ item.exePath }}</code><span v-if="item.signer" class="cu-signer">{{ t('workbench.computerUse.prompt.signer', { signer: item.signer }) }}</span></div>
    <div class="cu-meta">
      <span>{{ t('workbench.computerUse.prompt.level', { level: t(`workbench.computerUse.level.${item.level}`) }) }}</span>
      <span v-if="fn_appsWarnBrowser(item, item.level)" class="cu-warn">{{ t(fn_appsWarnBrowser(item, item.level)) }}</span>
      <span class="cu-time">{{ t('workbench.computerUse.prompt.expires', { s: fn_qxe(item, state3) }) }}</span>
    </div>
    <div class="cu-actions">
      <WbButton
        variant="secondary"
        size="md"
        :disabled="state2.has(item.requestId)"
        data-testid="workbench-cu-deny"
        @click="fn(item.requestId, 'deny')"
      >{{ t('workbench.computerUse.prompt.deny') }}</WbButton>
      <WbButton
        variant="default"
        size="md"
        :disabled="state2.has(item.requestId)"
        data-testid="workbench-cu-allow"
        @click="fn(item.requestId, 'allow_session')"
      >{{ t('workbench.computerUse.prompt.allow') }}</WbButton>
    </div>
  </div>
</template>

<style scoped>
.cu-prompt {
  animation: cu-in var(--wb-dur-normal) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 16px 14px;
  scroll-margin-block: 28px;
}

.cu-prompt-head {
  align-items: center;
  border-radius: calc(var(--wb-radius-lg) - 1px) calc(var(--wb-radius-lg) - 1px) 0 0;
  display: flex;
  gap: 12px;
  margin: 0 -16px 4px;
  padding: 11px 16px 15px;
}

.cu-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  min-width: 0;
  overflow-wrap: anywhere;
}

.cu-path {
  font-size: var(--wb-text-xs);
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
  justify-content: flex-end;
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
