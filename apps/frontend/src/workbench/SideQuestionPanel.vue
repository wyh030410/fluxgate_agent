<script setup lang="ts">
import { ArrowUpIcon, LoaderCircleIcon, MessagesSquareIcon, MinusIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_SW } from "@/shared/lib/desktopStatus.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import { fn_wK2 } from "@/shared/lib/dialogStack.js";
import { const_Jr, fn_cs, fn_os } from "@/vendor/codemirror.js";
import { fn_Ol } from "@/workbench/lib/newSessionDraft.js";
import { noticeParams } from "@/workbench/lib/engineMessages.js";
import WbCodeBlockActions from "@/workbench/WbCodeBlockActions.vue";

const props = defineProps({
  side: {},
  busy: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  },
  /** Shown as a card above the message box; the panel keeps what was typed. */
  minimized: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['send', 'close', 'minimize', 'openLink']);
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const panelEl = ref(null);
const target = ref('');
const input = ref(null);
const list = ref(null);
const state2 = ref(false);
let value = null;
const computedValue = computed(() => props.busy || props.side?.state === 'running');
const computedValue2 = computed(() => !computedValue.value && target.value.trim().length > 0);
const computedValue3 = computed(() => props.side?.messages ?? []);
// Said once when it starts and once when it is done, not with every piece of the answer.
const said = ref('');
watch(computedValue, (busy, before) => {
  said.value = busy ? t('workbenchSide.sideRunning') : before && computedValue3.value.at(-1)?.role === 'assistant' ? t('workbenchChat.transcript.replyReady') : '';
});
const computedValue4 = computed(() => t('workbenchChat.message.copied'));
const wrapLabel = computed(() => t('workbenchChat.message.wrapCode'));
const foldLabel = computed(() => t('workbenchChat.message.foldCode'));
const computedValue5 = computed(() => t('workbenchChat.message.unfoldCode'));
fn_Ol(list, () => `${computedValue3.value.map(item => `${item.id}:${item.text.length}`).join('|')}:${const_Jr.value}`, {
  actionsComponent: WbCodeBlockActions,
  foldLabel: () => foldLabel.value,
  unfoldLabel: () => computedValue5.value,
  wrapLabel: () => wrapLabel.value,
  copyLabel: () => t('workbenchChat.message.copyCode'),
  copiedLabel: () => computedValue4.value,
  onCopy: arg => {
    fn_SW(arg);
  }
});
function fn(arg) {
  return const_Jr.value, fn_os(arg, {
    copyLabel: t('workbenchChat.message.copyCode'),
    wrapLabel: wrapLabel.value,
    foldLabel: foldLabel.value
  });
}
function handleClick() {
  const value2 = target.value.trim();
  !value2 || computedValue.value || (emit('send', value2), target.value = '');
}
function handleAuxclick(arg) {
  if (arg.type === 'auxclick' && arg.button !== 1) return;
  const target2 = arg.target,
    value2 = target2?.closest?.('[data-wb-copy]'),
    value3 = fn_cs(arg, arg2 => {
      fn_SW(arg2);
      if (value2 && typeof value2.getBoundingClientRect == 'function') {
        anchoredToast.show(value2, computedValue4.value, {
          duration: 1500
        });
      }
    });
  if (value3?.kind === 'fold') {
    const value4 = target2?.closest?.('[data-wb-fold]');
    if (value4) {
      const textContent = value3.folded ? computedValue5.value : foldLabel.value;
      value4.textContent = textContent;
      value4.setAttribute('aria-label', textContent);
    }
  } else {
    if (value3?.kind === 'link' && value3.href) {
      emit('openLink', value3.href);
    }
  }
}
function handleKeydown(arg) {
  state2.value || arg.isComposing || arg.keyCode === 229 || (arg.key === 'Enter' && !arg.shiftKey ? (arg.preventDefault(), handleClick()) : arg.key === 'Escape' && (arg.preventDefault(), arg.stopPropagation(), emit('close')));
}
function handleKeydown2(arg) {
  state2.value || arg.isComposing || arg.keyCode === 229 || arg.key === 'Escape' && (arg.preventDefault(), arg.stopPropagation(), emit('close'));
}
watch([() => computedValue3.value.map(item => item.text.length).join(','), computedValue], () => {
  nextTick(() => {
    const value2 = list.value;
    if (value2) {
      value2.scrollTop = value2.scrollHeight;
    }
  });
});
// While it is minimised, Escape belongs to what is on the screen.
function show(shown) {
  value?.();
  value = shown && panelEl.value ? fn_wK2(panelEl.value, () => emit('close'), false) : null;
  if (shown) {
    input.value?.focus();
    list.value.scrollTop = list.value.scrollHeight;
  }
}
onMounted(() => show(!props.minimized));
watch(() => props.minimized, minimized => nextTick(() => show(!minimized)));
onBeforeUnmount(() => {
  value?.();
  value = null;
});
defineExpose({
  focus: () => input.value?.focus()
});
</script>

