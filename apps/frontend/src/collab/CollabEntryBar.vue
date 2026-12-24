<script setup lang="ts">
import { StarsIcon, TriangleAlertIcon, UsersIcon, XIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import { fn_Vy2, fn_nEe, fn_tEe } from "@/shared/lib/collabTree.js";

const props = defineProps({
  config: {},
  models: {},
  disabled: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['open', 'applyRecommendation', 'dismissRecommendation']);
const {
  t
} = useI18n();
const isActive = computed(() => props.config?.enabled === true);
const computedValue = computed(() => props.config?.members ?? []);
const computedValue2 = computed(() => computedValue.value.filter(item => item.role === 'collaborator'));
const computedValue3 = computed(() => computedValue.value.filter(item => item.role === 'worker'));
const computedValue4 = computed(() => {
  if (!props.config) return [];
  const list = [{
    key: 'leader',
    role: 'leader',
    provider: props.config.leader.provider || fn_Vy2(props.config.leader.model, props.models),
    unavailable: !props.config.leader.available
  }];
  for (const member of props.config.members) {
    if (member.role === 'collaborator') {
      list.push({
        key: member.id,
        role: 'collaborator',
        provider: member.provider || fn_Vy2(member.model, props.models),
        unavailable: !member.available
      });
    }
  }
  for (const member of props.config.members) {
    if (member.role === 'worker') {
      list.push({
        key: member.id,
        role: 'worker',
        provider: member.provider || fn_Vy2(member.model, props.models),
        unavailable: !member.available
      });
    }
  }
  return list;
});
const computedValue5 = computed(() => computedValue4.value.slice(0, 5));
const computedValue6 = computed(() => Math.max(0, computedValue4.value.length - computedValue5.value.length));
function fn(arg) {
  return t(`workbenchShell.modelProviders.${arg}`);
}
const computedValue7 = computed(() => {
  if (!props.config) return t('workbenchCollab.entry.off');
  const list = [],
    provider = props.config.leader.provider || fn_Vy2(props.config.leader.model, props.models);
  list.push(t('workbenchCollab.entry.leaderTag', {
    name: fn(provider)
  }));
  const fn2 = arg => fn_nEe(fn_tEe(computedValue4.value.filter(item => item.role === arg).map(item => item.provider)), fn);
  return computedValue2.value.length > 0 && list.push(t('workbenchCollab.entry.collabTag', {
    name: fn2('collaborator')
  })), computedValue3.value.length > 0 && list.push(t('workbenchCollab.entry.workerTag', {
    name: fn2('worker')
  })), list.join(' · ');
});
const computedValue8 = computed(() => t('workbenchCollab.entry.shortActive', {
  count: computedValue4.value.length
}));
const computedValue9 = computed(() => props.config?.recommendedCollaborator ?? null);
</script>

<template>
  <div class="wb-collab-bar" data-testid="collab-entry-bar">
    <button
      type="button"
      class="wb-collab-entry"
      :class="{ 'is-active': isActive, 'has-warning': isActive &amp;&amp; config?.hasUnavailableModels }"
      :disabled="disabled"
      :aria-label="t('workbenchCollab.entry.openConfig')"
      :aria-pressed="isActive ? 'true' : 'false'"
      data-testid="collab-entry-trigger"
      @click="emit('open')"
    >
      <template v-if="isActive">
        <span class="wb-collab-stack" aria-hidden="true" data-testid="collab-entry-avatars">
          <span
            v-for="item in computedValue5"
            :key="item.key"
            class="wb-collab-mini-avatar"
            :class="[`is-${item.role}`, { 'is-unavailable': item.unavailable }]"
          >
            <WbProviderIcon :provider="item.provider" :size="12" />
          </span>
          <span v-if="computedValue6 > 0" class="wb-collab-mini-overflow">+{{ computedValue6 }}</span>
        </span>
        <span class="wb-collab-entry__full" data-testid="collab-entry-label">{{ computedValue7 }}</span>
        <span class="wb-collab-entry__compact" aria-hidden="true">{{ computedValue8 }}</span>
        <WbBadge
          v-if="config?.hasUnavailableModels"
          variant="danger"
          size="sm"
          class="wb-collab-entry__warn"
          data-testid="collab-entry-unavailable"
        >
          <TriangleAlertIcon :size="11" :stroke-width="2" />
          <span>{{ t('workbenchCollab.entry.unavailableBadge') }}</span>
        </WbBadge>
      </template>
      <template v-else>
        <UsersIcon :size="14" :stroke-width="1.75" class="wb-collab-entry__icon" aria-hidden="true" />
        <span data-testid="collab-entry-label">{{ t('workbenchCollab.entry.off') }}</span>
      </template>
    </button>
    <div v-if="computedValue9" class="wb-collab-rec" role="status" data-testid="collab-recommendation-banner">
      <StarsIcon :size="13" :stroke-width="1.75" class="wb-collab-rec__icon" aria-hidden="true" />
      <span class="wb-collab-rec__text">{{ t('workbenchCollab.entry.recommendBanner', { label: computedValue9.label }) }}</span>
      <button
        type="button"
        class="wb-collab-rec__apply"
        :disabled="disabled"
        data-testid="collab-recommendation-apply"
        @click="emit('applyRecommendation', computedValue9.modelId)"
      >{{ t('workbenchCollab.entry.recommendApply') }}</button>
      <button
        type="button"
        class="wb-collab-rec__dismiss"
        :disabled="disabled"
        :aria-label="t('workbenchCollab.entry.recommendDismiss')"
        data-testid="collab-recommendation-dismiss"
        @click="emit('dismissRecommendation', computedValue9.modelId)"
      >
        <XIcon :size="12" :stroke-width="1.75" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.wb-collab-bar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  padding: 0 2px;
}

.wb-collab-entry {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  gap: 7px;
  height: var(--wb-h-sm,28px);
  line-height: 1;
  max-width: 100%;
  min-width: 0;
  outline: none;
  padding: 0 10px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),border-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-collab-entry:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
  color: var(--wb-fg-0);
}

