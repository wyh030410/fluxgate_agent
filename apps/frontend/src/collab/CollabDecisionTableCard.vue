<script setup lang="ts">
import { CheckIcon, CopyIcon, PanelRightIcon, TriangleAlertIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Wk, fn_k2e, fn_k6 } from "@/shared/lib/collabCalls.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbCard from "@/ui/card/WbCard.vue";

const props = defineProps({
  report: {},
  compact: {
    type: Boolean,
    default: false
  },
  showOpenPanel: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  },
  busyItemId: {
    default: null
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['choose', 'openPanel']);
const {
  t
} = useI18n();
const state = ref(false);
let value = null;
const isMissing = computed(() => props.report.status === 'missing_report');
const computedValue = computed(() => fn_Wk(props.report.items ?? []));
const count = computed(() => computedValue.value.filter(item => item.status === 'pending_user' && !item.userChoice).length);
const computedValue2 = computed(() => props.report.markdown?.trim() || fn_k2e(computedValue.value, props.report.title));
function fn(arg) {
  switch (arg) {
    case 'pending_user':
      return 'warning';
    case 'agreed':
      return 'success';
    case 'adopted_collaborator':
      return 'info';
    case 'verified':
      return 'secondary';
    case 'rejected':
      return 'danger';
  }
}
function fn2(arg) {
  return arg.status === 'pending_user' && !arg.userChoice;
}
async function handleClick() {
  if (value) {
    clearTimeout(value);
  }
  try {
    await navigator.clipboard?.writeText(computedValue2.value);
    state.value = true;
    value = setTimeout(() => {
      state.value = false;
    }, 2000);
  } catch {
    state.value = false;
  }
}
function fn3(arg, choice) {
  props.disabled || props.busyItemId === arg.id || emit('choose', {
    reportId: props.report.id,
    itemId: arg.id,
    choice
  });
}
onBeforeUnmount(() => {
  if (value) {
    clearTimeout(value);
  }
});
</script>

<template>
  <WbCard
    padding="sm"
    radius="lg"
    class="wb-collab-dec"
    :class="{ 'is-compact': compact, 'is-missing': isMissing }"
    :data-testid="`collab-decision-card-${report.id}`"
    data-collab-decision-card=""
  >
    <div v-if="isMissing" class="wb-collab-dec__missing" data-testid="collab-decision-missing">
      <TriangleAlertIcon :size="16" :stroke-width="1.8" class="wb-collab-dec__missing-icon" aria-hidden="true" />
      <div class="wb-collab-dec__missing-copy">
        <strong>{{ t('workbenchCollab.decisions.missingTitle') }}</strong>
        <p>{{ t('workbenchCollab.decisions.missingDesc') }}</p>
      </div>
    </div>
    <template v-else>
      <header class="wb-collab-dec__head">
        <div class="wb-collab-dec__title-wrap">
          <h4 class="wb-collab-dec__title">{{ report.title || t('workbenchCollab.decisions.title') }}</h4>
          <div class="wb-collab-dec__counts">
            <WbBadge v-if="count > 0" variant="warning" size="sm" data-testid="collab-decision-pending-badge">{{ t('workbenchCollab.decisions.pendingCount', { count: count }) }}</WbBadge>
            <WbBadge variant="secondary" size="sm">{{ t('workbenchCollab.decisions.totalCount', { count: computedValue.length }) }}</WbBadge>
          </div>
        </div>
        <div class="wb-collab-dec__head-actions">
          <WbButton variant="outline" size="xs" data-testid="collab-decision-copy-md" @click="handleClick">
            <CheckIcon v-if="state" :size="12" :stroke-width="2" />
            <CopyIcon v-else :size="12" :stroke-width="1.75" />
            <span>{{ t(state ? 'workbenchCollab.decisions.copied' : 'workbenchCollab.decisions.copyMarkdown') }}</span>
          </WbButton>
          <WbButton
            v-if="showOpenPanel"
            variant="ghost"
            size="xs"
            :aria-label="t('workbenchCollab.decisions.openPanel')"
            data-testid="collab-decision-open-panel"
            @click="emit('openPanel')"
          >
            <PanelRightIcon :size="13" :stroke-width="1.75" />
          </WbButton>
        </div>
      </header>
      <WbAlert v-if="error" variant="danger" :description="error" />
      <div v-if="compact" class="wb-collab-dec__stack">
        <article
          v-for="item in computedValue"
          :key="item.id"
          class="wb-collab-dec__row-card"
          :class="{ 'is-pending': fn2(item) }"
          :data-testid="`collab-decision-row-${item.id}`"
          :data-decision-status="item.status"
        >
          <div class="wb-collab-dec__row-head">
            <strong class="wb-collab-dec__topic">{{ item.topic }}</strong>
            <WbBadge :variant="fn(item.status)" size="sm">{{ t(`workbenchCollab.decisions.status.${item.status}`) }}</WbBadge>
          </div>
          <dl class="wb-collab-dec__dl">
            <div class="wb-collab-dec__kv">
              <dt>{{ t('workbenchCollab.decisions.columns.leaderView') }}</dt>
              <dd>{{ fn_k6(item.leaderView) }}</dd>
            </div>
            <div class="wb-collab-dec__kv">
              <dt>{{ t('workbenchCollab.decisions.columns.collaboratorView') }}</dt>
              <dd>{{ item.collaboratorView }}</dd>
            </div>
            <div class="wb-collab-dec__kv">
              <dt>{{ t('workbenchCollab.decisions.columns.conclusion') }}</dt>
              <dd>{{ item.conclusion }}</dd>
            </div>
            <div class="wb-collab-dec__kv">
              <dt>{{ t('workbenchCollab.decisions.columns.reason') }}</dt>
              <dd>{{ item.reason }}</dd>
            </div>
          </dl>
          <div v-if="item.status === 'pending_user'" class="wb-collab-dec__pick">
            <WbBadge
              v-if="item.userChoice"
              variant="success"
              size="sm"
              :data-testid="`collab-decision-chosen-${item.id}`"
            >{{ item.userChoice.choice === 'A' ? t('workbenchCollab.decisions.chosenA') : item.userChoice.choice === 'B' ? t('workbenchCollab.decisions.chosenB') : t('workbenchCollab.decisions.chosenCustom') }}</WbBadge>
            <template v-else>
              <WbButton
                size="xs"
                variant="default"
                :disabled="disabled || busyItemId === item.id"
                :loading="busyItemId === item.id"
                :title="item.optionALabel || undefined"
                :data-testid="`collab-decision-adopt-a-${item.id}`"
                @click="fn3(item, 'A')"
              >{{ t('workbenchCollab.decisions.adoptA') }}</WbButton>
              <WbButton
                size="xs"
                variant="outline"
                :disabled="disabled || busyItemId === item.id"
                :title="item.optionBLabel || undefined"
                :data-testid="`collab-decision-adopt-b-${item.id}`"
                @click="fn3(item, 'B')"
              >{{ t('workbenchCollab.decisions.adoptB') }}</WbButton>
            </template>
          </div>
        </article>
      </div>
      <div v-else class="wb-collab-dec__table-wrap">
        <table class="wb-collab-dec__table" data-testid="collab-decision-table">
          <thead>
            <tr>
              <th scope="col">{{ t('workbenchCollab.decisions.columns.topic') }}</th>
              <th scope="col">{{ t('workbenchCollab.decisions.columns.leaderView') }}</th>
              <th scope="col">{{ t('workbenchCollab.decisions.columns.collaboratorView') }}</th>
              <th scope="col">{{ t('workbenchCollab.decisions.columns.conclusion') }}</th>
              <th scope="col">{{ t('workbenchCollab.decisions.columns.reason') }}</th>
              <th scope="col">{{ t('workbenchCollab.decisions.columns.status') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in computedValue"
              :key="item.id"
              :class="{ 'is-pending': fn2(item) }"
              :data-testid="`collab-decision-row-${item.id}`"
              :data-decision-status="item.status"
            >
              <td class="wb-collab-dec__cell-topic">{{ item.topic }}</td>
              <td>{{ fn_k6(item.leaderView) }}</td>
              <td>{{ item.collaboratorView }}</td>
              <td>{{ item.conclusion }}</td>
              <td>{{ item.reason }}</td>
              <td class="wb-collab-dec__cell-status">
                <div class="wb-collab-dec__status-col">
                  <WbBadge :variant="fn(item.status)" size="sm">{{ t(`workbenchCollab.decisions.status.${item.status}`) }}</WbBadge>
                  <template v-if="item.status === 'pending_user'">
                    <WbBadge
                      v-if="item.userChoice"
                      variant="success"
                      size="sm"
                      :data-testid="`collab-decision-chosen-${item.id}`"
                    >{{ item.userChoice.choice === 'A' ? t('workbenchCollab.decisions.chosenA') : item.userChoice.choice === 'B' ? t('workbenchCollab.decisions.chosenB') : t('workbenchCollab.decisions.chosenCustom') }}</WbBadge>
                    <div v-else class="wb-collab-dec__pick-inline">
                      <WbButton
                        size="xs"
                        variant="default"
                        :disabled="disabled || busyItemId === item.id"
                        :loading="busyItemId === item.id"
                        :title="item.optionALabel || undefined"
                        :data-testid="`collab-decision-adopt-a-${item.id}`"
                        @click="fn3(item, 'A')"
                      >{{ t('workbenchCollab.decisions.adoptA') }}</WbButton>
                      <WbButton
                        size="xs"
                        variant="outline"
                        :disabled="disabled || busyItemId === item.id"
                        :title="item.optionBLabel || undefined"
                        :data-testid="`collab-decision-adopt-b-${item.id}`"
                        @click="fn3(item, 'B')"
                      >{{ t('workbenchCollab.decisions.adoptB') }}</WbButton>
                    </div>
                  </template>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </WbCard>
</template>

<style scoped>
.wb-collab-dec {
  background: var(--wb-bg-surface);
  border-color: var(--wb-border);
}

.wb-collab-dec.is-missing {
  background: var(--wb-warning-bg);
  border-color: var(--wb-warning-border);
}

.wb-collab-dec__missing {
  align-items: flex-start;
  display: flex;
  gap: 10px;
}

.wb-collab-dec__missing-icon {
  color: var(--wb-warning-fg);
  flex-shrink: 0;
  margin-top: 2px;
}

.wb-collab-dec__missing-copy strong {
  color: var(--wb-fg-0);
  display: block;
  font-size: var(--wb-text-sm,13px);
}

.wb-collab-dec__missing-copy p {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
  margin: 3px 0 0;
}

.wb-collab-dec__head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: space-between;
}

.wb-collab-dec__title-wrap {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.wb-collab-dec__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  margin: 0;
}

.wb-collab-dec__counts,
.wb-collab-dec__head-actions {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.wb-collab-dec__head-actions {
  flex-shrink: 0;
}

.wb-collab-dec__table-wrap {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  overflow-x: auto;
  width: 100%;
}

.wb-collab-dec__table {
  border-collapse: collapse;
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
  min-width: 600px;
  text-align: left;
  width: 100%;
}

.wb-collab-dec__table th {
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-weight: 600;
  padding: 8px 10px;
  white-space: nowrap;
}

.wb-collab-dec__table td {
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  overflow-wrap: anywhere;
  padding: 9px 10px;
  vertical-align: top;
}

.wb-collab-dec__table tbody tr:last-child td {
  border-bottom: 0;
}

.wb-collab-dec__table tbody tr.is-pending {
  background: var(--wb-warning-bg);
}

.wb-collab-dec__table tbody tr.is-pending td:first-child {
  box-shadow: inset 3px 0 0 var(--wb-warning);
}

.wb-collab-dec__cell-topic {
  color: var(--wb-fg-0);
  font-weight: 600;
  min-width: 110px;
}

.wb-collab-dec__cell-status {
  white-space: nowrap;
}

.wb-collab-dec__status-col {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-collab-dec__pick-inline {
  align-items: center;
  display: inline-flex;
  gap: 4px;
}

.wb-collab-dec__row-card,
.wb-collab-dec__stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-collab-dec__row-card {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  padding: 10px 12px;
}

.wb-collab-dec__row-card.is-pending {
  background: var(--wb-warning-bg);
  border-color: var(--wb-warning-border);
  box-shadow: inset 3px 0 0 var(--wb-warning);
}

.wb-collab-dec__row-head {
  align-items: flex-start;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.wb-collab-dec__topic {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
}

.wb-collab-dec__dl {
  display: grid;
  font-size: var(--wb-text-xs,12px);
  gap: 5px;
  margin: 0;
}

.wb-collab-dec__kv {
  display: grid;
  gap: 8px;
  grid-template-columns: 80px minmax(0,1fr);
}

.wb-collab-dec__kv dt {
  color: var(--wb-fg-3);
  font-weight: 500;
}

.wb-collab-dec__kv dd {
  color: var(--wb-fg-1);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-collab-dec__pick {
  align-items: center;
  display: flex;
  gap: 6px;
  padding-top: 4px;
}
</style>
