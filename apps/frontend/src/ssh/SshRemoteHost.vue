<script lang="ts">
import { RefreshCwIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_G2e, fn_K2e2, fn_Q2e2, fn_W2e2, fn_X2e2, fn_Y2e2, fn_z2e } from "@/shared/lib/collabHost.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import { createWorkbenchFetch, fn_sshClient } from "@/ssh/lib/sshApi.js";
import { fn_vn } from "@/ssh/lib/provisionApi.js";
import SshRemoteBanner from "@/ssh/SshRemoteBanner.vue";
import { const_ce, downloadBlob } from "@/ssh/lib/sshRemoteApi.js";

function fn_Sn(arg) {
  const map = new Map();
  async function fn(arg2) {
    const value = map.get(arg2);
    try {
      let status = await arg.host(arg2);
      for (; map.get(arg2) === value && value.listeners.size;) {
        value.last = {
          status
        };
        for (const item of [...value.listeners]) {
          item(value.last);
        }
        status = await arg.pollHost(arg2, status.rev);
      }
    } catch (error) {
      if (map.get(arg2) === value) {
        map.delete(arg2);
        for (const item of [...value.listeners]) {
          item({
            error
          });
        }
      }
    }
  }
  return {
    subscribe(arg2, arg3) {
      let value = map.get(arg2);
      if (value) {
        value.listeners.add(arg3);
        if (value.last) {
          arg3(value.last);
        }
      } else {
        value = {
          listeners: new Set([arg3]),
          last: null
        };
        map.set(arg2, value);
        fn(arg2);
      }
      const value2 = value;
      return () => {
        value2.listeners.delete(arg3);
        if (!value2.listeners.size && map.get(arg2) === value2) {
          map.delete(arg2);
        }
      };
    }
  };
}
const const_Cn = fn_Sn(const_ce);
</script>

