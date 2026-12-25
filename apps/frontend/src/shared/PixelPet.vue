<script lang="ts">
let standing = 0;
/** While one stands in a page the one beside the chat box is hidden (styles/pixel-pet.css). */
function count(change) {
  standing += change;
  document.body.classList.toggle('has-page-pet', standing > 0);
}
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";

// The composer pet standing in a page. Moods and accessories are in styles/pixel-pet.css.
onMounted(() => count(1));
onBeforeUnmount(() => count(-1));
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
