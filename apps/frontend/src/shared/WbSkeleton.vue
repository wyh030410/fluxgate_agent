<script setup lang="ts">
import { computed } from "vue";

defineOptions({
  name: 'WbSkeleton',
  inheritAttrs: false
});
const props = defineProps({
  width: {
    default: undefined
  },
  height: {
    default: undefined
  },
  rounded: {
    default: 'sm'
  }
});
const style = computed(() => ({
  ...(props.width ? {
    width: props.width
  } : {}),
  ...(props.height ? {
    height: props.height
  } : {})
}));
</script>

<template>
  <div
    class="wb-skeleton"
    :class="`wb-skeleton--${rounded}`"
    :style="style"
    aria-hidden="true"
    data-slot="skeleton"
    v-bind="$attrs"
  />
</template>

<style>
.wb-skeleton {
  --wb-skeleton-highlight: hsla(0,0%,100%,.72);
  animation: wb-skeleton-sweep 2s linear -1s infinite;
  background-attachment: fixed;
  background-color: var(--wb-bg-subtle);
  background-image: linear-gradient(120deg,transparent 40%,var(--wb-skeleton-highlight) 50%,transparent 60%);
  background-position: 0 0;
  background-size: 200% 100%;
  border-radius: var(--wb-radius-sm,6px);
  display: block;
  min-height: 16px;
}

:root[data-theme=dark] .wb-skeleton,
[data-theme=dark] .wb-skeleton {
  --wb-skeleton-highlight: hsla(0,0%,100%,.06);
  background-color: var(--wb-bg-active);
}

.wb-skeleton--sm {
  border-radius: var(--wb-radius-sm,6px);
}

.wb-skeleton--md {
  border-radius: var(--wb-radius-md,8px);
}

.wb-skeleton--lg {
  border-radius: var(--wb-radius-lg,12px);
}

.wb-skeleton--full {
  border-radius: var(--wb-radius-pill,9999px);
}

@keyframes wb-skeleton-sweep {
  to {
    background-position: -200% 0;
  }
}

html.lite .wb-skeleton {
  animation: none !important;
  background-image: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-skeleton {
    animation: none !important;
    background-image: none;
  }
}
</style>
