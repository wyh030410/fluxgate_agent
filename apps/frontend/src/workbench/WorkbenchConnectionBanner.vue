<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";

const props = defineProps({
  disconnected: {
    type: Boolean
  },
  reason: {},
  reconnecting: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['retry']);
const {
  t
} = useI18n();
const computedValue = computed(() => props.reason === 'offline' ? t('workbenchShell.connection.offline') : t('workbenchShell.connection.backend'));
</script>

<template>
  <WbAlert
    v-if="disconnected"
    variant="warning"
    compact=""
    role="status"
    class="wb-conn-banner"
    data-testid="workbench-connection-banner"
  >
    <div class="wb-conn-banner__row">
      <span class="wb-conn-banner__text">{{ computedValue }}</span>
      <WbButton
        variant="outline"
        size="xs"
        :loading="reconnecting"
        :disabled="reconnecting"
        data-testid="workbench-connection-retry"
        @click="emit('retry')"
      >{{ t('workbenchShell.connection.retry') }}</WbButton>
    </div>
  </WbAlert>
</template>

<style scoped>
.wb-conn-banner {
  flex-shrink: 0;
  margin: var(--wb-space-2,8px) var(--wb-space-3,12px) 0;
}

.wb-conn-banner__row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: var(--wb-space-2,8px);
  justify-content: space-between;
}

.wb-conn-banner__text {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
}
</style>
