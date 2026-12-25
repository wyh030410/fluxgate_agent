<script setup lang="ts">
import { ChevronDownIcon, MessageSquareIcon } from "lucide-vue-next";
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import { fn_Dxe2, fn_Oxe2, fn_Pxe, fn_Rxe2, fn_Sxe2 } from "@/shared/lib/menuContext.js";
import WbMenu from "@/shared/WbMenu.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";
import { isMac, isTextField } from "@/ui/groups/lib/composerFocus.js";
import { fn_cs } from "@/vendor/codemirror.js";
import { APPROVAL_DOCK, const_ad, fn_ca2 } from "@/workbench/lib/approvalDock.js";
import WbActionCard from "@/workbench/WbActionCard.vue";
import WbInput from "@/shared/WbInput.vue";
import { guardReason } from "@/workbench/lib/guardReasons.js";
import WorkbenchApprovalDiff from "@/workbench/WorkbenchApprovalDiff.vue";
import WorkbenchPlanCard from "@/workbench/WorkbenchPlanCard.vue";
import WorkbenchElicitationCard from "@/workbench/WorkbenchElicitationCard.vue";
import WorkbenchModelSwitchCard from "@/workbench/WorkbenchModelSwitchCard.vue";
import WorkbenchQuestionCard from "@/workbench/WorkbenchQuestionCard.vue";
import WorkbenchSiteApprovalCard from "@/workbench/WorkbenchSiteApprovalCard.vue";

const const_Io = 6;

const props = defineProps({
  item: {},
  sessionId: {
    default: ''
  },
  cwd: {
    default: null
  },
  assistantName: {
    default: null
  },
  pending: {
    type: Boolean,
    default: false
  },
  expired: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  },
  allowBypass: {
    type: Boolean,
    default: false
  },
  availableModes: {},
  disabledModes: {
    default: null
  },
  submit: {
    type: [Function, null],
    default: null
  },
  docked: {
    type: Boolean,
    default: false
  },
  composerHasDraft: {
    type: Boolean,
    default: false
  },
  composerDraft: {
    default: ''
  },
  enableGlobalShortcut: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['respond', 'openLink']);
