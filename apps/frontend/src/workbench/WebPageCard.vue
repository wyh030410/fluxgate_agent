<script setup lang="ts">
// A website Claude opened: the top of the page as a picture, its title and where it is now. Texts of the page are text only.
import { CopyIcon, EllipsisIcon, ExternalLinkIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import BrowserNightSky from "@/panels/browser/BrowserNightSky.vue";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import PixelArt from "@/shared/PixelArt.vue";
import WbButton from "@/shared/WbButton.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import { fn_Js as release, fn_jr as load } from "@/workbench/lib/attachments.js";
import { hostOf } from "@/workbench/lib/pageCards.js";
import { PANE_ART } from "@/workbench/lib/paneArt.js";

const props = defineProps<{
  page: { url: string; title: string | null; image: { attachmentId: string } | null };
  /** "open": a tab of the browser panel has it, "closed": none has, null: not known. */
  state: "open" | "closed" | null;
  available: boolean;
  /** What the browser answered; `error` says why the page did not open. */
  show: (page: any) => Promise<{ ok: boolean; error?: string }>;
  openExternal: (url: string) => Promise<any>;
}>();
const { t } = useI18n();
const toast = useAnchoredToast();
const actions = useTemplateRef<HTMLElement>("actions");
const menuOpen = ref(false), busy = ref(false), src = ref<string | null>(null), missing = ref(false);
const host = computed(() => hostOf(props.page.url));
const title = computed(() => props.page.title || host.value);
const where = computed(() => props.state ? t(`workbenchChat.webPage.state.${props.state}`, { host: host.value }) : host.value);

let controller: AbortController | null = null;
watch(() => props.page.image?.attachmentId, async (id) => {
  controller?.abort();
  release(src.value);
  src.value = null;
  missing.value = false;
  if (!id) return;
  const { signal } = controller = new AbortController(), url = await load(id, signal);
  if (signal.aborted) return release(url);
  src.value = url;
  missing.value = !url;
}, { immediate: true });
onBeforeUnmount(() => {
  controller?.abort();
  release(src.value);
});

async function open() {
  if (busy.value) return;
  busy.value = true;
  try {
    const shown = await props.show(props.page);
    if (!shown.ok) toast.show(actions.value, t(`workbenchChat.webPage.${{ LIMIT_REACHED: "tooManyTabs", DISABLED: "browserOff" }[shown.error ?? ""] ?? "failed"}`));
  } finally {
    busy.value = false;
  }
}
async function external() {
  if (!(await props.openExternal(props.page.url))?.ok) toast.show(actions.value, t("workbenchChat.webPage.failed"));
}
async function copy() {
  try {
    await navigator.clipboard.writeText(props.page.url);
    toast.show(actions.value, t("workbenchChat.webPage.copied"));
  } catch {
    toast.show(actions.value, t("workbenchChat.webPage.copyFailed"));
  }
}
</script>

<template>
  <section class="wb-page-card" :aria-label="t('workbenchChat.webPage.label', { title })" data-testid="web-page-card" :data-state="state ?? 'unknown'">
    <!-- For the mouse; the button below does the same by keyboard. -->
    <div class="wb-page-card__picture" :class="{ 'is-drawn': !page.image || missing, 'is-link': available }" @click="available && open()">
      <img v-if="src" :src="src" alt="" draggable="false" data-testid="web-page-card-picture">
      <template v-else-if="!page.image || missing">
        <BrowserNightSky sky-only />
        <PixelArt v-bind="PANE_ART.window" class="wb-page-card__art" />
      </template>
    </div>
    <div class="wb-page-card__foot">
      <div class="wb-page-card__names">
        <span class="wb-page-card__title" :title="title" data-testid="web-page-card-title">{{ title }}</span>
        <span class="wb-page-card__where" :title="page.url" data-testid="web-page-card-where">{{ where }}</span>
      </div>
      <div ref="actions" class="wb-page-card__actions">
        <WbButton v-if="available" variant="secondary" size="lg" :disabled="busy" data-testid="web-page-card-open" @click="open">{{ t('workbenchChat.webPage.open') }}</WbButton>
        <WbMenu v-model:open="menuOpen" align="end" content-class="wb-page-card-menu">
          <template #trigger>
            <button type="button" class="wb-page-card__more" :aria-label="t('workbenchChat.webPage.more')" data-testid="web-page-card-more">
              <EllipsisIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </template>
          <WbMenuItem v-if="available" data-testid="web-page-card-external" @select="external">
            <template #icon><ExternalLinkIcon :size="15" :stroke-width="1.75" /></template>
            {{ t('workbenchChat.webPage.external') }}
          </WbMenuItem>
          <WbMenuItem data-testid="web-page-card-copy" @select="copy">
            <template #icon><CopyIcon :size="15" :stroke-width="1.75" /></template>
            {{ t('workbenchChat.webPage.copy') }}
          </WbMenuItem>
        </WbMenu>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wb-page-card {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control, var(--wb-border));
  border-radius: var(--wb-radius-lg, 12px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  overflow: hidden;
  width: 100%;
}

.wb-page-card__picture {
  aspect-ratio: 865 / 315;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  overflow: hidden;
  position: relative;
}

.wb-page-card__picture.is-link {
  cursor: pointer;
}

.wb-page-card__picture img {
  display: block;
  height: 100%;
  object-fit: cover;
  object-position: top;
  width: 100%;
}

.wb-page-card__picture.is-drawn {
  align-items: center;
  aspect-ratio: auto;
  display: flex;
  height: 104px;
  justify-content: center;
}

.wb-page-card__art {
  height: 52px;
  position: relative;
  width: 84px;
}

.wb-page-card__foot {
  align-items: center;
  display: flex;
  gap: 16px;
  padding: 12px 12px 12px 18px;
}

.wb-page-card__names {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-page-card__title,
.wb-page-card__where {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-page-card__title {
  color: var(--wb-fg-0);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.45;
}

.wb-page-card__where {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm, 13px);
  line-height: 1.45;
}

.wb-page-card__actions {
  align-items: center;
  display: flex;
  flex: none;
  gap: 6px;
}

.wb-page-card__more {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md, 8px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  height: 36px;
  justify-content: center;
  outline: none;
  padding: 0;
  width: 36px;
}

.wb-page-card__more:hover,
.wb-page-card__more[data-state=open] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-page-card__more:focus-visible {
  box-shadow: var(--wb-ring);
}
</style>

<style>
.wb-page-card-menu .wb-menu-item {
  min-height: 34px;
}
</style>
