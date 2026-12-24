<script setup lang="ts">
import AppSidebar from "@/sidebar/AppSidebar.vue";
</script>

<template>
  <div class="studio-shell">
    <AppSidebar />
    <div class="studio-fullscreen">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.studio-shell {
  width: 100%;
}

.studio-fullscreen,
.studio-shell {
  background: var(--bg-base);
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.studio-fullscreen {
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
</style>
