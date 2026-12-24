<script setup lang="ts">
// The pet at night above every settings page, with a line about the page. Only decoration: hidden from screen readers.
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import PixelPet from "@/shared/PixelPet.vue";

const props = defineProps({
  section: {
    type: String,
    required: true
  }
});
const {
  t
} = useI18n();
// mood and, for some pages, what she wears
const POSES = {
  billing: ['tea'],
  usage: ['work'],
  appearance: ['twirl', 'beret'],
  assistant: ['happy', 'cat'],
  features: ['happy', 'witch'],
  notifications: ['alert'],
  privacy: ['typing'],
  wellbeing: ['tea', 'cat'],
  plugins: ['happy'],
  code: ['work', 'phones'],
  workbench: ['work'],
  desktop: ['sleep'],
  styles: ['idle', 'beret'],
  storage: ['work'],
  about: ['love']
};
const poked = ref(false);
let timer = null;
const pose = computed(() => {
  const [mood = 'idle', wears = ''] = POSES[props.section.replace(/^wb-/, '')] ?? [];
  return {
    mood: poked.value ? 'love' : mood,
    wears
  };
});
function rest() {
  clearTimeout(timer);
  poked.value = false;
}
function poke() {
  rest();
  poked.value = true;
  timer = setTimeout(rest, 2000);
}
watch(() => props.section, rest);
onBeforeUnmount(rest);
</script>

<template>
  <div class="px-banner" aria-hidden="true" data-testid="settings-pet-banner">
    <PixelPet v-bind="pose" class="px-banner__pet" @mousedown.prevent @click="poke" />
    <p class="px-bubble">{{ t(`wbSettings.petSays.${section}`) }}</p>
  </div>
</template>

<style>
.px-banner {
  align-items: center;
  background: linear-gradient(#241a17 0 45%,#2e211b 45% 75%,#3a2920 75%);
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  height: 116px;
  margin: 0 auto 22px;
  max-width: 760px;
  border-radius: 14px;
  overflow: hidden;
  padding: 0 20px 4px;
  position: relative;
  width: 100%;
}

/* stars and a moon of single pixels, then the ground */
.px-banner::before {
  background: #fff6d8;
  box-shadow: 60px 14px #e9a274,130px -6px #fff6d8,190px 22px #ff8fb3,240px 2px #fff6d8,-90px 8px #fff6d8,-150px -4px #e9a274,300px 12px #fff6d8,350px -4px #e9a274;
  content: "";
  height: 3px;
  left: 52%;
  position: absolute;
  top: 16px;
  width: 3px;
}

.px-banner::after {
  background: repeating-linear-gradient(90deg,#8a5a3c 0 9px,#744a31 9px 18px);
  bottom: 0;
  content: "";
  height: 6px;
  left: 0;
  position: absolute;
  right: 0;
}

.px-banner__pet {
  align-self: flex-end;
  cursor: pointer;
}

.px-banner .px-bubble {
  z-index: 1;
}
</style>
