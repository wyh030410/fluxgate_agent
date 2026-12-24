<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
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
  startLogin: startLogin2
} = useDesktopStatus();
function handleClick() {
  emit('close');
  startLogin2();
}
</script>

<template>
  <WbDialog
    :open="open"
    size="sm"
    :title="t('account.loginRequired.title')"
    :description="t('account.loginRequired.desc')"
    data-testid="login-required-dialog"
    @update:open="$event || emit('close');"
  >
    <template #footer>
      <WbButton variant="ghost" size="sm" @click="emit('close')">{{ t('common.cancel') }}</WbButton>
      <WbButton variant="default" size="sm" data-testid="login-required-login" @click="handleClick">{{ t('account.login') }}</WbButton>
    </template>
  </WbDialog>
</template>
