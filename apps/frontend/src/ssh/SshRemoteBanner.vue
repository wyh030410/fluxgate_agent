<script setup>
import { computed, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_H2e, fn_q2e } from "@/shared/lib/toolSummaries.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";

const {
  t
} = useI18n();
const props = defineProps({
  status: {
    type: Object,
    required: true
  },
  now: {
    type: Number,
    default: () => Date.now()
  }
});
const emit = defineEmits(['retry', 'stop-auto', 'resume-auto', 'answer', 'cancel']);
const computedValue = computed(() => fn_H2e(props.status, props.now));
const variant = computed(() => computedValue.value.tone === 'error' ? 'danger' : computedValue.value.tone === 'warning' ? 'warning' : 'info');
const computedValue2 = computed(() => props.status.pendingPrompt ? fn_q2e(props.status.pendingPrompt) : null);
const open = ref(false);
const modelValue = ref('');
const id = `ssh-rb-${useId()}`;
watch(() => props.status.pendingPrompt?.id, () => {
  modelValue.value = '';
  open.value = false;
});
function fn(arg) {
  if (arg === 'answer_prompt') {
    open.value = true;
  } else {
    if (arg === 'retry') {
      emit('retry');
    } else {
      if (arg === 'stop_auto') {
        emit('stop-auto');
      } else {
        if (arg === 'resume_auto') {
          emit('resume-auto');
        }
      }
    }
  }
}
function fn2() {
  const pendingPrompt = props.status.pendingPrompt;
  !pendingPrompt || !modelValue.value || (emit('answer', pendingPrompt.id, modelValue.value), modelValue.value = '', open.value = false);
}
function handleClick() {
  const pendingPrompt = props.status.pendingPrompt;
  if (pendingPrompt) {
    emit('cancel', pendingPrompt.id);
  }
  modelValue.value = '';
  open.value = false;
}
</script>

<template>
  <div v-if="computedValue.visible" class="ssh-rb">
    <WbAlert :variant="variant" role="status" aria-live="polite">
      <div class="ssh-rb-main">
        <span class="ssh-rb-text">{{ t(computedValue.i18nKey, computedValue.params) }}</span>
        <WbBadge v-if="computedValue.attemptsKey" size="sm" variant="secondary">{{ t(computedValue.attemptsKey, computedValue.params) }}</WbBadge>
      </div>
      <p v-if="computedValue.riskKey" class="ssh-rb-risk">{{ t(computedValue.riskKey) }}</p>
      <template v-if="computedValue.actions.length" #action>
        <WbButton
          v-for="action in computedValue.actions"
          :key="action.id"
          size="xs"
          :variant="action.primary ? 'default' : 'outline'"
          @click="fn(action.id)"
        >{{ t(action.labelKey) }}</WbButton>
      </template>
    </WbAlert>
    <WbCollapsible v-if="computedValue2" :open="open">
      <form class="ssh-rb-prompt" @submit.prevent="fn2">
        <WbField :label="t(computedValue2.titleKey, computedValue2.params)" :id="id">
          <div class="ssh-rb-row">
            <WbInput
              :id="id"
              v-model="modelValue"
              size="sm"
              class="ssh-rb-input"
              :type="computedValue2.secret ? 'password' : 'text'"
              autocomplete="one-time-code"
              autofocus=""
            />
            <WbButton type="submit" size="sm" variant="default" :disabled="!modelValue">{{ t('workbench.sshRemote.action.answer') }}</WbButton>
            <WbButton type="button" size="sm" variant="ghost" @click="handleClick">{{ t('workbench.sshRemote.action.cancel') }}</WbButton>
          </div>
        </WbField>
      </form>
      <template #trigger>
        <span />
      </template>
    </WbCollapsible>
  </div>
</template>

<style scoped>
.ssh-rb {
  animation: ssh-rb-fade var(--wb-dur-fast) var(--wb-ease-out);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ssh-rb-main {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.ssh-rb-text {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  line-height: 1.45;
}

.ssh-rb-risk {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 4px 0 0;
}

.ssh-rb-prompt {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  padding: 10px 12px;
}

.ssh-rb-row {
  align-items: center;
  display: flex;
  gap: 8px;
  width: 100%;
}

.ssh-rb-input {
  flex: 1;
  min-width: 0;
}

@keyframes ssh-rb-fade {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

html.lite .ssh-rb {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .ssh-rb {
    animation: none !important;
  }
}
</style>
