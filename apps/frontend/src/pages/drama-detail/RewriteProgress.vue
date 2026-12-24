<script setup>
import { computed, onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";

defineEmits(['cancel']);
const props = defineProps({
  title: {
    type: String,
    required: true
  },
  startedAt: {
    type: Number,
    required: true
  },
  expectedSec: {
    type: Number,
    default: 60
  },
  done: {
    type: Boolean,
    default: false
  },
  charsGenerated: {
    type: Number,
    default: 0
  },
  cancellable: {
    type: Boolean,
    default: false
  }
});
const {
  t
} = useI18n();
const state = ref(Date.now());
let value = null;
onMounted(() => {
  value = setInterval2(() => {
    state.value = Date.now();
  }, 500);
});
onBeforeUnmount(() => clearInterval(value));
const computedValue = computed(() => Math.max(0, (state.value - props.startedAt) / 1000));
const t2 = computed(() => {
  const value2 = Math.floor(computedValue.value);
  return `${String(Math.floor(value2 / 60)).padStart(2, '0')}:${String(value2 % 60).padStart(2, '0')}`;
});
const computedValue2 = computed(() => {
  if (props.done) return 100;
  const value2 = Math.max(10, props.expectedSec / 2);
  return Math.min(92, 4 + 96 * (1 - Math.exp(-computedValue.value / value2)));
});
const computedValue3 = computed(() => {
  const value2 = Math.max(1, Math.round(props.expectedSec * 0.5 / 60)),
    value3 = Math.max(value2 + 1, Math.round(props.expectedSec * 1.6 / 60));
  return [value2, value3];
});
</script>

<template>
  <div
    class="rwp"
    :class="{ done: done }"
    role="progressbar"
    :aria-label="title"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(computedValue2)"
    :aria-busy="!done"
  >
    <div class="rwp-row">
      <span class="rwp-icon" aria-hidden="true">
        <svg
          v-if="done"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span v-else class="rwp-spin" />
      </span>
      <span class="rwp-title">{{ done ? t('rewrite.progress.done') : title }}</span>
      <span v-if="!done &amp;&amp; charsGenerated > 0" class="rwp-chars mono">{{ t('streaming.charsGenerated', { n: charsGenerated }) }}</span>
      <span class="rwp-time mono">{{ t('rewrite.progress.elapsed', { t: t2 }) }}</span>
      <button
        v-if="!done &amp;&amp; cancellable"
        type="button"
        class="sh-btn sh-btn-ghost sh-btn-sm rwp-cancel"
        @click.stop="$emit('cancel')"
      >{{ t('streaming.cancel') }}</button>
    </div>
    <div class="rwp-track">
      <div class="rwp-bar" :style="{ width: `${computedValue2}%` }" />
    </div>
    <p v-if="!done" class="rwp-hint">{{ t('rewrite.progress.hint', { min: computedValue3[0], max: computedValue3[1] }) }}</p>
  </div>
</template>

<style scoped>
.rwp {
  animation: rwp-in .18s var(--ease-out);
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  margin: 0 16px 12px;
  padding: 10px 14px;
  transition: border-color .2s var(--ease-out),background .2s var(--ease-out);
}

.rwp.done {
  border-color: color-mix(in srgb,var(--success) 45%,var(--border));
}

@keyframes rwp-in {
  0% {
    opacity: 0;
    transform: translateY(-4px);
  }
}

.rwp-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rwp-icon {
  color: var(--brand);
  display: inline-flex;
  justify-content: center;
  width: 16px;
}

.rwp.done .rwp-icon {
  color: var(--success);
}

.rwp-spin {
  animation: rwp-spin .8s linear infinite;
  border: 2px solid color-mix(in srgb,currentColor 25%,transparent);
  border-radius: 50%;
  border-top-color: currentcolor;
  height: 13px;
  width: 13px;
}

@keyframes rwp-spin {
  to {
    transform: rotate(1turn);
  }
}

.rwp-title {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 600;
}

.rwp-chars {
  color: var(--text-2);
}

.rwp-chars,
.rwp-time {
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.rwp-time {
  color: var(--text-3);
  margin-left: auto;
}

.rwp-cancel {
  margin-left: 4px;
}

.rwp-track {
  background: var(--bg-3);
  border-radius: 2px;
  height: 4px;
  margin-top: 8px;
  overflow: hidden;
  position: relative;
}

.rwp-bar {
  background: var(--brand);
  border-radius: inherit;
  height: 100%;
  transition: width .5s linear,background .2s var(--ease-out);
}

.rwp.done .rwp-bar {
  background: var(--success);
  transition: width .3s var(--ease-out),background .2s var(--ease-out);
}

.rwp-hint {
  color: var(--text-3);
  font-size: 11.5px;
  margin: 6px 0 0;
}

:global(html.lite) {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .rwp,
  .rwp-spin {
    animation: none;
  }
  .rwp-bar {
    transition: none;
  }
}
</style>
