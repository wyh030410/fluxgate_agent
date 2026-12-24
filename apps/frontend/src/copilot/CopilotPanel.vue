<script lang="ts">
import { ArrowLeftIcon, ChevronDownIcon, EllipsisIcon, HistoryIcon, MessageSquareTextIcon, PanelRightCloseIcon, PinIcon, SquarePenIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { errorReason } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { const_copilotStagePlan, fn_De, fn_Ke } from "@/ui/app-menu/lib/copilotStages.js";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";
import { const_assistant, fn_Ze, fn_qe, fn_threads } from "@/ui/app-menu/lib/assistantThreads.js";
import { useCopilotBridge } from "@/copilot/lib/copilotBridge.js";
import CopilotComposer from "@/copilot/CopilotComposer.vue";
import CopilotMemoEditor from "@/copilot/CopilotMemoEditor.vue";
import CopilotProposalCard from "@/copilot/CopilotProposalCard.vue";
import CopilotVersions from "@/copilot/CopilotVersions.vue";

const const_Jn2 = 1280;
const studioCopilotOpenByStageKey = 'studio:copilot:openByStage';
function fn_wt(arg) {
  return arg < const_Jn2;
}
function fn_Qn(arg) {
  if (!arg) return {};
  try {
    const value = JSON.parse(arg);
    return value && typeof value == 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}
function fn_Zn(arg, arg2) {
  return arg2 ? false : arg !== false;
}
function fn_Xn(arg, arg2, arg3, arg4) {
  return arg4 ? arg : {
    ...arg,
    [arg2]: arg3
  };
}
const const_St = 360;
const const_Tt = 480;
const const_ir = 400;
const studioCopilotWidthKey = 'studio:copilot:width';
</script>

<script setup lang="ts">
const props = defineProps({
  scope: {},
  defaultTarget: {}
});
const {
  t
} = useI18n();
const value = fn_threads();
const copilotBridge = useCopilotBridge();
const {
  showLoginRequired
} = useDesktopStatus();
const {
  link
} = fn_qe();
const threadId = ref(0);
const computedValue = computed(() => value.states.get(threadId.value));
const readonly = computed(() => !!computedValue.value?.thread.is_archived);
const disabled = computed(() => computedValue.value?.thread.status === 'streaming');
const message = ref('');
const state = ref('');
const open = ref(false);
const ariaExpanded = ref(false);
const state2 = ref([]);
const models = ref([]);
const focusTick = ref(0);
const scrollEl = ref(null);
const isOverlay = ref(typeof window < 'u' && fn_wt(window.innerWidth));
const isOpen = ref(false);
const state3 = ref(const_ir);
const fn = () => {
  try {
    return fn_Qn(localStorage.getItem(studioCopilotOpenByStageKey));
  } catch {
    return {};
  }
};
const fn2 = () => fn_Zn(fn()[props.scope.stage_key], isOverlay.value);
function toggle(value3) {
  if (isOpen.value = value3, !isOverlay.value) try {
    localStorage.setItem(studioCopilotOpenByStageKey, JSON.stringify(fn_Xn(fn(), props.scope.stage_key, value3, false)));
  } catch {}
  if (value3) {
    fn12();
  }
}
function fn3(arg) {
  state3.value = Math.max(const_St, Math.min(const_Tt, Math.round(arg)));
  try {
    localStorage.setItem(studioCopilotWidthKey, String(state3.value));
  } catch {}
}
function handlePointerdown(arg) {
  const currentTarget = arg.currentTarget;
  currentTarget.setPointerCapture(arg.pointerId);
  const fn23 = arg2 => fn3(window.innerWidth - arg2.clientX),
    fn24 = () => {
      currentTarget.removeEventListener('pointermove', fn23);
      currentTarget.removeEventListener('pointerup', fn24);
      currentTarget.removeEventListener('lostpointercapture', fn24);
    };
  currentTarget.addEventListener('pointermove', fn23);
  currentTarget.addEventListener('pointerup', fn24);
  currentTarget.addEventListener('lostpointercapture', fn24);
}
const fn4 = () => {
  const value3 = fn_wt(window.innerWidth);
  if (value3 !== isOverlay.value) {
    isOverlay.value = value3;
    isOpen.value = fn2();
    if (isOpen.value) {
      fn12();
    }
  }
};
const fn5 = () => {
  if (isOpen.value) {
    fn12();
  }
};
const computedValue2 = computed(() => `${props.scope.project_id}:${props.scope.episode_id ?? ''}:${props.scope.stage_key}`);
let count = 0;
async function fn6(arg = false) {
  const value3 = ++count;
  message.value = '';
  try {
    const value4 = await value.open({
      project_id: props.scope.project_id,
      stage_key: props.scope.stage_key,
      episode_id: props.scope.episode_id ?? null
    }, arg);
    if (value3 !== count) return;
    threadId.value = value4.thread.id;
    if (isOpen.value) {
      fn12();
    }
  } catch (error) {
    if (value3 === count) {
      message.value = error?.message || t('copilot.loadFailed');
    }
  }
}
watch(computedValue2, () => {
  threadId.value = 0;
  state.value = '';
  ariaExpanded.value = false;
  copilotBridge.state.quote = null;
  isOpen.value = fn2();
  fn6();
}, {
  immediate: true
});
onMounted(() => {
  copilotBridge.state.enabled = true;
  copilotBridge.decide = (arg, arg2, arg3) => fn15(arg, arg2, arg3);
  const value3 = Number(localStorage.getItem(studioCopilotWidthKey));
  if (value3) {
    state3.value = Math.max(const_St, Math.min(const_Tt, value3));
  }
  fn4();
  window.addEventListener('resize', fn4);
  document.addEventListener('visibilitychange', fn5);
  const_assistant.get('/models').then(value4 => {
    models.value = value4;
  }).catch(() => {
    models.value = [];
  });
});
onBeforeUnmount(() => {
  count++;
  window.removeEventListener('resize', fn4);
  document.removeEventListener('visibilitychange', fn5);
  copilotBridge.state.enabled = false;
  copilotBridge.state.proposals = [];
  copilotBridge.state.locked = false;
  copilotBridge.decide = null;
});
watch([threadId, () => link.tick], () => {
  if (fn_Ze(threadId.value)) {
    state.value = '';
    toggle(true);
  }
}, {
  immediate: true
});
watch(() => computedValue.value?.proposals, arg => {
  copilotBridge.state.proposals = (arg ?? []).filter(item => item.status === 'pending' && item.target && !readonly.value);
}, {
  immediate: true,
  deep: true
});
watch(() => !!computedValue.value?.thread.auto_apply && disabled.value, locked => {
  copilotBridge.state.locked = locked;
}, {
  immediate: true
});
watch(() => copilotBridge.state.openTick, () => {
  if (!isOpen.value) {
    toggle(true);
  }
  state.value = '';
  focusTick.value++;
});
function fn7() {
  return copilotBridge.state.active?.target() ?? props.defaultTarget ?? null;
}
function fn8(arg, arg2) {
  if (!arg || arg2 === undefined) return;
  const value3 = copilotBridge.find(arg);
  if (value3) {
    value3.apply(arg2);
  } else {
    copilotBridge.hooks.applied?.(arg, arg2);
  }
}
async function fn9(arg) {
  const value3 = copilotBridge.find(arg);
  if (value3) return await value3.flush(), fn_Ke(value3.text());
}
const set2 = new Set();
watch(() => (computedValue.value?.proposals ?? []).filter(proposal => proposal.status === 'auto_applied').map(item => item.id).join(','), async (arg, arg2) => {
  if (arg2 === undefined) {
    for (const proposal of computedValue.value?.proposals ?? []) {
      if (proposal.status === 'auto_applied') {
        set2.add(proposal.id);
      }
    }
    return;
  }
  for (const proposal of computedValue.value?.proposals ?? []) {
    if (proposal.status !== 'auto_applied' || set2.has(proposal.id) || !proposal.target) continue;
    set2.add(proposal.id);
    const target = proposal.target;
    try {
      const value3 = await const_assistant.get(`/threads/${threadId.value}/versions?type=${target.type}&id=${target.id}${target.field ? `&field=${target.field}` : ''}`);
      fn8(target, value3.content);
    } catch {}
  }
});
const value2 = computed(() => {
  const thread = computedValue.value?.thread;
  if (!thread) return t('copilot.title');
  if (thread.title_customized || thread.is_archived) return thread.title;
  const value3 = const_copilotStagePlan[thread.stage_key],
    stage = value3 ? t(value3) : thread.title;
  return thread.episode_number ? t('copilot.stage.withEpisode', {
    stage,
    n: thread.episode_number
  }) : stage;
});
const state4 = ref(false);
const state5 = ref('');
const titleInput = ref(null);
async function handleClick() {
  state5.value = value2.value;
  state4.value = true;
  await nextTick();
  titleInput.value?.select();
}
async function handleBlur() {
  if (!state4.value) return;
  state4.value = false;
  const title = state5.value.trim();
  if (title && title !== value2.value) {
    await fn14({
      title
    });
  }
}
const fn10 = arg => (computedValue.value?.proposals ?? []).filter(proposal => proposal.message_id === arg);
const computedValue3 = computed(() => {
  const live = computedValue.value?.live;
  return live?.phase === 'thinking' ? t('copilot.live.thinking') : live?.phase === 'tool' ? live.tool === 'update_thread_memo' ? t('copilot.live.memo') : t('copilot.live.tool') : live?.phase === 'writing' ? t('copilot.live.writing') : t('copilot.live.starting');
});
const fn11 = arg => fn_De(arg, {
  input: t('copilot.usage.input'),
  cacheHit: t('copilot.usage.cacheHit'),
  cacheWrite: t('copilot.usage.cacheWrite'),
  output: t('copilot.usage.output')
});
function fn12() {
  !isOpen.value || document.visibilityState === 'hidden' || threadId.value && computedValue.value?.thread.unread && value.update(threadId.value, {
    read: true
  }).catch(() => {});
}
watch(() => [computedValue.value?.messages.length, computedValue.value?.messages.at(-1)?.content, computedValue.value?.proposals.length, state.value], async () => {
  await nextTick();
  const value3 = scrollEl.value;
  if (value3) {
    value3.scrollTop = value3.scrollHeight;
  }
});
watch(() => computedValue.value?.thread.unread, arg => {
  if (arg && isOpen.value) {
    fn12();
  }
});
async function fn13(arg) {
  try {
    return await arg();
  } catch (error) {
    showError(error);
    return;
  }
}
async function fn14(arg) {
  if (threadId.value) {
    await fn13(() => value.update(threadId.value, arg));
  }
}
async function send(text) {
  const value3 = threadId.value;
  if (!value3) return false;
  const target = fn7(),
    quote = copilotBridge.state.quote;
  let value4 = false;
  try {
    const draft_hash = await fn9(target);
    await value.send(value3, {
      text,
      target,
      quote,
      draft_hash
    });
    value4 = true;
  } catch (error) {
    if (errorReason(error) === 'AUTH_REQUIRED') {
      showLoginRequired();
    } else {
      showError(error);
    }
  }
  return value4 && value3 === threadId.value && (copilotBridge.state.quote = null), !!value4;
}
async function handleStop() {
  if (threadId.value) {
    await fn13(() => value.stop(threadId.value));
  }
}
async function fn15(busyProposalId, arg, index) {
  const value3 = computedValue.value?.proposals.find(arg2 => arg2.id === busyProposalId);
  if (!(!value3 || copilotBridge.state.busyProposalId)) {
    copilotBridge.state.busyProposalId = busyProposalId;
    try {
      await fn13(async () => {
        const draft_hash = arg === 'apply' ? await fn9(value3.target) : undefined,
          value4 = await value.decide(busyProposalId, arg, {
            index,
            draft_hash
          });
        fn8(value4.target, value4.content);
        if (value4.conflict) {
          toast2.warning(t('copilot.proposal.conflict'));
        }
      });
    } finally {
      copilotBridge.state.busyProposalId = 0;
    }
  }
}
async function fn16(busyProposalId) {
  const value3 = computedValue.value?.proposals.find(arg => arg.id === busyProposalId);
  if (!(!value3 || copilotBridge.state.busyProposalId)) {
    copilotBridge.state.busyProposalId = busyProposalId;
    try {
      await fn13(async () => {
        const value4 = await value.decide(busyProposalId, 'undo', {
          draft_hash: await fn9(value3.target)
        });
        fn8(value4.target, value4.content);
        toast2.success(t('copilot.proposal.undone'));
      });
    } finally {
      copilotBridge.state.busyProposalId = 0;
    }
  }
}
async function rollback(target, version_id) {
  return !!(await fn13(async () => {
    const value3 = await value.rollback(threadId.value, {
      target,
      version_id,
      draft_hash: await fn9(target)
    });
    return fn8(value3.target, value3.content), toast2.success(t('copilot.versions.restored', {
      n: value3.version_no
    })), true;
  }));
}
async function fn17(arg) {
  if (arg.target) {
    if (!copilotBridge.find(arg.target)) {
      const value3 = await copilotBridge.reveal(arg.target);
      if (await nextTick(), !value3 || !copilotBridge.find(arg.target)) {
        toast2.info(t('copilot.proposal.openTarget', {
          label: arg.target_label
        }));
        return;
      }
    }
    copilotBridge.state.focus = {
      proposalId: arg.id,
      tick: copilotBridge.state.focus.tick + 1
    };
    if (isOverlay.value) {
      toggle(false);
    }
  }
}
async function save(items) {
  const value3 = computedValue.value;
  if (value3) {
    try {
      await const_assistant.put(`/projects/${value3.thread.project_id}/memo`, {
        items,
        version: value3.project_memo.version
      });
    } catch (error) {
      throw showError(error), errorReason(error) === 'MEMO_CHANGED' && (await value.refresh(threadId.value).catch(() => {})), error;
    }
    await value.refresh(threadId.value);
  }
}
async function save2(thread_memo) {
  try {
    await value.update(threadId.value, {
      thread_memo
    });
  } catch (error) {
    throw showError(error), error;
  }
}
function fn18(arg) {
  open.value = false;
  arg();
}
async function handleClick2() {
  state.value = '';
  await fn6(true);
  focusTick.value++;
}
async function fn19() {
  const value3 = await fn13(() => const_assistant.get(`/threads/${threadId.value}/history`));
  if (value3) {
    state2.value = value3;
    state.value = 'history';
  }
}
async function fn20(value3) {
  if (await fn13(() => value.refresh(value3))) {
    count++;
    threadId.value = value3;
    state.value = '';
  }
}
async function fn21() {
  await fn14({
    rebuild: true
  });
  toast2.success(t('copilot.rebuilt'));
}
const state6 = reactive({
  open: false,
  kind: 'clear',
  loading: false
});
const message2 = computed(() => {
  const pending_proposal_count = computedValue.value?.thread.pending_proposal_count ?? 0;
  return pending_proposal_count ? t('copilot.confirm.pending', {
    n: pending_proposal_count
  }) : state6.kind === 'delete' ? t('copilot.confirm.deleteMessage') : t('copilot.confirm.clearMessage');
});
function fn22(kind) {
  state6.kind = kind;
  state6.open = true;
}
async function handleConfirm() {
  state6.loading = true;
  await fn13(async () => {
    if (state6.kind === 'clear') {
      await value.clear(threadId.value, true);
    } else {
      await value.remove(threadId.value, true);
      await fn6();
    }
  });
  state6.loading = false;
  state6.open = false;
}
defineExpose({
  toggle
});
</script>

<template>
  <div
    class="cp-dock"
    :class="{ 'is-open': isOpen, 'is-overlay': isOverlay }"
    :style="isOpen &amp;&amp; !isOverlay ? { width: `${state3}px` } : undefined"
    data-testid="copilot-dock"
  >
    <button
      v-if="!isOpen"
      type="button"
      class="cp-rail"
      :title="t('copilot.open')"
      :aria-label="t('copilot.open')"
      data-testid="copilot-open"
      @click="toggle(true)"
    >
      <span class="cp-rail-btn">
        <MessageSquareTextIcon :size="16" :stroke-width="1.75" />
      </span>
      <span v-if="computedValue?.thread.pending_proposal_count" class="cp-rail-badge">{{ computedValue.thread.pending_proposal_count }}</span>
      <span v-else-if="computedValue?.thread.unread" class="cp-rail-dot" />
      <span v-else-if="computedValue?.thread.status === 'streaming'" class="cp-rail-ring" />
    </button>
    <div v-if="isOpen &amp;&amp; isOverlay" class="cp-scrim" @click="toggle(false)" />
    <aside
      v-if="isOpen"
      class="cp-panel"
      :style="isOverlay ? { width: `${state3}px` } : undefined"
      :aria-label="t('copilot.title')"
      data-testid="copilot-panel"
    >
      <div
        v-if="!isOverlay"
        class="cp-resize"
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        :aria-label="t('copilot.resize')"
        @pointerdown="handlePointerdown"
        @keydown.left.prevent="fn3(state3 + 16)"
        v-on:keydown.right.prevent="fn3(state3 - 16)"
      />
      <header class="cp-head">
        <input
          v-if="state4"
          ref_key="titleInput"
          ref="titleInput"
          v-model="state5"
          class="sh-input cp-title-input"
          maxlength="60"
          @keydown.enter.prevent="handleBlur"
          v-on:keydown.esc.prevent="state4 = false"
          @blur="handleBlur"
        >
        <button
          v-else
          type="button"
          class="cp-title"
          :title="t('copilot.menu.rename')"
          :disabled="!computedValue || readonly"
          data-testid="copilot-title"
          @click="handleClick"
        >{{ value2 }}</button>
        <span v-if="computedValue?.thread.auto_apply" class="cp-tag">{{ t('copilot.autoApply') }}</span>
        <button
          type="button"
          class="sh-icon-btn"
          :class="{ 'is-active': state === 'versions' }"
          :title="t('copilot.versions.title')"
          :aria-label="t('copilot.versions.title')"
          :disabled="!computedValue"
          data-testid="copilot-versions-btn"
          @click="state = state === 'versions' ? '' : 'versions'"
        >
          <HistoryIcon :size="16" :stroke-width="1.75" />
        </button>
        <button
          type="button"
          class="sh-icon-btn"
          :title="t('copilot.menu.fresh')"
          :aria-label="t('copilot.menu.fresh')"
          :disabled="!computedValue || disabled"
          data-testid="copilot-fresh"
          @click="handleClick2"
        >
          <SquarePenIcon :size="16" :stroke-width="1.75" />
        </button>
        <AppMenu v-model:open="open" placement="bottom-end" :min-width="200">
          <AppMenuItem
            :selected="!!computedValue?.thread.auto_apply"
            :disabled="readonly"
            data-testid="copilot-auto-apply"
            @click="fn18(() => fn14({ auto_apply: !computedValue?.thread.auto_apply }))"
          >{{ t('copilot.autoApply') }}</AppMenuItem>
          <AppMenuItem data-testid="copilot-history" @click="fn18(fn19)">{{ t('copilot.menu.history') }}</AppMenuItem>
          <AppMenuItem
            :disabled="readonly || disabled || !computedValue?.thread.message_count"
            @click="fn18(fn21)"
          >{{ t('copilot.menu.rebuild') }}</AppMenuItem>
          <AppMenuItem
            :disabled="readonly || disabled || !computedValue?.thread.message_count"
            @click="fn18(() => fn22('clear'))"
          >{{ t('copilot.menu.clear') }}</AppMenuItem>
          <AppMenuItem danger="" :disabled="disabled" @click="fn18(() => fn22('delete'))">{{ t('copilot.menu.delete') }}</AppMenuItem>
          <template #trigger>
            <button
              type="button"
              class="sh-icon-btn"
              :title="t('copilot.menu.more')"
              :aria-label="t('copilot.menu.more')"
              :disabled="!computedValue"
              data-testid="copilot-menu"
            >
              <EllipsisIcon :size="16" :stroke-width="1.75" />
            </button>
          </template>
        </AppMenu>
        <button
          type="button"
          class="sh-icon-btn"
          :title="t('copilot.close')"
          :aria-label="t('copilot.close')"
          data-testid="copilot-close"
          @click="toggle(false)"
        >
          <PanelRightCloseIcon :size="16" :stroke-width="1.75" />
        </button>
      </header>
      <p v-if="message" class="cp-error" role="alert">{{ message }}</p>
      <p v-else-if="!computedValue" class="cp-loading">{{ t('common.loading') }}</p>
      <CopilotVersions
        v-else-if="state === 'versions'"
        :thread-id="threadId"
        :initial-target="fn7()"
        :readonly="readonly"
        :rollback="rollback"
        @close="state = ''"
      />
      <template v-else-if="state === 'history'">
        <header class="cp-drawer-head">
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.back')"
            :aria-label="t('common.back')"
            @click="state = ''"
          >
            <ArrowLeftIcon :size="16" :stroke-width="1.75" />
          </button>
          <span class="cp-drawer-title">{{ t('copilot.menu.history') }}</span>
        </header>
        <ul class="cp-history sh-scroll">
          <li v-for="item in state2" :key="item.id">
            <button
              type="button"
              class="cp-history-row"
              :class="{ 'is-current': item.id === threadId }"
              @click="fn20(item.id)"
            >
              <span class="cp-history-title">{{ item.title }}</span>
              <span class="cp-history-meta">{{ item.is_archived ? t('copilot.history.archived') : t('copilot.history.active') }} · {{ t('copilot.history.messages', { n: item.message_count }) }}</span>
            </button>
          </li>
        </ul>
      </template>
      <template v-else>
        <section class="cp-memos" :class="{ 'is-open': ariaExpanded }">
          <button
            type="button"
            class="cp-memos-bar"
            :aria-expanded="ariaExpanded"
            data-testid="copilot-memos"
            @click="ariaExpanded = !ariaExpanded"
          >
            <PinIcon :size="14" :stroke-width="1.75" />
            <span class="cp-memos-text">{{ t('copilot.memo.bar', { project: computedValue.project_memo.items.length, stage: computedValue.thread.thread_memo.length }) }}</span>
            <ChevronDownIcon :size="14" :stroke-width="1.75" class="cp-memos-caret" />
          </button>
          <div v-if="ariaExpanded" class="cp-memos-body sh-scroll">
            <CopilotMemoEditor
              scope="project"
              :title="t('copilot.memo.project')"
              :hint="t('copilot.memo.projectHint')"
              :placeholder="t('copilot.memo.projectPlaceholder')"
              :items="computedValue.project_memo.items"
              :save="save"
            />
            <CopilotMemoEditor
              scope="thread"
              :title="t('copilot.memo.stage')"
              :hint="t('copilot.memo.stageHint')"
              :placeholder="t('copilot.memo.stagePlaceholder')"
              :items="computedValue.thread.thread_memo"
              :readonly="readonly"
              :save="save2"
            />
          </div>
        </section>
        <div v-if="readonly" class="cp-banner">
          <span>{{ t('copilot.history.readonly') }}</span>
          <button type="button" class="sh-btn sh-btn-sm sh-btn-ghost" @click="fn6()">{{ t('copilot.history.backToActive') }}</button>
        </div>
        <div ref_key="scrollEl" ref="scrollEl" class="cp-messages sh-scroll" data-testid="copilot-messages">
          <p v-if="!computedValue.messages.length" class="cp-empty">{{ t('copilot.empty') }}</p>
          <template v-for="message3 in computedValue.messages" :key="message3.id">
            <p v-if="message3.role === 'tool'" class="cp-event">{{ message3.content }}</p>
            <div v-else-if="message3.role === 'user'" class="cp-msg cp-msg-user" data-testid="copilot-msg-user">
              <blockquote v-if="message3.quote?.text" class="cp-msg-quote">{{ message3.quote.text }}</blockquote>
              <div class="cp-bubble">{{ message3.content }}</div>
            </div>
            <div v-else class="cp-msg cp-msg-assistant" data-testid="copilot-msg-assistant">
              <div v-if="message3.content" class="cp-prose">{{ message3.content }}</div>
              <p v-if="message3.status === 'streaming'" class="cp-live" data-testid="copilot-live"><span class="cp-live-ring" />{{ computedValue3 }}</p>
              <CopilotProposalCard
                v-for="proposal in fn10(message3.id)"
                :key="proposal.id"
                :proposal="proposal"
                :busy="copilotBridge.state.busyProposalId !== 0"
                :readonly="readonly"
                @decide="fn15(proposal.id, $event)"
                @undo="fn16(proposal.id)"
                @locate="fn17(proposal)"
              />
              <p v-if="message3.status === 'aborted'" class="cp-note">{{ t('copilot.aborted') }}</p>
              <p v-if="message3.error" class="cp-error" role="alert">{{ message3.error }}</p>
              <p
                v-if="message3.usage &amp;&amp; message3.status !== 'streaming'"
                class="cp-usage"
                data-testid="copilot-usage"
              >{{ fn11(message3.usage) }}</p>
            </div>
          </template>
        </div>
        <footer v-if="!readonly" class="cp-foot">
          <CopilotComposer
            :models="models"
            :model="computedValue.thread.model"
            :effort="computedValue.thread.reasoning_effort"
            :running="disabled"
            :has-history="computedValue.thread.message_count > 0"
            :quote="copilotBridge.state.quote"
            :send="send"
            :focus-tick="focusTick"
            @clear-quote="copilotBridge.state.quote = null"
            @stop="handleStop"
            @model="fn14({ model: $event })"
            @effort="fn14({ reasoning_effort: $event })"
          />
        </footer>
      </template>
    </aside>
    <ConfirmDialog
      :open="state6.open"
      :title="state6.kind === 'delete' ? t('copilot.confirm.deleteTitle') : t('copilot.confirm.clearTitle')"
      :message="message2"
      :confirm-text="state6.kind === 'delete' ? t('copilot.menu.delete') : t('copilot.menu.clear')"
      :loading="state6.loading"
      @confirm="handleConfirm"
      @cancel="state6.open = false"
    />
  </div>
</template>

<style scoped>
.cp-dock {
  background: var(--sh-bg-page);
  border-left: 1px solid var(--border);
  display: flex;
  flex: none;
  min-height: 0;
  position: relative;
  width: 44px;
}

.cp-dock.is-open.is-overlay {
  border-left: none;
  width: 0;
}

.cp-rail {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0 0;
  position: relative;
  width: 44px;
}

.cp-rail-btn {
  background: var(--sh-bg-page);
  border: 1px solid var(--border-strong);
  border-radius: var(--sh-radius-sm);
  display: grid;
  height: var(--sh-btn-h-sm,28px);
  place-items: center;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
  width: var(--sh-btn-h-sm,28px);
}

.cp-rail:hover .cp-rail-btn {
  background: var(--accent-bg);
  border-color: var(--text-3);
}

.cp-rail:focus-visible {
  outline: none;
}

.cp-rail:focus-visible .cp-rail-btn {
  box-shadow: 0 0 0 2px var(--button-focus);
}

.cp-rail-dot {
  background: var(--text-1);
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.cp-rail-badge {
  background: var(--text-1);
  border-radius: var(--sh-radius-pill);
  color: var(--sh-bg-page);
  font: 600 10px/16px var(--font-body);
  font-variant-numeric: tabular-nums;
  height: 16px;
  min-width: 16px;
  padding: 0 4px;
}

.cp-live-ring,
.cp-rail-ring {
  animation: cp-spin .9s linear infinite;
  border: 1.5px solid var(--border-strong);
  border-radius: 50%;
  border-top-color: var(--text-1);
  height: 10px;
  width: 10px;
}

@keyframes cp-spin {
  to {
    transform: rotate(1turn);
  }
}

.cp-scrim {
  background: var(--scrim);
  inset: 0;
  opacity: .4;
  position: fixed;
  z-index: 39;
}

.cp-panel {
  animation: cp-panel-in var(--sh-dur-panel,.16s) var(--sh-ease);
  background: var(--sh-bg-page);
  color: var(--text-1);
  display: flex;
  flex: 1;
  flex-direction: column;
  font-size: var(--sh-font-body);
  min-height: 0;
  min-width: 0;
  position: relative;
}

@keyframes cp-panel-in {
  0% {
    opacity: 0;
    transform: translate(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.cp-scrim {
  animation: cp-scrim-in var(--sh-dur-panel,.16s) var(--sh-ease);
}

@keyframes cp-scrim-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: .4;
  }
}

.cp-dock.is-overlay .cp-panel {
  border-left: 1px solid var(--border);
  bottom: 0;
  box-shadow: var(--sh-shadow-float);
  flex: none;
  max-width: calc(100vw - 24px);
  position: absolute;
  right: 0;
  top: 0;
  z-index: 40;
}

.cp-resize {
  bottom: 0;
  cursor: ew-resize;
  left: -3px;
  position: absolute;
  top: 0;
  touch-action: none;
  width: 6px;
  z-index: 2;
}

.cp-resize:focus-visible,
.cp-resize:hover {
  background: var(--border-strong);
  outline: none;
}

.cp-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 2px;
  height: 40px;
  padding: 0 6px 0 12px;
}

.cp-title {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-1);
  cursor: text;
  flex: 1;
  font: 600 var(--sh-font-sub)/1.4 var(--font-body);
  min-width: 0;
  overflow: hidden;
  padding: 4px 0;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-title:disabled {
  cursor: default;
}

.cp-title-input {
  flex: 1;
  font-size: var(--sh-font-sub);
  height: var(--sh-btn-h-sm);
  min-width: 0;
}

.cp-tag {
  border: 1px solid var(--border-strong);
  border-radius: var(--sh-radius-pill);
  color: var(--text-2);
  font: 500 11px/18px var(--font-body);
  height: 20px;
  margin-right: 4px;
  padding: 0 8px;
  white-space: nowrap;
}

.cp-drawer-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 6px;
  height: 40px;
  padding: 0 8px;
}

.cp-drawer-title {
  font-size: var(--sh-font-sub);
  font-weight: 600;
}

.cp-memos {
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  max-height: 55%;
  min-height: 0;
}

.cp-memos-bar {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font: 400 var(--sh-font-xs)/1 var(--font-body);
  gap: 6px;
  height: var(--sh-row-h);
  padding: 0 12px;
  text-align: left;
  width: 100%;
}

.cp-memos-bar:hover {
  background: var(--accent-bg);
  color: var(--text-1);
}

.cp-memos-text {
  flex: 1;
  font-variant-numeric: tabular-nums;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-memos-caret {
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.cp-memos.is-open .cp-memos-caret {
  transform: rotate(180deg);
}

.cp-memos-body {
  display: grid;
  gap: 16px;
  overflow-y: auto;
  padding: 8px 12px 14px;
}

.cp-banner {
  align-items: center;
  border-bottom: 1px solid var(--border);
  color: var(--text-2);
  display: flex;
  font-size: var(--sh-font-xs);
  gap: 8px;
  justify-content: space-between;
  padding: 6px 8px 6px 12px;
}

.cp-messages {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 14px 8px;
}

.cp-empty,
.cp-loading {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
  line-height: 1.7;
  margin: 0;
  padding: 16px 14px;
}

.cp-messages .cp-empty {
  padding: 8px 0;
}

.cp-event {
  color: var(--text-3);
  font-size: 11px;
  margin: 0;
  text-align: center;
}

.cp-msg {
  min-width: 0;
}

.cp-msg-user {
  align-self: flex-end;
  display: grid;
  gap: 6px;
  justify-items: end;
  max-width: 88%;
}

.cp-bubble {
  background: var(--accent-bg);
  border-radius: var(--sh-radius-md);
  line-height: 1.6;
  overflow-wrap: anywhere;
  padding: 8px 12px;
  white-space: pre-wrap;
}

.cp-msg-quote {
  border-left: 2px solid var(--border-strong);
  color: var(--text-3);
  display: -webkit-box;
  font-size: var(--sh-font-xs);
  -webkit-line-clamp: 3;
  line-height: 1.6;
  margin: 0;
  padding: 2px 0 2px 10px;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cp-msg-quote,
.cp-prose {
  font-family: var(--font-content);
  overflow-wrap: anywhere;
}

.cp-prose {
  line-height: 1.8;
  white-space: pre-wrap;
}

.cp-live {
  align-items: center;
  display: flex;
  gap: 8px;
}

.cp-live,
.cp-note {
  color: var(--text-3);
}

.cp-error,
.cp-live,
.cp-note {
  font-size: var(--sh-font-xs);
  margin: 6px 0 0;
}

.cp-error {
  color: var(--error);
  line-height: 1.6;
}

.cp-panel>.cp-error {
  padding: 12px 14px;
}

.cp-usage {
  color: var(--text-3);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
  margin: 6px 0 0;
}

.cp-foot {
  flex-shrink: 0;
  padding: 8px 12px 12px;
}

.cp-history {
  align-content: start;
  flex: 1;
  list-style: none;
  margin: 0;
  min-height: 0;
  overflow-y: auto;
}

.cp-history,
.cp-history-row {
  display: grid;
  gap: 2px;
  padding: 8px;
}

.cp-history-row {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: inherit;
  cursor: pointer;
  text-align: left;
  width: 100%;
}

.cp-history-row.is-current,
.cp-history-row:hover {
  background: var(--accent-bg);
}

.cp-history-title {
  color: var(--text-1);
  font-size: var(--sh-font-sub);
}

.cp-history-meta {
  color: var(--text-3);
  font-size: 11px;
}

:global(html.lite) {
  transition: none;
}

:global(html.lite) {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .cp-panel,
  .cp-scrim {
    animation: none;
  }
}
</style>
