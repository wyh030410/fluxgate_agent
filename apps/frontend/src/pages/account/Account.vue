<script setup lang="ts">
import { onMounted } from "vue";
import { fn_bn } from "@/vendor/nuxt.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";

const value = fn_bn();
onMounted(() => {
  openSettings('usage');
  value.replace('/');
});
</script>

<template>
  <div class="account-route-shim" aria-hidden="true" />
</template>
