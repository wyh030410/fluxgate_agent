<script setup lang="ts">
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { placeHunks } from "@/ui/app-menu/lib/copilotStages.js";
import { fn_Qo } from "@/copilot/lib/copilotBridge.js";

defineEmits(['decide', 'decide-all', 'manual']);
const props = defineProps({
  text: {},
  hunks: {},
  mentionOptions: {},
  busy: {
    type: Boolean
  },
  focusTick: {},
  focusProposalId: {}
});
const {
  t
} = useI18n();
const bodyEl = ref(null);
const state = ref('');
const fn = arg => `${arg.proposal_id}:${arg.idx}`;
const computedValue = computed(() => placeHunks(props.text, props.hunks).filter(item => item.kind !== 'stale'));
const computedValue2 = computed(() => placeHunks(props.text, props.hunks).filter(item => item.kind === 'stale'));
const computedValue3 = computed(() => computedValue.value.filter(item => item.kind === 'hunk').map(item => fn(item.hunk)));
const computedValue4 = computed(() => computedValue3.value.length);
const fn2 = arg => fn_Qo(arg, props.mentionOptions ?? []);
const fn3 = arg => arg.length > 40 ? `${arg.slice(0, 40)}\u2026` : arg;
function fn4(value) {
  state.value = value;
  bodyEl.value?.querySelector(`[data-hunk="${value}"]`)?.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  });
}
function fn5(arg) {
  const value = computedValue3.value;
  if (!value.length) return;
  const value2 = value.indexOf(state.value);
  fn4(value[(value2 + arg + value.length) % value.length]);
}
async function fn6(arg) {
  await nextTick();
  const value = computedValue3.value,
    value2 = arg && value.find(item => item.startsWith(`${arg}:`)) || value[0];
  if (value2) {
    fn4(value2);
  }
}
onMounted(() => fn6(props.focusProposalId));
watch(() => props.focusTick, () => fn6(props.focusProposalId));
watch(computedValue3, arg => {
  if (!arg.includes(state.value)) {
    state.value = arg[0] ?? '';
  }
});
</script>

