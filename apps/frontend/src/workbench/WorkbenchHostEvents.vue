<script setup lang="ts">
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_tF } from "@/shared/lib/commandContracts.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_Xr } from "@/workbench/lib/newSessionDraft.js";
import WorkbenchDeepReviewCard from "@/workbench/WorkbenchDeepReviewCard.vue";
import WorkbenchReviewCard from "@/workbench/WorkbenchReviewCard.vue";
import WorkbenchDecisionCard from "@/workbench/WorkbenchDecisionCard.vue";
import WorkbenchOfferedTaskCard from "@/workbench/WorkbenchOfferedTaskCard.vue";

defineEmits(['openSession', 'openDiff']);
const props = defineProps({
  session: {},
  archived: {
    type: Boolean
  },
  expiredPermissionIds: {
    default: null
  },
  showDecision: {
    type: Boolean,
    default: true
  },
  showOfferedTasks: {
    type: Boolean,
    default: true
  }
});
const {
  t
} = useI18n();
const workbenchHost = useWorkbenchHost();
const review = ref(null);
const message = ref('');
const disabled = ref(false);
const deepReview = ref(null);
let count = 0;
async function fn() {
  const value = ++count,
    value2 = '/sessions/' + encodeURIComponent(props.session.id) + '/deep-reviews/latest';
  try {
    const value3 = await workbenchHost.api.get(value2);
    return value === count && (deepReview.value = value3.deepReview ?? null), true;
  } catch {
    return false;
  }
}
watch(() => [props.session.id, props.session.deepReviewUpdated], ([, arg], arg2) => {
  if (arg2 && arg2[0] !== props.session.id) {
    deepReview.value = null;
  }
  if (arg && props.session.runnerKind !== 'ssh') {
    fn();
  }
}, {
  immediate: true,
  deep: true
});
onBeforeUnmount(() => {
  ++count;
});
async function fn2(arg, findingId) {
  if (disabled.value || props.archived || props.session.runnerKind === 'ssh' || arg !== 'prepare' && !deepReview.value) return;
  disabled.value = true;
  message.value = '';
  const deepReviewId = deepReview.value?.id,
    sessionId = props.session.id;
  try {
    const value = 'deep_review.' + arg;
    if (arg === 'cancel' || arg === 'reopen' || !fn_tF(value)) {
      const value2 = '/sessions/' + encodeURIComponent(sessionId) + '/deep-reviews',
        value3 = 'findings/' + encodeURIComponent(findingId ?? '') + '/',
        value4 = {
          prepare: 'prepare',
          start: 'start',
          stop: 'stop',
          cancel: 'cancel',
          apply_fixes: 'apply-fixes',
          'finding.dismiss': value3 + 'dismiss',
          'finding.fix': value3 + 'fix',
          reopen: value3 + 'reopen'
        }[arg],
        value5 = arg === 'prepare' || arg === 'start' ? value2 + '/' + value4 : value2 + '/' + encodeURIComponent(deepReviewId) + '/' + value4;
      await workbenchHost.api.post(value5, arg === 'start' ? {
        deepReviewId,
        confirmed: true
      } : {});
    } else {
      const value2 = await workbenchHost.command({
        type: 'deep_review.' + arg,
        sessionId,
        ...(arg === 'prepare' ? {} : {
          deepReviewId
        }),
        ...(arg === 'start' ? {
          confirmed: true
        } : {}),
        ...(findingId ? {
          findingId
        } : {})
      });
      if (!value2.ok) throw new Error(value2.error.message);
    }
    if (!(await fn())) {
      message.value = t('workbenchSession.requestFailed');
    }
  } catch (error) {
    message.value = error instanceof Error && error.message || t('workbenchSession.requestFailed');
  } finally {
    disabled.value = false;
  }
}
const computedValue = computed(() => fn_Xr(props.session, props.expiredPermissionIds).activeDecision);
const state2 = ref(false);
watch(() => [props.session.id, computedValue.value?.question ?? '', computedValue.value?.actions.join('|') ?? ''], () => {
  state2.value = false;
});
const computedValue2 = computed(() => props.showOfferedTasks ? (props.session.offeredTasks ?? []).filter(offeredTask => offeredTask.status !== 'dismissed') : []);
async function fn3(type, arg) {
  if (!disabled.value) {
    disabled.value = true;
    message.value = '';
    try {
      const value = await workbenchHost.command({
        type,
        sessionId: props.session.id,
        ...arg
      });
      if (!value.ok) {
        message.value = value.error.message;
      }
    } finally {
      disabled.value = false;
    }
  }
}
watch(() => [props.session.id, props.session.reviewUpdated], async ([arg, arg2], arg3, arg4) => {
  if (!arg2) {
    review.value = null;
    return;
  }
  let value = true;
  arg4(() => {
    value = false;
  });
  try {
    const value2 = await workbenchHost.api.get('/sessions/' + encodeURIComponent(arg) + '/reviews/latest');
    if (value) {
      review.value = value2.review;
    }
  } catch {
    if (value) {
      message.value = t('workbenchSession.requestFailed');
    }
  }
}, {
  immediate: true,
  deep: true
});
</script>

