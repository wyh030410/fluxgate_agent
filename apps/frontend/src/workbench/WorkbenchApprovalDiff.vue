<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";
import { editDiffs, writeDiff } from "@/shared/lib/lineDiff.js";
import { readCurrentFile } from "@/workbench/lib/currentFile.js";
import WorkbenchLineDiff from "@/workbench/WorkbenchLineDiff.vue";

/* What an Edit / MultiEdit / Write would change, against the file as it is while the card waits. */
const props = defineProps({
  sessionId: { default: '' },
  path: { default: null },
  edits: { default: () => [] },
  content: { default: null },
  live: { type: Boolean, default: false }
});
const { t } = useI18n();
const current = ref(null);
watch(() => [props.sessionId, props.path], async ([sessionId, path], _old, onCleanup) => {
  let stale = false;
  onCleanup(() => { stale = true; });
  current.value = null;
  const read = props.live ? await readCurrentFile(sessionId, path) : { state: 'unknown' };
  if (!stale) current.value = read;
}, { immediate: true });
const hunks = computed(() => {
  const file = current.value;
  if (!file) return null;
  if (props.edits.length) return editDiffs(file.state === 'ready' ? file.text : null, props.edits);
  return props.content === null || file.state === 'unknown' ? [] : [writeDiff(file.state === 'ready' ? file.text : '', props.content)];
});
const totals = computed(() => (hunks.value ?? []).reduce((sum, hunk) => ({ added: sum.added + hunk.added, removed: sum.removed + hunk.removed }), { added: 0, removed: 0 }));
</script>

<template>
  <section v-if="hunks?.length" class="wb-approval-diff" data-testid="workbench-approval-diff">
    <header class="wb-approval-diff__head">
      <h4>{{ current.state === 'missing' ? t('workbenchApproval.newFile') : t('workbenchPerm.proposedChanges') }}</h4>
      <WbBadge v-if="totals.added" variant="success" class="is-diff-add">+{{ totals.added }}</WbBadge>
      <WbBadge v-if="totals.removed" variant="danger" class="is-diff-remove">-{{ totals.removed }}</WbBadge>
    </header>
    <div v-for="(hunk, index) in hunks" :key="index" class="wb-approval-diff__hunk" data-testid="workbench-approval-edit">
      <p v-if="hunk.replaceAll" class="wb-approval-diff__note" data-testid="workbench-approval-replace-all">{{ t('workbenchPerm.replaceAll') }}</p>
      <p v-if="!hunk.added &amp;&amp; !hunk.removed" class="wb-approval-diff__note">{{ t('workbenchApproval.noChanges') }}</p>
      <WorkbenchLineDiff v-else :rows="hunk.rows" />
    </div>
  </section>
  <slot v-else-if="hunks" />
</template>

<style scoped>
.wb-approval-diff,
.wb-approval-diff__hunk {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wb-approval-diff__head,
.wb-approval-diff__hunk {
  flex: none;
}

.wb-approval-diff__head {
  align-items: center;
  display: flex;
  gap: 6px;
}

.wb-approval-diff__head h4 {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  font-weight: 600;
  margin: 0 4px 0 0;
}

.wb-approval-diff__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}
</style>
