<script setup lang="ts">
import { onMounted } from "vue";
import { fn_Ud, fn_bn } from "@/vendor/nuxt.js";
import { fn_account, openSettings } from "@/shared/lib/settingsDialogState.js";

const value = fn_Ud();
const value2 = fn_bn();
onMounted(() => {
  const value3 = fn_account('/settings', value.query?.tab) ?? 'general';
  openSettings(value3);
  value2.replace('/');
});
</script>

<template>
  <div class="settings-route-shim" aria-hidden="true" />
</template>
