<script setup lang="ts">
import { unref } from "vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WorkbenchBrowserExtensionSection from "@/shared/WorkbenchBrowserExtensionSection.vue";

const workbenchHost = useWorkbenchHost();
const desktop = typeof window > 'u' ? null : window.studioDesktop?.workbench?.extension ?? null;
async function fn(type, arg = {}) {
  const value = await workbenchHost.command({
    type,
    ...arg
  });
  if (!value.ok) throw new Error(value.error.message);
  return value.data;
}
const api2 = {
  status: () => workbenchHost.api.get('/chrome/status'),
  createPairing: () => fn('chrome.pairing.create'),
  cancelPairing: offerId => fn('chrome.pairing.cancel', {
    offerId
  }),
  removeClient: clientIdToRemove => fn('chrome.client.remove', {
    clientIdToRemove
  }),
  revokeTab: tab => fn('chrome.tab.revoke', {
    tab
  })
};
</script>

<template>
  <div class="wb-browser-extension-block">
    <WorkbenchBrowserExtensionSection :api="api2" :desktop="desktop" />
  </div>
</template>

<style scoped>
.wb-browser-extension-block {
  margin-top: 40px;
}
</style>
