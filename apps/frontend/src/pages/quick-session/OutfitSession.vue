<script setup lang="ts">
import { computed, provide, ref, toRef, unref } from "vue";
import { useI18n } from "vue-i18n";
import WorkflowSessionFrame from "@/pages/quick-session/WorkflowSessionFrame.vue";
import WorkflowTimeline from "@/pages/quick-session/WorkflowTimeline.vue";
import { fn_quickSessions2 } from "@/pages/quick-session/lib/outfitSession.js";
import { const_wo } from "@/pages/quick-session/lib/outfitStoreKey.js";
import OutfitPanel from "@/pages/quick-session/OutfitPanel.vue";
import OutfitConfirmSheet from "@/pages/quick-session/OutfitConfirmSheet.vue";

const props = defineProps({
  sessionId: {},
  initialDraft: {
    default: null
  },
  messages: {}
});
const {
  t
} = useI18n();
const value = fn_quickSessions2({
  sessionId: props.sessionId,
  initialDraft: props.initialDraft,
  messages: toRef(props, 'messages'),
  t: (arg, arg2) => t(arg, arg2 ?? {})
});
provide(const_wo, value);
const value2 = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const costText = computed(() => value.cost.value === null ? '' : t('quick.params.estimatedCost', {
  amount: value2.format(value.cost.value)
}));
const computedValue = computed(() => value.blocked.value.size > 0 ? t('outfit.blockedHint') : value.blocker.value ? t(`outfit.need.${value.blocker.value}`) : '');
const frameRef = ref(null);
const panelOpen = ref(false);
function handleNarrowChange(arg) {
  panelOpen.value = arg && value.runs.value.length === 0;
}
async function handleConfirm() {
  if (await value.confirm()) {
    panelOpen.value = false;
    frameRef.value?.scrollResultsToTop();
  }
}
</script>

<template>
  <WorkflowSessionFrame
    ref_key="frameRef"
    ref="frameRef"
    :panel-open="panelOpen"
    @update:panelOpen="panelOpen = $event"
    :panel-label="t('workflow.config')"
    :close-label="t('workflow.closeConfig')"
    data-workflow="outfit"
    @narrow-change="handleNarrowChange"
  >
    <template #config>
      <OutfitPanel />
    </template>
    <template #footer>
      <div class="of" data-testid="outfit-footer">
        <span class="of-info">
          <span v-if="value.prepareError.value" class="of-error" data-testid="outfit-error">{{ value.prepareError.value }}</span>
          <span v-else-if="computedValue" class="of-error" data-testid="outfit-blocker">{{ computedValue }}</span>
          <span v-else-if="value.overCap.value" class="of-error" data-testid="outfit-over-cap">{{ t('outfit.overCap', { max: value.maxImages, n: value.imageCount.value }) }}</span>
          <span v-else class="of-estimate" data-testid="outfit-estimate">{{ costText ? `${costText} \xB7 ` : '' }}{{ t('outfit.imageCount', { n: value.imageCount.value }) }}</span>
        </span>
        <button
          type="button"
          class="sh-btn sh-btn-primary of-primary"
          :disabled="value.preparing.value || value.isSubmitting.value || value.overCap.value"
          data-testid="outfit-generate"
          @click="value.prepare()"
        ><span v-if="value.preparing.value || value.isSubmitting.value" class="of-spinner" aria-hidden="true" /> {{ t('outfit.generate') }}</button>
      </div>
    </template>
    <template #results>
      <WorkflowTimeline :session-id="sessionId" :messages="messages" />
    </template>
  </WorkflowSessionFrame>
  <OutfitConfirmSheet
    :preview="value.preview.value"
    :draft="value.draft.value"
    :busy="value.preparing.value || value.isSubmitting.value"
    :cost-text="costText"
    @back="value.closePreview()"
    @confirm="handleConfirm"
  />
</template>

<style scoped>
.of {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: var(--sh-btn-h);
}

.of-info {
  font-size: var(--sh-font-sub);
  line-height: 1.4;
  min-width: 0;
}

.of-estimate {
  color: var(--text-2);
  font-variant-numeric: tabular-nums;
}

.of-error {
  color: var(--error);
  font-size: var(--sh-font-xs);
}

.of-primary {
  flex-shrink: 0;
  min-width: 80px;
}

.of-spinner {
  animation: of-spin .8s linear infinite;
  border: 1.5px solid;
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  height: 12px;
  width: 12px;
}

@keyframes of-spin {
  to {
    transform: rotate(1turn);
  }
}
</style>

<style>
html.lite .of-spinner {
  animation: none !important;
}
</style>
