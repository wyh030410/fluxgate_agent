<script setup lang="ts">
import { unref } from "vue";
import { fn_AP2 } from "@/shared/lib/theme.js";
import { fn_Xl2 } from "@/sidebar/lib/projectCards.js";
import WorkbenchTopBar from "@/layouts/default/WorkbenchTopBar.vue";
import { panelsAbove } from "@/workbench/lib/topRow.js";

const {
  isRailCollapsed
} = fn_Xl2();
const {
  mode
} = fn_AP2();
</script>

<template>
  <header class="sh-topstrip app-drag" :class="{ 'is-rail-collapsed': isRailCollapsed, 'is-code': mode === 'code' }" :style="panelsAbove ? { paddingRight: `${panelsAbove}px` } : undefined" data-testid="top-strip">
    <WorkbenchTopBar v-if="mode === 'code'" />
  </header>
</template>

<style scoped>
.sh-topstrip {
  align-items: center;
  background: var(--sh-bg-page);
  border: none;
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-3);
  height: var(--titlebar-h,48px);
  min-height: var(--titlebar-h,48px);
  padding-left: var(--sp-3);
  padding-right: calc(var(--sp-3) + var(--titlebar-controls-w, 0px));
  position: relative;
  z-index: 10;
}

/* The line under the top row lies on the first pixel below it: the row itself is as high as the buttons of the window. */
.sh-topstrip.is-code:after {
  background: var(--wb-border);
  content: "";
  height: 1px;
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
  top: 100%;
}

.sh-topstrip.is-rail-collapsed {
  padding-left: calc(var(--sp-3) + max(0px,var(--titlebar-controls-left, 0px) - var(--sh-sidebar-collapsed-w, 52px)));
}

/* A window of its own has no sidebar beside it. */
.sh-shell.is-child-window .sh-topstrip {
  padding-left: calc(var(--sp-3) + var(--titlebar-controls-left, 0px));
}
</style>

<style>
html[data-wb-mode=code] {
  background: var(--wb-bg-canvas);
}
</style>
