<script setup lang="ts">
import { Undo2Icon } from "lucide-vue-next";
import { computed, inject } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { rewindKey } from "@/workbench/lib/rewind.js";

const props = defineProps({
  messageId: {}
});
const {
  t
} = useI18n();
const rewind = inject(rewindKey, null);
const visible = computed(() => !!rewind?.value.supported && rewind.value.prompts.some(prompt => prompt.id === props.messageId));
</script>

<template>
  <WbTooltip v-if="visible" :text="t('workbenchRewind.button')">
    <WbButton
      variant="ghost"
      size="icon-xs"
      class="wb-msg__action-btn"
      :disabled="rewind.running"
      :aria-label="t('workbenchRewind.button')"
      data-testid="workbench-rewind-button"
      @click="rewind.select(messageId)"
    >
      <Undo2Icon :size="14" :stroke-width="1.75" aria-hidden="true" />
    </WbButton>
  </WbTooltip>
</template>
