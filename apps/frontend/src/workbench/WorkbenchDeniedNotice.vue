<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { pageToolLabel } from "@/workbench/lib/pageTools.ts";
import { deniedCall, deniedReason, turnDenials } from "@/workbench/lib/denials.js";

/* Auto mode refused something in this turn: one notice however often it happened, gone once the mode changes. Each
   refused call can be allowed once: a message of the user tells Claude to make exactly this call again. */
const SHOWN = 5;
const props = defineProps({
  sessionId: {},
  transcript: {},
  permissionMode: {},
  busy: { type: Boolean, default: false }
});
const emit = defineEmits(['setPermissionMode']);
const { t } = useI18n();
const host = useWorkbenchHost();
const sending = ref(null);
const failed = ref(null);
/** For the user; the message to Claude names the tool itself. */
const labelOf = item => item && (pageToolLabel(item.name, t, item.input) ?? item.name);
const denials = computed(() => props.permissionMode === 'auto' ? turnDenials(props.transcript ?? []) : []);
const last = computed(() => denials.value.at(-1) ?? null);
const title = computed(() => denials.value.length > 1 ? t('workbenchApproval.denied.titleMore', { n: denials.value.length }) : t('workbenchApproval.denied.title', { tool: labelOf(last.value) }));
const calls = computed(() => denials.value.slice(-SHOWN).map(item => ({ id: item.id, tool: item.name, label: labelOf(item), what: deniedCall(item) })));
async function allowOnce(call) {
  if (sending.value) return;
  sending.value = call.id;
  failed.value = null;
  const what = call.what.length > 300 ? `${call.what.slice(0, 300)}…` : call.what;
  try {
    const result = await host.command({
      type: 'tool.allow_once',
      sessionId: props.sessionId,
      toolUseId: call.id,
      text: t('workbenchApproval.denied.retryMessage', { tool: call.tool, what })
    });
    failed.value = result.ok ? null : ({ denied_call_redacted: 'allowRedacted', denied_call_folder_gone: 'allowFolderGone' })[result.error?.hint] ?? 'allowFailed';
  } catch {
    failed.value = 'allowFailed';
  } finally {
    sending.value = null;
  }
}
</script>

<template>
  <WbAlert v-if="last" variant="warning" :title="title" data-testid="workbench-denied-notice">
    <span>{{ deniedReason(last.denial, t) }}</span>
    <ul class="wb-denied__calls">
      <li v-for="call in calls" :key="call.id" class="wb-denied__call">
        <code>{{ call.what || call.label }}</code>
        <WbButton
          variant="outline"
          size="xs"
          :loading="sending === call.id"
          :disabled="busy || !!sending"
          :aria-label="t('workbenchApproval.denied.allowOnceLabel', { what: call.what || call.label })"
          data-testid="workbench-denied-allow-once"
          @click="allowOnce(call)"
        >{{ t('workbenchApproval.denied.allowOnce') }}</WbButton>
      </li>
    </ul>
    <p v-if="failed" class="wb-denied__error" role="alert">{{ t(`workbenchApproval.denied.${failed}`) }}</p>
    <template #action>
      <WbButton
        variant="outline"
        size="xs"
        :disabled="busy"
        data-testid="workbench-denied-manual"
        @click="emit('setPermissionMode', { mode: 'default' })"
      >{{ t('workbenchApproval.denied.switchManual') }}</WbButton>
    </template>
  </WbAlert>
</template>

<style scoped>
.wb-denied__calls {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 6px 0 0;
  max-height: 200px;
  overflow-y: auto;
  padding: 0;
}

.wb-denied__call {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  min-width: 0;
}

.wb-denied__call code {
  color: var(--wb-fg-1);
  flex: 1 1 260px;
  font: 400 var(--wb-text-xs,12px)/1.55 var(--font-mono);
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-denied__error {
  color: var(--wb-danger-fg);
  margin: 6px 0 0;
}
</style>
