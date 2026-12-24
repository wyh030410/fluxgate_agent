<script setup lang="ts">
import { ArrowUpIcon, BrainIcon, ChevronDownIcon, SquareIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";

const list = ['off', 'low', 'medium', 'high'];
const value = {
  default: 'copilot.effort.default',
  off: 'copilot.effort.off',
  low: 'copilot.effort.low',
  medium: 'copilot.effort.medium',
  high: 'copilot.effort.high'
};
const props = defineProps({
  models: {},
  model: {},
  effort: {},
  running: {
    type: Boolean
  },
  hasHistory: {
    type: Boolean
  },
  quote: {},
  send: {
    type: Function
  },
  focusTick: {}
});
const emit = defineEmits(['clear-quote', 'stop', 'model', 'effort']);
const {
  t
} = useI18n();
const state = ref('');
const state2 = ref(false);
const isFocus = ref(false);
const open = ref(false);
const open2 = ref(false);
const inputEl = ref(null);
const computedValue = computed(() => props.models.find(model2 => model2.model === props.model) ?? props.models.find(model2 => model2.is_default) ?? props.models[0]);
function handleInput() {
  const value2 = inputEl.value;
  if (value2) {
    value2.style.height = 'auto';
    value2.style.height = `${Math.min(value2.scrollHeight, 160)}px`;
  }
}
async function fn() {
  const value2 = state.value.trim();
  if (!(!value2 || props.running || state2.value)) {
    state2.value = true;
    try {
      if (await props.send(value2)) {
        state.value = '';
        await nextTick();
        handleInput();
      }
    } finally {
      state2.value = false;
    }
  }
}
function fn2(arg) {
  arg.isComposing || arg.keyCode === 229 || (arg.preventDefault(), fn());
}
function fn3(arg) {
  open.value = false;
  if (arg !== computedValue.value?.model) {
    emit('model', arg);
  }
}
function fn4(arg) {
  open2.value = false;
  emit('effort', arg);
}
watch(() => props.focusTick, async () => {
  await nextTick();
  inputEl.value?.focus();
});
</script>

<template>
  <form class="cp-composer" :class="{ 'is-focus': isFocus }" data-testid="copilot-composer" @submit.prevent="fn">
    <div v-if="quote" class="cp-quote" data-testid="copilot-quote">
      <span class="cp-quote-text">{{ quote.text }}</span>
      <button
        type="button"
        class="sh-icon-btn cp-quote-close"
        :title="t('copilot.composer.clearQuote')"
        :aria-label="t('copilot.composer.clearQuote')"
        @click="$emit('clear-quote')"
      >
        <XIcon :size="14" :stroke-width="1.75" />
      </button>
    </div>
    <textarea
      ref_key="inputEl"
      ref="inputEl"
      v-model="state"
      class="cp-input sh-scroll"
      rows="1"
      :placeholder="t('copilot.composer.placeholder')"
      :aria-label="t('copilot.composer.placeholder')"
      data-testid="copilot-input"
      @focus="isFocus = true"
      @blur="isFocus = false"
      @input="handleInput"
      @keydown.enter.exact="fn2"
    ></textarea>
    <div class="cp-composer-foot">
      <AppMenu v-model:open="open" placement="bottom-start" :min-width="200">
        <AppMenuItem
          v-for="model2 in models"
          :key="model2.model"
          :selected="model2.model === computedValue?.model"
          @click="fn3(model2.model)"
        >{{ model2.label }}</AppMenuItem>
        <p v-if="hasHistory" class="cp-menu-note">{{ t('copilot.composer.modelWarning') }}</p>
        <template #trigger>
          <button
            type="button"
            class="cp-chip"
            :disabled="running"
            :title="t('copilot.composer.model')"
            data-testid="copilot-model"
          >
            <span class="cp-chip-text">{{ computedValue?.label || t('copilot.composer.noModel') }}</span>
            <ChevronDownIcon :size="12" :stroke-width="1.75" />
          </button>
        </template>
      </AppMenu>
      <AppMenu v-model:open="open2" placement="bottom-start" :min-width="140">
        <AppMenuItem :selected="!effort" @click="fn4(null)">{{ t('copilot.effort.default') }}</AppMenuItem>
        <AppMenuItem v-for="item in list" :key="item" :selected="effort === item" @click="fn4(item)">{{ t(value[item]) }}</AppMenuItem>
        <template #trigger>
          <button
            type="button"
            class="cp-chip"
            :disabled="running"
            :title="t('copilot.composer.effort')"
            data-testid="copilot-effort"
          >
            <BrainIcon :size="13" :stroke-width="1.75" />
            <span class="cp-chip-text">{{ t(value[effort || 'default']) }}</span>
          </button>
        </template>
      </AppMenu>
      <span class="cp-composer-space" />
      <button
        v-if="running"
        type="button"
        class="cp-send"
        :title="t('copilot.composer.stop')"
        :aria-label="t('copilot.composer.stop')"
        data-testid="copilot-stop"
        @click="$emit('stop')"
      >
        <SquareIcon :size="12" :stroke-width="0" fill="currentColor" />
      </button>
      <button
        v-else
        type="submit"
        class="cp-send"
        :disabled="!state.trim() || state2"
        :title="t('copilot.composer.send')"
        :aria-label="t('copilot.composer.send')"
        data-testid="copilot-send"
      >
        <ArrowUpIcon :size="16" :stroke-width="2" />
      </button>
    </div>
  </form>
</template>

<style scoped>
.cp-composer {
  background: var(--sh-composer-bg);
  border: 1px solid var(--sh-composer-border);
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 10px 8px 14px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.cp-composer:hover {
  border-color: var(--sh-composer-border-hover);
}

.cp-composer.is-focus {
  border-color: var(--sh-composer-border-focus);
}

.cp-quote {
  align-items: flex-start;
  background: var(--accent-bg);
  border-left: 2px solid var(--border-strong);
  border-radius: 0 8px 8px 0;
  display: flex;
  gap: 4px;
  padding: 6px 4px 6px 10px;
}

.cp-quote-text {
  color: var(--text-2);
  display: -webkit-box;
  flex: 1;
  font-family: var(--font-content);
  font-size: var(--sh-font-xs);
  -webkit-line-clamp: 3;
  line-height: 1.6;
  min-width: 0;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.cp-quote-close {
  height: 22px;
  min-height: 22px;
  min-width: 22px;
  width: 22px;
}

.cp-input {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-1);
  font: 400 var(--sh-font-body)/1.6 var(--font-body);
  max-height: 160px;
  min-height: 24px;
  outline: none;
  padding: 2px 0;
  resize: none;
  width: 100%;
}

.cp-input::-moz-placeholder {
  color: var(--text-3);
}

.cp-input::placeholder {
  color: var(--text-3);
}

.cp-composer-foot {
  align-items: center;
  display: flex;
  gap: 4px;
  min-width: 0;
}

.cp-composer-space {
  flex: 1;
}

.cp-chip {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  gap: 4px;
  height: 26px;
  max-width: 150px;
  padding: 0 8px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.cp-chip:hover:not(:disabled) {
  background: var(--accent-bg);
  color: var(--text-1);
}

.cp-chip:disabled {
  cursor: default;
  opacity: .5;
}

.cp-chip-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-send {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-composer-send-bg);
  border: none;
  border-radius: 50%;
  color: var(--sh-composer-send-fg);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 30px;
  justify-content: center;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 30px;
}

.cp-send:hover:not(:disabled) {
  background: var(--sh-composer-send-hover);
}

.cp-send:disabled {
  background: var(--sh-composer-send-disabled-bg);
  color: var(--sh-composer-send-disabled-fg);
  cursor: default;
}

.cp-menu-note {
  border-top: 1px solid var(--border);
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.5;
  margin: 4px 0 0;
  max-width: 220px;
  padding: 8px 10px 4px;
  white-space: normal;
}
</style>
