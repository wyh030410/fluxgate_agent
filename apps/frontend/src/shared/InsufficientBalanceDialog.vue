<script setup lang="ts">
import { CircleAlertIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import { DialogDescription, DialogTitle } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import WbDialog from "@/shared/WbDialog.vue";

defineProps({
  open: {
    type: Boolean
  }
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
const {
  openUrl: openUrl2
} = useDesktopStatus();
function handleClick() {
  emit('close');
  window.__fluxgateContactDeveloper?.();
}
</script>

<template>
  <WbDialog
    :open="open"
    size="sm"
    :title="t('account.insufficientBalance.title')"
    :description="t('account.insufficientBalance.desc')"
    data-testid="insufficient-balance-dialog"
    @update:open="$event || emit('close');"
  >
    <template #header>
      <div class="id-header">
        <span class="id-icon-badge" aria-hidden="true">
          <CircleAlertIcon :size="16" :stroke-width="1.75" />
        </span>
        <div class="id-header-text">
          <DialogTitle class="wb-dialog__title">{{ t('account.insufficientBalance.title') }}</DialogTitle>
          <DialogDescription class="wb-dialog__desc">{{ t('account.insufficientBalance.desc') }}</DialogDescription>
        </div>
      </div>
    </template>
    <template #footer>
      <WbButton variant="ghost" size="sm" @click="emit('close')">{{ t('account.insufficientBalance.later') }}</WbButton>
      <WbButton variant="default" size="sm" @click="handleClick">{{ t('account.insufficientBalance.recharge') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.id-header {
  align-items: flex-start;
  display: flex;
  gap: 10px;
  padding-right: 28px;
}

.id-icon-badge {
  align-items: center;
  background: var(--wb-warning-bg);
  border-radius: var(--wb-radius-md);
  color: var(--wb-warning-fg);
  display: inline-flex;
  flex-shrink: 0;
  height: 28px;
  justify-content: center;
  width: 28px;
}

.id-header-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
</style>
