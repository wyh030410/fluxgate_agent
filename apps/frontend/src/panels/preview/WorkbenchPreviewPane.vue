<script lang="ts">
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CopyIcon, FileCodeIcon, FileTextIcon, FilmIcon, ImageIcon, Maximize2Icon, RefreshCwIcon, RotateCcwIcon, ShieldAlertIcon, XIcon, ZoomInIcon, ZoomOutIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";
import WbToolbar from "@/ui/toolbar/WbToolbar.vue";
import { fn_Pt2 } from "@/panels/preview/lib/previewLoaders.js";

function fn_previewHtmlNoticeSandboxed(arg = {}) {
  const noticeKeys = ['workbench.preview.htmlNotice.sandboxed'];
  return arg.remoteRestricted && noticeKeys.push('workbench.preview.htmlNotice.noNetwork'), arg.disableScripts ? (noticeKeys.push('workbench.preview.htmlNotice.noScripts'), {
    sandboxAttr: '',
    noticeKeys
  }) : {
    sandboxAttr: 'allow-scripts',
    noticeKeys
  };
}
function fn_yt(arg = {}) {
  const value = fn_Pt2(arg),
    state = shallowRef(value.getState()),
    copied = ref(false),
    value2 = value.subscribe(value3 => {
      state.value = value3;
    });
  onBeforeUnmount(() => {
    value2();
    value.close();
  });
  const htmlSandboxPolicy = computed(() => fn_previewHtmlNoticeSandboxed({
    remoteRestricted: state.value.descriptor?.remoteRestricted,
    disableScripts: state.value.descriptor?.disableScripts
  }));
  return {
    state,
    copied,
    htmlSandboxPolicy,
    open: value.open,
    retry: value.retry,
    close: value.close,
    nextPage: value.nextPage,
    prevPage: value.prevPage,
    goToPage: value.goToPage,
    renderCurrentPdfPage: value.renderCurrentPdfPage,
    getCurrentPdfPageText: value.getCurrentPdfPageText,
    zoomInPdf: value.zoomInPdf,
    zoomOutPdf: value.zoomOutPdf,
    resetPdfZoom: value.resetPdfZoom,
    togglePdfFitWidth: value.togglePdfFitWidth,
    fitPdfWidth: value.fitPdfWidth,
    zoomInImage: value.zoomInImage,
    zoomOutImage: value.zoomOutImage,
    resetImageZoom: value.resetImageZoom,
    toggleImageFitMode: value.toggleImageFitMode,
    setImageDimensions: value.setImageDimensions,
    setImageError: value.setImageError,
    setVideoMetadata: value.setVideoMetadata,
    setVideoTime: value.setVideoTime,
    setVideoPlaying: value.setVideoPlaying,
    setVideoError: value.setVideoError
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  target: {},
  workspaceRoot: {},
  bridge: {},
  embedded: {
    type: Boolean
  },
  toolsTarget: {}
});
const emit = defineEmits(['close', 'loaded', 'error']);
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const value = fn_yt({
  getBridge: () => props.bridge ?? undefined,
  getDefaultWorkspaceRoot: () => props.workspaceRoot ?? null
});
const pdfCanvasRef = ref(null);
const pdfContainerRef = ref(null);
const pdfStageRef = ref(null);
const copyBtnRef = ref(null);
const state = value.state;
const computedValue = computed(() => state.value.descriptor);
const computedValue2 = computed(() => state.value.pdf);
const computedValue3 = computed(() => state.value.image);
const computedValue4 = computed(() => state.value.video);
const computedValue5 = computed(() => state.value.error);
const computedValue6 = computed(() => state.value.status === 'ready' && (computedValue.value?.kind === 'pdf' || computedValue.value?.kind === 'image'));
function fn(arg) {
  switch (arg) {
    case 'html':
      return t('workbench.preview.kind.html');
    case 'pdf':
      return t('workbench.preview.kind.pdf');
    case 'image':
      return t('workbench.preview.kind.image');
    case 'video':
      return t('workbench.preview.kind.video');
  }
}
function fn2(arg) {
  switch (arg) {
    case 'NOT_FOUND':
      return {
        title: t('workbench.preview.error.NOT_FOUND.title'),
        reason: t('workbench.preview.error.NOT_FOUND.reason'),
        action: t('workbench.preview.error.NOT_FOUND.action')
      };
    case 'PERMISSION_DENIED':
      return {
        title: t('workbench.preview.error.PERMISSION_DENIED.title'),
        reason: t('workbench.preview.error.PERMISSION_DENIED.reason'),
        action: t('workbench.preview.error.PERMISSION_DENIED.action')
      };
    case 'FORBIDDEN':
      return {
        title: t('workbench.preview.error.FORBIDDEN.title'),
        reason: t('workbench.preview.error.FORBIDDEN.reason'),
        action: t('workbench.preview.error.FORBIDDEN.action')
      };
    case 'WORKSPACE_PATH_OUTSIDE':
      return {
        title: t('workbench.preview.error.WORKSPACE_PATH_OUTSIDE.title'),
        reason: t('workbench.preview.error.WORKSPACE_PATH_OUTSIDE.reason'),
        action: t('workbench.preview.error.WORKSPACE_PATH_OUTSIDE.action')
      };
    case 'UNSUPPORTED_TYPE':
      return {
        title: t('workbench.preview.error.UNSUPPORTED_TYPE.title'),
        reason: t('workbench.preview.error.UNSUPPORTED_TYPE.reason'),
        action: t('workbench.preview.error.UNSUPPORTED_TYPE.action')
      };
    case 'NOT_A_FILE':
      return {
        title: t('workbench.preview.error.NOT_A_FILE.title'),
        reason: t('workbench.preview.error.NOT_A_FILE.reason'),
        action: t('workbench.preview.error.NOT_A_FILE.action')
      };
    case 'CORRUPT_FILE':
      return {
        title: t('workbench.preview.error.CORRUPT_FILE.title'),
        reason: t('workbench.preview.error.CORRUPT_FILE.reason'),
        action: t('workbench.preview.error.CORRUPT_FILE.action')
      };
    case 'BRIDGE_UNAVAILABLE':
      return {
        title: t('workbench.preview.error.BRIDGE_UNAVAILABLE.title'),
        reason: t('workbench.preview.error.BRIDGE_UNAVAILABLE.reason'),
        action: t('workbench.preview.error.BRIDGE_UNAVAILABLE.action')
      };
    default:
      return {
        title: t('workbench.preview.error.LOAD_FAILED.title'),
        reason: t('workbench.preview.error.LOAD_FAILED.reason'),
        action: t('workbench.preview.error.LOAD_FAILED.action')
      };
  }
}
const computedValue7 = computed(() => computedValue5.value ? fn2(computedValue5.value.code) : null);
const computedValue8 = computed(() => {
  if (computedValue3.value.fitMode === 'contain') return {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain'
  };
  const value2 = Math.round(computedValue3.value.scale * 100);
  return {
    width: computedValue3.value.naturalWidth ? `${Math.round(computedValue3.value.naturalWidth * computedValue3.value.scale)}px` : `${value2}%`,
    maxWidth: 'none',
    maxHeight: 'none'
  };
});
async function fn3() {
  await nextTick();
  const value2 = pdfCanvasRef.value;
  if (!value2 || state.value.status !== 'ready' || computedValue.value?.kind !== 'pdf') return;
  value.fitPdfWidth(pdfStageRef.value?.clientWidth);
  await value.renderCurrentPdfPage(value2);
}
let fitTimer;
const stageSize = new ResizeObserver(() => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(() => value.fitPdfWidth(pdfStageRef.value?.clientWidth), 80);
});
watch(pdfStageRef, arg => {
  stageSize.disconnect();
  if (arg) stageSize.observe(arg);
});
onBeforeUnmount(() => {
  clearTimeout(fitTimer);
  stageSize.disconnect();
});
async function open(arg) {
  const value2 = await value.open(arg);
  if (value2.status === 'ready' && value2.descriptor) {
    emit('loaded', {
      kind: value2.descriptor.kind,
      path: value2.descriptor.relativePath
    });
    if (value2.descriptor.kind === 'pdf') {
      await fn3();
    }
  } else {
    if (value2.status === 'error' && value2.error) {
      emit('error', {
        code: value2.error.code,
        path: arg.path
      });
    }
  }
}
// Lists of sources: one getter that returns a new array counts as changed every time, and drawing changes the state.
watch([() => props.target?.path, () => props.target?.request, () => props.target?.workspaceRoot, () => props.workspaceRoot, () => props.target?.disableScripts, () => props.target?.remoteRestricted], async ([arg]) => {
  if (arg && props.target) {
    await open({
      ...props.target,
      workspaceRoot: props.target.workspaceRoot ?? props.workspaceRoot ?? null
    });
  }
}, {
  immediate: true
});
watch([() => computedValue2.value.currentPage, () => computedValue2.value.scale], async () => {
  if (state.value.status === 'ready' && computedValue.value?.kind === 'pdf') {
    await fn3();
  }
});
onMounted(async () => {
  if (state.value.status === 'ready' && computedValue.value?.kind === 'pdf') {
    await fn3();
  }
});
async function handleClick() {
  const value2 = computedValue.value?.relativePath ?? state.value.target?.path ?? '';
  if (value2) try {
    await navigator.clipboard?.writeText(value2);
    value.copied.value = true;
    if (copyBtnRef.value) {
      anchoredToast.show(copyBtnRef.value, t('workbench.preview.copied'));
    }
    setTimeout(() => {
      value.copied.value = false;
    }, 1500);
  } catch {}
}
async function close() {
  await value.close();
  emit('close');
}
function handleLoad(arg) {
  const target2 = arg.target;
  if (target2 && target2.naturalWidth > 0) {
    value.setImageDimensions(target2.naturalWidth, target2.naturalHeight);
  }
}
function handleError() {
  value.setImageError();
}
function handleLoadedmetadata(arg) {
  const target2 = arg.target;
  if (target2 && Number.isFinite(target2.duration)) {
    value.setVideoMetadata(target2.duration);
  }
}
function handleTimeupdate(arg) {
  const target2 = arg.target;
  if (target2 && Number.isFinite(target2.currentTime)) {
    value.setVideoTime(target2.currentTime);
  }
}
function handleError2() {
  value.setVideoError();
}
function handleClick2() {
  const clientWidth = pdfStageRef.value?.clientWidth;
  value.togglePdfFitWidth(clientWidth);
}
function handleKeydown(arg) {
  state.value.status !== 'ready' || computedValue.value?.kind !== 'pdf' || (arg.key === 'ArrowRight' || arg.key === 'PageDown' ? (arg.preventDefault(), value.nextPage()) : (arg.key === 'ArrowLeft' || arg.key === 'PageUp') && (arg.preventDefault(), value.prevPage()));
}
defineExpose({
  open,
  retry: value.retry,
  close,
  nextPage: value.nextPage,
  prevPage: value.prevPage,
  goToPage: value.goToPage,
  state
});
</script>

