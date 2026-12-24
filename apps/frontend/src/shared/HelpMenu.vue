<script setup lang="ts">
import { CompassIcon, HeadphonesIcon, HelpCircleIcon, InfoIcon, NetworkIcon, PanelsTopLeftIcon, RefreshCwIcon, StethoscopeIcon } from "lucide-vue-next";
import { ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenu from "@/shared/WbMenu.vue";

const emit = defineEmits(['select', 'replayTour']);
const {
  t
} = useI18n();
const open2 = ref(false);
const list = [{
  page: 'about',
  icon: InfoIcon
}, {
  page: 'updates',
  icon: RefreshCwIcon
}, {
  page: 'troubleshoot',
  icon: StethoscopeIcon
}, {
  page: 'network',
  icon: NetworkIcon
}, {
  page: 'support',
  icon: HeadphonesIcon
}, {
  page: 'layout',
  icon: PanelsTopLeftIcon
}];
function fn(arg) {
  if (open2.value) {
    open2.value = false;
    emit('select', arg);
  }
}
function handleSelect() {
  if (open2.value) {
    open2.value = false;
    emit('replayTour');
  }
}
</script>

<template>
  <div class="wb-help-menu">
    <WbMenu v-model:open="open2" side="top" align="start" :aria-label="t('workbench.help.title')">
      <WbMenuItem
        v-for="item in list"
        :key="item.page"
        :data-testid="`help-menu-${item.page}`"
        @select="fn(item.page)"
        @click="fn(item.page)"
      ><template #icon>
          <component :is="item.icon" :size="16" :stroke-width="1.75" class="wb-menu-icon" />
        </template> {{ t(`workbench.help.pages.${item.page}`) }}</WbMenuItem>
      <WbMenuSeparator />
      <WbMenuItem data-testid="help-menu-tour" @select="handleSelect" @click="handleSelect"><template #icon>
          <CompassIcon :size="16" :stroke-width="1.75" class="wb-menu-icon" />
        </template> {{ t('workbenchCollab.tour.replayMenu') }}</WbMenuItem>
      <template #trigger>
        <button
          type="button"
          class="wb-btn wb-btn--ghost wb-btn--size-sm wb-help-trigger"
          data-testid="help-menu-trigger"
        >
          <span class="wb-btn__content">
            <HelpCircleIcon :size="16" :stroke-width="1.75" />
            <span>{{ t('workbench.help.title') }}</span>
          </span>
        </button>
      </template>
    </WbMenu>
  </div>
</template>

<style scoped>
.wb-help-menu {
  display: inline-flex;
  width: 100%;
}

.wb-help-trigger {
  color: var(--wb-fg-2);
  justify-content: flex-start;
  width: 100%;
}

.wb-help-trigger:hover {
  color: var(--wb-fg-0);
}
</style>
