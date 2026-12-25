<script setup lang="ts">
import { ChevronLeftIcon } from "lucide-vue-next";
import { computed, nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import { autoFixLine } from "@/workbench/lib/autoFixMessage.js";

const props = defineProps({
  rewind: {}
});
const {
  t,
  locale
} = useI18n();
const SHOWN_FILES = 5;
const body = ref(null);
const state = computed(() => props.rewind.state);
const prompt = computed(() => props.rewind.prompts.find(item => item.id === state.value.messageId) ?? null);
// A repair request of the app is named by its one line, like in the conversation.
const words = item => item.autoFix ? `${t('workbench.pr.autoFixLine.label')} · ${autoFixLine(item.autoFix, t)}` : item.text;
const time = ts => new Date(ts).toLocaleTimeString(locale.value, {
  hour: '2-digit',
  minute: '2-digit'
});
const options = computed(() => {
  const {
    preview
  } = state.value;
  if (!preview) return [];
  const none = preview.code && !preview.changed,
    reason = preview.conversation ? null : t('workbenchRewind.noConversation'),
    codeReason = !preview.code ? t('workbenchRewind.noCode') : none ? t('workbenchRewind.noChanges') : null;
  return [{
    scope: 'both',
    reason: reason ?? codeReason
  }, {
    scope: 'conversation',
    reason
  }, {
    scope: 'code',
    reason: codeReason
  }];
});
const summaries = computed(() => {
  const choice = state.value.preview?.summarize;
  if (!choice) return [];
  const why = possible => possible ? null : t(`workbenchRewind.summarize.errors.${choice.reason ?? 'nothing'}`);
  return [{
    direction: 'from',
    reason: why(choice.from)
  }, {
    direction: 'up_to',
    reason: why(choice.upTo)
  }];
});
const description = computed(() => state.value.direction ? t(`workbenchRewind.summarize.${state.value.direction}.long`) : t(state.value.messageId ? 'workbenchRewind.chooseScope' : 'workbenchRewind.choosePrompt'));
const buttons = () => [...(body.value?.querySelectorAll('button[data-choice]:not(:disabled)') ?? [])];
// The list opens at the newest prompt, the choices at the first one that is possible.
watch(() => [state.value.open, state.value.messageId, !!state.value.preview, state.value.direction], ([open]) => {
  if (open) nextTick(() => {
    const list = buttons();
    (state.value.messageId ? list[0] : list.at(-1))?.focus();
  });
});
function handleKeydown(event) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const list = buttons(),
    index = list.indexOf(document.activeElement);
  if (!list.length) return;
  event.preventDefault();
  list[(index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus();
}
</script>

<template>
  <WbDialog
    :open="state.open"
    size="md"
    :title="t('workbenchRewind.title')"
    :description="description"
    :close-label="t('workbenchRewind.cancel')"
    :close-disabled="state.busy"
    :close-on-escape="!state.busy"
    :close-on-overlay-click="!state.busy"
    data-testid="workbench-rewind-dialog"
    @update:open="!$event &amp;&amp; rewind.close()"
  >
    <div ref="body" class="wb-rewind" @keydown="handleKeydown">
      <ul v-if="!state.messageId" class="wb-rewind__list">
        <li v-for="item in rewind.prompts" :key="item.id">
          <button type="button" class="wb-rewind__prompt" data-choice data-testid="workbench-rewind-prompt" @click="rewind.select(item.id, true)">
            <span class="wb-rewind__text">{{ words(item) }}</span>
            <time :datetime="item.ts">{{ time(item.ts) }}</time>
          </button>
        </li>
      </ul>
      <template v-else>
        <p v-if="prompt" class="wb-rewind__quote">{{ words(prompt) }}</p>
        <p v-if="state.preview?.background" class="wb-rewind__note" data-testid="workbench-rewind-background">{{ t('workbenchRewind.background', state.preview.background) }}</p>
        <template v-if="state.direction">
          <label class="wb-rewind__focus">
            <span>{{ t('workbenchRewind.summarize.focus') }}</span>
            <WbTextarea v-model="state.focus" :rows="2" :maxlength="2000" :disabled="state.busy" :placeholder="t('workbenchRewind.summarize.focusHint')" data-testid="workbench-summarize-focus" />
          </label>
          <p v-if="state.summarizing" class="wb-rewind__loading" role="status" data-testid="workbench-summarize-busy"><WbSpinner :size="14" />{{ t('workbenchRewind.summarize.busy') }}</p>
          <p v-else class="wb-rewind__note">{{ t('workbenchRewind.summarize.note') }}</p>
        </template>
        <p v-else-if="!state.preview &amp;&amp; !state.error" class="wb-rewind__loading"><WbSpinner :size="14" />{{ t('workbenchRewind.checking') }}</p>
        <template v-if="state.preview &amp;&amp; !state.direction">
          <button
            v-for="option in options"
            :key="option.scope"
            type="button"
            class="wb-rewind__option"
            :disabled="state.busy || !!option.reason"
            :data-choice="option.scope"
            :data-testid="`workbench-rewind-${option.scope}`"
            @click="rewind.confirm(option.scope)"
          >
            <span class="wb-rewind__name">{{ t(`workbenchRewind.scope.${option.scope}`) }}</span>
            <span class="wb-rewind__hint">{{ option.reason ?? t(`workbenchRewind.scopeHint.${option.scope}`) }}</span>
          </button>
          <button
            v-for="option in summaries"
            :key="option.direction"
            type="button"
            class="wb-rewind__option"
            :disabled="state.busy || !!option.reason"
            :data-choice="option.direction"
            :data-testid="`workbench-summarize-${option.direction}`"
            @click="rewind.chooseSummary(option.direction)"
          >
            <span class="wb-rewind__name">{{ t(`workbenchRewind.summarize.${option.direction}.name`) }}</span>
            <span class="wb-rewind__hint">{{ option.reason ?? t(`workbenchRewind.summarize.${option.direction}.hint`) }}</span>
          </button>
          <div v-if="state.preview.changed" class="wb-rewind__files" data-testid="workbench-rewind-files">
            <p>{{ t('workbenchRewind.files', { count: state.preview.changed }) }}
              <span class="is-add">+{{ state.preview.insertions }}</span>
              <span class="is-del">-{{ state.preview.deletions }}</span>
            </p>
            <ul>
              <li v-for="file in state.preview.files.slice(0, SHOWN_FILES)" :key="file" :title="file">{{ file }}</li>
              <li v-if="state.preview.changed > SHOWN_FILES">{{ t('workbenchRewind.moreFiles', { count: state.preview.changed - SHOWN_FILES }) }}</li>
            </ul>
          </div>
          <p class="wb-rewind__note">{{ t('workbenchRewind.note') }}</p>
        </template>
      </template>
      <p v-if="state.error" class="wb-rewind__error" role="alert">{{ state.error }}</p>
    </div>
    <template #footer>
      <WbButton v-if="state.messageId &amp;&amp; (state.fromList || state.direction)" variant="ghost" class="wb-rewind__back" :disabled="state.busy" @click="rewind.back()">
        <ChevronLeftIcon :size="14" :stroke-width="1.75" aria-hidden="true" />{{ t('workbenchRewind.back') }}
      </WbButton>
      <WbButton v-if="state.summarizing" variant="ghost" data-testid="workbench-summarize-stop" @click="rewind.stopSummary()">{{ t('workbenchRewind.summarize.stop') }}</WbButton>
      <template v-else>
        <WbButton variant="ghost" :loading="state.busy" :disabled="state.busy" data-testid="workbench-rewind-cancel" @click="rewind.close()">{{ t('workbenchRewind.cancel') }}</WbButton>
        <WbButton v-if="state.direction" variant="default" data-testid="workbench-summarize-start" @click="rewind.summarize()">{{ t('workbenchRewind.summarize.start') }}</WbButton>
      </template>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-rewind {
  color: var(--wb-fg-1);
  display: grid;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  min-width: 0;
}

.wb-rewind p,
.wb-rewind ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-rewind__list {
  display: grid;
  gap: 2px;
  max-height: min(50vh,420px);
  overflow-y: auto;
}

.wb-rewind button[data-choice] {
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--wb-radius-md,8px);
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-align: left;
  width: 100%;
}

.wb-rewind button[data-choice]:hover:not(:disabled),
.wb-rewind button[data-choice]:focus {
  background: var(--wb-bg-hover);
  outline: none;
}

.wb-rewind .wb-rewind__prompt {
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 8px 10px;
}

.wb-rewind__text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-rewind__prompt time {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-rewind__quote {
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  display: -webkit-box;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.wb-rewind .wb-rewind__quote {
  padding: 8px 10px;
}

.wb-rewind__focus {
  color: var(--wb-fg-2);
  display: grid;
  gap: 6px;
}

.wb-rewind__loading {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  gap: 8px;
}

.wb-rewind button.wb-rewind__option {
  border-color: var(--wb-border);
  display: grid;
  gap: 2px;
  padding: 9px 12px;
}

.wb-rewind button[data-choice]:focus {
  border-color: var(--wb-ring-border);
}

.wb-rewind button.wb-rewind__option:disabled {
  cursor: default;
}

.wb-rewind__option:disabled .wb-rewind__name {
  opacity: .55;
}

.wb-rewind__name {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-rewind__files,
.wb-rewind__hint,
.wb-rewind__note {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
}

.wb-rewind__files li {
  font-family: var(--font-mono);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-rewind__files .is-add,
.wb-rewind__files .is-del {
  font-family: var(--font-mono);
  margin-left: 6px;
}

.wb-rewind__files .is-add {
  color: var(--wb-diff-add-fg);
}

.wb-rewind__error,
.wb-rewind__files .is-del {
  color: var(--wb-diff-remove-fg);
}

.wb-rewind__back {
  margin-right: auto;
}
</style>
