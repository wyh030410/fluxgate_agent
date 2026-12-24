<script setup lang="ts">
import LibrarySection from "@/settings/library/LibrarySection.vue";

defineProps({
  projectId: {}
});
defineEmits(['changed']);
</script>

<template>
  <LibrarySection kind="agent" :project-id="projectId" @changed="$emit('changed')" />
</template>
