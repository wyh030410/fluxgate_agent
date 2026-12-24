<script setup lang="ts">
import { KeyRoundIcon, TriangleAlertIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_Bxe2 } from "@/shared/lib/planErrors.js";

defineProps({
  popups: {}
});
const emit = defineEmits(['action']);
const {
  t
} = useI18n();
function fn(arg) {
  return fn_Bxe2(arg) || t('workbench.browser.popup.blank');
}
</script>

<template>
  <TransitionGroup v-if="popups.length" tag="div" name="wb-popup" class="wb-popup-bar">
    <div
      v-for="popup in popups"
      :key="popup.popupId"
      class="wb-popup-bar__row"
      :class="{ 'is-error': !!popup.error }"
      :role="popup.error ? 'alert' : 'status'"
    >
      <KeyRoundIcon
        v-if="!popup.error"
        :size="14"
        :stroke-width="1.75"
        class="wb-popup-bar__icon"
        aria-hidden="true"
      />
      <TriangleAlertIcon v-else :size="14" :stroke-width="1.75" class="wb-popup-bar__icon" aria-hidden="true" />
      <WbTooltip :text="popup.url">
        <span class="wb-popup-bar__text">
          <template v-if="popup.error">{{ t('workbench.browser.popup.failed', { host: fn(popup), reason: popup.error.description }) }}</template>
          <template v-else>{{ t('workbench.browser.popup.open', { host: fn(popup) }) }}</template>
        </span>
      </WbTooltip>
      <WbButton v-if="popup.error" variant="outline" size="xs" @click="emit('action', 'retry', popup.popupId)">{{ t('workbench.browser.popup.retry') }}</WbButton>
      <WbButton v-else variant="outline" size="xs" @click="emit('action', 'focus', popup.popupId)">{{ t('workbench.browser.popup.show') }}</WbButton>
      <WbButton variant="ghost" size="xs" @click="emit('action', 'close', popup.popupId)">{{ t('workbench.browser.popup.cancel') }}</WbButton>
    </div>
  </TransitionGroup>
</template>

<style scoped>
.wb-popup-bar {
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
}

.wb-popup-bar__row {
  align-items: center;
  background: var(--wb-bg-subtle);
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  min-height: 36px;
  padding: 4px 12px;
}

.wb-popup-bar__row+.wb-popup-bar__row {
  border-top: 1px solid var(--wb-border);
}

.wb-popup-bar__icon {
  color: var(--wb-fg-3);
  flex: none;
}

.wb-popup-bar__row.is-error {
  background: var(--wb-danger-soft);
}

.wb-popup-bar__row.is-error .wb-popup-bar__icon,
.wb-popup-bar__row.is-error .wb-popup-bar__text {
  color: var(--wb-danger);
}

.wb-popup-bar__text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-popup-enter-active,
.wb-popup-leave-active {
  transition: opacity var(--wb-dur-normal,.18s) var(--wb-ease-out),transform var(--wb-dur-normal,.18s) var(--wb-ease-out);
}

.wb-popup-enter-from,
.wb-popup-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion:reduce) {
  .wb-popup-enter-active,
  .wb-popup-leave-active {
    transition: none;
  }
}
</style>
