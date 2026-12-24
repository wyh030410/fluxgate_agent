<script setup lang="ts">
import { reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_As } from "@/pages/drama-detail/lib/dramaMeta.js";

const props = defineProps({
  modelValue: {},
  params: {},
  inline: {
    type: Boolean
  }
});
const emit = defineEmits(['update:modelValue', 'update:params']);
const {
  t
} = useI18n();
const state = ref(props.modelValue);
const state2 = reactive({
  ...fn_As(props.params)
});
const list = [{
  value: 'auto',
  label: t('plan.splitMode.auto')
}, {
  value: 'duration',
  label: t('plan.splitMode.duration')
}, {
  value: 'count',
  label: t('plan.splitMode.count')
}];
watch(state, arg => emit('update:modelValue', arg));
watch(() => ({
  ...state2
}), arg => emit('update:params', arg), {
  deep: true
});
watch(() => props.modelValue, value => {
  state.value = value;
});
watch(() => props.params, arg => {
  if (arg) {
    Object.assign(state2, fn_As(arg));
  }
}, {
  deep: true
});
</script>

<template>
  <div class="split-mode-selector" :class="{ 'split-mode-inline': inline }">
    <span class="split-mode-title">{{ t('plan.splitMode.title') }}</span>
    <div class="split-mode-options" role="radiogroup">
      <label
        v-for="value in list"
        :key="value.value"
        class="split-mode-opt"
        :class="{ on: state === value.value }"
      >
        <input
          type="radio"
          name="split-mode"
          :value="value.value"
          :checked="state === value.value"
          class="sr-only"
          @change="state = value.value"
        >
        <span class="split-mode-opt-label">{{ value.label }}</span>
      </label>
    </div>
    <div v-if="inline" class="split-params-inline" :class="{ 'has-params': state !== 'auto' }">
      <Transition name="param-fade">
        <div v-if="state === 'duration'" key="duration" class="split-params-fields">
          <label class="split-param-field">
            <span class="split-param-label">{{ t('plan.splitMode.minMin') }}</span>
            <input
              v-model.number="state2.min_minutes"
              type="number"
              min="1"
              max="180"
              step="1"
              class="input split-param-input"
              :placeholder="t('plan.splitMode.minPlaceholder')"
            >
          </label>
          <label class="split-param-field">
            <span class="split-param-label">{{ t('plan.splitMode.maxMin') }}</span>
            <input
              v-model.number="state2.max_minutes"
              type="number"
              min="1"
              max="180"
              step="1"
              class="input split-param-input"
              :placeholder="t('plan.splitMode.maxPlaceholder')"
            >
          </label>
        </div>
        <div v-else-if="state === 'count'" key="count" class="split-params-fields">
          <label class="split-param-field">
            <span class="split-param-label">{{ t('plan.splitMode.episodeCount') }}</span>
            <input
              v-model.number="state2.episode_count"
              type="number"
              min="1"
              max="500"
              step="1"
              class="input split-param-input"
              :placeholder="t('plan.splitMode.countPlaceholder')"
            >
          </label>
        </div>
        <div v-else key="auto" class="split-params-placeholder" aria-hidden="true" />
      </Transition>
    </div>
    <template v-else>
      <div v-if="state === 'duration'" class="split-mode-params">
        <label class="split-param-field">
          <span class="split-param-label">{{ t('plan.splitMode.minMin') }}</span>
          <input
            v-model.number="state2.min_minutes"
            type="number"
            min="1"
            max="180"
            step="1"
            class="input split-param-input"
            :placeholder="t('plan.splitMode.minPlaceholder')"
          >
        </label>
        <label class="split-param-field">
          <span class="split-param-label">{{ t('plan.splitMode.maxMin') }}</span>
          <input
            v-model.number="state2.max_minutes"
            type="number"
            min="1"
            max="180"
            step="1"
            class="input split-param-input"
            :placeholder="t('plan.splitMode.maxPlaceholder')"
          >
        </label>
      </div>
      <div v-if="state === 'count'" class="split-mode-params">
        <label class="split-param-field">
          <span class="split-param-label">{{ t('plan.splitMode.episodeCount') }}</span>
          <input
            v-model.number="state2.episode_count"
            type="number"
            min="1"
            max="500"
            step="1"
            class="input split-param-input"
            :placeholder="t('plan.splitMode.countPlaceholder')"
          >
        </label>
      </div>
    </template>
  </div>
</template>

<style scoped>
.split-mode-selector {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.split-mode-title {
  color: var(--text-1);
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
}

.split-mode-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.split-mode-opt {
  align-items: center;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font-size: 13.5px;
  padding: 5px 14px;
  transition: border-color .15s var(--ease-out),background .15s var(--ease-out),color .15s var(--ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.split-mode-opt:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
  color: var(--text-0);
}

.split-mode-opt.on {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--action-primary-text);
  font-weight: 600;
}

.split-mode-opt-label {
  pointer-events: none;
}

.split-mode-params {
  animation: fadeIn .18s var(--ease-out) both;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.split-mode-inline {
  align-items: center;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.split-params-inline {
  align-items: center;
  display: flex;
  min-height: 36px;
  min-width: 60px;
  overflow: hidden;
}

.split-params-inline.has-params {
  min-width: 200px;
}

.split-params-fields {
  align-items: center;
  display: flex;
  gap: 8px;
}

.split-params-placeholder {
  height: 1px;
  width: 0;
}

.param-fade-enter-active,
.param-fade-leave-active {
  position: absolute;
  transition: opacity .18s var(--ease-out),transform .18s var(--ease-out);
}

.param-fade-enter-from {
  opacity: 0;
  transform: translate(-6px);
}

.param-fade-leave-to {
  opacity: 0;
  transform: translate(6px);
}

.split-params-inline {
  position: relative;
}

.split-param-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.split-param-label {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}

.split-param-input {
  font-family: var(--font-mono);
  font-size: 13.5px;
  width: 80px;
}

@media (prefers-reduced-motion:reduce) {
  .split-mode-params {
    animation: none;
  }
  .param-fade-enter-active,
  .param-fade-leave-active,
  .split-mode-opt {
    transition: none;
  }
}

@media (max-width:700px) {
  .split-mode-inline {
    flex-wrap: wrap;
  }
}
</style>
