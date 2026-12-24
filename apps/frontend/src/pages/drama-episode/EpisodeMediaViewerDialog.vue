<script setup>
import { DownloadIcon, XIcon } from "lucide-vue-next";
import { computed, onUnmounted, unref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  imageViewer: {
    type: Object,
    required: true
  },
  previewShot: {
    type: Object,
    default: null
  },
  shotNumber: {
    type: Number,
    default: 0
  },
  shotVideoUrl: {
    type: String,
    default: ''
  },
  activeMerge: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['close-image', 'close-shot', 'close-merge']);
const {
  t
} = useI18n();
const computedValue = computed(() => !!(props.imageViewer?.open && props.imageViewer?.src || props.previewShot || props.activeMerge));
function fn(arg) {
  if (arg.key === 'Escape') {
    if (props.imageViewer?.open) {
      emit('close-image');
    } else {
      if (props.previewShot) {
        emit('close-shot');
      } else {
        if (props.activeMerge) {
          emit('close-merge');
        }
      }
    }
  }
}
watch(computedValue, arg => {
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
function fn2(arg) {
  if (!arg) return '';
  const date = new Date(arg);
  if (Number.isNaN(date.getTime())) return '';
  const fn3 = arg2 => String(arg2).padStart(2, '0');
  return `${fn3(date.getMonth() + 1)}-${fn3(date.getDate())} ${fn3(date.getHours())}:${fn3(date.getMinutes())}`;
}
</script>

<template>
  <div
    v-if="imageViewer.open &amp;&amp; imageViewer.src"
    class="sh-overlay image-viewer-overlay"
    @click.self="emit('close-image')"
  >
    <section
      class="sh-dialog image-viewer-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="imageViewer.title || t('episode.viewer.imagePreview')"
    >
      <header class="sh-dialog-head image-viewer-head">
        <h2 class="sh-dialog-title image-viewer-title">{{ imageViewer.title || t('episode.viewer.imagePreview') }}</h2>
        <button
          type="button"
          class="sh-icon-btn dialog-close"
          :title="t('common.close')"
          :aria-label="t('common.close')"
          @click="emit('close-image')"
        >
          <XIcon :size="16" :stroke-width="1.75" />
        </button>
      </header>
      <div class="sh-dialog-body image-viewer-body">
        <img
          :src="imageViewer.src"
          :alt="imageViewer.title || t('episode.viewer.imagePreview')"
          class="image-viewer-img"
        >
      </div>
    </section>
  </div>
  <div v-if="previewShot" class="sh-overlay image-viewer-overlay" @click.self="emit('close-shot')">
    <section
      class="sh-dialog image-viewer-dialog merge-viewer-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="t('episode.export.shotPreview', { n: shotNumber })"
    >
      <header class="sh-dialog-head image-viewer-head">
        <div class="viewer-title-group">
          <h2 class="sh-dialog-title image-viewer-title">{{ t('episode.export.shotPreview', { n: shotNumber }) }}</h2>
          <span v-if="previewShot.duration" class="viewer-sub mono">{{ previewShot.duration }}s</span>
        </div>
        <div class="viewer-head-actions">
          <a :href="'/' + shotVideoUrl" download="" class="sh-btn sh-btn-secondary sh-btn-sm">
            <DownloadIcon :size="14" :stroke-width="1.75" />
            <span>{{ t('common.download') }}</span>
          </a>
          <button
            type="button"
            class="sh-icon-btn dialog-close"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="emit('close-shot')"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
      </header>
      <div class="sh-dialog-body merge-viewer-body">
        <video
          :key="previewShot.id"
          :src="'/' + shotVideoUrl"
          controls=""
          autoplay=""
          playsinline=""
          class="merge-viewer-video"
        />
      </div>
    </section>
  </div>
  <div v-if="activeMerge" class="sh-overlay image-viewer-overlay" @click.self="emit('close-merge')">
    <section
      class="sh-dialog image-viewer-dialog merge-viewer-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="t('episode.viewer.filmPreview')"
    >
      <header class="sh-dialog-head image-viewer-head">
        <div class="viewer-title-group">
          <h2 class="sh-dialog-title image-viewer-title">{{ t('episode.viewer.filmPreview') }}</h2>
          <span class="viewer-sub mono">{{ fn2(activeMerge.created_at) }}<template v-if="activeMerge.duration"> · {{ activeMerge.duration }}s</template></span>
        </div>
        <div class="viewer-head-actions">
          <a :href="'/' + activeMerge.merged_url" download="" class="sh-btn sh-btn-secondary sh-btn-sm">
            <DownloadIcon :size="14" :stroke-width="1.75" />
            <span>{{ t('episode.viewer.downloadFilm') }}</span>
          </a>
          <button
            type="button"
            class="sh-icon-btn dialog-close"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="emit('close-merge')"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
      </header>
      <div class="sh-dialog-body merge-viewer-body">
        <video
          :key="activeMerge.id"
          :src="'/' + activeMerge.merged_url"
          controls=""
          autoplay=""
          playsinline=""
          class="merge-viewer-video"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.image-viewer-overlay {
  padding: 24px;
  z-index: 120;
}

.image-viewer-dialog {
  max-height: calc(100vh - 48px);
}

.image-viewer-dialog,
.merge-viewer-dialog {
  width: min(1040px,calc(100vw - 48px));
}

.viewer-title-group {
  align-items: baseline;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.viewer-sub {
  color: var(--text-3);
  font-size: 12px;
}

.viewer-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  margin-left: auto;
}

.image-viewer-body,
.merge-viewer-body {
  align-items: center;
  display: flex;
  justify-content: center;
}

.image-viewer-img {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  display: block;
  max-height: calc(100vh - 156px);
  max-width: 100%;
}

.merge-viewer-video {
  background: #000;
  border-radius: var(--sh-radius-md);
  display: block;
  max-height: calc(100vh - 180px);
  width: 100%;
}

@media (max-width:1080px) {
  .image-viewer-overlay {
    padding: 16px;
  }
  .image-viewer-dialog {
    max-height: calc(100vh - 32px);
    width: calc(100vw - 32px);
  }
}
</style>
