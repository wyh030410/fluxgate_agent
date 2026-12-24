<script setup lang="ts">
import { computed, onMounted, ref, unref, watch } from "vue";
import { studioDesktop } from "@/shared/lib/theme.js";
import { studioToken } from "@/shared/lib/api.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_hSe, fn_workbenchSupport } from "@/shared/lib/guideAndTour.js";
import HelpMenu from "@/shared/HelpMenu.vue";
import WorkbenchHelpDialog from "@/shared/WorkbenchHelpDialog.vue";
import SupportDialog from "@/shared/SupportDialog.vue";

const props = defineProps({
  initialPage: {},
  menu: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['close']);
const workbenchHost = useWorkbenchHost();
const value = fn_hSe();
const bridge = studioDesktop();
const page = ref(props.initialPage ?? 'about');
const open2 = ref(!!props.initialPage);
const open3 = ref(false);
const state4 = ref({
  disabled: true,
  reason: 'unavailable'
});
const identityKey = computed(() => JSON.stringify([workbenchHost.accountId.value, workbenchHost.settings.value?.machine['auth.mode']]));
const host = fn_workbenchSupport({
  bridge,
  apiToken: () => studioToken() ?? '',
  updatePolicy: () => state4.value,
  revealLogs: typeof window < 'u' ? window.studioDesktop?.workbench?.revealLogs : undefined,
  openFluxgateSupport: async () => {
    open3.value = true;
  }
});
function handleSelect(value2) {
  page.value = value2;
  open2.value = true;
}
function handleReplayTour() {
  value.replay(workbenchHost.accountId.value);
}
function handleClose() {
  open2.value = false;
  emit('close');
}
watch(() => props.initialPage, arg => {
  if (arg) {
    handleSelect(arg);
  }
});
onMounted(async () => {
  if (bridge) try {
    const updateState = await bridge.getUpdateState();
    state4.value = updateState.disabled ? {
      disabled: true,
      reason: 'unavailable'
    } : {
      disabled: false
    };
  } catch {}
});
</script>

<template>
  <HelpMenu v-if="menu" @select="handleSelect" @replay-tour="handleReplayTour" />
  <WorkbenchHelpDialog :open="open2" :page="page" :host="host" :identity-key="identityKey" @close="handleClose" />
  <SupportDialog v-if="open3" :open="open3" @close="open3 = false" />
</template>
