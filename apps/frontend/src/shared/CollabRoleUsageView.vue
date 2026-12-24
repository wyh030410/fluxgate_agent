<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import { fn_Tr, fn_ffe, fn_zy, shortModelName } from "@/shared/lib/collabTree.js";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbMeter from "@/shared/WbMeter.vue";

const props = defineProps({
  usage: {}
});
const {
  t
} = useI18n();
const value = {
  leader: 0,
  collaborator: 1,
  worker: 2
};
const computedValue = computed(() => (props.usage?.byRole ?? []).slice().sort((value2, value3) => value[value2.role] - value[value3.role] || value3.totalTokens - value2.totalTokens));
const computedValue2 = computed(() => props.usage?.totals?.totalTokens ?? 0);
const computedValue3 = computed(() => fn_zy(props.usage?.totals?.costUsd));
function fn(arg) {
  return arg === 'leader' ? 'info' : arg === 'collaborator' ? 'success' : 'warning';
}
function fn2(arg) {
  return computedValue2.value <= 0 ? 0 : Math.min(100, Math.round(arg.totalTokens / computedValue2.value * 100));
}
function fn3(arg) {
  const modelLabel = arg.modelLabel || (arg.model ? shortModelName(arg.model) : '—');
  return arg.memberName ? `${arg.memberName} (${modelLabel})` : modelLabel;
}
</script>

<template>
  <section
    class="wb-collab-usage"
    :aria-label="t('workbenchCollab.usage.title')"
    data-testid="collab-role-usage"
  >
    <div
      v-if="!usage || !computedValue.length"
      class="wb-collab-usage__empty"
      data-testid="collab-role-usage-empty"
    >
      <WbEmpty
        variant="compact"
        :title="t('workbenchCollab.usage.emptyTitle')"
        :description="t('workbenchCollab.usage.emptyDesc')"
      />
    </div>
    <template v-else>
      <div class="wb-collab-usage__totals" data-testid="collab-role-usage-totals">
        <div class="wb-collab-usage__stat">
          <span class="wb-collab-usage__stat-label">{{ t('workbenchCollab.usage.totalTokens') }}</span>
          <strong class="wb-collab-usage__stat-val">{{ fn_Tr(computedValue2) }}</strong>
        </div>
        <div class="wb-collab-usage__stat">
          <span class="wb-collab-usage__stat-label">{{ t('workbenchCollab.usage.totalCost') }}</span>
          <strong class="wb-collab-usage__stat-val">{{ computedValue3 || t('workbenchCollab.usage.unknownCost') }}</strong>
        </div>
      </div>
      <ul class="wb-collab-usage__list">
        <li
          v-for="item in computedValue"
          :key="`${item.role}:${item.memberId}`"
          class="wb-collab-usage__row"
          :data-testid="`collab-role-usage-row-${item.memberId}`"
        >
          <div class="wb-collab-usage__row-top">
            <div class="wb-collab-usage__actor">
              <span class="wb-collab-usage__avatar" :class="`is-${item.role}`">
                <WbProviderIcon :provider="item.provider" :size="15" />
              </span>
              <div class="wb-collab-usage__actor-copy">
                <div class="wb-collab-usage__actor-line">
                  <WbBadge :variant="fn(item.role)" size="sm">{{ t(`workbenchCollab.roles.${item.role}`) }}</WbBadge>
                  <span class="wb-collab-usage__name">{{ fn3(item) }}</span>
                  <WbBadge
                    v-if="item.channelName"
                    variant="outline"
                    size="sm"
                    data-testid="collab-usage-channel"
                  >{{ item.channelName }}</WbBadge>
                </div>
                <div class="wb-collab-usage__sub">
                  <span>{{ t('workbenchCollab.usage.calls', { count: item.callCount }) }}</span>
                  <span>·</span>
                  <span>{{ t('workbenchCollab.usage.inputOutput', { input: fn_Tr(item.inputTokens), output: fn_Tr(item.outputTokens) }) }}</span>
                  <template v-if="item.cacheReadTokens > 0">
                    <span>·</span>
                    <span>{{ t('workbenchCollab.usage.cache', { read: fn_Tr(item.cacheReadTokens) }) }}</span>
                  </template>
                  <template v-if="item.durationMs > 0">
                    <span>·</span>
                    <span>{{ fn_ffe(item.durationMs) }}</span>
                  </template>
                </div>
              </div>
            </div>
            <div class="wb-collab-usage__numbers">
              <strong class="wb-collab-usage__tokens">{{ fn_Tr(item.totalTokens) }}</strong>
              <span class="wb-collab-usage__cost">{{ fn_zy(item.costUsd) || t('workbenchCollab.usage.unknownCost') }}</span>
            </div>
          </div>
          <WbMeter
            :value="fn2(item)"
            :aria-label="fn3(item)"
            :value-text="`${fn2(item)}%`"
            class="wb-collab-usage__meter"
          />
        </li>
      </ul>
    </template>
  </section>
</template>

<style scoped>
.wb-collab-usage {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.wb-collab-usage__empty {
  padding: 20px 8px;
}

.wb-collab-usage__totals {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.wb-collab-usage__stat {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 12px;
}

.wb-collab-usage__stat-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-collab-usage__stat-val {
  color: var(--wb-fg-0);
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.wb-collab-usage__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-collab-usage__row {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
}

.wb-collab-usage__row-top {
  align-items: flex-start;
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.wb-collab-usage__actor {
  align-items: flex-start;
  display: flex;
  flex: 1 1 auto;
  gap: 10px;
  min-width: 0;
}

.wb-collab-usage__avatar {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 2px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  height: 30px;
  justify-content: center;
  width: 30px;
}

.wb-collab-usage__avatar.is-leader {
  border-color: var(--wb-collab-leader);
}

.wb-collab-usage__avatar.is-collaborator {
  border-color: var(--wb-collab-collaborator);
}

.wb-collab-usage__avatar.is-worker {
  border-color: var(--wb-collab-worker);
}

.wb-collab-usage__actor-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-collab-usage__actor-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wb-collab-usage__name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
}

.wb-collab-usage__sub {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  gap: 5px;
}

.wb-collab-usage__numbers {
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
  gap: 2px;
}

.wb-collab-usage__tokens {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
}

.wb-collab-usage__cost {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
}

.wb-collab-usage__meter {
  width: 100%;
}
</style>
