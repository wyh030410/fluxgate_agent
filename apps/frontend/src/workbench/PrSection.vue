<script lang="ts">
import { GitPullRequestArrowIcon } from "lucide-vue-next";
import { nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbInput from "@/shared/WbInput.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import PrCard from "@/workbench/PrCard.vue";

const set15 = new Set(['open', 'merged', 'closed']);
function fn_sl(arg) {
  let data = arg;
  if (data && typeof data == 'object' && !Array.isArray(data) && 'ok' in data && 'data' in data && (data = data.data), !data || typeof data != 'object' || Array.isArray(data)) return null;
  const value = data;
  return typeof value.prState != 'string' || !set15.has(value.prState) || typeof value.prNumber != 'number' || !Number.isFinite(value.prNumber) || value.prNumber <= 0 || typeof value.title != 'string' ? null : data;
}
function fn_workbenchPullRequests(arg) {
  const fn = arg2 => `/workbench/pull-requests/${encodeURIComponent(arg2)}`;
  return {
    get: async arg2 => fn_sl(await arg('GET', fn(arg2))),
    ciStatus: arg2 => arg('GET', `${fn(arg2)}/ci-status`),
    create: (arg2, arg3) => arg('POST', `${fn(arg2)}/create`, arg3),
    setAutoFix: (arg2, enabled, allowedReviewers) => arg('POST', `${fn(arg2)}/auto-fix`, allowedReviewers ? {
      enabled,
      allowedReviewers
    } : {
      enabled
    }),
    mergeWhenReady: (arg2, strategy) => arg('POST', `${fn(arg2)}/merge-when-ready`, {
      strategy
    }),
    cancelMergeWhenReady: arg2 => arg('POST', `${fn(arg2)}/merge-when-ready`, {
      enabled: false
    }),
    setAutoArchive: (arg2, enabled) => arg('POST', `${fn(arg2)}/auto-archive`, {
      enabled
    })
  };
}
const const_ST2 = {
  git_unavailable: 'errorGitUnavailable',
  gh_unavailable: 'errorGhUnavailable',
  gh_remote_unavailable: 'errorGhRemoteUnavailable',
  gh_not_authenticated: 'errorGhNotAuthenticated',
  gh_push_failed: 'errorGhPushFailed',
  gh_network_error: 'errorGhNetwork',
  gh_pr_exists: 'errorPrAlreadyExists',
  gh_no_commits: 'errorPrNoCommits',
  gh_no_work_branch: 'errorPrNoWorkBranch',
  gh_automerge_unsupported: 'errorGhAutomergeUnsupported',
  gh_ssh_unsupported: 'errorGhSshUnsupported',
  pr_not_found: 'errorPrNotFound'
};
function fn_Oi3(arg) {
  return `workbench.pr.${arg && const_ST2[arg] || 'errorUnknown'}`;
}
function fn_Bi2(arg) {
  const hint = arg?.data?.error?.hint;
  return typeof hint == 'string' ? hint : null;
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  title: {},
  archived: {
    type: Boolean
  },
  hasChanges: {
    type: Boolean
  },
  client: {}
});
const {
  t
} = useI18n();
const client2 = props.client ?? fn_workbenchPullRequests((arg, arg2, arg3) => request(arg, arg2, arg3));
const record = ref(null);
const state2 = ref(false);
const disabled = ref(false);
const refreshing = ref(false);
const state3 = ref(null);
const state4 = ref(false);
const modelValue = ref('');
const modelValue2 = ref(false);
const titleInput = ref(null);
let count = 0;
async function refresh() {
  const sessionId2 = props.sessionId,
    value = ++count;
  try {
    const value2 = await client2.get(sessionId2);
    if (value === count) {
      record.value = fn_sl(value2);
      state2.value = true;
    }
  } catch {
    if (value === count) {
      record.value = null;
      state2.value = true;
    }
  }
}
async function fn(arg) {
  if (!disabled.value) {
    disabled.value = true;
    state3.value = null;
    try {
      const value = fn_sl(await arg());
      if (value) {
        record.value = value;
      }
    } catch (error) {
      state3.value = t(fn_Oi3(fn_Bi2(error)));
    } finally {
      disabled.value = false;
    }
  }
}
async function handleClick() {
  state4.value = true;
  modelValue.value = props.title;
  state3.value = null;
  await nextTick();
  const inputEl = titleInput.value?.inputEl ?? titleInput.value;
  inputEl?.focus?.();
  inputEl?.select?.();
}
async function fn2() {
  const title2 = modelValue.value.trim();
  if (title2) {
    await fn(() => client2.create(props.sessionId, {
      title: title2,
      draft: modelValue2.value
    }));
    if (!state3.value) {
      state4.value = false;
    }
  }
}
async function handleRefreshCi() {
  refreshing.value = true;
  try {
    await client2.ciStatus(props.sessionId);
    await refresh();
  } catch (error) {
    state3.value = t(fn_Oi3(fn_Bi2(error)));
  } finally {
    refreshing.value = false;
  }
}
watch(() => props.sessionId, () => {
  record.value = null;
  state2.value = false;
  state4.value = false;
  state3.value = null;
  refresh();
}, {
  immediate: true
});
defineExpose({
  refresh
});
</script>

