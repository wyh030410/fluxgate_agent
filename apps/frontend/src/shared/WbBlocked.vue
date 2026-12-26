<script setup lang="ts">
// Around a button that cannot be pressed yet: pointing at it says what is missing.
import WbTooltip from "@/shared/WbTooltip.vue";

defineProps({
  /** What is missing; empty when the button can be pressed. */
  reason: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <WbTooltip :text="reason" :disabled="!reason" side="top">
    <span class="wb-blocked"><slot /></span>
  </WbTooltip>
</template>

<style scoped>
.wb-blocked {
  display: inline-flex;
}
</style>
