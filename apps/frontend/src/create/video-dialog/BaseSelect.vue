<script setup>
import { ChevronDownIcon, SearchIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AppMenu from "@/ui/app-menu/AppMenu.vue";

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: ''
  },
  searchable: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['update:modelValue']);
const {
  t
} = useI18n();
const computedValue = computed(() => props.placeholder || t('components.baseSelect.placeholder'));
const open = ref(false);
const state = ref('');
const triggerEl = ref();
const searchInputEl = ref();
const state2 = ref(-1);
const computedValue2 = computed(() => {
  if (!props.options.length) return [];
  if (props.options[0]?.options) return props.options.map(option => ({
    label: option.label || '',
    options: option.options.map(option2 => ({
      label: option2.label ?? option2,
      value: option2.value ?? option2
    }))
  }));
  const map = new Map();
  for (const option of props.options) {
    const group = option.group || '';
    if (!map.has(group)) {
      map.set(group, []);
    }
    map.get(group).push({
      label: option.label ?? option,
      value: option.value ?? option
    });
  }
  return Array.from(map.entries()).map(([label, options2]) => ({
    label,
    options: options2
  }));
});
const computedValue3 = computed(() => {
  if (!state.value) return computedValue2.value;
  const lowerCase = state.value.toLowerCase();
  return computedValue2.value.map(item => ({
    label: item.label,
    options: item.options.filter(option => option.label.toLowerCase().includes(lowerCase))
  })).filter(item => item.options.length > 0);
});
const computedValue4 = computed(() => computedValue3.value.flatMap(item => item.options));
function fn(arg, arg2) {
  let length = 0;
  for (let count = 0; count < arg; count++) {
    length += computedValue3.value[count].options.length;
  }
  return length + arg2;
}
const computedValue5 = computed(() => {
  for (const item of computedValue2.value) {
    const value = item.options.find(option => option.value === props.modelValue);
    if (value) return value.label;
  }
  return '';
});
function fn2(arg) {
  emit('update:modelValue', arg.value);
  open.value = false;
}
watch(open, async arg => {
  if (arg) {
    const index = computedValue4.value.findIndex(item => item.value === props.modelValue);
    state2.value = index >= 0 ? index : computedValue4.value.length > 0 ? 0 : -1;
    state.value = '';
    await nextTick();
    if (props.searchable) {
      searchInputEl.value?.focus();
    }
  } else {
    state.value = '';
  }
});
watch(state, () => {
  if (open.value) {
    if (computedValue4.value.length === 0) {
      state2.value = -1;
    } else {
      if (state2.value < 0 || state2.value >= computedValue4.value.length) {
        state2.value = 0;
      }
    }
  }
});
function handleKeydown(arg) {
  if (arg.key === 'ArrowDown') {
    arg.preventDefault();
    arg.stopPropagation();
    if (computedValue4.value.length > 0) {
      state2.value = Math.min(state2.value + 1, computedValue4.value.length - 1);
    }
  } else {
    if (arg.key === 'ArrowUp') {
      arg.preventDefault();
      arg.stopPropagation();
      if (computedValue4.value.length > 0) {
        state2.value = Math.max(state2.value <= 0 ? 0 : state2.value - 1, 0);
      }
    } else {
      if (arg.key === 'Enter') {
        arg.preventDefault();
        arg.stopPropagation();
        if (state2.value >= 0 && computedValue4.value[state2.value]) {
          fn2(computedValue4.value[state2.value]);
          triggerEl.value?.focus?.();
        }
      } else {
        if (arg.key === 'Escape') {
          arg.preventDefault();
          arg.stopPropagation();
          open.value = false;
          triggerEl.value?.focus?.();
        }
      }
    }
  }
}
function handleKeydown2(arg) {
  if (!open.value) {
    if (arg.key === 'ArrowDown' || arg.key === 'ArrowUp') {
      arg.preventDefault();
      open.value = true;
    }
    return;
  }
  if (props.searchable) {
    if (arg.key === 'Escape') {
      arg.preventDefault();
      arg.stopPropagation();
      open.value = false;
    }
  } else {
    handleKeydown(arg);
  }
}
</script>