<template>
  <section
    class="wb-preview-pane"
    :class="{ 'is-embedded': embedded }"
    tabindex="0"
    :aria-label="t('workbench.preview.title')"
    @keydown="handleKeydown"
  >
    <Teleport defer="" :to="toolsTarget || 'body'" :disabled="!embedded || !toolsTarget">
      <header class="wb-preview-header" :class="{ 'is-embedded': embedded }" data-pane-tools-of="preview">
        <div v-if="!embedded || computedValue || state.target" class="wb-preview-title-group">
          <span class="wb-preview-kind-icon" aria-hidden="true">
            <FileCodeIcon v-if="computedValue?.kind === 'html'" :size="18" :stroke-width="1.75" />
            <FileTextIcon v-else-if="computedValue?.kind === 'pdf'" :size="18" :stroke-width="1.75" />
            <ImageIcon v-else-if="computedValue?.kind === 'image'" :size="18" :stroke-width="1.75" />
            <FilmIcon v-else-if="computedValue?.kind === 'video'" :size="18" :stroke-width="1.75" />
            <FileTextIcon v-else :size="18" :stroke-width="1.75" />
          </span>
          <WbTooltip :text="computedValue?.relativePath || state.target?.path || t('workbench.preview.title')">
            <span class="wb-preview-filename">{{ computedValue?.fileName || state.target?.path || t('workbench.preview.title') }}</span>
          </WbTooltip>
          <WbBadge v-if="computedValue" variant="neutral" size="sm" class="wb-preview-kind-badge">{{ fn(computedValue.kind) }}</WbBadge>
          <WbTooltip
            v-if="computedValue || state.target?.path"
            :text="value.copied.value ? t('workbench.preview.copied') : t('workbench.preview.copyPath')"
          >
            <button
              ref_key="copyBtnRef"
              ref="copyBtnRef"
              type="button"
              class="wb-preview-icon-btn"
              :aria-label="value.copied.value ? t('workbench.preview.copied') : t('workbench.preview.copyPath')"
              @click="handleClick"
            >
              <CheckIcon v-if="value.copied.value" :size="18" :stroke-width="1.75" aria-hidden="true" />
              <CopyIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
        <div class="wb-preview-controls">
          <template v-if="state.status === 'ready' &amp;&amp; computedValue?.kind === 'video'">
            <span class="wb-preview-status-dot is-ready" aria-hidden="true" />
            <span class="wb-preview-meta-text" data-testid="video-status">{{ computedValue4.paused ? computedValue4.ready ? t('workbench.preview.video.ready') : t('workbench.preview.video.paused') : t('workbench.preview.video.playing') }}</span>
          </template>
          <WbTooltip v-if="state.target" :text="t('workbench.preview.reload')">
            <button
              type="button"
              class="wb-preview-icon-btn"
              data-testid="preview-reload"
              :aria-label="t('workbench.preview.reload')"
              @click="value.retry()"
            >
              <RefreshCwIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip v-if="!embedded" :text="t('workbench.preview.close')">
            <button
              v-if="!embedded"
              type="button"
              class="wb-preview-icon-btn"
              data-testid="preview-close"
              :aria-label="t('workbench.preview.close')"
              @click="close"
            >
              <XIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
      </header>
    </Teleport>
    <div
      v-if="state.status === 'ready' &amp;&amp; computedValue?.kind === 'html'"
      class="wb-preview-notice-bar"
      data-testid="html-notice-bar"
    >
      <WbBadge variant="neutral" size="sm">{{ t('workbench.preview.htmlNotice.sandboxed') }}</WbBadge>
      <WbBadge v-if="computedValue.remoteRestricted" variant="info" size="sm">{{ t('workbench.preview.htmlNotice.noNetwork') }}</WbBadge>
      <WbBadge v-if="computedValue.disableScripts" variant="warning" size="sm">{{ t('workbench.preview.htmlNotice.noScripts') }}</WbBadge>
    </div>
    <div ref_key="pdfContainerRef" ref="pdfContainerRef" class="wb-preview-body">
      <div v-if="state.status === 'empty'" class="wb-preview-empty" data-testid="preview-empty">
        <PaneEmpty art="preview" :description="t('workbench.preview.empty')" />
      </div>
      <div
        v-else-if="state.status === 'loading'"
        class="wb-preview-loading"
        role="status"
        data-testid="preview-loading"
      >
        <div class="wb-preview-skeleton-card">
          <WbSkeleton height="16px" width="48%" />
          <WbSkeleton height="180px" width="100%" />
          <div class="wb-preview-loading-caption">
            <WbSpinner size="xs" />
            <span>{{ t('workbench.preview.loading') }}</span>
          </div>
        </div>
      </div>
      <div
        v-else-if="state.status === 'error' &amp;&amp; computedValue5 &amp;&amp; computedValue7"
        class="wb-preview-error"
        role="alert"
        data-testid="preview-error"
      >
        <div class="wb-preview-error-card">
          <div class="wb-preview-error-head">
            <span class="wb-preview-status-dot is-error" aria-hidden="true" />
            <WbBadge variant="danger" size="sm" data-testid="preview-error-code">{{ computedValue5.code }}</WbBadge>
          </div>
          <WbEmpty :title="computedValue7.title">
            <template #icon>
              <ShieldAlertIcon :size="22" :stroke-width="1.6" />
            </template>
            <template #title>
              <span data-testid="preview-error-title">{{ computedValue7.title }}</span>
            </template>
            <template #description>
              <span data-testid="preview-error-message">{{ computedValue7.reason }} {{ computedValue7.action }}</span>
            </template>
            <template v-if="computedValue5.retryable" #actions>
              <WbButton variant="outline" size="sm" data-testid="preview-error-retry" @click="value.retry()"><template #icon>
                  <RotateCcwIcon :size="14" :stroke-width="1.75" />
                </template> {{ t('workbench.preview.retry') }}</WbButton>
            </template>
          </WbEmpty>
        </div>
      </div>
      <div
        v-else-if="state.status === 'ready' &amp;&amp; computedValue?.kind === 'html'"
        class="wb-preview-stage is-html"
        data-testid="preview-stage-html"
      >
        <iframe
          class="wb-preview-html-frame"
          data-testid="preview-html-iframe"
          :src="computedValue.url"
          :sandbox="value.htmlSandboxPolicy.value.sandboxAttr"
          :title="computedValue.fileName"
        />
      </div>
      <div
        v-else-if="state.status === 'ready' &amp;&amp; computedValue?.kind === 'pdf'"
        ref="pdfStageRef"
        class="wb-preview-stage is-pdf"
        data-testid="preview-stage-pdf"
      >
        <div class="wb-preview-pdf-sheet">
          <canvas
            ref_key="pdfCanvasRef"
            ref="pdfCanvasRef"
            class="wb-preview-pdf-canvas"
            data-testid="preview-pdf-canvas"
          />
          <div v-if="computedValue2.rendering" class="wb-preview-pdf-rendering" role="status">
            <WbSpinner size="sm" />
            <span>{{ t('workbench.preview.pdf.rendering') }}</span>
          </div>
        </div>
      </div>
      <div
        v-else-if="state.status === 'ready' &amp;&amp; computedValue?.kind === 'image'"
        class="wb-preview-stage is-image"
        data-testid="preview-stage-image"
      >
        <img
          class="wb-preview-image"
          data-testid="preview-image-element"
          :src="computedValue.url"
          :alt="computedValue.fileName"
          :style="computedValue8"
          @load="handleLoad"
          @error="handleError"
        >
      </div>
      <div
        v-else-if="state.status === 'ready' &amp;&amp; computedValue?.kind === 'video'"
        class="wb-preview-stage is-video"
        data-testid="preview-stage-video"
      >
        <video
          class="wb-preview-video"
          data-testid="preview-video-element"
          :src="computedValue.url"
          controls=""
          preload="metadata"
          @loadedmetadata="handleLoadedmetadata"
          @timeupdate="handleTimeupdate"
          @play="value.setVideoPlaying(true)"
          @pause="value.setVideoPlaying(false)"
          @error="handleError2"
        />
      </div>
      <div v-if="computedValue6" class="wb-preview-floating-bar">
        <WbToolbar :aria-label="t('workbench.preview.title')" class="wb-preview-toolbar">
          <template v-if="computedValue?.kind === 'pdf'">
            <WbGroup>
              <WbTooltip :text="t('workbench.preview.pdf.prevPage')">
                <span class="wb-preview-btn-wrap">
                  <button
                    type="button"
                    class="wb-preview-icon-btn"
                    data-testid="pdf-prev-page"
                    :disabled="computedValue2.currentPage <= 1"
                    :aria-label="t('workbench.preview.pdf.prevPage')"
                    @click="value.prevPage()"
                  >
                    <ChevronLeftIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                  </button>
                </span>
              </WbTooltip>
              <span class="wb-preview-page-indicator" data-testid="pdf-page-indicator">{{ t('workbench.preview.pdf.pageStatus', { current: computedValue2.currentPage, total: computedValue2.totalPages }) }}</span>
              <WbTooltip :text="t('workbench.preview.pdf.nextPage')">
                <span class="wb-preview-btn-wrap">
                  <button
                    type="button"
                    class="wb-preview-icon-btn"
                    data-testid="pdf-next-page"
                    :disabled="computedValue2.currentPage >= computedValue2.totalPages"
                    :aria-label="t('workbench.preview.pdf.nextPage')"
                    @click="value.nextPage()"
                  >
                    <ChevronRightIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                  </button>
                </span>
              </WbTooltip>
            </WbGroup>
            <span class="wb-preview-divider" aria-hidden="true" />
            <WbGroup>
              <WbTooltip :text="t('workbench.preview.pdf.zoomOut')">
                <button
                  type="button"
                  class="wb-preview-icon-btn"
                  data-testid="pdf-zoom-out"
                  :aria-label="t('workbench.preview.pdf.zoomOut')"
                  @click="value.zoomOutPdf()"
                >
                  <ZoomOutIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
              <WbTooltip :text="t('workbench.preview.pdf.zoomReset')">
                <button
                  type="button"
                  class="wb-preview-zoom-label"
                  data-testid="pdf-zoom-reset"
                  :aria-label="t('workbench.preview.pdf.zoomReset')"
                  @click="value.resetPdfZoom()"
                >{{ Math.round(computedValue2.scale * 100) }}% </button>
              </WbTooltip>
              <WbTooltip :text="t('workbench.preview.pdf.zoomIn')">
                <button
                  type="button"
                  class="wb-preview-icon-btn"
                  data-testid="pdf-zoom-in"
                  :aria-label="t('workbench.preview.pdf.zoomIn')"
                  @click="value.zoomInPdf()"
                >
                  <ZoomInIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
              <WbTooltip :text="t('workbench.preview.pdf.fitWidth')">
                <button
                  type="button"
                  class="wb-preview-icon-btn"
                  :class="{ 'is-active': computedValue2.fitToWidth }"
                  data-testid="pdf-fit-width"
                  :aria-pressed="computedValue2.fitToWidth"
                  :aria-label="t('workbench.preview.pdf.fitWidth')"
                  @click="handleClick2"
                >
                  <Maximize2Icon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
            </WbGroup>
          </template>
          <template v-else-if="computedValue?.kind === 'image'">
            <span
              v-if="computedValue3.naturalWidth &amp;&amp; computedValue3.naturalHeight"
              class="wb-preview-meta-text"
              data-testid="image-dimensions"
            >{{ computedValue3.naturalWidth }} × {{ computedValue3.naturalHeight }}</span>
            <span
              v-if="computedValue3.naturalWidth &amp;&amp; computedValue3.naturalHeight"
              class="wb-preview-divider"
              aria-hidden="true"
            />
            <WbGroup>
              <WbTooltip :text="t('workbench.preview.image.zoomOut')">
                <button
                  type="button"
                  class="wb-preview-icon-btn"
                  data-testid="image-zoom-out"
                  :aria-label="t('workbench.preview.image.zoomOut')"
                  @click="value.zoomOutImage()"
                >
                  <ZoomOutIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
              <WbTooltip :text="t('workbench.preview.image.zoomReset')">
                <button
                  type="button"
                  class="wb-preview-zoom-label"
                  data-testid="image-zoom-reset"
                  :aria-label="t('workbench.preview.image.zoomReset')"
                  @click="value.resetImageZoom()"
                >{{ Math.round(computedValue3.scale * 100) }}% </button>
              </WbTooltip>
              <WbTooltip :text="t('workbench.preview.image.zoomIn')">
                <button
                  type="button"
                  class="wb-preview-icon-btn"
                  data-testid="image-zoom-in"
                  :aria-label="t('workbench.preview.image.zoomIn')"
                  @click="value.zoomInImage()"
                >
                  <ZoomInIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
              <WbTooltip :text="t('workbench.preview.image.fitContain')">
                <button
                  type="button"
                  class="wb-preview-icon-btn"
                  :class="{ 'is-active': computedValue3.fitMode === 'contain' }"
                  data-testid="image-fit-toggle"
                  :aria-pressed="computedValue3.fitMode === 'contain'"
                  :aria-label="t('workbench.preview.image.fitContain')"
                  @click="value.toggleImageFitMode()"
                >
                  <Maximize2Icon :size="18" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
            </WbGroup>
          </template>
        </WbToolbar>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wb-preview-pane {
  background: var(--wb-bg-surface);
  border-left: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 200px;
  min-width: var(--wb-pane-min,280px);
  outline: none;
  width: 100%;
}

