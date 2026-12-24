<script setup>
import { CircleAlertIcon, LoaderCircleIcon, RefreshCwIcon, XIcon } from "lucide-vue-next";
import { onUnmounted, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { const_JW2 } from "@/shared/lib/desktopStatus.js";
import { fn_errorsLocalAuth } from "@/shared/lib/diagnostics.js";
import { fn_static, thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  rows: {
    type: Array,
    default: () => []
  },
  activeCount: {
    type: Number,
    default: 0
  },
  doneCount: {
    type: Number,
    default: 0
  },
  failedCount: {
    type: Number,
    default: 0
  }
});
const emit = defineEmits(['close', 'refresh', 'preview-image', 'recover', 'copy-diagnostics']);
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
function fn2(arg) {
  return t(arg === 'image' ? 'common.serviceType.image' : arg === 'video' ? 'common.serviceType.video' : 'episode.tasks.mergeKind');
}
function fn3(arg) {
  return t(arg === 'completed' ? 'episode.status.done' : arg === 'failed' ? 'episode.status.failed' : 'episode.status.generating');
}
function fn4(arg) {
  return arg === 'completed' ? 'done' : arg === 'failed' ? 'failed' : 'pending';
}
function fn5(arg) {
  return arg ? /^https?:\/\//.test(arg) ? arg : '/' + arg : '';
}
function fn6(arg) {
  if (!arg.createdAt || !arg.completedAt) return '';
  const value = new Date(arg.completedAt).getTime() - new Date(arg.createdAt).getTime();
  return !Number.isFinite(value) || value < 0 ? '' : value >= 60000 ? `${Math.floor(value / 60000)}m${Math.round(value % 60000 / 1000)}s` : `${Math.round(value / 1000)}s`;
}
function fn7(arg) {
  return const_JW2.test(String(arg || '')) ? t('episode.vid.moderationHint') : '';
}
</script>

<template>
  <div v-if="open" class="task-drawer-overlay sh-no-lite-anim" @click.self="emit('close')">
    <aside
      class="task-drawer sh-no-lite-anim"
      role="dialog"
      aria-modal="true"
      :aria-label="t('episode.tasks.title')"
    >
      <header class="task-drawer-head">
        <div class="task-drawer-title-group">
          <h2 class="task-drawer-title">{{ t('episode.tasks.title') }}</h2>
          <span class="task-drawer-meta mono">{{ t('episode.tasks.meta', { n: rows.length }) }}</span>
        </div>
        <div class="task-drawer-head-actions">
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.refresh')"
            :aria-label="t('common.refresh')"
            @click="emit('refresh')"
          >
            <RefreshCwIcon :size="16" :stroke-width="1.75" />
          </button>
          <button
            type="button"
            class="sh-icon-btn dialog-close"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
      </header>
      <div class="task-drawer-metrics">
        <span class="task-drawer-metric">
          <span class="sh-dot is-brand" />
          <span>{{ t('episode.vid.metricPending', { n: activeCount }) }}</span>
        </span>
        <span class="task-drawer-metric">
          <span class="sh-dot is-done" />
          <span>{{ t('episode.vid.metricDone', { n: doneCount }) }}</span>
        </span>
        <span class="task-drawer-metric">
          <span class="sh-dot is-error" />
          <span>{{ t('episode.vid.metricFailed', { n: failedCount }) }}</span>
        </span>
      </div>
      <div v-if="!rows.length" class="task-drawer-empty">
        <div class="empty-title">{{ t('episode.tasks.emptyTitle') }}</div>
        <p class="empty-desc">{{ t('episode.tasks.emptyDesc') }}</p>
      </div>
      <div v-else class="task-drawer-body sh-scroll">
        <div v-for="row in rows" :key="row.key" class="gen-task-row" :class="'is-' + fn4(row.status)">
          <div class="gen-task-preview">
            <video
              v-if="row.previewUrl &amp;&amp; (row.kind === 'video' || row.kind === 'merge')"
              :src="fn5(row.previewUrl)"
              :poster="fn_static(fn5(row.previewUrl)) || undefined"
              controls=""
              preload="none"
              playsinline=""
            />
            <img
              v-else-if="row.previewUrl"
              :src="thumbUrl(fn5(row.previewUrl))"
              :alt="row.targetLabel"
              loading="lazy"
              @error="useImageFallback($event, fn5(row.previewUrl))"
              @click="emit('preview-image', fn5(row.previewUrl), row.targetLabel)"
            >
            <div v-else class="gen-task-empty">
              <LoaderCircleIcon
                v-if="fn4(row.status) === 'pending'"
                :size="16"
                :stroke-width="1.75"
                class="animate-spin"
              />
              <CircleAlertIcon v-else :size="16" :stroke-width="1.75" />
            </div>
            <span class="gen-task-kind">{{ fn2(row.kind) }}</span>
          </div>
          <div class="gen-task-main">
            <div class="gen-task-top">
              <strong class="gen-task-name truncate">{{ row.targetLabel }}</strong>
              <span class="gen-task-status" :class="'is-' + fn4(row.status)">
                <span
                  :class="['sh-dot', fn4(row.status) === 'done' &amp;&amp; 'is-done', fn4(row.status) === 'pending' &amp;&amp; 'is-brand', fn4(row.status) === 'failed' &amp;&amp; 'is-error']"
                />
                <span>{{ fn3(row.status) }}</span>
              </span>
            </div>
            <div class="gen-task-meta-line">
              <span class="gen-task-loc truncate">{{ row.provider }}{{ row.model ? ' · ' + row.model : '' }}</span>
              <template v-if="fn6(row)">
                <span class="gen-task-sep">·</span>
                <span>{{ t('episode.tasks.duration', { dur: fn6(row) }) }}</span>
              </template>
              <span class="gen-task-sep">·</span>
              <span class="mono">#{{ row.id }}</span>
            </div>
            <div v-if="row.errorMsg" class="gen-task-error" :title="row.errorMsg">
              <div class="gen-task-error-text">{{ fn_errorsLocalAuth(row.errorMsg) }}</div>
              <div v-if="row.kind === 'video' &amp;&amp; fn7(row.errorMsg)" class="gen-task-error-hint">{{ fn7(row.errorMsg) }}</div>
              <div v-if="row.kind === 'video'" class="gen-task-error-actions">
                <span v-if="false" />
                <button
                  type="button"
                  class="sh-btn sh-btn-secondary sh-btn-sm"
                  @click.stop="emit('copy-diagnostics', row.id)"
                >{{ t('episode.recovery.diagnostics') }}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.task-drawer-overlay {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  background: #0000000f;
  display: flex;
  inset: 0;
  justify-content: flex-end;
  position: fixed;
  z-index: 118;
}

