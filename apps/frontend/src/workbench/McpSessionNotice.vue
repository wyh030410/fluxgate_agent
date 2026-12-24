<script setup lang="ts">
import { LogInIcon, RefreshCwIcon, RotateCwIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { const_mcpAdd, fn_lEe, fn_lbe } from "@/shared/lib/mcpApi.js";
import { mcpErrorCode, signInMcp } from "@/shared/lib/mcpSignIn.js";

const props = defineProps({
  sessionId: {},
  engineReady: {},
  revision: {},
  projectId: {},
  // The last `mcp.status` of the running engine; undefined or null before the first one.
  status: {}
});
const {
  t,
  te,
  locale
} = useI18n();
const state2 = ref(null);
// Controls need an engine that can be spoken to; the servers of this app itself are not the user's to switch.
const live = computed(() => !!state2.value?.live && !!state2.value.engineAlive);
const computedValue = computed(() => {
  const servers = live.value ? props.status ?? state2.value.servers : null;
  return servers ? servers.map(server => ({
    ...server,
    toolCount: server.tools.length
  })) : fn_lEe(props.engineReady).filter(server => !live.value || !/^fluxgate[_-]/i.test(server.name));
});
const restarting = ref(false);
async function restart() {
  if (restarting.value) return;
  restarting.value = true;
  try {
    await fn_lbe('session.restart_engine', { sessionId: props.sessionId });
  } catch {} finally {
    restarting.value = false;
    await fn3();
  }
}
const busy = ref(new Set());
const failure = ref({});
async function act(name, run) {
  if (busy.value.has(name)) return;
  busy.value = new Set([...busy.value, name]);
  failure.value = { ...failure.value, [name]: null };
  try {
    await run();
  } catch (error) {
    const code = mcpErrorCode(error), key = `workbenchMcp.error.${code}`;
    failure.value = { ...failure.value, [name]: t(te(key) ? key : 'workbenchMcp.error.mcp_connect_failed') };
  } finally {
    busy.value = new Set([...busy.value].filter(item => item !== name));
    await fn3();
  }
}
const reconnect = name => act(name, () => const_mcpAdd.reconnect(props.sessionId, name));
const toggle = (name, enabled) => act(name, () => const_mcpAdd.toggle(props.sessionId, name, enabled));
const signIn = name => act(name, async () => {
  const { servers } = await const_mcpAdd.list(props.projectId ?? null),
    server = servers.find(item => item.name === name && !item.overriddenBy);
  if (server) await signInMcp(server.id, { lang: String(locale.value).startsWith('zh') ? 'zh' : 'en' });
});
const computedValue2 = computed(() => state2.value?.applied?.skipped ?? []);
// A server that is switched off has no process either: only one that should run is "gone".
const computedValue3 = computed(() => new Set((state2.value?.processes ?? []).filter(process => !process.alive && computedValue.value.find(item => item.name === process.name)?.status !== 'disabled').map(item => item.name)));
function fn(arg) {
  const value = `workbench.ext.mcp.session.status.${arg}`;
  return te(value) ? t(value) : arg;
}
function fn2(arg) {
  const value = `workbench.ext.mcp.session.skipReason.${arg}`;
  return te(value) ? t(value) : arg;
}
async function fn3() {
  if (props.sessionId) try {
    state2.value = await const_mcpAdd.sessionStatus(props.sessionId);
  } catch {
    state2.value = null;
  }
}
onMounted(fn3);
watch(() => [props.sessionId, props.engineReady, props.revision, props.status], fn3);
</script>

<template>
  <div
    v-if="state2?.restartRequired || computedValue.length || computedValue2.length"
    class="wb-mcp-session"
    role="status"
  >
    <span class="wb-mcp-session-title">{{ t('workbench.ext.mcp.title') }}</span>
    <div v-if="state2?.restartRequired" class="wb-mcp-session-restart">
      <span class="wb-mcp-dot is-warn" aria-hidden="true" />
      <span>{{ t('workbench.ext.mcp.session.restartRequired') }}</span>
      <WbButton
        variant="outline"
        size="sm"
        :loading="restarting"
        :disabled="restarting"
        @click="restart"
      >
        <RotateCwIcon :size="14" :stroke-width="1.75" />
        <span>{{ t('workbench.ext.mcp.session.restart') }}</span>
      </WbButton>
    </div>
    <ul v-if="computedValue.length || computedValue2.length" class="wb-mcp-session-list">
      <li v-for="item in computedValue" :key="item.name" :data-mcp-server="item.name" :data-mcp-status="computedValue3.has(item.name) ? 'gone' : item.status">
        <span
          class="wb-mcp-dot"
          :class="computedValue3.has(item.name) || item.status === 'failed' ? 'is-error' : item.status === 'connected' ? 'is-done' : item.status === 'needs-auth' ? 'is-warn' : item.status === 'disabled' ? '' : 'is-brand'"
          aria-hidden="true"
        />
        <span class="wb-mcp-session-name">{{ item.name }}</span>
        <span v-if="!computedValue3.has(item.name)" class="wb-mcp-session-meta">{{ fn(item.status) }}<template v-if="item.status === 'connected'"> · {{ t('workbench.ext.mcp.tools', { n: item.toolCount }) }}</template></span>
        <span v-if="computedValue3.has(item.name)" class="wb-mcp-session-gone">{{ t('workbench.ext.mcp.session.processGone') }}</span>
        <span v-if="live" class="wb-mcp-session-actions">
          <WbButton
            v-if="item.status === 'needs-auth'"
            variant="outline"
            size="xs"
            data-mcp-action="sign-in"
            :disabled="busy.has(item.name)"
            @click="signIn(item.name)"
          >
            <LogInIcon :size="13" :stroke-width="1.75" />
            <span>{{ t('workbenchMcp.signIn') }}</span>
          </WbButton>
          <WbTooltip v-if="item.status !== 'disabled'" :text="t('workbenchMcp.reconnect')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              data-mcp-action="reconnect"
              :loading="busy.has(item.name)"
              :disabled="busy.has(item.name)"
              :aria-label="`${t('workbenchMcp.reconnect')} ${item.name}`"
              @click="reconnect(item.name)"
            >
              <RefreshCwIcon :size="14" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbSwitch
            role="switch"
            data-mcp-action="toggle"
            :model-value="item.status !== 'disabled'"
            :disabled="busy.has(item.name)"
            :aria-label="t('workbenchMcp.useHere', { name: item.name })"
            @update:model-value="value => toggle(item.name, value)"
          />
        </span>
        <span v-if="failure[item.name] || item.status === 'failed' && item.error" class="wb-mcp-session-error" role="alert">{{ failure[item.name] || item.error }}</span>
      </li>
      <li v-for="item in computedValue2" :key="`skip-${item.name}`">
        <span class="wb-mcp-dot is-warn" aria-hidden="true" />
        <span class="wb-mcp-session-name">{{ t('workbench.ext.mcp.session.skipped', { name: item.name }) }}</span>
        <span class="wb-mcp-session-meta">{{ fn2(item.reason) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wb-mcp-session-title {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
}

.wb-mcp-session {
  color: var(--wb-fg-2);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-xs);
  gap: 8px;
}

.wb-mcp-session-restart {
  align-items: center;
  color: var(--wb-fg-1);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-mcp-session-list .wb-mcp-dot,
.wb-mcp-session-restart .wb-mcp-dot {
  margin-top: 0;
}

.wb-mcp-session-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-mcp-session-actions {
  align-items: center;
  display: flex;
  gap: 4px;
  margin-inline-start: auto;
}

.wb-mcp-session-error {
  color: var(--wb-danger-fg);
  flex-basis: 100%;
  overflow-wrap: anywhere;
  padding-inline-start: 16px;
}

.wb-mcp-session-list li {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.wb-mcp-session-name {
  color: var(--wb-fg-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mcp-session-meta {
  color: var(--wb-fg-3);
  white-space: nowrap;
}

.wb-mcp-session-gone {
  color: var(--wb-danger-fg);
  white-space: nowrap;
}
</style>
