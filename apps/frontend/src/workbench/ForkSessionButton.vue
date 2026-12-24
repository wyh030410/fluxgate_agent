<script setup lang="ts">
import { GitForkIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";

defineProps({
  messageId: {},
  sessionId: {}
});
defineEmits(['fork']);
const {
  t
} = useI18n();
</script>

<template>
  <WbTooltip :text="t('workbenchSide.forkDialogTitle')">
    <WbButton
      variant="ghost"
      size="icon-xs"
      class="fork-session-btn"
      :aria-label="t('workbenchSide.forkDialogTitle')"
      data-testid="workbench-fork-button"
      @click="$emit('fork', sessionId, messageId)"
    >
      <GitForkIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
    </WbButton>
  </WbTooltip>
</template>

<style scoped>
.fork-session-btn {
  color: var(--wb-fg-3);
  opacity: 0;
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.fork-session-btn:focus-visible,
:is(.wb-msg,.transcript-item,.message-row):focus-within .fork-session-btn,
:is(.wb-msg,.transcript-item,.message-row):hover .fork-session-btn {
  opacity: 1;
}

html.lite .fork-session-btn {
  transition: none;
}

@media (hover:none) {
  .fork-session-btn {
    opacity: 1;
  }
}
</style>
