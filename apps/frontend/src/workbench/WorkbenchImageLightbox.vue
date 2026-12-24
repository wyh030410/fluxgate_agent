<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbDialog from "@/shared/WbDialog.vue";

defineProps({
  open: {
    type: Boolean
  },
  src: {},
  alt: {}
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
function handleUpdateOpen(arg) {
  if (!arg) {
    emit('close');
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="xl"
    :title="alt || t('workbenchChat.message.imagePreview')"
    footer-variant="bare"
    :scroll-fade="false"
    :show-close-button="false"
    content-class="wb-lightbox-dialog"
    data-testid="workbench-image-lightbox"
    @update:open="handleUpdateOpen"
  >
    <div class="wb-lightbox__panel">
      <WbTooltip :text="t('workbenchChat.message.closePreview')">
        <WbButton
          variant="secondary"
          size="icon-sm"
          class="wb-lightbox__close"
          :aria-label="t('workbenchChat.message.closePreview')"
          data-testid="workbench-image-lightbox-close"
          @click="emit('close')"
        >
          <XIcon :size="16" :stroke-width="1.85" aria-hidden="true" />
        </WbButton>
      </WbTooltip>
      <img class="wb-lightbox__img" :src="src" :alt="alt" data-testid="workbench-image-lightbox-img">
      <p v-if="alt" class="wb-lightbox__caption">{{ alt }}</p>
    </div>
  </WbDialog>
</template>

<style scoped>
:deep(.wb-lightbox-dialog) {
  background: var(--wb-bg-popover);
  border-color: var(--wb-border-control);
  max-width: min(92vw,1120px);
  padding: 16px;
  width: auto;
}

:deep(.wb-lightbox-dialog .wb-dialog-header) {
  height: 1px;
  overflow: hidden;
  position: absolute;
  width: 1px;
  clip: rect(0,0,0,0);
  white-space: nowrap;
}

.wb-lightbox__panel {
  display: grid;
  gap: 10px;
  justify-items: center;
  max-height: 85vh;
  max-width: 100%;
  position: relative;
}

.wb-lightbox__close {
  border-radius: var(--wb-radius-pill,9999px);
  position: absolute;
  right: -8px;
  top: -8px;
  z-index: 1;
}

.wb-lightbox__img {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  display: block;
  max-height: calc(85vh - 52px);
  max-width: min(88vw,1080px);
  -o-object-fit: contain;
  object-fit: contain;
}

.wb-lightbox__caption {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
  max-width: 100%;
  overflow: hidden;
  padding: 4px 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
