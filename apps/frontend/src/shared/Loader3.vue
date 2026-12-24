<script setup lang="ts">
import { unref } from "vue";

defineProps({
  visible: {
    type: Boolean
  }
});
const value = Array(12).fill(0);
</script>

<template>
  <div class="sonner-loading-wrapper" :data-visible="visible">
    <div class="sonner-spinner">
      <div v-for="item in value" :key="`spinner-bar-${item}`" class="sonner-loading-bar" />
    </div>
  </div>
</template>
