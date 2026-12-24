<script setup lang="ts">
// What the transcript shows while an answer is being made: a pixel spark that opens and closes, a word that changes
// now and then, and the time since the question. The words for screen readers are in the transcript's status line.
import { computed, onBeforeUnmount, ref } from "vue";
import { useI18n } from "vue-i18n";
import PixelArt from "@/shared/PixelArt.vue";

const WORDS = 10;
const WORD_MS = 6000;
const FRAME_MS = 150;
// The frame that stands still when motion is not wanted.
const STILL = 3;
// Shorter answers need no clock.
const CLOCK_AFTER = 3;
const PALETTE = { '#': '#e9a274', o: '#ffe3b8' };
const FRAMES = [
  ['.........', '.........', '.........', '....#....', '...#o#...', '....#....', '.........', '.........', '.........'],
  ['.........', '.........', '....#....', '....#....', '..##o##..', '....#....', '....#....', '.........', '.........'],
  ['.........', '....#....', '....#....', '...#o#...', '.##ooo##.', '...#o#...', '....#....', '....#....', '.........'],
  ['....#....', '....#....', '..#.#.#..', '...#o#...', '####o####', '...#o#...', '..#.#.#..', '....#....', '....#....'],
  ['....#....', '.#..#..#.', '..#.#.#..', '...ooo...', '###ooo###', '...ooo...', '..#.#.#..', '.#..#..#.', '....#....'],
  ['.........', '.#..#..#.', '..#...#..', '....o....', '.#.ooo.#.', '....o....', '..#...#..', '.#..#..#.', '.........']
];

const props = defineProps({
  // Takes the place of the changing words, e.g. while an approval is awaited.
  label: {
    default: null
  },
  since: {
    default: null
  },
  // A moment to count down to instead of the time since the question (the next attempt after a failed request).
  until: {
    default: null
  }
});
const {
  t
} = useI18n();
const began = Date.now();
const now = ref(began);
const first = Math.floor(Math.random() * WORDS);
const timer = setInterval(() => {
  now.value = Date.now();
}, 1000);
const frame = ref(STILL);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lite');
const mover = still ? null : setInterval(() => {
  frame.value = (frame.value + 1) % FRAMES.length;
}, FRAME_MS);
onBeforeUnmount(() => {
  clearInterval(timer);
  clearInterval(mover);
});
const word = computed(() => props.label || t(`workbenchChat.working.word${(first + Math.floor((now.value - began) / WORD_MS)) % WORDS}`));
const clock = computed(() => {
  if (props.until !== null) {
    const left = Math.ceil((props.until - now.value) / 1000);
    return left > 0 ? t('workbenchMsg.retry.soon', {
      s: left
    }) : t('workbenchMsg.retry.now');
  }
  const start = Date.parse(props.since ?? '');
  const seconds = Math.floor((now.value - (Number.isFinite(start) ? start : began)) / 1000);
  if (seconds < CLOCK_AFTER) return '';
  return seconds < 60 ? t('workbenchChat.working.seconds', {
    s: seconds
  }) : t('workbenchChat.working.minutes', {
    m: Math.floor(seconds / 60),
    s: seconds % 60
  });
});
</script>

<template>
  <span class="wb-spark" :class="{ 'is-waiting': label }">
    <PixelArt :rows="FRAMES[frame]" :palette="PALETTE" />
    <span :key="word" class="wb-spark__word">{{ word }}</span>
    <span v-if="clock" class="wb-spark__clock">{{ clock }}</span>
  </span>
</template>

<style scoped>
.wb-spark {
  align-items: center;
  display: inline-flex;
  gap: 9px;
  min-width: 0;
}

.wb-spark__word {
  animation: wb-spark-shine 2.2s linear infinite;
  background: linear-gradient(100deg,var(--wb-fg-3) 35%,#ffe3b8 50%,var(--wb-fg-3) 65%) 100% 0/300% 100%;
  background-clip: text;
  color: transparent;
}

.wb-spark__clock {
  color: var(--wb-fg-3);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  opacity: .75;
}

.wb-spark.is-waiting .wb-spark__word {
  animation: none;
  background: none;
  color: var(--wb-fg-3);
}

@keyframes wb-spark-shine {
  0% {
    background-position: 100% 0;
  }

  to {
    background-position: 0 0;
  }
}

html.lite .wb-spark__word {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-spark__word {
    animation: none;
  }
}
</style>
