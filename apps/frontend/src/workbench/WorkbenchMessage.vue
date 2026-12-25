<script lang="ts">
import { CheckIcon, CopyIcon, PaperclipIcon } from "lucide-vue-next";
import { computed, getCurrentInstance, inject, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { Translation, useI18n } from "vue-i18n";
import { fn_J2e2 } from "@/shared/lib/collabHost.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_SW } from "@/shared/lib/desktopStatus.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { RESEND_KEY, const_ad as const_ad2, const_nd, const_td as const_td2 } from "@/ssh/lib/workbenchUiState.js";
import { const_Jr, fn_cs, fn_os } from "@/vendor/codemirror.js";
import { fn_Js, fn_jr, isImageFile } from "@/workbench/lib/attachments.js";
import { fn_Tr } from "@/shared/lib/collabTree.js";
import MemoryRecall from "@/workbench/MemoryRecall.vue";
import { noticeParams } from "@/workbench/lib/engineMessages.js";
import { requestedSection } from "@/settings/library/libraryApi.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { installFormulaCopy } from "@/workbench/lib/math.js";
import { fn_Ol } from "@/workbench/lib/newSessionDraft.js";
import WorkbenchMessageDisclosure from "@/workbench/WorkbenchMessageDisclosure.vue";
import WorkbenchImageLightbox from "@/workbench/WorkbenchImageLightbox.vue";
import WbCodeBlockActions from "@/workbench/WbCodeBlockActions.vue";
import ForkSessionButton from "@/workbench/ForkSessionButton.vue";
import RewindButton from "@/workbench/RewindButton.vue";
import ConversationReset from "@/workbench/ConversationReset.vue";
import AutoFixMessage from "@/workbench/AutoFixMessage.vue";
import CollabHostNotice from "@/workbench/CollabHostNotice.vue";

installFormulaCopy();
const const_Eg2 = 65;
function fn_Rg(arg) {
  const intervalMs = arg.intervalMs ?? const_Eg2,
    now = arg.now ?? (() => Date.now()),
    setTimer = arg.setTimer ?? ((arg2, arg3) => setTimeout(arg2, arg3)),
    clearTimer = arg.clearTimer ?? (arg2 => clearTimeout(arg2));
  let value = -1 / 0,
    value2 = '',
    value3 = null;
  function dispose() {
    if (value3 !== null) {
      clearTimer(value3);
      value3 = null;
    }
  }
  function fn(arg2) {
    dispose();
    value = now();
    value2 = arg2;
    arg.onFlush(arg2);
  }
  function update(arg2, arg3) {
    if (value2 = arg2, !arg3) {
      fn(arg2);
      return;
    }
    const value4 = now() - value;
    if (value4 >= intervalMs) {
      fn(arg2);
      return;
    }
    if (value3 === null) {
      value3 = setTimer(() => {
        value3 = null;
        value = now();
        arg.onFlush(value2);
      }, Math.max(1, intervalMs - value4));
    }
  }
  return {
    update,
    dispose
  };
}
const const_Ag2 = 60000;
const const_Yo = ref(Date.now());
let const_Ws = 0;
let const__s = null;
function fn_Tg() {
  const_Ws += 1;
  if (const_Ws === 1) {
    const_Yo.value = Date.now();
    const__s = setInterval2(() => {
      const_Yo.value = Date.now();
    }, const_Ag2);
    if (typeof const__s.unref == 'function') {
      const__s.unref();
    }
  }
  let value = false;
  return () => {
    if (!value) {
      value = true;
      const_Ws = Math.max(0, const_Ws - 1);
      if (const_Ws === 0 && const__s !== null) {
        clearInterval(const__s);
        const__s = null;
      }
    }
  };
}
function fn_Dg() {
  if (getCurrentInstance()) {
    let value = null;
    onMounted(() => {
      value = fn_Tg();
    });
    onBeforeUnmount(() => {
      value?.();
      value = null;
    });
  }
  return const_Yo;
}
const fn_is = arg => String(arg).padStart(2, '0');
function fn_Mg2(arg) {
  const value = Date.parse(arg);
  if (!Number.isFinite(value)) return '';
  const date = new Date(value);
  return `${date.getFullYear()}-${fn_is(date.getMonth() + 1)}-${fn_is(date.getDate())} ${fn_is(date.getHours())}:${fn_is(date.getMinutes())}:${fn_is(date.getSeconds())}`;
}
function fn_workbenchChatTimeJustNow(arg, arg2, arg3, arg4 = 'zh') {
  const value = Date.parse(arg);
  if (!Number.isFinite(value)) return '';
  const value2 = Math.max(0, arg2 - value),
    value3 = Math.floor(value2 / 60000);
  if (value3 < 1) return arg3('workbenchChat.time.justNow');
  if (value3 < 60) return arg3('workbenchChat.time.minutesAgo', {
    n: value3
  }, value3);
  const value4 = Math.floor(value3 / 60);
  if (value4 < 24) return arg3('workbenchChat.time.hoursAgo', {
    n: value4
  }, value4);
  const date = new Date(value),
    date2 = new Date(arg2),
    value5 = date.getFullYear() === date2.getFullYear();
  try {
    return new Intl.DateTimeFormat(arg4.startsWith('zh') ? 'zh-CN' : 'en-US', value5 ? {
      month: 'short',
      day: 'numeric'
    } : {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  } catch {
    const value6 = `${fn_is(date.getMonth() + 1)}-${fn_is(date.getDate())}`;
    return value5 ? value6 : `${date.getFullYear()}-${value6}`;
  }
}
</script>

<script setup lang="ts">
const props = defineProps({
  item: {},
  nested: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['copy', 'openLink']);
const {
  t,
  te,
  locale
} = useI18n();
const anchoredToast = useAnchoredToast();
const value = fn_Dg();
const computedValue = computed(() => props.item.type === 'user' || props.item.type === 'assistant' ? fn_workbenchChatTimeJustNow(props.item.ts, value.value, t, locale.value) : '');
const title = computed(() => props.item.type === 'user' || props.item.type === 'assistant' ? fn_Mg2(props.item.ts) : '');
const value2 = inject(const_td2, null);
const computedValue2 = computed(() => props.item.type === 'user' && !props.item.delivered && !!value2?.value.has(props.item.id));
const value3 = inject(const_ad2, null);
const resend = inject(RESEND_KEY, null);
const computedValue3 = computed(() => props.item.type === 'user' && props.item.delivered && !props.nested && typeof value3?.value == 'function');
function fn(arg) {
  value3?.value?.(arg);
}
const value4 = inject(const_nd, null);
const computedValue4 = computed(() => props.item.type !== 'user' || !props.item.brief ? '' : value4?.(props.item.brief.origin)?.trim() || props.item.brief.title || props.item.brief.origin);
const notice = computed(() => props.item.type === 'user' && props.item.fromCollabHost ? fn_J2e2(props.item.text) : null);
const mdContainerRef = ref(null);
const state2 = ref(false);
let value5 = null;
const set21 = new Set(['workbench.runtime.retry', 'workbench.runtime.suggestion', 'workbench.notify.compaction_failed', 'workbench.notify.refusal_no_fallback']);
const computedValue5 = computed(() => {
  if (props.item.type !== 'notice') return '';
  const value7 = props.item.key;
  if (!value7) return props.item.text;
  const value8 = value7.startsWith('workbench.') ? value7 : `workbench.notify.${value7}`;
  if (props.item.compaction && te(value8)) return t(value8, {
    before: fn_Tr(props.item.compaction.before),
    after: fn_Tr(props.item.compaction.after)
  });
  if (props.item.params && te(value8)) return [t(value8, noticeParams(props.item.params)), props.item.text].filter(Boolean).join('\n');
  return te(value8) ? value8 === 'workbench.notify.channel_switched' ? t(value8, {
    channel: props.item.text
  }) : set21.has(value8) && props.item.text ? `${t(value8)} ${props.item.text}` : t(value8) : props.item.text;
});
function openSkills() {
  requestedSection.value = 'skills';
  openSettings('wb-plugins');
}
const foldable = computed(() => {
  const item2 = props.item;
  return item2.type !== 'user' ? false : item2.text.length > 2400 || item2.text.split(`
`, 25).length > 24;
});
const computedValue6 = computed(() => te('workbenchChat.message.copied') ? t('workbenchChat.message.copied') : t('workbenchChat.message.copyCode'));
const ariaLabel = computed(() => te('workbenchChat.message.copyMessage') ? t('workbenchChat.message.copyMessage') : t('workbenchChat.message.copyCode'));
const wrapLabel = computed(() => te('workbenchChat.message.wrapCode') ? t('workbenchChat.message.wrapCode') : 'Wrap');
const foldLabel = computed(() => te('workbenchChat.message.foldCode') ? t('workbenchChat.message.foldCode') : 'Fold');
const computedValue7 = computed(() => te('workbenchChat.message.unfoldCode') ? t('workbenchChat.message.unfoldCode') : 'Expand');
const state3 = ref(props.item.type === 'assistant' ? props.item.text : '');
const value6 = fn_Rg({
  onFlush: value7 => {
    state3.value = value7;
  }
});
watch(() => props.item.type === 'assistant' ? [props.item.text, props.item.streaming] : ['', false], ([arg, arg2]) => {
  value6.update(arg, arg2);
}, {
  immediate: true
});
const innerHTML = computed(() => (const_Jr.value, props.item.type === 'assistant' ? fn_os(state3.value, {
  copyLabel: t('workbenchChat.message.copyCode'),
  wrapLabel: wrapLabel.value,
  foldLabel: foldLabel.value
}) : ''));
fn_Ol(mdContainerRef, innerHTML, {
  actionsComponent: WbCodeBlockActions,
  foldLabel: () => foldLabel.value,
  unfoldLabel: () => computedValue7.value,
  wrapLabel: () => wrapLabel.value,
  copyLabel: () => t('workbenchChat.message.copyCode'),
  copiedLabel: () => computedValue6.value,
  onCopy: arg => {
    emit('copy', arg);
    fn_SW(arg);
  }
});
const state4 = reactive({});
const state5 = ref(null);
const map2 = new Map();
function fn2(arg) {
  map2.get(arg)?.abort();
  map2.delete(arg);
  if (state4[arg]) {
    fn_Js(state4[arg]);
    delete state4[arg];
  }
}
watch(() => props.item.type === 'user' ? props.item.attachments.map(attachment => `${attachment.attachmentId}:${attachment.mimeType}:${attachment.name}`).join('|') : '', () => {
  const set22 = new Set();
  if (props.item.type === 'user') for (const attachment of props.item.attachments) {
    if (!isImageFile(attachment) || (set22.add(attachment.attachmentId), state4[attachment.attachmentId] || map2.has(attachment.attachmentId))) continue;
    const value7 = typeof AbortController == 'function' ? new AbortController() : undefined;
    if (value7) {
      map2.set(attachment.attachmentId, value7);
    }
    fn_jr(attachment.attachmentId, value7?.signal).then(result => {
      map2.delete(attachment.attachmentId);
      if (result) {
        if (props.item.type === 'user' && props.item.attachments.some(attachment2 => attachment2.attachmentId === attachment.attachmentId)) {
          state4[attachment.attachmentId] = result;
        } else {
          fn_Js(result);
        }
      }
    });
  }
  for (const item2 of Object.keys(state4)) {
    if (!set22.has(item2)) {
      fn2(item2);
    }
  }
  for (const item2 of [...map2.keys()]) {
    if (!set22.has(item2)) {
      fn2(item2);
    }
  }
}, {
  immediate: true
});
onBeforeUnmount(() => {
  value6.dispose();
  if (value5) {
    clearTimeout(value5);
  }
  for (const item2 of [...map2.keys(), ...Object.keys(state4)]) {
    fn2(item2);
  }
});
const computedValue8 = computed(() => props.item.type === 'user' ? props.item.attachments.filter(attachment => isImageFile(attachment) && !!state4[attachment.attachmentId]) : []);
const computedValue9 = computed(() => props.item.type === 'user' ? props.item.attachments.filter(attachment => !(isImageFile(attachment) && state4[attachment.attachmentId])) : []);
function fn3(arg) {
  const src = state4[arg.attachmentId];
  if (src) {
    state5.value = {
      src,
      alt: arg.name
    };
  }
}
async function handleClick(arg) {
  if (props.item.type !== 'user' && props.item.type !== 'assistant') return;
  const text = props.item.text;
  if (!text) return;
  emit('copy', text);
  const currentTarget = arg.currentTarget;
  if (!(await fn_SW(text))) {
    if (currentTarget) {
      anchoredToast.show(currentTarget, t('workbenchChat.message.copyFailed'));
    }
    return;
  }
  state2.value = true;
  if (value5) {
    clearTimeout(value5);
  }
  value5 = setTimeout(() => {
    state2.value = false;
  }, 1500);
  if (currentTarget && typeof currentTarget.getBoundingClientRect == 'function') {
    anchoredToast.show(currentTarget, computedValue6.value, {
      duration: 1500
    });
  }
}
function handleAuxclick(arg) {
  if (arg.type === 'auxclick' && arg.button !== 1) return;
  const target = arg.target,
    value7 = target?.closest?.('[data-wb-copy]'),
    value8 = fn_cs(arg, arg2 => {
      emit('copy', arg2);
      fn_SW(arg2);
      if (value7 && typeof value7.getBoundingClientRect == 'function') {
        anchoredToast.show(value7, computedValue6.value, {
          duration: 1500
        });
      }
    });
  if (value8?.kind === 'fold') {
    const value9 = target?.closest?.('[data-wb-fold]');
    if (value9) {
      const textContent = value8.folded ? computedValue7.value : foldLabel.value;
      value9.textContent = textContent;
      value9.setAttribute('aria-label', textContent);
    }
  } else {
    if (value8?.kind === 'link' && value8.href) {
      emit('openLink', value8.href, {
        ctrlKey: !!arg.ctrlKey,
        metaKey: !!arg.metaKey,
        shiftKey: !!arg.shiftKey,
        button: arg.button ?? 0
      });
    }
  }
}
</script>

<template>
  <CollabHostNotice v-if="notice" :notice="notice" />
  <AutoFixMessage v-else-if="item.type === 'user' && item.autoFix" :item="item" />
  <article
    v-else-if="item.type === 'user'"
    class="wb-msg is-user"
    :class="{ 'is-pending': !item.delivered }"
    :data-find-id="item.id"
    data-testid="workbench-message-user"
  >
    <!-- For screen readers: a heading to jump to. Its words are only its name, so copying a message does not take them along. -->
    <h3 class="sr-only" :aria-label="t('workbenchChat.message.speaker.user')" />
    <div class="wb-msg__user-col">
      <div
        v-if="computedValue8.length"
        class="wb-msg__thumbs"
        :aria-label="t('workbenchChat.message.attachments')"
        data-testid="workbench-message-thumbs"
      >
        <WbTooltip v-for="item2 in computedValue8" :key="item2.attachmentId" :text="item2.name">
          <button
            type="button"
            class="wb-msg__thumb"
            :aria-label="t('workbenchChat.message.openImage', { name: item2.name })"
            data-testid="workbench-message-thumb"
            @click="fn3(item2)"
          >
            <img :src="state4[item2.attachmentId]" :alt="item2.name" loading="lazy">
          </button>
        </WbTooltip>
      </div>
      <div class="wb-msg__bubble-row">
        <div class="wb-msg__bubble">
          <p v-if="item.delivery === 'steer' || !item.delivered" class="wb-msg__tags">
            <span v-if="item.delivery === 'steer'">{{ t('workbenchChat.message.interjection') }}</span>
            <span v-if="!item.delivered">{{ t(computedValue2 ? 'workbenchChat.message.notDelivered' : 'workbenchChat.message.sending') }}</span>
            <button
              v-if="computedValue2 && !nested && typeof resend === 'function'"
              type="button"
              class="wb-msg__resend"
              data-testid="workbench-message-resend"
              @click="resend(item)"
            >{{ t('wbCompose.resend') }}</button>
          </p>
          <Translation
            v-if="item.brief"
            keypath="workbench.orch.msg.dispatched"
            tag="div"
            class="wb-msg__brief"
            scope="global"
            data-task-brief=""
          >
            <template #title>
              <a
                :href="'#wb-session:' + item.brief.origin"
                @click.prevent="emit('openLink', '#wb-session:' + item.brief.origin, $event)"
              >{{ computedValue4 }}</a>
            </template>
          </Translation>
          <WorkbenchMessageDisclosure v-if="item.text" :key="item.id" :foldable="foldable" :text="item.text">
            <div class="wb-msg__text" data-find="">{{ item.text }}</div>
          </WorkbenchMessageDisclosure>
          <ul
            v-if="computedValue9.length"
            class="wb-msg__chips"
            :aria-label="t('workbenchChat.message.attachments')"
          >
            <li v-for="item2 in computedValue9" :key="item2.attachmentId" :title="item2.name"><PaperclipIcon :size="12" :stroke-width="1.75" aria-hidden="true" />{{ item2.name }}</li>
          </ul>
          <ul
            v-if="item.mentions.length"
            class="wb-msg__chips is-mentions"
            :aria-label="t('workbenchChat.message.mentions')"
          >
            <li v-for="mention in item.mentions" :key="mention.path" :title="mention.path">{{ mention.path }}</li>
          </ul>
        </div>
        <div class="wb-msg__actions wb-msg__actions--user">
          <WbTooltip v-if="item.text" :text="state2 ? computedValue6 : ariaLabel">
            <WbButton
              variant="ghost"
              size="icon-xs"
              class="wb-msg__action-btn"
              :aria-label="ariaLabel"
              data-testid="workbench-message-copy"
              @click="handleClick"
            >
              <CheckIcon v-if="state2" :size="14" :stroke-width="1.75" aria-hidden="true" />
              <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbTooltip>
          <RewindButton v-if="item.delivered &amp;&amp; !nested" class="wb-msg__fork" :message-id="item.id" />
          <ForkSessionButton
            v-if="computedValue3"
            class="wb-msg__fork"
            :message-id="item.id"
            session-id=""
            @fork="(arg, arg2) => fn(arg2)"
          />
          <time
            v-if="computedValue"
            class="wb-msg__time"
            :datetime="item.ts"
            :title="title"
            data-testid="workbench-message-time"
          >{{ computedValue }}</time>
        </div>
      </div>
    </div>
    <WorkbenchImageLightbox
      :open="!!state5"
      :src="state5?.src ?? ''"
      :alt="state5?.alt ?? ''"
      @close="state5 = null"
    />
  </article>
  <article
    v-else-if="item.type === 'assistant'"
    class="wb-msg is-assistant"
    :class="{ 'is-nested': nested, 'is-streaming': item.streaming }"
    :aria-busy="item.streaming ? 'true' : undefined"
    :data-find-id="item.id"
    data-testid="workbench-message-assistant"
  >
    <h3 class="sr-only" :aria-label="t(`workbenchChat.message.speaker.${nested ? 'nested' : 'assistant'}`)" />
    <div class="wb-msg__assistant-flow">
      <div
        ref_key="mdContainerRef"
        ref="mdContainerRef"
        class="wb-md"
        data-find=""
        @click="handleAuxclick"
        @auxclick="handleAuxclick"
        v-html="innerHTML"
      />
      <span v-if="item.streaming" class="wb-msg__caret" aria-hidden="true" />
    </div>
    <div v-if="!item.streaming &amp;&amp; item.text" class="wb-msg__actions wb-msg__actions--assistant">
      <WbTooltip :text="state2 ? computedValue6 : ariaLabel">
        <WbButton
          variant="ghost"
          size="icon-xs"
          class="wb-msg__action-btn"
          :aria-label="ariaLabel"
          data-testid="workbench-message-copy"
          @click="handleClick"
        >
          <CheckIcon v-if="state2" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
        </WbButton>
      </WbTooltip>
      <time
        v-if="computedValue"
        class="wb-msg__time"
        :datetime="item.ts"
        :title="title"
        data-testid="workbench-message-time"
      >{{ computedValue }}</time>
    </div>
  </article>
  <ConversationReset v-else-if="item.reset" :reset="item.reset" />
  <MemoryRecall v-else-if="item.memories" :item="item" @open-link="emit('openLink', $event)" />
  <p v-else class="wb-msg is-notice" :class="`is-${item.level}`" :data-find-id="item.id" data-testid="workbench-message-notice"><span data-find="">{{ computedValue5 }}</span><WbButton
    v-if="item.key === 'skill_off'"
    class="wb-msg__notice-action"
    variant="outline"
    size="xs"
    data-testid="workbench-open-skills"
    @click="openSkills"
  >{{ t('workbench.openSkills') }}</WbButton></p>
</template>

<style scoped>
.wb-msg {
  color: var(--wb-fg-1);
  min-width: 0;
}

.wb-msg.is-user {
  align-items: flex-start;
  display: flex;
  gap: 4px;
  justify-content: flex-end;
}

.wb-msg__user-col {
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: min(85%,640px);
  min-width: 0;
}

.wb-msg__bubble-row {
  align-items: flex-start;
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  max-width: 100%;
}

.wb-msg__actions--user {
  align-self: center;
  order: -1;
}

.wb-msg__actions {
  align-items: center;
  display: inline-flex;
  gap: 2px;
  opacity: 0;
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-msg__actions--assistant {
  gap: 4px;
  margin-top: 6px;
}

.wb-msg:hover .wb-msg__actions,
.wb-msg__actions:focus-within {
  opacity: 1;
}

.wb-msg__action-btn,
.wb-msg__time {
  color: var(--wb-fg-3);
}

.wb-msg__time {
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  line-height: 1;
  margin-left: 2px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  white-space: nowrap;
}

.wb-msg__thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}

.wb-msg__thumb {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  cursor: pointer;
  display: block;
  height: 72px;
  overflow: hidden;
  padding: 0;
  transition: border-color var(--wb-dur-fast,.15s) var(--wb-ease-out),transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 72px;
}

.wb-msg__thumb:hover {
  border-color: var(--wb-border-hover);
  transform: translateY(-1px);
}

.wb-msg__thumb:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-msg__thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.wb-msg__bubble {
  background: var(--wb-user-bubble,#f3f3f3);
  border: 1px solid var(--wb-border);
  border-radius: 16px;
  color: var(--wb-fg-0);
  max-width: 100%;
  padding: 10px 16px;
}

.wb-msg__tags {
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  margin: 0 0 4px;
}

.wb-msg__resend {
  background: none;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-0);
  cursor: pointer;
  font: inherit;
  outline: none;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wb-msg__resend:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-msg.is-pending .wb-msg__tags {
  color: var(--wb-fg-3);
}

.wb-msg__text {
  color: var(--wb-fg-0);
  font-family: var(--wb-font-message,var(--font-body));
  font-size: var(--wb-font-message-size,15px);
  font-weight: var(--wb-font-message-weight,400);
  line-height: 1.65;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-msg__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  margin: 6px 0 0;
  padding: 0;
}

.wb-msg__chips li {
  align-items: center;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-2);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  gap: 4px;
  max-width: 240px;
  overflow: hidden;
  padding: 2px 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-msg__chips.is-mentions li {
  font-family: var(--font-mono);
}

.wb-msg.is-assistant {
  position: relative;
}

.wb-msg.is-nested {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
}

.wb-msg__assistant-flow {
  min-width: 0;
}

.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md {
  display: inline;
}

.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(blockquote:last-child>p:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(h1:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(h2:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(h3:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(h4:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(ol:last-child>li:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(p:last-child),
.wb-msg.is-assistant.is-streaming .wb-msg__assistant-flow>.wb-md > :deep(ul:last-child>li:last-child) {
  display: inline;
  margin-bottom: 0;
}

.wb-msg__caret {
  animation: wb-msg-caret .95s var(--wb-ease-out) infinite alternate;
  background: var(--wb-fg-2);
  border-radius: 1px;
  display: inline-block;
  height: 1em;
  margin-left: 3px;
  vertical-align: -2px;
  width: 2px;
}

.wb-msg.is-notice {
  color: var(--wb-fg-3);
  font-size: 13.5px;
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.wb-msg__notice-action {
  margin-inline-start: 8px;
}

.wb-msg.is-notice.is-warning {
  color: var(--wb-warning-fg);
}

.wb-msg.is-notice.is-error {
  color: var(--wb-danger-fg);
}

.wb-md {
  color: var(--wb-fg-0);
  font-family: var(--wb-font-message,var(--font-body));
  font-size: var(--wb-font-message-size,15px);
  font-weight: var(--wb-font-message-weight,400);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.wb-msg.is-nested .wb-md {
  font-size: var(--wb-text-sm,13px);
}

.wb-md > :deep(:first-child) {
  margin-top: 0;
}

.wb-md > :deep(:last-child) {
  margin-bottom: 0;
}

.wb-md :deep(blockquote),
.wb-md :deep(ol),
.wb-md :deep(p),
.wb-md :deep(table),
.wb-md :deep(ul) {
  margin: 0 0 .75em;
}

.wb-md :deep(ol),
.wb-md :deep(ul) {
  padding-left: 1.4em;
}

.wb-md :deep(li+li) {
  margin-top: .2em;
}

.wb-md :deep(h1),
.wb-md :deep(h2),
.wb-md :deep(h3),
.wb-md :deep(h4) {
  color: var(--wb-fg-0);
  font-size: 1em;
  font-weight: var(--wb-font-message-strong,600);
  margin: 1.1em 0 .5em;
}

.wb-md :deep(h1) {
  font-size: 1.28em;
}

.wb-md :deep(h2) {
  font-size: 1.15em;
}

.wb-md :deep(h3) {
  font-size: 1.05em;
}

.wb-md :deep(strong) {
  color: var(--wb-fg-0);
  font-weight: var(--wb-font-message-strong,600);
}

.wb-md :deep(a) {
  border-radius: 3px;
  color: var(--wb-fg-0);
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-msg__brief {
  color: var(--wb-fg-2);
  margin-bottom: 6px;
}

.wb-md :deep(a[href^="#wb-session:"]),
.wb-msg__brief a {
  color: var(--wb-info-fg);
  cursor: pointer;
  text-decoration: underline;
}

.wb-md :deep(a[href^="#wb-session:"]:hover),
.wb-msg__brief a:hover {
  color: var(--wb-info);
}

.wb-md :deep(a:focus-visible) {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-md :deep(blockquote) {
  border-left: 2px solid var(--wb-border);
  color: var(--wb-fg-2);
  padding-left: 12px;
}

.wb-md :deep(code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border-radius: 4px;
  color: var(--wb-code-fg,var(--wb-fg-1));
  font: .88em/1.5 var(--font-mono);
  padding: 1px 5px;
}

.wb-md :deep(.wb-md-code) {
  background: var(--wb-code-bg,var(--wb-bg-surface));
  border: 1px solid var(--wb-border-control,var(--wb-border));
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-code-fg,var(--wb-fg-1));
  margin: 0 0 .75em;
  overflow: hidden;
}

.wb-md :deep(.wb-md-code__bar) {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  display: flex;
  font: var(--wb-text-xs,12px) var(--font-mono);
  gap: 8px;
  justify-content: space-between;
  min-height: 32px;
  padding: 0 8px 0 12px;
}

.wb-md :deep(.wb-md-code__lang) {
  color: var(--wb-fg-3);
  text-transform: lowercase;
}

.wb-md :deep(.wb-md-code__actions) {
  align-items: center;
  display: inline-flex;
  gap: 2px;
}

.wb-md :deep(.wb-md-btn) {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-xs,4px);
  color: var(--wb-fg-2);
  cursor: pointer;
  font-family: var(--font-body);
  font-size: var(--wb-text-xs,12px);
  padding: 2px 8px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-md :deep(.wb-md-btn:hover) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-md :deep(.wb-md-btn:focus-visible) {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-md :deep(.wb-md-btn[aria-pressed=true]),
.wb-md :deep(.wb-md-copy.is-copied) {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-md :deep(.wb-md-code.is-folded pre) {
  display: none;
}

.wb-md :deep(pre) {
  margin: 0;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 12px 14px;
  scrollbar-color: transparent transparent;
  scrollbar-width: thin;
}

.wb-md :deep(.wb-md-code:hover pre) {
  scrollbar-color: var(--wb-border-strong) transparent;
}

.wb-md :deep(pre::-webkit-scrollbar) {
  height: 6px;
}

.wb-md :deep(pre::-webkit-scrollbar-track) {
  background: transparent;
}

.wb-md :deep(pre::-webkit-scrollbar-thumb) {
  background: transparent;
  border-radius: 9999px;
}

.wb-md :deep(.wb-md-code:hover pre::-webkit-scrollbar-thumb) {
  background: var(--wb-border-strong);
}

.wb-md :deep(pre code) {
  background: transparent;
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-size: 14px;
  line-height: 1.58;
  padding: 0;
  white-space: pre;
}

.wb-md :deep(.wb-md-code.is-wrapped pre code) {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-md :deep(.tok-keyword) {
  color: #7c3aed;
}

.wb-md :deep(.tok-string),
.wb-md :deep(.tok-string2) {
  color: #15803d;
}

.wb-md :deep(.tok-atom),
.wb-md :deep(.tok-bool),
.wb-md :deep(.tok-number) {
  color: #b45309;
}

.wb-md :deep(.tok-comment) {
  color: var(--wb-fg-3);
  font-style: italic;
}

.wb-md :deep(.tok-attributeName),
.wb-md :deep(.tok-propertyName) {
  color: #0369a1;
}

.wb-md :deep(.tok-className),
.wb-md :deep(.tok-typeName) {
  color: #0f766e;
}

.wb-md :deep(.tok-operator),
.wb-md :deep(.tok-punctuation) {
  color: var(--wb-fg-2);
}

:global([data-theme=dark] .wb-md .tok-keyword) {
  color: #c4b5fd;
}

:global([data-theme=dark] .wb-md .tok-string),
:global([data-theme=dark] .wb-md .tok-string2) {
  color: #86efac;
}

:global([data-theme=dark] .wb-md .tok-atom),
:global([data-theme=dark] .wb-md .tok-bool),
:global([data-theme=dark] .wb-md .tok-number) {
  color: #fcd34d;
}

:global([data-theme=dark] .wb-md .tok-attributeName),
:global([data-theme=dark] .wb-md .tok-propertyName) {
  color: #7dd3fc;
}

:global([data-theme=dark] .wb-md .tok-className),
:global([data-theme=dark] .wb-md .tok-typeName) {
  color: #5eead4;
}

.wb-md :deep(table) {
  border-collapse: collapse;
  display: block;
  font-size: var(--wb-text-sm,13px);
  max-width: 100%;
  overflow-x: auto;
}

.wb-md :deep(td),
.wb-md :deep(th) {
  border: 1px solid var(--wb-border);
  padding: 4px 10px;
  text-align: left;
}

.wb-md :deep(hr) {
  border: 0;
  border-top: 1px solid var(--wb-border);
  margin: 1em 0;
}

@keyframes wb-msg-caret {
  0% {
    opacity: 1;
  }
  to {
    opacity: .25;
  }
}

@media (hover:none) {
  .wb-msg__actions {
    opacity: 1;
  }
}

html.lite .wb-msg__caret {
  animation: none;
}

html.lite .wb-md :deep(.wb-md-btn),
html.lite .wb-md :deep(a),
html.lite .wb-msg__actions,
html.lite .wb-msg__thumb {
  transition: none;
}

html.lite .wb-md :deep(.wb-md-code) {
  box-shadow: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-msg__caret {
    animation: none;
  }
  .wb-md :deep(.wb-md-btn),
  .wb-md :deep(a),
  .wb-msg__actions,
  .wb-msg__thumb {
    transition: none;
  }
}
</style>
