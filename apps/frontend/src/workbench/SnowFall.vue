<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { createSnowPile } from "@/workbench/lib/snowPile.js";

// Pixel snow behind the start page. One snow pixel is CELL screen pixels, the same size as the pet's pixels.
const CELL = 2;
const FRAME_MS = 50;
const AREA_PER_FLAKE = 3200;
const MAX_FLAKES = 600;
// The further away, the smaller, slower and paler. The furthest falls behind the chat box, the rest onto it. Shapes are [x, y, width, height] in snow pixels.
const KINDS = [
  { share: 0.62, speed: 11, alpha: 0.45, behind: true, shape: [[0, 0, 1, 1]] },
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
// Snow stays lying on the chat box, and the mouse can roll balls out of it.
const props = defineProps({
  ground: {
    type: String,
    default: '.wb-composer__box'
  }
});
const PILE_ALPHA = 0.92;
const SPECKS = [[0.2, 0.55], [1.7, 0.7], [2.9, 0.4], [4.1, 0.72], [5.2, 0.5]];
const pile = createSnowPile();
let ground = null;
let mouse = null;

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

const still = () => reducedMotion.matches || document.documentElement.classList.contains('lite');

/** Where the top edge of the chat box is, in snow pixels. It moves while a longer message is typed. */
function measure() {
  if (!ground?.element.isConnected) {
    const element = canvas.value?.parentElement?.querySelector(props.ground);
    ground = element ? { element } : null;
  }
  if (!ground) return;
  const page = canvas.value.getBoundingClientRect();
  const box = ground.element.getBoundingClientRect();
  ground.left = Math.round((box.left - page.left) / CELL);
  ground.top = Math.round((box.top - page.top) / CELL);
  ground.width = Math.round(box.width / CELL);
  ground.radius ??= (Number.parseFloat(getComputedStyle(ground.element).borderTopLeftRadius) || 0) / CELL;
  pile.resize(ground.width);
}

/** How far the rounded corner of the box lies below its top edge. */
function cornerDrop(x) {
  const inside = Math.min(x, ground.width - 1 - x);
  return inside >= ground.radius ? 0 : ground.radius - Math.sqrt(ground.radius ** 2 - (ground.radius - inside) ** 2);
}

function drawPile(context) {
  context.globalAlpha = PILE_ALPHA;
  for (let x = 0; x < ground.width; x++) {
    const height = Math.round(pile.heightAt(x));
    if (height > 0) context.fillRect(ground.left + x, ground.top - height, 1, height + Math.round(cornerDrop(x)));
  }
}

function drawBall(context, ball) {
  const radius = Math.round(ball.radius);
  const x = Math.round(ground.left + ball.x);
  const y = Math.round(ground.top - ball.radius + ball.drop);
  context.globalAlpha = 1;
  for (let row = -radius; row < radius; row++) {
    const half = Math.round(Math.sqrt(radius ** 2 - (row + 0.5) ** 2));
    context.fillRect(x - half, y + row, half * 2, 1);
  }
  // Shade on the underside, and specks that show how it turns.
  const colour = context.fillStyle;
  context.fillStyle = '#b9c4d2';
  for (let row = Math.ceil(radius * 0.5); row < radius; row++) {
    const half = Math.round(Math.sqrt(radius ** 2 - (row + 0.5) ** 2));
    const lit = Math.round(Math.sqrt(Math.max(0, radius ** 2 - (row + 0.5 + radius * 0.35) ** 2)));
    if (half > lit) {
      context.fillRect(x - half, y + row, half - lit, 1);
      context.fillRect(x + lit, y + row, half - lit, 1);
    }
  }
  if (radius >= 5) {
    for (const [angle, distance] of SPECKS) {
      context.fillRect(Math.round(x + Math.cos(angle + ball.angle) * distance * radius), Math.round(y + Math.sin(angle + ball.angle) * distance * radius), 1, 1);
    }
  }
  context.fillStyle = colour;
}

function onPointerMove(event) {
  const element = canvas.value;
  if (!element || !ground || event.pointerType === 'touch' || still()) return;
  const page = element.getBoundingClientRect();
  const next = { x: (event.clientX - page.left) / CELL - ground.left, height: ground.top - (event.clientY - page.top) / CELL, at: event.timeStamp };
  // After a pause the mouse starts afresh instead of sweeping everything in between.
  if (mouse && next.at - mouse.at < 120) pile.push(mouse.x, next.x, next.height, (next.at - mouse.at) / 1000);
  mouse = next;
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
  if (!ground) return;
  drawPile(context);
  for (const ball of pile.balls) drawBall(context, ball);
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
  // Falling snow needs few pictures; a rolling ball should follow the mouse closely.
  if (elapsed < (pile.moving ? 0 : FRAME_MS)) return;
  last = now;
  // Snow lies still for people who turned motion off.
  if (still()) return;
  measure();
  const seconds = Math.min(elapsed, 200) / 1000;
  for (const flake of flakes) {
    flake.y += flake.speed * seconds;
    flake.phase += seconds * 0.9;
    const x = ground ? flake.x - ground.left : -1;
    const landed = ground && !flake.kind.behind && x >= 0 && x < ground.width && flake.y >= ground.top - pile.heightAt(x) && flake.y < ground.top + 6;
    if (landed) pile.land(x, flake.kind.shape.reduce((sum, [, , w, h]) => sum + w * h, 0));
    if (landed || flake.y > height) {
      flake.y = -3;
      flake.x = Math.random() * width;
    }
  }
  if (ground) pile.step(seconds, height - ground.top + 30);
  draw();
}

onMounted(() => {
  measure();
  resize();
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  observer = new ResizeObserver(resize);
  observer.observe(canvas.value);
  frame = requestAnimationFrame(tick);
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  window.removeEventListener('pointermove', onPointerMove);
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
