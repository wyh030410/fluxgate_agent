<script setup lang="ts">
import { CopyIcon, FoldVerticalIcon, PlusIcon, RefreshCwIcon, UnfoldVerticalIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import { fn_Yx, fn__4, fn_ia, fn_y4 } from "@/workbench/lib/usagePopover.js";
import DiffFileList from "@/panels/diff/DiffFileList.vue";
import DiffLineComment from "@/panels/diff/DiffLineComment.vue";
import { const_Jr as highlighterVersion, highlightCode } from "@/vendor/codemirror.js";
import { highlightHunkPieces, languageOfFile } from "@/workbench/lib/highlight.js";

const ariaValuemin = 140;
const const_ve = 220;
const ariaValuemax = 360;

const paneRoot = ref(null);
const props = defineProps({
  snapshot: {},
  reviewTarget: {},
  initialFilePath: {},
  loading: {
    type: Boolean
  },
  archived: {
    type: Boolean
  },
  submit: {
    type: [Function, null]
  },
  error: {},
  embedded: {
    type: Boolean
  },
  toolsTarget: {}
});
const emit = defineEmits(['close', 'refresh', 'select-file', 'submit-comments', 'draft-saved', 'comment-relocated']);
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const ariaPressed = ref(false);
const loading2 = ref(false);
const startWidth = ref(const_ve);
const isResizing = ref(false);
let value = null;
const controller = reactive(fn__4({
  sessionId: props.snapshot?.sessionId ?? 'session-1',
  archived: props.archived ?? false,
  observe: reactive,
  onSubmitBatch: async arg => {
    emit('submit-comments', arg);
    if (props.submit) {
      await props.submit(arg);
    }
  }
}));
watch(() => props.snapshot, arg => {
  if (arg) {
    controller.loadSnapshot(arg);
    if (props.initialFilePath) {
      controller.selectFile(props.initialFilePath);
    }
  }
}, {
  immediate: true
});
watch(() => props.archived, arg => {
  controller.state.archived = !!arg;
});
const computedValue = computed(() => controller.selectedFile());
// Colours of the open file. A long file would hold up the page with them, so the text comes first; the colours are
// worked out in pieces, and only the lines near the view get them.
const hunksEl = ref(null);
const PIECE_MS = 12;
let coloured = new Map(), working = null, painting = null;
function colourFile() {
  clearTimeout(working);
  coloured = new Map();
  const file = computedValue.value, language = languageOfFile(file?.path);
  if (!file?.hunks || file.isBinary || !language || file.hunks.reduce((n, hunk) => n + hunk.lines.length, 0) > 8000) return;
  const options = { text: line => line.content, kind: line => line.type === 'del' ? 'remove' : line.type, language, highlight: highlightCode },
    pieces = file.hunks.map(hunk => highlightHunkPieces(hunk.lines, options, coloured));
  const work = () => {
    const end = performance.now() + PIECE_MS;
    while (pieces.length && performance.now() < end) if (pieces[0].next().done) pieces.shift();
    paintColours();
    if (pieces.length) working = setTimeout(work);
  };
  work();
}
/** Puts the colours into the lines from one screen above the view to one below. */
function paintColours() {
  const view = hunksEl.value;
  if (!view || !coloured.size) return;
  const { top, height } = view.getBoundingClientRect(), rows = view.querySelectorAll('.wb-diff-line');
  let from = 0, to = rows.length;
  while (from < to) {
    const middle = (from + to) >> 1;
    if (rows[middle].getBoundingClientRect().bottom < top - height) from = middle + 1; else to = middle;
  }
  const lines = computedValue.value?.hunks.flatMap(hunk => fn3(hunk.lines)) ?? [], due = [];
  for (let i = from; i < rows.length && rows[i].getBoundingClientRect().top <= top + 2 * height; i++) due.push(i);
  for (const i of due) {
    const html = coloured.get(lines[i]), code = rows[i].querySelector('.wb-diff-line-code');
    if (html === undefined || code.coloured === html && (code.firstElementChild || !html.includes('<'))) continue;
    code.innerHTML = html;
    code.coloured = html;
  }
}
function handleHunksScroll() {
  painting ??= requestAnimationFrame(() => {
    painting = null;
    paintColours();
  });
}
const viewSize = new ResizeObserver(handleHunksScroll);
watch(hunksEl, (now, before) => {
  if (before) viewSize.unobserve(before);
  if (now) viewSize.observe(now);
});
onMounted(() => watch([() => computedValue.value?.hunks, () => computedValue.value?.path, highlighterVersion], colourFile, {
  immediate: true,
  flush: 'post'
}));
// The lines were drawn anew.
onUpdated(handleHunksScroll);
onBeforeUnmount(() => {
  clearTimeout(working);
  cancelAnimationFrame(painting);
  viewSize.disconnect();
});
const computedValue2 = computed(() => controller.pendingComments().length);
const computedValue3 = computed(() => controller.staleComments().length);
function fn(arg) {
  return Math.round(Math.min(ariaValuemax, Math.max(ariaValuemin, arg)));
}
function handlePointerdown(arg) {
  if (arg.button === 0) {
    arg.preventDefault();
    value = {
      pointerId: arg.pointerId,
      startX: arg.clientX,
      startWidth: startWidth.value
    };
    isResizing.value = true;
    try {
      arg.currentTarget?.setPointerCapture?.(arg.pointerId);
    } catch {}
  }
}
function handlePointermove(arg) {
  !value || arg.pointerId !== value.pointerId || (startWidth.value = fn(value.startWidth + (arg.clientX - value.startX)));
}
function handleLostpointercapture(arg) {
  if (!(!value || arg.pointerId !== value.pointerId)) {
    try {
      arg.currentTarget?.releasePointerCapture?.(arg.pointerId);
    } catch {}
    value = null;
    isResizing.value = false;
  }
}
function handlePointercancel(arg) {
  !value || arg.pointerId !== value.pointerId || (startWidth.value = value.startWidth, value = null, isResizing.value = false);
}
function fn2() {
  startWidth.value = const_ve;
}
function handleKeydown(arg) {
  const value2 = arg.shiftKey ? 48 : 16;
  let value3 = null;
  if (arg.key === 'ArrowRight') {
    value3 = startWidth.value + value2;
  } else {
    if (arg.key === 'ArrowLeft') {
      value3 = startWidth.value - value2;
    } else {
      if (arg.key === 'Home') {
        value3 = ariaValuemin;
      } else {
        if (arg.key === 'End') {
          value3 = ariaValuemax;
        }
      }
    }
  }
  if (value3 != null) {
    arg.preventDefault();
    startWidth.value = fn(value3);
  }
}
function fn3(arg) {
  return ariaPressed.value ? arg.filter(item => item.type !== 'context') : arg;
}
function fn4(arg) {
  const list = [];
  for (const hunk of arg.hunks) for (const line of hunk.lines) {
    list.push({
      side: line.commentSide,
      lineNumber: line.commentLineNumber
    });
  }
  return list;
}
function openFromStatsBadge(arg) {
  const value2 = controller.openFromStatsBadge(arg);
  if (value2.selectedFile) {
    emit('select-file', value2.selectedFile.path);
  }
}
function handleSelect(arg) {
  controller.selectFile(arg);
  emit('select-file', arg);
}
function fn5(arg, arg2, arg3) {
  controller.hoverLine(arg, arg2, arg3);
}
function fn6(arg, arg2, arg3) {
  controller.focusLine(arg, arg2, arg3);
}
function fn7(arg, arg2, arg3) {
  return controller.isAddCommentVisible(arg, arg2, arg3);
}
function fn8(arg, arg2, arg3) {
  controller.openCommentEditor(arg, arg2, arg3);
}
function handleUpdateText(arg) {
  controller.setEditorText(arg);
}
function handleSaveDraft() {
  const value2 = controller.saveDraftComment();
  if (value2) {
    emit('draft-saved', value2);
  }
}
function handleCancelEditor() {
  controller.cancelCommentEditor();
}
function handleEdit(arg) {
  controller.editComment(arg);
}
function handleDelete(arg) {
  controller.deleteComment(arg);
}
function handleRelocate(arg, arg2) {
  const value2 = controller.relocateComment(arg, arg2);
  if (value2) {
    emit('comment-relocated', value2);
  }
}
async function handleSubmitAll() {
  loading2.value = true;
  try {
    await controller.submitAllComments();
  } catch {} finally {
    loading2.value = false;
  }
}
async function handleKeydown2(arg) {
  if (fn_Yx(arg)) {
    arg.preventDefault();
    await handleSubmitAll();
  }
}
function fn9(arg, arg2, arg3) {
  return controller.state.comments.filter(comment => comment.status !== 'submitted' && comment.filePath === arg && comment.side === arg2 && comment.lineNumber === arg3);
}
function fn10(arg) {
  return controller.state.comments.filter(comment => comment.status !== 'submitted' && comment.filePath === arg.path && fn_ia(arg, comment.side, comment.lineNumber) === null);
}
function fn11(arg, arg2, arg3) {
  const activeEditor = controller.state.activeEditor;
  return activeEditor && activeEditor.filePath === arg && activeEditor.side === arg2 && activeEditor.lineNumber === arg3 ? activeEditor : null;
}
function fn12(arg, arg2, arg3) {
  return fn9(arg, arg2, arg3).length > 0 || fn11(arg, arg2, arg3) !== null;
}
async function fn13(arg, arg2) {
  try {
    await globalThis.navigator?.clipboard?.writeText?.(arg);
    anchoredToast.show(arg2?.currentTarget ?? null, t('workbench.diff.copied'));
  } catch {}
}
watch(() => [props.snapshot, props.reviewTarget], async ([arg, arg2]) => {
  !arg || !arg2 || (controller.selectFile(arg2.filePath), !(!arg2.inCurrentDiff || arg2.lineNumber === null) && (controller.focusLine(arg2.filePath, arg2.side, arg2.lineNumber), await nextTick(), paneRoot.value?.querySelector(`[data-side="${arg2.side}"][data-line="${arg2.lineNumber}"]`)?.scrollIntoView?.({
    block: 'nearest'
  })));
}, {
  immediate: true,
  flush: 'post'
});
defineExpose({
  controller,
  openFromStatsBadge
});
</script>

<template>
  <section
    ref_key="paneRoot"
    ref="paneRoot"
    class="wb-diff-pane"
    :class="{ 'is-embedded': embedded, 'is-resizing': isResizing }"
    :aria-label="t('workbench.diff.title')"
    data-testid="workbench-diff-pane"
    tabindex="-1"
    @keydown="handleKeydown2"
  >
    <header class="wb-diff-header" :class="{ 'is-embedded': embedded }">
      <div v-if="!embedded" class="wb-diff-header-left">
        <h2 class="wb-diff-title">{{ t('workbench.diff.title') }}</h2>
        <WbTooltip
          v-if="snapshot &amp;&amp; !snapshot.isEmpty"
          :text="t('workbench.diff.statsSummary', { add: snapshot.totalAdditions, del: snapshot.totalDeletions })"
          side="bottom"
        >
          <span
            class="wb-diff-total-stats"
            data-testid="diff-total-stats-badge"
          >
            <span class="wb-diff-add-num">+{{ snapshot.totalAdditions }}</span>
            <span class="wb-diff-del-num">−{{ snapshot.totalDeletions }}</span>
          </span>
        </WbTooltip>
      </div>
      <Teleport defer="" :to="toolsTarget || 'body'" :disabled="!embedded || !toolsTarget">
        <div class="wb-diff-header-right" data-pane-tools-of="diff">
          <WbTooltip
            v-if="embedded &amp;&amp; snapshot &amp;&amp; !snapshot.isEmpty"
            :text="t('workbench.diff.statsSummary', { add: snapshot.totalAdditions, del: snapshot.totalDeletions })"
            side="bottom"
          >
            <span
              class="wb-diff-total-stats"
              data-testid="diff-total-stats-badge"
            >
              <span class="wb-diff-add-num">+{{ snapshot.totalAdditions }}</span>
              <span class="wb-diff-del-num">−{{ snapshot.totalDeletions }}</span>
            </span>
          </WbTooltip>
          <WbButton
            v-if="computedValue2 > 0 &amp;&amp; !archived"
            variant="default"
            size="sm"
            :loading="loading2"
            :disabled="loading2 || computedValue3 > 0"
            data-testid="diff-submit-all-btn"
            @click="handleSubmitAll"
          >{{ loading2 ? t('workbench.diff.submitting') : t('workbench.diff.submitAll', { n: computedValue2 }) }}</WbButton>
          <WbTooltip
            :text="ariaPressed ? t('workbench.diff.expandContext') : t('workbench.diff.collapseContext')"
            side="bottom"
          >
            <button
              type="button"
              class="wb-diff-icon-btn"
              :class="{ 'is-active': ariaPressed }"
              :aria-pressed="ariaPressed"
              :aria-label="ariaPressed ? t('workbench.diff.expandContext') : t('workbench.diff.collapseContext')"
              data-testid="diff-toggle-context-btn"
              @click="ariaPressed = !ariaPressed"
            >
              <UnfoldVerticalIcon v-if="ariaPressed" :size="18" :stroke-width="1.75" aria-hidden="true" />
              <FoldVerticalIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip :text="t('workbench.diff.refresh')" side="bottom">
            <button
              type="button"
              class="wb-diff-icon-btn"
              :aria-label="t('workbench.diff.refresh')"
              data-testid="diff-refresh-btn"
              @click="$emit('refresh')"
            >
              <RefreshCwIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip v-if="!embedded" :text="t('workbench.diff.cancelComment')" side="bottom">
            <button
              type="button"
              class="wb-diff-icon-btn"
              :aria-label="t('workbench.diff.cancelComment')"
              data-testid="diff-close-btn"
              @click="$emit('close')"
            >
              <XIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
      </Teleport>
    </header>
    <div v-if="error &amp;&amp; snapshot" class="wb-diff-banner-wrap">
      <WbAlert variant="danger" :description="error" data-testid="diff-host-error">
        <template #action>
          <WbButton variant="outline" size="xs" @click="$emit('refresh')">{{ t('workbench.diff.retry') }}</WbButton>
        </template>
      </WbAlert>
    </div>
    <div v-if="archived" class="wb-diff-banner-wrap">
      <WbAlert
        variant="info"
        :description="t('workbench.diff.archivedReadonly')"
        data-testid="diff-archived-banner"
      />
    </div>
    <div v-if="computedValue3 > 0" class="wb-diff-banner-wrap">
      <WbAlert
        variant="warning"
        :description="t('workbench.diff.stalePrompt')"
        data-testid="diff-stale-global-alert"
      />
    </div>
    <div v-if="loading" class="wb-diff-loading" role="status" data-testid="diff-loading-state">
      <WbSkeleton width="38%" height="16px" />
      <WbSkeleton width="82%" height="14px" />
      <WbSkeleton width="66%" height="14px" />
      <WbSkeleton width="74%" height="14px" />
    </div>
    <div v-else-if="error &amp;&amp; !snapshot" class="wb-diff-error-empty">
      <WbAlert variant="danger" :description="error" data-testid="diff-host-error">
        <template #action>
          <WbButton variant="outline" size="xs" @click="$emit('refresh')">{{ t('workbench.diff.retry') }}</WbButton>
        </template>
      </WbAlert>
    </div>
    <div
      v-else-if="!snapshot || snapshot.isEmpty || snapshot.files.length === 0"
      class="wb-diff-empty"
      role="status"
      data-testid="diff-empty-state"
    >
      <PaneEmpty art="diff" :title="t('workbench.diff.empty')" />
    </div>
    <div v-else class="wb-diff-body" :style="{ '--wb-diff-files-w': `${startWidth}px` }">
      <DiffFileList
        :files="snapshot.files"
        :selected-path="computedValue?.path ?? null"
        :comments="controller.state.comments"
        @select="handleSelect"
        @open-from-stats="openFromStatsBadge"
      />
      <WbTooltip :text="t('workbench.diff.resizeFiles')" side="right">
        <div
          class="wb-diff-resizer"
          :class="{ 'is-resizing': isResizing }"
          role="separator"
          aria-orientation="vertical"
          tabindex="0"
          :aria-label="t('workbench.diff.resizeFiles')"
          :aria-valuemin="ariaValuemin"
          :aria-valuemax="ariaValuemax"
          :aria-valuenow="startWidth"
          @pointerdown="handlePointerdown"
          @pointermove="handlePointermove"
          @pointerup="handleLostpointercapture"
          @pointercancel="handlePointercancel"
          @lostpointercapture="handleLostpointercapture"
          @dblclick.prevent="fn2"
          @keydown="handleKeydown"
        >
          <span class="wb-diff-resizer-line" aria-hidden="true" />
        </div>
      </WbTooltip>
      <div v-if="computedValue" class="wb-diff-main sh-scroll" data-testid="diff-active-file-view">
        <div class="wb-diff-file-bar">
          <span class="wb-diff-file-path" :title="computedValue.path" data-testid="diff-active-file-path">{{ computedValue.path }}</span>
          <span class="wb-diff-file-version">v:{{ computedValue.diffVersion.slice(0, 7) }}</span>
          <span class="wb-diff-file-hint">{{ t('workbench.diff.noCommentsHint') }}</span>
          <WbTooltip :text="t('workbench.diff.copyPath')" side="bottom">
            <button
              type="button"
              class="wb-diff-icon-btn"
              :aria-label="t('workbench.diff.copyPath')"
              data-testid="diff-copy-path-btn"
              @click="fn13(computedValue.path, $event)"
            >
              <CopyIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
        <div v-if="computedValue.externallyDeleted || computedValue.isDeletedFile" class="wb-diff-notice-wrap">
          <WbAlert
            variant="warning"
            :description="computedValue.externallyDeleted ? t('workbench.diff.externallyDeletedNotice') : t('workbench.diff.deletedNotice')"
            data-testid="diff-deleted-file-notice"
          />
        </div>
        <div v-if="computedValue.isBinary" class="wb-diff-notice-wrap">
          <WbAlert
            variant="info"
            :description="computedValue.binarySize !== null ? t('workbench.diff.binaryNotice', { mime: computedValue.binaryMimeType || 'application/octet-stream', size: fn_y4(computedValue.binarySize) }) : t('workbench.diff.binaryNoticeNoSize', { mime: computedValue.binaryMimeType || 'application/octet-stream' })"
            data-testid="diff-binary-file-notice"
          />
        </div>
        <div v-else-if="!computedValue.isValid" class="wb-diff-notice-wrap">
          <WbAlert
            variant="danger"
            :description="t('workbench.diff.invalidDiffNotice')"
            data-testid="diff-invalid-notice"
          />
        </div>
        <div v-else ref="hunksEl" class="wb-diff-hunks wb-hl" data-testid="diff-hunks-container" @scroll.passive="handleHunksScroll">
          <div
            v-for="(hunk, index) in computedValue.hunks"
            :key="`${computedValue.key}-hunk-${index}`"
            class="wb-diff-hunk"
          >
            <div class="wb-diff-hunk-header">{{ hunk.header }}</div>
            <template
              v-for="(item, index2) in fn3(hunk.lines)"
              :key="`${computedValue.key}-${index}-${index2}-${item.commentSide}-${item.commentLineNumber}`"
            >
              <div
                class="wb-diff-line"
                :class="`is-${item.type}`"
                :data-side="item.commentSide"
                :data-line="item.commentLineNumber"
                data-testid="diff-code-line"
                @mouseenter="fn5(computedValue.path, item.commentSide, item.commentLineNumber)"
                @mouseleave="fn5(computedValue.path, item.commentSide, null)"
              >
                <span class="wb-diff-gutter-old">{{ item.oldLineNumber ?? '' }}</span>
                <span class="wb-diff-gutter-new">{{ item.newLineNumber ?? '' }}</span>
                <span class="wb-diff-gutter-action">
                  <!-- title, not WbTooltip: a long diff has thousands of these. -->
                  <button
                    v-if="!archived"
                    :title="t('workbench.diff.addComment')"
                    type="button"
                    class="wb-diff-add-comment-btn"
                    :class="{ 'is-visible': fn7(computedValue.path, item.commentSide, item.commentLineNumber) }"
                    :aria-label="`${t('workbench.diff.addComment')} (${computedValue.path}:${item.commentLineNumber})`"
                    data-testid="diff-line-add-comment"
                    @focus="fn6(computedValue.path, item.commentSide, item.commentLineNumber)"
                    @blur="fn6(computedValue.path, item.commentSide, null)"
                    @click="fn8(computedValue.path, item.commentSide, item.commentLineNumber)"
                  >
                    <PlusIcon :size="12" :stroke-width="2" aria-hidden="true" />
                  </button>
                </span>
                <span class="wb-diff-line-sign">{{ item.type === 'add' ? '+' : item.type === 'del' ? '−' : ' ' }}</span>
                <code class="wb-diff-line-code">{{ item.content }}</code>
              </div>
              <DiffLineComment
                v-if="fn12(computedValue.path, item.commentSide, item.commentLineNumber)"
                :comments="fn9(computedValue.path, item.commentSide, item.commentLineNumber)"
                :active-editor="fn11(computedValue.path, item.commentSide, item.commentLineNumber)"
                :available-lines="fn4(computedValue)"
                :readonly="archived"
                @update-text="handleUpdateText"
                @save-draft="handleSaveDraft"
                @cancel-editor="handleCancelEditor"
                @submit-all="handleSubmitAll"
                @edit="handleEdit"
                @delete="handleDelete"
                @relocate="handleRelocate"
              />
            </template>
          </div>
          <DiffLineComment
            v-if="fn10(computedValue).length > 0"
            :comments="fn10(computedValue)"
            :active-editor="null"
            :available-lines="fn4(computedValue)"
            :readonly="archived"
            @update-text="handleUpdateText"
            @save-draft="handleSaveDraft"
            @cancel-editor="handleCancelEditor"
            @submit-all="handleSubmitAll"
            @edit="handleEdit"
            @delete="handleDelete"
            @relocate="handleRelocate"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wb-diff-pane {
  background: var(--wb-bg-canvas);
  border-left: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  container: wb-diff/inline-size;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 200px;
  min-width: var(--wb-pane-min,280px);
  outline: none;
  overflow: hidden;
  width: 100%;
}

.wb-diff-pane.is-embedded {
  border-left: 0;
}

.wb-diff-pane.is-resizing,
.wb-diff-pane.is-resizing :deep(*) {
  cursor: col-resize !important;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-diff-header {
  align-items: center;
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-shrink: 0;
  height: 40px;
  justify-content: space-between;
  padding: 0 12px;
}

.wb-diff-header.is-embedded {
  display: none;
}

.wb-diff-header-left,
.wb-diff-header-right {
  align-items: center;
  display: flex;
  gap: 6px;
  min-width: 0;
}

/* In the bar the numbers stand at the left, the buttons at the right. */
[data-pane-tools-of=diff] {
  gap: 2px;
  justify-content: flex-end;
}

[data-pane-tools-of=diff] .wb-diff-total-stats {
  margin-right: auto;
}

.wb-diff-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  margin: 0;
}

.wb-diff-total-stats {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill);
  display: inline-flex;
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  gap: 6px;
  outline: none;
  padding: 0 10px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),border-color var(--wb-dur-fast) var(--wb-ease-out);
  height: 28px;
}