<template>
  <WorkbenchDecisionCard
    v-if="showDecision &amp;&amp; computedValue &amp;&amp; !state2"
    :recap="computedValue.recap"
    :question="computedValue.question"
    :actions="computedValue.actions"
    :session-id="session.id"
    :disabled="archived"
    :loading="disabled"
    @choose="fn3('message.send', { text: $event })"
    @dismiss="state2 = true"
  />
  <WorkbenchOfferedTaskCard
    v-for="task in computedValue2"
    :key="task.taskId"
    :task="task"
    :archived="archived"
    :pending="disabled"
    @open-session="$emit('openSession', $event)"
    @start="fn3('task.start_offered', { taskId: $event })"
    @here="fn3('message.send', { text: $event })"
    @dismiss="fn3('task.dismiss_offered', { taskId: $event })"
  />
  <WorkbenchReviewCard
    v-if="review"
    :review="review"
    :archived="archived"
    @walkthrough-change="$event.active &amp;&amp; $emit('openDiff', $event);"
    @dismiss-finding="fn3('review.finding.dismiss', { reviewId: $event.reviewId, findingId: $event.finding.id })"
    @reopen-finding="fn3('review.finding.reopen', { reviewId: review.id, findingId: $event })"
    @fix-finding="fn3('review.finding.fix', { reviewId: $event.reviewId, findingId: $event.finding.id })"
    @apply-fixes="fn3('review.apply_fixes', { reviewId: $event.reviewId })"
  >
    <template #review-actions>
      <WbButton
        v-if="!archived &amp;&amp; !deepReview &amp;&amp; session.runnerKind !== 'ssh'"
        variant="ghost"
        size="sm"
        :disabled="disabled"
        data-testid="deep-review-entry"
        @click="fn2('prepare')"
      >{{ t('workbench.deepReview.entryButton') }}</WbButton>
    </template>
  </WorkbenchReviewCard>
  <WorkbenchDeepReviewCard
    v-if="deepReview"
    :key="deepReview.id"
    :deep-review="deepReview"
    :archived="archived"
    :busy="disabled"
    @prepare="fn2('prepare')"
    @confirm-start="fn2('start')"
    @cancel-confirm="fn2('cancel')"
    @stop-deep-review="fn2('stop')"
    @fix="fn2('finding.fix', $event)"
    @dismiss="fn2('finding.dismiss', $event)"
    @reopen="fn2('reopen', $event)"
    @apply="fn2('apply_fixes')"
    @walkthrough-change="$event.active &amp;&amp; $emit('openDiff', $event);"
  />
  <p v-if="message" class="wb-host-error" role="alert">{{ message }}</p>
</template>

<style scoped>
.wb-host-card {
  animation: wb-host-in var(--wb-dur-normal,.2s) var(--wb-ease-out,ease-out);
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control,var(--wb-border));
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.55;
  margin-block: 10px;
  max-width: 640px;
  padding: 14px 16px;
  position: relative;
}

.wb-host-card:before {
  border-radius: inherit;
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-host-card header {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  margin-bottom: 6px;
}

.wb-host-card header strong {
  color: var(--wb-fg-0);
  font-weight: 600;
}

.wb-host-text {
  margin: 0 0 6px;
}

.wb-host-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 8px 0 4px;
}

.wb-host-card ul {
  margin: 0;
  padding-left: 18px;
}

.wb-host-card li+li {
  margin-top: 2px;
}

.wb-host-card code {
  color: var(--wb-fg-2);
  font: var(--wb-text-xs,12px) var(--font-mono);
}

.wb-host-prompt {
  border-left: 2px solid var(--wb-border);
  color: var(--wb-fg-1);
  font: var(--wb-text-sm,13px)/1.55 var(--font-body);
  margin: 0;
  max-height: 220px;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 2px 0 2px 10px;
  white-space: pre-wrap;
}

.wb-host-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.wb-host-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 6px 0 0;
}

@keyframes wb-host-in {
  0% {
    opacity: 0;
    transform: translateY(2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-host-card {
    animation: none;
  }
}
</style>