.wb-preview-pane.is-embedded {
  border-left: 0;
}

.wb-preview-pane:focus-visible {
  box-shadow: inset 0 0 0 2px var(--wb-ring-border);
}

.wb-preview-header {
  align-items: center;
  background: var(--wb-bg-canvas);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  height: 40px;
  justify-content: space-between;
  padding: 0 12px;
}

.wb-preview-header.is-embedded {
  background: transparent;
  border: 0;
  flex: 1 1 auto;
  height: 40px;
  min-width: 0;
  padding: 0 0 0 8px;
  gap: 2px;
}

.wb-preview-title-group {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 6px;
  min-width: 0;
}

.wb-preview-kind-icon {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  flex-shrink: 0;
  justify-content: center;
}

.wb-preview-filename {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The name of the file says it, too. */
@container wb-tools (max-width: 420px) {
  .wb-preview-header.is-embedded .wb-preview-kind-badge {
    display: none;
  }
}

.wb-preview-kind-badge {
  flex-shrink: 0;
}

.wb-preview-controls {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.wb-preview-btn-wrap,
.wb-preview-icon-btn {
  align-items: center;
  display: inline-flex;
}

.wb-preview-icon-btn {
  background: transparent;
  border-radius: var(--wb-radius-sm,6px);
  border: 1px solid transparent;
  box-sizing: border-box;
  color: var(--wb-fg-2);
  cursor: pointer;
  flex: none;
  height: 32px;
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 32px;
}

.wb-preview-icon-btn:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-preview-icon-btn:active:not(:disabled),
.wb-preview-zoom-label:active {
  background: var(--wb-bg-active);
}

.wb-preview-icon-btn.is-active {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-preview-icon-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-preview-icon-btn:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.45);
}

.wb-preview-zoom-label {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  height: 32px;
  min-width: 48px;
  outline: none;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-preview-zoom-label:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-preview-zoom-label:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-preview-meta-text,
.wb-preview-page-indicator {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  padding: 0 6px;
  white-space: nowrap;
}

.wb-preview-divider {
  background: var(--wb-border);
  height: 16px;
  margin: 0 2px;
  width: 1px;
}

.wb-preview-notice-bar {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  gap: 6px;
  padding: 6px 12px;
}

.wb-preview-body {
  background: var(--wb-bg-canvas);
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  position: relative;
}

.wb-preview-empty,
.wb-preview-loading {
  align-items: center;
  display: flex;
  justify-content: center;
  margin: auto;
  max-width: 420px;
  padding: 24px;
  width: 100%;
}

.wb-preview-skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.wb-preview-loading-caption {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  justify-content: center;
}

.wb-preview-error {
  margin: auto;
  max-width: 460px;
  padding: 24px;
  width: 100%;
}

.wb-preview-error-card {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,10px);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
}

.wb-preview-error-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.wb-preview-status-dot {
  border-radius: 50%;
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.wb-preview-status-dot.is-ready {
  background: var(--wb-success);
}

.wb-preview-status-dot.is-error {
  background: var(--wb-danger);
}

.wb-preview-stage {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  min-height: 0;
}

.wb-preview-stage.is-html {
  background: var(--wb-bg-surface);
  padding: 0;
}

.wb-preview-html-frame {
  border: 0;
  display: block;
  height: 100%;
  width: 100%;
}

.wb-preview-stage.is-pdf {
  align-items: flex-start;
  justify-content: safe center;
  overflow: auto;
  padding: 16px 16px 64px;
  scrollbar-gutter: stable;
}

.wb-preview-pdf-sheet {
  background: #fff;
  border: 1px solid var(--wb-border);
  box-shadow: var(--wb-shadow-sm);
  flex-shrink: 0;
  margin: 0 auto;
  position: relative;
}

.wb-preview-pdf-canvas {
  display: block;
}

.wb-preview-pdf-rendering {
  align-items: center;
  background: color-mix(in srgb,var(--wb-bg-canvas) 78%,transparent);
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  inset: 0;
  justify-content: center;
  position: absolute;
}

.wb-preview-stage.is-image {
  overflow: auto;
  padding: 16px 16px 64px;
}

.wb-preview-image {
  border-radius: var(--wb-radius-sm,6px);
  display: block;
  margin: auto;
}

.wb-preview-stage.is-video {
  padding: 16px;
}

.wb-preview-video {
  background: #000;
  border-radius: var(--wb-radius-md,8px);
  max-height: 100%;
  max-width: 100%;
}

.wb-preview-floating-bar {
  bottom: 12px;
  display: flex;
  justify-content: center;
  left: 0;
  margin-top: -48px;
  padding: 0 12px;
  pointer-events: none;
  position: sticky;
  right: 0;
  z-index: 4;
}

.wb-preview-toolbar {
  background: var(--wb-bg-popover);
  border-color: var(--wb-border-control);
  box-shadow: var(--wb-shadow-md);
  pointer-events: auto;
}

@media (prefers-reduced-motion:reduce) {
  .wb-preview-icon-btn,
  .wb-preview-zoom-label {
    transition: none;
  }
}
</style>

<style>
html.lite {
  transition: none;
}

html.lite {
  box-shadow: none;
}
</style>