/* No room in a narrow bar; the toolbar above and the list below say it too. */
@container wb-tools (max-width: 200px) {
  .wb-diff-total-stats {
    display: none;
  }
}

/* The button that sends the comments needs the place. */
@container wb-tools (max-width: 340px) {
  [data-pane-tools-of=diff]:has([data-testid=diff-submit-all-btn]) .wb-diff-total-stats {
    display: none;
  }
}

.wb-diff-add-num {
  color: var(--wb-diff-add-fg);
}

.wb-diff-del-num {
  color: var(--wb-diff-remove-fg);
}

.wb-diff-icon-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
  flex: none;
}

.wb-diff-icon-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-diff-icon-btn.is-active,
.wb-diff-icon-btn[aria-pressed=true] {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-diff-icon-btn:active,
.wb-diff-total-stats:active {
  background: var(--wb-bg-active);
}

.wb-diff-icon-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-diff-banner-wrap,
.wb-diff-notice-wrap {
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  padding: 8px 12px;
}

.wb-diff-loading {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
}

.wb-diff-empty,
.wb-diff-error-empty {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 24px;
}

.wb-diff-body {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.wb-diff-resizer {
  cursor: col-resize;
  flex: 0 0 0;
  outline: none;
  position: relative;
  touch-action: none;
  width: 0;
  z-index: 2;
}

.wb-diff-resizer:before {
  bottom: 0;
  content: "";
  left: -3px;
  position: absolute;
  top: 0;
  width: 12px;
}

.wb-diff-resizer-line {
  background: var(--wb-border);
  bottom: 0;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),width var(--wb-dur-fast) var(--wb-ease-out);
  width: 1px;
}

.wb-diff-resizer:focus-visible .wb-diff-resizer-line,
.wb-diff-resizer:hover .wb-diff-resizer-line {
  background: var(--wb-border-hover);
  left: -.5px;
  width: 2px;
}

.wb-diff-resizer.is-resizing .wb-diff-resizer-line {
  background: var(--wb-primary);
  left: -.5px;
  width: 2px;
}

@container wb-diff (max-width: 640px) {
  .wb-diff-body {
    flex-direction: column;
  }
  .wb-diff-body > :deep(.wb-diff-files) {
    border-bottom: 1px solid var(--wb-border);
    flex-shrink: 0;
    max-height: 34%;
    min-width: 0;
    width: auto;
  }
  .wb-diff-file-hint,
  .wb-diff-file-version,
  .wb-diff-resizer {
    display: none;
  }
  .wb-diff-file-path {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.wb-diff-main {
  background: var(--wb-code-bg,var(--wb-bg-canvas));
  color: var(--wb-code-fg,var(--wb-fg-0));
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.wb-diff-file-bar {
  align-items: center;
  background: var(--wb-bg-surface);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  display: flex;
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
  gap: 8px;
  min-height: 40px;
  padding: 0 8px 0 16px;
  position: sticky;
  top: 0;
  z-index: 3;
  box-sizing: border-box;
}

.wb-diff-file-path {
  color: var(--wb-fg-0);
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-diff-file-version {
  flex-shrink: 0;
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
}

.wb-diff-file-hint,
.wb-diff-file-version {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-diff-file-hint {
  margin-left: auto;
  white-space: nowrap;
}

.wb-diff-hunks {
  background: var(--wb-code-bg,var(--wb-bg-canvas));
  color: var(--wb-code-fg,var(--wb-fg-0));
  display: flex;
  flex: 1;
  flex-direction: column;
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
  font-size: var(--wb-code-font-size,13px);
  line-height: 21px;
  min-height: 0;
  overflow: auto;
}

.wb-diff-hunk {
  min-width: -moz-max-content;
  min-width: max-content;
}

.wb-diff-hunk-header {
  background: color-mix(in srgb,var(--wb-code-bg,var(--wb-bg-surface)) 92%,var(--wb-code-fg,var(--wb-fg-0)) 8%);
  border-bottom: 1px solid var(--wb-border);
  border-top: 1px solid var(--wb-border);
  color: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-2)) 68%,transparent);
  font-size: var(--wb-text-xs);
  left: 0;
  padding: 3px 16px;
  position: sticky;
}

.wb-diff-line {
  align-items: center;
  display: grid;
  grid-template-columns: 44px 44px 24px 18px minmax(max-content,1fr);
  min-height: 22px;
  padding-right: 16px;
}

.wb-diff-line.is-add {
  background: var(--wb-diff-add);
}

.wb-diff-line.is-del {
  background: var(--wb-diff-remove);
}

.wb-diff-gutter-new,
.wb-diff-gutter-old {
  color: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-3)) 52%,transparent);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  padding-right: 6px;
  text-align: right;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-diff-gutter-action {
  align-items: center;
  display: flex;
  justify-content: center;
}

.wb-diff-add-comment-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  opacity: 0;
  outline: none;
  padding: 0;
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 18px;
}

