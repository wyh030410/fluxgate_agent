<script lang="ts">
import { BotIcon, CheckIcon, ChevronRightIcon, ClipboardListIcon, CopyIcon, FilePenIcon, FilePlusIcon, FileSymlinkIcon, FileTextIcon, FolderSearchIcon, GlobeIcon, ListTodoIcon, MessagesSquareIcon, MessageCircleQuestionIcon, PlugIcon, SearchIcon, SquareTerminalIcon, WrenchIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, ref, unref, useId, useSlots, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_D2e, fn_L2e } from "@/shared/lib/crossSession.js";
import { fn_M2e, fn_N2e } from "@/shared/lib/toolSummaries.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_SW } from "@/shared/lib/desktopStatus.js";
import { deniedReason } from "@/workbench/lib/denials.js";
import { guardReason } from "@/workbench/lib/guardReasons.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { const_sd } from "@/ssh/lib/workbenchUiState.js";
import RunInBackgroundButton from "@/workbench/RunInBackgroundButton.vue";
import { SUBAGENTS, agentActivity } from "@/workbench/lib/engineMessages.js";
import { FIND_TARGET, TOOL_RESULT_SHOWN, shownResult } from "@/workbench/lib/findInTranscript.js";
import WorkbenchDiffLines from "@/workbench/WorkbenchDiffLines.vue";
import WorkbenchToolImages from "@/workbench/WorkbenchToolImages.vue";
import { const_td, fn_Wa, fn_ea, fn_ed } from "@/workbench/lib/fileMenu.js";

function fn_Xy(arg) {
  const value = fn_ed(arg);
  return value ? `${value.getUTCFullYear()}-${fn_ea(value.getUTCMonth() + 1)}-${fn_ea(value.getUTCDate())} ${fn_Wa(arg)}` : '';
}
function fn_Jy(arg, arg2) {
  const value = Date.parse(arg);
  return Number.isFinite(value) && arg2 !== null && Number.isFinite(arg2) ? new Date(value + arg2 * 1000).toISOString() : null;
}
function fn_Zy(arg) {
  const value = Math.max(0, Math.round(arg));
  return {
    minutes: Math.floor(value / 60),
    seconds: value % 60
  };
}
const const_mi = TOOL_RESULT_SHOWN;
</script>

