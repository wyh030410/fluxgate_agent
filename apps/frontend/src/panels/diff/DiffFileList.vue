<script setup lang="ts">
import { computed, nextTick, ref, unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";

const props = defineProps({
  files: {},
  selectedPath: {},
  comments: {}
});
const emit = defineEmits(['select', 'open-from-stats']);
const {
  t
} = useI18n();
const id = useId();
const listEl = ref(null);
const fn = arg => `wb-diff-opt-${id}-${arg}`;
const ariaActivedescendant = computed(() => {
  const index = props.files.findIndex(file => file.path === props.selectedPath);
  return index >= 0 ? fn(index) : undefined;
});
const fn2 = arg => arg.split('/').pop() || arg;
const fn3 = arg => {
  const value = arg.lastIndexOf('/');
  return value > 0 ? arg.slice(0, value) : '';
};
function fn4(arg) {
  switch (arg) {
    case 'added':
      return t('workbench.diff.status.added');
    case 'deleted':
      return t('workbench.diff.status.deleted');
    case 'renamed':
      return t('workbench.diff.status.renamed');
    case 'copied':
      return t('workbench.diff.status.copied');
    case 'untracked':
      return t('workbench.diff.status.untracked');
    default:
      return t('workbench.diff.status.modified');
  }
}
const computedValue = computed(() => {
  const value = {};
  for (const comment of props.comments) {
    if (comment.status !== 'submitted') {
      value[comment.filePath] = (value[comment.filePath] ?? 0) + 1;
    }
  }
  return value;
});
const computedValue2 = computed(() => {
  const value = {};
  for (const comment of props.comments) {
    if (comment.status === 'stale') {
      value[comment.filePath] = (value[comment.filePath] ?? 0) + 1;
    }
  }
  return value;
});
function handleKeydown(arg) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(arg.key) || props.files.length === 0) return;
  arg.preventDefault();
  const index = props.files.findIndex(file => file.path === props.selectedPath);
  let count = 0;
  if (arg.key === 'Home') {
    count = 0;
  } else {
    if (arg.key === 'End') {
      count = props.files.length - 1;
    } else {
      if (index < 0) {
        count = 0;
      } else {
        if (arg.key === 'ArrowDown') {
          count = Math.min(index + 1, props.files.length - 1);
        } else {
          count = Math.max(index - 1, 0);
        }
      }
    }
  }
  const value = props.files[count];
  if (value) {
    emit('select', value.path);
    nextTick(() => {
      listEl.value?.querySelector(`#${fn(count)}`)?.scrollIntoView?.({
        block: 'nearest'
      });
    });
  }
}
</script>

<template>
  <aside class="wb-diff-files" :aria-label="t('workbench.diff.filesHeading')" data-testid="diff-file-list">
    <div class="wb-diff-files-head">
      <span class="wb-diff-files-title">{{ t('workbench.diff.filesHeading') }}</span>
      <span class="wb-diff-files-count">{{ t('workbench.diff.fileCount', { n: files.length }, files.length) }}</span>
    </div>
    <ul
      ref_key="listEl"
      ref="listEl"
      class="wb-diff-files-list sh-scroll"
      role="listbox"
      :aria-label="t('workbench.diff.filesHeading')"
      :aria-activedescendant="ariaActivedescendant"
      tabindex="0"
      @keydown="handleKeydown"
    >
      <li
        v-for="(file, index) in files"
        :id="fn(index)"
        :key="file.key"
        role="option"
        :aria-selected="selectedPath === file.path"
        class="wb-diff-file-row"
        :class="{ 'is-selected': selectedPath === file.path, 'is-deleted': file.isDeletedFile || file.externallyDeleted }"
        :data-file-path="file.path"
        data-testid="diff-file-item"
        @click="$emit('select', file.path)"
      >
        <WbTooltip :text="fn4(file.status)" side="right">
          <span class="wb-diff-file-dot" :class="`is-${file.status}`" aria-hidden="true" />
        </WbTooltip>
        <span class="wb-diff-file-names">
          <span class="wb-diff-file-name">{{ fn2(file.path) }}</span>
          <span v-if="fn3(file.path)" class="wb-diff-file-dir" :title="file.path">{{ fn3(file.path) }}</span>
        </span>
        <WbBadge
          v-if="computedValue[file.path]"
          :variant="computedValue2[file.path] > 0 ? 'warning' : 'secondary'"
          class="wb-diff-file-comments"
          data-testid="diff-file-comment-count"
        >{{ computedValue[file.path] }}</WbBadge>
        <WbBadge v-if="file.isBinary" variant="outline" class="wb-diff-file-binary">{{ t('workbench.diff.binaryTitle') }}</WbBadge>
        <span
          v-else
          class="wb-diff-file-stats"
          data-testid="diff-file-stats-btn"
          :aria-label="`${file.path} +${file.additions} -${file.deletions}`"
          @click.stop="$emit('open-from-stats', file.path)"
        >
          <span class="wb-diff-stat-add">+{{ file.additions }}</span>
          <span class="wb-diff-stat-del">−{{ file.deletions }}</span>
        </span>
      </li>
    </ul>
  </aside>