/* Drawn small beside the line number, easier to hit than it looks. Only while it shows: there is one on every line. */
.wb-diff-line:hover .wb-diff-add-comment-btn,
.wb-diff-add-comment-btn.is-visible {
  position: relative;
  z-index: 1;
}

.wb-diff-line:hover .wb-diff-add-comment-btn:after,
.wb-diff-add-comment-btn.is-visible:after {
  content: "";
  inset: -4px;
  position: absolute;
}

.wb-diff-add-comment-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-diff-add-comment-btn:focus-visible {
  box-shadow: var(--wb-ring);
  opacity: 1;
}

.wb-diff-add-comment-btn.is-visible,
.wb-diff-add-comment-btn:focus,
.wb-diff-line:hover .wb-diff-add-comment-btn {
  opacity: 1;
}

.wb-diff-line-sign {
  color: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-3)) 65%,transparent);
  text-align: center;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-diff-line.is-add .wb-diff-line-sign {
  color: var(--wb-diff-add-fg);
}

.wb-diff-line.is-del .wb-diff-line-sign {
  color: var(--wb-diff-remove-fg);
}

.wb-diff-line-code {
  color: inherit;
  font-family: inherit;
  white-space: pre;
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-diff-add-comment-btn,
  .wb-diff-icon-btn,
  .wb-diff-resizer-line,
  .wb-diff-total-stats {
    transition: none !important;
  }
}
</style>
