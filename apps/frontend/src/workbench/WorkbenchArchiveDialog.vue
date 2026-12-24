<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";

const const_Cb2 = 8;

const props = defineProps({
  title: {},
  load: {
    type: Function
  },
  busy: {
    type: Boolean
  },
  error: {},
  remote: {
    type: Boolean
  },
  confirmDeleteFiles: {
    type: Boolean
  },
  fileCount: {},
  deleteAction: {}
});
const emit = defineEmits(['keep', 'discard', 'cancel']);
const {
  t
} = useI18n();
const loadResult = shallowRef(null);
const state2 = ref(false);
const loading = ref(false);
const computedValue = computed(() => {
  const value = loadResult.value;
  return value ? [...value.tracked.map(item => ({
    path: item.path,
    kind: item.kind
  })), ...value.untracked.map(path => ({
    path,
    kind: 'untracked'
  }))] : [];
});
const computedValue2 = computed(() => computedValue.value.slice(0, const_Cb2));
const computedValue3 = computed(() => {
  const value = loadResult.value;
  return value ? Math.max(0, value.trackedCount + value.untrackedCount - computedValue2.value.length) : 0;
});
const title2 = computed(() => props.confirmDeleteFiles ? t(props.deleteAction === 'delete' ? 'workbenchSession.deleteScratchFilesTitle' : 'workbenchSession.archiveScratchFilesTitle') : t('workbenchShell.worktree.archiveTitle'));
const description = computed(() => {
  if (props.confirmDeleteFiles) return t(props.deleteAction === 'delete' ? 'workbenchSession.deleteScratchFilesDesc' : 'workbenchSession.archiveScratchFilesDesc', {
    title: props.title
  });
  if (props.remote) return t('workbenchShell.worktree.remoteSummary', {
    title: props.title
  });
  if (loading.value && !loadResult.value) return t('workbenchShell.worktree.loadingChanges');
  if (state2.value) return t('workbenchShell.worktree.checkFailed');
  if (loadResult.value) {
    const value = t('workbenchShell.worktree.archiveSummary', {
      title: props.title,
      tracked: loadResult.value.trackedCount,
      untracked: loadResult.value.untrackedCount
    });
    return loadResult.value.commitsAhead ? `${value} ${t('workbenchShell.worktree.commitsAhead', {
      n: loadResult.value.commitsAhead
    })}` : value;
  }
  return props.title;
});
async function reload() {
  loading.value = true;
  state2.value = false;
  try {
    loadResult.value = await props.load();
  } catch {
    state2.value = true;
  } finally {
    loading.value = false;
  }
}
defineExpose({
  reload
});
onMounted(() => {
  if (!props.remote && !props.confirmDeleteFiles) {
    reload();
  }
});
</script>

<template>
  <WbDialog
    :open="true"
    size="sm"
    role="alertdialog"
    :dismissible="!busy"
    :title="title2"
    :description="description"
    data-testid="workbench-archive-review"
    @update:open="!$event &amp;&amp; !busy &amp;&amp; emit('cancel');"
  >
    <template #footer>
      <WbButton
        variant="ghost"
        size="sm"
        :disabled="busy"
        data-testid="workbench-archive-review-cancel"
        @click="emit('cancel')"
      >{{ t('workbenchSession.cancel') }}</WbButton>
      <template v-if="confirmDeleteFiles">
        <WbButton
          v-if="deleteAction !== 'delete'"
          variant="outline"
          size="sm"
          :loading="busy"
          :disabled="busy"
          data-testid="workbench-archive-review-keep"
          @click="emit('keep')"
        >{{ t('workbenchSession.archiveKeepScratchFiles') }}</WbButton>
        <WbButton
          variant="destructive"
          size="sm"
          :loading="busy"
          :disabled="busy"
          data-testid="workbench-archive-review-discard"
          @click="emit('discard', null)"
        >{{ t(deleteAction === 'delete' ? 'workbenchSession.deleteWithScratchFiles' : 'workbenchSession.archiveDeleteScratchFiles') }}</WbButton>
      </template>
      <template v-else>
        <WbButton
          v-if="!remote"
          variant="destructive"
          size="sm"
          :loading="busy"
          :disabled="busy || !loadResult"
          data-testid="workbench-archive-review-discard"
          @click="emit('discard', loadResult?.fingerprint ?? null)"
        >{{ t('workbenchShell.worktree.discard') }}</WbButton>
        <WbButton
          variant="default"
          size="sm"
          :loading="busy"
          :disabled="busy || !remote &amp;&amp; loading"
          data-testid="workbench-archive-review-keep"
          @click="emit('keep')"
        >{{ t(remote ? 'workbenchShell.worktree.keepRemote' : 'workbenchShell.worktree.keep') }}</WbButton>
      </template>
    </template>
    <div class="wb-archive-body">
      <template v-if="confirmDeleteFiles">
        <p
          v-if="fileCount != null &amp;&amp; fileCount > 0"
          class="wb-dialog__muted"
          data-testid="workbench-scratch-file-count"
        >{{ t('workbenchSession.scratchFilesCountHint', { count: fileCount }) }}</p>
        <p class="wb-dialog__muted">{{ t('workbenchSession.scratchFilesIrreversibleHint') }}</p>
      </template>
      <div
        v-else-if="!remote &amp;&amp; loading &amp;&amp; !loadResult"
        class="wb-archive-loading"
        role="status"
        aria-busy="true"
      >
        <WbSkeleton v-for="item in 3" :key="item" width="100%" height="24px" rounded="sm" />
      </div>
      <WbAlert v-else-if="!remote &amp;&amp; state2" variant="danger" compact="" class="wb-archive-load-error">
        <div class="wb-archive-load-error-row">
          <span>{{ t('workbenchShell.worktree.checkFailed') }}</span>
          <WbButton
            variant="outline"
            size="xs"
            :loading="loading"
            data-testid="workbench-archive-retry"
            @click="reload"
          >{{ t('workbenchShell.settings.retry') }}</WbButton>
        </div>
      </WbAlert>
      <template v-else-if="!remote &amp;&amp; loadResult">
        <ul class="wb-dialog__list" data-testid="workbench-archive-changes">
          <li v-for="item in computedValue2" :key="`${item.kind}:${item.path}`">
            <WbBadge variant="neutral" size="sm" class="wb-dialog__kind">{{ t(`workbenchShell.worktree.kind.${item.kind}`) }}</WbBadge>
            <code class="wb-dialog__path" :title="item.path">{{ item.path }}</code>
          </li>
          <li v-if="computedValue3 > 0" class="wb-dialog__muted">{{ t('workbenchShell.worktree.more', { n: computedValue3 }) }}</li>
        </ul>
        <p class="wb-dialog__muted">{{ t('workbenchShell.worktree.archiveHint', { days: loadResult.retentionDays }) }}</p>
      </template>
      <WbAlert v-if="error" variant="danger" compact="" data-testid="workbench-archive-review-error">{{ error }}</WbAlert>
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-archive-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-archive-loading {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-archive-load-error-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.wb-dialog__list {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: grid;
  gap: 4px;
  list-style: none;
  margin: 0;
  max-height: 200px;
  overflow: auto;
  padding: 8px 10px;
}

.wb-dialog__list li {
  align-items: center;
  display: grid;
  font-size: var(--wb-text-xs);
  gap: 8px;
  grid-template-columns: max-content minmax(0,1fr);
}

.wb-dialog__path {
  color: var(--wb-fg-1);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  overflow: hidden;
  text-overflow: ellipsis;
}

.wb-dialog__kind,
.wb-dialog__path {
  white-space: nowrap;
}

.wb-dialog__muted {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