<script setup lang="ts">
const props = defineProps({
  item: {},
  defaultExpanded: {
    type: Boolean,
    default: false
  },
  childCount: {
    default: 0
  },
  approval: {
    default: null
  },
  approvalExpired: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['copy']);
const slots = useSlots();
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const id = useId();
const value = {
  read: FileTextIcon,
  list: FolderSearchIcon,
  edit: FilePenIcon,
  write: FilePlusIcon,
  command: SquareTerminalIcon,
  search: SearchIcon,
  fetch: GlobeIcon,
  websearch: GlobeIcon,
  task: BotIcon,
  todo: ListTodoIcon,
  question: MessageCircleQuestionIcon,
  plan: ClipboardListIcon,
  mcp: PlugIcon,
  other: WrenchIcon
};
const value2 = inject(const_sd, null);
const path = computed(() => ['read', 'edit', 'write'].includes(computedValue.value.kind) ? computedValue.value.title : '');
const value3 = inject(const_td, null);
function fn(arg) {
  if (!value3 || !path.value) return;
  const value5 = arg.currentTarget?.getBoundingClientRect?.(),
    value6 = arg,
    value7 = arg.type === 'contextmenu' && typeof value6.clientX == 'number' && (value6.clientX !== 0 || value6.clientY !== 0);
  value3({
    path: path.value,
    source: 'chat',
    x: value7 ? value6.clientX : value5?.left ?? 8,
    y: value7 ? value6.clientY : value5?.bottom ?? 8
  });
}
function handleContextmenu(arg) {
  !value3 || !path.value || (arg.preventDefault(), arg.stopPropagation(), fn(arg));
}
function handleKeydown(arg) {
  if (arg.key === 'ContextMenu' || arg.key === 'F10' && arg.shiftKey) {
    arg.preventDefault();
    arg.stopPropagation();
    fn(arg);
  }
}
const subagents = inject(SUBAGENTS, null);
const activity = computed(() => computedValue.value.kind === 'task' ? agentActivity(subagents?.byToolUseId.value.get(props.item.id), t) : '');
const canOpenAgent = computed(() => computedValue.value.kind === 'task' && !!subagents?.canOpen(props.item.id));
const state2 = ref(null);
const ariaExpanded = computed(() => state2.value ?? props.defaultExpanded);
const findTarget = inject(FIND_TARGET, null);
watch(() => findTarget?.value?.open && findTarget.value.id === props.item.id, found => {
  if (found) state2.value = true;
}, {
  immediate: true
});
const open = ref(true);
const open2 = ref(true);
const state3 = ref(false);
const state4 = ref(null);
let value4 = null;
const computedValue = computed(() => fn_L2e(props.item));
const computedValue2 = computed(() => computedValue.value.pageVerb === "sendFile" ? FileTextIcon : computedValue.value.pageVerb ? GlobeIcon : value[computedValue.value.kind]);
const computedValue3 = computed(() => fn_D2e(props.item.status));
const computedValue4 = computed(() => props.item.status === 'running' || props.item.status === 'pending_input');
const computedValue5 = computed(() => {
  if (computedValue.value.collabVerb) return t(`workbenchChat.tool.collab.${computedValue.value.collabVerb}`);
  const running = computedValue3.value ? 'active' : 'done';
  if (computedValue.value.pageVerb) return t(`workbenchChat.tool.page.${computedValue.value.pageVerb}.${running}`);
  const kind = computedValue.value.kind;
  return kind === 'mcp' || kind === 'other' ? computedValue.value.name : t(`workbenchChat.tool.verb.${kind}.${running}`);
});
const computedValue6 = computed(() => computedValue.value.kind === 'command' || computedValue.value.collabVerb ? '' : computedValue.value.secondary);
const dataStatus = computed(() => {
  const approval2 = props.approval;
  return approval2 ? props.approvalExpired && approval2.status === 'pending' ? 'expired' : approval2.status === 'denied' || approval2.status === 'cancelled' || approval2.status === 'allowed' ? approval2.status : null : null;
});
const computedValue7 = computed(() => {
  if (dataStatus.value === 'expired') return 'muted';
  switch (props.item.status) {
    case 'running':
    case 'pending_input':
      return 'running';
    case 'waiting_approval':
      return 'warn';
    case 'error':
      return 'error';
    case 'denied':
    case 'interrupted':
      return 'muted';
    default:
      return null;
  }
});
const computedValue8 = computed(() => dataStatus.value === 'expired' ? t('workbenchChat.tool.status.expired') : dataStatus.value === 'denied' || props.item.status === 'denied' ? t('workbenchChat.tool.status.denied') : dataStatus.value === 'cancelled' && props.item.status === 'interrupted' ? t('workbenchPerm.approvalStatuses.cancelled') : ['waiting_approval', 'error', 'denied', 'interrupted'].includes(props.item.status) ? t(`workbenchChat.tool.status.${props.item.status}`) : '');
const computedValue9 = computed(() => {
  const risk = props.approval?.risk;
  return risk === 'outside_workspace' ? t('workbenchPerm.outsideWorkspaceRisk') : risk === 'dangerous' ? t('workbenchPerm.dangerousRisk') : '';
});
const computedValue10 = computed(() => guardReason(props.approval?.decisionReason, t) ?? (props.approval?.decisionReason?.trim() || ''));
const computedValue11 = computed(() => dataStatus.value === 'expired' ? t('workbenchChat.tool.status.expired') : dataStatus.value === 'denied' ? t('workbenchChat.tool.status.denied') : dataStatus.value === 'cancelled' ? t('workbenchPerm.approvalStatuses.cancelled') : '');
const comment = computed(() => props.approval?.status === 'allowed' || props.approval?.status === 'denied' ? props.approval.message?.trim() || '' : '');
const computedValue12 = computed(() => !!(computedValue10.value || computedValue9.value || computedValue11.value || comment.value));
function fn2(arg) {
  const value5 = fn_Zy(arg);
  return value5.minutes > 0 ? t('workbenchChat.duration.minutes', {
    m: value5.minutes,
    s: value5.seconds
  }) : t('workbenchChat.duration.seconds', {
    n: value5.seconds
  });
}
const duration = computed(() => props.item.elapsedSeconds === null ? '' : fn2(props.item.elapsedSeconds));
const computedValue13 = computed(() => fn_M2e(props.item));
const computedValue14 = computed(() => {
  if (computedValue13.value.type !== 'diff') return null;
  let added = 0,
    removed = 0;
  for (const hunk of computedValue13.value.hunks) for (const line of hunk.lines) {
    if (line.type === 'add') {
      added += 1;
    } else {
      if (line.type === 'remove') {
        removed += 1;
      }
    }
  }
  return {
    added,
    removed
  };
});
const contentLines = computed(() => {
  const lines = computedValue13.value.text.split(/\r?\n/);
  if (lines.length > 1 && !lines.at(-1)) lines.pop();
  return lines.map((text, index) => ({
    type: 'same',
    text,
    newLine: index + 1
  }));
});
const computedValue15 = computed(() => fn_N2e(props.item));
const computedValue16 = computed(() => props.item.result);
const resultText = computed(() => shownResult(computedValue16.value));
const computedValue17 = computed(() => resultText.value.length > const_mi);
const computedValue18 = computed(() => {
  const content = resultText.value;
  return computedValue17.value && !state3.value ? `${content.slice(0, const_mi)}\u2026` : content;
});
// WebFetch asks api.anthropic.com about a host name first. Where that address cannot be reached every fetch fails.
const domainCheckFailed = computed(() => computedValue.value.kind === 'fetch' && computedValue16.value?.isError === true && /^\W*(?:<\w+>)?(?:Error: )?Unable to verify if domain /i.test(computedValue16.value.content));
const isTerminal = computed(() => computedValue.value.kind === 'command');
const computedValue19 = computed(() => {
  switch (computedValue13.value.type) {
    case 'command':
      return t('workbenchChat.tool.command');
    case 'diff':
      return t('workbenchChat.tool.changes');
    case 'content':
      return t('workbenchChat.tool.content');
    default:
      return t('workbenchChat.tool.parameters');
  }
});
const time = computed(() => fn_Wa(props.item.ts));
const computedValue20 = computed(() => computedValue3.value ? null : fn_Jy(props.item.ts, props.item.elapsedSeconds));
const time2 = computed(() => computedValue20.value ? fn_Wa(computedValue20.value) : '');
const text = computed(() => fn_Xy(props.item.ts));
function handleClick() {
  state2.value = !ariaExpanded.value;
}
async function fn3(value5, arg, arg2) {
  if (!arg) return;
  emit('copy', arg);
  await fn_SW(arg);
  state4.value = value5;
  if (value4) {
    clearTimeout(value4);
  }
  value4 = setTimeout(() => {
    state4.value = null;
  }, 1500);
  const currentTarget = arg2?.currentTarget;
  if (currentTarget && typeof currentTarget.getBoundingClientRect == 'function') {
    anchoredToast.show(currentTarget, t('workbenchChat.tool.copied'), {
      duration: 1500
    });
  }
}
onBeforeUnmount(() => {
  if (value4) {
    clearTimeout(value4);
  }
});
</script>

<template>
  <article
    class="wb-tool"
    :data-find-id="item.id"
    :class="[`is-${item.status}`, { 'is-open': ariaExpanded }]"
    :data-tool-kind="computedValue.kind"
    data-testid="workbench-tool-card"
  >
    <button
      type="button"
      class="wb-tool__summary"
      :aria-expanded="ariaExpanded"
      :aria-controls="ariaExpanded ? id : undefined"
      :title="computedValue.title || undefined"
      data-testid="workbench-tool-summary"
      @click="handleClick"
      @contextmenu="handleContextmenu"
    >
      <component :is="computedValue2" class="wb-tool__icon" :size="14" :stroke-width="1.75" aria-hidden="true" />
      <span class="wb-tool__verb">{{ computedValue5 }}</span>
      <span
        v-if="computedValue.primary"
        class="wb-tool__arg"
        :class="{ 'is-description': computedValue.hasDescription }"
        data-find=""
        data-testid="workbench-tool-primary"
      >{{ computedValue.primary }}</span>
      <span v-if="computedValue6" class="wb-tool__secondary">{{ computedValue6 }}</span>
      <span v-if="childCount > 0" class="wb-tool__steps">{{ t('workbenchChat.tool.steps', { n: childCount }, childCount) }}</span>
      <span v-if="activity" class="wb-tool__activity" data-testid="workbench-tool-activity">{{ activity }}</span>
      <span v-if="computedValue7" class="wb-tool__dot" :class="`is-${computedValue7}`" aria-hidden="true" />
      <span v-if="computedValue8" class="wb-tool__state">{{ computedValue8 }}</span>
      <span v-if="duration" class="wb-tool__elapsed">{{ duration }}</span>
      <ChevronRightIcon class="wb-tool__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
    </button>
    <RunInBackgroundButton v-if="computedValue4" :item="item" />
    <span v-if="computedValue4" class="sr-only" role="status">{{ computedValue5 }} {{ computedValue.primary }}</span>
    <div v-if="ariaExpanded" :id="id" class="wb-tool__details" data-testid="workbench-tool-details">
      <WbButton
        v-if="canOpenAgent"
        variant="outline"
        size="xs"
        class="wb-tool__agent"
        data-testid="workbench-tool-open-agent"
        @click="subagents.open(item.id)"
      ><MessagesSquareIcon :size="13" :stroke-width="1.75" aria-hidden="true" />{{ t('workbenchMsg.agent.open') }}</WbButton>
      <WbTooltip v-if="value2 &amp;&amp; path" :text="path">
        <button
          type="button"
          class="wb-tool__open"
          data-testid="workbench-tool-open-path"
          @click="value2(path)"
          @contextmenu.prevent.stop="fn($event)"
          @keydown="handleKeydown"
        >
          <FileSymlinkIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ path }}</span>
        </button>
      </WbTooltip>
      <WbCollapsible
        v-if="computedValue13.type !== 'none'"
        v-model:open="open"
        class="wb-tool__section"
        data-testid="workbench-tool-params"
      >
        <template #trigger="{ open: open3, toggle, panelId }">
          <header class="wb-tool__section-head">
            <button
              type="button"
              class="wb-tool__section-toggle"
              :aria-expanded="open3"
              :aria-controls="panelId"
              @click="toggle"
            >
              <ChevronRightIcon
                class="wb-tool__subchevron"
                :class="{ 'is-open': open3 }"
                :size="12"
                :stroke-width="1.85"
                aria-hidden="true"
              />
              <h4>{{ computedValue19 }}</h4>
            </button>
            <span v-if="computedValue14" class="wb-tool__diff-badges">
              <WbBadge v-if="computedValue14.added" variant="success" class="is-diff-add">+{{ computedValue14.added }}</WbBadge>
              <WbBadge v-if="computedValue14.removed" variant="danger" class="is-diff-remove">-{{ computedValue14.removed }}</WbBadge>
            </span>
            <WbTooltip
              :text="state4 === 'params' ? t('workbenchChat.tool.copied') : t('workbenchChat.tool.copyParameters')"
            >
              <WbButton
                variant="ghost"
                size="icon-xs"
                class="wb-tool__copy"
                :aria-label="t('workbenchChat.tool.copyParameters')"
                data-testid="workbench-tool-copy-params"
                @click="fn3('params', computedValue15, $event)"
              >
                <CheckIcon v-if="state4 === 'params'" :size="14" :stroke-width="1.75" aria-hidden="true" />
                <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
              </WbButton>
            </WbTooltip>
          </header>
        </template>
        <template v-if="computedValue13.type === 'command'">
          <p v-if="computedValue13.description" class="wb-tool__note">{{ computedValue13.description }}</p>
          <pre class="wb-tool__block is-terminal" data-testid="workbench-tool-command"><span class="wb-tool__prompt" aria-hidden="true">$ </span><span data-find="">{{ computedValue13.command }}</span></pre>
        </template>
        <template v-else-if="computedValue13.type === 'diff'">
          <p
            v-if="computedValue13.path &amp;&amp; !(value2 &amp;&amp; path)"
            class="wb-tool__path"
            :title="computedValue13.path"
          >{{ computedValue13.path }}</p>
          <div
            v-for="(hunk, index) in computedValue13.hunks"
            :key="index"
            class="wb-tool__diff"
            data-testid="workbench-tool-diff"
          >
            <p v-if="hunk.replaceAll" class="wb-tool__note">{{ t('workbenchChat.tool.replaceAll') }}</p>
            <WorkbenchDiffLines class="wb-tool__block is-diff" :lines="hunk.lines" :path="computedValue13.path" data-find="" />
          </div>
        </template>
        <template v-else-if="computedValue13.type === 'content'">
          <p
            v-if="computedValue13.path &amp;&amp; !(value2 &amp;&amp; path)"
            class="wb-tool__path"
            :title="computedValue13.path"
          >{{ computedValue13.path }}</p>
          <WorkbenchDiffLines class="wb-tool__block is-diff" :lines="contentLines" :path="computedValue13.path" data-find="" data-testid="workbench-tool-content" />
        </template>
        <dl v-else-if="computedValue13.type === 'fields'" class="wb-tool__fields">
          <template v-for="field in computedValue13.fields" :key="field.key">
            <dt>{{ field.key }}</dt>
            <dd :class="{ 'is-block': field.block }" data-find="">{{ field.value }}</dd>
          </template>
        </dl>
      </WbCollapsible>
      <WbCollapsible
        v-if="computedValue16"
        v-model:open="open2"
        class="wb-tool__section"
        :class="{ 'is-error': computedValue16.isError }"
        data-testid="workbench-tool-result"
      >
        <template #trigger="{ open: open3, toggle, panelId }">
          <header class="wb-tool__section-head">
            <button
              type="button"
              class="wb-tool__section-toggle"
              :aria-expanded="open3"
              :aria-controls="panelId"
              @click="toggle"
            >
              <ChevronRightIcon
                class="wb-tool__subchevron"
                :class="{ 'is-open': open3 }"
                :size="12"
                :stroke-width="1.85"
                aria-hidden="true"
              />
              <h4>{{ computedValue16.isError ? t('workbenchChat.tool.error') : isTerminal ? t('workbenchChat.tool.output') : t('workbenchChat.tool.result') }}</h4>
            </button>
            <WbTooltip
              :text="state4 === 'output' ? t('workbenchChat.tool.copied') : t('workbenchChat.tool.copyOutput')"
            >
              <WbButton
                variant="ghost"
                size="icon-xs"
                class="wb-tool__copy"
                :aria-label="t('workbenchChat.tool.copyOutput')"
                data-testid="workbench-tool-copy-output"
                @click="fn3('output', computedValue16.content, $event)"
              >
                <CheckIcon v-if="state4 === 'output'" :size="14" :stroke-width="1.75" aria-hidden="true" />
                <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
              </WbButton>
            </WbTooltip>
          </header>
        </template>
        <WorkbenchToolImages v-if="computedValue16.images?.length" :images="computedValue16.images" />
        <pre
          v-if="computedValue18 || !computedValue16.images?.length"
          class="wb-tool__block"
          data-find=""
          :class="{ 'is-terminal': isTerminal, 'is-error': computedValue16.isError }"
          data-testid="workbench-tool-output"
        >{{ computedValue18 }}</pre>
        <WbButton
          v-if="computedValue17 &amp;&amp; !state3"
          variant="ghost"
          size="xs"
          class="wb-tool__more"
          data-testid="workbench-tool-show-all"
          @click="state3 = true"
        >{{ t('workbenchChat.tool.showAll') }}</WbButton>
        <p v-if="domainCheckFailed" class="wb-tool__note" data-testid="workbench-tool-webfetch-hint">
          {{ t('workbenchShellParts.webFetch.hint') }}
          <WbButton
            variant="outline"
            size="xs"
            data-testid="workbench-tool-webfetch-settings"
            @click="openSettings('wb-desktop')"
          >{{ t('workbenchShellParts.webFetch.open') }}</WbButton>
        </p>
        <p v-if="computedValue16.truncated" class="wb-tool__note" data-testid="workbench-tool-truncated">{{ t('workbenchChat.tool.truncated') }}</p>
      </WbCollapsible>
      <section v-if="item.denial" class="wb-tool__section" data-testid="workbench-tool-denial">
        <p class="wb-tool__note">{{ deniedReason(item.denial, t) }}</p>
      </section>
      <section
        v-if="computedValue12"
        class="wb-tool__section wb-tool__approval"
        data-testid="workbench-tool-approval"
      >
        <header class="wb-tool__section-head">
          <h4>{{ t('workbenchChat.tool.approvalNote') }}</h4>
          <span
            v-if="computedValue11"
            class="wb-tool__approval-badge"
            :data-status="dataStatus"
            data-testid="workbench-tool-approval-status"
          >{{ computedValue11 }}</span>
        </header>
        <p v-if="computedValue9" class="wb-tool__approval-risk" data-testid="workbench-tool-approval-risk">{{ computedValue9 }}</p>
        <p v-if="computedValue10" class="wb-tool__note" data-testid="workbench-tool-approval-reason">{{ computedValue10 }}</p>
        <p v-if="comment" class="wb-tool__note" data-testid="workbench-tool-approval-comment">{{ t('workbenchApproval.yourComment', { text: comment }) }}</p>
      </section>
      <p
        v-if="computedValue13.type === 'none' &amp;&amp; !computedValue16 &amp;&amp; !computedValue12"
        class="wb-tool__note"
      >{{ item.status === 'pending_input' ? t('workbenchChat.tool.preparing') : t('workbenchChat.tool.empty') }}</p>
      <WbTooltip :text="text">
        <p class="wb-tool__meta" data-testid="workbench-tool-meta">
          <span v-if="time">{{ t('workbenchChat.tool.startedAt', { time: time }) }}</span>
          <span v-if="time2">{{ t('workbenchChat.tool.finishedAt', { time: time2 }) }}</span>
          <span v-if="duration">{{ t('workbenchChat.tool.elapsed', { duration: duration }) }}</span>
        </p>
      </WbTooltip>
    </div>
    <div
      v-if="ariaExpanded &amp;&amp; slots.children"
      class="wb-tool__children"
      data-testid="workbench-tool-children"
    >
      <slot name="children" />
    </div>
  </article>
