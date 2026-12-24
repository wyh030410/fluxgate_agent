<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbCollapsible from "@/shared/WbCollapsible.vue";

const props = defineProps({
  notice: {}
});
const {
  t,
  te
} = useI18n();
const open = ref(false);
const computedValue = computed(() => t(`workbenchCollab.hostNotice.kinds.${props.notice.kind}`));
const status = computed(() => {
  const status2 = props.notice.result?.status;
  if (!status2) return '';
  const value = `workbenchCollab.call.status.${status2}`;
  return te(value) ? t(value) : status2;
});
const computedValue2 = computed(() => {
  const result = props.notice.result;
  if (!result) return props.notice.headline;
  const value = {
    member: result.memberName ? `${result.memberId} ${result.memberName}` : result.memberId,
    model: result.modelLabel,
    title: result.title ?? '',
    status: status.value
  };
  return result.title ? t('workbenchCollab.hostNotice.resultLine', value) : t('workbenchCollab.hostNotice.resultLineNoTitle', value);
});
const computedValue3 = computed(() => {
  const result = props.notice.result;
  return result ? result.needsUserDecision ? 'warning' : result.status === 'completed' ? 'success' : result.status === 'failed' || result.status === 'timed_out' ? 'danger' : 'muted' : props.notice.kind === 'reminder' ? 'warning' : 'muted';
});
const computedValue4 = computed(() => !!props.notice.result || props.notice.detail.length > 0);
const computedValue5 = computed(() => {
  const result = props.notice.result;
  return result ? [result.memberName ? `${result.memberId} ${result.memberName}` : result.memberId, result.modelLabel, result.channelName].filter(Boolean).join(' · ') : '';
});
function fn(arg) {
  const list = [];
  return arg.additions !== null && list.push(`+${arg.additions}`), arg.deletions !== null && list.push(`\u2212${arg.deletions}`), list.join(' ');
}
</script>

<template>
  <div
    class="wb-host-notice"
    :class="`is-${computedValue3}`"
    role="note"
    data-testid="collab-host-notice"
    :data-kind="notice.kind"
  >
    <WbCollapsible v-if="computedValue4" v-model:open="open" class="wb-host-notice__box">
      <template #trigger="{ open: open2, toggle, panelId }">
        <button
          type="button"
          class="wb-host-notice__row"
          :aria-expanded="open2 ? 'true' : 'false'"
          :aria-controls="panelId"
          data-testid="collab-host-notice-toggle"
          @click="toggle"
        >
          <span class="wb-host-notice__dot" aria-hidden="true" />
          <span class="wb-host-notice__label">{{ computedValue }}</span>
          <span class="wb-host-notice__summary" data-testid="collab-host-notice-summary">{{ computedValue2 }}</span>
          <ChevronRightIcon
            class="wb-host-notice__chev"
            :class="{ 'is-open': open2 }"
            :size="13"
            :stroke-width="1.75"
            aria-hidden="true"
          />
        </button>
      </template>
      <div class="wb-host-notice__detail" data-testid="collab-host-notice-detail">
        <dl v-if="notice.result" class="wb-host-notice__fields">
          <div class="wb-host-notice__field">
            <dt>{{ t('workbenchCollab.hostNotice.fields.status') }}</dt>
            <dd>{{ status }}</dd>
          </div>
          <div class="wb-host-notice__field">
            <dt>{{ t('workbenchCollab.hostNotice.fields.member') }}</dt>
            <dd>{{ computedValue5 }}</dd>
          </div>
          <div v-if="notice.result.changedFiles.length" class="wb-host-notice__field">
            <dt>{{ t('workbenchCollab.hostNotice.fields.files') }}</dt>
            <dd>
              <span
                v-for="changedFile in notice.result.changedFiles"
                :key="changedFile.path"
                class="wb-host-notice__file"
              >
                <code>{{ changedFile.path }}</code>
                <span v-if="fn(changedFile)" class="wb-host-notice__stat">{{ fn(changedFile) }}</span>
              </span>
            </dd>
          </div>
          <div v-if="notice.result.testSummary" class="wb-host-notice__field">
            <dt>{{ t('workbenchCollab.hostNotice.fields.tests') }}</dt>
            <dd>{{ notice.result.testSummary }}</dd>
          </div>
          <div v-if="notice.result.summary" class="wb-host-notice__field">
            <dt>{{ t('workbenchCollab.hostNotice.fields.summary') }}</dt>
            <dd>{{ notice.result.summary }}</dd>
          </div>
          <div v-if="notice.result.needsUserDecision" class="wb-host-notice__field">
            <dt>{{ t('workbenchCollab.hostNotice.fields.decision') }}</dt>
            <dd>{{ t('workbenchCollab.hostNotice.decisionNeeded') }}</dd>
          </div>
          <div v-if="notice.result.errorMessage" class="wb-host-notice__field is-error">
            <dt>{{ t('workbenchCollab.hostNotice.fields.error') }}</dt>
            <dd>{{ notice.result.errorMessage }}</dd>
          </div>
        </dl>
        <p v-else class="wb-host-notice__text">{{ notice.detail }}</p>
      </div>
    </WbCollapsible>
    <div v-else class="wb-host-notice__row is-static">
      <span class="wb-host-notice__dot" aria-hidden="true" />
      <span class="wb-host-notice__label">{{ computedValue }}</span>
      <span class="wb-host-notice__summary" data-testid="collab-host-notice-summary">{{ computedValue2 }}</span>
    </div>
  </div>