<template>
  <div
    v-if="state2 &amp;&amp; (record || hasChanges &amp;&amp; !archived)"
    class="w5-section"
    data-detail-section="pull-request"
  >
    <h3 class="w5-title">{{ t('workbench.pr.title') }}</h3>
    <PrCard
      v-if="record"
      :record="record"
      :refreshing="refreshing"
      :toggle-disabled="disabled || archived"
      @set-auto-fix="fn(() => client2.setAutoFix(sessionId, $event))"
      @set-allowed-reviewers="fn(() => client2.setAutoFix(sessionId, true, $event))"
      @set-auto-archive="fn(() => client2.setAutoArchive(sessionId, $event))"
      @enable-merge-when-ready="fn(() => client2.mergeWhenReady(sessionId, $event))"
      @disable-merge-when-ready="fn(() => client2.cancelMergeWhenReady(sessionId))"
      @refresh-ci="handleRefreshCi"
    />
    <WbButton
      v-else-if="!state4"
      variant="ghost"
      size="sm"
      class="w5-row"
      data-pr-create=""
      @click="handleClick"
    ><template #icon-left>
        <GitPullRequestArrowIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
      </template> {{ t('workbench.pr.createPr') }}</WbButton>
    <form
      v-else
      class="w5-form"
      data-pr-form=""
      @submit.prevent="fn2"
      @keydown.esc.stop.prevent="state4 = false"
    >
      <WbInput
        ref_key="titleInput"
        ref="titleInput"
        v-model="modelValue"
        size="sm"
        maxlength="500"
        :aria-label="t('workbench.pr.prTitle')"
        :placeholder="t('workbench.pr.prTitlePlaceholder')"
        :disabled="disabled"
      />
      <WbCheckbox v-model="modelValue2" size="sm" :disabled="disabled" :label="t('workbench.pr.createPrDraft')" />
      <p class="w5-hint">{{ t('workbench.pr.createPrHint') }}</p>
      <div class="w5-actions">
        <WbButton variant="ghost" size="sm" :disabled="disabled" @click="state4 = false">{{ t('workbenchSession.cancel') }}</WbButton>
        <WbButton
          type="submit"
          variant="default"
          size="sm"
          :loading="disabled"
          :disabled="disabled || !modelValue.trim()"
          data-pr-submit=""
        >{{ disabled ? t('workbench.pr.creating') : t('workbench.pr.createPr') }}</WbButton>
      </div>
    </form>
    <WbAlert v-if="state3" variant="danger" compact="" class="w5-error">{{ state3 }}</WbAlert>
  </div>
</template>

<style scoped>
.w5-section {
  animation: w5-in var(--wb-dur-fast) var(--wb-ease-out);
  border-top: 1px solid var(--wb-border);
  margin: 0 16px;
  padding: 12px 0;
}

.w5-title {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  margin: 0 0 6px;
}

.w5-row {
  justify-content: flex-start;
  width: 100%;
}

.w5-form {
  display: grid;
  gap: 8px;
}

.w5-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.w5-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.w5-error {
  margin-top: 8px;
}

@keyframes w5-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .w5-section {
    animation: none;
  }
}
</style>

<style>
html.lite {
  animation: none;
}
</style>
