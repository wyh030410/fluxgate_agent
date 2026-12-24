<script setup>
import { ChevronDownIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_LQ } from "@/shared/lib/providerIcons.js";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";

const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  modelValue: {
    type: String,
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  defaultLabel: {
    type: String,
    default: ''
  },
  showConfig: {
    type: Boolean,
    default: false
  },
  hideDefault: {
    type: Boolean,
    default: false
  },
  quiet: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:modelValue']);
const {
  t
} = useI18n();
const open = ref(false);
const computedValue = computed(() => props.defaultLabel || t('common.default'));
const computedValue2 = computed(() => props.options.find(option => (option.key || option.model) === props.modelValue) || null);
const computedValue3 = computed(() => computedValue2.value?.model || computedValue.value);
const computedValue4 = computed(() => computedValue2.value?.model || props.options[0]?.model || computedValue.value);
const src = computed(() => fn_LQ(props.options[0]?.provider, props.options[0]?.model));
const src2 = computed(() => computedValue2.value ? fn_LQ(computedValue2.value.provider, computedValue2.value.model) : src.value);
function fn(arg) {
  emit('update:modelValue', arg);
  open.value = false;
}
</script>

<template>
  <div class="model-select" :class="{ 'is-quiet': quiet }">
    <span v-if="!quiet &amp;&amp; label" class="model-select-label">{{ label }}</span>
    <AppMenu v-model:open="open" :min-width="260">
      <AppMenuItem v-if="!hideDefault" :selected="modelValue === ''" @click="fn('')">
        <span class="model-select-dim">{{ computedValue }}</span>
        <template v-if="src" #trailing>
          <img :src="src" class="model-select-icon sm" alt="">
        </template>
      </AppMenuItem>
      <AppMenuItem
        v-for="option in options"
        :key="option.key || option.model"
        :selected="modelValue === (option.key || option.model)"
        :title="`${option.model}${option.configName ? ` \xB7 ${option.configName}` : ''}`"
        @click="fn(option.key || option.model)"
      >
        <span class="model-select-option-name">{{ option.model }}</span>
        <template v-if="fn_LQ(option.provider, option.model)" #trailing>
          <img :src="fn_LQ(option.provider, option.model)" class="model-select-icon sm" alt="">
        </template>
      </AppMenuItem>
      <template #trigger>
        <button
          type="button"
          class="model-select-trigger"
          :class="{ open: open, 'is-quiet': quiet }"
          :title="label ? `${label}\uFF1A${computedValue3}` : computedValue3"
        >
          <img v-if="src2" :src="src2" class="model-select-icon" alt="">
          <span v-else-if="$slots.icon" class="model-select-slot-icon">
            <slot name="icon" />
          </span>
          <span v-else-if="computedValue2?.provider" class="model-select-provider">{{ computedValue2.provider }}</span>
          <span class="model-select-value">{{ quiet ? computedValue4 : computedValue3 }}</span>
          <ChevronDownIcon
            :size="quiet ? 12 : 11"
            :stroke-width="1.75"
            class="model-select-arrow"
            :class="{ open: open }"
          />
        </button>
      </template>
    </AppMenu>
  </div>
</template>

<style scoped>
.model-select {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  min-width: 0;
}

.model-select-label {
  color: var(--text-3);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.model-select-trigger {
  align-items: center;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  font: 400 13px/1 var(--font-body);
  gap: 6px;
  height: var(--sh-btn-h-sm,28px);
  max-width: 210px;
  padding: 0 8px 0 10px;
  transition: border-color var(--sh-dur-hover,.12s) var(--sh-ease),background var(--sh-dur-hover,.12s) var(--sh-ease),color var(--sh-dur-hover,.12s) var(--sh-ease);
}

.model-select-trigger:hover {
  border-color: var(--border-hover);
  color: var(--text-0);
}

.model-select-trigger.open,
.model-select-trigger:focus-visible {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.model-select-trigger.is-quiet {
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm,8px);
  box-shadow: none;
  color: var(--text-2);
  font: 400 13.5px/1 var(--font-body);
  height: var(--sh-btn-h-sm,28px);
  max-width: 176px;
  padding: 0 8px;
}

.model-select-trigger.is-quiet.open,
.model-select-trigger.is-quiet:hover {
  background: var(--bg-hover);
  box-shadow: none;
  color: var(--text-0);
}

.model-select-trigger.is-quiet:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.model-select-value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.model-select-icon {
  border-radius: 2.5px;
  flex-shrink: 0;
  height: 14px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 14px;
}

.model-select-icon.sm {
  height: 13px;
  width: 13px;
}

.model-select-slot-icon {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  flex-shrink: 0;
  justify-content: center;
}

.model-select-provider {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
}

.model-select-arrow {
  color: var(--text-3);
  flex-shrink: 0;
  transition: transform var(--sh-dur-panel,.18s) var(--sh-ease);
}

.model-select-arrow.open {
  transform: rotate(180deg);
}

.model-select-option-name {
  max-width: 320px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.model-select-dim {
  color: var(--text-2);
}
</style>
