<script setup lang="ts">
import { InfoIcon } from "lucide-vue-next";
import Tip from "@/shared/Tip.vue";

defineProps({
  modelValue: {
    type: Boolean
  },
  label: {},
  tip: {},
  disabled: {
    type: Boolean
  }
});
const emit = defineEmits(['update:modelValue']);
</script>

<template>
  <label class="pt" :class="{ on: modelValue, disabled: disabled }">
    <input
      type="checkbox"
      class="sr-only"
      :checked="modelValue"
      :disabled="disabled"
      @change="emit('update:modelValue', $event.target.checked)"
    >
    <span class="pt-switch" aria-hidden="true" />
    <span class="pt-label">{{ label }}</span>
    <Tip v-if="tip" :text="tip" @click.prevent.stop>
      <span class="pt-info">
        <InfoIcon :size="12" />
      </span>
    </Tip>
  </label>
</template>

<style scoped>
.pt {
  align-items: center;
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 600 13px var(--font-body);
  gap: 7px;
  min-height: 30px;
  padding: 0 10px 0 6px;
  transition: border-color .16s var(--ease-out),color .16s var(--ease-out),background .16s var(--ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
}

.pt:hover {
  border-color: var(--border-strong);
}

.pt.on,
.pt:hover {
  color: var(--text-0);
}

.pt.on {
  border-color: color-mix(in srgb,var(--success) 45%,var(--border));
}

.pt.disabled {
  cursor: default;
  opacity: .5;
}

.pt:focus-within {
  box-shadow: 0 0 0 3px var(--button-focus);
}

.pt-switch {
  background: var(--switch-bg);
  border-radius: 99px;
  flex-shrink: 0;
  height: 17px;
  position: relative;
  transition: background .2s var(--ease-out);
  width: 28px;
}

.pt-switch:after {
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 1px 3px #0003;
  content: "";
  height: 13px;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: transform .2s var(--ease-out);
  width: 13px;
}

.pt.on .pt-switch {
  background: var(--success);
}

.pt.on .pt-switch:after {
  transform: translate(11px);
}

.pt-info {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
}

.pt-info:hover {
  color: var(--text-0);
}

@media (prefers-reduced-motion:reduce) {
  .pt-switch,
  .pt-switch:after {
    transition: none;
  }
}
</style>
