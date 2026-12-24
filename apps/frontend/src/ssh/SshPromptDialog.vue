<script>
import { computed, nextTick, onUnmounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { AlertDialogCancel } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import { fn_ua } from "@/ssh/lib/promptText.js";

function fn_ha(arg, arg2, arg3 = '', arg4 = false) {
  return arg2 === 'cancel' ? arg.kind === 'host_key_new' ? {
    trust: false
  } : {
    cancel: true
  } : arg.kind === 'host_key_new' ? {
    trust: true
  } : {
    answer: arg3.replace(/[\r\n]+/g, ''),
    remember: arg.kind === 'password' && arg.canRemember && arg4
  };
}
</script>

<script setup>
const {
  t
} = useI18n();
const props = defineProps({
  prompt: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['answer']);
const modelValue = ref('');
const modelValue2 = ref(false);
const answerInput = ref(null);
let id = null;
const computedValue = computed(() => props.prompt ? fn_ua(props.prompt) : null);
const title = computed(() => computedValue.value ? t(computedValue.value.titleKey, computedValue.value.titleParams) : '');
const description = computed(() => computedValue.value?.bodyKeys?.length ? t(computedValue.value.bodyKeys[0]) : title.value);
const computedValue2 = computed(() => computedValue.value?.bodyKeys?.length > 1 ? computedValue.value.bodyKeys.slice(1) : []);
function fn(arg) {
  if (!props.prompt || !computedValue.value || arg !== 'cancel' && computedValue.value.input && !modelValue.value || id === props.prompt.id) return;
  id = props.prompt.id;
  const body = fn_ha(props.prompt, arg, modelValue.value, modelValue2.value);
  modelValue.value = '';
  modelValue2.value = false;
  emit('answer', {
    promptId: props.prompt.id,
    body
  });
}
function handleUpdateOpen(arg) {
  if (!arg && props.prompt) {
    fn('cancel');
  }
}
watch(() => props.prompt?.id, async arg => {
  id = null;
  modelValue.value = '';
  modelValue2.value = false;
  if (arg) {
    await nextTick();
    answerInput.value?.focus?.();
  }
}, {
  immediate: true
});
onUnmounted(() => {
  modelValue.value = '';
});
</script>

<template>
  <WbAlertDialog
    :open="!!prompt"
    :title="title"
    :description="description"
    variant="default"
    nested=""
    data-testid="ssh-prompt-dialog"
    @update:open="handleUpdateOpen"
    @cancel="fn('cancel')"
  >
    <div v-if="computedValue" class="ssh-prompt-body">
      <p v-for="item in computedValue2" :key="item" class="ssh-p">{{ t(item) }}</p>
      <dl v-if="computedValue.facts.length" class="ssh-facts">
        <template v-for="fact in computedValue.facts" :key="fact.labelKey">
          <dt>{{ t(fact.labelKey) }}</dt>
          <dd class="ssh-mono">{{ fact.value }}</dd>
        </template>
      </dl>
      <WbAlert
        v-if="computedValue.warnKey"
        variant="warning"
        :description="t(computedValue.warnKey)"
        role="note"
      />
      <WbField v-if="computedValue.input" :label="t(computedValue.input.labelKey)">
        <WbInput
          ref_key="answerInput"
          ref="answerInput"
          v-model="modelValue"
          class="ssh-prompt-input"
          :type="computedValue.input.type"
          :autocomplete="computedValue.input.autocomplete"
          spellcheck="false"
          @keydown.enter.prevent="fn(computedValue.primary.action)"
        />
      </WbField>
      <label v-if="computedValue.remember" class="ssh-check">
        <WbCheckbox v-model="modelValue2" />
        <span>{{ t('workbench.ssh.prompt.remember_password') }}</span>
      </label>
    </div>
    <template #footer>
      <AlertDialogCancel as-child="">
        <WbButton variant="secondary" @click="fn('cancel')">{{ computedValue ? t(computedValue.secondary.labelKey) : '' }}</WbButton>
      </AlertDialogCancel>
      <WbButton
        variant="default"
        :disabled="!computedValue || !!computedValue.input &amp;&amp; !modelValue"
        @click="$event => computedValue &amp;&amp; fn(computedValue.primary.action)"
      >{{ computedValue ? t(computedValue.primary.labelKey) : '' }}</WbButton>
    </template>
  </WbAlertDialog>
</template>

<style scoped>
.ssh-prompt-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ssh-p {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.ssh-facts {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: grid;
  gap: 6px 12px;
  grid-template-columns: auto 1fr;
  margin: 0;
  padding: 12px;
}

.ssh-facts dt {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ssh-facts dd {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs);
  margin: 0;
  -webkit-user-select: all;
  -moz-user-select: all;
  user-select: all;
  word-break: break-all;
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}

.ssh-check {
  align-items: center;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}
</style>
