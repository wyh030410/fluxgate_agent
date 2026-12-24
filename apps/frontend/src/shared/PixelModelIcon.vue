<script setup lang="ts">
// A small item in the pixel style of the composer pet for each Claude family: crown, book, note, leaf.
import { computed } from "vue";
import PixelArt from "@/shared/PixelArt.vue";

const props = defineProps({
  family: {
    default: null
  }
});
const ITEMS = {
  opus: ['#ffc94d', ['.........', '#...#...#', '##.###.##', '#########', '#########', '#o##o##o#', '#########', '.........', '.........'], '#e8553f'],
  fable: ['#b48cff', ['.........', '###...###', '#oo#.#oo#', '#ooo#ooo#', '#ooo#ooo#', '#ooo#ooo#', '####.####', '....#....', '.........'], '#efe6ff'],
  sonnet: ['#ff8fb3', ['...######', '...#oooo#', '...######', '...#....#', '...#....#', '.###..###', '####.####', '.##...##.', '.........'], '#ffd3e0'],
  haiku: ['#7ed491', ['......###', '....####.', '..###o##.', '.###o###.', '.##o####.', '.#o####..', '.o###....', 'o........', '.........'], '#3f8f59']
};
const item = computed(() => {
  const [fill, rows, accent] = ITEMS[props.family] ?? ['#ffc94d', ['.........', '....#....', '....#....', '...###...', '.###o###.', '...###...', '....#....', '....#....', '.........'], '#fff3d1'];
  return {
    rows,
    palette: {
      '#': fill,
      o: accent
    }
  };
});
</script>

<template>
  <PixelArt v-bind="item" />
</template>