<script setup lang="ts">
const props = defineProps({
  environmentId: {},
  connectionId: {},
  worktree: {
    type: Boolean
  },
  management: {
    type: Boolean
  },
  banner: {
    type: Boolean,
    default: true
  },
  panel: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['host']);
const {
  t,
  te
} = useI18n();
const state = ref('');
const status = ref(null);
const description = ref('');
const disabled = ref(false);
const ariaExpanded = ref(false);
const state2 = ref(null);
const state3 = ref([]);
const state4 = ref(false);
const modelValue = ref(false);
const state5 = ref(null);
const state6 = ref('');
const state7 = ref(0);
const now = ref(Date.now());
const computedValue = computed(() => !!status.value?.link.connected);
function fn(arg) {
  return fn_vn(arg?.error?.hint, t, te) ?? t('workbenchSession.requestFailed');
}
let value;
let value2;
watch(() => [props.connectionId, props.environmentId, state7.value], async (arg, arg2, arg3) => {
  let value3 = true;
  arg3(() => {
    value3 = false;
    value?.();
    value = undefined;
  });
  status.value = state2.value = null;
  ariaExpanded.value = false;
  state6.value = '';
  state3.value = [];
  description.value = state.value = '';
  try {
    const connectionId2 = props.connectionId || (await fn_sshClient(createWorkbenchFetch()).listEnvironments()).find(environment => environment.id === props.environmentId)?.connectionId;
    if (!value3) return;
    if (!connectionId2) throw new Error();
    state.value = connectionId2;
    value = const_Cn.subscribe(connectionId2, arg4 => {
      if (value3) {
        if ('error' in arg4) {
          description.value = fn(arg4.error);
          return;
        }
        status.value = arg4.status;
        emit('host', status.value.hostLabel);
      }
    });
  } catch (error) {
    if (value3) {
      description.value = fn(error);
    }
  }
}, {
  immediate: true
});
watch(() => props.banner && !!status.value && !computedValue.value, arg => {
  clearInterval(value2);
  value2 = arg ? setInterval2(() => {
    now.value = Date.now();
  }, 1000) : undefined;
}, {
  immediate: true
});
onBeforeUnmount(() => {
  clearInterval(value2);
  value?.();
});
async function fn2(arg) {
  if (!(disabled.value || !state.value)) {
    disabled.value = true;
    description.value = '';
    try {
      await arg(state.value);
    } catch (error) {
      description.value = fn(error);
    } finally {
      disabled.value = false;
    }
  }
}
async function fn3(arg) {
  const environmentId2 = props.environmentId,
    [value3, value4, value5, value6] = await Promise.all([const_ce.layout(), const_ce.attribution(arg), const_ce.logs(arg), environmentId2 ? const_ce.capabilities(environmentId2, !!props.worktree) : null]);
  if (state.value !== arg || props.environmentId !== environmentId2) return;
  const reasons = value6 ? fn_z2e(value6.offlineEdits?.reasons ?? []).map(item => te(item) ? t(item) : item.split('.').pop()).join(t('wbWave6.listSeparator')) : '',
    capabilities = value6 ? fn_W2e2(value6).map(item => item.params && 'reasons' in item.params ? {
      ...item,
      params: {
        ...item.params,
        reasons
      }
    } : item) : [];
  state2.value = {
    layout: fn_G2e(value3),
    attribution: fn_Y2e2(value4),
    logs: fn_X2e2(value5),
    capabilities
  };
}
function handleClick() {
  ariaExpanded.value = !ariaExpanded.value;
  if (ariaExpanded.value && !state2.value) {
    fn2(fn3);
  }
}
async function fn4(arg) {
  const value3 = state6.value;
  if (!value3) return;
  state6.value = '';
  const value4 = await const_ce.downloadLog(arg, value3);
  if (!value4) throw new Error();
  downloadBlob(new Blob([value4.content], {
    type: 'text/plain'
  }), value4.path);
}
</script>

<template>
  <div class="ssh-host" :class="{ 'is-panel': panel }" :aria-busy="disabled">
    <SshRemoteBanner
      v-if="banner &amp;&amp; status"
      :status="status"
      :now="now"
      @retry="fn2(arg => const_ce.retry(arg))"
      @stop-auto="fn2(arg => const_ce.setAutoReconnect(arg, false))"
      @resume-auto="fn2(arg => const_ce.setAutoReconnect(arg, true))"
      @answer="(arg, answer) => fn2(arg2 => const_ce.answerPrompt(arg2, arg, { answer }))"
      @cancel="fn2(arg => const_ce.answerPrompt(arg, $event, { cancel: true }))"
    />
    <WbAlert v-if="description &amp;&amp; (panel || !status)" variant="danger" :description="description">
      <template #action>
        <WbButton size="xs" variant="outline" @click="state7++">{{ t('workbenchSession.retry') }}</WbButton>
      </template>
    </WbAlert>
    <section
      v-if="panel &amp;&amp; status"
      class="ssh-host__panel"
      :aria-label="t('wbWave6.remoteStatus', { host: status.hostLabel })"
      data-ssh-remote-status=""
    >
      <div class="ssh-host__line">
        <span class="ssh-host__dot" :class="computedValue ? 'is-on' : 'is-off'" aria-hidden="true" />
        <span class="ssh-host__name">{{ status.hostLabel }}</span>
        <span class="ssh-host__state">{{ t(computedValue ? 'wbWave6.helperOnline' : 'wbWave6.helperOffline') }}</span>
        <span class="ssh-host__meta">{{ t('wbWave6.engineSessions', { count: status.sessions.length }) }}</span>
      </div>
      <div class="ssh-host__actions">
        <button
          type="button"
          class="ssh-host__action"
          :disabled="disabled"
          data-ssh-remote-repair=""
          @click="fn2(arg => const_ce.retry(arg))"
        ><RefreshCwIcon :size="13" :stroke-width="1.75" aria-hidden="true" />{{ t('wbWave6.repair') }}</button>
        <button
          type="button"
          class="ssh-host__action"
          :aria-expanded="ariaExpanded"
          :disabled="disabled &amp;&amp; !ariaExpanded &amp;&amp; !state2"
          data-ssh-remote-details=""
          @click="handleClick"
        >{{ t('wbWave6.diagnostics') }}</button>
        <button
          v-if="environmentId"
          type="button"
          class="ssh-host__action"
          :disabled="disabled"
          @click="fn2(async () => { state3 = fn_K2e2(await const_ce.longTaskCheck(environmentId)) })"
        >{{ t('wbWave6.longCheck') }}</button>
      </div>
      <ul v-if="state3.length" class="ssh-host__list">
        <li v-for="item in state3" :key="item.labelKey">
          <span>{{ t(item.labelKey) }}</span>
          <WbBadge size="sm" :variant="item.status === 'pass' ? 'success' : 'warning'">{{ t(`wbWave6.check.${item.status}`) }}</WbBadge>
          <small v-if="item.adviceKey">{{ t(item.adviceKey) }}</small>
        </li>
      </ul>
      <Transition name="ssh-host-reveal">
        <div v-if="ariaExpanded &amp;&amp; state2" class="ssh-host__reveal" data-ssh-remote-diagnostics="">
          <div class="ssh-host__details">
            <p v-if="status.link.hello" class="ssh-host__meta">{{ t('wbWave6.versions', { helper: status.link.hello.helper, engine: status.link.hello.engine || '—' }) }}</p>
            <ul v-if="state2.attribution.length || state2.capabilities.length" class="ssh-host__list">
              <li v-for="item in [...state2.attribution, ...state2.capabilities]" :key="item.key">{{ t(item.key, item.params ?? {}) }}</li>
            </ul>
            <dl class="ssh-host__paths">
              <template v-for="item in state2.layout" :key="item.path">
                <dt>{{ t(item.purposeKey) }}</dt>
                <dd>
                  <code>{{ item.path }}</code>
                </dd>
              </template>
            </dl>
            <p class="ssh-host__meta">{{ t(state2.logs.noteKey) }}</p>
            <div class="ssh-host__actions">
              <button
                v-for="(row, index) in state2.logs.rows"
                :key="row.path"
                type="button"
                class="ssh-host__action"
                @click="state6 = index === 0 ? 'current' : 'old'"
              >{{ t(row.labelKey) }}</button>
            </div>
            <div v-if="state6" class="ssh-host__confirm">
              <p>{{ t(state2.logs.downloadConfirmKey) }}</p>
              <div class="ssh-host__actions-row">
                <WbButton size="xs" variant="default" :loading="disabled" @click="fn2(fn4)">{{ t('wbWave6.download') }}</WbButton>
                <WbButton size="xs" variant="ghost" @click="state6 = ''">{{ t('workbenchSession.cancel') }}</WbButton>
              </div>
            </div>
          </div>
        </div>
      </Transition>
      <template v-if="management">
        <WbButton
          v-if="!state4"
          size="xs"
          variant="destructive-outline"
          :disabled="disabled"
          @click="state4 = true"
        >{{ t('workbench.sshRemote.cleanup.title') }}</WbButton>
        <div v-else class="ssh-host__confirm">
          <ol class="ssh-host__steps">
            <li v-for="item in fn_Q2e2().slice(0, 3)" :key="item">{{ t(item) }}</li>
          </ol>
          <label class="ssh-host__check">
            <WbCheckbox v-model="modelValue" />
            <span>{{ t('workbench.sshRemote.cleanup.remove_folder') }}</span>
          </label>
          <div class="ssh-host__actions-row">
            <WbButton
              size="xs"
              variant="destructive"
              :loading="disabled"
              @click="fn2(async arg => { state5 = await const_ce.cleanup(arg, modelValue); state4 = modelValue = false; });"
            >{{ t('wbWave6.confirmCleanup') }}</WbButton>
            <WbButton size="xs" variant="ghost" @click="state4 = modelValue = false">{{ t('workbenchSession.cancel') }}</WbButton>
          </div>
        </div>
        <p v-if="state5" class="ssh-host__meta" role="status">{{ t('wbWave6.cleanupResult', { count: state5.stoppedSessions, remaining: state5.leftovers.ours.length }) }} <span v-if="state5.otherComputers">{{ t('workbench.sshRemote.cleanup.other_computers') }}</span></p>
      </template>
    </section>
  </div>
</template>

<style scoped>
.ssh-host {
  color: var(--wb-fg-1);
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 8px;
  min-width: 0;
}

.ssh-host__panel {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.ssh-host__line {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.ssh-host__dot {
  background: var(--wb-fg-3);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 7px;
  transition: background var(--wb-dur-fast) var(--wb-ease-out);
  width: 7px;
}

.ssh-host__dot.is-on {
  background: var(--wb-success);
}

.ssh-host__dot.is-off {
  background: var(--wb-warning);
}

.ssh-host__name {
  color: var(--wb-fg-0);
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ssh-host__state {
  color: var(--wb-fg-1);
}

.ssh-host__meta {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 0;
  overflow-wrap: anywhere;
}

.ssh-host__actions {
  gap: 4px;
  margin-left: -6px;
}

.ssh-host__actions,
.ssh-host__actions-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.ssh-host__actions-row {
  gap: 8px;
}

.ssh-host__action {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: var(--wb-text-xs);
  gap: 5px;
  height: 26px;
  outline: none;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.ssh-host__action:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.ssh-host__action[aria-expanded=true] {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.ssh-host__action:disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity);
}

.ssh-host__action:focus-visible {
  box-shadow: var(--wb-ring);
}

.ssh-host__reveal {
  display: grid;
  grid-template-rows: 1fr;
}

.ssh-host__details {
  display: grid;
  gap: 8px;
  min-height: 0;
  overflow: hidden;
}

.ssh-host__details > :deep(:first-child) {
  border-top: 1px solid var(--wb-border);
  padding-top: 8px;
}

.ssh-host__list {
  color: var(--wb-fg-1);
  display: grid;
  font-size: var(--wb-text-xs);
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-host__list li {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  overflow-wrap: anywhere;
}

.ssh-host__list small {
  color: var(--wb-fg-2);
  flex-basis: 100%;
  font-size: var(--wb-text-xs);
}

.ssh-host__paths {
  display: grid;
  font-size: var(--wb-text-xs);
  gap: 2px 0;
  grid-template-columns: minmax(0,1fr);
  margin: 0;
}

.ssh-host__paths dt {
  color: var(--wb-fg-2);
}

.ssh-host__paths dd {
  margin: 0 0 6px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.ssh-host__paths code {
  color: var(--wb-fg-1);
  font: var(--wb-text-xs)/1.5 var(--font-mono,ui-monospace,monospace);
}

.ssh-host__confirm {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: grid;
  gap: 8px;
  padding: 10px 12px;
}

.ssh-host__confirm p,
.ssh-host__steps {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.ssh-host__steps {
  padding-left: 18px;
}

.ssh-host__check {
  align-items: center;
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-xs);
  gap: 8px;
}

.ssh-host-reveal-enter-active,
.ssh-host-reveal-leave-active {
  transition: grid-template-rows var(--wb-dur-normal) var(--wb-ease-out),opacity var(--wb-dur-normal) var(--wb-ease-out);
}

.ssh-host-reveal-enter-from,
.ssh-host-reveal-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
}

@media (prefers-reduced-motion:reduce) {
  .ssh-host-reveal-enter-active,
  .ssh-host-reveal-leave-active,
  .ssh-host__action,
  .ssh-host__dot {
    transition: none !important;
  }
}
</style>
