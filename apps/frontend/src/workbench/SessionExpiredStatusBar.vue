<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import WbAlert from "@/shared/WbAlert.vue";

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
  startLogin
} = useDesktopStatus();
function handleClick() {
  emit('close');
  startLogin();
}
</script>

<template>
  <WbAlert
    v-if="open"
    variant="warning"
    compact=""
    role="alert"
    class="wb-session-expired-bar"
    data-testid="session-expired-status-bar"
  >
    <div class="wb-session-expired-bar__row">
      <div class="wb-session-expired-bar__copy">
        <strong class="wb-session-expired-bar__title">{{ t('account.sessionExpired.title') }}</strong>
        <span class="wb-session-expired-bar__desc">{{ t('account.sessionExpired.desc') }}</span>
      </div>
      <div class="wb-session-expired-bar__actions">
        <WbButton variant="ghost" size="xs" @click="emit('close')">{{ t('account.sessionExpired.later') }}</WbButton>
        <WbButton variant="default" size="xs" data-testid="session-expired-relogin" @click="handleClick">{{ t('account.sessionExpired.relogin') }}</WbButton>
      </div>
    </div>
  </WbAlert>
</template>

<style scoped>
.wb-session-expired-bar {
  width: 100%;
}

.wb-session-expired-bar__row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: space-between;
}

.wb-session-expired-bar__copy {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 8px;
  min-width: 0;
}

.wb-session-expired-bar__title {
  color: var(--wb-fg-0);
  font-weight: 600;
}

.wb-session-expired-bar__desc {
  color: var(--wb-fg-2);
}

.wb-session-expired-bar__actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
}
</style>
