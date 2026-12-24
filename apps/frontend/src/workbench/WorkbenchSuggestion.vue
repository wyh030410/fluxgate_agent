<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbKbd from "@/ui/kbd/WbKbd.vue";

defineProps({
  text: {},
  visible: {
    type: Boolean
  }
});
const {
  t
} = useI18n();
</script>

<template>
  <div
    v-if="visible &amp;&amp; text"
    class="wb-suggestion"
    role="status"
    :aria-label="t('slash.suggestionAriaLabel')"
  >
    <span class="wb-suggestion-text">{{ text }}</span>
    <WbKbd class="wb-suggestion-hint" aria-hidden="true">{{ t('workbenchW3.suggestion.accept') }}</WbKbd>
  </div>
</template>

<style>
.wb-suggestion {
  align-items: baseline;
  animation: wb-suggestion-in var(--wb-dur-fast) var(--wb-ease-out);
  display: flex;
  gap: 10px;
  min-width: 0;
  padding: 0;
  pointer-events: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-suggestion-text {
  color: var(--wb-fg-placeholder);
  flex: 1;
  font-family: var(--wb-font-message,var(--font-body,system-ui,sans-serif));
  font-size: var(--wb-text-chat);
  font-weight: var(--wb-font-message-weight,400);
  line-height: 1.55;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-suggestion-hint {
  flex-shrink: 0;
}

@keyframes wb-suggestion-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

html.lite .wb-suggestion {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-suggestion {
    animation: none !important;
  }
}
</style>
