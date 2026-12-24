<script setup lang="ts">
import { MessageSquareQuoteIcon } from "lucide-vue-next";
import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { sameTarget } from "@/ui/app-menu/lib/copilotStages.js";
import { useCopilotBridge } from "@/copilot/lib/copilotBridge.js";
import TextDiffReview from "@/copilot/TextDiffReview.vue";

const props = defineProps({
  target: {},
  text: {},
  label: {},
  flush: {
    type: Function
  },
  mentionOptions: {},
  fill: {
    type: Boolean
  }
});
const emit = defineEmits(['applied']);
const {
  t
} = useI18n();
const copilotBridge = useCopilotBridge();
const rootEl = ref(null);
const state = ref('');
const state2 = ref(false);
const active = {
  target: () => props.target,
  text: () => props.text,
  flush: async () => {
    await props.flush?.();
  },
  apply: arg => emit('applied', arg),
  reveal: () => rootEl.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  })
};
let value = null;
const fn = () => {
  value ??= copilotBridge.register(active);
};
const fn2 = () => {
  value?.();
  value = null;
};
onMounted(fn);
onActivated(fn);
onDeactivated(fn2);
onBeforeUnmount(fn2);
const hunks = computed(() => copilotBridge.state.proposals.filter(proposal => proposal.status === 'pending' && sameTarget(proposal.target, props.target)).flatMap(item => item.edits.filter(edit => edit.decision === 'pending').map(item2 => ({
  ...item2,
  proposal_id: item.id
}))));
const computedValue = computed(() => hunks.value.length > 0 && !state2.value);
const isLocked = computed(() => copilotBridge.state.locked);
watch(() => hunks.value.map(hunk => `${hunk.proposal_id}:${hunk.idx}`).join(','), (arg, arg2) => {
  if (arg && arg.split(',').some(item => !arg2?.split(',').includes(item))) {
    state2.value = false;
  }
});
watch(() => copilotBridge.state.focus.tick, () => {
  if (copilotBridge.state.proposals.some(proposal => proposal.id === copilotBridge.state.focus.proposalId && sameTarget(proposal.target, props.target))) {
    state2.value = false;
    active.reveal();
  }
});
watch(() => props.target, () => {
  state.value = '';
  state2.value = false;
}, {
  deep: true
});
function handlePointerdown() {
  copilotBridge.state.active = active;
}
function handlePointerup(arg) {
  const target2 = arg.target;
  if (!target2 || target2.tagName !== 'TEXTAREA') return;
  const value2 = target2.value.slice(target2.selectionStart ?? 0, target2.selectionEnd ?? 0);
  state.value = value2.trim().length >= 2 ? value2 : '';
}
function handleClick() {
  if (state.value) {
    copilotBridge.ask(active, state.value, props.label);
    state.value = '';
  }
}
function handleKeydown(arg) {
  if ((arg.ctrlKey || arg.metaKey) && arg.shiftKey && arg.key.toLowerCase() === 'l' && copilotBridge.state.enabled && state.value) {
    arg.preventDefault();
    handleClick();
  }
}
async function handleDecideAll(arg) {
  const list = [...new Set(hunks.value.map(hunk => hunk.proposal_id))];
  for (const item of list) {
    await copilotBridge.decide?.(item, arg);
  }
}
</script>

<template>
  <div
    ref_key="rootEl"
    ref="rootEl"
    class="cp-field"
    :class="{ 'cp-field-fill': fill, 'is-locked': isLocked }"
    @focusin="handlePointerdown"
    @pointerdown="handlePointerdown"
    @select="handlePointerup"
    @keyup="handlePointerup"
    @pointerup="handlePointerup"
    @keydown="handleKeydown"
  >
    <TextDiffReview
      v-if="computedValue"
      :text="text"
      :hunks="hunks"
      :mention-options="mentionOptions"
      :busy="copilotBridge.state.busyProposalId !== 0"
      :focus-tick="copilotBridge.state.focus.tick"
      :focus-proposal-id="copilotBridge.state.focus.proposalId"
      @decide="(arg, arg2) => copilotBridge.decide?.(arg.proposal_id, arg2, arg.idx)"
      @decide-all="handleDecideAll"
      @manual="state2 = true"
    />
    <div
      v-if="!computedValue &amp;&amp; hunks.length"
      class="cp-field-notice"
      data-testid="copilot-field-notice"
    >
      <span>{{ t('copilot.review.pending', { n: hunks.length }) }}</span>
      <button type="button" class="sh-btn sh-btn-sm sh-btn-ghost" @click="state2 = false">{{ t('copilot.review.show') }}</button>
    </div>
    <div class="cp-field-slot" :inert="isLocked || undefined" v-show="!computedValue">
      <slot />
    </div>
    <button
      v-if="copilotBridge.state.enabled &amp;&amp; state &amp;&amp; !computedValue"
      type="button"
      class="cp-ask"
      data-testid="copilot-ask-selection"
      @mousedown.prevent
      @click="handleClick"
    ><MessageSquareQuoteIcon :size="14" :stroke-width="1.75" />{{ t('copilot.askSelection') }}</button>
  </div>
</template>

<style scoped>
.cp-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  position: relative;
}

.cp-field-fill {
  flex: 1;
  min-height: 0;
}

.cp-field-slot {
  display: contents;
}

.cp-field.is-locked .cp-field-slot {
  opacity: .6;
}

.cp-field-notice {
  align-items: center;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  display: flex;
  font-size: var(--sh-font-xs);
  gap: 8px;
  justify-content: space-between;
  min-height: 32px;
  padding: 0 4px 0 12px;
}

.cp-ask {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-bg-float);
  border: 1px solid var(--border-strong);
  border-radius: var(--sh-radius-pill);
  box-shadow: var(--sh-shadow-float);
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  gap: 6px;
  height: 28px;
  padding: 0 12px;
  position: absolute;
  right: 12px;
  top: 8px;
  z-index: 3;
}

.cp-ask:hover {
  background: var(--accent-bg);
}
</style>