const {
  t,
  te
} = useI18n();
const value = inject(const_ad, false);
const value2 = inject(APPROVAL_DOCK, null);
// In a session of a scheduled task "always" holds for the task, not for the folder.
const workbenchHost = useWorkbenchHost();
const scheduled = computed(() => !!workbenchHost.sessions.value.find(session => session.id === props.sessionId)?.scheduleId);
const isDocked = computed(() => props.docked || value);
const rootEl = ref(null);
const ariaLabelledby = useId();
const state2 = ref(false);
const isOpen = ref(false);
const state3 = ref(null);
const computedValue = computed(() => isMac());
const computedValue2 = computed(() => computedValue.value ? '⌘' : 'Ctrl');
const needsInput = computed(() => !props.expired && props.item.status === 'pending');
const state4 = ref(needsInput.value);
const disabled = computed(() => props.pending || state2.value);
const computedValue3 = computed(() => fn_Rxe2(props.item));
// The engine asks for a deliberate click here: no shortcut allows it, as for the risky ones.
const clickOnly = computed(() => computedValue3.value || props.item.defaultToNo === true);
const sessionGrant = computed(() => !!props.item.sessionGrant && !computedValue3.value);
// The folder this read is in can join the session, so it need not ask again (backend: approvals/folder-grant.ts).
const folderGrant = computed(() => props.item.folderGrant ?? null);
// One line for Claude that goes with either answer.
const commenting = ref(false);
const comment = ref('');
const commentInput = ref(null);
const computedValue4 = computed(() => fn_Pxe(props.item, props.cwd));
const computedValue5 = computed(() => fn_Sxe2(props.item));
const dataKind = computed(() => props.item.site ? 'site' : props.item.kind === 'plan' ? 'plan' : props.item.kind === 'elicitation' ? 'elicitation' : props.item.kind === 'question' && Array.isArray(props.item.input?.questions) ? 'question' : 'tool');
let value3 = null;
watch(() => !!(value2 && needsInput.value && dataKind.value === 'tool'), arg => {
  if (arg && !value3 && value2) {
    value3 = value2.claimPager();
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
const item2 = computed(() => props.expired && props.item.status === 'pending' ? {
  ...props.item,
  status: 'cancelled'
} : props.item);
const runnerModes = computed(() => [...(props.availableModes ?? ['default', 'acceptEdits', 'plan'])]);
const computedValue6 = computed(() => fn_Oxe2(props.item));
const computedValue7 = computed(() => !computedValue3.value && computedValue6.value.length > 0);
const computedValue8 = computed(() => !disabled.value && !clickOnly.value && !props.composerHasDraft);
const assistant = computed(() => props.assistantName?.trim() || (te('workbenchPerm.defaultAssistantName') ? t('workbenchPerm.defaultAssistantName') : 'AI'));
const computedValue9 = computed(() => {
  if (computedValue6.value.length) return computedValue5.value ? t('workbenchW3.previewStart.alwaysNote') : t('workbenchPerm.alwaysAllowTooltip', {
    rules: computedValue6.value.join(', ')
  });
});
const computedValue10 = computed(() => !!props.item.toolName?.startsWith('mcp__') && props.item.suggestions.length === 0 && computedValue6.value.length === 2);
const computedValue11 = computed(() => {
  const alwaysScope = state3.value?.extra.alwaysScope;
  return alwaysScope === 'mcp_tool' && computedValue6.value[0] ? [computedValue6.value[0]] : alwaysScope === 'mcp_server' && computedValue6.value[1] ? [computedValue6.value[1]] : computedValue6.value;
});
const items = computed(() => {
  if (!computedValue7.value) return [];
  const list = [{
    kind: 'item',
    id: 'allow-once',
    label: t('workbenchPerm.allowOnce'),
    shortcut: computedValue.value ? '⌘ ↵' : 'Ctrl ↵',
    testId: 'workbench-approval-allow-once',
    onSelect: () => fn4('allow', 'once')
  }, {
    kind: 'separator',
    id: 'sep-once'
  }, {
    kind: 'group-label',
    id: 'rules-label',
    label: t('workbenchPerm.suggestedRules')
  }];
  return computedValue10.value ? (list.push({
    kind: 'item',
    id: 'mcp-tool',
    label: t('workbenchPerm.alwaysScopeTool', {
      rule: computedValue6.value[0]
    }),
    testId: 'workbench-approval-scope-tool',
    onSelect: () => fn3('mcp_tool')
  }, {
    kind: 'item',
    id: 'mcp-server',
    label: t('workbenchPerm.alwaysScopeServer', {
      rule: computedValue6.value[1]
    }),
    testId: 'workbench-approval-scope-server',
    onSelect: () => fn3('mcp_server')
  }), list) : (computedValue6.value.forEach((label, index) => {
    list.push({
      kind: 'item',
      id: `rule-${index}`,
      label,
      disabled: true
    });
  }), list.push({
    kind: 'separator',
    id: 'sep'
  }, {
    kind: 'item',
    id: 'confirm-always',
    label: t('workbenchPerm.alwaysAllowRule'),
    testId: 'workbench-approval-scope-confirm',
    onSelect: () => fn3()
  }), list);
});
const computedValue12 = computed(() => JSON.stringify(props.item.input, null, 2));
function fn(arg) {
  if (arg === null) return '';
  if (!isDocked.value || isOpen.value) return arg;
  const value4 = arg.split(`
`);
  return value4.length > const_Io ? value4.slice(0, const_Io).join(`
`) : arg;
}
const computedValue13 = computed(() => {
  const value4 = isDocked.value ? const_Io : 14,
    value5 = isDocked.value ? 360 : 1200;
  return [computedValue4.value.command, computedValue4.value.contentKind === 'notebook' ? computedValue4.value.content : null, computedValue5.value?.command ?? null, computedValue5.value?.launchJson ?? null].some(item3 => item3 !== null && (item3.length > value5 || item3.split(`
`).length > value4));
});
const computedValue14 = computed(() => !!(props.item.input || !computedValue5.value && (computedValue4.value.cwd || computedValue4.value.command !== null && computedValue4.value.target)));
const title = computed(() => !computedValue5.value && computedValue4.value.cwd && props.item.input ? te('workbenchPerm.moreDetails') ? t('workbenchPerm.moreDetails') : t('workbenchPerm.fullDetails') : !computedValue5.value && computedValue4.value.cwd ? t('workbenchPerm.cwd') : t('workbenchPerm.fullDetails'));
const computedValue15 = computed(() => {
  if (computedValue5.value) return null;
  const value4 = typeof props.item.input?.description == 'string' ? props.item.input.description.trim() : '';
  if (value4) return value4;
  const value5 = typeof props.item.description == 'string' ? props.item.description.trim() : '';
  if (value5) return value5;
  if (computedValue4.value.command) {
    const value6 = computedValue4.value.command.split(/\r?\n/).map(item3 => item3.trim()).find(Boolean) ?? '';
    if (value6) return value6.length > 120 ? `${value6.slice(0, 119)}\u2026` : value6;
  }
  return null;
});
const computedValue16 = computed(() => {
  const value4 = props.item.decisionReason?.trim() ?? '';
  if (value4) return guardReason(value4, t) ?? (/^this command requires approval\.?$/i.test(value4) && te('workbenchPerm.commandRequiresApproval') ? t('workbenchPerm.commandRequiresApproval') : value4);
  if (needsInput.value && !computedValue5.value) {
    const value5 = computedValue4.value.command !== null ? 'workbenchPerm.commandRequiresApproval' : 'workbenchPerm.toolRequiresApproval';
    return te(value5) ? t(value5) : null;
  }
  return null;
});
const request2 = computed(() => ({
  requestId: props.item.id,
  site: props.item.site ?? '',
  url: typeof props.item.input?.url == 'string' ? props.item.input.url : undefined,
  action: typeof props.item.input?.action == 'string' ? props.item.input.action : undefined,
  step: props.item.input?.step ?? null,
  reason: props.item.siteReason ?? 'unapproved_site',
  pageScopes: !!props.item.siteScopes,
  extension: !!props.item.toolName?.startsWith('mcp__fluxgate-browser__'),
  scopes: props.item.siteScopes ?? (props.item.siteReason && props.item.siteReason !== 'unapproved_site' ? ['once'] : ['once', 'always'])
}));
const resolved = computed(() => {
  const value4 = item2.value;
  return value4.status === 'allowed' ? value4.scope ?? 'once' : value4.status === 'denied' || value4.status === 'cancelled' ? 'deny' : null;
});
const computedValue17 = computed(() => {
  if (computedValue5.value) {
    const name = computedValue5.value.name ?? '';
    return computedValue5.value.command ? t('workbenchW3.previewStart.title', {
      name
    }) : t('workbenchW3.previewStart.openTitle', {
      name
    });
  }
  return computedValue4.value.command !== null && !props.item.title ? te('workbenchPerm.allowAiCommand') ? t('workbenchPerm.allowAiCommand', {
    assistant: assistant.value
  }) : props.item.toolName || t('workbenchPerm.permissionRequest') : props.item.title ? props.item.title : props.item.toolName ? te('workbenchPerm.allowAiTool') ? t('workbenchPerm.allowAiTool', {
    assistant: assistant.value,
    tool: props.item.toolName
  }) : props.item.toolName : t('workbenchPerm.permissionRequest');
});
const dataStatus = computed(() => props.expired && props.item.status === 'pending' ? 'expired' : props.item.status);
const computedValue18 = computed(() => dataStatus.value === 'expired' ? t('workbenchPerm.expired') : t(`workbenchPerm.approvalStatuses.${dataStatus.value}`));
const title2 = computed(() => state3.value?.kind === 'folder' ? t('workbenchApproval.folderSessionTitle') : state3.value?.kind === 'always' ? t(computedValue5.value ? 'workbenchPerm.alwaysAllowPreview' : 'workbenchPerm.alwaysAllow') : t('workbenchPerm.riskConfirmTitle'));
const description = computed(() => state3.value?.kind === 'folder' ? t('workbenchApproval.folderSessionBody') : state3.value?.kind === 'always' ? computedValue5.value ? t('workbenchW3.previewStart.alwaysNote') : t(scheduled.value ? 'workbenchApproval.scheduledScope' : 'workbenchPerm.alwaysAllowScope') : t('workbenchPerm.riskConfirmBody'));
function fn2(arg, arg2, arg3 = {}) {
  if (disabled.value) return;
  const value4 = fn_Dxe2(props.item, arg, arg2, props.expired, arg3);
  if (value4) {
    state2.value = true;
    emit('respond', value4);
  }
}
function fn3(alwaysScope) {
  disabled.value || !needsInput.value || !computedValue7.value || (state3.value = {
    kind: 'always',
    decision: 'allow',
    scope: 'always',
    extra: alwaysScope ? {
      alwaysScope
    } : {}
  });
}
function fn4(decision, arg = 'once', extra = {}) {
  if (!(disabled.value || !needsInput.value)) {
    if (decision === 'allow' && arg === 'always') {
      fn3();
      return;
    }
    if (decision === 'allow' && computedValue3.value) {
      state3.value = {
        kind: 'risk',
        decision,
        scope: 'once',
        extra
      };
      return;
    }
    fn2(decision, arg, extra);
  }
}
function askFolder() {
  if (!disabled.value && needsInput.value) state3.value = { kind: 'folder', decision: 'allow', scope: 'session', extra: {} };
}
function openComment() {
  if (disabled.value || !needsInput.value) return;
  commenting.value = true;
  nextTick(() => commentInput.value?.focus());
}
function closeComment() {
  commenting.value = false;
  nextTick(() => rootEl.value?.querySelector('[data-testid="workbench-approval-deny-reason"]')?.focus());
}
function sendDeny() {
  fn2('deny', 'once', { message: comment.value });
}
function sendAllow() {
  fn4('allow', 'once', { message: comment.value });
}
function handleCommentKeydown(arg) {
  if (arg.isComposing || arg.keyCode === 229) return;
  if (arg.key === 'Enter' && !arg.shiftKey && !arg.altKey) {
    arg.preventDefault();
    arg.stopPropagation();
    if (!(computedValue.value ? arg.metaKey : arg.ctrlKey)) sendDeny();
    else if (!clickOnly.value) sendAllow();
  } else if (arg.key === 'Escape') {
    arg.preventDefault();
    arg.stopPropagation();
    closeComment();
  }
}
function handleRespond(arg) {
  disabled.value || !needsInput.value || fn2(arg.decision, arg.scope ?? 'once');
}
function handleClick(arg) {
  const value4 = fn_cs(arg, arg2 => {
    globalThis.navigator?.clipboard?.writeText(arg2);
  });
  if (value4?.kind === 'link' && value4.href) {
    emit('openLink', value4.href);
  }
}
function handleConfirm() {
  const value4 = state3.value;
  state3.value = null;
  if (value4 && needsInput.value) {
    fn2(value4.decision, value4.scope, value4.extra);
  }
}
function handleCancel() {
  state3.value = null;
}
function handleKeydown(arg) {
  if (arg.key === 'Escape' && !disabled.value) {
    arg.preventDefault();
    arg.stopPropagation();
    handleCancel();
  }
}
function handleKeydown2(arg) {
  if (arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat) return;
  if (arg.key === 'Escape' && needsInput.value && !disabled.value && !state3.value) {
    arg.preventDefault();
    arg.stopPropagation();
    fn4('deny');
    return;
  }
  const value4 = isTextField(arg.target);
  if (arg.key === 'Tab' && !arg.shiftKey && !arg.altKey && !arg.ctrlKey && !arg.metaKey && arg.target === arg.currentTarget && needsInput.value && !commenting.value) {
    arg.preventDefault();
    openComment();
    return;
  }
  if (!value4 && needsInput.value && value2 && value2.pager.value && value2.pager.value.total > 1 && !arg.altKey && !arg.ctrlKey && !arg.metaKey) {
    if (arg.key === 'ArrowLeft') {
      arg.preventDefault();
      arg.stopPropagation();
      value2.prev();
      return;
    }
    if (arg.key === 'ArrowRight') {
      arg.preventDefault();
      arg.stopPropagation();
      value2.next();
      return;
    }
  }
  value4 || !needsInput.value || disabled.value || clickOnly.value || state3.value || (computedValue.value ? arg.metaKey && !arg.ctrlKey && !arg.altKey : arg.ctrlKey && !arg.metaKey && !arg.altKey) && arg.key === 'Enter' && (arg.shiftKey && computedValue7.value ? (arg.preventDefault(), arg.stopPropagation(), fn4('allow', 'always')) : arg.shiftKey && sessionGrant.value ? (arg.preventDefault(), arg.stopPropagation(), fn2('allow', 'session')) : arg.shiftKey || (arg.preventDefault(), arg.stopPropagation(), fn4('allow', 'once')));
}
fn_ca2({
  enabled: () => props.enableGlobalShortcut && needsInput.value && dataKind.value === 'tool' && !state3.value,
  sessionId: () => props.sessionId || undefined,
  risk: () => clickOnly.value ? 'high' : 'low',
  disabled: () => disabled.value,
  busy: () => disabled.value,
  composerHasDraft: () => props.composerHasDraft,
  onPrimary: () => fn4('allow', 'once'),
  modShiftEnabled: () => (computedValue7.value || sessionGrant.value) && !clickOnly.value,
  onModShiftEnter: () => computedValue7.value ? fn4('allow', 'always') : fn2('allow', 'session')
});
function fn5() {
  if (!needsInput.value || dataKind.value !== 'tool') return;
  const value4 = rootEl.value;
  if (value4 && typeof value4.scrollIntoView == 'function') {
    value4.scrollIntoView({
      block: 'nearest'
    });
  }
}
onMounted(fn5);
watch(() => props.item.id, () => {
  state2.value = false;
  state4.value = needsInput.value;
  state3.value = null;
  commenting.value = false;
  comment.value = '';
  isOpen.value = false;
  nextTick(fn5);
});
watch(() => props.error, arg => {
  if (arg) {
    state2.value = false;
  }
});
watch(needsInput, arg => {
  if (!arg) {
    state3.value = null;
  }
});
</script>

<template>
  <div
    v-if="dataKind === 'site'"
    class="wb-approval-host"
    :data-testid="`workbench-approval-${item.id}`"
    data-kind="site"
  >
    <WorkbenchSiteApprovalCard
      :request="request2"
      :busy="disabled || !needsInput"
      :resolved="resolved"
      :session-id="sessionId"
      :composer-has-draft="composerHasDraft"
      :enable-global-shortcut="enableGlobalShortcut"
      @respond="handleRespond"
    />
    <p v-if="error" class="wb-error" role="alert" data-testid="workbench-approval-error">{{ error }}</p>
  </div>
  <div
    v-else-if="dataKind === 'plan'"
    class="wb-approval-host"
    :data-testid="`workbench-approval-${item.id}`"
    data-kind="plan"
    @click="handleClick"
  >
    <WorkbenchPlanCard
      :key="item.id"
      :item="item2"
      :session-id="sessionId"
      :runner-modes="runnerModes"
      :allow-bypass="allowBypass"
      :disabled-modes="disabledModes"
      :submit="submit"
      :composer-has-draft="composerHasDraft"
      :composer-draft="composerDraft"
      :enable-global-shortcut="enableGlobalShortcut"
      @open-link="emit('openLink', $event)"
    />
  </div>
  <div
    v-else-if="dataKind === 'elicitation'"
    class="wb-approval-host"
    :data-testid="`workbench-approval-${item.id}`"
    data-kind="elicitation"
  >
    <WorkbenchModelSwitchCard v-if="item.input?.mode === 'model_switch'" :key="item.id" :item="item2" :session-id="sessionId" :submit="submit" />
    <WorkbenchElicitationCard v-else :key="item.id" :item="item2" :session-id="sessionId" :submit="submit" />
  </div>
  <div
    v-else-if="dataKind === 'question'"
    class="wb-approval-host"
    :data-testid="`workbench-approval-${item.id}`"
    data-kind="question"
  >
    <WorkbenchQuestionCard
      :key="item.id"
      :item="item2"
      :session-id="sessionId"
      :submit="submit"
      :composer-has-draft="composerHasDraft"
      :enable-global-shortcut="enableGlobalShortcut"
    />
  </div>
  <div v-else ref_key="rootEl" ref="rootEl" class="wb-approval-wrap">
    <WbActionCard
      size="half"
      :needs-input="needsInput"
      :pager="needsInput &amp;&amp; value2 ? value2.pager.value : null"
      prev-test-id="workbench-approval-dock-prev"
      next-test-id="workbench-approval-dock-next"
      counter-test-id="workbench-approval-dock-counter"
      :card-test-id="`workbench-approval-${item.id}`"
      :card-class="['wb-approval', { 'is-pending': needsInput, 'is-inactive': !needsInput, 'is-docked': isDocked }]"
      :data-kind="dataKind"
      :data-status="dataStatus"
      :aria-labelledby="ariaLabelledby"
      @prev="value2?.prev()"
      @next="value2?.next()"
      @keydown="handleKeydown2"
    >
      <template #header>
        <h3 :id="ariaLabelledby" class="wb-approval-title">{{ computedValue17 }}</h3>
      </template>
      <template #header-actions>
        <span
          class="wb-approval-status"
          :class="{ 'sr-only': needsInput &amp;&amp; !disabled }"
          :data-status="dataStatus"
          data-testid="workbench-approval-status"
          :role="state4 ? 'status' : undefined"
          aria-atomic="true"
        >
          <span class="wb-status-dot" aria-hidden="true" />
          <span>{{ needsInput && disabled && !error ? t('workbenchPerm.responding') : computedValue18 }}</span>
        </span>
      </template>
      <template #body>
        <div class="wb-approval-payload">
          <p
            v-if="computedValue15 &amp;&amp; !computedValue5"
            class="wb-approval-summary"
            data-testid="workbench-approval-summary"
          >{{ computedValue15 }}</p>
          <p v-if="computedValue16" class="wb-approval-reason" data-testid="workbench-approval-reason">{{ computedValue16 }}</p>
          <p v-if="item.askRule" class="wb-approval-reason" data-testid="workbench-approval-ask-rule">{{ t('workbenchApproval.askRule', { rule: item.askRule }) }}</p>
          <p v-if="item.agentId" class="wb-approval-reason" data-testid="workbench-approval-subagent">{{ t('workbenchApproval.fromSubagent') }}</p>
          <template v-if="computedValue5">
            <section v-if="computedValue5.command" class="wb-block">
              <pre class="wb-code wb-code--cmd" :class="{ 'is-open': isOpen }"><span class="wb-code__prompt" aria-hidden="true">$ </span><code :class="{ 'is-open': isOpen }" data-testid="workbench-preview-command">{{ fn(computedValue5.command) }}</code></pre>
            </section>
            <dl class="wb-facts">
              <div v-if="computedValue5.cwd" class="wb-fact" data-testid="workbench-preview-cwd">
                <dt>{{ t('workbenchPerm.cwd') }}</dt>
                <dd>
                  <code>{{ computedValue5.cwd }}</code>
                </dd>
              </div>
              <div class="wb-fact" data-testid="workbench-preview-env">
                <dt>{{ t('workbenchW3.previewStart.env') }}</dt>
                <dd>
                  <code v-if="computedValue5.envKeys.length">{{ computedValue5.envKeys.join(', ') }}</code>
                  <span v-else class="wb-fact-muted">{{ t('workbenchW3.previewStart.envNone') }}</span>
                </dd>
              </div>
              <div v-if="computedValue5.url" class="wb-fact" data-testid="workbench-preview-url">
                <dt>{{ t('workbenchPerm.url') }}</dt>
                <dd>
                  <code>{{ computedValue5.url }}</code>
                </dd>
              </div>
              <div v-if="computedValue5.script" class="wb-fact" data-testid="workbench-preview-script">
                <dt>{{ t('workbenchW3.previewStart.script', { name: computedValue5.script.name }) }}</dt>
                <dd>
                  <code>{{ computedValue5.script.text ?? t('workbenchW3.previewStart.scriptMissing') }}</code>
                </dd>
              </div>
            </dl>
            <section v-if="computedValue5.launchJson" class="wb-block">
              <h4>{{ t('workbenchW3.previewStart.launchJson') }}</h4>
              <pre class="wb-code" :class="{ 'is-open': isOpen }" data-testid="workbench-preview-launch-json"><code>{{ fn(computedValue5.launchJson) }}</code></pre>
            </section>
          </template>
          <section v-if="!computedValue5 &amp;&amp; computedValue4.command !== null" class="wb-block">
            <pre class="wb-code wb-code--cmd" :class="{ 'is-open': isOpen }"><span class="wb-code__prompt" aria-hidden="true">$ </span><code :class="{ 'is-open': isOpen }" data-testid="workbench-approval-command">{{ fn(computedValue4.command) }}</code></pre>
          </section>
          <dl
            v-if="!computedValue5 &amp;&amp; computedValue4.command === null &amp;&amp; (computedValue4.target || computedValue4.url || computedValue4.query)"
            class="wb-facts"
          >
            <div v-if="computedValue4.target" class="wb-fact" data-testid="workbench-approval-target">
              <dt>{{ t('workbenchPerm.target') }}</dt>
              <dd>
                <code>{{ computedValue4.target }}</code>
              </dd>
            </div>
            <div v-if="computedValue4.url" class="wb-fact" data-testid="workbench-approval-url">
              <dt>{{ t('workbenchPerm.url') }}</dt>
              <dd>
                <code>{{ computedValue4.url }}</code>
              </dd>
            </div>
            <div v-if="computedValue4.query" class="wb-fact" data-testid="workbench-approval-query">
              <dt>{{ t('workbenchPerm.searchQuery') }}</dt>
              <dd>
                <code>{{ computedValue4.query }}</code>
              </dd>
            </div>
          </dl>
          <WorkbenchApprovalDiff
            v-if="computedValue4.edits.length || computedValue4.contentKind === 'write'"
            :session-id="sessionId"
            :path="computedValue4.target"
            :edits="computedValue4.edits"
            :content="computedValue4.content"
            :live="needsInput"
          >
            <section v-if="computedValue4.content !== null" class="wb-block">
              <h4>{{ t('workbenchPerm.writeContent') }}</h4>
              <pre class="wb-code" data-testid="workbench-approval-content"><code>{{ computedValue4.content }}</code></pre>
            </section>
          </WorkbenchApprovalDiff>
          <section v-else-if="computedValue4.content !== null" class="wb-block">
            <h4>{{ t('workbenchPerm.notebookContent') }}</h4>
            <pre class="wb-code" :class="{ 'is-open': isOpen }" data-testid="workbench-approval-content"><code>{{ fn(computedValue4.content) }}</code></pre>
          </section>
          <WbButton
            v-if="computedValue13"
            variant="link"
            size="xs"
            class="wb-approval-expand"
            :aria-expanded="isOpen ? 'true' : 'false'"
            data-testid="workbench-approval-expand"
            @click="isOpen = !isOpen"
          >{{ isOpen ? t('workbenchPerm.collapseDetails') : t('workbenchPerm.expandDetails') }}</WbButton>
          <WbCollapsible
            v-if="computedValue14"
            :title="title"
            class="wb-raw"
            data-testid="workbench-approval-details-collapse"
          >
            <div class="wb-raw__inner">
              <dl
                v-if="!computedValue5 &amp;&amp; (computedValue4.cwd || computedValue4.command !== null &amp;&amp; computedValue4.target)"
                class="wb-facts"
              >
                <div
                  v-if="computedValue4.command !== null &amp;&amp; computedValue4.target"
                  class="wb-fact"
                  data-testid="workbench-approval-target"
                >
                  <dt>{{ t('workbenchPerm.target') }}</dt>
                  <dd>
                    <code>{{ computedValue4.target }}</code>
                  </dd>
                </div>
                <div v-if="computedValue4.cwd" class="wb-fact" data-testid="workbench-approval-cwd">
                  <dt>{{ t('workbenchPerm.cwd') }}</dt>
                  <dd>
                    <code>{{ computedValue4.cwd }}</code>
                  </dd>
                </div>
              </dl>
              <pre v-if="item.input" class="wb-code wb-raw__code"><code>{{ computedValue12 }}</code></pre>
            </div>
          </WbCollapsible>
          <WbAlert
            v-if="computedValue3"
            variant="danger"
            :description="item.risk === 'outside_workspace' ? t('workbenchPerm.outsideWorkspaceRisk') : t('workbenchPerm.dangerousRisk')"
            data-testid="workbench-approval-risk"
          />
          <WbInput
            v-if="needsInput &amp;&amp; commenting"
            ref="commentInput"
            v-model="comment"
            maxlength="2000"
            :placeholder="t('workbenchApproval.commentPlaceholder')"
            :aria-label="t('workbenchApproval.commentLabel')"
            :disabled="disabled"
            data-testid="workbench-approval-deny-input"
            @keydown="handleCommentKeydown"
          />
          <p v-if="error" class="wb-error" role="alert" data-testid="workbench-approval-error">{{ error }}</p>
        </div>
      </template>
      <template v-if="needsInput &amp;&amp; commenting" #footer-right>
        <WbButton variant="ghost" size="md" :disabled="disabled" data-testid="workbench-approval-deny-back" @click="closeComment">{{ t('workbenchApproval.back') }}</WbButton>
        <WbButton variant="secondary" size="md" class="wb-approval-deny" :disabled="disabled" data-testid="workbench-approval-deny-send" @click="sendDeny">
          <span>{{ t('workbenchPerm.deny') }}</span>
          <span class="wb-approval-keys" aria-hidden="true"><WbKbd size="xs">↵</WbKbd></span>
        </WbButton>
        <WbButton variant="default" size="md" :loading="disabled &amp;&amp; !state3" :disabled="disabled" data-testid="workbench-approval-allow-send" @click="sendAllow">
          <span>{{ t('workbenchPerm.allowOnce') }}</span>
          <span v-if="!clickOnly" class="wb-approval-keys" aria-hidden="true">
            <WbKbd variant="inverted" size="xs">{{ computedValue2 }}</WbKbd>
            <WbKbd variant="inverted" size="xs">↵</WbKbd>
          </span>
        </WbButton>
      </template>
      <template v-else-if="needsInput" #footer-right>
        <WbButton
          variant="secondary"
          size="md"
          class="wb-approval-deny"
          :disabled="disabled"
          data-testid="workbench-approval-deny"
          @click="fn4('deny')"
        >{{ t('workbenchPerm.deny') }}</WbButton>
        <WbTooltip :text="t('workbenchApproval.addComment')">
          <WbButton
            variant="secondary"
            size="icon"
            class="wb-approval-deny"
            :disabled="disabled"
            :aria-label="t('workbenchApproval.addComment')"
            data-testid="workbench-approval-deny-reason"
            @click="openComment"
          >
            <MessageSquareIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
          </WbButton>
        </WbTooltip>
        <WbTooltip v-if="sessionGrant" :text="t('workbenchApproval.sessionEditsHint')">
          <WbButton
            variant="secondary"
            size="md"
            :disabled="disabled"
            data-testid="workbench-approval-allow-session"
            @click="fn2('allow', 'session')"
          >{{ t('workbenchApproval.sessionEdits') }}</WbButton>
        </WbTooltip>
        <WbTooltip v-if="folderGrant" :text="folderGrant">
          <WbButton
            variant="secondary"
            size="md"
            :disabled="disabled"
            data-testid="workbench-approval-allow-folder"
            @click="askFolder"
          >{{ t('workbenchApproval.folderSession') }}</WbButton>
        </WbTooltip>
        <WbGroup v-if="computedValue7" class="wb-approval-split">
          <WbTooltip :text="computedValue9 || ''" :disabled="!computedValue9">
            <WbButton
              variant="default"
              size="md"
              class="wb-approval-always-main"
              :loading="disabled &amp;&amp; !state3"
              :disabled="disabled"
              data-testid="workbench-approval-always-allow"
              @click="fn4('allow', 'always')"
            >
              <span>{{ t(computedValue5 ? 'workbenchPerm.alwaysAllowPreview' : 'workbenchPerm.alwaysAllow') }}</span>
              <span
                v-if="!clickOnly"
                class="wb-approval-keys"
                :class="{ 'is-muted': !computedValue8 }"
                aria-hidden="true"
                data-testid="workbench-approval-always-shortcut"
              >
                <WbKbd variant="inverted" size="xs">{{ computedValue2 }}</WbKbd>
                <WbKbd variant="inverted" size="xs">Shift</WbKbd>
                <WbKbd variant="inverted" size="xs">↵</WbKbd>
              </span>
            </WbButton>
          </WbTooltip>
          <WbMenu :items="items" side="top" align="end" data-testid="workbench-approval-always-menu">
            <template #trigger>
              <WbTooltip :text="t('workbenchPerm.allowOptionsMenu')">
                <WbButton
                  variant="default"
                  size="icon"
                  class="wb-approval-split-caret"
                  :disabled="disabled"
                  :aria-label="t('workbenchPerm.allowOptionsMenu')"
                  data-testid="workbench-approval-always-more"
                >
                  <ChevronDownIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                </WbButton>
              </WbTooltip>
            </template>
          </WbMenu>
        </WbGroup>
        <WbButton
          v-else
          variant="default"
          size="md"
          :loading="disabled &amp;&amp; !state3"
          :disabled="disabled"
          data-testid="workbench-approval-allow-once"
          @click="fn4('allow', 'once')"
        >
          <span>{{ t('workbenchPerm.allowOnce') }}</span>
          <span
            v-if="!clickOnly"
            class="wb-approval-keys"
            :class="{ 'is-muted': !computedValue8 }"
            aria-hidden="true"
            data-testid="workbench-approval-once-shortcut"
          >
            <WbKbd variant="inverted" size="xs">{{ computedValue2 }}</WbKbd>
            <WbKbd variant="inverted" size="xs">↵</WbKbd>
          </span>
        </WbButton>
      </template>
    </WbActionCard>
    <WbAlertDialog
      :open="!!(state3 &amp;&amp; needsInput)"
      :title="title2"
      :description="description"
      :variant="state3?.kind === 'risk' ? 'destructive' : 'default'"
      :cancel-label="t('workbenchPerm.cancel')"
      :confirm-label="state3?.kind === 'folder' ? t('workbenchApproval.folderSessionConfirm') : state3?.kind === 'always' ? t(computedValue5 ? 'workbenchPerm.alwaysAllowPreview' : 'workbenchPerm.alwaysAllow') : t('workbenchPerm.confirmRisk')"
      :loading="disabled"
      cancel-test-id="workbench-approval-confirm-cancel"
      confirm-test-id="workbench-approval-confirm-accept"
      data-testid="workbench-approval-confirm"
      :data-confirm="state3?.kind"
      @confirm="handleConfirm"
      @cancel="handleCancel"
      @keydown="handleKeydown"
    >
      <template v-if="state3?.kind === 'folder'" #default>
        <div class="wb-confirm-body">
          <ul class="wb-rule-list" data-testid="workbench-approval-folder">
            <li><code>{{ folderGrant }}</code></li>
          </ul>
        </div>
      </template>
      <template v-else-if="state3?.kind === 'always'" #default>
        <div class="wb-confirm-body">
          <p class="wb-confirm-label">{{ t('workbenchPerm.suggestedRules') }}</p>
          <ul class="wb-rule-list" data-testid="workbench-approval-rules">
            <li v-for="item3 in computedValue11" :key="item3">
              <code>{{ item3 }}</code>
            </li>
          </ul>
          <p
            v-if="!computedValue5 &amp;&amp; computedValue11.some(item3 => !item3.includes('('))"
            class="wb-confirm-note"
          >{{ t('workbenchPerm.ruleCoversAllUses') }}</p>
        </div>
      </template>
    </WbAlertDialog>
  </div>
</template>

<style scoped>
.wb-approval-host,
.wb-approval-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 100%;
  min-width: 0;
}

.wb-approval {
  max-width: 100%;
}

.wb-approval.is-docked {
  overflow-x: hidden;
}

.wb-approval-title {
  color: var(--wb-fg-0);
  font: 500 var(--wb-text-sm,13px)/1.5 var(--font-body);
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-approval-status {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  flex-shrink: 0;
  font-size: var(--wb-text-xs,12px);
  font-weight: 400;
  gap: 6px;
  line-height: 1.5;
}

.wb-status-dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill,9999px);
  height: 6px;
  width: 6px;
}

.wb-approval-status[data-status=pending] .wb-status-dot {
  background: var(--wb-warning);
}

.wb-approval-status[data-status=allowed] .wb-status-dot {
  background: var(--wb-success);
}

.wb-approval-status[data-status=denied] .wb-status-dot {
  background: var(--wb-danger);
}

.wb-approval-payload {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.wb-approval-summary {
  color: var(--wb-fg-1);
  line-height: 1.5;
}

.wb-approval-reason,
.wb-approval-summary {
  font-size: var(--wb-text-sm,13px);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-approval-reason {
  color: var(--wb-fg-3);
  line-height: 1.45;
}

.wb-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wb-block h4 {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  font-weight: 600;
  margin: 0;
}

.wb-code {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  font: 400 var(--wb-text-xs,12px)/1.55 var(--font-mono);
  margin: 0;
  max-height: 220px;
  max-width: 100%;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 10px 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

.wb-code--cmd {
  background: var(--wb-bg-surface);
  border-color: var(--wb-border-control);
}

.wb-code__prompt {
  color: var(--wb-fg-3);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-approval.is-docked .wb-code:not(.is-open) {
  max-height: calc(9.3em + 22px);
}

.wb-approval.is-docked .wb-approval-diff {
  --wb-line-diff-max: none;
  max-height: 180px;
  overflow-y: auto;
}

.wb-code.is-open {
  max-height: none;
}

.wb-facts {
  display: grid;
  gap: 6px 12px;
  grid-template-columns: max-content minmax(0,1fr);
  margin: 0;
}

.wb-fact {
  display: contents;
}

.wb-fact dt {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.7;
}

.wb-fact dd {
  margin: 0;
  min-width: 0;
}

.wb-fact code {
  color: var(--wb-fg-1);
  font: 400 var(--wb-text-xs,12px)/1.6 var(--font-mono);
  overflow-wrap: anywhere;
}

.wb-fact-muted {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-approval-expand {
  align-self: flex-start;
}

.wb-approval-deny,
.wb-approval-split {
  flex-shrink: 0;
}

.wb-approval-split-caret {
  border-left: 1px solid color-mix(in srgb,var(--wb-primary-fg) 22%,transparent);
}

.wb-approval-keys {
  align-items: center;
  display: inline-flex;
  gap: 3px;
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-approval-keys.is-muted {
  opacity: .35;
}

.wb-raw__inner {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 6px;
}

.wb-raw__code {
  margin-top: 0;
}

.wb-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}

.wb-confirm-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-confirm-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-confirm-note {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.5;
  margin: 0;
}

.wb-rule-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-rule-list code {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  display: inline-block;
  font: 400 var(--wb-text-xs,12px)/1.4 var(--font-mono);
  overflow-wrap: anywhere;
  padding: 4px 8px;
}

@container (max-width: 420px) {
  .wb-approval-keys {
    display: none;
  }
  .wb-facts {
    gap: 4px;
    grid-template-columns: minmax(0,1fr);
  }
}

html.lite .wb-approval-keys {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-approval-keys {
    transition: none !important;
  }
}
</style>
