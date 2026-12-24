<script setup lang="ts">
import { CheckIcon, ChevronDownIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps({
  modelValue: {
    default: null
  },
  options: {},
  ariaLabel: {},
  testid: {},
  mode: {
    default: 'select'
  },
  label: {
    default: ''
  },
  variant: {
    default: 'flat'
  },
  placement: {
    default: 'top'
  }
});
const emit = defineEmits(['update:modelValue', 'toggle']);
const triggerRef = ref(null);
const panelRef = ref(null);
const ariaExpanded = ref(false);
const state = ref({});
const map = new Map();
const computedValue = computed(() => props.mode === 'toggles' ? props.label : props.options.find(option => option.value === props.modelValue)?.label ?? String(props.modelValue ?? ''));
function fn(arg) {
  return props.mode === 'toggles' ? arg.checked === true : arg.value === props.modelValue;
}
function fn2(arg, arg2) {
  if (arg2 instanceof HTMLElement) {
    map.set(arg, arg2);
  } else {
    map.delete(arg);
  }
}
function fn3() {
  const value = triggerRef.value;
  if (!value || typeof window > 'u') return;
  const boundingClientRect = value.getBoundingClientRect(),
    offsetHeight = panelRef.value?.offsetHeight || 160,
    offsetWidth = panelRef.value?.offsetWidth || 132,
    count = 6,
    value2 = boundingClientRect.top - count - offsetHeight >= 8,
    value3 = boundingClientRect.bottom + count + offsetHeight <= window.innerHeight - 8,
    value4 = (props.placement === 'top' ? value2 || !value3 : !value3 && value2) ? boundingClientRect.top - offsetHeight - count : Math.min(boundingClientRect.bottom + count, window.innerHeight - offsetHeight - 8),
    value5 = props.variant === 'field' ? 0 : 6,
    value6 = Math.max(8, Math.min(boundingClientRect.left - value5, window.innerWidth - offsetWidth - 8));
  state.value = {
    position: 'fixed',
    top: `${Math.round(Math.max(8, value4))}px`,
    left: `${Math.round(value6)}px`,
    minWidth: `${Math.max(132, props.variant === 'field' ? Math.round(boundingClientRect.width) : 0)}px`,
    zIndex: 'var(--z-menu)'
  };
}
async function fn4() {
  ariaExpanded.value = true;
  fn3();
  await nextTick();
  fn3();
}
function close(arg = false) {
  if (ariaExpanded.value) {
    ariaExpanded.value = false;
    if (arg) {
      triggerRef.value?.focus();
    }
  }
}
function handleClick() {
  if (ariaExpanded.value) {
    close();
  } else {
    fn4();
  }
}
async function fn5(arg) {
  if (!ariaExpanded.value) {
    await fn4();
  }
  await nextTick();
  const length = props.options.length;
  if (length === 0) return;
  const index = props.options.findIndex(option => fn(option)),
    value = arg < 0 ? length - 1 : index >= 0 ? index : 0;
  map.get(value)?.focus();
}
function fn6(arg) {
  if (props.mode === 'toggles') {
    emit('toggle', arg.value);
    return;
  }
  emit('update:modelValue', arg.value);
  close(true);
}
function handleKeydown(arg) {
  const length = props.options.length;
  if (length === 0) return;
  const activeElement = document.activeElement;
  let value = -1;
  for (const [item, item2] of map) {
    if (item2 === activeElement) {
      value = item;
    }
  }
  if (arg.key === 'ArrowDown') {
    arg.preventDefault();
    map.get((value + 1 + length) % length)?.focus();
  } else {
    if (arg.key === 'ArrowUp') {
      arg.preventDefault();
      map.get((value - 1 + length) % length)?.focus();
    } else {
      if (arg.key === 'Home') {
        arg.preventDefault();
        map.get(0)?.focus();
      } else {
        if (arg.key === 'End') {
          arg.preventDefault();
          map.get(length - 1)?.focus();
        } else {
          if (arg.key === 'Tab') {
            close();
          }
        }
      }
    }
  }
}
function fn7(arg) {
  if (!ariaExpanded.value) return;
  const target = arg.target;
  if (target) {
    panelRef.value?.contains(target) || triggerRef.value?.contains(target) || close();
  }
}
function fn8(arg) {
  if (arg.key === 'Escape' && ariaExpanded.value) {
    arg.stopPropagation();
    close(true);
  }
}
function fn9() {
  if (ariaExpanded.value) {
    fn3();
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', fn7, true);
  document.addEventListener('keydown', fn8, true);
  window.addEventListener('resize', fn9);
  window.addEventListener('scroll', fn9, true);
});
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', fn7, true);
  document.removeEventListener('keydown', fn8, true);
  window.removeEventListener('resize', fn9);
  window.removeEventListener('scroll', fn9, true);
});
defineExpose({
  close
});
</script>

