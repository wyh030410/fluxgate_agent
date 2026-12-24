<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

// A pixel sun in the corner of the start page: beams of light, specks of dust in them and a few drifting petals.
// Drawn like the snow (SnowFall.vue): one pixel here is CELL screen pixels, the same size as the pet's pixels.
const CELL = 2;
const FRAME_MS = 66;
const RADIUS = 17;
const AREA_PER_MOTE = 11000;
const PETALS = 9;
// Beams from the sun to the lower left: where they meet the bottom (share of the width), width there, strength.
const BEAMS = [[0.78, 0.09, 0.07], [0.56, 0.13, 0.055], [0.3, 0.1, 0.06], [0.06, 0.15, 0.045]];
const FACE = [[-6, -2, 2, 3], [4, -2, 2, 3], [-2, 4, 1, 1], [-1, 5, 2, 1], [1, 4, 1, 1]];
const CHEEKS = [[-9, 3, 3, 1], [6, 3, 3, 1]];

const canvas = ref(null);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motes = [];
let petals = [];
let width = 0;
let height = 0;
let frame = 0;
let last = 0;
let time = 0;
let observer = null;

const still = () => reducedMotion.matches || document.documentElement.classList.contains('lite');
const sun = () => ({ x: width - 62, y: 52 });

const newMote = () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  size: Math.random() < 0.25 ? 2 : 1,
  speed: 2 + Math.random() * 4,
  phase: Math.random() * Math.PI * 2
});
const newPetal = () => ({
  x: Math.random() * width * 1.2,
  y: Math.random() * height,
  speed: 7 + Math.random() * 6,
  phase: Math.random() * Math.PI * 2
});

function drawDisc(context, x, y, radius) {
  for (let row = -radius; row < radius; row++) {
    const half = Math.round(Math.sqrt(radius ** 2 - (row + 0.5) ** 2));
    context.fillRect(x - half, y + row, half * 2, 1);
  }
}

function drawBeams(context, { x, y }) {
  context.fillStyle = '#ffd28a';
  BEAMS.forEach(([end, spread, strength], index) => {
    const alpha = strength * (0.75 + 0.25 * Math.sin(time * 0.5 + index * 1.7));
    // In steps, weaker towards the ground.
    for (let row = y; row < height; row += 2) {
      const share = (row - y) / (height - y);
      const half = Math.max(1, spread * width * share / 2);
      const middle = x + (end * width - x) * share;
      context.globalAlpha = alpha * (1 - Math.floor(share * 8) / 9);
      context.fillRect(Math.round(middle - half), row, Math.round(half * 2), 2);
    }
  });
}

function drawSun(context, { x, y }) {
  context.fillStyle = '#ffb45e';
  for (const [grow, alpha] of [[30, 0.05], [20, 0.07], [11, 0.1]]) {
    context.globalAlpha = alpha;
    drawDisc(context, x, y, RADIUS + grow + Math.round(Math.sin(time * 0.8)));
  }
  // Twelve rays, long and short in turn; they swap every now and then.
  context.globalAlpha = 1;
  context.fillStyle = '#ffc861';
  const swap = Math.floor(time / 0.9) % 2;
  for (let ray = 0; ray < 12; ray++) {
    const angle = ray * Math.PI / 6;
    const length = ray % 2 === swap ? 9 : 5;
    for (let step = 0; step < length; step++) {
      const size = step < length - 3 ? 3 : 2;
      const reach = RADIUS + 5 + step;
      context.fillRect(Math.round(x + Math.cos(angle) * reach - size / 2), Math.round(y + Math.sin(angle) * reach - size / 2), size, size);
    }
  }
  context.fillStyle = '#f0a03c';
  drawDisc(context, x, y, RADIUS + 1);
  context.fillStyle = '#ffd35c';
  drawDisc(context, x, y, RADIUS);
  context.fillStyle = '#ffe9a0';
  drawDisc(context, x - 3, y - 4, RADIUS - 6);
  context.fillStyle = '#7a3b1c';
  const blink = time % 5 > 4.8;
  FACE.forEach(([dx, dy, w, h], index) => {
    if (blink && index < 2) context.fillRect(x + dx, y + dy + 2, w, 1);
    else context.fillRect(x + dx, y + dy, w, h);
  });
  context.fillStyle = '#f58a6a';
  for (const [dx, dy, w, h] of CHEEKS) context.fillRect(x + dx, y + dy, w, h);
}

function draw() {
  const context = canvas.value?.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, width, height);
  const centre = sun();
  drawBeams(context, centre);
  context.fillStyle = '#ffe2a6';
  for (const mote of motes) {
    context.globalAlpha = 0.15 + 0.4 * (0.5 + 0.5 * Math.sin(mote.phase * 2));
    context.fillRect(Math.round(mote.x + Math.sin(mote.phase) * 3), Math.round(mote.y), mote.size, mote.size);
  }
  for (const petal of petals) {
    const x = Math.round(petal.x + Math.sin(petal.phase) * 5);
    const y = Math.round(petal.y);
    const flat = Math.sin(petal.phase * 1.6) > 0;
    context.globalAlpha = 0.75;
    context.fillStyle = '#ef7a4a';
    context.fillRect(x, y, flat ? 4 : 2, flat ? 2 : 3);
    context.fillStyle = '#ffb48a';
    context.fillRect(x + 1, y, 1, 1);
  }
  drawSun(context, centre);
}

function resize() {
  const element = canvas.value;
  if (!element) return;
  const nextWidth = Math.ceil(element.clientWidth / CELL);
  const nextHeight = Math.ceil(element.clientHeight / CELL);
  if (!nextWidth || !nextHeight) return;
  for (const item of [...motes, ...petals]) {
    item.x *= nextWidth / width;
    item.y *= nextHeight / height;
  }
  width = element.width = nextWidth;
  height = element.height = nextHeight;
  const count = Math.min(120, Math.round(width * height * CELL * CELL / AREA_PER_MOTE));
  motes.length = Math.min(motes.length, count);
  while (motes.length < count) motes.push(newMote());
  while (petals.length < PETALS) petals.push(newPetal());
  draw();
}

function tick(now) {
  frame = requestAnimationFrame(tick);
  const elapsed = now - last;
  if (elapsed < FRAME_MS) return;
  last = now;
  // Nothing moves for people who turned motion off.
  if (still()) return;
  const seconds = Math.min(elapsed, 200) / 1000;
  time += seconds;
  for (const mote of motes) {
    mote.y -= mote.speed * seconds;
    mote.phase += seconds * 0.6;
    if (mote.y < -2) Object.assign(mote, newMote(), { y: height + 2 });
  }
  for (const petal of petals) {
    petal.y += petal.speed * seconds;
    petal.x -= petal.speed * 0.8 * seconds;
    petal.phase += seconds * 1.4;
    if (petal.y > height || petal.x < -8) Object.assign(petal, newPetal(), { y: -4 });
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
  <canvas ref="canvas" class="wb-sun" aria-hidden="true" data-testid="workbench-sun" />
</template>

<style>
.wb-sun {
  height: 100%;
  image-rendering: pixelated;
  inset: 0;
  pointer-events: none;
  position: absolute;
  width: 100%;
}
</style>
