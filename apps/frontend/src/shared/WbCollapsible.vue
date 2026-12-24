<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, ref, useId, watch } from "vue";

defineOptions({
  name: 'WbCollapsible',
  inheritAttrs: false
});
const props = defineProps({
  open: {
    type: Boolean,
    default: undefined
  },
  defaultOpen: {
    type: Boolean,
    default: false
  },
  title: {
    default: undefined
  },
  disabled: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:open', 'change']);
const ariaControls = `wb-collapsible-${useId()}`;
const state4 = ref(props.open ?? props.defaultOpen);
watch(() => props.open, value => {
  if (value !== undefined) {
    state4.value = value;
  }
});
const isOpen = computed(() => props.open !== undefined ? props.open : state4.value);
function toggle() {
  if (props.disabled) return;
  const value = !isOpen.value;
  if (props.open === undefined) {
    state4.value = value;
  }
  emit('update:open', value);
  emit('change', value);
}
</script>

<template>
  <div
    class="wb-collapsible"
    :class="{ 'is-open': isOpen, 'is-disabled': disabled }"
    :data-state="isOpen ? 'open' : 'closed'"
    data-slot="collapsible"
    v-bind="$attrs"
  >
    <slot name="trigger" :open="isOpen" :toggle="toggle" :panelId="ariaControls">
      <button
        type="button"
        class="wb-collapsible__trigger"
        :disabled="disabled"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-controls="ariaControls"
        data-slot="collapsible-trigger"
        @click="toggle"
      >
        <ChevronRightIcon class="wb-collapsible__chevron" :size="15" :stroke-width="1.85" aria-hidden="true" />
        <span v-if="title" class="wb-collapsible__title">{{ title }}</span>
      </button>
    </slot>
    <div
      :id="ariaControls"
      class="wb-collapsible__panel"
      :class="{ 'is-open': isOpen }"
      :inert="!isOpen"
      :aria-hidden="isOpen ? undefined : 'true'"
      :data-state="isOpen ? 'open' : 'closed'"
      data-slot="collapsible-panel"
    >
      <div class="wb-collapsible__inner">
        <slot />
      </div>
    </div>
  </div>
</template>

<style>
.wb-collapsible {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wb-collapsible__trigger {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 6px;
  min-height: 28px;
  outline: none;
  padding: 4px 6px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: -moz-fit-content;
  width: fit-content;
}

.wb-collapsible__trigger:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-collapsible__trigger:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-collapsible__trigger:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-collapsible__chevron {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  transform: rotate(0);
  transition: transform var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-collapsible.is-open .wb-collapsible__chevron {
  transform: rotate(90deg);
}

.wb-collapsible__panel {
  display: grid;
  grid-template-columns: minmax(0,1fr);
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-collapsible__panel.is-open {
  grid-template-rows: 1fr;
}

.wb-collapsible__inner {
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

html.lite .wb-collapsible__chevron,
html.lite .wb-collapsible__panel,
html.lite .wb-collapsible__trigger {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-collapsible__chevron,
  .wb-collapsible__panel,
  .wb-collapsible__trigger {
    transition: none !important;
  }
}
</style>
