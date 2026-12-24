<script lang="ts">
import { computed } from "vue";
import WbTooltip from "@/shared/WbTooltip.vue";

function fn_lE(arg, arg2) {
  return arg === 'running' ? 'running' : arg === 'needs_you' ? 'warn' : arg === 'error' ? 'error' : arg === 'resolved' || arg === 'idle' && arg2 === 'end_turn' ? 'done' : 'muted';
}
</script>

<script setup lang="ts">
const props = defineProps({
  status: {},
  lastStopReason: {},
  label: {}
});
const computedValue = computed(() => fn_lE(props.status, props.lastStopReason));
</script>

<template>
  <WbTooltip :text="label" :disabled="!label">
    <span
      class="wb-side-dot"
      :class="`is-${computedValue}`"
      :data-status="status"
      role="img"
      :aria-label="label"
    />
  </WbTooltip>
</template>

<style scoped>
.wb-side-dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  box-sizing: border-box;
  display: inline-block;
  flex-shrink: 0;
  height: 10px;
  width: 10px;
}

.wb-side-dot.is-warn {
  background: var(--wb-warning);
}

.wb-side-dot.is-error {
  background: var(--wb-danger);
}

.wb-side-dot.is-done {
  background: var(--wb-success);
}

.wb-side-dot.is-muted {
  background: transparent;
  border: 1.5px solid var(--wb-fg-3);
}

.wb-side-dot.is-running {
  animation: wb-side-spin .9s linear infinite;
  background: transparent;
  border: 1.5px solid var(--wb-border-strong);
  border-top-color: var(--wb-info);
  height: 10px;
  width: 10px;
}

@keyframes wb-side-spin {
  to {
    transform: rotate(1turn);
  }
}

html.lite .wb-side-dot.is-running {
  animation: none;
  border-color: var(--wb-info);
}

@media (prefers-reduced-motion:reduce) {
  .wb-side-dot.is-running {
    animation: none;
    border-color: var(--wb-info);
  }
}
</style>