<template>
  <aside
    ref_key="panelEl"
    ref="panelEl"
    class="wb-side"
    role="complementary"
    :aria-label="t('workbenchSide.sidePanelTitle')"
    data-testid="workbench-side-panel"
    data-wb-area="composer"
    @keydown="handleKeydown2"
  >
    <header class="wb-side__head">
      <MessagesSquareIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
      <div class="wb-side__title">
        <h2>{{ side?.title || t('workbenchSide.sidePanelTitle') }}</h2>
        <p>{{ t('workbenchSide.sideNotPersisted') }}</p>
      </div>
      <WbTooltip :text="t('wbArrange.minimize')">
        <WbButton
          variant="ghost"
          size="icon-xs"
          class="wb-side__icon"
          :aria-label="t('wbArrange.minimizePane', { pane: t('workbenchSide.sidePanelTitle') })"
          data-testid="workbench-side-minimize"
          @click="emit('minimize')"
        >
          <MinusIcon :size="16" :stroke-width="1.75" />
        </WbButton>
      </WbTooltip>
      <WbTooltip :text="t('workbenchSide.closeSide')">
        <WbButton
          variant="ghost"
          size="icon-xs"
          class="wb-side__icon"
          :aria-label="t('workbenchSide.closeSide')"
          data-testid="workbench-side-close"
          @click="emit('close')"
        >
          <XIcon :size="16" :stroke-width="1.75" />
        </WbButton>
      </WbTooltip>
    </header>
    <div
      ref_key="list"
      ref="list"
      class="wb-side__list"
      @click="handleAuxclick"
      @auxclick="handleAuxclick"
    >
      <template v-for="item in computedValue3" :key="`${item.role}:${item.id}`">
        <div v-if="item.role === 'user'" class="wb-side__user" data-testid="workbench-side-user">
          <h3 class="sr-only" :aria-label="t('workbenchChat.message.speaker.user')" />
          <span>{{ item.text }}</span>
        </div>
        <template v-else-if="item.role === 'assistant'">
          <h3 class="sr-only" :aria-label="t('workbenchChat.message.speaker.assistant')" />
          <div class="wb-side__assistant wb-side__md" data-testid="workbench-side-assistant" v-html="fn(item.text)" />
        </template>
        <p v-else-if="item.role === 'tool'" class="wb-side__tool"><LoaderCircleIcon
            v-if="item.streaming"
            :size="12"
            :stroke-width="1.75"
            class="wb-side__spin"
            aria-hidden="true"
          />{{ item.text }}</p>
        <p v-else-if="item.role === 'notice'" class="wb-side__notice" role="status" data-testid="workbench-side-notice">{{ item.text || t(`workbench.notify.${item.key}`, noticeParams(item.params)) }}</p>
        <p v-else class="wb-side__error" role="alert">{{ item.text }}</p>
      </template>
      <p v-if="computedValue" class="wb-side__running" aria-hidden="true"><span class="wb-side__dot" aria-hidden="true" />{{ t('workbenchSide.sideRunning') }}</p>
    </div>
    <div class="sr-only" role="status" data-testid="workbench-side-status">{{ said }}</div>
    <WbAlert
      v-if="error"
      variant="danger"
      :description="error"
      class="wb-side__alert"
      data-testid="workbench-side-error"
    />
    <div class="wb-side__box">
      <textarea
        ref_key="input"
        ref="input"
        :value="target"
        rows="1"
        :placeholder="t('workbenchSide.sideInputPlaceholder')"
        :aria-label="t('workbenchSide.sideInputPlaceholder')"
        data-testid="workbench-side-input"
        @input="target = $event.target.value"
        @keydown="handleKeydown"
        @compositionstart="state2 = true"
        @compositionend="state2 = false"
      ></textarea>
      <WbTooltip :text="t('workbenchComposer.send')">
        <WbButton
          variant="default"
          size="icon-sm"
          class="wb-side__send"
          :aria-label="t('workbenchComposer.send')"
          :disabled="!computedValue2"
          data-testid="workbench-side-send"
          @click="handleClick"
        >
          <ArrowUpIcon :size="16" :stroke-width="2" />
        </WbButton>
      </WbTooltip>
    </div>
  </aside>
</template>

<style scoped>
.wb-side {
  animation: wb-side-in var(--wb-dur-normal,.2s) var(--wb-ease-out);
  background: var(--wb-bg-canvas);
  border-left: 1px solid var(--wb-border);
  box-shadow: var(--wb-shadow-lg);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  min-width: 0;
  padding: 12px 14px 14px;
}

.wb-side__head {
  align-items: flex-start;
  color: var(--wb-fg-2);
  display: flex;
  gap: 8px;
}

