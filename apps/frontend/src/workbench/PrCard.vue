<script lang="ts">
import { ArrowRightIcon, ExternalLinkIcon, RefreshCwIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import PrChecks from "@/workbench/PrChecks.vue";

const const_jA = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const const_VA2 = 20;
function fn_UA(arg) {
  if (typeof arg != 'string' || !arg || !/^https:\/\//i.test(arg)) return null;
  try {
    const uRL = new URL(arg);
    return uRL.protocol !== 'https:' || !uRL.hostname || uRL.username || uRL.password ? null : uRL.href;
  } catch {
    return null;
  }
}
function fn_qA(arg) {
  const list = [];
  for (const item of arg.split(/[\s,，、;；]+/)) {
    if (!item) continue;
    if (!const_jA.test(item)) return null;
    const lowerCase = item.toLowerCase();
    if (!list.includes(lowerCase)) {
      list.push(lowerCase);
    }
  }
  return list.length > const_VA2 ? null : list;
}
</script>

<script setup lang="ts">
const props = defineProps({
  record: {},
  refreshing: {
    type: Boolean
  },
  toggleDisabled: {
    type: Boolean
  }
});
const emit = defineEmits(['set-auto-fix', 'set-allowed-reviewers', 'set-auto-archive', 'enable-merge-when-ready', 'disable-merge-when-ready', 'refresh-ci']);
const {
  t,
  locale
} = useI18n();
const set21 = new Set(['open', 'merged', 'closed']);
const set22 = new Set(['pending', 'failed', 'success', 'unknown']);
const computedValue = computed(() => set21.has(props.record.prState) ? t(`workbench.pr.pr${fn2(props.record.prState)}`) : t('workbench.pr.prState'));
const computedValue2 = computed(() => set21.has(props.record.prState) ? `pr-state--${props.record.prState}` : 'pr-state--unknown');
const variant = computed(() => props.record.prState === 'open' ? 'success' : props.record.prState === 'merged' ? 'info' : 'neutral');
const computedValue3 = computed(() => props.record.ciStatus && set22.has(props.record.ciStatus) ? props.record.ciStatus : 'unknown');
const variant2 = computed(() => computedValue3.value === 'pending' ? 'warning' : computedValue3.value === 'failed' ? 'danger' : computedValue3.value === 'success' ? 'success' : 'neutral');
const href = computed(() => fn_UA(props.record.prUrl));
const computedValue4 = computed(() => props.record.allowedReviewers ?? []);
const id = computed(() => `pr-reviewers-${props.record.id}`);
const id2 = computed(() => `pr-autofix-${props.record.id}`);
const id3 = computed(() => `pr-merge-${props.record.id}`);
const id4 = computed(() => `pr-autoarchive-${props.record.id}`);
const modelValue = ref(computedValue4.value.join(', '));
watch(computedValue4, arg => {
  modelValue.value = arg.join(', ');
});
const computedValue5 = computed(() => fn_qA(modelValue.value));
const invalid = computed(() => computedValue5.value === null);
const computedValue6 = computed(() => computedValue5.value !== null && computedValue5.value.join(',') !== computedValue4.value.join(','));
function handleClick() {
  const value2 = computedValue5.value;
  !value2 || !computedValue6.value || emit('set-allowed-reviewers', value2);
}
const computedValue7 = computed(() => ({
  'pr-card--offline': props.record.isOffline,
  'pr-card--merged': props.record.prState === 'merged',
  'pr-card--closed': props.record.prState === 'closed',
  [`pr-card--ci-${computedValue3.value}`]: true
}));
const state2 = ref(false);
let value = null;
function fn() {
  if (value) {
    clearTimeout(value);
    value = null;
  }
}
watch([() => props.record.mergeWhenReady, () => props.toggleDisabled], ([arg, arg2], [arg3, arg4]) => {
  if (arg !== arg3 || arg4 && !arg2) {
    state2.value = false;
    fn();
  }
});
onBeforeUnmount(fn);
function handleUpdateModelValue(arg) {
  arg === props.record.mergeWhenReady || state2.value || (state2.value = true, fn(), value = setTimeout(() => {
    state2.value = false;
    value = null;
  }, 15000), arg ? emit('enable-merge-when-ready', props.record.mergeStrategy) : emit('disable-merge-when-ready'));
}
function fn2(arg) {
  return arg ? arg.charAt(0).toUpperCase() + arg.slice(1) : '';
}
function fn3(arg) {
  try {
    const date = new Date(arg),
      value2 = Date.now() - date.getTime();
    return Number.isNaN(value2) ? arg : value2 < 60000 ? t('workbench.pr.justNow') : value2 < 3600000 ? t('workbench.pr.minutesAgo', {
      n: Math.floor(value2 / 60000)
    }) : date.toLocaleString(locale.value);
  } catch {
    return arg;
  }
}
</script>

<template>
  <WbFrame
    class="pr-card"
    :class="computedValue7"
    panel-padding="sm"
    role="region"
    :aria-label="t('workbench.pr.title')"
  >
    <div class="pr-card-header">
      <WbBadge :variant="variant" size="sm" class="pr-card-state-badge" :class="computedValue2">{{ computedValue }}</WbBadge>
      <a v-if="href" class="pr-card-title" :href="href" target="_blank" rel="noopener noreferrer">{{ record.title }} <span class="pr-card-number">#{{ record.prNumber }}</span></a>
      <span v-else class="pr-card-title">{{ record.title }} <span class="pr-card-number">#{{ record.prNumber }}</span></span>
      <WbTooltip v-if="href" :text="t('workbench.pr.viewOnGitHub')">
        <a
          v-if="href"
          class="pr-card-external-link"
          :href="href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="t('workbench.pr.viewOnGitHub')"
        >
          <ExternalLinkIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
        </a>
      </WbTooltip>
    </div>
    <div class="pr-card-branches">
      <span class="pr-branch head">{{ record.headBranch }}</span>
      <ArrowRightIcon :size="12" :stroke-width="1.75" class="pr-branch-arrow" aria-hidden="true" />
      <span class="pr-branch base">{{ record.baseBranch }}</span>
    </div>
    <div v-if="record.runnerKind === 'ssh'">
      <WbBadge variant="info" size="sm" class="pr-card-ssh-badge">{{ t('workbench.pr.sshModeActive') }}</WbBadge>
    </div>
    <WbAlert v-if="record.isOffline" variant="warning" compact="" class="pr-card-offline-row">{{ t('workbench.pr.offlineHint') }}</WbAlert>
    <div class="pr-card-ci-row">
      <span class="pr-ci-label">{{ t('workbench.pr.ciStatus') }}</span>
      <WbBadge :variant="variant2" size="sm" class="pr-ci-badge" :class="`ci--${computedValue3}`">{{ t(`workbench.pr.ci${fn2(computedValue3)}`) }}</WbBadge>
      <WbTooltip v-if="record.prState === 'open'" :text="t('workbench.pr.refreshCi')">
        <WbButton
          variant="outline"
          size="xs"
          icon-only=""
          class="pr-ci-refresh"
          :loading="refreshing"
          :disabled="refreshing"
          :aria-label="t('workbench.pr.refreshCi')"
          @click="$emit('refresh-ci')"
        >
          <RefreshCwIcon :size="12" :stroke-width="1.75" aria-hidden="true" />
        </WbButton>
      </WbTooltip>
      <span v-if="record.lastCiCheck" class="pr-ci-last-check">{{ t('workbench.pr.lastChecked', { time: fn3(record.lastCiCheck) }) }}</span>
    </div>
    <PrChecks :checks="record.checks ?? []" :safe-link="fn_UA" />
    <div v-if="record.prState === 'open'" class="pr-card-toggle-row">
      <WbTooltip :text="t('workbench.pr.autoFixTip')">
        <span class="pr-toggle-trigger">
          <WbSwitch
            :id="id2"
            :model-value="record.autoFix"
            :disabled="toggleDisabled"
            :aria-label="t('workbench.pr.autoFix')"
            @update:modelValue="$emit('set-auto-fix', $event)"
          />
          <label :for="id2" class="pr-toggle-text">{{ t('workbench.pr.autoFix') }}</label>
        </span>
      </WbTooltip>
      <span class="pr-toggle-status">{{ record.autoFix ? t('workbench.pr.autoFixEnabled') : t('workbench.pr.autoFixDisabled') }}</span>
    </div>
    <div v-if="record.prState === 'open' &amp;&amp; record.autoFix" class="pr-card-reviewers-row">
      <label class="pr-reviewers-label" :for="id">{{ t('workbench.pr.allowedReviewers') }}</label>
      <div class="pr-reviewers-edit">
        <WbInput
          :id="id"
          v-model="modelValue"
          class="pr-reviewers-input"
          size="sm"
          spellcheck="false"
          autocomplete="off"
          :placeholder="t('workbench.pr.allowedReviewersPlaceholder')"
          :disabled="toggleDisabled"
          :invalid="invalid"
          @keydown.enter.prevent="handleClick"
        />
        <WbButton
          variant="outline"
          size="sm"
          :disabled="toggleDisabled || invalid || !computedValue6"
          @click="handleClick"
        >{{ t('workbench.pr.allowedReviewersSave') }}</WbButton>
      </div>
      <span v-if="invalid" class="pr-reviewers-error" role="alert">{{ t('workbench.pr.allowedReviewersInvalid') }}</span>
      <span v-else class="pr-reviewers-hint">{{ computedValue4.length ? t('workbench.pr.allowedReviewersHint') : t('workbench.pr.allowedReviewersNone') }}</span>
    </div>
    <div v-if="record.prState === 'open'" class="pr-card-toggle-row">
      <WbTooltip :text="t('workbench.pr.mergeWhenReadyTip')">
        <span class="pr-toggle-trigger">
          <WbSwitch
            :id="id3"
            :model-value="record.mergeWhenReady"
            :disabled="toggleDisabled || state2"
            :aria-label="t('workbench.pr.mergeWhenReady')"
            @update:modelValue="handleUpdateModelValue"
          />
          <label :for="id3" class="pr-toggle-text">{{ t('workbench.pr.mergeWhenReady') }}</label>
        </span>
      </WbTooltip>
      <span v-if="state2" class="pr-toggle-status pr-toggle-status--loading"><WbSpinner size="xs" aria-hidden="true" /> {{ t(record.mergeWhenReady ? 'workbench.pr.mergeWhenReadyStopping' : 'workbench.pr.mergingWhenReady') }}</span>
      <span v-else-if="record.mergeWhenReady" class="pr-toggle-status">{{ t('workbench.pr.mergeWhenReadyOn') }}</span>
    </div>
    <div class="pr-card-toggle-row">
      <WbTooltip :text="t('workbench.pr.autoArchiveTip')">
        <span class="pr-toggle-trigger">
          <WbSwitch
            :id="id4"
            :model-value="record.autoArchive || record.autoArchiveDefault === true"
            :disabled="toggleDisabled || record.autoArchiveDefault === true"
            :aria-label="t('workbench.pr.autoArchive')"
            @update:modelValue="$emit('set-auto-archive', $event)"
          />
          <label :for="id4" class="pr-toggle-text">{{ t('workbench.pr.autoArchive') }}</label>
        </span>
      </WbTooltip>
      <span class="pr-toggle-status">{{ t(record.autoArchiveDefault ? 'workbench.pr.autoArchiveByDefault' : record.autoArchive ? 'workbench.pr.autoArchiveEnabled' : 'workbench.pr.autoArchiveDisabled') }}</span>
    </div>
  </WbFrame>
</template>

<style scoped>
.pr-card {
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  gap: 8px;
  line-height: 1.5;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out);
}

.pr-card :deep(.wb-frame__panel) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pr-card--ci-failed {
  border-color: var(--wb-danger-border);
}

.pr-card--offline {
  border-color: var(--wb-warning-border);
}

.pr-card-header {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.pr-card-title {
  color: var(--wb-fg-0);
  flex: 1;
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

a.pr-card-title:hover {
  color: var(--wb-primary);
  text-decoration: underline;
}

.pr-card-number {
  color: var(--wb-fg-3);
  font-variant-numeric: tabular-nums;
  font-weight: 400;
  margin-left: 4px;
}

.pr-card-external-link {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  display: inline-flex;
  flex-shrink: 0;
  height: 24px;
  justify-content: center;
  outline: none;
  text-decoration: none;
  width: 24px;
}

.pr-card-external-link:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-primary);
}

.pr-card-external-link:focus-visible {
  box-shadow: var(--wb-ring);
}

.pr-card-branches {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
  overflow: hidden;
}

.pr-branch {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  font-family: var(--wb-font-mono);
  max-width: 140px;
  overflow: hidden;
  padding: 1px 6px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pr-branch-arrow {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.pr-card-ci-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pr-ci-label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
}

.pr-ci-last-check {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.pr-card-toggle-row {
  align-items: center;
  border-top: 1px solid var(--wb-border);
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding-top: 6px;
}

.pr-toggle-trigger {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  min-width: 0;
}

.pr-toggle-text {
  color: var(--wb-fg-1);
  cursor: pointer;
  font-size: var(--wb-text-xs);
  font-weight: 500;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.pr-toggle-status {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
}

.pr-card-reviewers-row {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 10px;
}

.pr-reviewers-label {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  font-weight: 500;
}

.pr-reviewers-edit {
  align-items: center;
  display: flex;
  gap: 6px;
}

.pr-reviewers-input {
  flex: 1;
  min-width: 0;
}

.pr-reviewers-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.pr-reviewers-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
}

@media (prefers-reduced-motion:reduce) {
  .pr-card {
    transition: none !important;
  }
}
</style>
