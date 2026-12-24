<script setup lang="ts">
// /loop without a prompt: what to repeat and how often. With one, the loop starts right away.
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import { LOOP_INTERVALS, intervalText } from "@/workbench/lib/loop.js";

const props = defineProps({
  state: {},
  /** Only an engine on this computer can choose the pace itself. */
  selfPaced: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['start', 'close']);
const {
  t
} = useI18n();
const every = ref('self');
const options = computed(() => [...new Set([...LOOP_INTERVALS, ...(props.state.minutes ? [props.state.minutes] : [])])].filter(n => n !== null || props.selfPaced).map(n => ({
  value: n === null ? 'self' : String(n),
  label: intervalText(t, n)
})));
watch(() => props.state.prompt, () => {
  props.state.error = null;
});
watch(() => props.state.open, open => {
  if (open) every.value = props.state.minutes ? String(props.state.minutes) : props.selfPaced ? 'self' : '10';
}, {
  immediate: true
});
</script>

<template>
  <WbDialog
    :open="state.open"
    size="md"
    :title="t('workbenchLoop.dialog.title')"
    :description="t('workbenchLoop.dialog.description')"
    :close-label="t('workbenchLoop.dialog.cancel')"
    data-testid="workbench-loop-dialog"
    @update:open="!$event &amp;&amp; emit('close')"
  >
    <div class="wb-loop-form">
      <WbField :label="t('workbenchLoop.dialog.prompt')">
        <WbTextarea v-model="state.prompt" :rows="3" :maxlength="32000" :placeholder="t('workbenchLoop.dialog.promptHint')" data-testid="workbench-loop-prompt" />
      </WbField>
      <WbField :label="t('workbenchLoop.dialog.interval')">
        <WbSelect v-model="every" :options="options" :aria-label="t('workbenchLoop.dialog.interval')" data-testid="workbench-loop-interval" />
      </WbField>
      <p class="wb-loop-form__note" data-testid="workbench-loop-cost">{{ t('workbenchLoop.dialog.note') }}</p>
      <p v-if="state.error" class="wb-loop-form__error" role="alert">{{ state.error }}</p>
    </div>
    <template #footer>
      <WbButton variant="ghost" @click="emit('close')">{{ t('workbenchLoop.dialog.cancel') }}</WbButton>
      <WbButton :disabled="!state.prompt.trim() || state.busy" :loading="state.busy" data-testid="workbench-loop-start" @click="emit('start', state.prompt, every === 'self' ? null : Number(every))">{{ t('workbenchLoop.dialog.start') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-loop-form {
  display: grid;
  gap: 14px;
}

.wb-loop-form__note,
.wb-loop-form__error {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-loop-form__error {
  color: var(--wb-danger-fg);
}
</style>
