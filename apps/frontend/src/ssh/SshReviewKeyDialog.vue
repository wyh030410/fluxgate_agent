<script setup>
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { AlertDialogCancel } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";

const {
  t
} = useI18n();
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  failure: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['trust', 'cancel']);
const modelValue = ref(false);
let value = false;
const computedValue = computed(() => String(props.failure?.params?.fingerprint ?? ''));
const computedValue2 = computed(() => String(props.failure?.params?.keyType ?? ''));
watch(() => props.open, arg => {
  modelValue.value = false;
  if (arg) {
    value = false;
  }
});
function handleCancel() {
  if (!value) {
    value = true;
    emit('cancel');
  }
}
function handleUpdateOpen(arg) {
  if (!arg) {
    handleCancel();
  }
}
function handleClick() {
  !modelValue.value || value || (value = true, emit('trust', {
    confirmedIndependentCheck: true
  }));
}
</script>

<template>
  <WbAlertDialog
    :open="open"
    :title="t('workbench.ssh.review.title')"
    :description="t('workbench.ssh.review.explain')"
    variant="default"
    nested=""
    data-testid="ssh-review-key-dialog"
    @update:open="handleUpdateOpen"
    @cancel="handleCancel"
  >
    <div class="ssh-review-body">
      <template v-if="computedValue">
        <dl class="ssh-facts">
          <dt>{{ t('workbench.ssh.prompt.algorithm') }}</dt>
          <dd class="ssh-mono">{{ computedValue2 || '?' }}</dd>
          <dt>{{ t('workbench.ssh.prompt.fingerprint') }}</dt>
          <dd class="ssh-mono">{{ computedValue }}</dd>
        </dl>
        <p class="ssh-p">{{ t('workbench.ssh.prompt.host_key_check_independently') }}</p>
        <label class="ssh-check">
          <WbCheckbox v-model="modelValue" />
          <span>{{ t('workbench.ssh.review.confirm_checked') }}</span>
        </label>
      </template>
      <p v-else class="ssh-p">{{ t('workbench.ssh.review.cannot_show') }}</p>
    </div>
    <template #footer>
      <AlertDialogCancel as-child="">
        <WbButton variant="secondary" @click="handleCancel">{{ t('workbench.ssh.prompt.cancel') }}</WbButton>
      </AlertDialogCancel>
      <WbButton v-if="computedValue" variant="default" :disabled="!modelValue" @click="handleClick">{{ t('workbench.ssh.review.trust_new_key') }}</WbButton>
    </template>
  </WbAlertDialog>
</template>

<style scoped>
.ssh-review-body {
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
