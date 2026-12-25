<script setup lang="ts">
import { unref } from "vue";
import { useRouter } from "vue-router";
import { useGlobalShortcutHost } from "@/shared/lib/globalShortcut.js";
import { fn_aP } from "@/shared/lib/router.js";
import AppSidebar from "@/sidebar/AppSidebar.vue";
import TopStrip from "@/layouts/default/TopStrip.vue";

const isChildWindow = typeof window < 'u' && fn_aP(window.location.search);
if (!isChildWindow) useGlobalShortcutHost(useRouter());
</script>

<template>
  <div class="sh-shell" :class="{ 'is-child-window': isChildWindow }">
    <AppSidebar v-if="!isChildWindow" />
    <div class="sh-main">
      <TopStrip />
      <main class="sh-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.sh-shell {
  isolation: isolate;
  width: 100%;
}

.sh-main,
.sh-shell {
  background: var(--sh-bg-page);
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sh-main {
  min-width: 0;
}

.sh-content,
.sh-main {
  flex: 1;
  flex-direction: column;
}

.sh-content {
  display: flex;
  min-height: 0;
  overflow: hidden;
}
</style>
