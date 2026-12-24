<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

// Pixel snow behind the start page. One snow pixel is CELL screen pixels, the same size as the pet's pixels.
const CELL = 2;
const FRAME_MS = 50;
const AREA_PER_FLAKE = 3200;
const MAX_FLAKES = 600;
// The further away, the smaller, slower and paler. Shapes are [x, y, width, height] in snow pixels.
const KINDS = [
  { share: 0.62, speed: 11, alpha: 0.45, shape: [[0, 0, 1, 1]] },
  { share: 0.28, speed: 18, alpha: 0.65, shape: [[0, 0, 2, 2]] },
  { share: 0.1, speed: 26, alpha: 0.9, shape: [[1, 0, 1, 3], [0, 1, 3, 1]] }
];

const canvas = ref(null);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let flakes = [];
let width = 0;
let height = 0;
let frame = 0;
let last = 0;
let observer = null;

function newFlake() {
  let pick = Math.random();
  const kind = KINDS.find(entry => (pick -= entry.share) < 0) ?? KINDS[0];
  return {
    kind,
    x: Math.random() * width,
    y: Math.random() * height,
    speed: kind.speed * (0.75 + Math.random() * 0.5),
    sway: 1 + Math.random() * 3,
    phase: Math.random() * Math.PI * 2
  };
}

function draw() {
  const context = canvas.value?.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, width, height);
  context.fillStyle = getComputedStyle(canvas.value).color;
  for (const flake of flakes) {
    const x = Math.round(flake.x + Math.sin(flake.phase) * flake.sway);
    const y = Math.round(flake.y);
    context.globalAlpha = flake.kind.alpha;
    for (const [dx, dy, w, h] of flake.kind.shape) context.fillRect(x + dx, y + dy, w, h);
  }
}

function resize() {
  const element = canvas.value;
  if (!element) return;
  const nextWidth = Math.ceil(element.clientWidth / CELL);
  const nextHeight = Math.ceil(element.clientHeight / CELL);
  if (!nextWidth || !nextHeight) return;
  // Keep the flakes where they are, relative to the page, while the window is resized.
  for (const flake of flakes) {
    flake.x *= nextWidth / width;
    flake.y *= nextHeight / height;
  }
  width = element.width = nextWidth;
  height = element.height = nextHeight;
  const count = Math.min(MAX_FLAKES, Math.round(width * height * CELL * CELL / AREA_PER_FLAKE));
  flakes.length = Math.min(flakes.length, count);
  while (flakes.length < count) flakes.push(newFlake());
  draw();
}

function tick(now) {
  frame = requestAnimationFrame(tick);
  const elapsed = now - last;
  if (elapsed < FRAME_MS) return;
  last = now;
  // Snow lies still for people who turned motion off.
  if (reducedMotion.matches || document.documentElement.classList.contains('lite')) return;
  const seconds = Math.min(elapsed, 200) / 1000;
  for (const flake of flakes) {
    flake.y += flake.speed * seconds;
    flake.phase += seconds * 0.9;
    if (flake.y > height) {
      flake.y = -3;
      flake.x = Math.random() * width;
    }
  }
  draw();
}

onMounted(() => {
  resize();
  observer = new ResizeObserver(resize);
  observer.observe(canvas.value);
  frame = requestAnimationFrame(tick);
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  observer?.disconnect();
});
</script>

<template>
  <canvas ref="canvas" class="wb-snow" aria-hidden="true" data-testid="workbench-snow" />
</template>

<style>
.wb-snow {
  /* bluish on the light page, where white would not show */
  color: #8fa9c9;
  height: 100%;
  image-rendering: pixelated;
  inset: 0;
  pointer-events: none;
  position: absolute;
  width: 100%;
}

.wb-snow-leave-active {
  transition: opacity .5s;
}

.wb-snow-leave-to {
  opacity: 0;
}

[data-theme=dark] .wb-snow {
  color: #fff;
}
</style>
