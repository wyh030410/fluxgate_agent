<script setup lang="ts">
import { useI18n } from "vue-i18n";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";

// The question of useUnsaved (shared/lib/unsaved.js). Belongs inside the dialog it asks for.
defineProps({
  open: {
    type: Boolean,
    default: false
  }
});
defineEmits(['keep', 'discard']);
const { t } = useI18n();
</script>

<template>
  <ConfirmDialog
    :open="open"
    :title="t('unsaved.title')"
    :message="t('unsaved.message')"
    :cancel-text="t('unsaved.keep')"
    :confirm-text="t('unsaved.discard')"
    @cancel="$emit('keep')"
    @confirm="$emit('discard')"
  />
</template>