<template>
  <button
    ref_key="triggerRef"
    ref="triggerRef"
    type="button"
    class="qps-trigger"
    :class="[`qps-trigger--${variant}`, { 'is-open': ariaExpanded }]"
    :aria-label="ariaLabel"
    :title="ariaLabel"
    aria-haspopup="menu"
    :aria-expanded="ariaExpanded"
    :data-testid="testid"
    @click="handleClick"
    @keydown.down.prevent="fn5(0)"
    v-on:keydown.up.prevent="fn5(-1)"
  >
    <span class="qps-value">{{ computedValue }}</span>
    <ChevronDownIcon :size="12" :stroke-width="1.9" class="qps-caret" />
  </button>
  <Teleport to="body">
    <div
      v-if="ariaExpanded"
      ref_key="panelRef"
      ref="panelRef"
      class="qps-panel sh-float sh-scroll"
      :style="state"
      role="menu"
      :aria-label="ariaLabel"
      :data-testid="`${testid}-menu`"
      @click.stop
      @keydown="handleKeydown"
    >
      <div class="sh-list">
        <button
          v-for="(option, index) in options"
          :key="String(option.value)"
          :ref="arg => fn2(index, arg)"
          type="button"
          :role="mode === 'toggles' ? 'menuitemcheckbox' : 'menuitemradio'"
          :aria-checked="fn(option)"
          class="sh-row qps-row"
          :class="{ 'is-active': mode === 'select' &amp;&amp; fn(option) }"
          :data-testid="`${testid}-option-${option.value}`"
          @click="fn6(option)"
        >
          <span class="sh-row-title">{{ option.label }}</span>
          <span v-if="option.hint" class="qps-hint">{{ option.hint }}</span>
          <CheckIcon v-if="fn(option)" :size="14" :stroke-width="2.2" class="qps-check" />
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.qps-trigger {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 400 13px/1 var(--font-body);
  gap: 3px;
  height: 26px;
  padding: 0 6px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.qps-trigger.is-open,
.qps-trigger:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qps-trigger:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qps-caret {
  flex-shrink: 0;
  opacity: .66;
}

.qps-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qps-trigger--field {
  background: var(--bg-input,transparent);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm,6px);
  color: var(--text-1);
  font: 500 12px/1 var(--font-body);
  gap: 6px;
  height: 28px;
  justify-content: space-between;
  max-width: 176px;
  min-width: 72px;
  padding: 0 7px 0 9px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.qps-trigger--field.is-open,
.qps-trigger--field:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong,var(--border));
  color: var(--text-0);
}

.qps-trigger--field:focus-visible {
  border-color: var(--border-focus,var(--border-strong));
  box-shadow: none;
}

.qps-panel {
  max-height: min(340px,calc(100vh - 16px));
  overflow-y: auto;
  padding: 6px;
}

.qps-row {
  gap: 10px;
}

.qps-hint {
  color: var(--text-3);
  font-size: 11.5px;
  margin-left: auto;
  white-space: nowrap;
}

.qps-check {
  color: var(--text-0);
  flex-shrink: 0;
  margin-left: auto;
}

.qps-hint+.qps-check {
  margin-left: 0;
}
</style>

<style>
html.lite .qps-trigger {
  transition: none !important;
}
</style>
