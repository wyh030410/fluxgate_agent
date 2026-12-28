<script setup lang="ts">
import { ExternalLinkIcon, PanelRightIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbDialog from "@/shared/WbDialog.vue";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";

const {
  t
} = useI18n();
const computerUse = useComputerUse();
const computedValue = computed(() => computerUse.store.linkPrompt);
function fn(arg) {
  computerUse.resolveLinkPrompt(arg);
}
function handleUpdateOpen(arg) {
  if (!arg && computedValue.value) {
    fn(null);
  }
}
</script>

<template>
  <WbDialog
    :open="!!computedValue"
    :title="t('workbench.browser.links.title')"
    size="sm"
    :scroll-fade="false"
    :close-label="t('workbench.browser.links.cancel')"
    footer-variant="bare"
    content-class="wb-link-dialog__card"
    data-wb-overlay="true"
    @update:open="handleUpdateOpen"
  >
    <template v-if="computedValue">
      <WbTooltip :text="computedValue?.url ?? ''">
        <p class="wb-link-dialog__url">{{ computedValue?.url }}</p>
      </WbTooltip>
      <div class="wb-link-dialog__choices">
        <button
          type="button"
          class="wb-link-dialog__choice"
          data-testid="link-choice-builtin"
          @click="fn('builtin')"
        >
          <PanelRightIcon :size="18" :stroke-width="1.6" aria-hidden="true" />
          <span>{{ t('workbench.browser.links.builtin') }}</span>
        </button>
        <button
          type="button"
          class="wb-link-dialog__choice"
          data-testid="link-choice-system"
          @click="fn('system')"
        >
          <ExternalLinkIcon :size="18" :stroke-width="1.6" aria-hidden="true" />
          <span>{{ t('workbench.browser.links.system') }}</span>
        </button>
      </div>
      <p class="wb-link-dialog__note">{{ t('workbench.browser.links.note', { key: isMac() ? '⌘' : 'Ctrl' }) }}</p>
    </template>
    <template #footer>
      <WbButton variant="ghost" size="sm" @click="fn(null)">{{ t('workbench.browser.links.cancel') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-link-dialog__url {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  font: var(--wb-text-xs,12px) var(--font-mono,ui-monospace,monospace);
  margin: 0 0 14px;
  overflow: hidden;
  padding: 6px 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-link-dialog__choices {
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr 1fr;
}

.wb-link-dialog__choice {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg,10px);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-0);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 8px;
  outline: none;
  padding: 14px 10px;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),border-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-link-dialog__choice:hover {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-link-dialog__choice:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-link-dialog__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.5;
  margin: 12px 0 0;
}

@media (prefers-reduced-motion:reduce) {
  .wb-link-dialog__choice {
    transition: none;
  }
}

:global(html.lite) {
  box-shadow: none;
  transition: none;
}

@media (max-width:420px) {
  .wb-link-dialog__choices {
    grid-template-columns: 1fr;
  }
}
</style>
