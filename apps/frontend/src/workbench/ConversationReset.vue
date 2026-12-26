<script setup lang="ts">
import { computed, inject, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WorkbenchMessage from "@/workbench/WorkbenchMessage.vue";
import { rewindKey } from "@/workbench/lib/rewind.js";

const props = defineProps({
  reset: {}
});
const {
  t
} = useI18n();
const rewind = inject(rewindKey, null);
const open = ref(false);
const summary = computed(() => ({
  type: 'assistant',
  id: `summary-${props.reset.resetId}`,
  text: props.reset.summary,
  streaming: false
}));
const label = computed(() => [t(props.reset.action === 'summarize' ? `workbenchRewind.summarize.${props.reset.direction}.divider` : `workbenchRewind.divider.${props.reset.action}`), props.reset.files ? t('workbenchRewind.divider.files', {
  count: props.reset.files
}) : ''].filter(Boolean).join(' · '));
</script>

<template>
  <div class="wb-reset-group">
  <div class="wb-reset" role="separator" :aria-label="label" data-testid="workbench-conversation-reset" :data-action="reset.action">
    <span class="wb-reset__label">{{ label }}</span>
    <WbButton v-if="reset.summary" variant="ghost" size="xs" :aria-expanded="open" data-testid="workbench-summary-toggle" @click="open = !open">{{ t(open ? 'workbenchRewind.summarize.hide' : 'workbenchRewind.summarize.show') }}</WbButton>
    <WbButton
      v-if="rewind &amp;&amp; !reset.copied"
      variant="ghost"
      size="xs"
      :title="rewind.running ? t('workbenchRewind.errors.busy') : reset.files ? t('workbenchRewind.divider.filesStay') : undefined"
      :disabled="rewind.running || rewind.state.busy"
      data-testid="workbench-conversation-restore"
      @click="rewind.restore(reset.resetId)"
    >{{ t(reset.action === 'undo' ? 'workbenchRewind.divider.redoAction' : 'workbenchRewind.divider.undoAction') }}</WbButton>
  </div>
  <div v-if="open &amp;&amp; reset.summary" class="wb-reset__summary" data-testid="workbench-summary-text"><WorkbenchMessage :item="summary" nested /></div>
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

.wb-reset__summary {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-1);
  margin-top: 8px;
  max-height: 320px;
  overflow: auto;
  padding: 10px 12px;
}

.wb-reset__label {
  white-space: nowrap;
}
</style>
