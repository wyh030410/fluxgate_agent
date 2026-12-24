<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from "vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";

defineOptions({
  name: 'WbRadioItem',
  inheritAttrs: false
});
const props = defineProps({
  value: {},
  label: {
    default: undefined
  },
  description: {
    default: undefined
  },
  disabled: {
    type: Boolean,
    default: false
  },
  keyHint: {
    default: undefined
  },
  variant: {
    default: undefined
  }
});
const value2 = inject(Symbol.for('wb-radio-group-context'), null);
const btnEl = ref(null);
const computedValue = computed(() => props.variant ?? value2?.variant.value ?? 'default');
const disabled2 = computed(() => !!(props.disabled || value2?.groupDisabled.value));
const isChecked = computed(() => value2?.modelValue.value === props.value);
const tabindex = computed(() => disabled2.value ? -1 : value2 ? value2.activeTabStopValue.value === props.value ? 0 : -1 : 0);
function fn() {
  value2?.registerItem({
    value: props.value,
    disabled: disabled2.value,
    el: btnEl.value
  });
}
onMounted(fn);
watch([() => props.value, disabled2], fn);
onBeforeUnmount(() => value2?.unregisterItem(props.value));
function handleClick() {
  if (!disabled2.value) {
    value2?.selectValue(props.value);
  }
}
</script>

<template>
  <button
    ref_key="btnEl"
    ref="btnEl"
    type="button"
    role="radio"
    class="wb-radio-option"
    :class="[computedValue === 'card' ? 'wb-radio-card' : 'wb-radio-row', { 'is-checked': isChecked, 'is-disabled': disabled2 }]"
    :disabled="disabled2"
    :tabindex="tabindex"
    :aria-checked="isChecked ? 'true' : 'false'"
    :aria-disabled="disabled2 ? 'true' : undefined"
    :data-value="String(value)"
    :data-state="isChecked ? 'checked' : 'unchecked'"
    data-slot="radio"
    v-bind="$attrs"
    @click="handleClick"
  >
    <span class="wb-radio-dot" :class="{ 'is-checked': isChecked }" aria-hidden="true">
      <span v-if="isChecked" class="wb-radio-dot__inner" />
    </span>
    <span class="wb-radio-body">
      <slot>
        <span v-if="label" class="wb-radio-label">{{ label }}</span>
        <span v-if="description" class="wb-radio-desc">{{ description }}</span>
      </slot>
    </span>
    <WbKbd v-if="keyHint !== undefined" class="wb-radio-kbd">{{ keyHint }}</WbKbd>
  </button>
</template>
