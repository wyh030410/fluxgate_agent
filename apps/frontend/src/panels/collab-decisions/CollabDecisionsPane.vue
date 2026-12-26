<script setup lang="ts">
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbBadge from "@/shared/WbBadge.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import { fn_commands } from "@/shared/lib/guideAndTour.js";
import CollabDecisionTableCard from "@/collab/CollabDecisionTableCard.vue";

const props = defineProps({
  sessionId: {},
  session: {
    default: null
  },
  active: {
    type: Boolean,
    default: true
  },
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const {
  t
} = useI18n();
const workbenchHost = useWorkbenchHost();
const modelValue = ref('all');
const busyItemId = ref(null);
const error = ref(null);
const computedValue = computed(() => props.session?.collabDecisions ?? []);
const count = computed(() => computedValue.value.reduce((total, item) => total + item.items.filter(item2 => item2.status === 'pending_user' && !item2.userChoice).length, 0));
const computedValue2 = computed(() => modelValue.value === 'all' ? computedValue.value : computedValue.value.map(item => ({
  ...item,
  items: item.items.filter(item2 => item2.status === 'pending_user' && !item2.userChoice)
})).filter(item => item.items.length > 0));
const options = computed(() => [{
  value: 'all',
  label: t('workbenchCollab.decisions.filterAll'),
  testId: 'collab-decisions-filter-all'
}, {
  value: 'pending',
  label: t('workbenchCollab.decisions.filterPending'),
  testId: 'collab-decisions-filter-pending'
}]);
async function handleChoose(arg) {
  if (!busyItemId.value) {
    busyItemId.value = arg.itemId;
    error.value = null;
    try {
      const value = await fn_commands(workbenchHost, 'collab.decision.choose', {
        sessionId: props.sessionId,
        reportId: arg.reportId,
        itemId: arg.itemId,
        choice: arg.choice
      });
      if (!value.ok) {
        error.value = value.error.message || t('workbenchCollab.decisions.chooseFailed');
      }
    } finally {
      busyItemId.value = null;
    }
  }
}
</script>

<template>
  <section
    class="wb-collab-dec-pane"
    :aria-label="t('workbenchCollab.decisions.panelTitle')"
    data-testid="collab-decisions-pane"
  >
    <Teleport v-if="embedded &amp;&amp; toolsTarget" :to="toolsTarget">
      <div class="wb-collab-dec-pane__tools">
        <WbBadge v-if="count > 0" variant="warning" size="sm" data-testid="collab-decisions-pane-pending">{{ t('workbenchCollab.decisions.pendingCount', { count: count }) }}</WbBadge>
      </div>
    </Teleport>
    <header class="wb-collab-dec-pane__head">
      <div class="wb-collab-dec-pane__head-left">
        <h3 class="wb-collab-dec-pane__title">{{ t('workbenchCollab.decisions.panelTitle') }}</h3>
        <WbBadge v-if="count > 0 &amp;&amp; !embedded" variant="warning" size="sm">{{ t('workbenchCollab.decisions.pendingCount', { count: count }) }}</WbBadge>
      </div>
      <WbSegmentedControl
        v-if="computedValue.length > 0"
        size="sm"
        :model-value="modelValue"
        :options="options"
        :aria-label="t('workbenchCollab.decisions.panelTitle')"
        @update:modelValue="modelValue = $event === 'pending' ? 'pending' : 'all'"
      />
    </header>
    <div v-if="!computedValue2.length" class="wb-collab-dec-pane__empty" data-testid="collab-decisions-empty">
      <WbEmpty
        variant="compact"
        :title="t('workbenchCollab.decisions.panelEmptyTitle')"
        :description="t('workbenchCollab.decisions.panelEmptyDesc')"
      />
    </div>
    <WbScrollArea v-else scroll-fade="" class="wb-collab-dec-pane__scroll">
      <div class="wb-collab-dec-pane__list">
        <CollabDecisionTableCard
          v-for="report in computedValue2"
          :key="report.id"
          :report="report"
          compact=""
          :show-open-panel="false"
          :disabled="session?.state === 'archived'"
          :busy-item-id="busyItemId"
          :error="error"
          @choose="handleChoose"
        />
      </div>
    </WbScrollArea>
  </section>
</template>

<style scoped>
.wb-collab-dec-pane {
  background: var(--wb-bg-surface);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
}

.wb-collab-dec-pane__tools {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  margin-left: auto;
}

.wb-collab-dec-pane__head {
  border-bottom: 1px solid var(--wb-border);
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 10px 14px;
}

.wb-collab-dec-pane__head,
.wb-collab-dec-pane__head-left {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-collab-dec-pane__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
  margin: 0;
}

.wb-collab-dec-pane__empty {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 24px;
}

.wb-collab-dec-pane__scroll {
  flex: 1;
  min-height: 0;
}

.wb-collab-dec-pane__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 14px 20px;
}
</style>