.wb-collab-entry:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-collab-entry:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.wb-collab-entry.is-active {
  background: var(--wb-bg-subtle);
  border-color: var(--wb-border-control);
  color: var(--wb-fg-0);
  padding: 0 10px 0 6px;
}

.wb-collab-entry.has-warning {
  background: var(--wb-danger-bg);
  border-color: var(--wb-danger-border);
}

.wb-collab-entry__icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-collab-stack {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
}

.wb-collab-mini-avatar {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1.5px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  box-shadow: 0 0 0 1.5px var(--wb-bg-canvas);
  box-sizing: border-box;
  display: inline-flex;
  height: 20px;
  justify-content: center;
  margin-left: -5px;
  width: 20px;
}

.wb-collab-mini-avatar:first-child {
  margin-left: 0;
  z-index: 3;
}

.wb-collab-mini-avatar.is-leader {
  border-color: var(--wb-collab-leader);
}

.wb-collab-mini-avatar.is-collaborator {
  border-color: var(--wb-collab-collaborator);
}

.wb-collab-mini-avatar.is-worker {
  border-color: var(--wb-collab-worker);
}

.wb-collab-mini-avatar.is-unavailable {
  border-color: var(--wb-danger);
}

.wb-collab-mini-overflow {
  align-items: center;
  background: var(--wb-bg-active);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-1);
  display: inline-flex;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  height: 20px;
  justify-content: center;
  margin-left: -4px;
  min-width: 20px;
  padding: 0 4px;
}

.wb-collab-entry__full {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-collab-entry__compact {
  display: none;
  white-space: nowrap;
}

.wb-collab-entry__warn {
  flex-shrink: 0;
}

.wb-collab-rec {
  align-items: center;
  background: var(--wb-info-bg);
  border: 1px solid var(--wb-info-border);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-info-fg);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  gap: 6px;
  height: var(--wb-h-sm,28px);
  max-width: 100%;
  min-width: 0;
  padding: 0 8px;
}

.wb-collab-rec__icon {
  flex-shrink: 0;
}

.wb-collab-rec__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-collab-rec__apply {
  background: var(--wb-info);
  border: 0;
  border-radius: var(--wb-radius-xs,4px);
  color: #fff;
  cursor: pointer;
  flex-shrink: 0;
  font-family: inherit;
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  padding: 2px 6px;
}

.wb-collab-rec__dismiss {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-pill,9999px);
  color: currentColor;
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 18px;
  justify-content: center;
  padding: 0;
  width: 18px;
}

.wb-collab-rec__dismiss:hover {
  background: var(--wb-bg-hover);
}

@container (max-width: 460px) {
  .wb-collab-entry__full {
    display: none;
  }
  .wb-collab-entry__compact {
    display: inline;
  }
}

@media (max-width:760px) {
  .wb-collab-entry__full {
    max-width: 240px;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-collab-entry {
    transition: none !important;
  }
}
</style>
