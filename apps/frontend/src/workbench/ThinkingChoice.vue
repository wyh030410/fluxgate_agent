<script setup lang="ts">
// Thinking on, off, or with a fixed budget: only for the older models that let the user choose (backend engine-thinking.ts).
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbField from "@/shared/WbField.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { thinkingChoices } from "@/workbench/lib/thinkingChoices.js";

const props = defineProps({
  model: {},
  selection: {},
  disabled: {
    type: Boolean,
    default: false
  },
  pending: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['request-change']);
const {
  t,
  locale
} = useI18n();
const value = computed(() => props.selection?.mode === 'budget' ? String(props.selection.budgetTokens) : props.selection?.mode === 'off' ? 'off' : 'default');
const options = computed(() => thinkingChoices(props.model, props.selection).map(choice => ({
  value: choice,
  label: /^\d/.test(choice) ? t('workbenchThinking.budget', { n: Number(choice).toLocaleString(locale.value) }) : t(`workbenchThinking.${choice}`)
})));
function choose(choice) {
  if (choice === value.value) return;
  emit('request-change', /^\d/.test(choice) ? { mode: 'budget', budgetTokens: Number(choice) } : { mode: choice });
}
</script>

<template>
  <WbField :label="t('workbenchThinking.label')" :description="t('workbenchThinking.hint')" :error="error || undefined" :invalid="!!error" data-testid="thinking-choice">
    <WbSelect
      :model-value="value"
      :options="options"
      :disabled="disabled || pending"
      :aria-label="t('workbenchThinking.label')"
      data-testid="thinking-choice-select"
      @update:model-value="choose"
    />
  </WbField>
</template>