</template>

<style scoped>
.wb-tool {
  color: var(--wb-fg-2);
  min-width: 0;
}

.wb-tool__summary {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: inherit;
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 6px;
  margin-left: -6px;
  max-width: 100%;
  min-height: 26px;
  padding: 2px 6px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-tool__summary:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wb-tool__summary:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-tool__icon {
  color: var(--wb-fg-3);
  flex: none;
}

.wb-tool__verb {
  flex: none;
  white-space: nowrap;
}

.wb-tool__arg {
  color: var(--wb-fg-1);
  font: 13.5px/1.4 var(--font-mono);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-tool__activity {
  color: var(--wb-fg-3);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-tool__agent {
  gap: 6px;
  justify-self: start;
}

.wb-tool__arg.is-description {
  font-family: var(--font-body);
  font-size: var(--wb-text-sm,13px);
}

.wb-tool__elapsed,
.wb-tool__secondary,
.wb-tool__steps {
  color: var(--wb-fg-3);
  flex: none;
  font-size: var(--wb-text-xs,12px);
  white-space: nowrap;
}

.wb-tool__elapsed {
  font-variant-numeric: tabular-nums;
}

.wb-tool__state {
  flex: none;
  font-size: var(--wb-text-xs,12px);
  white-space: nowrap;
}

.wb-tool.is-error .wb-tool__state {
  color: var(--wb-danger-fg);
}

.wb-tool.is-waiting_approval .wb-tool__state {
  color: var(--wb-warning-fg);
}

.wb-tool__dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  flex: none;
  height: 6px;
  width: 6px;
}

.wb-tool__dot.is-running {
  animation: wb-tool-pulse 1s var(--wb-ease-out) infinite alternate;
  background: var(--wb-info);
}

.wb-tool__dot.is-warn {
  background: var(--wb-warning);
}

.wb-tool__dot.is-error {
  background: var(--wb-danger);
}

.wb-tool__chevron {
  color: var(--wb-fg-3);
  flex: none;
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-tool.is-open>.wb-tool__summary .wb-tool__chevron {
  transform: rotate(90deg);
}

.wb-tool__details {
  animation: wb-tool-open var(--wb-dur-fast,.15s) var(--wb-ease-out);
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control,var(--wb-border));
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  gap: 10px;
  margin: 4px 0 6px;
  overflow-x: hidden;
  padding: 10px 14px;
}

.wb-tool__details,
.wb-tool__section {
  display: grid;
  grid-template-columns: minmax(0,1fr);
  max-width: 100%;
  min-width: 0;
}

.wb-tool__section {
  gap: 6px;
}

.wb-tool__section-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.wb-tool__section-toggle {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  gap: 4px;
  min-height: 24px;
  padding: 0;
}

.wb-tool__section-toggle:focus-visible {
  border-radius: var(--wb-radius-xs,4px);
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-tool__subchevron {
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-tool__subchevron.is-open {
  transform: rotate(90deg);
}

.wb-tool__section-head h4 {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  margin: 0;
}

.wb-tool__section.is-error .wb-tool__section-head h4 {
  color: var(--wb-danger-fg);
}

.wb-tool__diff-badges {
  display: inline-flex;
  gap: 4px;
  margin-right: auto;
}

.wb-tool__copy {
  color: var(--wb-fg-3);
}

.wb-tool__block {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font: 13px/1.55 var(--font-mono);
  margin: 0;
  max-height: 320px;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px 10px;
  white-space: pre-wrap;
}

.wb-tool__block.is-error {
  color: var(--wb-danger-fg);
}

.wb-tool__block.is-diff {
  padding: 6px 0;
}

.wb-tool__prompt {
  color: var(--wb-fg-3);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-tool__open {
  align-items: flex-start;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: 13px/1.45 var(--font-mono);
  gap: 6px;
  margin: 0 0 0 -6px;
  max-width: 100%;
  min-height: 24px;
  min-width: 0;
  padding: 2px 6px;
  text-align: left;
}

.wb-tool__open svg {
  flex: none;
  margin-top: 2px;
}

.wb-tool__open span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-tool__open:hover {
  background: var(--wb-bg-hover);
}

.wb-tool__open:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-tool__path {
  color: var(--wb-fg-2);
  font: 13px/1.45 var(--font-mono);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-tool__fields {
  display: grid;
  font-size: var(--wb-text-xs,12px);
  gap: 4px 12px;
  grid-template-columns: auto minmax(0,1fr);
  margin: 0;
}

.wb-tool__fields dt {
  color: var(--wb-fg-3);
  font-family: var(--font-mono);
}

.wb-tool__fields dd {
  color: var(--wb-fg-1);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-tool__fields dd.is-block {
  font-family: var(--font-mono);
  white-space: pre-wrap;
}

.wb-tool__diff {
  display: grid;
  gap: 4px;
}

.wb-tool__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-tool__more {
  color: var(--wb-fg-2);
  justify-self: start;
}

.wb-tool__approval {
  border-top: 1px solid var(--wb-border);
  padding-top: 8px;
}

.wb-tool__approval-badge {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
}

.wb-tool__approval-badge[data-status=denied],
.wb-tool__approval-risk {
  color: var(--wb-warning-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-tool__meta {
  color: var(--wb-fg-3);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  gap: 4px 12px;
  margin: 0;
}

.wb-tool__children {
  border-left: 1px solid var(--wb-border);
  margin: 2px 0 4px 7px;
  padding: 0 0 0 14px;
}

@keyframes wb-tool-pulse {
  0% {
    opacity: 1;
  }
  to {
    opacity: .35;
  }
}

@keyframes wb-tool-open {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

html.lite .wb-tool__details,
html.lite .wb-tool__dot.is-running {
  animation: none;
}

html.lite .wb-tool__details {
  box-shadow: none;
}

html.lite .wb-tool__chevron,
html.lite .wb-tool__subchevron,
html.lite .wb-tool__summary {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-tool__details,
  .wb-tool__dot.is-running {
    animation: none;
  }
  .wb-tool__chevron,
  .wb-tool__subchevron,
  .wb-tool__summary {
    transition: none;
  }
}
</style>
