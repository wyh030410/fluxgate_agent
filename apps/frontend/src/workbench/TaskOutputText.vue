<script setup lang="ts">
// The text a background task has written. It follows the end while the reader is at the end.
import { nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  output: {
    default: null
  }
});
const { t } = useI18n();
const el = ref(null);
watch(() => [props.output?.taskId, props.output?.text], async ([taskId], [before] = []) => {
  const box = el.value,
    follow = !box || taskId !== before || box.scrollHeight - box.scrollTop - box.clientHeight < 24;
  await nextTick();
  if (follow && el.value) el.value.scrollTop = el.value.scrollHeight;
}, { immediate: true, flush: 'pre' });
</script>

<template>
  <p v-if="output.error" class="wb-task-note is-error" role="alert">{{ output.error }}</p>
  <p v-else-if="output.loading && output.text == null" class="wb-task-note" role="status">{{ t('workbenchShell.panels.outputLoading') }}</p>
  <p v-else-if="!output.text" class="wb-task-note">{{ t('workbenchShell.panels.outputEmpty') }}</p>
  <template v-else>
    <p v-if="output.truncated" class="wb-task-note">{{ t('workbenchShell.panels.outputTruncated', { size: output.totalBytes ?? 0 }) }}</p>
    <pre ref="el" class="wb-task-pre" tabindex="0">{{ output.text }}</pre>
  </template>
</template>

<style scoped>
.wb-task-note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-task-note.is-error {
  color: var(--wb-danger);
  overflow-wrap: anywhere;
}

.wb-task-pre {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-code-fg);
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono,ui-monospace,monospace);
  margin: 0;
  max-height: var(--wb-task-pre-max,200px);
  min-height: 0;
  outline: none;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px 10px;
  user-select: text;
  white-space: pre-wrap;
}

.wb-task-pre:focus-visible {
  box-shadow: var(--wb-ring);
}
</style>
