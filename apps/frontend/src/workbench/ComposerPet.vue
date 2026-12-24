<script setup lang="ts">
// A pixel pet beside the chat box. It only shows what the page already says in words, so it is
// hidden from screen readers. composer-pet.png holds the drawing: one row per mood in the order of
// MOODS, four frames of 60 x 90 pixels each, shown at 1.75 times their size; then the same rows again for
// each accessory in the order of WEARS.
import { computed, onBeforeUnmount, ref, watch } from "vue";
import sprites from "@/workbench/composer-pet.png";

const MOODS = ['idle', 'typing', 'work', 'alert', 'happy', 'sad', 'sleep', 'love', 'tea', 'twirl'];
const WEARS = ['', 'santa', 'straw', 'beret', 'witch', 'cat', 'phones'];
// What the weather on the start page calls for, and what she may put on by herself, one visit in CHANGE.
const WEATHER = { snow: 'santa', sun: 'straw' };
const OWN = ['beret', 'witch', 'cat', 'phones'];
const CHANGE = 4;
const TEA_AFTER = 20_000;
const SLEEP_AFTER = 60_000;
// An answer that ended longer ago is history that has only now been loaded.
const FRESH = 10_000;

const props = defineProps({
  // Changes with the session, so that switching sessions is not taken for a finished answer.
  sessionKey: {
    type: String,
    default: ''
  },
  // null while the session loads, else idle | running | needs_you | error | stopped
  status: {
    default: 'idle'
  },
  turnId: {
    default: null
  },
  endedAt: {
    default: null
  },
  text: {
    type: String,
    default: ''
  },
  // "snow" or "sun" on the start page
  weather: {
    type: String,
    default: ''
  }
});

// What the pet does of its own accord (typing, happy, love, twirl, tea, sleep); shown over what the status says.
const reaction = ref(null);
let timers = [];

function later(action, delay) {
  timers.push(setTimeout(action, delay));
}
function react(name, duration) {
  timers.forEach(clearTimeout);
  timers = [];
  reaction.value = name;
  later(rest, duration);
}
function rest() {
  timers.forEach(clearTimeout);
  timers = [];
  reaction.value = null;
  later(() => {
    if (props.status !== 'error') reaction.value = 'tea';
  }, TEA_AFTER);
  later(() => {
    reaction.value = null;
  }, TEA_AFTER + 8000);
  later(() => {
    reaction.value = 'sleep';
  }, SLEEP_AFTER);
}

let pokes = 0;
function poke() {
  if (pokes++ % 2) react('twirl', 1920);
  else react('love', 2000);
}

const mood = computed(() => {
  if (props.status === 'needs_you') return 'alert';
  if (props.status === 'running') return ['love', 'twirl'].includes(reaction.value) ? reaction.value : 'work';
  if (reaction.value) return reaction.value;
  return props.status === 'error' ? 'sad' : 'idle';
});

const wears = ref('');
function dress() {
  if (WEATHER[props.weather] && Math.random() < 0.5) wears.value = WEATHER[props.weather];
  else wears.value = Math.random() * CHANGE < 1 ? OWN[Math.floor(Math.random() * OWN.length)] : '';
}
dress();
const row = computed(() => WEARS.indexOf(wears.value) * MOODS.length + MOODS.indexOf(mood.value));

let seenKey = null;
let seenTurn = null;
watch(() => [props.sessionKey, props.status, props.turnId], ([key, status, turnId]) => {
  if (status === null) return;
  const sameSession = key === seenKey;
  const finished = sameSession && turnId !== null && turnId !== seenTurn;
  // Still running: the turn counts once the session has come to rest.
  if (sameSession && (status === 'running' || status === 'needs_you')) {
    rest();
    return;
  }
  // Another session: she may put on something else.
  if (seenKey !== null && !sameSession) dress();
  seenKey = key;
  seenTurn = turnId;
  if (finished && status === 'idle' && Date.now() - Date.parse(props.endedAt) < FRESH) {
    react('happy', 2560);
  } else {
    rest();
  }
}, {
  immediate: true
});
watch(() => props.text, () => {
  if (reaction.value !== 'happy') react('typing', 1500);
});
onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
  <div class="wb-pet" aria-hidden="true">
    <div
      class="wb-pet__sprite"
      :class="`is-${mood}`"
      :style="{ backgroundImage: `url(${sprites})`, backgroundPositionY: `${row * -157.5}px` }"
      data-testid="composer-pet"
      :data-mood="mood"
      :data-wears="wears"
    />
    <div class="wb-pet__touch" @mousedown.prevent @click="poke" />
  </div>
</template>

<style scoped>
/* Takes width only: the pet stands on the bottom edge of the composer, whatever rows that has. */
.wb-pet {
  height: 0;
  width: 107px;
}

.wb-pet__sprite,
.wb-pet__touch {
  bottom: 0;
  position: absolute;
  right: 0;
}

.wb-pet__sprite {
  animation: wb-pet-frames .8s steps(4) infinite;
  background-size: 420px 11025px;
  height: 157.5px;
  image-rendering: pixelated;
  pointer-events: none;
  width: 105px;
}

/* The figure without the empty edge above it. */
.wb-pet__touch {
  cursor: pointer;
  height: 110px;
  right: 5px;
  width: 92px;
}

.wb-pet__sprite.is-idle {
  animation: wb-pet-idle 4s step-end infinite;
}

.wb-pet__sprite.is-typing {
  animation-duration: 1.4s;
}

.wb-pet__sprite.is-work {
  animation-duration: 1.8s;
}

.wb-pet__sprite.is-happy {
  animation-duration: .64s;
}

.wb-pet__sprite.is-sad,
.wb-pet__sprite.is-love {
  animation-duration: 1.6s;
}

.wb-pet__sprite.is-sleep,
.wb-pet__sprite.is-tea {
  animation-duration: 4s;
}

.wb-pet__sprite.is-twirl {
  animation-duration: .64s;
}

@keyframes wb-pet-frames {
  to { background-position-x: -420px; }
}

/* Breathes slowly and blinks once. */
@keyframes wb-pet-idle {
  0% { background-position-x: 0; }
  45% { background-position-x: -105px; }
  86% { background-position-x: -210px; }
  92% { background-position-x: 0; }
}

:global(html.lite .wb-pet__sprite) {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-pet__sprite {
    animation: none !important;
  }
}

@container (max-width:599px) {
  .wb-pet {
    display: none;
  }
}
</style>
