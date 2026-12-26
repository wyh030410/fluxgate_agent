<script setup lang="ts">
// Images of a tool result (a screenshot, an image that was read): small pictures that open large, can be copied and saved.
import { CopyIcon, DownloadIcon } from "lucide-vue-next";
import { onBeforeUnmount, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_Js as release, fn_jr as load } from "@/workbench/lib/attachments.js";
import WorkbenchImageLightbox from "@/workbench/WorkbenchImageLightbox.vue";

const props = defineProps<{ images: any[]; /** Pictures that are the answer, not a step. */ large?: boolean }>();
const emit = defineEmits<{ missing: [attachmentId: string] }>();
const { t } = useI18n();
const toast = useAnchoredToast();
const sources = reactive<Record<string, string>>({});
const opened = ref<{ src: string; alt: string } | null>(null);
const controller = new AbortController();
watch(() => props.images, (images) => {
  for (const { attachmentId } of images) {
    if (sources[attachmentId] !== undefined) continue;
    sources[attachmentId] = "";
    load(attachmentId, controller.signal).then((src: string | null) => {
      if (controller.signal.aborted) release(src); else if (src) sources[attachmentId] = src; else emit("missing", attachmentId);
    });
  }
}, { immediate: true });
onBeforeUnmount(() => {
  controller.abort();
  Object.values(sources).forEach((src) => release(src));
});
const label = (index: number) => props.images[index]?.label ?? t("workbenchChat.message.toolImage", { n: index + 1 });

async function copy(src: string, event: Event) {
  const button = event.currentTarget as HTMLElement;
  try {
    // The clipboard takes PNG only.
    const image = new Image(), canvas = document.createElement("canvas");
    image.src = src;
    await image.decode();
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d")!.drawImage(image, 0, 0);
    const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no image"))), "image/png"));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    toast.show(button, t("workbenchChat.message.imageCopied"), { duration: 1500 });
  } catch {
    toast.show(button, t("workbenchChat.message.imageCopyFailed"));
  }
}
function save(src: string, name: string) {
  const link = document.createElement("a");
  link.href = src;
  link.download = name;
  link.click();
}
</script>

<template>
  <div class="wb-tool-images" :class="{ 'is-large': large }" data-testid="workbench-tool-images">
    <template v-for="(image, index) in images" :key="image.attachmentId">
      <figure v-if="sources[image.attachmentId]" class="wb-tool-image">
        <button type="button" class="wb-tool-image__open" :aria-label="t('workbenchChat.message.openImage', { name: label(index) })" data-testid="workbench-tool-image" @click="opened = { src: sources[image.attachmentId], alt: label(index) }">
          <img :src="sources[image.attachmentId]" :alt="label(index)">
        </button>
        <figcaption class="wb-tool-image__actions">
          <WbTooltip :text="t('workbenchChat.message.copyImage')">
            <WbButton variant="ghost" size="icon-xs" :aria-label="t('workbenchChat.message.copyImage')" data-testid="workbench-tool-image-copy" @click="copy(sources[image.attachmentId], $event)">
              <CopyIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbenchChat.message.saveImage')">
            <WbButton variant="ghost" size="icon-xs" :aria-label="t('workbenchChat.message.saveImage')" data-testid="workbench-tool-image-save" @click="save(sources[image.attachmentId], image.name)">
              <DownloadIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
        </figcaption>
      </figure>
    </template>
    <WorkbenchImageLightbox :open="!!opened" :src="opened?.src ?? ''" :alt="opened?.alt ?? ''" @close="opened = null" />
  </div>
</template>

<style scoped>
.wb-tool-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-tool-images:empty {
  display: none;
}

.wb-tool-image {
  margin: 0;
  max-width: 100%;
  position: relative;
}

.wb-tool-image__open {
  background: var(--wb-code-bg, var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md, 8px);
  cursor: zoom-in;
  display: block;
  max-width: 100%;
  overflow: hidden;
  padding: 0;
}

.wb-tool-image__open:hover {
  border-color: var(--wb-border-hover);
}

.wb-tool-image__open:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-tool-image__open img {
  display: block;
  max-height: 240px;
  max-width: min(100%, 420px);
  min-height: 24px;
  object-fit: contain;
}

.is-large .wb-tool-image__open img {
  max-height: 480px;
  max-width: 100%;
}

.wb-tool-image__actions {
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md, 8px);
  display: flex;
  gap: 2px;
  opacity: 0;
  position: absolute;
  right: 6px;
  top: 6px;
}

.wb-tool-image:hover .wb-tool-image__actions,
.wb-tool-image__actions:focus-within {
  opacity: 1;
}

@media (hover: none) {
  .wb-tool-image__actions {
    opacity: 1;
  }
}
</style>
