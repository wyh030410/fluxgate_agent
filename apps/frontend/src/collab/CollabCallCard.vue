<script setup lang="ts">
import { ChevronRightIcon, CircleXIcon, ExternalLinkIcon, RotateCwIcon, ShieldAlertIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import { fn_Tr, fn_aEe, fn_ffe, fn_iEe, fn_rEe, fn_zy, shortModelName } from "@/shared/lib/collabTree.js";
import WbCard from "@/ui/card/WbCard.vue";

const props = defineProps({
  call: {},
  disabled: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['retry', 'cancel', 'confirm', 'reviewDecide', 'openChild']);
const {
  t
} = useI18n();
const ariaExpanded = ref(false);
const computedValue = computed(() => props.call.status === 'running' && !!props.call.awaitingApproval);
const variant = computed(() => computedValue.value ? 'warning' : fn_aEe(props.call.status));
const computedValue2 = computed(() => fn_iEe(props.call.status));
const computedValue3 = computed(() => fn_rEe(props.call));
const computedValue4 = computed(() => {
  const modelLabel = props.call.modelLabel || shortModelName(props.call.model);
  return props.call.memberName ? `${props.call.memberName} \xB7 ${modelLabel}` : modelLabel;
});
const computedValue5 = computed(() => {
  if (computedValue.value) return t('workbenchCollab.call.status.awaitingApproval');
  const status = props.call.status;
  return status === 'queued' && props.call.queuePosition ? t('workbenchCollab.call.status.queuedAt', {
    pos: props.call.queuePosition
  }) : status === 'retrying' ? t('workbenchCollab.call.status.retrying', {
    count: props.call.retryCount,
    max: props.call.maxRetries
  }) : t(`workbenchCollab.call.status.${status}`);
});
const computedValue6 = computed(() => {
  if (!props.call.effort) return null;
  const effort = t(`workbenchPerm.effortLevels.${props.call.effort}`);
  if (props.call.effortAdjustedFrom && props.call.effortAdjustedFrom !== props.call.effort) {
    const from = t(`workbenchPerm.effortLevels.${props.call.effortAdjustedFrom}`);
    return {
      label: t('workbenchCollab.call.effort', {
        effort
      }),
      adjusted: t('workbenchCollab.call.effortAdjusted', {
        from,
        to: effort
      })
    };
  }
  return {
    label: t('workbenchCollab.call.effort', {
      effort
    }),
    adjusted: null
  };
});
const duration = computed(() => fn_ffe(props.call.durationMs));
const tokens = computed(() => props.call.usage ? fn_Tr(props.call.usage.totalTokens) : '');
const cost = computed(() => fn_zy(props.call.usage?.costUsd));
const computedValue7 = computed(() => !!props.call.responseText || !!props.call.workerResult?.summary || !!props.call.workerResult?.changedFiles?.length || !!props.call.workerResult?.reviewFindings?.length);
</script>

<template>
  <WbCard
    padding="sm"
    radius="lg"
    class="wb-collab-call"
    :class="[`is-${call.status}`, `is-role-${call.role}`]"
    :data-testid="`collab-call-card-${call.id}`"
    :data-collab-status="call.status"
    :data-collab-awaiting-approval="computedValue ? 'true' : undefined"
  >
    <div class="wb-collab-call__head">
      <div class="wb-collab-call__actor">
        <span class="wb-collab-call__avatar" :class="`is-${call.role}`">
          <WbProviderIcon :provider="call.provider" :size="15" />
        </span>
        <div class="wb-collab-call__identity">
          <div class="wb-collab-call__title-row">
            <span class="wb-collab-call__kind">{{ t(`workbenchCollab.call.kind.${call.kind}`) }}</span>
            <span class="wb-collab-call__sep" aria-hidden="true">·</span>
            <span class="wb-collab-call__model" data-testid="collab-call-model">{{ computedValue4 }}</span>
            <WbBadge v-if="call.channelName" variant="outline" size="sm" data-testid="collab-call-channel">{{ call.channelName }}</WbBadge>
            <WbBadge v-if="call.round > 1 || call.kind === 'consult'" variant="secondary" size="sm">{{ t('workbenchCollab.call.round', { round: call.round }) }}</WbBadge>
          </div>
          <div class="wb-collab-call__meta">
            <span v-if="computedValue6" class="wb-collab-call__meta-item" data-testid="collab-call-effort">{{ computedValue6.label }} <span
                v-if="computedValue6.adjusted"
                class="wb-collab-call__adjusted"
                data-testid="collab-call-effort-adjusted"
              > （{{ computedValue6.adjusted }}） </span></span>
            <span v-if="duration" class="wb-collab-call__meta-item" data-testid="collab-call-duration">{{ t('workbenchCollab.call.duration', { duration: duration }) }}</span>
            <span v-if="tokens" class="wb-collab-call__meta-item" data-testid="collab-call-tokens">{{ t('workbenchCollab.call.tokens', { tokens: tokens }) }}</span>
            <span v-if="cost" class="wb-collab-call__meta-item" data-testid="collab-call-cost">{{ t('workbenchCollab.call.cost', { cost: cost }) }}</span>
          </div>
        </div>
      </div>
      <WbBadge :variant="variant" size="sm" class="wb-collab-call__status" data-testid="collab-call-status">
        <ShieldAlertIcon v-if="computedValue" :size="11" :stroke-width="2" aria-hidden="true" />
        <WbSpinner v-else-if="call.status === 'running' || call.status === 'retrying'" :size="11" />
        <span>{{ computedValue5 }}</span>
      </WbBadge>
    </div>
    <p v-if="call.topic || call.prompt" class="wb-collab-call__prompt">{{ call.topic || call.prompt }}</p>
    <WbAlert
      v-if="call.error"
      variant="danger"
      :title="call.error.message"
      :description="call.error.detail || undefined"
      data-testid="collab-call-error"
    />
    <div v-if="computedValue7" class="wb-collab-call__details">
      <button
        type="button"
        class="wb-collab-call__toggle"
        :aria-expanded="ariaExpanded"
        data-testid="collab-call-details-toggle"
        @click="ariaExpanded = !ariaExpanded"
      >
        <ChevronRightIcon
          :size="13"
          :stroke-width="1.75"
          class="wb-collab-call__chev"
          :class="{ 'is-open': ariaExpanded }"
        />
        <span>{{ t(ariaExpanded ? 'workbenchCollab.call.detailsCollapse' : 'workbenchCollab.call.detailsToggle') }}</span>
      </button>
      <div v-if="ariaExpanded" class="wb-collab-call__detail-body" data-testid="collab-call-detail-body">
        <p v-if="call.workerResult?.summary || call.responseText" class="wb-collab-call__summary">{{ call.workerResult?.summary || call.responseText }}</p>
        <div v-if="call.workerResult?.changedFiles?.length" class="wb-collab-call__files">
          <strong class="wb-collab-call__subhead">{{ t('workbenchCollab.call.changedFiles', { count: call.workerResult.changedFiles.length }) }}</strong>
          <ul class="wb-collab-call__file-list">
            <li
              v-for="changedFile in call.workerResult.changedFiles"
              :key="changedFile.path"
              class="wb-collab-call__file-row"
            >
              <span class="wb-collab-call__file-path">{{ changedFile.path }}</span>
              <span
                v-if="changedFile.additions !== null || changedFile.deletions !== null"
                class="wb-collab-call__diff-stat"
              >
                <span v-if="changedFile.additions !== null" class="is-add">+{{ changedFile.additions }}</span>
                <span v-if="changedFile.deletions !== null" class="is-del">−{{ changedFile.deletions }}</span>
              </span>
            </li>
          </ul>
        </div>
        <p v-if="call.workerResult?.testSummary" class="wb-collab-call__tests"><strong>{{ t('workbenchCollab.call.testSummary') }}：</strong>{{ call.workerResult.testSummary }}</p>
        <div v-if="call.workerResult?.reviewFindings?.length" class="wb-collab-call__findings">
          <div
            v-for="(reviewFinding, index) in call.workerResult.reviewFindings"
            :key="index"
            class="wb-collab-call__finding"
          >
            <WbBadge :variant="reviewFinding.severity === 'must_fix' ? 'danger' : 'secondary'" size="sm">{{ t(reviewFinding.severity === 'must_fix' ? 'workbenchCollab.call.reviewMustFix' : 'workbenchCollab.call.reviewSuggestion') }}</WbBadge>
            <span class="wb-collab-call__finding-text"><strong>{{ reviewFinding.title }}</strong> — {{ reviewFinding.detail }}</span>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="call.status === 'waiting_confirm' || computedValue3 || computedValue2 &amp;&amp; call.status !== 'waiting_confirm' || call.needsUserDecision || call.childSessionId"
      class="wb-collab-call__actions"
    >
      <template v-if="call.status === 'waiting_confirm'">
        <WbButton
          size="xs"
          variant="default"
          :disabled="disabled || busy"
          data-testid="collab-call-confirm-allow"
          @click="emit('confirm', call.id, 'allow')"
        >{{ t('workbenchCollab.call.confirmAllow') }}</WbButton>
        <WbButton
          size="xs"
          variant="outline"
          :disabled="disabled || busy"
          data-testid="collab-call-confirm-deny"
          @click="emit('confirm', call.id, 'deny')"
        >{{ t('workbenchCollab.call.confirmDeny') }}</WbButton>
      </template>
      <template v-if="call.needsUserDecision &amp;&amp; !call.userDecision">
        <WbButton
          size="xs"
          variant="default"
          :disabled="disabled || busy"
          data-testid="collab-call-review-continue"
          @click="emit('reviewDecide', call.id, 'continue_fix')"
        >{{ t('workbenchCollab.call.reviewContinue') }}</WbButton>
        <WbButton
          size="xs"
          variant="outline"
          :disabled="disabled || busy"
          data-testid="collab-call-review-accept"
          @click="emit('reviewDecide', call.id, 'accept_anyway')"
        >{{ t('workbenchCollab.call.reviewAccept') }}</WbButton>
        <WbButton
          size="xs"
          variant="ghost"
          :disabled="disabled || busy"
          data-testid="collab-call-review-stop"
          @click="emit('reviewDecide', call.id, 'stop')"
        >{{ t('workbenchCollab.call.reviewStop') }}</WbButton>
      </template>
      <WbButton
        v-if="computedValue3"
        size="xs"
        variant="outline"
        :disabled="disabled || busy"
        data-testid="collab-call-retry"
        @click="emit('retry', call.id)"
      >
        <RotateCwIcon :size="12" :stroke-width="1.8" />
        <span>{{ t('workbenchCollab.call.retry') }}</span>
      </WbButton>
      <WbButton
        v-if="computedValue2 &amp;&amp; call.status !== 'waiting_confirm'"
        size="xs"
        variant="ghost"
        :disabled="disabled || busy"
        data-testid="collab-call-cancel"
        @click="emit('cancel', call.id)"
      >
        <CircleXIcon :size="12" :stroke-width="1.8" />
        <span>{{ t('workbenchCollab.call.cancel') }}</span>
      </WbButton>
      <WbButton
        v-if="call.childSessionId &amp;&amp; computedValue"
        size="xs"
        variant="default"
        class="wb-collab-call__child-link"
        data-testid="collab-call-approve-child"
        @click="emit('openChild', call.childSessionId)"
      >
        <ExternalLinkIcon :size="12" :stroke-width="1.8" />
        <span>{{ t('workbenchCollab.call.goApprove') }}</span>
      </WbButton>
      <WbButton
        v-else-if="call.childSessionId"
        size="xs"
        variant="ghost"
        class="wb-collab-call__child-link"
        data-testid="collab-call-open-child"
        @click="emit('openChild', call.childSessionId)"
      >
        <ExternalLinkIcon :size="12" :stroke-width="1.8" />
        <span>{{ t('workbenchCollab.call.openChild') }}</span>
      </WbButton>
    </div>
  </WbCard>
</template>

<style scoped>
.wb-collab-call {
  background: var(--wb-bg-surface);
  border-color: var(--wb-border);
}

.wb-collab-call.is-failed,
.wb-collab-call.is-timed_out {
  border-color: var(--wb-danger-border);
}

.wb-collab-call__head {
  align-items: flex-start;
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.wb-collab-call__actor {
  align-items: flex-start;
  display: flex;
  flex: 1 1 auto;
  gap: 10px;
  min-width: 0;
}

.wb-collab-call__avatar {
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

.wb-collab-call__avatar.is-collaborator {
  border-color: var(--wb-collab-collaborator);
}

.wb-collab-call__avatar.is-worker {
  border-color: var(--wb-collab-worker);
}

.wb-collab-call__identity {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-collab-call__title-row {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-sm,13px);
  gap: 6px;
}

.wb-collab-call__kind {
  font-weight: 600;
}

.wb-collab-call__sep {
  color: var(--wb-fg-3);
}

.wb-collab-call__model {
  color: var(--wb-fg-1);
  font-weight: 500;
}

.wb-collab-call__meta {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  gap: 10px;
}

.wb-collab-call__adjusted {
  color: var(--wb-warning-fg);
}

.wb-collab-call__status {
  flex-shrink: 0;
}

.wb-collab-call__prompt {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.45;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-collab-call__details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-collab-call__toggle {
  align-items: center;
  align-self: flex-start;
  background: transparent;
  border: 0;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-xs,12px);
  gap: 4px;
  padding: 2px 0;
}

.wb-collab-call__toggle:hover {
  color: var(--wb-fg-0);
}

.wb-collab-call__chev {
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-collab-call__chev.is-open {
  transform: rotate(90deg);
}

.wb-collab-call__detail-body {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  padding: 10px 12px;
}

.wb-collab-call__summary,
.wb-collab-call__tests {
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-collab-call__subhead {
  color: var(--wb-fg-2);
  display: block;
  margin-bottom: 4px;
}

.wb-collab-call__file-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-collab-call__file-row {
  align-items: center;
  display: flex;
  font-family: var(--font-mono,ui-monospace,monospace);
  gap: 8px;
  justify-content: space-between;
}

.wb-collab-call__file-path {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-collab-call__diff-stat {
  display: inline-flex;
  flex-shrink: 0;
  gap: 5px;
}

.wb-collab-call__diff-stat .is-add {
  color: var(--wb-diff-add-fg);
}

.wb-collab-call__diff-stat .is-del {
  color: var(--wb-diff-remove-fg);
}

.wb-collab-call__findings {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-collab-call__finding {
  align-items: flex-start;
  display: flex;
  gap: 6px;
  line-height: 1.4;
}

.wb-collab-call__actions {
  align-items: center;
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.wb-collab-call__child-link {
  margin-left: auto;
}

@media (prefers-reduced-motion:reduce) {
  .wb-collab-call__chev {
    transition: none !important;
  }
}
</style>
