<script setup>
// The night behind the pages of the browser itself: stars, hills, a house and trees of single pixels. Decoration only.
import { useId } from "vue";
import PixelArt from "@/shared/PixelArt.vue";
import { SCENERY, hills } from "@/workbench/lib/paneArt.js";

defineProps({
  /** Without the ground, behind a page that is smaller than the panel. */
  skyOnly: {
    type: Boolean
  }
});
const id = useId();
const CELL = 3, WIDTH = 240, BACK = 26, FRONT = 13;
const back = hills(WIDTH, BACK, [[13, 2, 0.1], [7, 5, 0.4], [3, 9, 0]]);
const front = hills(WIDTH, FRONT, [[6, 3, 0.65], [3, 7, 0.2]]);
// left and top in percent, colour, seconds of its rhythm (0: still), big
const STARS = [[13, 31, 1, 4.1, 1], [28, 46, 2, 5.3], [43, 24, 0, 3.7], [61, 24, 0, 4.6], [74, 38, 0, 0], [93, 29, 1, 0, 1], [9, 55, 0, 5.1], [90, 52, 0, 4.4], [47, 58, 1, 0]];
// Behind texts: only beside them (left in percent of the edge there, below 0 from the right), and above them in a high panel.
const EDGE = [[34, 7, 0, 0], [72, 19, 1, 4.1, 1], [18, 32, 0, 0], [58, 43, 2, 5.3], [30, 56, 0, 5.1], [-26, 6, 2, 3.9, 1], [-70, 30, 0, 0], [-22, 39, 1, 4.4], [-60, 50, 0, 3.7], [-30, 61, 2, 0]];
const TOP = [[22, 5, 1, 0], [30, 11, 0, 4.6], [43, 7, 0, 0], [55, 4, 2, 5.9, 1], [66, 10, 1, 0]];
const side = 'max(20px, 50% - 224px)';
const placeOf = left => left < 0 ? { right: `calc(${side} * ${-left / 100})` } : { left: `calc(${side} * ${left / 100})` };
const COLORS = ['#fff6d8', '#e9a274', '#ff8fb3'];
</script>

<template>
  <div class="wb-night" aria-hidden="true">
    <span
      v-for="([left, top, color, rhythm, big], i) in skyOnly ? STARS : [...EDGE, ...TOP]"
      :key="i"
      class="wb-night__star"
      :class="{ 'is-big': big, 'is-top': !skyOnly && i >= EDGE.length }"
      :style="{ ...(skyOnly || i >= EDGE.length ? { left: `${left}%` } : placeOf(left)), top: `${top}%`, background: COLORS[color], color: COLORS[color], animationDuration: `${rhythm}s`, animationDelay: `-${i % 4}s` }"
    />
    <template v-if="!skyOnly">
      <PixelArt v-bind="SCENERY.moon" class="wb-night__moon" />
      <span class="wb-night__falling" />
      <div class="wb-night__ground">
        <svg class="wb-night__hills" width="100%" :height="BACK * CELL" shape-rendering="crispEdges">
          <defs>
            <pattern :id="`${id}-b`" patternUnits="userSpaceOnUse" :width="WIDTH * CELL" :height="BACK * CELL">
              <path :d="back" :transform="`scale(${CELL})`" fill="#35261e" />
            </pattern>
            <pattern :id="`${id}-f`" patternUnits="userSpaceOnUse" :width="WIDTH * CELL" :height="BACK * CELL">
              <path :d="front" :transform="`translate(0 ${(BACK - FRONT) * CELL}) scale(${CELL})`" fill="#463226" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" :fill="`url(#${id}-b)`" />
          <rect width="100%" height="100%" :fill="`url(#${id}-f)`" />
        </svg>
        <PixelArt v-bind="SCENERY.tree" class="wb-night__tree" />
        <PixelArt v-bind="SCENERY.house" class="wb-night__house" />
        <PixelArt v-bind="SCENERY.tree" class="wb-night__tree is-second" />
        <PixelArt v-bind="SCENERY.tree" class="wb-night__tree is-third" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.wb-night {
  background: linear-gradient(#1a1412 0 22%,#1c1613 22% 38%,#1f1815 38% 53%,#221a16 53% 67%,#251c18 67% 80%,#281e19 80%);
  container-type: size;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  position: absolute;
}

.wb-night__star {
  animation: wb-night-twinkle 4s steps(1) infinite;
  height: 2px;
  position: absolute;
  width: 2px;
}

.wb-night__star.is-big {
  box-shadow: 2px 0,-2px 0,0 2px,0 -2px;
}

@container (max-height: 640px) {
  .wb-night__star.is-top {
    display: none;
  }
}

.wb-night__moon {
  height: 48px;
  position: absolute;
  right: 13%;
  top: 9%;
  width: 48px;
}

.wb-night__ground {
  bottom: 0;
  height: 84px;
  left: 0;
  position: absolute;
  right: 0;
}

.wb-night__hills {
  bottom: 6px;
  left: 0;
  position: absolute;
}

/* The same ground as in the settings and the account menu. */
.wb-night__ground::after {
  background: repeating-linear-gradient(90deg,#8a5a3c 0 9px,#744a31 9px 18px);
  bottom: 0;
  content: "";
  height: 6px;
  left: 0;
  position: absolute;
  right: 0;
}

.wb-night__house,
.wb-night__tree {
  bottom: 6px;
  position: absolute;
}

.wb-night__house {
  height: 33px;
  left: 9%;
  width: 45px;
}

.wb-night__tree {
  height: 36px;
  left: calc(9% - 26px);
  width: 27px;
}

.wb-night__tree.is-second {
  left: auto;
  right: 11%;
}

.wb-night__tree.is-third {
  height: 24px;
  left: auto;
  right: calc(11% - 20px);
  width: 18px;
}

.wb-night__falling {
  animation: wb-night-fall 14s linear infinite;
  background: linear-gradient(90deg,transparent,#fff6d8);
  height: 2px;
  left: 0;
  opacity: 0;
  position: absolute;
  top: 0;
  width: 34px;
}

/* A low panel has no room for the moon, then for the ground. */
@container (max-height: 420px) {
  .wb-night__moon {
    display: none;
  }
}

@container (max-height: 300px) {
  .wb-night__ground {
    display: none;
  }
}

@keyframes wb-night-twinkle {
  0%,to {
    opacity: .9;
  }
  45% {
    opacity: .3;
  }
  60% {
    opacity: .65;
  }
}

@keyframes wb-night-fall {
  0%,92% {
    opacity: 0;
    transform: translate(70cqw,4cqh) rotate(152deg);
  }
  93% {
    opacity: .9;
  }
  97%,to {
    opacity: 0;
    transform: translate(38cqw,calc(4cqh + 17cqw)) rotate(152deg);
  }
}

:global(html.lite) .wb-night__star,
:global(html.lite) .wb-night__falling {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-night__falling,
  .wb-night__star {
    animation: none;
  }
}
</style>
