<script setup lang="ts">
// A pixel pet beside the chat box. It only shows what the page already says in words, so it is
// hidden from screen readers. composer-pet.png holds the drawing: one row per mood in the order of
// MOODS, four frames of 60 x 74 pixels each, shown at twice their size.
import { computed, onBeforeUnmount, ref, watch } from "vue";
import sprites from "@/workbench/composer-pet.png";

const MOODS = ['idle', 'typing', 'work', 'alert', 'happy', 'sad', 'sleep', 'love', 'tea', 'twirl'];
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
      :style="{ backgroundImage: `url(${sprites})`, backgroundPositionY: `${MOODS.indexOf(mood) * -148}px` }"
      data-testid="composer-pet"
      :data-mood="mood"
    />
    <div class="wb-pet__touch" @mousedown.prevent @click="poke" />
  </div>
</template>

<style scoped>
/* Takes width only: the pet stands on the bottom edge of the composer, whatever rows that has. */
.wb-pet {
  height: 0;
  width: 122px;
}

.wb-pet__sprite,
.wb-pet__touch {
  bottom: 0;
  position: absolute;
  right: 0;
}

.wb-pet__sprite {
  animation: wb-pet-frames .8s steps(4) infinite;
  background-size: 480px 1480px;
  height: 148px;
  image-rendering: pixelated;
  pointer-events: none;
  width: 120px;
}

/* The figure without the empty edge above it. */
.wb-pet__touch {
  cursor: pointer;
  height: 126px;
  right: 6px;
  width: 104px;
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
  to { background-position-x: -480px; }
}

/* Breathes slowly and blinks once. */
@keyframes wb-pet-idle {
  0% { background-position-x: 0; }
  45% { background-position-x: -120px; }
  86% { background-position-x: -240px; }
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