<template>
  <section class="cp-review" :aria-label="t('copilot.review.title')" data-testid="copilot-review">
    <header class="cp-review-bar">
      <span class="cp-review-count">{{ t('copilot.review.pending', { n: computedValue4 }) }}</span>
      <span v-if="computedValue4 > 1" class="cp-review-nav">
        <button
          type="button"
          class="sh-icon-btn"
          :title="t('copilot.review.prev')"
          :aria-label="t('copilot.review.prev')"
          @click="fn5(-1)"
        >
          <ChevronUpIcon :size="16" :stroke-width="1.75" />
        </button>
        <button
          type="button"
          class="sh-icon-btn"
          :title="t('copilot.review.next')"
          :aria-label="t('copilot.review.next')"
          @click="fn5(1)"
        >
          <ChevronDownIcon :size="16" :stroke-width="1.75" />
        </button>
      </span>
      <span class="cp-review-actions">
        <button
          type="button"
          class="sh-btn sh-btn-sm sh-btn-ghost"
          data-testid="copilot-review-manual"
          @click="$emit('manual')"
        >{{ t('copilot.review.manual') }}</button>
        <button
          type="button"
          class="sh-btn sh-btn-sm sh-btn-secondary"
          :disabled="busy"
          data-testid="copilot-review-reject-all"
          @click="$emit('decide-all', 'reject')"
        >{{ t('copilot.review.rejectAll') }}</button>
        <button
          type="button"
          class="sh-btn sh-btn-sm sh-btn-primary"
          :disabled="busy || !computedValue4"
          data-testid="copilot-review-accept-all"
          @click="$emit('decide-all', 'apply')"
        >{{ t('copilot.review.acceptAll') }}</button>
      </span>
    </header>
    <div ref_key="bodyEl" ref="bodyEl" class="cp-review-body sh-scroll">
      <template v-for="(item, index) in computedValue" :key="index">
        <span v-if="item.kind === 'text'" v-html="fn2(item.text)" />
        <span
          v-else-if="item.kind === 'hunk'"
          class="cp-hunk"
          :class="{ 'is-current': state === fn(item.hunk) }"
          :data-hunk="fn(item.hunk)"
          data-testid="copilot-hunk"
        >
          <template v-for="(part, index2) in item.parts" :key="index2">
            <del v-if="part.op === 'del'" class="cp-del" v-html="fn2(part.text)" />
            <ins v-else-if="part.op === 'ins'" class="cp-ins" v-html="fn2(part.text)" />
            <span v-else v-html="fn2(part.text)" />
          </template>
          <span class="cp-hunk-actions" contenteditable="false">
            <button
              type="button"
              class="cp-pill cp-pill-accept"
              :disabled="busy"
              :title="item.hunk.reason || undefined"
              data-testid="copilot-hunk-accept"
              @click="$emit('decide', item.hunk, 'apply')"
            ><CheckIcon :size="12" :stroke-width="2" />{{ t('copilot.accept') }}</button>
            <button
              type="button"
              class="cp-pill"
              :disabled="busy"
              data-testid="copilot-hunk-reject"
              @click="$emit('decide', item.hunk, 'reject')"
            ><XIcon :size="12" :stroke-width="2" />{{ t('copilot.reject') }}</button>
          </span>
        </span>
      </template>
    </div>
    <ul v-if="computedValue2.length" class="cp-review-stale">
      <li v-for="item in computedValue2" :key="fn(item.hunk)">
        <span class="cp-stale-text">{{ t('copilot.review.stale') }}：<del>{{ fn3(item.hunk.old_text) }}</del> → {{ fn3(item.hunk.new_text) }}</span>
        <button type="button" class="cp-pill" :disabled="busy" @click="$emit('decide', item.hunk, 'reject')">{{ t('copilot.review.dismiss') }}</button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.cp-review {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.cp-review-bar {
  align-items: center;
  border-bottom: 1px solid var(--border);
  color: var(--text-2);
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  font-size: var(--sh-font-xs);
  gap: 4px 8px;
  min-height: 36px;
  padding: 4px 8px 4px 12px;
}

.cp-review-count {
  color: var(--text-1);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  white-space: nowrap;
}

.cp-review-actions,
.cp-review-nav {
  display: inline-flex;
}

.cp-review-actions {
  flex-wrap: nowrap;
  gap: 6px;
  margin-left: auto;
}

.cp-review-body {
  color: var(--text-1);
  flex: 1;
  font-family: var(--font-content);
  font-size: var(--sh-font-body);
  line-height: 1.8;
  max-height: 70vh;
  min-height: 120px;
  overflow-wrap: anywhere;
  overflow-y: auto;
  padding: 14px 16px;
  white-space: pre-wrap;
}

.cp-hunk {
  border-radius: 4px;
  scroll-margin: 80px;
}

.cp-hunk.is-current {
  outline: 1px solid var(--border-strong);
  outline-offset: 2px;
}

.cp-del {
  background: var(--cp-del-bg);
  color: var(--text-2);
  text-decoration: line-through;
  text-decoration-color: var(--cp-del-line);
}

.cp-ins {
  background: var(--cp-ins-bg);
  color: var(--text-1);
  text-decoration: none;
}

.cp-hunk-actions {
  display: inline-flex;
  gap: 4px;
  margin: 0 2px 0 6px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  vertical-align: middle;
  white-space: nowrap;
}

.cp-pill {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-bg-float);
  border: 1px solid var(--border-strong);
  border-radius: var(--sh-radius-pill);
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 500 11px/1 var(--font-body);
  gap: 3px;
  height: 22px;
  padding: 0 8px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.cp-pill:hover:not(:disabled) {
  background: var(--accent-bg);
  color: var(--text-1);
}

.cp-pill:disabled {
  cursor: default;
  opacity: .5;
}

.cp-pill-accept {
  color: var(--text-1);
}

.cp-review-stale {
  border-top: 1px solid var(--border);
  color: var(--text-3);
  display: grid;
  font-size: var(--sh-font-xs);
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 8px 12px;
}

.cp-review-stale li {
  align-items: center;
  display: flex;
  gap: 8px;
}

.cp-stale-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-review :deep(.mention-token) {
  border-radius: 4px;
}
</style>

<style>
:root {
  --cp-del-bg: color-mix(in srgb,var(--error) 11%,transparent);
  --cp-del-line: color-mix(in srgb,var(--error) 60%,transparent);
  --cp-ins-bg: color-mix(in srgb,var(--success) 15%,transparent);
}

html[data-theme=dark] {
  --cp-del-bg: color-mix(in srgb,var(--error) 26%,transparent);
  --cp-del-line: color-mix(in srgb,var(--error) 80%,transparent);
  --cp-ins-bg: color-mix(in srgb,var(--success) 30%,transparent);
}
</style>
