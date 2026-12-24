<script setup lang="ts">
import { computed, inject } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { rewindKey } from "@/workbench/lib/rewind.js";

const props = defineProps({
  reset: {}
});
const {
  t
} = useI18n();
const rewind = inject(rewindKey, null);
const label = computed(() => [t(`workbenchRewind.divider.${props.reset.action}`), props.reset.files ? t('workbenchRewind.divider.files', {
  count: props.reset.files
}) : ''].filter(Boolean).join(' · '));
</script>

<template>
  <div class="wb-reset" role="separator" :aria-label="label" data-testid="workbench-conversation-reset" :data-action="reset.action">
    <span class="wb-reset__label">{{ label }}</span>
    <WbButton
      v-if="rewind"
      variant="ghost"
      size="xs"
      :title="reset.files ? t('workbenchRewind.divider.filesStay') : undefined"
      :disabled="rewind.running || rewind.state.busy"
      data-testid="workbench-conversation-restore"
      @click="rewind.restore(reset.resetId)"
    >{{ t(reset.action === 'undo' ? 'workbenchRewind.divider.redoAction' : 'workbenchRewind.divider.undoAction') }}</WbButton>
  </div>
</template>

<style scoped>
.wb-reset {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
}

.wb-reset::after,
.wb-reset::before {
  background: var(--wb-border);
  content: "";
  flex: 1;
  height: 1px;
}

.wb-reset__label {
  white-space: nowrap;
}
</style>
