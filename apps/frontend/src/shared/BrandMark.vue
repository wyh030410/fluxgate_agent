<script setup lang="ts">
import { useId } from "vue";

defineProps({
  size: {
    default: 64
  }
});
const id = useId();
const value = `ts-tile-${id}`;
const value2 = `ts-ink-${id}`;
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    :width="size"
    :height="size"
    role="img"
    aria-label="Fluxgate"
    focusable="false"
  >
    <title>Fluxgate</title>
    <rect width="512" height="512" rx="112" fill="#faf9f5" />
    <rect
      x="2"
      y="2"
      width="508"
      height="508"
      rx="110"
      fill="none"
      stroke="#141413"
      stroke-opacity=".12"
      stroke-width="4"
    />
    <g transform="scale(2)">
      <path d="M50 210 V110 A78 78 0 0 1 206 110 V210 H166 V112 A38 38 0 0 0 90 112 V210 Z" fill="#141413" />
      <rect x="113" y="118" width="30" height="92" rx="15" fill="#c96442" />
    </g>
  </svg>
</template>
