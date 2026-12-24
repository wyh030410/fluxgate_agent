<script setup lang="ts">
import { CheckIcon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  stages: {},
  activeStage: {},
  progress: {}
});
const emit = defineEmits(['switch']);
const {
  t
} = useI18n();
const navEl = ref(null);
const value = {};
function fn(arg, arg2) {
  if (arg2) {
    value[arg] = arg2;
  }
}
const computedValue = computed(() => props.progress?.stages ?? {});
function fn2(arg) {
  return computedValue.value[arg]?.state ?? 'todo';
}
function fn3(arg) {
  const value2 = computedValue.value[arg];
  return !value2 || value2.total === 0 ? '' : value2.state === 'done' || value2.state === 'active' ? `${value2.done}/${value2.total}` : '';
}
const computedValue2 = computed(() => props.stages.map(stage => stage.key));
function handleKeydown(arg) {
  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(arg.key)) return;
  arg.preventDefault();
  const value2 = computedValue2.value,
    value3 = value2.indexOf(props.activeStage),
    value4 = arg.key === 'Home' ? 0 : arg.key === 'End' ? value2.length - 1 : (value3 + (arg.key === 'ArrowRight' ? 1 : -1) + value2.length) % value2.length;
  emit('switch', value2[value4]);
  nextTick(() => value[value2[value4]]?.focus());
}
watch(() => props.activeStage, () => nextTick(fn4));
onMounted(() => nextTick(fn4));
function fn4() {
  const value2 = value[props.activeStage],
    value3 = navEl.value;
  if (!value2 || !value3) return;
  const value4 = value2.offsetLeft - value3.scrollLeft;
  if (value4 < 0 || value4 + value2.offsetWidth > value3.clientWidth) {
    value3.scrollTo({
      left: value2.offsetLeft - 16,
      behavior: 'smooth'
    });
  }
}
</script>

<template>
  <nav
    ref_key="navEl"
    ref="navEl"
    class="sf-stepper"
    role="tablist"
    :aria-label="t('stageflow.stepper.aria')"
    @keydown="handleKeydown"
  >
    <button
      v-for="(stage, index) in stages"
      :key="stage.key"
      :ref="arg => fn(stage.key, arg)"
      type="button"
      role="tab"
      :aria-selected="activeStage === stage.key"
      :aria-label="t('stageflow.stepper.stepAria', { n: index + 1, name: stage.label })"
      :tabindex="activeStage === stage.key ? 0 : -1"
      :class="['sf-step', `sf-step--state-${fn2(stage.key)}`, { 'sf-step--active': activeStage === stage.key }]"
      @click="emit('switch', stage.key)"
    >
      <span class="sf-step-inner">
        <CheckIcon
          v-if="fn2(stage.key) === 'done'"
          class="sf-icon-done"
          :size="14"
          :stroke-width="2"
          aria-hidden="true"
        />
        <span v-else class="sf-num" aria-hidden="true">{{ index + 1 }}</span>
        <span class="sf-label">{{ stage.label }}</span>
        <span v-if="fn3(stage.key)" class="sf-progress-text">{{ fn3(stage.key) }}</span>
      </span>
    </button>
  </nav>
</template>

<style scoped>
.sf-stepper {
  align-items: center;
  background: var(--sh-bg-page);
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 2px;
  height: 40px;
  min-height: 40px;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 0 24px;
  scrollbar-width: none;
  width: 100%;
}

.sf-stepper::-webkit-scrollbar {
  display: none;
}

.sf-step {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-2);
  cursor: pointer;
  flex: 0 0 auto;
  height: 40px;
  padding: 0 4px;
  position: relative;
}

.sf-step,
.sf-step-inner {
  align-items: center;
  display: inline-flex;
}

.sf-step-inner {
  border-radius: var(--sh-radius-sm);
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.sf-step:hover {
  color: var(--text-0);
}

.sf-step:hover .sf-step-inner {
  background: var(--bg-hover);
}

.sf-step:focus-visible {
  outline: none;
}

.sf-step:focus-visible .sf-step-inner {
  box-shadow: 0 0 0 2px var(--button-focus);
}

.sf-step--state-todo {
  color: var(--text-3);
}

.sf-step--state-active,
.sf-step--state-done {
  color: var(--text-2);
}

.sf-step--active {
  color: var(--text-0);
}

.sf-step--active:after {
  background: var(--text-0);
  border-radius: 1px;
  bottom: 0;
  content: "";
  height: 2px;
  left: 10px;
  position: absolute;
  right: 10px;
}

.sf-icon-done {
  flex-shrink: 0;
}

.sf-icon-done,
.sf-step--active .sf-icon-done {
  color: var(--state-done);
}

.sf-num {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
}

.sf-step--active .sf-num {
  color: var(--text-0);
  font-weight: 600;
}

.sf-label {
  font-family: var(--font-body);
  font-size: var(--sh-font-sub);
  font-weight: 400;
  line-height: 1;
  white-space: nowrap;
}

.sf-step--active .sf-label {
  color: var(--text-0);
  font-weight: 600;
}

.sf-progress-text {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .sf-step-inner {
    transition: none;
  }
}

@media (max-width:860px) {
  .sf-stepper {
    padding: 0 12px;
  }
  .sf-step-inner {
    padding: 0 8px;
  }
}
</style>