<template>
  <div class="base-select">
    <AppMenu v-model:open="open" block="" match-width="" :min-width="132" :max-height="380">
      <div v-if="searchable" class="base-select-search">
        <SearchIcon :size="12" />
        <input
          ref_key="searchInputEl"
          ref="searchInputEl"
          v-model="state"
          class="base-select-search-input"
          :placeholder="t('components.baseSelect.search')"
          @keydown="handleKeydown"
        >
      </div>
      <div class="base-select-options" @keydown="handleKeydown">
        <template v-if="computedValue4.length">
          <template v-for="(item, index) in computedValue3" :key="index">
            <div v-if="item.label" class="app-menu-group-label">{{ item.label }}</div>
            <button
              v-for="(option, index2) in item.options"
              :key="option.value"
              type="button"
              class="app-menu-item"
              :class="{ selected: option.value === modelValue, highlighted: state2 === fn(index, index2) }"
              role="menuitem"
              @click="fn2(option)"
              @mousemove="state2 = fn(index, index2)"
            >{{ option.label }}</button>
          </template>
        </template>
        <div v-else class="base-select-empty">{{ t('components.baseSelect.noMatch') }}</div>
      </div>
      <template #trigger>
        <button
          ref_key="triggerEl"
          ref="triggerEl"
          type="button"
          class="base-select-trigger"
          :class="{ open: open }"
          aria-haspopup="listbox"
          :aria-expanded="String(open)"
          @keydown="handleKeydown2"
        >
          <span :class="computedValue5 ? '' : 'placeholder'" class="base-select-label">{{ computedValue5 || computedValue }}</span>
          <ChevronDownIcon :size="13" class="base-select-arrow" :class="{ open: open }" />
        </button>
      </template>
    </AppMenu>
  </div>
</template>

<style scoped>
.base-select {
  display: flex;
  min-width: 0;
  width: 100%;
}

.base-select-trigger {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--button-bg);
  border: 1px solid var(--button-border);
  border-radius: var(--button-radius);
  box-shadow: var(--button-shadow);
  color: var(--button-text);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  gap: 6px;
  justify-content: space-between;
  max-width: none;
  min-height: var(--button-height);
  min-width: 0;
  padding: 0 30px 0 12px;
  transition: all .18s var(--ease-out);
  white-space: nowrap;
  width: 100%;
}

.base-select-trigger:hover {
  background: var(--button-bg-hover);
  border-color: var(--button-border-hover);
  box-shadow: var(--button-shadow-hover);
  color: var(--button-text-hover);
}

.base-select-trigger.open {
  background: var(--button-bg-hover);
  border-color: var(--action-primary);
  box-shadow: 0 0 0 3px var(--button-focus),var(--button-shadow-hover);
}

.base-select-trigger:focus-visible {
  border-color: var(--action-primary);
  box-shadow: 0 0 0 3px var(--button-focus),var(--button-shadow-hover);
  outline: none;
}

.base-select-trigger .placeholder {
  color: var(--text-3);
  font-weight: 300;
}

.base-select-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.base-select-arrow {
  color: var(--text-2);
  flex-shrink: 0;
  margin-left: auto;
  transition: transform .2s var(--ease-out);
}

.base-select-arrow.open {
  transform: rotate(180deg);
}

.base-select-search {
  align-items: center;
  border-bottom: 1px solid var(--border);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  color: var(--text-2);
  display: flex;
  gap: 8px;
  margin: -5px -5px 0;
  padding: 8px 12px;
}

.base-select-search-input {
  background: transparent;
  border: none;
  color: var(--text-0);
  flex: 1;
  font-family: var(--font-body);
  font-size: 13px;
  outline: none;
}

.base-select-search-input::-moz-placeholder {
  color: var(--text-3);
}

.base-select-search-input::placeholder {
  color: var(--text-3);
}

.base-select-options {
  max-height: 260px;
  overflow-y: auto;
}

.base-select-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 16px 12px;
  text-align: center;
}
</style>
