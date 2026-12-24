<script setup lang="ts">
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";

const {
  t
} = useI18n();
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    default: ''
  },
  message: {
    default: ''
  },
  confirmText: {
    default: ''
  },
  cancelText: {
    default: ''
  },
  loadingText: {
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  },
  variant: {
    default: 'destructive'
  }
});
const emit = defineEmits(['confirm', 'cancel']);
const cancelBtnRef = ref(null);
const title2 = computed(() => props.title || t('components.confirmDialog.title'));
const computedValue = computed(() => props.confirmText || t('common.delete'));
watch(() => props.open, async arg => {
  if (!arg) return;
  await nextTick();
  const value = cancelBtnRef.value;
  (value && '$el' in value ? value.$el : value)?.focus?.();
}, {
  immediate: true
});
function handleCancel() {
  if (!props.loading) {
    emit('cancel');
  }
}
function handleConfirm() {
  if (!props.loading) {
    emit('confirm');
  }
}
</script>

<template>
  <WbAlertDialog
    :open="open"
    :title="title2"
    :description="message"
    :cancel-label="cancelText || t('common.cancel')"
    :confirm-label="loading &amp;&amp; loadingText ? loadingText : computedValue"
    :variant="variant"
    :loading="loading"
    cancel-test-id="confirm-dialog-cancel"
    confirm-test-id="confirm-dialog-confirm"
    data-testid="confirm-dialog"
    @cancel="handleCancel"
    @confirm="handleConfirm"
  >
    <template #cancel="{ disabled }">
      <WbButton
        ref_key="cancelBtnRef"
        ref="cancelBtnRef"
        variant="outline"
        size="md"
        :disabled="disabled"
        data-testid="confirm-dialog-cancel"
        @click="handleCancel"
      >{{ cancelText || t('common.cancel') }}</WbButton>
    </template>
    <template #action="{ loading: loading2 }">
      <WbButton
        :variant="variant === 'destructive' ? 'destructive' : 'default'"
        size="md"
        :loading="loading2"
        :disabled="loading2"
        data-testid="confirm-dialog-confirm"
        @click="handleConfirm"
      >{{ computedValue }}</WbButton>
    </template>
  </WbAlertDialog>
</template>
