<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbPromptCard from "@/ui/groups/WbPromptCard.vue";
import { fn_ca2 } from "@/workbench/lib/approvalDock.js";

const props = defineProps({
  recap: {
    default: null
  },
  question: {},
  actions: {},
  sessionId: {
    default: undefined
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  composerHasDraft: {
    type: Boolean,
    default: false
  },
  enableGlobalShortcut: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['choose', 'dismiss']);
const {
  t
} = useI18n();
const primaryLabel = computed(() => props.actions[0] ?? '');
const secondaryLabel = computed(() => props.actions[1] ?? null);
function fn(arg) {
  !arg || props.disabled || props.loading || emit('choose', arg);
}
fn_ca2({
  enabled: () => props.enableGlobalShortcut && !!primaryLabel.value && !props.disabled && !props.loading,
  sessionId: () => props.sessionId,
  disabled: () => props.disabled,
  busy: () => props.loading,
  composerHasDraft: () => props.composerHasDraft,
  onPrimary: () => fn(primaryLabel.value)
});
</script>

<template>
  <WbPromptCard
    v-if="primaryLabel"
    :recap="recap || null"
    :question="question"
    dismissible=""
    :dismiss-label="t('workbenchSession.dismiss')"
    :primary-label="primaryLabel"
    :primary-disabled="disabled"
    :primary-loading="loading"
    :composer-has-draft="composerHasDraft"
    :secondary-label="secondaryLabel"
    :secondary-disabled="disabled"
    card-test-id="workbench-turn-summary"
    primary-test-id="workbench-turn-decision-action"
    secondary-test-id="workbench-turn-decision-action"
    @primary="fn(primaryLabel)"
    @secondary="fn(secondaryLabel)"
    @dismiss="emit('dismiss')"
  >
    <template #question>
      <span data-testid="workbench-turn-decision-question">{{ question }}</span>
    </template>
  </WbPromptCard>
</template>
