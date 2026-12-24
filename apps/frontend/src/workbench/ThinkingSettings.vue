<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn__pe, fn_eEe } from "@/shared/lib/usageApi.js";
import { fn_Tr } from "@/workbench/lib/sessionCreate.js";

const props = defineProps({
  model: {},
  selection: {},
  pending: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  engineStarted: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const value = fn_Tr(() => props.model?.review?.expiresAt);
const emit = defineEmits(['request-change']);
const {
  t
} = useI18n();
const mode = ref('default');
const state2 = ref('');
const state3 = ref(null);
const computedValue = computed(() => fn__pe(props.model, value.value));
const computedValue2 = computed(() => props.model?.capabilities.thinking);
const disabled = computed(() => props.pending || props.readonly || !props.model || props.model.available === false);
function fn() {
  mode.value = computedValue.value.includes(props.selection.mode) ? props.selection.mode : 'default';
  state2.value = props.selection.mode === 'budget' ? String(props.selection.budgetTokens) : computedValue2.value?.kind === 'fixed' ? String(computedValue2.value.minBudget) : '';
  state3.value = null;
}
watch(() => [props.model, props.selection, computedValue.value], fn, {
  immediate: true,
  deep: true
});
watch(() => props.error, arg => {
  if (arg) {
    fn();
  }
});
function fn2() {
  const value2 = mode.value === 'budget' ? {
    mode: 'budget',
    budgetTokens: /^\d+$/.test(state2.value) ? Number(state2.value) : NaN
  } : {
    mode: mode.value
  };
  state3.value = fn_eEe(props.model, value2);
  if (!state3.value && !disabled.value) {
    emit('request-change', value2);
  }
}
</script>

<template>
  <form
    @submit.prevent="fn2"
    class="wb-thinking"
    data-testid="thinking-settings"
    :aria-label="t('workbench.usage.thinkingTitle')"
  >
    <fieldset :disabled="disabled" :aria-busy="pending">
      <legend>{{ t('workbench.usage.thinkingTitle') }}</legend>
      <p v-if="!model">{{ t('workbench.usage.noModel') }}</p>
      <label v-for="value2 in computedValue" :key="value2" class="wb-thinking-option"><input
          v-model="mode"
          type="radio"
          :name="`thinking-${model?.id ?? 'none'}`"
          :value="value2"
          :data-testid="`thinking-${value2}`"
        > {{ t(`workbench.usage.mode.${value2}`) }}</label>
      <label v-if="mode === 'budget' &amp;&amp; computedValue2?.kind === 'fixed'" class="wb-budget">{{ t('workbench.usage.budgetTokens') }} <input
          v-model="state2"
          type="text"
          inputmode="numeric"
          pattern="[0-9]+"
          data-testid="thinking-budget-input"
          :aria-label="t('workbench.usage.budgetTokens')"
        ><span>{{ t('workbench.usage.budgetRange', { min: computedValue2.minBudget, max: computedValue2.maxBudget }) }}</span></label>
      <p v-if="computedValue2?.kind === 'adaptive'">{{ t('workbench.usage.adaptiveExplanation') }}</p>
      <p v-if="computedValue2?.kind === 'adaptive' &amp;&amp; !computedValue2.canDisable">{{ t('workbench.usage.alwaysThinking') }}</p>
      <p v-if="computedValue.length === 1">{{ t('workbench.usage.thinkingUnknown') }}</p>
      <p
        v-if="engineStarted || computedValue2 &amp;&amp; 'requiresNewSession' in computedValue2 &amp;&amp; computedValue2.requiresNewSession"
      >{{ t('workbench.usage.newSession') }}</p>
      <button type="submit" class="sh-btn" data-testid="thinking-apply">{{ t(pending ? 'workbench.usage.applying' : 'workbench.usage.apply') }}</button>
    </fieldset>
    <p v-if="state3" role="alert">{{ t(`workbench.usage.${state3}`) }}</p>
    <p v-if="error" role="alert">{{ t(error === 'thinking_new_session_required' ? 'workbench.usage.newSession' : 'workbench.usage.changeFailed') }}</p>
  </form>
</template>

<style scoped>
.wb-thinking {
  color: var(--text-0);
  font-size: 14px;
}

fieldset {
  border: 0;
  margin: 0;
  min-width: 0;
  padding: 0;
}

legend {
  font-weight: 600;
  margin-bottom: 10px;
}

.wb-thinking-option {
  align-items: center;
  display: flex;
  gap: 8px;
  margin: 8px 0;
}

.wb-budget {
  display: grid;
  gap: 6px;
  margin: 12px 0;
}

.wb-budget input {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  box-sizing: border-box;
  color: var(--text-0);
  padding: 6px 8px;
  width: min(100%,180px);
}

.wb-budget span,
p {
  color: var(--text-2);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

[role=alert] {
  color: var(--action-danger);
}

button {
  margin-top: 8px;
}

button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
}
</style>
