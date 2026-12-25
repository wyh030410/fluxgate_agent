<script setup lang="ts">
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import ThinkingChoice from "@/workbench/ThinkingChoice.vue";
import { canSwitchThinking } from "@/workbench/lib/thinkingChoices.js";
import ThinkingSettings from "@/workbench/ThinkingSettings.vue";
import ModelCapabilities from "@/workbench/ModelCapabilities.vue";
import { fn__pe } from "@/shared/lib/usageApi.js";
import { fn_Tr } from "@/workbench/lib/sessionCreate.js";
import { fn_nd } from "@/workbench/lib/fileMenu.js";
import AddSessionFolder from "@/workbench/AddSessionFolder.vue";
import WorkbenchContextMenu from "@/workbench/WorkbenchContextMenu.vue";

const props = defineProps({
  session: {}
});
const {
  t
} = useI18n();
const workbenchHost = useWorkbenchHost();
const workbench = globalThis.window?.studioDesktop?.workbench;
const bridge = workbench?.openIn ? fn_nd(workbench.openIn) : undefined;
const model = computed(() => {
  const value2 = workbenchHost.models.value?.models?.find(arg => arg.id === props.session.model);
  return value2?.capabilities ? {
    ...value2,
    capabilities: value2.capabilities,
    review: value2.review ?? null
  } : null;
});
// Without a reviewed list of thinking modes the engine takes only the default: nothing to choose here.
const reviewClock = fn_Tr(() => model.value?.review?.expiresAt);
const canChooseThinking = computed(() => fn__pe(model.value, reviewClock.value).length > 1);
const state2 = ref(null);
const open = ref(false);
const open2 = ref(false);
const restarting = ref(false);
const error = ref('');
const value = {
  system: 'workbench.env.system_source',
  saved: 'workbench.env.saved_source',
  settings: 'workbench.env.settings_source'
};
async function fn(arg) {
  if (!restarting.value) {
    restarting.value = true;
    error.value = '';
    try {
      const value2 = await workbenchHost.command({
        ...arg,
        sessionId: props.session.id
      });
      if (!value2.ok) {
        error.value = value2.error.hint ?? value2.error.message;
      }
    } finally {
      restarting.value = false;
    }
  }
}
async function fn2(arg, arg2) {
  if (arg2) try {
    state2.value = await workbenchHost.api.get('/environments/sessions/' + encodeURIComponent(props.session.id) + '/sources');
  } catch {
    error.value = t('workbenchSession.requestFailed');
  }
}
</script>

<template>
  <WbCollapsible v-model:open="open" :title="t('workbench.usage.thinkingTitle')" class="wb-opt-sec">
    <div class="wb-opt-body">
      <ModelCapabilities v-if="!canSwitchThinking(model)" :model="model" />
      <ThinkingChoice
        v-if="canSwitchThinking(model)"
        :model="model"
        :selection="session.thinking"
        :disabled="session.state === 'archived'"
        :pending="restarting"
        :error="error ? t('workbench.usage.changeFailed') : null"
        @request-change="fn({ type: 'session.set_thinking', thinking: $event })"
      />
      <p v-else-if="!canChooseThinking" class="wb-opt-hint" data-testid="thinking-effort-hint">{{ t('workbenchMsg.effortHint') }}</p>
      <ThinkingSettings
        v-else
        :model="model"
        :selection="session.thinking ?? { mode: 'default' }"
        :readonly="session.state === 'archived'"
        :pending="restarting"
        :error="error"
        :engine-started="session.engine.ready"
        @request-change="fn({ type: 'session.set_thinking', thinking: $event })"
      />
    </div>
  </WbCollapsible>
  <WbCollapsible
    v-model:open="open2"
    @update:open="fn2('sources', $event)"
    :title="t('workbench.env.diagnose')"
    class="wb-opt-sec"
  >
    <div class="wb-opt-body">
      <ul class="wb-opt-list">
        <li v-for="(source, index) in state2?.sources" :key="index">{{ index }} · {{ t(value[source] || 'workbench.env.system_source') }}</li>
      </ul>
      <p v-if="state2 &amp;&amp; !Object.keys(state2.sources).length">{{ t('wbInteg.noSources') }}</p>
      <p v-for="additionalDirectory in session.additionalDirectories" :key="additionalDirectory">{{ additionalDirectory }}</p>
      <AddSessionFolder v-if="session.state !== 'archived'" :session-id="session.id" />
    </div>
  </WbCollapsible>
  <WorkbenchContextMenu :target="{ kind: 'session', sessionId: session.id, source: 'session' }" :bridge="bridge" />
  <p v-if="error" class="wb-opt-error" role="alert">{{ error }}</p>
</template>

<style scoped>
.wb-opt-sec {
  margin: 0;
}

.wb-opt-sec,
.wb-opt-summary {
  font-family: var(--font-body,system-ui,sans-serif);
}

.wb-opt-hint {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 10px 0 0;
}

.wb-opt-summary {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 6px;
  padding: 7px 0;
  text-align: left;
  transition: color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: 100%;
}

.wb-opt-summary:hover {
  color: var(--wb-fg-0);
}

.wb-opt-summary:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-opt-chev {
  color: var(--wb-fg-3);
  flex: none;
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-opt-chev.is-open {
  transform: rotate(90deg);
}

.wb-opt-body {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 2px 0 8px 18px;
}

.wb-opt-body p {
  margin: 2px 0;
  overflow-wrap: anywhere;
}

.wb-opt-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-opt-list li {
  font-family: var(--font-mono,ui-monospace,monospace);
  overflow-wrap: anywhere;
  padding: 2px 0;
}

.wb-opt-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 4px 0;
}

@media (prefers-reduced-motion:reduce) {
  .wb-opt-chev,
  .wb-opt-summary {
    transition: none;
  }
}
</style>
