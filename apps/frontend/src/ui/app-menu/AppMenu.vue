<script setup lang="ts">
import { unref, watch } from "vue";
import { fn_Te } from "@/ui/app-menu/lib/menuPosition.js";

const props = defineProps({
  open: {
    type: Boolean,
    default: undefined
  },
  placement: {
    default: 'bottom-start'
  },
  matchWidth: {
    type: Boolean,
    default: false
  },
  minWidth: {
    default: 160
  },
  maxHeight: {
    default: 320
  },
  block: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:open']);
const {
  isOpen,
  anchorEl,
  panelEl,
  panelStyle,
  placement: placement2,
  toggle
} = fn_Te({
  placement: props.placement,
  matchWidth: props.matchWidth,
  minWidth: props.minWidth,
  maxHeight: props.maxHeight
});
watch(() => props.open, value => {
  if (value !== undefined && value !== isOpen.value) {
    isOpen.value = value;
  }
});
watch(isOpen, arg => emit('update:open', arg));
const dataPlacement = placement2;
</script>

<template>
  <span ref_key="anchorEl" ref="anchorEl" class="app-menu-anchor" :class="{ block: block }" @click="toggle">
    <slot name="trigger" :open="isOpen" />
  </span>
  <Teleport to="body">
    <Transition name="app-menu">
      <div
        v-if="isOpen"
        ref_key="panelEl"
        ref="panelEl"
        class="app-menu"
        :style="panelStyle"
        :data-placement="dataPlacement"
        role="menu"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>