</template>

<style scoped>
.wb-diff-files {
  background: var(--wb-bg-sidebar);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-width: 140px;
  width: var(--wb-diff-files-w,220px);
}

.wb-diff-files-head {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs);
  height: 40px;
  justify-content: space-between;
  padding: 0 16px;
  box-sizing: border-box;
  flex: none;
}

.wb-diff-files-title {
  color: var(--wb-fg-1);
  font-weight: 500;
}

.wb-diff-files-count {
  color: var(--wb-fg-3);
  font-variant-numeric: tabular-nums;
}

.wb-diff-files-list {
  flex: 1;
  list-style: none;
  margin: 0;
  outline: none;
  overflow-y: auto;
  padding: 8px;
}

.wb-diff-files-list:focus-visible {
  box-shadow: var(--wb-ring-inset);
}

.wb-diff-file-row {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  cursor: pointer;
  display: flex;
  gap: 8px;
  min-height: 32px;
  padding: 4px 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-diff-file-row:hover {
  background: var(--wb-bg-hover);
}

.wb-diff-file-row.is-selected {
  background: var(--wb-bg-active);
}

.wb-diff-file-row.is-deleted .wb-diff-file-name {
  color: var(--wb-fg-3);
  text-decoration: line-through;
}

.wb-diff-file-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 6px;
  width: 6px;
}

.wb-diff-file-dot.is-added,
.wb-diff-file-dot.is-untracked {
  background: var(--wb-diff-add-strong);
}

.wb-diff-file-dot.is-modified,
.wb-diff-file-dot.is-renamed {
  background: var(--wb-warning);
}

.wb-diff-file-dot.is-deleted {
  background: var(--wb-diff-remove-strong);
}

.wb-diff-file-names {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.wb-diff-file-name {
  color: var(--wb-fg-1);
  font-weight: 500;
}

.wb-diff-file-dir,
.wb-diff-file-name {
  font-size: var(--wb-text-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-diff-file-dir {
  color: var(--wb-fg-3);
}

.wb-diff-file-comments {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.wb-diff-file-binary {
  flex-shrink: 0;
}

.wb-diff-file-stats {
  align-items: center;
  border-radius: var(--wb-radius-xs);
  display: inline-flex;
  flex-shrink: 0;
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  gap: 4px;
  padding: 2px 5px;
}

.wb-diff-file-stats:hover {
  background: var(--wb-bg-hover);
}

.wb-diff-stat-add {
  color: var(--wb-diff-add-fg);
}

.wb-diff-stat-del {
  color: var(--wb-diff-remove-fg);
}

@media (prefers-reduced-motion:reduce) {
  .wb-diff-file-row {
    transition: none !important;
  }
}
</style>
