<script setup>
// The small pixel drawing of a panel, for its tab.
import { computed } from "vue";
import PixelArt from "@/shared/PixelArt.vue";
import { PANEL_ICONS } from "@/workbench/lib/paneArt.js";

const props = defineProps({
  name: {
    type: String,
    required: true
  }
});
const item = computed(() => {
  const [fill, accent, rows] = PANEL_ICONS[props.name] ?? PANEL_ICONS.files;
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
  <PixelArt v-bind="item" class="wb-panel-pixel" />
</template>

<style>
/* Two pixels for each cell of the 9 x 9 drawing. */
.wb-pixel-item.wb-panel-pixel {
  height: 18px;
  width: 18px;
}
</style>
