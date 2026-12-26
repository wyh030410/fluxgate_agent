<script setup>
// Shown instead of a page that did not load or crashed, and where nothing answers on this computer yet.
import { RotateCwIcon } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import { problemOf } from "@/panels/browser/pageSizes.js";
import BrowserNightSky from "@/panels/browser/BrowserNightSky.vue";

const props = defineProps({
  tab: {}
});
const emit = defineEmits(['retry']);
const { t } = useI18n();
const kind = computed(() => problemOf(props.tab));
const site = computed(() => {
  try {
    return new URL(props.tab.url).host;
  } catch {
    return props.tab.url;
  }
});
const ART = { crashed: 'broken', noServer: 'unplugged', failed: 'broken' };
</script>

<template>
  <div class="wb-problem" role="alert" :data-problem="kind" data-testid="browser-problem">
    <BrowserNightSky />
    <PaneEmpty
      class="wb-problem__text"
      :art="ART[kind]"
      :title="t(`workbench.browser.problem.${kind}.title`, { site })"
      :description="t(`workbench.browser.problem.${kind}.body`, { reason: tab.error?.description ?? '' })"
    >
      <template #action>
        <WbButton size="sm" data-testid="browser-retry" @click="emit('retry')">
          <template #icon>
            <RotateCwIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
          </template>
          {{ t('workbench.browser.retry') }}
        </WbButton>
      </template>
    </PaneEmpty>
  </div>
</template>

<style scoped>
.wb-problem {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden auto;
  position: relative;
}

.wb-problem__text {
  margin: auto;
  overflow-wrap: anywhere;
  padding-bottom: 84px;
  position: relative;
}
</style>
