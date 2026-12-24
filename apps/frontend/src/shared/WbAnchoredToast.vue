<script setup lang="ts">
import { unref } from "vue";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";

defineOptions({
  inheritAttrs: false
});
defineProps({
  portalTo: {
    default: 'body'
  }
});
const {
  entries
} = useAnchoredToast();
function fn(arg) {
  const value = typeof arg.anchor?.getBoundingClientRect == 'function' ? arg.anchor.getBoundingClientRect() : {
      top: 0,
      left: 0,
      bottom: 0,
      width: 0
    },
    value2 = typeof window < 'u' ? window.innerWidth : 1440,
    value3 = typeof window < 'u' ? window.innerHeight : 900,
    value4 = Math.max(12, Math.min(value2 - 12, value.left + value.width / 2));
  if (arg.side === 'bottom' || value.top < 44) {
    const value6 = Math.min(value3 - 36, value.bottom + arg.sideOffset);
    return {
      left: `${value4}px`,
      top: `${value6}px`,
      transform: 'translate(-50%, 0)'
    };
  }
  const value5 = Math.max(8, value.top - arg.sideOffset);
  return {
    left: `${value4}px`,
    top: `${value5}px`,
    transform: 'translate(-50%, -100%)'
  };
}
</script>

<template>
  <Teleport :to="portalTo">
    <div
      v-for="entry2 in entries"
      :key="entry2.id"
      v-bind="$attrs"
      class="wb-anchored-toast"
      :style="fn(entry2)"
      :data-testid="entry2.testId"
      :data-side="entry2.side"
      role="status"
      aria-live="polite"
      data-slot="anchored-toast"
      data-wb-overlay="true"
    >
      <span class="wb-anchored-toast-title">{{ entry2.message }}</span>
    </div>
  </Teleport>
</template>
