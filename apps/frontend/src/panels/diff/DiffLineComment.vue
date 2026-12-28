<script setup lang="ts">
import { PencilIcon, Trash2Icon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import { fn_Xx, fn_Yx } from "@/workbench/lib/usagePopover.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";

const props = defineProps({
  comments: {},
  activeEditor: {},
  availableLines: {},
  readonly: {
    type: Boolean
  }
});
const emit = defineEmits(['update-text', 'save-draft', 'cancel-editor', 'submit-all', 'edit', 'delete', 'relocate']);
const {
  t
} = useI18n();
const inputEl = ref(null);
const computedValue = computed(() => props.availableLines ?? []);
function fn(arg) {
  return t(arg === 'stale' ? 'workbench.diff.staleBadge' : arg === 'submitted' ? 'workbench.diff.submittedBadge' : 'workbench.diff.draftBadge');
}
function fn2(arg) {
  const value = t('workbench.diff.stalePrompt');
  return arg.suggestedLine ? `${value} \xB7 ${t('workbench.diff.staleSuggested', {
    line: arg.suggestedLine.lineNumber
  })}` : value;
}
function handleKeydown(arg) {
  if (!(arg.isComposing || arg.keyCode === 229)) {
    if (arg.key === 'Escape') {
      arg.preventDefault();
      arg.stopPropagation();
      emit('cancel-editor');
      return;
    }
    if (fn_Yx(arg)) {
      arg.preventDefault();
      arg.stopPropagation();
      emit('submit-all');
      return;
    }
    if (fn_Xx(arg)) {
      arg.preventDefault();
      arg.stopPropagation();
      emit('save-draft');
    }
  }
}
onMounted(async () => {
  if (props.activeEditor) {
    await nextTick();
    inputEl.value?.focus();
  }
});
watch(() => props.activeEditor, async arg => {
  if (arg) {
    await nextTick();
    inputEl.value?.focus();
  }
});
</script>

<template>
  <div class="wb-diff-comment-box" data-testid="diff-line-comment-box">
    <div
      v-for="comment in comments"
      :key="comment.id"
      class="wb-diff-comment-item"
      :class="{ 'is-stale': comment.status === 'stale' }"
      :data-comment-id="comment.id"
      data-testid="diff-saved-comment"
    >
      <div class="wb-diff-comment-meta">
        <span class="wb-diff-comment-loc">{{ comment.filePath }} · {{ t('workbench.diff.lineLabel', { line: comment.lineNumber }) }}</span>
        <WbTooltip :text="comment.diffVersion" side="top">
          <span class="wb-diff-comment-ver">v:{{ comment.diffVersion.slice(0, 7) }}</span>
        </WbTooltip>
        <WbBadge
          :variant="comment.status === 'stale' ? 'warning' : comment.status === 'submitted' ? 'success' : 'secondary'"
          data-testid="diff-comment-status-badge"
        >{{ fn(comment.status) }}</WbBadge>
        <div v-if="!readonly &amp;&amp; comment.status !== 'submitted'" class="wb-diff-comment-actions">
          <WbTooltip :text="t('workbench.diff.editComment')" side="top">
            <button
              type="button"
              class="wb-diff-comment-icon"
              :aria-label="t('workbench.diff.editComment')"
              data-testid="diff-comment-edit-btn"
              @click="$emit('edit', comment.id)"
            >
              <PencilIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip :text="t('workbench.diff.deleteComment')" side="top">
            <button
              type="button"
              class="wb-diff-comment-icon is-danger"
              :aria-label="t('workbench.diff.deleteComment')"
              data-testid="diff-comment-delete-btn"
              @click="$emit('delete', comment.id)"
            >
              <Trash2Icon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
      </div>
      <p class="wb-diff-comment-body">{{ comment.text }}</p>
      <WbAlert
        v-if="comment.status === 'stale'"
        variant="warning"
        class="wb-diff-comment-stale"
        data-testid="diff-comment-stale-alert"
        :description="fn2(comment)"
      >
        <template v-if="!readonly &amp;&amp; (comment.suggestedLine || computedValue.length > 0)" #action>
          <WbButton
            v-if="comment.suggestedLine"
            variant="outline"
            size="xs"
            data-testid="diff-comment-relocate-suggested-btn"
            @click="$emit('relocate', comment.id, { lineNumber: comment.suggestedLine.lineNumber, side: comment.suggestedLine.side })"
          >{{ t('workbench.diff.relocateToLine', { line: comment.suggestedLine.lineNumber }) }}</WbButton>
          <WbButton
            v-else-if="computedValue.length > 0"
            variant="outline"
            size="xs"
            data-testid="diff-comment-relocate-first-btn"
            @click="$emit('relocate', comment.id, { lineNumber: computedValue[0].lineNumber, side: computedValue[0].side })"
          >{{ t('workbench.diff.relocateToLine', { line: computedValue[0].lineNumber }) }}</WbButton>
        </template>
      </WbAlert>
    </div>
    <div v-if="activeEditor" class="wb-diff-comment-editor" data-testid="diff-comment-editor">
      <WbTextarea
        ref_key="inputEl"
        ref="inputEl"
        :model-value="activeEditor.text"
        size="sm"
        :rows="2"
        :placeholder="t('workbench.diff.commentPlaceholder', { mod: isMac() ? '⌘' : 'Ctrl+' })"
        :aria-label="t('workbench.diff.commentPlaceholder', { mod: isMac() ? '⌘' : 'Ctrl+' })"
        data-testid="diff-comment-textarea"
        @update:modelValue="$emit('update-text', $event)"
        @keydown="handleKeydown"
      />
      <div class="wb-diff-comment-footer">
        <WbButton
          variant="ghost"
          size="xs"
          data-testid="diff-comment-cancel-btn"
          @click="$emit('cancel-editor')"
        >{{ t('workbench.diff.cancelComment') }}</WbButton>
        <WbButton
          variant="default"
          size="xs"
          :disabled="!activeEditor.text.trim()"
          data-testid="diff-comment-save-btn"
          @click="$emit('save-draft')"
        >{{ t('workbench.diff.saveComment') }}</WbButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wb-diff-comment-box {
  animation: wb-comment-in var(--wb-dur-fast) var(--wb-ease-out);
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  font-family: var(--font-body,system-ui,sans-serif);
  left: 0;
  position: sticky;
}

.wb-diff-comment-box,
.wb-diff-comment-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
}

.wb-diff-comment-item {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  box-shadow: var(--wb-shadow-xs);
}

.wb-diff-comment-item.is-stale {
  border-color: var(--wb-warning);
}

.wb-diff-comment-meta {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs);
  gap: 8px;
}

.wb-diff-comment-loc {
  color: var(--wb-fg-2);
  font-weight: 500;
}

.wb-diff-comment-ver {
  color: var(--wb-fg-3);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-diff-comment-actions {
  align-items: center;
  display: inline-flex;
  gap: 2px;
  margin-left: auto;
}

.wb-diff-comment-icon {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-xs);
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-xs);
}

.wb-diff-comment-icon:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-diff-comment-icon.is-danger:hover {
  background: var(--wb-danger-bg);
  color: var(--wb-danger-fg);
}

.wb-diff-comment-icon:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-diff-comment-body {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
  white-space: pre-wrap;
}

.wb-diff-comment-editor {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
}

.wb-diff-comment-footer {
  align-items: center;
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

@keyframes wb-comment-in {
  0% {
    opacity: 0;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

:global(html.lite) {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-diff-comment-box,
  .wb-diff-comment-icon {
    animation: none !important;
    transition: none !important;
  }
}
</style>
