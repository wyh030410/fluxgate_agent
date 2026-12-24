<script setup lang="ts">
import { CheckIcon } from "lucide-vue-next";

defineProps({
  selected: {
    type: Boolean
  },
  danger: {
    type: Boolean
  },
  disabled: {
    type: Boolean
  }
});
</script>

<template>
  <button
    type="button"
    class="app-menu-item"
    :class="{ selected: selected, danger: danger }"
    :disabled="disabled"
    role="menuitem"
    :aria-selected="selected || undefined"
  >
    <CheckIcon :size="12" class="app-menu-item-check" />
    <span class="app-menu-item-label">
      <slot />
    </span>
    <span v-if="$slots.trailing" class="app-menu-item-trailing">
      <slot name="trailing" />
    </span>
  </button>
</template>
