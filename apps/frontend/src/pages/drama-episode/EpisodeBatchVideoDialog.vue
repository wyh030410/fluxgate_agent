<script setup>
import { XIcon } from "lucide-vue-next";
import { onUnmounted, unref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  shotCount: {
    type: Number,
    default: 0
  },
  totalDuration: {
    type: Number,
    default: 0
  },
  modelLabel: {
    type: String,
    default: ''
  },
  resolutionLabel: {
    type: String,
    default: ''
  }
});
const emit = defineEmits(['close', 'confirm']);
const {
  t
} = useI18n();
function fn(arg) {
  if (arg.key === 'Escape') {
    emit('close');
  }
}
watch(() => props.open, arg => {
  if (!(typeof window > 'u')) {
    if (arg) {
      window.addEventListener('keydown', fn);
    } else {
      window.removeEventListener('keydown', fn);
    }
  }
}, {
  immediate: true
});
onUnmounted(() => {
  if (typeof window < 'u') {
    window.removeEventListener('keydown', fn);
  }
});
</script>

<template>
  <div v-if="open" class="sh-overlay batch-video-overlay" @click.self="emit('close')">
    <section
      class="sh-dialog batch-video-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="t('episode.vid.confirmTitle')"
    >
      <header class="sh-dialog-head">
        <h2 class="sh-dialog-title">{{ t('episode.vid.confirmTitle') }}</h2>
        <button
          type="button"
          class="sh-icon-btn dialog-close"
          :title="t('common.close')"
          :aria-label="t('common.close')"
          @click="emit('close')"
        >
          <XIcon :size="16" :stroke-width="1.75" />
        </button>
      </header>
      <div class="sh-dialog-body batch-video-body">
        <div class="batch-video-row">
          <span>{{ t('episode.vid.confirmShots') }}</span>
          <strong>{{ t('episode.vid.confirmShotsValue', { n: shotCount }) }}</strong>
        </div>
        <div class="batch-video-row">
          <span>{{ t('episode.vid.confirmTotal') }}</span>
          <strong>{{ t('episode.vid.confirmApprox', { n: totalDuration }) }}</strong>
        </div>
        <div class="batch-video-row">
          <span>{{ t('episode.vid.confirmModel') }}</span>
          <strong>{{ modelLabel || t('episode.vid.defaultModel') }}</strong>
        </div>
        <div class="batch-video-row">
          <span>{{ t('episode.vid.confirmResolution') }}</span>
          <strong>{{ resolutionLabel }}</strong>
        </div>
        <p class="batch-video-note">{{ t('episode.vid.confirmNote') }}</p>
      </div>
      <footer class="sh-dialog-foot">
        <button type="button" class="sh-btn sh-btn-secondary" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button type="button" class="sh-btn sh-btn-primary" @click="emit('confirm')">{{ t('episode.vid.confirmStart', { n: shotCount }) }}</button>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.batch-video-dialog {
  width: min(440px,calc(100vw - 48px));
}

.batch-video-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.batch-video-row {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  display: flex;
  font-size: 14px;
  gap: 12px;
  justify-content: space-between;
  padding: 9px 12px;
}

.batch-video-row strong {
  color: var(--text-0);
  font-weight: 600;
}

.batch-video-note {
  color: var(--text-3);
  font-size: 13px;
  line-height: 1.55;
  margin: 4px 0 0;
}
</style>