</template>

<style>
.wb-host-notice {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  min-width: 0;
}

.wb-host-notice__row {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border-subtle);
  border-radius: var(--wb-radius-md,8px);
  color: inherit;
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 8px;
  min-height: 28px;
  min-width: 0;
  outline: none;
  padding: 4px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 100%;
}

.wb-host-notice__row:hover:not(.is-static) {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border);
}

.wb-host-notice__row:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-host-notice__row.is-static {
  cursor: default;
}

.wb-host-notice__dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill,999px);
  flex-shrink: 0;
  height: 6px;
  width: 6px;
}

.wb-host-notice.is-success .wb-host-notice__dot {
  background: var(--wb-success);
}

.wb-host-notice.is-danger .wb-host-notice__dot {
  background: var(--wb-danger);
}

.wb-host-notice.is-warning .wb-host-notice__dot {
  background: var(--wb-warning);
}

.wb-host-notice__label {
  color: var(--wb-fg-1);
  flex-shrink: 0;
  font-weight: 500;
}

.wb-host-notice__summary {
  color: var(--wb-fg-2);
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-host-notice__chev {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  transition: transform var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-host-notice__chev.is-open {
  transform: rotate(90deg);
}

.wb-host-notice__detail {
  padding: 8px 10px 4px 22px;
}

.wb-host-notice__fields {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
}

.wb-host-notice__field {
  display: grid;
  gap: 10px;
  grid-template-columns: minmax(64px,max-content) minmax(0,1fr);
  line-height: 1.5;
}

.wb-host-notice__field dt {
  color: var(--wb-fg-3);
}

.wb-host-notice__field dd {
  color: var(--wb-fg-1);
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-host-notice__field.is-error dd {
  color: var(--wb-danger-fg);
}

.wb-host-notice__file {
  align-items: baseline;
  display: inline-flex;
  gap: 4px;
  margin-right: 10px;
}

.wb-host-notice__file code {
  font-family: var(--wb-font-mono);
  font-size: 13px;
}

.wb-host-notice__stat {
  color: var(--wb-fg-3);
  font-size: 13px;
}

.wb-host-notice__text {
  color: var(--wb-fg-1);
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

html.lite .wb-host-notice__chev,
html.lite .wb-host-notice__row {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-host-notice__chev,
  .wb-host-notice__row {
    transition: none !important;
  }
}
</style>
