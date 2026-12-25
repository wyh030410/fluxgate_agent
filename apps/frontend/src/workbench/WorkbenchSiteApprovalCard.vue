<script setup lang="ts">
import { GlobeIcon, ShieldAlertIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbPromptCard from "@/ui/groups/WbPromptCard.vue";
import { APPROVAL_DOCK, fn_ca2 } from "@/workbench/lib/approvalDock.js";

const props = defineProps({
  request: {},
  busy: {
    type: Boolean,
    default: false
  },
  resolved: {
    default: null
  },
  sessionId: {
    default: undefined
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
const emit = defineEmits(['respond']);
const {
  t
} = useI18n();
const ariaLabelledby = `wb-site-card-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
const value = inject(APPROVAL_DOCK, null);
const STEPS = ['open', 'reload', 'back', 'forward', 'read', 'screenshot', 'console', 'click', 'double_click', 'right_click', 'middle_click', 'type', 'type_enter', 'key', 'key_page', 'scroll', 'hover', 'drag', 'resize', 'wait', 'network', 'close_tab', 'script', 'find', 'zoom', 'upload'];
const action = computed(() => {
  const step = props.request.step;
  return STEPS.includes(step?.kind) ? t(`workbench.browser.approval.step.${step.kind}`, {
    target: step.target ?? '',
    text: step.text ?? ''
  }) : props.request.action;
});
const files = computed(() => props.request.step?.kind === 'upload' && Array.isArray(props.request.step.files) ? props.request.step.files : []);
const sizeOf = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
// At most two ways to allow; the first one is the main button.
const scopes = computed(() => props.request.scopes ?? ['once']);
const question = computed(() => files.value.length ? t('workbench.browser.approval.uploadTitle', {
  site: props.request.site
}) : props.request.reason === 'external_write' ? t('workbench.browser.approval.writeTitle', {
  site: props.request.site
}) : props.request.reason === 'classifier_fallback' ? t('workbench.browser.approval.fallbackTitle', {
  site: props.request.site
}) : t('workbench.browser.approval.title', {
  site: props.request.site
}));
let value2 = null;
watch(() => !!(value && !props.resolved), arg => {
  if (arg && !value2 && value) {
    value2 = value.claimPager();
  } else {
    if (!arg && value2) {
      value2();
      value2 = null;
    }
  }
}, {
  immediate: true
});
onBeforeUnmount(() => {
  value2?.();
  value2 = null;
});
function fn(decision, scope) {
  props.busy || props.resolved || emit('respond', {
    requestId: props.request.requestId,
    decision,
    scope
  });
}
fn_ca2({
  enabled: () => props.enableGlobalShortcut && !props.resolved,
  sessionId: () => props.sessionId,
  disabled: () => props.busy,
  busy: () => props.busy,
  composerHasDraft: () => props.composerHasDraft,
  onPrimary: () => fn('allow', scopes.value[0])
});
</script>

<template>
  <WbPromptCard
    class="wb-site-card"
    :class="{ 'is-resolved': !!resolved }"
    :tone="resolved ? 'default' : 'warning'"
    :pager="!resolved &amp;&amp; value ? value.pager.value : null"
    prev-test-id="workbench-approval-dock-prev"
    next-test-id="workbench-approval-dock-next"
    counter-test-id="workbench-approval-dock-counter"
    :question="question"
    :primary-label="t(`workbench.browser.approval.${scopes[0]}`)"
    :primary-disabled="busy"
    :primary-loading="busy &amp;&amp; !resolved"
    :composer-has-draft="composerHasDraft"
    :secondary-label="scopes[1] ? t(`workbench.browser.approval.${scopes[1]}`) : null"
    :secondary-disabled="busy"
    :show-actions="!resolved"
    :primary-test-id="`workbench-site-${scopes[0]}`"
    :secondary-test-id="`workbench-site-${scopes[1]}`"
    role="group"
    :aria-labelledby="ariaLabelledby"
    @prev="value?.prev()"
    @next="value?.next()"
    @primary="fn('allow', scopes[0])"
    @secondary="fn('allow', scopes[1])"
  >
    <template #question>
      <span class="wb-site-card__head">
        <GlobeIcon
          v-if="request.reason === 'unapproved_site'"
          :size="16"
          :stroke-width="1.75"
          aria-hidden="true"
        />
        <ShieldAlertIcon v-else :size="16" :stroke-width="1.75" aria-hidden="true" />
        <span :id="ariaLabelledby" class="wb-site-card__title">{{ question }}</span>
      </span>
    </template>
    <template #body>
      <div class="wb-site-card__body">
        <p v-if="action" class="wb-site-card__action">{{ action }}</p>
        <pre v-if="request.step?.kind === 'script'" class="wb-site-card__script" tabindex="0">{{ request.step.text }}</pre>
        <ul v-if="files.length" class="wb-site-card__files" data-testid="workbench-site-files">
          <li v-for="file in files" :key="file.name"><span>{{ file.name }}</span><small>{{ sizeOf(file.size) }}</small></li>
        </ul>
        <p v-if="request.url" class="wb-site-card__url" :title="request.url">{{ request.url }}</p>
        <p v-if="resolved" class="wb-site-card__resolved" role="status">{{ t(`workbench.browser.approval.resolved.${resolved === 'once' && request.reason !== 'unapproved_site' ? 'action' : resolved}`, { site: request.site }) }}</p>
        <p class="wb-site-card__note">{{ files.length ? t('workbench.browser.approval.uploadNote') : t(request.reason === 'unapproved_site' ? props.request.pageScopes ? `workbench.browser.approval.${request.extension ? 'extensionNote' : 'scopeNote'}.${scopes[0]}` : 'workbench.browser.approval.note' : 'workbench.browser.approval.writeNote') }}</p>
      </div>
    </template>
    <template #tertiary>
      <WbButton
        variant="ghost"
        size="md"
        class="wb-site-card__deny"
        :disabled="busy"
        data-testid="workbench-site-deny"
        @click="fn('deny', null)"
      >{{ t('workbench.browser.approval.deny') }}</WbButton>
    </template>
  </WbPromptCard>
</template>

<style scoped>
.wb-site-card.is-resolved {
  opacity: .85;
}

.wb-site-card__head {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  gap: 8px;
}

.wb-site-card__title {
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
}

.wb-site-card__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-site-card__action {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
  max-height: 160px;
  overflow: auto;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-site-card__script {
  background: var(--wb-bg-hover);
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono);
  margin: 0;
  max-height: 200px;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px;
  white-space: pre-wrap;
}

.wb-site-card__files {
  color: var(--wb-fg-0);
  display: flex;
  flex-direction: column;
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono);
  gap: 2px;
  list-style: none;
  margin: 0;
  max-height: 200px;
  overflow: auto;
  padding: 0;
}

.wb-site-card__files li {
  display: flex;
  gap: 8px;
  overflow-wrap: anywhere;
}

.wb-site-card__files small {
  color: var(--wb-fg-3);
  flex: none;
  font-size: inherit;
}

.wb-site-card__url {
  color: var(--wb-fg-3);
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-site-card__resolved {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-site-card__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-site-card__deny {
  margin-left: auto;
}
</style>
