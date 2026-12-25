<script lang="ts">
import { ChevronRightIcon, DownloadIcon, LayoutGridIcon, LogInIcon, PackageIcon, PencilIcon, PlusIcon, RefreshCwIcon, ScrollTextIcon, Trash2Icon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { const_mcpAdd, fn_Li2 } from "@/shared/lib/mcpApi.js";
import { allowedVariables, startVariables, variableRows } from "@/shared/lib/mcpProject.js";
import { mcpErrorCode, signInMcp } from "@/shared/lib/mcpSignIn.js";
import { useWithoutFolder } from "@/shared/lib/projectScope.js";
import McpClientDialog from "@/shared/McpClientDialog.vue";
import McpShownPairs from "@/shared/McpShownPairs.vue";
import McpToolRules from "@/shared/McpToolRules.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import McpImportDialog from "@/shared/McpImportDialog.vue";
import McpInstallDialog from "@/shared/McpInstallDialog.vue";
import McpLogDialog from "@/shared/McpLogDialog.vue";
import McpServerEditor from "@/shared/McpServerEditor.vue";
import McpCatalogDialog from "@/shared/McpCatalogDialog.vue";
import { presetOf } from "@/shared/lib/mcpCatalog.js";

function fn_wbe(arg) {
  switch (arg) {
    case 'connected':
      return 'is-done';
    case 'failed':
      return 'is-error';
    case 'install_required':
      return 'is-warn';
    case 'testing':
      return 'is-brand';
    default:
      return '';
  }
}
function fn_kbe(arg) {
  return `workbench.ext.mcp.state.${arg}`;
}
function fn_Sbe(arg) {
  return `workbench.ext.mcp.error.${arg || 'unknown'}`;
}
function fn_Yy(arg) {
  if (arg.transport === 'stdio') return [arg.command ?? '', ...(arg.args ?? [])].join(' ').trim();
  try {
    return new URL(arg.url ?? '').host;
  } catch {
    return arg.url ?? '';
  }
}
function fn_Abe(arg) {
  return arg.some(item => item.state === 'testing' || item.auth?.state === 'signing_in' || item.installJob?.state === 'running');
}
function fn_Rbe(arg) {
  const servers = shallowRef([]),
    loading = ref(false),
    loadError = ref(null);
  let value = null;
  async function refresh2() {
    loading.value = servers.value.length === 0;
    try {
      const value2 = await const_mcpAdd.list(arg());
      servers.value = value2.servers;
      loadError.value = null;
    } catch (error2) {
      loadError.value = fn_Li2(error2).code;
    } finally {
      loading.value = false;
      fn();
    }
  }
  function fn() {
    if (value) {
      clearTimeout(value);
      value = null;
    }
    if (fn_Abe(servers.value)) {
      value = setTimeout(() => {
        refresh2();
      }, 1000);
    }
  }
  function put(arg2) {
    const value2 = servers.value.slice(),
      index = value2.findIndex(item => item.id === arg2.id);
    if (index >= 0) {
      value2[index] = arg2;
    } else {
      value2.push(arg2);
    }
    servers.value = value2;
    fn();
  }
  function drop(arg2) {
    servers.value = servers.value.filter(server => server.id !== arg2);
  }
  return onBeforeUnmount(() => {
    if (value) {
      clearTimeout(value);
    }
  }), {
    servers,
    loading,
    loadError,
    refresh: refresh2,
    put,
    drop
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  projectId: {}
});
const emit = defineEmits(['changed']);
const {
  t,
  te,
  locale
} = useI18n();
const projectId2 = computed(() => props.projectId ?? null);
const withoutFolder = useWithoutFolder(() => props.projectId);
// What could not be done, by the id of the server or the name of the entry in .mcp.json.
const problems = ref({});
function tell(key, error2) {
  problems.value = {
    ...problems.value,
    [key]: error2 ? t('workbench.ext.mcp.requestFailed', {
      code: fn_Li2(error2).code
    }) : null
  };
}
const {
  servers,
  loading,
  loadError,
  refresh: refresh2,
  put,
  drop
} = fn_Rbe(() => projectId2.value);
const state4 = shallowRef(null);
const open2 = ref(false);
const server = ref(null);
const open3 = ref(false);
const server2 = ref(null);
const state5 = ref(null);
const state6 = ref(null);
const loading2 = ref(false);
const disabled = ref(false);
const state7 = ref(new Set());
const state8 = ref({});
const fn = arg => `${arg.name}|${arg.fingerprint}`;
function fn2(arg) {
  return state8.value[fn(arg)] ?? startVariables(arg);
}
function fn3(arg, arg2, arg3) {
  state8.value = {
    ...state8.value,
    [fn(arg)]: {
      ...fn2(arg),
      [arg2]: arg3
    }
  };
}
const set25 = new Set(['command_not_found', 'timeout', 'auth_failed', 'crashed', 'protocol_error', 'connect_failed']);
const fn4 = arg => arg && set25.has(arg) ? `workbench.ext.mcp.errorHint.${arg}` : null;
function fn5(arg) {
  return arg === 'connected' ? 'success' : arg === 'failed' ? 'danger' : arg === 'install_required' ? 'warning' : arg === 'testing' ? 'info' : 'secondary';
}
const computedValue = computed(() => [{
  id: 'project',
  labelKey: withoutFolder.value ? 'workbench.ext.withoutFolder' : 'workbench.ext.mcp.groupProject',
  items: servers.value.filter(server4 => server4.scope === 'project')
}, {
  id: 'user',
  labelKey: 'workbench.ext.mcp.groupUser',
  items: servers.value.filter(server4 => server4.scope === 'user')
}]);
const server3 = computed(() => state5.value ? servers.value.find(server4 => server4.id === state5.value.id) ?? state5.value : null);
async function fn6() {
  if (!projectId2.value) {
    state4.value = null;
    return;
  }
  try {
    state4.value = await const_mcpAdd.projectFile(projectId2.value);
  } catch {
    state4.value = null;
  }
}
onMounted(() => {
  refresh2();
  fn6();
});
watch(projectId2, () => {
  refresh2();
  fn6();
});
const choosing = ref(false);
const preset = ref(null);
/** Picking a known server opens the usual form with its address in it. */
function pickKnown(entry) {
  choosing.value = false;
  fn7(null, presetOf(entry));
}
function fn7(value, start = null) {
  preset.value = start;
  server.value = value;
  open2.value = true;
}
async function handleSaved(arg) {
  open2.value = false;
  put(arg);
  emit('changed');
  if (arg.enabled && arg.state !== 'install_required') {
    await fn8(arg);
  }
}
function handleImported(arg) {
  for (const item of arg) {
    put(item);
  }
  emit('changed');
}
async function fn8(arg) {
  tell(arg.id);
  put({
    ...arg,
    state: 'testing'
  });
  try {
    const value = await const_mcpAdd.test(arg.id);
    put(value.server);
  } catch (error2) {
    refresh2();
    tell(arg.id, error2);
  }
}
const needsSignIn = value => value.enabled && value.state !== 'testing' && (value.auth?.state === 'required' || value.auth?.state === 'signing_in' && value.state === 'failed');
const openTools = ref(null);
const authBusy = ref(null);
const authFailed = ref({});
function authError(value) {
  const code = authFailed.value[value.id] ?? value.auth?.error;
  if (!code) return null;
  const key = `workbenchMcp.error.${code}`;
  return t(te(key) ? key : 'workbenchMcp.error.failed');
}
async function auth(value, run) {
  if (authBusy.value) return;
  authBusy.value = value.id;
  authFailed.value = {
    ...authFailed.value,
    [value.id]: null
  };
  try {
    const server4 = await run();
    if (server4) put(server4);
    emit('changed');
  } catch (error2) {
    authFailed.value = {
      ...authFailed.value,
      [value.id]: mcpErrorCode(error2)
    };
  } finally {
    authBusy.value = null;
    refresh2();
  }
}
const clientFor = ref(null);
// A server that registers no apps needs the client id the user got from it.
const wantsClient = value => !!value.auth?.clientId || ['client_id_required', 'registration_failed'].includes(authFailed.value[value.id] ?? value.auth?.error);
function signInWith(client) {
  const value = clientFor.value;
  clientFor.value = null;
  signIn(value, client);
}
// Finding the page to sign in at takes a moment; it can be cancelled then, too.
const starting = ref(null);
const signIn = (value, client = {}) => auth(value, async () => {
  starting.value = value.id;
  try {
    return await signInMcp(value.id, {
      ...client,
      lang: String(locale.value).startsWith('zh') ? 'zh' : 'en'
    });
  } catch (error2) {
    if (mcpErrorCode(error2) !== 'cancelled') throw error2;
  } finally {
    starting.value = null;
  }
});
const cancelSignIn = value => {
  const cancel = async () => (await const_mcpAdd.oauthCancel(value.id)).server;
  // The answer to the start that is still running ends it.
  return starting.value === value.id ? cancel().then(put, () => {}) : auth(value, cancel);
};
const signOut = value => auth(value, async () => (await const_mcpAdd.oauthSignOut(value.id)).server);
async function fn9(arg) {
  const set26 = new Set(state7.value);
  set26.add(arg.id);
  state7.value = set26;
  tell(arg.id);
  try {
    const value = await const_mcpAdd.setEnabled(arg.id, !arg.enabled);
    put(value.server);
    emit('changed');
  } catch (error2) {
    tell(arg.id, error2);
    refresh2();
  } finally {
    const set27 = new Set(state7.value);
    set27.delete(arg.id);
    state7.value = set27;
  }
}
async function handleConfirm() {
  const value = state6.value;
  if (value) {
    loading2.value = true;
    tell(value.id);
    try {
      await const_mcpAdd.remove(value.id);
      drop(value.id);
      emit('changed');
      fn6();
    } catch (error2) {
      tell(value.id, error2);
    } finally {
      loading2.value = false;
      state6.value = null;
    }
  }
}
async function fn10(arg, arg2) {
  if (projectId2.value) {
    disabled.value = true;
    tell(arg.name);
    try {
      await const_mcpAdd.decideProject(projectId2.value, arg.name, arg.fingerprint, arg2, arg2 === 'approve' ? allowedVariables(arg, fn2(arg)) : []);
      emit('changed');
    } catch (error2) {
      tell(arg.name, error2);
    } finally {
      disabled.value = false;
      await Promise.all([refresh2(), fn6()]);
    }
  }
}
</script>

<template>
  <section class="wb-mcp-section" :aria-label="t('workbench.ext.mcp.title')">
    <header class="wb-mcp-head">
      <div class="wb-mcp-head-text">
        <h3 class="wb-mcp-title">{{ t('workbench.ext.mcp.title') }}</h3>
        <p class="wb-mcp-note">{{ t('workbench.ext.mcp.desc') }}</p>
      </div>
      <div class="wb-mcp-head-actions">
        <WbButton variant="outline" size="sm" @click="open3 = true">
          <DownloadIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbench.ext.mcp.importFromDesktop') }}</span>
        </WbButton>
        <WbButton variant="outline" size="sm" data-testid="wb-mcp-catalog-open" @click="choosing = true">
          <LayoutGridIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbenchMcp.catalog.open') }}</span>
        </WbButton>
        <WbButton variant="default" size="sm" @click="fn7(null)">
          <PlusIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbench.ext.mcp.add') }}</span>
        </WbButton>
      </div>
    </header>
    <div v-if="loading" class="wb-mcp-skeleton-list" aria-busy="true">
      <WbSkeleton height="56px" />
      <WbSkeleton height="56px" />
    </div>
    <WbAlert v-else-if="loadError" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="sm" @click="refresh2">{{ t('workbench.ext.mcp.retry') }}</WbButton>
      </template>
    </WbAlert>
    <div v-else-if="servers.length === 0" class="wb-mcp-empty">
      <span class="wb-mcp-note">{{ t('workbench.ext.mcp.empty') }}</span>
      <WbButton variant="outline" size="sm" @click="fn7(null)">{{ t('workbench.ext.mcp.add') }}</WbButton>
      <WbButton variant="ghost" size="sm" @click="open3 = true">{{ t('workbench.ext.mcp.importFromDesktop') }}</WbButton>
    </div>
    <template v-for="item in computedValue" :key="item.id">
      <div v-if="item.items.length" class="wb-mcp-group">
        <div class="wb-mcp-group-label">{{ t(item.labelKey) }}</div>
        <ul class="wb-mcp-list">
          <li
            v-for="value in item.items"
            :key="value.id"
            class="wb-mcp-row"
            :class="{ 'is-off': !value.enabled }"
          >
            <span class="wb-mcp-dot" :class="needsSignIn(value) ? 'is-warn' : fn_wbe(value.state)" aria-hidden="true" />
            <div class="wb-mcp-row-main">
              <div class="wb-mcp-row-title">
                <span class="wb-mcp-name">{{ value.name }}</span>
                <WbBadge variant="outline" size="sm">{{ t(`workbench.ext.mcp.editor.${value.transport}`) }}</WbBadge>
                <WbBadge :variant="needsSignIn(value) ? 'warning' : fn5(value.state)" size="sm" role="status">{{ needsSignIn(value) ? t('workbenchMcp.required') : value.state === 'connected' && value.lastTest ? t('workbench.ext.mcp.tools', { n: value.lastTest.toolCount }) : t(fn_kbe(value.state)) }}</WbBadge>
              </div>
              <div class="wb-mcp-target wb-mcp-mono" :title="fn_Yy(value)">{{ fn_Yy(value) }}</div>
              <div v-if="value.state === 'failed' &amp;&amp; value.lastTest &amp;&amp; !needsSignIn(value)" class="wb-mcp-err">{{ t(fn_Sbe(value.lastTest.errorKind)) }}<template v-if="value.lastTest.detail"> · {{ value.lastTest.detail }}</template><span v-if="fn4(value.lastTest.errorKind)" class="wb-mcp-note wb-mcp-block">{{ t(fn4(value.lastTest.errorKind)) }}</span></div>
              <div v-if="authError(value)" class="wb-mcp-err" role="alert" data-testid="wb-mcp-auth-error">{{ authError(value) }}</div>
              <div v-if="problems[value.id]" class="wb-mcp-err" role="alert">{{ problems[value.id] }}</div>
              <div v-if="value.auth?.state === 'signing_in'" class="wb-mcp-note" role="status">{{ t('workbenchMcp.signingIn') }}</div>
              <div v-else-if="value.auth?.state === 'signed_in'" class="wb-mcp-signed wb-mcp-note">
                <span>{{ t('workbenchMcp.signedIn') }}</span>
                <WbButton variant="ghost" size="xs" data-testid="wb-mcp-sign-out" :disabled="!!authBusy" @click="signOut(value)">{{ t('workbenchMcp.signOut') }}</WbButton>
              </div>
              <button
                v-if="value.lastTest?.tools?.length"
                type="button"
                class="wb-mcp-tools-toggle"
                data-testid="wb-mcp-tools-toggle"
                :aria-expanded="openTools === value.id"
                @click="openTools = openTools === value.id ? null : value.id"
              >
                <ChevronRightIcon :size="13" :stroke-width="1.75" :class="{ 'is-open': openTools === value.id }" aria-hidden="true" />
                <span>{{ t('workbenchMcp.tools.title') }}</span>
              </button>
              <McpToolRules v-if="openTools === value.id && value.lastTest?.tools?.length" :server="value" />
              <div v-if="value.overriddenBy" class="wb-mcp-note">{{ t('workbench.ext.mcp.overridden') }}</div>
            </div>
            <div class="wb-mcp-row-actions">
              <WbButton
                v-if="value.auth?.state === 'signing_in' || starting === value.id"
                variant="outline"
                size="sm"
                data-testid="wb-mcp-sign-in-cancel"
                @click="cancelSignIn(value)"
              >{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
              <template v-else-if="value.auth?.state === 'required'">
              <WbButton
                v-if="wantsClient(value)"
                variant="ghost"
                size="sm"
                data-testid="wb-mcp-client-open"
                @click="clientFor = value"
              >{{ t('workbenchMcp.client.open') }}</WbButton>
              <WbButton
                variant="secondary"
                size="sm"
                data-testid="wb-mcp-sign-in"
                :loading="authBusy === value.id"
                :disabled="!!authBusy"
                @click="signIn(value)"
              >
                <LogInIcon :size="14" :stroke-width="1.75" />
                <span>{{ t('workbenchMcp.signIn') }}</span>
              </WbButton>
              </template>
              <WbButton
                v-if="value.state === 'install_required'"
                variant="secondary"
                size="sm"
                @click="state5 = value"
              >
                <PackageIcon :size="14" :stroke-width="1.75" />
                <span>{{ t('workbench.ext.mcp.install') }}</span>
              </WbButton>
              <WbTooltip :text="t('workbench.ext.mcp.test')">
                <WbButton
                  variant="ghost"
                  size="icon-sm"
                  :loading="value.state === 'testing'"
                  data-testid="wb-mcp-test"
                  :disabled="value.state === 'testing'"
                  :aria-label="t('workbench.ext.mcp.test')"
                  @click="fn8(value)"
                >
                  <RefreshCwIcon :size="15" :stroke-width="1.75" />
                </WbButton>
              </WbTooltip>
              <WbTooltip :text="t('workbench.ext.mcp.logs')">
                <WbButton
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="t('workbench.ext.mcp.logs')"
                  @click="server2 = value"
                >
                  <ScrollTextIcon :size="15" :stroke-width="1.75" />
                </WbButton>
              </WbTooltip>
              <WbTooltip :text="t('workbench.ext.mcp.edit')">
                <WbButton
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="t('workbench.ext.mcp.edit')"
                  @click="fn7(value)"
                >
                  <PencilIcon :size="15" :stroke-width="1.75" />
                </WbButton>
              </WbTooltip>
              <WbTooltip :text="t('workbench.ext.mcp.remove')">
                <WbButton
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="t('workbench.ext.mcp.remove')"
                  @click="state6 = value"
                >
                  <Trash2Icon :size="15" :stroke-width="1.75" />
                </WbButton>
              </WbTooltip>
              <WbSwitch
                role="switch"
                class="wb-mcp-switch-ctrl"
                :model-value="value.enabled"
                :disabled="state7.has(value.id)"
                :aria-label="`${t('workbench.ext.mcp.enable')} ${value.name}`"
                @update:modelValue="() => fn9(value)"
              />
            </div>
          </li>
        </ul>
      </div>
    </template>
    <div
      v-if="state4 &amp;&amp; state4.found &amp;&amp; state4.items.length"
      class="wb-mcp-group wb-mcp-project-file"
    >
      <div class="wb-mcp-group-label">{{ t('workbench.ext.mcp.project.title') }}</div>
      <p class="wb-mcp-note">{{ t('workbench.ext.mcp.project.note') }}</p>
      <ul class="wb-mcp-list">
        <li v-for="item in state4.items" :key="item.name" class="wb-mcp-row">
          <span
            class="wb-mcp-dot"
            :class="item.state === 'approved' ? 'is-done' : item.state === 'rejected' ? '' : 'is-warn'"
            aria-hidden="true"
          />
          <div class="wb-mcp-row-main">
            <div class="wb-mcp-row-title">
              <span class="wb-mcp-name">{{ item.name }}</span>
              <WbBadge
                :variant="item.state === 'approved' ? 'success' : item.state === 'rejected' ? 'secondary' : 'warning'"
                size="sm"
              >{{ t(`workbench.ext.mcp.project.state.${item.state}`) }}</WbBadge>
            </div>
            <div class="wb-mcp-target wb-mcp-mono">{{ item.transport === 'stdio' ? [item.command, ...item.args].join(' ') : item.url }}</div>
            <div v-if="item.targetChanged" class="wb-mcp-note">{{ t(`workbenchMcp.project.${item.transport === 'stdio' ? 'commandChanged' : 'urlChanged'}`) }}</div>
            <McpShownPairs :pairs="item.env" :removed="item.removed" :remote="item.transport !== 'stdio'" />
            <div v-if="item.overrides" class="wb-mcp-note">{{ t('workbenchMcp.project.overrides', { name: item.overrides }) }}</div>
            <div v-if="problems[item.name]" class="wb-mcp-err" role="alert">{{ problems[item.name] }}</div>
            <div v-if="!item.importable" class="wb-mcp-err">{{ t(`workbench.ext.mcp.import.skip.${item.skipReason || 'invalid_entry'}`) }}</div>
            <div v-else-if="item.variables?.length" class="wb-mcp-vars">
              <div class="wb-mcp-note">{{ t('workbench.ext.mcp.project.variables.title') }}</div>
              <label
                v-for="item2 in variableRows(item)"
                :key="item2.name"
                class="wb-mcp-var"
                :class="{ 'is-off': !item2.selectable }"
              >
                <WbCheckbox
                  v-if="item.state !== 'approved'"
                  :disabled="!item2.selectable || disabled"
                  :model-value="!!fn2(item)[item2.name]"
                  @update:modelValue="fn3(item, item2.name, $event)"
                />
                <span>{{ t(item2.key, item2.params) }}</span>
              </label>
              <div v-if="item.state === 'approved'" class="wb-mcp-note">{{ item.allowedVariables.length ? t('workbench.ext.mcp.project.variables.filled', { names: item.allowedVariables.join(', ') }) : t('workbench.ext.mcp.project.variables.noneFilled') }}</div>
            </div>
          </div>
          <div v-if="item.state !== 'approved'" class="wb-mcp-row-actions">
            <WbButton variant="ghost" size="sm" :disabled="disabled" @click="fn10(item, 'reject')">{{ t('workbench.ext.mcp.project.reject') }}</WbButton>
            <WbButton
              variant="secondary"
              size="sm"
              :disabled="disabled || !item.importable"
              @click="fn10(item, 'approve')"
            >{{ t('workbench.ext.mcp.project.approve') }}</WbButton>
          </div>
        </li>
      </ul>
    </div>
    <McpServerEditor
      :open="open2"
      :server="server"
      :preset="preset"
      :project-id="projectId2"
      :without-folder="withoutFolder"
      :default-scope="projectId2 &amp;&amp; !withoutFolder ? 'project' : 'user'"
      @close="open2 = false"
      @saved="handleSaved"
    />
    <McpCatalogDialog :open="choosing" :names="servers.map(item => item.name)" @close="choosing = false" @pick="pickKnown" />
    <McpClientDialog :server="clientFor" @close="clientFor = null" @submit="signInWith" />
    <McpImportDialog :open="open3" @close="open3 = false" @imported="handleImported" />
    <McpLogDialog :open="!!server2" :server="server2" @close="server2 = null" />
    <McpInstallDialog :open="!!state5" :server="server3" @close="state5 = null" @started="refresh2" />
    <ConfirmDialog
      :open="!!state6"
      :title="t('workbench.ext.mcp.removeTitle')"
      :message="state6 ? t('workbench.ext.mcp.removeMessage', { name: state6.name }) : ''"
      :confirm-text="t('workbench.ext.mcp.remove')"
      :loading="loading2"
      @cancel="state6 = null"
      @confirm="handleConfirm"
    />
  </section>
</template>

<style>
.wb-mcp-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wb-mcp-label {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.4;
}

.wb-mcp-note {
  color: var(--wb-fg-3);
  line-height: 1.5;
}

.wb-mcp-err,
.wb-mcp-note {
  font-size: var(--wb-text-xs);
}

.wb-mcp-err {
  color: var(--wb-danger-fg);
  line-height: 1.45;
}

.wb-mcp-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-mcp-pairs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-mcp-pair {
  align-items: center;
  display: grid;
  gap: 6px;
  grid-template-columns: minmax(0,.85fr) minmax(0,1.15fr) auto auto;
}

.wb-mcp-log {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-family: var(--font-mono,ui-monospace,monospace);
  line-height: 1.55;
  margin: 0;
  padding: 10px 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

.wb-mcp-chip,
.wb-mcp-log {
  font-size: var(--wb-text-xs);
}

.wb-mcp-chip {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-2);
  display: inline-flex;
  gap: 4px;
  line-height: 1.2;
  max-width: 100%;
  overflow: hidden;
  padding: 2px 6px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mcp-list {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  list-style: none;
  margin: 0;
  overflow: hidden;
  padding: 0;
}

.wb-mcp-row {
  align-items: flex-start;
  border-top: 1px solid var(--wb-border);
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-mcp-row:first-child {
  border-top: 0;
}

.wb-mcp-row:hover {
  background: var(--wb-bg-hover);
}

.wb-mcp-row.is-off .wb-mcp-name {
  color: var(--wb-fg-3);
}

.wb-mcp-dot {
  background: var(--wb-fg-placeholder);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 8px;
  margin-top: 6px;
  width: 8px;
}

.wb-mcp-dot.is-done {
  background: var(--wb-success);
}

.wb-mcp-dot.is-error {
  background: var(--wb-danger);
}

.wb-mcp-dot.is-warn {
  background: var(--wb-warning);
}

.wb-mcp-dot.is-brand {
  background: var(--wb-info);
}

.wb-mcp-row-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.wb-mcp-row-title {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.wb-mcp-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mcp-state {
  font-size: var(--wb-text-xs);
}

.wb-mcp-state,
.wb-mcp-target {
  color: var(--wb-fg-3);
  white-space: nowrap;
}

.wb-mcp-target {
  overflow: hidden;
  text-overflow: ellipsis;
}

.wb-mcp-row-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

html.lite .wb-mcp-row {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-mcp-row {
    transition: none;
  }
}

@media (max-width:640px) {
  .wb-mcp-row {
    flex-wrap: wrap;
  }
  .wb-mcp-row-actions {
    justify-content: flex-end;
    width: 100%;
  }
  .wb-mcp-pair {
    grid-template-columns: minmax(0,1fr) auto auto;
  }
}
</style>

<style scoped>
.wb-mcp-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.wb-mcp-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.wb-mcp-head-text {
  flex: 1 1 280px;
  min-width: 0;
}

.wb-mcp-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 4px;
}

.wb-mcp-head-text .wb-mcp-note {
  margin: 0;
}

.wb-mcp-head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-mcp-skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-mcp-empty {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 16px;
}

.wb-mcp-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-mcp-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.4;
}

.wb-mcp-signed {
  align-items: center;
  display: flex;
  gap: 6px;
}

.wb-mcp-tools-toggle {
  align-items: center;
  align-self: flex-start;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: var(--wb-text-xs);
  gap: 4px;
  padding: 2px 0;
}

.wb-mcp-tools-toggle:hover {
  color: var(--wb-fg-0);
}

.wb-mcp-tools-toggle:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-mcp-tools-toggle .is-open {
  transform: rotate(90deg);
}

.wb-mcp-block {
  display: block;
}

.wb-mcp-switch-ctrl {
  margin-inline-start: 4px;
}

.wb-mcp-project-file .wb-mcp-note {
  margin: 0;
}

.wb-mcp-vars {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 6px;
}

.wb-mcp-var {
  align-items: flex-start;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
  line-height: 1.5;
}

.wb-mcp-var :deep(.wb-checkbox) {
  margin-top: 2px;
}

.wb-mcp-var.is-off {
  color: var(--wb-fg-3);
  cursor: default;
}
</style>
