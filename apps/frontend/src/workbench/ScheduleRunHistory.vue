<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTable from "@/shared/WbTable.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import { noteKey } from "@/workbench/lib/scheduleSpec.js";

defineProps({
  runs: {},
  loading: {
    type: Boolean
  }
});
defineEmits(['openSession']);
const {
  t,
  locale
} = useI18n();
const columns = computed(() => [{
  key: 'triggeredAt',
  label: t('sched.runHistory.triggeredAt')
}, {
  key: 'status',
  label: t('sched.runHistory.status')
}, {
  key: 'sessionId',
  label: t('sched.runHistory.session')
}, {
  key: 'note',
  label: t('sched.runHistory.note')
}]);
function fn(arg) {
  switch (arg) {
    case 'running':
      return 'info';
    case 'completed':
      return 'success';
    case 'failed':
      return 'danger';
    case 'skipped':
    case 'approval_pending':
      return 'warning';
    case 'missed':
      return 'outline';
    default:
      return 'secondary';
  }
}
function fn2(arg) {
  try {
    return new Date(arg).toLocaleString(locale.value, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return arg;
  }
}
function note(text) {
  const key = noteKey(String(text));
  return key ? t(key) : String(text);
}
function fn3(arg) {
  return arg.length > 12 ? '…' + arg.slice(-8) : arg;
}
</script>

<template>
  <section class="run-history" :aria-label="t('sched.runHistory.title')">
    <h3 class="run-history-title">{{ t('sched.runHistory.title') }}</h3>
    <div v-if="loading" class="run-history-loading" aria-busy="true">
      <WbSkeleton v-for="item in 3" :key="item" width="100%" height="32px" rounded="sm" />
    </div>
    <WbEmpty v-else-if="runs.length === 0" variant="compact" :title="t('sched.runHistory.empty')" />
    <WbFrame v-else panel-padding="none">
      <WbTable compact="" :columns="columns" :rows="runs">
        <template #cell-triggeredAt="{ row }">
          <span class="run-cell-time">{{ fn2(String(row.triggeredAt ?? '')) }}</span>
        </template>
        <template #cell-status="{ row }">
          <WbBadge size="sm" :variant="fn(row.status)">{{ t(`sched.runStatus.${String(row.status)}`) }}</WbBadge>
        </template>
        <template #cell-sessionId="{ row }">
          <WbTooltip v-if="row.sessionId" :text="t('sched.runHistory.openSession')">
            <WbButton size="xs" variant="link" class="run-session-link" @click="$emit('openSession', row)">{{ fn3(String(row.sessionId)) }}</WbButton>
          </WbTooltip>
          <span v-else class="run-no-session">—</span>
        </template>
        <template #cell-note="{ row }">
          <span v-if="row.note" class="run-note" :title="note(row.note)">{{ note(row.note) }}</span>
        </template>
      </WbTable>
    </WbFrame>
  </section>
</template>

<style scoped>
.run-history {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.run-history-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.run-history-loading {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.run-cell-time {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
}

.run-session-link {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.run-no-session {
  color: var(--wb-fg-3);
}

.run-note {
  color: var(--wb-fg-2);
  display: block;
  font-size: var(--wb-text-xs);
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
