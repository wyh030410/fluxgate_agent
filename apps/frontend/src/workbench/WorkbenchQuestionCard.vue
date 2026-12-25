<script lang="ts">
import { CheckIcon } from "lucide-vue-next";
import { computed, inject, nextTick, onBeforeUnmount, reactive, ref, shallowRef, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbInput from "@/shared/WbInput.vue";
import { fn_planErrorAlreadyResolved } from "@/shared/lib/planErrors.js";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import { isMac, isTextField } from "@/ui/groups/lib/composerFocus.js";
import WbRadioGroup from "@/ui/groups/WbRadioGroup.vue";
import { APPROVAL_DOCK, fn_ca2 } from "@/workbench/lib/approvalDock.js";
import WbActionCard from "@/workbench/WbActionCard.vue";
import WbRadioItem from "@/workbench/WbRadioItem.vue";

const const_j0 = ', ';
const const_V02 = 10000;
function fn_So2(arg) {
  return typeof arg == 'object' && arg !== null && !Array.isArray(arg);
}
const fn_Sa = arg => typeof arg == 'string' ? arg : '';
function fn_U0(arg) {
  if (!fn_So2(arg) || !Array.isArray(arg.questions)) return [];
  const list = [];
  for (const question of arg.questions) {
    if (!fn_So2(question)) continue;
    const question2 = fn_Sa(question.question).trim();
    if (!question2) continue;
    const options = [];
    if (Array.isArray(question.options)) for (const option of question.options) {
      if (!fn_So2(option)) continue;
      const label = fn_Sa(option.label).trim();
      if (label) {
        options.push({
          label,
          description: fn_Sa(option.description),
          preview: typeof option.preview == 'string' ? option.preview : null
        });
      }
    }
    list.push({
      question: question2,
      header: fn_Sa(question.header),
      multiSelect: question.multiSelect === true,
      options
    });
  }
  return list;
}
function fn_q0(arg) {
  return {
    selected: arg.map(() => []),
    otherActive: arg.map(() => false),
    otherText: arg.map(() => '')
  };
}
function fn_jl(arg) {
  return {
    selected: arg.selected.map(item => [...item]),
    otherActive: [...arg.otherActive],
    otherText: [...arg.otherText]
  };
}
function fn_wi(arg, arg2, arg3, arg4) {
  const value = arg2[arg3];
  if (!value || !value.options.some(option => option.label === arg4)) return arg;
  const value2 = fn_jl(arg),
    value3 = value2.selected[arg3] ?? [];
  return value.multiSelect ? value2.selected[arg3] = value3.includes(arg4) ? value3.filter(item => item !== arg4) : [...value3, arg4] : (value2.selected[arg3] = value3[0] === arg4 ? [] : [arg4], value2.otherActive[arg3] = false), value2;
}
function fn_ki(arg, arg2, arg3, arg4) {
  const value = arg2[arg3];
  if (!value) return arg;
  const value2 = fn_jl(arg);
  return value2.otherActive[arg3] = arg4, arg4 && !value.multiSelect && (value2.selected[arg3] = []), value2;
}
function fn_W0(arg, arg2, arg3) {
  const value = fn_jl(arg);
  return value.otherText[arg2] = arg3.slice(0, const_V02), value;
}
function fn_H02(arg, arg2, arg3 = '', arg4 = arg3.trim() !== '') {
  const value = arg.options.map(option => option.label).filter(item => arg2.includes(item)),
    value2 = arg4 ? arg3.trim() : '';
  return arg.multiSelect ? [...value, ...(value2 ? [value2] : [])].join(const_j0) : value2 || value[0] || '';
}
function fn_Vl(arg, arg2) {
  const value = {};
  return arg.forEach((item, index) => {
    value[item.question] = fn_H02(item, arg2.selected[index] ?? [], arg2.otherText[index] ?? '', arg2.otherActive[index] ?? false);
  }), value;
}
function fn_id(arg, arg2) {
  if (arg.length === 0) return false;
  const value = fn_Vl(arg, arg2);
  return arg.every(item => (value[item.question] ?? '').trim() !== '');
}
function fn_permissionRespond3(arg) {
  if (!fn_id(arg.questions, arg.draft)) throw new Error('every question needs an answer');
  return {
    type: 'permission.respond',
    sessionId: arg.sessionId,
    requestId: arg.requestId,
    decision: 'allow',
    scope: 'once',
    answers: fn_Vl(arg.questions, arg.draft)
  };
}
function fn_permissionRespond4(arg) {
  return {
    type: 'permission.respond',
    sessionId: arg.sessionId,
    requestId: arg.requestId,
    decision: 'deny'
  };
}
function fn_Q02(arg, arg2 = {}) {
  return arg.status === 'allowed' ? 'answered' : arg.status === 'denied' ? 'skipped' : arg.status === 'cancelled' ? 'cancelled' : arg2.submitting ? 'submitting' : arg2.error ? 'error' : 'pending';
}
function fn_Y02() {
  const set21 = new Set();
  return {
    claim(arg) {
      return set21.has(arg) ? false : (set21.add(arg), true);
    },
    release(arg) {
      set21.delete(arg);
    },
    has(arg) {
      return set21.has(arg);
    }
  };
}
function fn_Hs(arg) {
  return arg >= 0 && arg < 9 ? String(arg + 1) : null;
}
</script>

<script setup lang="ts">
const props = defineProps({
  item: {},
  sessionId: {},
  submit: {
    type: [Function, null],
    default: null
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
const emit = defineEmits(['answer', 'skip']);
const {
  t
} = useI18n();
const ariaLabelledby = `wb-q-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
const id = useId();
const state2 = ref(0);
const cardRef = shallowRef(null);
const value = inject(APPROVAL_DOCK, null);
const map2 = new Map();
const questions = computed(() => fn_U0(props.item.input));
const computedValue = computed(() => questions.value[state2.value] ?? null);
const draft = ref(fn_q0(questions.value));
const state3 = reactive({});
const submitting = ref(false);
const error = ref(null);
const answers = ref(null);
const computedValue2 = computed(() => props.item.answers ?? answers.value);
const state4 = ref(false);
const value2 = fn_Y02();
const computedValue3 = computed(() => isMac());
const computedValue4 = computed(() => computedValue3.value ? '⌘' : 'Ctrl');
const computedValue5 = computed(() => {
  const value4 = fn_Q02(props.item, {
    submitting: submitting.value,
    error: error.value
  });
  if (value4 === 'pending' || value4 === 'error') {
    if (computedValue2.value) return 'answered';
    if (state4.value) return 'skipped';
  }
  return value4;
});
const needsInput = computed(() => computedValue5.value === 'pending' || computedValue5.value === 'submitting' || computedValue5.value === 'error');
const computedValue6 = computed(() => fn_id(questions.value, draft.value));
const computedValue7 = computed(() => computedValue5.value === 'submitting' || state2.value >= questions.value.length - 1 && !computedValue6.value);
const computedValue8 = computed(() => !computedValue7.value && !props.composerHasDraft);
const done = computed(() => {
  const value4 = fn_Vl(questions.value, draft.value);
  return questions.value.filter(question => (value4[question.question] ?? '').trim() !== '').length;
});
const computedValue9 = computed(() => error.value ? fn_planErrorAlreadyResolved(error.value) : null);
const computedValue10 = computed(() => computedValue5.value === 'answered' ? t('workbench.plan.question.answered') : t('workbench.plan.question.title'));
const computedValue11 = computed(() => needsInput.value && computedValue.value?.question ? computedValue.value.question : computedValue10.value);
const computedValue12 = computed(() => computedValue5.value === 'skipped' ? t('workbench.plan.question.skipped') : computedValue5.value === 'cancelled' ? t('workbench.plan.question.cancelled') : t('workbench.plan.question.answered'));
let value3 = null;
watch(() => !!(value && needsInput.value), arg => {
  if (arg && !value3 && value) {
    value3 = value.claimPager();
  } else {
    if (!arg && value3) {
      value3();
      value3 = null;
    }
  }
}, {
  immediate: true
});
onBeforeUnmount(() => {
  value3?.();
  value3 = null;
});
function fn(arg, arg2) {
  if (arg2 && typeof arg2 == 'object') {
    map2.set(arg, arg2);
  } else {
    map2.delete(arg);
  }
}
function fn2(arg) {
  nextTick(() => {
    const value4 = map2.get(arg);
    if (value4?.focus) {
      value4.focus();
      return;
    }
    (cardRef.value?.el ?? cardRef.value?.$el)?.querySelector?.('.wb-q__other input')?.focus?.();
  });
}
function fn3(arg) {
  const value4 = state2.value + arg;
  submitting.value || value4 < 0 || value4 >= questions.value.length || (state2.value = value4, nextTick(() => {
    (cardRef.value?.el ?? cardRef.value?.$el ?? (typeof document < 'u' ? document : null))?.querySelector?.('.wb-q-card__question')?.focus?.();
  }));
}
function handlePrimary() {
  if (state2.value < questions.value.length - 1) {
    fn3(1);
  } else {
    fn15();
  }
}
function handleKeydown(arg) {
  if (arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat) return;
  const value4 = isTextField(arg.target);
  if ((computedValue3.value ? arg.metaKey && !arg.ctrlKey && !arg.altKey && !arg.shiftKey : arg.ctrlKey && !arg.metaKey && !arg.altKey && !arg.shiftKey) && arg.key === 'Enter' && !value4 && needsInput.value && !computedValue7.value) {
    arg.preventDefault();
    arg.stopPropagation();
    handlePrimary();
  }
}
function fn4(arg) {
  arg.isComposing || arg.keyCode === 229 || (arg.preventDefault(), handlePrimary());
}
function fn5(arg) {
  return draft.value.otherActive[arg] ? '__other__' : draft.value.selected[arg]?.[0] ?? null;
}
function fn6(arg, arg2) {
  if (computedValue5.value !== 'submitting') {
    if (arg2 === '__other__') {
      draft.value = fn_ki(draft.value, questions.value, arg, true);
      fn2(arg);
      return;
    }
    if (draft.value.selected[arg]?.[0] !== arg2) {
      draft.value = fn_wi(draft.value, questions.value, arg, arg2);
    }
  }
}
function fn7(arg, arg2) {
  return (draft.value.selected[arg] ?? []).includes(arg2);
}
function fn8(arg, arg2) {
  draft.value = fn_wi(draft.value, questions.value, arg, arg2);
}
function fn9(arg) {
  const value4 = !draft.value.otherActive[arg];
  draft.value = fn_ki(draft.value, questions.value, arg, value4);
  if (value4) {
    fn2(arg);
  }
}
function fn10(arg, arg2) {
  draft.value = fn_W0(draft.value, arg, arg2);
}
function fn11(arg) {
  const value4 = questions.value[arg];
  if (!value4) return null;
  const value5 = draft.value.selected[arg]?.[draft.value.selected[arg].length - 1] ?? value4.options[state3[arg] ?? -1]?.label;
  return value4.options.find(option => option.label === value5)?.preview ?? null;
}
function fn12(arg) {
  if (arg.key !== 'ArrowDown' && arg.key !== 'ArrowUp' && arg.key !== 'Home' && arg.key !== 'End') return;
  const currentTarget = arg.currentTarget;
  if (!currentTarget) return;
  const value4 = Array.from(currentTarget.querySelectorAll('.wb-q__option'));
  if (!value4.length) return;
  arg.preventDefault();
  const value5 = value4.indexOf(arg.target);
  let count = 0;
  if (arg.key === 'End') {
    count = value4.length - 1;
  } else {
    if (arg.key === 'ArrowDown') {
      count = value5 >= 0 ? (value5 + 1) % value4.length : 0;
    } else {
      if (arg.key === 'ArrowUp') {
        count = value5 >= 0 ? (value5 - 1 + value4.length) % value4.length : value4.length - 1;
      }
    }
  }
  value4[count]?.focus();
}
function fn13(arg, arg2) {
  if (!needsInput.value || submitting.value) return;
  const tagName = arg2.target?.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || !/^[1-9]$/.test(arg2.key)) return;
  const value4 = questions.value[arg]?.options[Number(arg2.key) - 1];
  if (!value4) return;
  arg2.preventDefault();
  const value5 = questions.value[arg];
  if (value5 && !value5.multiSelect) {
    fn6(arg, value4.label);
  } else {
    fn8(arg, value4.label);
  }
}
async function fn14(arg) {
  if (!props.submit) return true;
  submitting.value = true;
  error.value = null;
  try {
    const value4 = await props.submit(arg);
    return value4.ok || (error.value = value4.error?.code ?? 'INTERNAL'), value4.ok;
  } catch {
    return error.value = 'INTERNAL', false;
  } finally {
    submitting.value = false;
  }
}
async function fn15() {
  if (!computedValue6.value || computedValue5.value === 'submitting' || !value2.claim(props.item.id)) return;
  const value4 = fn_permissionRespond3({
    sessionId: props.sessionId,
    requestId: props.item.id,
    questions: questions.value,
    draft: draft.value
  });
  emit('answer', {
    requestId: props.item.id,
    answers: value4.answers
  });
  if (await fn14(value4)) {
    answers.value = value4.answers;
  } else {
    value2.release(props.item.id);
  }
}
async function handleClick() {
  if (computedValue5.value !== 'submitting' && value2.claim(props.item.id)) {
    emit('skip', {
      requestId: props.item.id
    });
    if (await fn14(fn_permissionRespond4({
      sessionId: props.sessionId,
      requestId: props.item.id
    }))) {
      state4.value = true;
    } else {
      value2.release(props.item.id);
    }
  }
}
fn_ca2({
  enabled: () => props.enableGlobalShortcut && needsInput.value,
  sessionId: () => props.sessionId,
  disabled: () => computedValue7.value,
  busy: () => computedValue5.value === 'submitting',
  composerHasDraft: () => props.composerHasDraft,
  onPrimary: handlePrimary
});
</script>

<template>
  <WbActionCard
    ref_key="cardRef"
    ref="cardRef"
    size="half"
    icon="question"
    :tone="needsInput ? null : computedValue5 === 'answered' ? 'done' : 'off'"
    :needs-input="needsInput"
    :flush-body="needsInput"
    :pager="needsInput &amp;&amp; value ? value.pager.value : null"
    prev-test-id="workbench-approval-dock-prev"
    next-test-id="workbench-approval-dock-next"
    counter-test-id="workbench-approval-dock-counter"
    class="wb-q-card"
    :class="`is-${computedValue5}`"
    role="group"
    :aria-labelledby="ariaLabelledby"
    :aria-busy="computedValue5 === 'submitting'"
    :data-request-id="item.id"
    @prev="value?.prev()"
    @next="value?.next()"
    @keydown="handleKeydown"
  >
    <template #header>
      <div class="wb-q-card__head">
        <p
          :id="ariaLabelledby"
          class="wb-q-card__question wb-q__text"
          tabindex="-1"
          :aria-describedby="needsInput &amp;&amp; questions.length > 1 ? id : undefined"
        >{{ computedValue11 }}</p>
        <div
          v-if="needsInput &amp;&amp; computedValue &amp;&amp; (computedValue.header || computedValue.multiSelect || questions.length > 1)"
          class="wb-q-card__submeta"
        >
          <WbBadge v-if="computedValue.header" variant="outline">{{ computedValue.header }}</WbBadge>
          <span v-if="computedValue.multiSelect" class="wb-q__multi">{{ t('workbench.plan.question.multiHint') }}</span>
          <span v-if="questions.length > 1" :id="id" class="wb-q-card__meta">{{ t('workbench.plan.question.step', { current: state2 + 1, total: questions.length }) }} · {{ t('workbench.plan.question.progress', { done: done, total: questions.length }) }}</span>
        </div>
      </div>
    </template>
    <template #body>
      <div class="wb-q-card__body" :class="{ 'is-resolved': !needsInput }">
        <template v-for="(question, dataQuestionIndex) in questions" :key="dataQuestionIndex">
          <div
            v-if="!needsInput || dataQuestionIndex === state2"
            class="wb-q"
            :data-question-index="dataQuestionIndex"
            @keydown="fn13(dataQuestionIndex, $event)"
          >
            <p v-if="!needsInput" class="wb-q__resolved-q">{{ question.question }}</p>
            <template v-if="needsInput">
              <WbRadioGroup
                v-if="!question.multiSelect"
                variant="default"
                class="wb-q__options"
                :model-value="fn5(dataQuestionIndex)"
                :disabled="computedValue5 === 'submitting'"
                :aria-label="question.question"
                @update:modelValue="fn6(dataQuestionIndex, String($event))"
              >
                <WbRadioItem
                  v-for="(option, index) in question.options"
                  :key="option.label"
                  class="wb-q__option wb-q__option--row"
                  :value="option.label"
                  :label="option.label"
                  :description="option.description || undefined"
                  :key-hint="fn_Hs(index) ?? undefined"
                  :aria-keyshortcuts="fn_Hs(index) ?? undefined"
                  :disabled="computedValue5 === 'submitting'"
                  @focus="state3[dataQuestionIndex] = index"
                />
                <WbRadioItem
                  class="wb-q__option wb-q__option--row wb-q__option--other"
                  value="__other__"
                  :label="t('workbench.plan.question.other')"
                  :disabled="computedValue5 === 'submitting'"
                />
              </WbRadioGroup>
              <div
                v-else
                class="wb-q__options"
                role="group"
                :aria-label="question.question"
                @keydown="fn12($event)"
              >
                <button
                  v-for="(option, index) in question.options"
                  :key="option.label"
                  type="button"
                  class="wb-q__option wb-q__option--multi"
                  :class="{ 'is-on': fn7(dataQuestionIndex, option.label) }"
                  role="checkbox"
                  :aria-checked="fn7(dataQuestionIndex, option.label)"
                  :aria-keyshortcuts="fn_Hs(index) ?? undefined"
                  :disabled="computedValue5 === 'submitting'"
                  @click="fn8(dataQuestionIndex, option.label)"
                  @focus="state3[dataQuestionIndex] = index"
                >
                  <span
                    class="wb-q__check"
                    :class="{ 'is-checked': fn7(dataQuestionIndex, option.label) }"
                    aria-hidden="true"
                  >
                    <CheckIcon v-if="fn7(dataQuestionIndex, option.label)" :size="12" :stroke-width="3" />
                  </span>
                  <span class="wb-q__option-body">
                    <span class="wb-q__label">{{ option.label }}</span>
                    <span v-if="option.description" class="wb-q__desc">{{ option.description }}</span>
                  </span>
                  <WbKbd v-if="fn_Hs(index)" class="wb-q__kbd">{{ fn_Hs(index) }}</WbKbd>
                </button>
                <button
                  type="button"
                  class="wb-q__option wb-q__option--multi wb-q__option--other"
                  :class="{ 'is-on': draft.otherActive[dataQuestionIndex] }"
                  role="checkbox"
                  :aria-checked="!!draft.otherActive[dataQuestionIndex]"
                  :disabled="computedValue5 === 'submitting'"
                  @click="fn9(dataQuestionIndex)"
                >
                  <span
                    class="wb-q__check"
                    :class="{ 'is-checked': !!draft.otherActive[dataQuestionIndex] }"
                    aria-hidden="true"
                  >
                    <CheckIcon v-if="draft.otherActive[dataQuestionIndex]" :size="12" :stroke-width="3" />
                  </span>
                  <span class="wb-q__option-body">
                    <span class="wb-q__label">{{ t('workbench.plan.question.other') }}</span>
                  </span>
                </button>
              </div>
              <div v-if="draft.otherActive[dataQuestionIndex]" class="wb-q__other-wrap">
                <WbInput
                  :ref="arg => fn(dataQuestionIndex, arg)"
                  class="wb-q__other"
                  :model-value="draft.otherText[dataQuestionIndex]"
                  :placeholder="t('workbench.plan.question.otherPlaceholder')"
                  :aria-label="t('workbench.plan.question.otherPlaceholder')"
                  :disabled="computedValue5 === 'submitting'"
                  @update:modelValue="fn10(dataQuestionIndex, $event)"
                  @keydown.enter="fn4"
                />
              </div>
            </template>
            <pre v-if="needsInput &amp;&amp; fn11(dataQuestionIndex)" class="wb-q__preview">{{ fn11(dataQuestionIndex) }}</pre>
            <p
              v-if="!needsInput &amp;&amp; computedValue2 &amp;&amp; computedValue2[question.question]"
              class="wb-q__answer"
            >{{ computedValue2[question.question] }}</p>
          </div>
        </template>
        <p v-if="needsInput &amp;&amp; computedValue9" class="wb-q-card__error" role="alert">{{ t(computedValue9) }}</p>
        <p
          v-if="!needsInput &amp;&amp; item.response"
          class="wb-q__answer"
          data-testid="workbench-question-response"
        >{{ item.response }}</p>
        <p
          v-else-if="!needsInput &amp;&amp; !(computedValue5 === 'answered' &amp;&amp; computedValue2)"
          class="wb-q-card__result"
          role="status"
        >{{ computedValue12 }}</p>
      </div>
    </template>
    <template v-if="needsInput &amp;&amp; state2 > 0" #footer-left>
      <WbButton variant="ghost" size="md" data-action="previous" :disabled="submitting" @click="fn3(-1)">{{ t('workbench.plan.question.previous') }}</WbButton>
    </template>
    <template v-if="needsInput" #footer-right>
      <WbButton
        variant="secondary"
        size="md"
        data-action="skip"
        :disabled="computedValue5 === 'submitting'"
        @click="handleClick"
      >{{ t('workbench.plan.question.skip') }}</WbButton>
      <WbButton
        variant="default"
        size="md"
        :data-action="state2 < questions.length - 1 ? 'next' : 'submit'"
        :loading="computedValue5 === 'submitting'"
        :disabled="computedValue5 === 'submitting' || state2 >= questions.length - 1 &amp;&amp; !computedValue6"
        @click="handlePrimary"
      >
        <span>{{ state2 < questions.length - 1 ? t('workbench.plan.question.next') : t('workbench.plan.question.submit') }}</span>
        <span class="wb-q-card__keys" :class="{ 'is-muted': !computedValue8 }" aria-hidden="true">
          <WbKbd variant="inverted" size="xs">{{ computedValue4 }}</WbKbd>
          <WbKbd variant="inverted" size="xs">↵</WbKbd>
        </span>
      </WbButton>
    </template>
  </WbActionCard>
</template>

<style scoped>
.wb-q-card__head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wb-q-card__question {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.5;
  margin: 0;
  outline: none;
  overflow-wrap: anywhere;
}

.wb-q-card__question:focus-visible {
  border-radius: var(--wb-radius-xs,4px);
  box-shadow: var(--wb-ring);
}

.wb-q-card__submeta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-q-card__meta,
.wb-q__multi {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-q-card__meta {
  font-variant-numeric: tabular-nums;
  font-weight: 400;
  margin-left: auto;
}

.wb-q-card__body {
  display: flex;
  flex-direction: column;
}

.wb-q-card__body.is-resolved {
  gap: 10px;
}

.wb-q {
  display: flex;
  flex-direction: column;
}

.wb-q__resolved-q {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  margin: 0 0 4px;
}

.wb-q__options {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.wb-q__options :deep(.wb-q__option--row) {
  align-items: flex-start;
  border-bottom: 1px solid var(--wb-border);
  border-radius: 0;
  gap: 12px;
  padding: 12px 16px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 100%;
}

.wb-q__options :deep(.wb-q__option--row:last-child) {
  border-bottom: 0;
}

.wb-q__options :deep(.wb-q__option--row:hover:not(.is-disabled)) {
  background: var(--wb-bg-hover);
}

.wb-q__options :deep(.wb-q__option--row .wb-radio-dot) {
  margin-top: 2px;
}

.wb-q__options :deep(.wb-q__option--row .wb-radio-label) {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-q__options :deep(.wb-q__option--row .wb-radio-desc) {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
  margin-top: 2px;
}

.wb-q__option--multi {
  align-items: flex-start;
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--wb-border);
  border-radius: 0;
  box-sizing: border-box;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: var(--wb-text-sm,13px);
  gap: 12px;
  outline: none;
  padding: 12px 16px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 100%;
}

.wb-q__option--multi:last-child {
  border-bottom: 0;
}

.wb-q__option--multi:hover:not(:disabled) {
  background: var(--wb-bg-hover);
}

.wb-q__option--multi.is-on {
  background: var(--wb-bg-subtle);
}

.wb-q__option--multi:focus-visible {
  box-shadow: var(--wb-ring-inset);
}

.wb-q__option--multi:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-q__check {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-xs,4px);
  box-sizing: border-box;
  color: var(--wb-primary-fg);
  display: inline-flex;
  flex-shrink: 0;
  height: 16px;
  justify-content: center;
  margin-top: 2px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 16px;
}

.wb-q__check.is-checked {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
}

.wb-q__option-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-q__label {
  color: var(--wb-fg-0);
  font-weight: 500;
  line-height: 1.4;
}

.wb-q__desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
}

.wb-q__kbd {
  flex-shrink: 0;
  margin-left: auto;
}

.wb-q__other-wrap {
  padding: 0 16px 12px 44px;
}

.wb-q__other {
  width: 100%;
}

.wb-q__preview {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-family: var(--font-mono);
  font-size: var(--wb-text-xs,12px);
  margin: 0 16px 12px;
  max-height: 200px;
  overflow: auto;
  padding: 8px 12px;
  white-space: pre-wrap;
}

.wb-q__answer {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}

.wb-q-card__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 6px 16px 4px;
}

.wb-q-card__result {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}

.wb-q-card__keys {
  align-items: center;
  display: inline-flex;
  gap: 3px;
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-q-card__keys.is-muted {
  opacity: .35;
}

html.lite .wb-q-card__keys,
html.lite .wb-q__check,
html.lite .wb-q__option--multi {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-q-card__keys,
  .wb-q__check,
  .wb-q__option--multi {
    transition: none !important;
  }
}
</style>
