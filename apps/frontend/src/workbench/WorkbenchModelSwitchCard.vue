<script setup lang="ts">
// The model declined a message: another model may answer, or the user keeps his model and changes the message.
import { computed, inject, onBeforeUnmount, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { fn_planErrorAlreadyResolved } from "@/shared/lib/planErrors.js";
import { APPROVAL_DOCK } from "@/workbench/lib/approvalDock.js";
import { modelName } from "@/workbench/lib/engineMessages.js";
import WbActionCard from "@/workbench/WbActionCard.vue";

const props = defineProps({
  item: {},
  sessionId: {},
  submit: {
    type: [Function, null],
    default: null
  }
});
const { t } = useI18n();
const titleId = `wb-switch-${useId()}`;
const dock = inject(APPROVAL_DOCK, null);
const names = computed(() => ({ from: modelName(props.item.input?.from ?? ''), to: modelName(props.item.input?.to ?? '') }));
const busy = ref(null);
const error = ref(null);
const settled = ref(null);
const status = computed(() => props.item.status === 'pending' ? settled.value ?? 'pending' : props.item.status);
const needsInput = computed(() => status.value === 'pending');

let release = null;
watch(() => !!(dock && needsInput.value), on => {
  if (on && !release) release = dock.claimPager();
  else if (!on) release = (release?.(), null);
}, { immediate: true });
onBeforeUnmount(() => release?.());

async function send(decision) {
  if (busy.value || !props.submit) return;
  busy.value = decision;
  error.value = null;
  try {
    const result = await props.submit({ type: 'permission.respond', sessionId: props.sessionId, requestId: props.item.id, decision, ...(decision === 'allow' ? { scope: 'once', answers: {} } : {}) });
    if (result.ok) settled.value = decision === 'allow' ? 'allowed' : 'denied';
    else error.value = fn_planErrorAlreadyResolved(result.error?.code ?? 'INTERNAL');
  } catch {
    error.value = fn_planErrorAlreadyResolved('INTERNAL');
  } finally {
    busy.value = null;
  }
}
</script>

<template>
  <WbActionCard
    size="half"
    icon="model"
    :tone="needsInput ? null : status === 'allowed' ? 'done' : 'off'"
    :needs-input="needsInput"
    :pager="needsInput && dock ? dock.pager.value : null"
    prev-test-id="workbench-approval-dock-prev"
    next-test-id="workbench-approval-dock-next"
    counter-test-id="workbench-approval-dock-counter"
    role="group"
    :aria-labelledby="titleId"
    :aria-busy="!!busy"
    :data-request-id="item.id"
    @prev="dock?.prev()"
    @next="dock?.next()"
  >
    <template #header>
      <p :id="titleId" class="wb-switch__title">{{ t('workbenchModelSwitch.title', names) }}</p>
    </template>
    <template #body>
      <p v-if="needsInput" class="wb-switch__text">{{ t('workbenchModelSwitch.text', names) }}</p>
      <p v-else class="wb-switch__text" role="status">{{ t(`workbenchModelSwitch.${status === 'allowed' || status === 'denied' ? status : 'cancelled'}`, names) }}</p>
      <p v-if="needsInput && error" class="wb-switch__error" role="alert">{{ t(error) }}</p>
    </template>
    <template v-if="needsInput" #footer-right>
      <WbButton variant="secondary" size="md" data-action="stay" :loading="busy === 'deny'" :disabled="!!busy" @click="send('deny')">{{ t('workbenchModelSwitch.stay') }}</WbButton>
      <WbButton variant="default" size="md" data-action="switch" :loading="busy === 'allow'" :disabled="!!busy" @click="send('allow')">{{ t('workbenchModelSwitch.switch', names) }}</WbButton>
    </template>
  </WbActionCard>
</template>

<style scoped>
.wb-switch__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-switch__text {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.wb-switch__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 8px 0 0;
}
</style>
