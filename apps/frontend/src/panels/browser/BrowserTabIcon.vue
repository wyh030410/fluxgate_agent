<script setup lang="ts">
// What stands before the name of a web page in its tab: the icon of the page, or that it loads or failed.
import { GlobeIcon, TriangleAlertIcon } from "lucide-vue-next";
import WbSpinner from "@/shared/WbSpinner.vue";

defineOptions({ inheritAttrs: false });
defineProps({
  tab: {}
});
</script>

<template>
  <WbSpinner v-if="tab?.loading" :size="16" class="wb-browser-tab-icon" />
  <TriangleAlertIcon v-else-if="tab?.error || tab?.crashed" :size="16" :stroke-width="1.75" class="wb-browser-tab-icon is-error" aria-hidden="true" />
  <img v-else-if="tab?.favicon" class="wb-browser-tab-icon" :src="tab.favicon" alt="" data-testid="browser-tab-icon">
  <GlobeIcon v-else :size="16" :stroke-width="1.75" class="wb-browser-tab-icon" aria-hidden="true" />
</template>

<style>
.wb-browser-tab-icon {
  flex: none;
  height: 16px;
  object-fit: contain;
  width: 16px;
}

.wb-browser-tab-icon.is-error {
  color: var(--wb-danger);
}
</style>
