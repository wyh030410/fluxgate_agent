<script setup>
// What an empty panel shows: a small pixel object between two stars, with a line about what will be here.
import { computed } from "vue";
import PixelArt from "@/shared/PixelArt.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import { PANE_ART } from "@/workbench/lib/paneArt.js";

const props = defineProps({
  art: {
    type: String,
    required: true
  },
  title: {},
  description: {}
});
const drawing = computed(() => PANE_ART[props.art] ?? PANE_ART.window);
</script>

<template>
  <WbEmpty class="wb-pane-art" variant="compact" :title="title" :description="description">
    <template #icon>
      <span class="wb-pane-art__star" />
      <PixelArt v-bind="drawing" :style="{ width: `${drawing.rows[0].length * 4}px`, height: `${drawing.rows.length * 4}px` }" />
      <span class="wb-pane-art__star is-second" />
    </template>
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
    <template v-if="$slots.action" #action><slot name="action" /></template>
  </WbEmpty>
</template>

<style>
.wb-pane-art .wb-empty__icon-box {
  background: none;
  border: 0;
  box-shadow: none;
  height: auto;
  margin-bottom: 6px;
  padding: 6px 26px;
  width: auto;
}

.wb-pane-art .wb-empty__icon-box:before {
  display: none;
}

.wb-pane-art .wb-empty__title {
  color: var(--wb-fg-1);
  font-weight: 500;
}

/* A star of single pixels. */
.wb-pane-art__star {
  animation: wb-pixel-twinkle 3.2s steps(1) infinite;
  background: #fff6d8;
  box-shadow: 3px 0 #e9a274,-3px 0 #e9a274,0 3px #e9a274,0 -3px #e9a274;
  height: 3px;
  left: 8px;
  position: absolute;
  top: 10px;
  width: 3px;
}

.wb-pane-art__star.is-second {
  animation-delay: -1.7s;
  background: #ff8fb3;
  box-shadow: none;
  left: auto;
  right: 9px;
  top: 24px;
}

@keyframes wb-pixel-twinkle {
  0%,to {
    opacity: 1;
  }
  55% {
    opacity: .35;
  }
  70% {
    opacity: .8;
  }
}

html.lite .wb-pane-art__star {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-pane-art__star {
    animation: none;
  }
}
</style>
