<script setup lang="ts">
import { computed, resolveDynamicComponent, useAttrs } from "vue";
import WbSpinner from "@/shared/WbSpinner.vue";

defineOptions({
  name: 'WbButton',
  inheritAttrs: false
});
const props = defineProps({
  variant: {
    default: 'default'
  },
  size: {
    default: 'md'
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  type: {
    default: 'button'
  },
  href: {
    default: undefined
  },
  to: {
    default: undefined
  },
  as: {
    default: undefined
  },
  ariaLabel: {
    default: undefined
  }
});
const emit = defineEmits(['click']);
const attrs = useAttrs();
const computedValue = computed(() => props.size === 'default' ? 'md' : props.size);
const isIcon = computed(() => String(computedValue.value).startsWith('icon'));
const isDisabled = computed(() => !!(props.disabled || props.loading));
const computedValue2 = computed(() => {
  if (props.as) return props.as;
  if (props.to !== undefined) {
    const value = resolveDynamicComponent('NuxtLink');
    return typeof value == 'string' ? 'a' : value;
  }
  return props.href !== undefined ? 'a' : 'button';
});
const computedValue3 = computed(() => computedValue2.value === 'button');
const ariaLabel2 = computed(() => props.ariaLabel ?? attrs['aria-label']);
const href2 = computed(() => {
  if (props.href !== undefined) return isDisabled.value ? undefined : props.href;
  if (props.to !== undefined && computedValue2.value === 'a') return typeof props.to == 'string' ? props.to : undefined;
});
const computedValue4 = computed(() => {
  const {
    class: value,
    style,
    'aria-label': ariaLabel3,
    onClick,
    ...value2
  } = attrs;
  return value2;
});
function handleClick(arg) {
  if (isDisabled.value) {
    arg.preventDefault();
    arg.stopPropagation();
    return;
  }
  emit('click', arg);
}
</script>

<template>
  <component
    :is="computedValue2"
    class="wb-btn"
    :class="[`wb-btn--${variant}`, `wb-btn--size-${computedValue}`, { 'is-loading': loading, 'is-disabled': isDisabled, 'is-icon': isIcon }, $attrs.class]"
    :style="$attrs.style"
    :type="computedValue3 ? type : undefined"
    :to="computedValue2 !== 'a' &amp;&amp; computedValue2 !== 'button' ? to : undefined"
    :href="href2"
    :disabled="computedValue3 ? isDisabled : undefined"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    :aria-label="ariaLabel2"
    :tabindex="!computedValue3 &amp;&amp; isDisabled ? -1 : $attrs.tabindex"
    :data-loading="loading ? '' : undefined"
    data-slot="button"
    v-bind="computedValue4"
    @click="handleClick"
  >
    <span class="wb-btn__content">
      <slot />
    </span>
    <WbSpinner
      v-if="loading"
      class="wb-btn__spinner"
      :size="computedValue.includes('xs') ? 14 : 15"
      role="presentation"
      aria-hidden="true"
    />
  </component>
</template>