:global(:root[data-theme=dark] .task-drawer-overlay) {
  background: #00000038;
}

.task-drawer {
  animation: taskDrawerIn var(--sh-dur-panel,.18s) var(--sh-ease);
  background: var(--sh-bg-float);
  border-left: 1px solid var(--border);
  box-shadow: var(--sh-shadow-float);
  color: var(--text-0);
  display: flex;
  flex-direction: column;
  height: 100%;
  width: min(var(--sh-drawer-w,380px),100vw);
}

@keyframes taskDrawerIn {
  0% {
    opacity: 0;
    transform: translate(20px);
  }
  to {
    opacity: 1;
    transform: translate(0);
  }
}

.task-drawer-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 10px;
  height: 48px;
  justify-content: space-between;
  min-height: 48px;
  padding: 0 16px;
}

.task-drawer-title-group {
  align-items: baseline;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.task-drawer-title {
  color: var(--text-0);
  font: 600 16px/1.3 var(--font-body);
  margin: 0;
  white-space: nowrap;
}

.task-drawer-meta {
  color: var(--text-3);
  font-size: 13px;
  white-space: nowrap;
}

.task-drawer-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.task-drawer-metrics {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 14px;
  padding: 8px 16px;
}

.task-drawer-metric {
  align-items: center;
  color: var(--text-2);
  display: inline-flex;
  font-size: 13px;
  gap: 5px;
  white-space: nowrap;
}

.task-drawer-empty {
  align-items: center;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  padding: 36px 24px;
  text-align: center;
}

.empty-title {
  color: var(--text-2);
  font-size: 15px;
  font-weight: 500;
}

.empty-desc {
  color: var(--text-3);
  font-size: 13.5px;
  line-height: 1.6;
  margin: 0;
  max-width: 280px;
}

.task-drawer-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}

.gen-task-row {
  align-items: start;
  background: transparent;
  border-bottom: 1px solid var(--border);
  display: grid;
  gap: 10px;
  grid-template-columns: 64px minmax(0,1fr);
  padding: 10px 16px;
  transition: background var(--sh-dur-hover,.12s) var(--sh-ease);
}

.gen-task-row:hover {
  background: var(--bg-hover);
}

.gen-task-preview {
  aspect-ratio: 16/9;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: 6px;
  margin-top: 2px;
  overflow: hidden;
  position: relative;
  width: 64px;
}

.gen-task-preview img,
.gen-task-preview video {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.gen-task-preview img {
  cursor: zoom-in;
}

.gen-task-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.gen-task-kind {
  background: #00000094;
  border-radius: 3px;
  color: #fff;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  left: 3px;
  padding: 0 4px;
  position: absolute;
  top: 3px;
}

.gen-task-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.gen-task-top {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  min-width: 0;
}

.gen-task-name {
  color: var(--text-0);
  flex: 1;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.35;
  min-width: 0;
}

.gen-task-status {
  align-items: center;
  color: var(--text-2);
  display: inline-flex;
  flex-shrink: 0;
  font-size: 12.5px;
  font-weight: 500;
  gap: 5px;
  white-space: nowrap;
}

.gen-task-status.is-failed {
  color: var(--error);
}

.gen-task-meta-line {
  align-items: center;
  color: var(--text-3);
  display: flex;
  font-size: 12px;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.gen-task-loc {
  color: var(--text-2);
}

.gen-task-sep {
  color: var(--text-3);
  opacity: .5;
}

.gen-task-error {
  color: var(--error);
  display: flex;
  flex-direction: column;
  font-size: 12.5px;
  gap: 4px;
  line-height: 1.45;
  margin-top: 4px;
}

.gen-task-error-text {
  word-break: break-word;
}

.gen-task-error-hint {
  color: var(--text-2);
  font-weight: 500;
}

.gen-task-error-actions {
  align-items: center;
  display: flex;
  gap: 6px;
  margin-top: 2px;
}

@media (prefers-reduced-motion:reduce) {
  .task-drawer {
    animation: none;
  }
}
</style>
