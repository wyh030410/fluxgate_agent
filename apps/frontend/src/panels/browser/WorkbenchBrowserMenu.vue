<script setup lang="ts">
import { EllipsisVerticalIcon, ExternalLinkIcon, ShieldCheckIcon, Trash2Icon } from "lucide-vue-next";
import { ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbMenuLabel from "@/shared/WbMenuLabel.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import { PAGE_SIZES } from "@/panels/browser/pageSizes.js";

defineProps({
  settings: {},
  remote: {
    type: Boolean
  },
  canOpenExternally: {
    type: Boolean
  },
  /** The page width in use, null for one that Claude chose; undefined without a page. */
  size: {
    default: undefined
  }
});
const emit = defineEmits(['action']);
const {
  t
} = useI18n();
const open = ref(false);
function fn(arg) {
  open.value = false;
  emit('action', arg);
}
</script>

<template>
  <WbTooltip :text="t('workbench.browser.menu.label')">
    <span class="wb-browser-menu-anchor">
      <WbMenu
        v-model:open="open"
        align="end"
        side="bottom"
        :side-offset="4"
        content-class="wb-browser-menu-content"
      >
        <template v-if="size !== undefined">
          <WbMenuLabel>{{ t('workbench.browser.size.label') }}</WbMenuLabel>
          <WbMenuRadioGroup :model-value="size ?? ''" @update:model-value="fn(`size:${$event}`)">
            <WbMenuRadioItem v-for="item in PAGE_SIZES" :key="item.id" :value="item.id">{{ t(`workbench.browser.size.${item.id}`) }}</WbMenuRadioItem>
          </WbMenuRadioGroup>
          <WbMenuSeparator />
        </template>
        <WbMenuCheckboxItem
          :checked="settings.keepCookies &amp;&amp; !remote"
          :disabled="remote"
          @select="fn('keep-cookies')"
        >
          <span class="wb-browser-menu__item-copy">
            <span>{{ t('workbench.browser.menu.keepCookies') }}</span>
            <span class="wb-browser-menu__hint">{{ remote ? t('workbench.browser.menu.keepCookiesRemote') : t('workbench.browser.menu.keepCookiesHint') }}</span>
          </span>
        </WbMenuCheckboxItem>
        <WbMenuCheckboxItem :checked="settings.openLinksIn === 'builtin'" @select="fn('builtin-links')">{{ t('workbench.browser.menu.builtinLinks') }}</WbMenuCheckboxItem>
        <WbMenuSeparator />
        <WbMenuItem :disabled="!canOpenExternally" @select="fn('open-external')"><template #icon>
            <ExternalLinkIcon :size="14" :stroke-width="1.75" />
          </template>
          <span class="wb-browser-menu__item-copy">
            <span>{{ t('workbench.browser.menu.openExternal') }}</span>
            <span v-if="!canOpenExternally" class="wb-browser-menu__hint">{{ t('workbench.browser.menu.openExternalNoPage') }}</span>
          </span></WbMenuItem>
        <WbMenuItem @select="fn('sites')"><template #icon>
            <ShieldCheckIcon :size="14" :stroke-width="1.75" />
          </template> {{ t('workbench.browser.menu.sites') }}</WbMenuItem>
        <WbMenuItem destructive="" @select="fn('clear-data')"><template #icon>
            <Trash2Icon :size="14" :stroke-width="1.75" />
          </template> {{ t('workbench.browser.menu.clearData') }}</WbMenuItem>
        <template #trigger>
          <button
            type="button"
            class="wb-browser__icon"
            :aria-label="t('workbench.browser.menu.label')"
            data-testid="browser-more-menu"
          >
            <EllipsisVerticalIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </template>
      </WbMenu>
    </span>
  </WbTooltip>
</template>

<style scoped>
.wb-browser-menu-anchor,
.wb-browser__icon {
  align-items: center;
  display: inline-flex;
}

.wb-browser__icon {
  background: transparent;
  border-radius: var(--wb-radius-sm,6px);
  border: 0;
  color: var(--wb-fg-2);
  cursor: pointer;
  flex: none;
  height: 32px;
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 32px;
}

.wb-browser__icon:hover,
.wb-browser__icon[data-state=open] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-browser__icon:active {
  background: var(--wb-bg-active);
}

.wb-browser__icon:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-browser-menu__item-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-browser-menu__hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.35;
  max-width: 230px;
  white-space: normal;
}

@media (prefers-reduced-motion:reduce) {
  .wb-browser__icon {
    transition: none;
  }
}
</style>
