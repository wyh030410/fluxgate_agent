<script setup lang="ts">
// The composer pet standing in a page. Moods and accessories are in styles/pixel-pet.css.
defineProps({
  mood: {
    type: String,
    default: 'idle'
  },
  wears: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div class="wb-pixel-pet" :class="[`is-pet-${mood}`, wears && `wears-${wears}`]" aria-hidden="true" />
</template>
