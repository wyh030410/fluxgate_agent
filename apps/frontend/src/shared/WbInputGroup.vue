<script setup lang="ts">
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, provide, ref } from "vue";

defineOptions({
  name: 'WbInputGroup',
  inheritAttrs: false
});
const props = defineProps({
  size: {
    default: 'md'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  invalid: {
    type: Boolean,
    default: false
  },
  clearable: {
    type: Boolean,
    default: false
  },
  passwordToggle: {
    type: Boolean,
    default: false
  },
  copyable: {
    type: Boolean,
    default: false
  },
  clearLabel: {
    default: '清空'
  },
  showPasswordLabel: {
    default: '显示内容'
  },
  hidePasswordLabel: {
    default: '隐藏内容'
  },
  copyLabel: {
    default: '复制'
  },
  copiedLabel: {
    default: '已复制'
  },
  blockLayout: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['clear', 'copy']);
const groupRef = ref(null);
const value = ref('');
const passwordVisible = ref(false);
const state4 = ref(false);
let value2 = null;
let value3 = null;
provide(Symbol.for('wb-input-group-context'), {
  size: computed(() => props.size),
  disabled: computed(() => props.disabled),
  invalid: computed(() => props.invalid),
  passwordVisible,
  registerControl(arg) {
    value3 = arg;
    value.value = arg.getValue();
  },
  notifyValue(value4) {
    value.value = value4;
  }
});
onBeforeUnmount(() => {
  if (value2) {
    clearTimeout(value2);
  }
});
const computedValue = computed(() => value.value.length > 0);
const computedValue2 = computed(() => props.clearable && computedValue.value && !props.disabled || props.passwordToggle || props.copyable);
function fn() {
  if (!props.disabled) {
    if (value3) {
      value3.focus();
      return;
    }
    groupRef.value?.querySelector('input, textarea')?.focus();
  }
}
function handleMousedown(arg) {
  if (!arg.target?.closest('button, a, input, textarea, select, [role="button"]')) {
    arg.preventDefault();
    fn();
  }
}
function handleClick() {
  if (!props.disabled) {
    if (value3) {
      value3.setValue('');
      value3.focus();
    }
    value.value = '';
    emit('clear');
  }
}
function handleClick2() {
  if (!props.disabled) {
    passwordVisible.value = !passwordVisible.value;
    fn();
  }
}
async function handleClick3() {
  const value4 = value3 ? value3.getValue() : value.value;
  try {
    if (typeof navigator < 'u' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value4);
    }
  } catch {}
  state4.value = true;
  if (value2) {
    clearTimeout(value2);
  }
  value2 = setTimeout(() => {
    state4.value = false;
  }, 1500);
  emit('copy', value4);
}
</script>

<template>
  <div
    ref_key="groupRef"
    ref="groupRef"
    role="group"
    class="wb-input-group"
    :class="[`wb-input-group--size-${size}`, { 'is-block': blockLayout, 'is-invalid': invalid, 'is-disabled': disabled }]"
    :data-size="size"
    data-slot="input-group"
    v-bind="$attrs"
  >
    <div
      v-if="$slots.prefix"
      class="wb-input-group__addon wb-input-group__addon--start"
      data-slot="input-group-addon"
      data-align="inline-start"
      @mousedown="handleMousedown"
    >
      <slot name="prefix" />
    </div>
    <div class="wb-input-group__control">
      <slot />
    </div>
    <div
      v-if="$slots.suffix || computedValue2"
      class="wb-input-group__addon wb-input-group__addon--end"
      data-slot="input-group-addon"
      data-align="inline-end"
      @mousedown="handleMousedown"
    >
      <button
        v-if="clearable &amp;&amp; computedValue &amp;&amp; !disabled"
        type="button"
        class="wb-input-group__icon-btn"
        :aria-label="clearLabel"
        data-slot="input-clear"
        @click="handleClick"
      >
        <XIcon :size="14" :stroke-width="2" aria-hidden="true" />
      </button>
      <button
        v-if="passwordToggle"
        type="button"
        class="wb-input-group__icon-btn"
        :disabled="disabled"
        :aria-label="passwordVisible ? hidePasswordLabel : showPasswordLabel"
        :aria-pressed="passwordVisible ? 'true' : 'false'"
        data-slot="input-password-toggle"
        @click="handleClick2"
      >
        <EyeOffIcon v-if="passwordVisible" :size="14" :stroke-width="1.85" aria-hidden="true" />
        <EyeIcon v-else :size="14" :stroke-width="1.85" aria-hidden="true" />
      </button>
      <button
        v-if="copyable"
        type="button"
        class="wb-input-group__icon-btn"
        :disabled="disabled"
        :aria-label="state4 ? copiedLabel : copyLabel"
        data-slot="input-copy"
        @click="handleClick3"
      >
        <CheckIcon v-if="state4" :size="14" :stroke-width="2" aria-hidden="true" />
        <CopyIcon v-else :size="14" :stroke-width="1.85" aria-hidden="true" />
      </button>
      <slot name="suffix" />
    </div>
  </div>
</template>

<style>
.wb-input-group {
  align-items: center;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: inline-flex;
  min-width: 0;
  position: relative;
  transition: border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 100%;
}

.wb-input-group.is-block {
  align-items: stretch;
  flex-direction: column;
}

.wb-input-group:before {
  border-radius: calc(var(--wb-radius-md, 8px) - 1px);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-input-group:not(.is-disabled):not(.is-invalid):not(:has(:focus-visible)):before {
  box-shadow: var(--wb-rim);
}

.wb-input-group:hover:not(.is-disabled):not(:has(:focus-visible)):not(.is-invalid) {
  border-color: var(--wb-border-hover);
}

.wb-input-group:has(input:focus-visible,textarea:focus-visible) {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-input-group.is-invalid,
.wb-input-group:has([aria-invalid=true]) {
  border-color: var(--wb-danger);
  box-shadow: none;
}

.wb-input-group.is-invalid:has(input:focus-visible,textarea:focus-visible),
.wb-input-group:has([aria-invalid=true]):has(input:focus-visible,textarea:focus-visible) {
  border-color: var(--wb-danger);
  box-shadow: var(--wb-ring-danger);
}

.wb-input-group.is-disabled {
  box-shadow: none;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-input-group__control {
  display: flex;
  flex: 1;
  min-width: 0;
}

.wb-input-group__addon {
  align-items: center;
  color: var(--wb-fg-3);
  cursor: text;
  display: inline-flex;
  flex-shrink: 0;
  font-size: var(--wb-text-sm,13px);
  gap: 6px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-input-group__addon svg {
  flex-shrink: 0;
}

.wb-input-group__addon--start {
  padding-left: 10px;
}

.wb-input-group__addon--end {
  padding-right: 6px;
}

.wb-input-group--size-sm .wb-input-group__addon--start,
.wb-input-group__addon--start+.wb-input-group__control .wb-input {
  padding-left: 8px;
}

.wb-input-group__control:has(+.wb-input-group__addon--end) .wb-input {
  padding-right: 6px;
}

.wb-input-group__icon-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 24px;
}

.wb-input-group__icon-btn:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-input-group__icon-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-input-group__icon-btn:disabled {
  cursor: not-allowed;
}

html.lite .wb-input-group,
html.lite .wb-input-group__icon-btn {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-input-group,
  .wb-input-group__icon-btn {
    transition: none !important;
  }
}
</style>
