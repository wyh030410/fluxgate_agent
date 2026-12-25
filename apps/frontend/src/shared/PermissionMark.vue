<script setup lang="ts">
// The tile with the pixel object of a permission mode, a kind of request or a rule.
import PixelPermissionIcon from "@/shared/PixelPermissionIcon.vue";

defineProps({
  name: {
    type: String,
    required: true
  },
  // "large" in a header, "small" in a list, "bare" in a line of text
  size: {
    type: String,
    default: 'large'
  }
});
</script>

<template>
  <span class="px-mark" :class="`is-${size}`" aria-hidden="true">
    <PixelPermissionIcon :name="name" />
  </span>
</template>