.wb-side__head>svg {
  flex-shrink: 0;
  margin-top: 3px;
}

.wb-side__title {
  flex: 1;
  min-width: 0;
}

.wb-side__title h2 {
  color: var(--wb-fg-0);
  font: 600 var(--wb-text-base,14px)/1.45 var(--font-body);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side__title p {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 1px 0 0;
}

.wb-side__icon {
  flex-shrink: 0;
}

.wb-side__list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 2px 2px 6px;
}

.wb-side__user {
  display: flex;
  justify-content: flex-end;
}

.wb-side__user span {
  background: var(--wb-user-bubble,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  color: var(--wb-fg-0);
  font: 14.5px/1.6 var(--wb-font-message,var(--font-body));
  max-width: 88%;
  overflow-wrap: anywhere;
  padding: 7px 12px;
  white-space: pre-wrap;
}

.wb-side__md {
  color: var(--wb-fg-1);
  font: 14.5px/1.65 var(--wb-font-message,var(--font-body));
  overflow-wrap: anywhere;
}

.wb-side__md > :deep(:first-child) {
  margin-top: 0;
}

.wb-side__md > :deep(:last-child) {
  margin-bottom: 0;
}

.wb-side__md :deep(ol),
.wb-side__md :deep(p),
.wb-side__md :deep(ul) {
  margin: 0 0 .6em;
}

.wb-side__md :deep(ol),
.wb-side__md :deep(ul) {
  padding-left: 1.3em;
}

.wb-side__md :deep(a) {
  color: var(--wb-fg-0);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wb-side__md :deep(code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border-radius: var(--wb-radius-xs,4px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font: .88em/1.5 var(--font-mono);
  padding: 1px 4px;
}

.wb-side__md :deep(pre) {
  margin: 0;
  overflow: auto;
  padding: 6px 10px;
}

.wb-side__md :deep(.wb-md-code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  margin: 0 0 .6em;
  overflow: hidden;
}

.wb-side__md :deep(.wb-md-code__bar) {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  display: flex;
  font: var(--wb-text-xs,12px)/1.3 var(--font-mono);
  gap: 6px;
  justify-content: space-between;
  padding: 3px 6px 3px 10px;
}

.wb-side__md :deep(.wb-md-code__actions) {
  align-items: center;
  display: inline-flex;
  gap: 2px;
}

.wb-side__md :deep(.wb-md-code.is-folded pre) {
  display: none;
}

.wb-side__md :deep(.wb-md-code.is-wrapped pre code) {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-side__md :deep(.wb-md-btn),
.wb-side__md :deep(.wb-md-copy) {
  background: transparent;
  border: 0;
  color: var(--wb-fg-3);
  cursor: pointer;
  font-size: var(--wb-text-xs,12px);
}

.wb-side__md :deep(.wb-md-btn:hover),
.wb-side__md :deep(.wb-md-copy:hover) {
  color: var(--wb-fg-0);
}

.wb-side__tool {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font: var(--wb-text-xs,12px)/1.4 var(--font-mono);
  gap: 6px;
  margin: 0;
}

.wb-side__notice {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-side__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-side__alert {
  padding: 8px 10px;
}

.wb-side__running {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 6px;
  margin: 0;
}

.wb-side__dot {
  animation: wb-side-pulse 1s var(--wb-ease-out) infinite alternate;
  background: var(--wb-info);
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.wb-side__spin {
  animation: wb-side-spin .9s linear infinite;
}

.wb-side__box {
  align-items: end;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-xl,16px);
  box-shadow: var(--wb-shadow-xs);
  display: grid;
  gap: 6px;
  grid-template-columns: minmax(0,1fr) 34px;
  min-height: 48px;
  padding: 7px 7px 7px 12px;
  transition: border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-side__box:hover {
  border-color: var(--wb-border-hover);
}

.wb-side__box:focus-within {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-side__box textarea {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  display: block;
  font: var(--wb-text-base,14px)/1.55 var(--wb-font-message,var(--font-body));
  max-height: 160px;
  min-height: 22px;
  outline: 0;
  padding: 5px 0;
  resize: none;
  width: 100%;
  field-sizing: content;
}

.wb-side__box textarea::-moz-placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-side__box textarea::placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-side__send {
  border-radius: 50%;
}

.wb-side button:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

@keyframes wb-side-in {
  0% {
    opacity: 0;
    transform: translate(12px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes wb-side-pulse {
  0% {
    opacity: 1;
  }
  to {
    opacity: .35;
  }
}

@keyframes wb-side-spin {
  to {
    transform: rotate(1turn);
  }
}

html.lite .wb-side {
  animation: none;
  box-shadow: none;
}

html.lite .wb-side__dot,
html.lite .wb-side__spin {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-side,
  .wb-side__dot,
  .wb-side__spin {
    animation: none;
  }
}
</style>
