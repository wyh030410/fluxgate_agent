<script setup lang="ts">
import { computed, onUnmounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { fn_Sxe } from "@/shared/lib/modelSettings.js";

defineEmits(['cancel']);
const props = defineProps({
  step: {
    default: 'starting'
  },
  label: {
    default: ''
  },
  hintCount: {
    default: 0
  },
  progressText: {
    default: ''
  },
  startedAt: {
    default: null
  },
  cancellable: {
    type: Boolean,
    default: false
  },
  cancelLabel: {
    default: ''
  }
});
const {
  t
} = useI18n();
const state = ref(0);
let count = 0;
let value = null;
function fn() {
  if (value) {
    clearInterval(value);
    value = null;
  }
}
function fn2() {
  const value2 = props.startedAt && props.startedAt > 0 ? props.startedAt : count;
  if (!value2) {
    state.value = 0;
    return;
  }
  state.value = Math.max(0, Math.floor((Date.now() - value2) / 1000));
}
watch(() => [props.step, props.startedAt], ([arg, arg2]) => {
  if (arg === 'thinking') {
    if (count) {
      if (arg2 && arg2 > 0) {
        count = arg2;
      }
    } else {
      count = arg2 && arg2 > 0 ? arg2 : Date.now();
    }
    fn2();
    if (!value && typeof window < 'u') {
      value = setInterval2(fn2, 1000);
    }
  } else {
    fn();
    count = 0;
    state.value = 0;
  }
}, {
  immediate: true
});
onUnmounted(() => {
  fn();
});
const computedValue = computed(() => {
  if (props.label) return props.label;
  switch (props.step) {
    case 'thinking':
      return t('streaming.step.thinking');
    case 'writing':
      return t('streaming.step.writing');
    case 'reading_context':
      return t('streaming.step.reading_context');
    case 'planning_episodes':
      return t('streaming.step.planning_episodes');
    case 'writing_story_bible':
      return t('streaming.step.writing_story_bible');
    case 'recommending_styles':
      return t('streaming.step.recommending_styles');
    case 'recommending_models':
      return t('streaming.step.recommending_models');
    case 'writing_script':
      return t('streaming.step.writing_script');
    case 'extracting_characters':
      return t('streaming.step.extracting_characters');
    case 'extracting_scenes':
      return t('streaming.step.extracting_scenes');
    case 'extracting_props':
      return t('streaming.step.extracting_props');
    case 'breaking_storyboards':
      return t('streaming.step.breaking_storyboards');
    case 'advising_storyboards':
      return t('streaming.step.advising_storyboards');
    case 'reviewing_script':
      return t('streaming.step.reviewing_script');
    case 'evaluating_revision':
      return t('streaming.step.evaluating_revision');
    case 'writing_prompt':
      return t('streaming.step.writing_prompt');
    case 'processing':
      return t('streaming.step.processing');
    default:
      return t('streaming.step.starting');
  }
});
const computedValue2 = computed(() => props.step !== 'thinking' ? '' : fn_Sxe(state.value));
const computedValue3 = computed(() => !props.hintCount || props.hintCount <= 0 ? '' : t('streaming.hintCount', {
  n: props.hintCount
}));
</script>

<template>
  <div class="lsl-bar" role="status" aria-live="polite">
    <span class="sh-dot is-brand lsl-dot sh-no-lite-anim" aria-hidden="true" />
    <span class="lsl-label">{{ computedValue }}</span>
    <span v-if="computedValue2" class="lsl-meta" data-testid="lsl-thinking-elapsed">{{ computedValue2 }}</span>
    <span v-if="computedValue3" class="lsl-meta">{{ computedValue3 }}</span>
    <span v-if="progressText" class="lsl-meta">{{ progressText }}</span>
    <button
      v-if="cancellable"
      type="button"
      class="sh-btn sh-btn-ghost sh-btn-sm lsl-cancel"
      @click.stop="$emit('cancel')"
    >{{ cancelLabel || t('streaming.cancel') }}</button>
  </div>
</template>

<style scoped>
.lsl-bar {
  align-items: center;
  color: var(--text-2);
  display: flex;
  font: 400 var(--sh-font-xs)/1.4 var(--font-body);
  gap: var(--sp-2);
  min-height: var(--sh-btn-h-sm);
  min-width: 0;
}

.lsl-dot {
  animation: lsl-pulse 1.4s ease-in-out infinite;
}

@keyframes lsl-pulse {
  0%,
  to {
    opacity: 1;
  }
  50% {
    opacity: .35;
  }
}

:global(html.lite) {
  animation: none !important;
  opacity: 1;
}

@media (prefers-reduced-motion:reduce) {
  .lsl-dot {
    animation: none !important;
    opacity: 1;
  }
}

.lsl-label {
  color: var(--text-1);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lsl-meta {
  color: var(--text-3);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.lsl-cancel {
  color: var(--text-2);
  height: 24px;
  margin-left: auto;
  min-height: 24px;
  padding: 0 var(--sp-2);
}
</style>
