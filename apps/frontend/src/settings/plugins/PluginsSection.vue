<script lang="ts">
import { PlusIcon, RotateCwIcon, SearchIcon, SlidersHorizontalIcon, Trash2Icon } from "lucide-vue-next";
import { computed, onMounted, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import HookSends from "@/shared/HookSends.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { useWithoutFolder } from "@/shared/lib/projectScope.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";
import { OFFICIAL_MARKETPLACE, pluginError, pluginsRequest, versionOf } from "@/settings/plugins/lib/pluginBrowser.js";
import MarketplaceAddDialog from "@/settings/plugins/MarketplaceAddDialog.vue";
import MarketplacesPanel from "@/settings/plugins/MarketplacesPanel.vue";
import PluginBrowserDialog from "@/settings/plugins/PluginBrowserDialog.vue";
import PluginOptionsDialog from "@/settings/plugins/PluginOptionsDialog.vue";
import PluginInstallDialog from "@/settings/plugins/PluginInstallDialog.vue";
import PluginUpdateDialog from "@/settings/plugins/PluginUpdateDialog.vue";

function fn_ke(arg) {
  const plugins = shallowRef([]),
    loading = ref(false),
    loadError = ref(false);
  async function refresh() {
    loading.value = true;
    loadError.value = false;
    try {
      const value = await const_pluginAdoptMcp.list(arg());
      plugins.value = value.plugins;
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  }
  function put(arg2) {
    const index = plugins.value.findIndex(plugin => plugin.id === arg2.id),
      value = [...plugins.value];
    if (index >= 0) {
      value.splice(index, 1, arg2);
    } else {
      value.unshift(arg2);
    }
    plugins.value = value;
  }
  function drop(arg2) {
    plugins.value = plugins.value.filter(plugin => plugin.id !== arg2);
  }
  return {
    plugins,
    loading,
    loadError,
    refresh,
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
const {
  plugins,
  loading,
  loadError,
  refresh,
  put,
  drop
} = fn_ke(() => projectId2.value);
const state = ref({});
const state2 = ref({});
async function fn(arg) {
  try {
    state.value[arg] = (await const_pluginAdoptMcp.candidates(arg)).candidates;
  } catch {
    state2.value[arg] = t('workbench.ext.mcp.loadFailed');
  }
}
async function fn2(arg, arg2) {
  try {
    await const_pluginAdoptMcp.adopt(arg, arg2);
    state.value[arg] = state.value[arg]?.filter(arg3 => arg3.serverName !== arg2) ?? [];
    emit('changed');
  } catch (err) {
    state2.value[arg] = pluginError(err, t, te);
  }
}
const open = ref(false);
const state3 = ref(null);
const loading2 = ref(false);
const state4 = ref(new Set());
const state5 = ref(new Set());
// Marketplaces, the browser and updates.
const catalogue = shallowRef({ marketplaces: [], plugins: [] });
// 'loading' | 'ready' | 'failed': only an answer can say that there are none.
const catalogueState = ref('loading');
const browsing = ref(false);
const adding = ref(false);
const updates = ref(new Set());
const checks = ref({});
const update = ref(null);
function skipText(item) {
  const own = `workbenchPlugins.reason.${item.skipReason}`, shared = `workbench.ext.mcp.import.skip.${item.skipReason}`;
  return t(te(own) ? own : te(shared) ? shared : 'workbench.ext.mcp.import.skip.invalid_entry');
}
const suggest = computed(() => catalogueState.value === 'ready' && !catalogue.value.marketplaces.some(marketplace => marketplace.label === OFFICIAL_MARKETPLACE));
const hasUpdate = plugin => updates.value.has(plugin.id) || !!plugin.update?.available;
// Options, and the other parts a plugin needs before it works.
const configuring = ref(null);
const blocked = plugin => plugin.needs.filter(need => need.state !== 'ok');
function handleConfigured(plugin) {
  configuring.value = null;
  put(plugin);
  delete state.value[plugin.id];
  emit('changed');
}
const lspOf = plugin => plugin.components.filter(component => component.kind === 'lsp' && component.supported);
async function toggleLsp(plugin, id) {
  const key = plugin.id + id;
  if (state5.value.has(key)) return;
  state5.value = new Set([...state5.value, key]);
  tell(plugin);
  try {
    put((await const_pluginAdoptMcp.setLspEnabled(plugin.id, id, !plugin.enabledLspIds.includes(id))).plugin);
    emit('changed');
  } catch (err) {
    tell(plugin, err);
    refresh();
  } finally {
    const left = new Set(state5.value);
    left.delete(key);
    state5.value = left;
  }
}
/** Plugins that stop working without this one. */
const dependents = plugin => plugins.value.filter(other => other.needs.some(need => need.name === plugin.name)).map(other => other.name);
async function loadCatalogue() {
  try {
    catalogue.value = await const_pluginAdoptMcp.marketplaces();
    catalogueState.value = 'ready';
  } catch {
    catalogueState.value = 'failed';
  }
}
function handleBrowserInstalled(plugin) {
  handleInstalled(plugin);
  loadCatalogue();
}
function handleRefreshed(ids) {
  updates.value = new Set([...updates.value, ...ids]);
  loadCatalogue();
}
function handleMarketRemoved(removed) {
  loadCatalogue();
  if (removed.length) {
    refresh();
    emit('changed');
  }
}
/** Said in the line of the plugin. */
function tell(plugin, err) {
  checks.value = { ...checks.value, [plugin.id]: err ? { text: pluginError(err, t, te), error: true } : null };
}
async function checkUpdate(plugin) {
  if (checks.value[plugin.id]?.busy) return;
  checks.value = { ...checks.value, [plugin.id]: { busy: true } };
  let note = null;
  try {
    const check = await const_pluginAdoptMcp.checkUpdate(plugin.id);
    if (check.available) {
      updates.value = new Set([...updates.value, plugin.id]);
      update.value = { plugin, check };
    } else note = { text: t('workbenchPlugins.update.none') };
    if (!plugin.source.includes(':')) loadCatalogue();
  } catch (err) {
    note = { text: pluginError(err, t, te), error: true };
  }
  checks.value = { ...checks.value, [plugin.id]: note };
}
function handleUpdated(plugin) {
  update.value = null;
  const left = new Set(updates.value);
  left.delete(plugin.id);
  updates.value = left;
  checks.value = { ...checks.value, [plugin.id]: { text: t('workbenchPlugins.update.none') } };
  put(plugin);
  loadCatalogue();
  emit('changed');
}
onMounted(() => {
  refresh();
  loadCatalogue();
});
watch(pluginsRequest, request => {
  if (!request) return;
  browsing.value = request.browse;
  pluginsRequest.value = null;
}, { immediate: true });
watch(projectId2, () => {
  refresh();
});
function fn3(arg) {
  return arg.components.filter(component => component.kind === 'hook' && component.supported);
}
function fn4(arg) {
  const list = [],
    list2 = ['skill', 'command', 'agent', 'style', 'mcp', 'hook', 'lsp'];
  for (const item of list2) {
    const length = arg.components.filter(component => component.kind === item && component.supported).length;
    if (length) {
      list.push(t(`workbench.ext.plugins.componentCount.${item}`, {
        n: length
      }));
    }
  }
  return list.join(' · ') || t('workbench.ext.plugins.noComponents');
}
function handleInstalled(arg) {
  put(arg);
  // Others may wait for this one.
  if (plugins.value.some(plugin => plugin.needs.some(need => need.name === arg.name))) refresh();
  if (arg.missingOptions.length) configuring.value = arg;
  emit('changed');
}
async function fn5(arg) {
  const set = new Set(state4.value);
  set.add(arg.id);
  state4.value = set;
  tell(arg);
  try {
    const value = await const_pluginAdoptMcp.setEnabled(arg.id, !arg.enabled);
    put(value.plugin);
    if (dependents(arg).length) refresh();
    emit('changed');
  } catch (err) {
    tell(arg, err);
    refresh();
  } finally {
    const set2 = new Set(state4.value);
    set2.delete(arg.id);
    state4.value = set2;
  }
}
async function fn6(arg, arg2) {
  const value = arg.id + arg2,
    set = new Set(state5.value);
  set.add(value);
  state5.value = set;
  tell(arg);
  try {
    const value2 = !arg.enabledHookIds.includes(arg2),
      value3 = await const_pluginAdoptMcp.setHookEnabled(arg.id, arg2, value2);
    put(value3.plugin);
  } catch (err) {
    tell(arg, err);
    refresh();
  } finally {
    const set2 = new Set(state5.value);
    set2.delete(value);
    state5.value = set2;
  }
}
async function handleConfirm() {
  const value = state3.value;
  if (value) {
    loading2.value = true;
    tell(value);
    try {
      await const_pluginAdoptMcp.uninstall(value.id);
      if (dependents(value).length) refresh();
      drop(value.id);
      loadCatalogue();
      emit('changed');
    } catch (err) {
      tell(value, err);
    } finally {
      loading2.value = false;
      state3.value = null;
    }
  }
}
</script>

<template>
  <section class="wb-plugins-section" :aria-label="t('workbench.ext.plugins.title')">
    <header class="wb-plugins-head">
      <div class="wb-plugins-head-text">
        <h3 class="wb-plugins-title">{{ t('workbench.ext.plugins.title') }}</h3>
        <p class="wb-mcp-note">{{ t('workbench.ext.plugins.desc') }}</p>
      </div>
      <div class="wb-plugins-head-actions">
        <WbButton variant="default" size="sm" data-testid="wb-plugins-browse" @click="browsing = true">
          <SearchIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbenchPlugins.browse') }}</span>
        </WbButton>
        <WbButton variant="outline" size="sm" @click="open = true">
          <PlusIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbench.ext.plugins.install.action') }}</span>
        </WbButton>
      </div>
    </header>
    <div v-if="loading" class="wb-plugins-skeleton-list" aria-busy="true">
      <WbSkeleton height="56px" />
      <WbSkeleton height="56px" />
    </div>
    <WbAlert v-else-if="loadError" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="sm" @click="refresh">{{ t('workbench.ext.mcp.retry') }}</WbButton>
      </template>
    </WbAlert>
    <div v-else-if="plugins.length === 0" class="wb-plugins-empty">
      <span class="wb-mcp-note">{{ t('workbench.ext.plugins.empty') }}</span>
      <WbButton variant="outline" size="sm" @click="open = true">{{ t('workbench.ext.plugins.install.action') }}</WbButton>
    </div>
    <ul v-else class="wb-mcp-list">
      <li v-for="value in plugins" :key="value.id" class="wb-mcp-row" data-testid="wb-plugin-row" :class="{ 'is-off': !value.enabled }">
        <span class="wb-mcp-dot" :class="value.enabled ? 'is-done' : ''" aria-hidden="true" />
        <div class="wb-mcp-row-main">
          <div class="wb-mcp-row-title">
            <span class="wb-mcp-name">{{ value.name }}</span>
            <WbBadge v-if="versionOf(value.version, value.commit)" variant="outline" size="sm">{{ versionOf(value.version, value.commit) }}</WbBadge>
            <WbBadge variant="secondary" size="sm">{{ t(value.scope === 'project' &amp;&amp; withoutFolder ? 'workbench.ext.withoutFolder' : `workbench.ext.plugins.scope.${value.scope}`) }}</WbBadge>
            <WbBadge v-if="hasUpdate(value)" variant="info" size="sm" data-testid="wb-plugin-has-update">{{ t('workbenchPlugins.update.available') }}</WbBadge>
          </div>
          <div v-if="value.description" class="wb-mcp-note">{{ value.description }}</div>
          <div class="wb-mcp-note">{{ fn4(value) }}</div>
          <div class="wb-mcp-note wb-mcp-mono wb-plugins-source">{{ value.source }}</div>
          <div v-if="checks[value.id]?.text" :class="checks[value.id].error ? 'wb-mcp-err' : 'wb-mcp-note'" role="status" data-testid="wb-plugin-note">{{ checks[value.id].text }}</div>
          <div v-if="value.update?.updatedAt" class="wb-mcp-note" data-testid="wb-plugin-self-updated">{{ t('workbenchPlugins.update.byItself', { date: new Date(value.update.updatedAt).toLocaleDateString(locale) }) }}</div>
          <div v-for="need in blocked(value)" :key="need.name" class="wb-mcp-err" data-testid="wb-plugin-need">{{ t(`workbenchPlugins.needs.blocked.${need.state}`, { name: need.name, version: need.version ?? '' }) }}</div>
          <div v-if="value.missingOptions.length" class="wb-plugins-missing">
            <span class="wb-mcp-err">{{ t('workbenchPlugins.options.missing', { names: value.missingOptions.join(', ') }) }}</span>
            <WbButton variant="outline" size="xs" @click="configuring = value">{{ t('workbenchPlugins.options.fill') }}</WbButton>
          </div>
          <div v-for="program in value.missingPrograms" :key="program" class="wb-mcp-err" data-testid="wb-plugin-no-program">{{ t('workbenchPlugins.lsp.noProgram', { program }) }}</div>
          <details
            v-if="value.components.some(component => component.kind === 'mcp')"
            class="wb-plugins-mcp-details"
            @toggle="$event.target.open &amp;&amp; fn(value.id);"
          >
            <summary>MCP</summary>
            <div class="wb-plugins-candidates">
              <WbButton
                v-for="item in state[value.id]"
                :key="item.serverName"
                variant="outline"
                size="sm"
                :disabled="!item.importable"
                @click="fn2(value.id, item.serverName)"
              >{{ t('workbench.ext.mcp.add') }} · {{ item.serverName }}</WbButton>
            </div>
            <template v-for="item in state[value.id]" :key="item.serverName">
              <p v-if="!item.importable" class="wb-mcp-err">{{ item.serverName }}: {{ skipText(item) }}</p>
            </template>
            <p v-if="state[value.id]?.length === 0" class="wb-mcp-note">{{ t('workbenchPlugins.mcpAdded') }}</p>
            <p v-if="state2[value.id]" class="wb-mcp-err" role="alert">{{ state2[value.id] }}</p>
          </details>
          <div v-if="fn3(value).length" class="wb-plugins-hooks">
            <span class="wb-mcp-note">{{ t('workbench.ext.plugins.hooksLabel') }}</span>
            <WbTooltip
              v-for="item in fn3(value)"
              :key="item.id"
              :text="`${value.enabledHookIds.includes(item.id) ? t('workbench.ext.plugins.hookDisable') : t('workbench.ext.plugins.hookEnable')}: ${item.command}`"
            >
              <WbButton
                :variant="value.enabledHookIds.includes(item.id) ? 'secondary' : 'outline'"
                size="xs"
                :aria-pressed="value.enabledHookIds.includes(item.id)"
                :disabled="state5.has(value.id + item.id)"
                @click="fn6(value, item.id)"
              >{{ item.event }}</WbButton>
            </WbTooltip>
          </div>
          <div v-for="item in fn3(value).filter(hook => hook.headers)" :key="`sends-${item.id}`" class="wb-plugins-hooks">
            <span class="wb-mcp-note">{{ item.event }}</span>
            <HookSends :hook="item" />
          </div>
          <div v-if="lspOf(value).length" class="wb-plugins-hooks">
            <span class="wb-mcp-note">{{ t('workbenchPlugins.lsp.label') }}</span>
            <WbTooltip
              v-for="item in lspOf(value)"
              :key="item.id"
              :text="`${t(value.enabledLspIds.includes(item.id) ? 'workbenchPlugins.lsp.disable' : 'workbenchPlugins.lsp.enable')}: ${[item.command, ...item.args].join(' ')}`"
            >
              <WbButton
                :variant="value.enabledLspIds.includes(item.id) ? 'secondary' : 'outline'"
                size="xs"
                data-testid="wb-plugin-lsp"
                :aria-pressed="value.enabledLspIds.includes(item.id)"
                :disabled="state5.has(value.id + item.id)"
                @click="toggleLsp(value, item.id)"
              >{{ item.name }}</WbButton>
            </WbTooltip>
          </div>
        </div>
        <div class="wb-mcp-row-actions">
          <WbTooltip v-if="value.options.length" :text="t('workbenchPlugins.options.open')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              data-testid="wb-plugin-options-open"
              :aria-label="`${t('workbenchPlugins.options.open')} ${value.name}`"
              @click="configuring = value"
            >
              <SlidersHorizontalIcon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbenchPlugins.update.check')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              data-testid="wb-plugin-check"
              :loading="!!checks[value.id]?.busy"
              :aria-label="`${t('workbenchPlugins.update.check')} ${value.name}`"
              @click="checkUpdate(value)"
            >
              <RotateCwIcon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbench.ext.mcp.remove')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              :aria-label="`${t('workbench.ext.mcp.remove')} ${value.name}`"
              @click="state3 = value"
            >
              <Trash2Icon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbSwitch
            role="switch"
            class="wb-plugins-switch-ctrl"
            :model-value="value.enabled"
            :disabled="state4.has(value.id)"
            :aria-label="`${t('workbench.ext.mcp.enable')} ${value.name}`"
            @update:modelValue="() => fn5(value)"
          />
        </div>
      </li>
    </ul>
    <MarketplacesPanel
      :marketplaces="catalogue.marketplaces"
      :state="catalogueState"
      :updates="updates"
      @retry="loadCatalogue"
      @changed="loadCatalogue"
      @add="adding = true"
      @refreshed="handleRefreshed"
      @removed="handleMarketRemoved"
    />
    <PluginBrowserDialog
      :open="browsing"
      :project-id="projectId2"
      :without-folder="withoutFolder"
      :state="catalogueState"
      :marketplaces="catalogue.marketplaces"
      :plugins="catalogue.plugins"
      @close="browsing = false"
      @retry="loadCatalogue"
      @installed="handleBrowserInstalled"
      @add-marketplace="adding = true"
    />
    <MarketplaceAddDialog
      :open="adding"
      :suggest="suggest"
      @close="adding = false"
      @added="loadCatalogue"
    />
    <PluginUpdateDialog :update="update" @close="update = null" @updated="handleUpdated" />
    <PluginOptionsDialog :plugin="configuring" @close="configuring = null" @saved="handleConfigured" />
    <PluginInstallDialog
      :open="open"
      :project-id="projectId2"
      :without-folder="withoutFolder"
      @close="open = false"
      @installed="handleInstalled"
    />
    <ConfirmDialog
      :open="!!state3"
      :title="t('workbench.ext.plugins.removeTitle')"
      :message="state3 ? [t('workbench.ext.plugins.removeMessage', { name: state3.name }), dependents(state3).length ? t('workbenchPlugins.needs.removeBreaks', { names: dependents(state3).join(', ') }) : ''].join(' ').trim() : ''"
      :confirm-text="t('workbench.ext.mcp.remove')"
      :loading="loading2"
      @cancel="state3 = null"
      @confirm="handleConfirm"
    />
  </section>
</template>

<style scoped>
.wb-plugins-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.wb-plugins-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.wb-plugins-head-text {
  flex: 1 1 280px;
  min-width: 0;
}

.wb-plugins-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 4px;
}

.wb-plugins-head-text .wb-mcp-note {
  margin: 0;
}

.wb-plugins-head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-plugins-skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-plugins-empty {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 16px;
}

.wb-plugins-mcp-details {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin-top: 4px;
}

.wb-plugins-mcp-details summary {
  cursor: pointer;
  font-weight: 500;
}

.wb-plugins-candidates {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.wb-plugins-hooks {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.wb-plugins-missing {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-plugins-source {
  overflow-wrap: anywhere;
}

.wb-plugins-switch-ctrl {
  margin-inline-start: 4px;
}
</style>
