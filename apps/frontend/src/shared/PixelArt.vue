<script setup lang="ts">
// A small drawing given as rows of characters: "." is empty, any other character is a colour of the palette.
import { computed } from "vue";

const props = defineProps({
  rows: {
    type: Array,
    required: true
  },
  palette: {
    type: Object,
    required: true
  }
});
const cells = computed(() => props.rows.flatMap((row, y) => [...row].flatMap((cell, x) => cell === '.' ? [] : [{
  x,
  y,
  fill: props.palette[cell]
}])));
</script>

<template>
  <svg class="wb-pixel-item" :viewBox="`0 0 ${rows[0].length} ${rows.length}`" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true">
    <rect v-for="cell in cells" :key="`${cell.x}-${cell.y}`" :x="cell.x" :y="cell.y" width="1" height="1" :fill="cell.fill" />
  </svg>
</template>

<style>
.wb-pixel-item {
  flex-shrink: 0;
}
</style>
