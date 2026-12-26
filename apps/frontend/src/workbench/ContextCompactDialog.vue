<script setup lang="ts">
import { useI18n } from "vue-i18n";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbButton from "@/shared/WbButton.vue";

defineProps<{ open: boolean; disabled?: boolean }>();
const emit = defineEmits<{ 'update:open': [open: boolean]; confirm: [] }>();
const { t } = useI18n();
</script>

<template>
  <WbAlertDialog
    :open="open"
    :title="t('workbench.tasks.contextCompactConfirm')"
    :description="t('workbench.tasks.contextCompactDrops')"
    :cancel-label="t('workbench.tasks.cancel')"
    :confirm-label="t('workbench.tasks.confirmCompact')"
    variant="default"
    data-context-confirm=""
    @update:open="emit('update:open', $event)"
  >
    <ul class="wb-context-confirm-list">
      <li>{{ t('workbench.tasks.contextCompactKeepGoal') }}</li>
      <li>{{ t('workbench.tasks.contextCompactKeepFiles') }}</li>
      <li>{{ t('workbench.tasks.contextCompactKeepTodo') }}</li>
    </ul>
    <template #action="{ loading }">
      <WbButton
        size="md"
        variant="default"
        data-context-action="confirm-compact"
        :disabled="disabled || loading"
        @click="emit('confirm')"
      >{{ t('workbench.tasks.confirmCompact') }}</WbButton>
    </template>
  </WbAlertDialog>
</template>

<style>
.wb-context-confirm-list {
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 4px;
  line-height: 1.5;
  margin: 0;
  padding-left: 18px;
}
</style>
