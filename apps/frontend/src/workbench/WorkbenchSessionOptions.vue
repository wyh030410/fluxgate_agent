<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbCollapsible from "@/shared/WbCollapsible.vue";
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
const state2 = ref(null);
const open2 = ref(false);
const error = ref('');
const value = {
  system: 'workbench.env.system_source',
  saved: 'workbench.env.saved_source',
  settings: 'workbench.env.settings_source'
};
async function fn2(arg, arg2) {
  if (arg2) try {
    state2.value = await workbenchHost.api.get('/environments/sessions/' + encodeURIComponent(props.session.id) + '/sources');
  } catch {
    error.value = t('workbenchSession.requestFailed');
  }
}
</script>

<template>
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
