<script setup lang="ts">
import { SearchIcon } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import { matchesPlugin, pluginError } from "@/settings/plugins/lib/pluginBrowser.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";
import PluginPreview from "@/settings/plugins/PluginPreview.vue";

const props = defineProps({
  open: { type: Boolean },
  projectId: {},
  /** The project is the one that chats without a folder share. */
  withoutFolder: { type: Boolean },
  /** Of the marketplaces: 'loading' | 'ready' | 'failed' */
  state: { type: String, required: true },
  marketplaces: { type: Array, required: true },
  plugins: { type: Array, required: true }
});
const emit = defineEmits(['close', 'installed', 'addMarketplace', 'retry']);
const { t, te } = useI18n();
const PAGE = 60;
const query = ref('');
const market = ref('all');
const shown = ref(PAGE);
const chosen = ref(null);
const preview = ref(null);
const scope = ref('user');
const loading = ref(null);
const installing = ref(false);
const error = ref(null);
watch(() => props.open, open => {
  if (!open) return;
  query.value = '';
  market.value = 'all';
  scope.value = 'user';
  back();
});
watch([query, market], () => {
  shown.value = PAGE;
});
const markets = computed(() => [{ value: 'all', label: t('workbenchPlugins.browser.all') }, ...props.marketplaces.map(m => ({ value: m.id, label: m.name }))]);
const scopes = computed(() => [{ value: 'user', label: t('workbench.ext.plugins.scopeUser') }, ...props.projectId ? [{ value: 'project', label: t(props.withoutFolder ? 'workbench.ext.withoutFolder' : 'workbench.ext.plugins.scopeProject') }] : [], { value: 'machine', label: t('workbench.ext.plugins.scopeMachine') }]);
const found = computed(() => props.plugins.filter(p => (market.value === 'all' || p.marketplaceId === market.value) && matchesPlugin(p, query.value)));
const isInstalled = plugin => plugin.installed.some(i => i.scope !== 'project' || i.projectId === props.projectId);
// The plugins it needs: some come along, one that cannot be had keeps it from being installed.
const coming = computed(() => preview.value?.needs?.filter(need => need.state === 'install') ?? []);
const stuck = computed(() => preview.value?.needs?.some(need => ['missing', 'marketplace', 'version'].includes(need.state)));
function back() {
  chosen.value = null;
  preview.value = null;
  error.value = null;
}
async function view(plugin) {
  if (loading.value) return;
  loading.value = plugin;
  error.value = null;
  try {
    const result = await const_pluginAdoptMcp.previewFrom(plugin.marketplaceId, plugin.name, props.projectId);
    if (!props.open) return;
    chosen.value = plugin;
    preview.value = result.preview;
  } catch (err) {
    error.value = pluginError(err, t, te);
  } finally {
    loading.value = null;
  }
}
async function install() {
  if (installing.value) return;
  installing.value = true;
  error.value = null;
  try {
    const { plugin, along = [] } = await const_pluginAdoptMcp.installFrom(chosen.value.marketplaceId, chosen.value.name, scope.value, props.projectId, preview.value.contentHash, coming.value.map(need => ({ key: need.key, expectedContentHash: need.preview.contentHash })));
    for (const other of along) emit('installed', other);
    emit('installed', plugin);
    back();
  } catch (err) {
    error.value = pluginError(err, t, te);
  } finally {
    installing.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="chosen ? t('workbench.ext.plugins.install.title') : t('workbenchPlugins.browser.title')"
    :close-label="t('workbench.ext.mcp.close')"
    :close-disabled="installing"
    @update:open="$event || installing || emit('close')"
  >
    <div v-if="!chosen" class="wb-plugin-browser" data-testid="wb-plugin-browser">
      <WbAlert v-if="state === 'failed'" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
        <template #action>
          <WbButton variant="outline" size="sm" data-testid="wb-browser-retry" @click="emit('retry')">{{ t('workbench.ext.mcp.retry') }}</WbButton>
        </template>
      </WbAlert>
      <WbSkeleton v-else-if="state === 'loading'" height="56px" />
      <div v-else-if="!marketplaces.length" class="wb-plugin-browser-empty">
        <span class="wb-mcp-note">{{ t('workbenchPlugins.browser.noMarketplaces') }}</span>
        <WbButton variant="default" size="sm" data-testid="wb-browser-add-market" @click="emit('addMarketplace')">{{ t('workbenchPlugins.browser.addMarketplace') }}</WbButton>
      </div>
      <template v-if="marketplaces.length">
        <div class="wb-plugin-browser-bar">
          <div class="wb-plugin-browser-search">
            <SearchIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            <WbInput v-model="query" type="text" data-testid="wb-browser-search" :placeholder="t('workbenchPlugins.browser.search')" :aria-label="t('workbenchPlugins.browser.search')" />
          </div>
          <div v-if="marketplaces.length > 1" class="wb-plugin-browser-market">
            <WbSelect v-model="market" :options="markets" :aria-label="t('workbenchPlugins.market.title')" />
          </div>
          <WbButton variant="outline" data-testid="wb-browser-add-market" @click="emit('addMarketplace')">{{ t('workbenchPlugins.browser.addMarketplace') }}</WbButton>
        </div>
        <WbAlert v-if="error" variant="danger" data-testid="wb-browser-error" :description="error" />
        <p v-if="!found.length" class="wb-mcp-note wb-plugin-browser-none">{{ query.trim() ? t('workbenchPlugins.browser.noMatch', { query: query.trim() }) : t('workbenchPlugins.browser.noPlugins') }}</p>
        <ul v-else class="wb-mcp-list">
          <li v-for="plugin in found.slice(0, shown)" :key="`${plugin.marketplaceId}:${plugin.name}`" class="wb-mcp-row" data-testid="wb-browser-row" :data-plugin="plugin.name">
            <div class="wb-mcp-row-main">
              <div class="wb-mcp-row-title">
                <span class="wb-mcp-name">{{ plugin.name }}</span>
                <WbBadge v-if="plugin.category" variant="secondary" size="sm">{{ plugin.category }}</WbBadge>
                <WbBadge v-if="isInstalled(plugin)" variant="success" size="sm">{{ t('workbenchPlugins.browser.installed') }}</WbBadge>
              </div>
              <div v-if="plugin.description" class="wb-mcp-note wb-plugin-browser-desc">{{ plugin.description }}</div>
              <div class="wb-mcp-note">{{ [plugin.author, plugin.marketplace].filter(Boolean).join(' · ') }}</div>
              <div v-if="plugin.problem" class="wb-mcp-err">{{ t(`workbenchPlugins.error.${plugin.problem}`) }}</div>
            </div>
            <div class="wb-mcp-row-actions">
              <WbButton v-if="!plugin.problem" variant="outline" size="sm" data-testid="wb-browser-view" :loading="loading === plugin" :disabled="!!loading" @click="view(plugin)">{{ t('workbenchPlugins.browser.view') }}</WbButton>
            </div>
          </li>
        </ul>
        <WbButton v-if="found.length > shown" class="wb-plugin-browser-more" variant="ghost" size="sm" @click="shown += PAGE">{{ t('workbenchPlugins.browser.more', { n: Math.min(PAGE, found.length - shown) }) }}</WbButton>
      </template>
    </div>
    <div v-else class="wb-plugin-browser">
      <PluginPreview :preview="preview" :source="chosen.sourceText.startsWith('./') ? `${chosen.marketplace} · ${chosen.sourceText}` : chosen.sourceText" />
      <WbField v-if="!isInstalled(chosen)" :label="t('workbench.ext.mcp.editor.scope')">
        <WbSelect v-model="scope" :options="scopes" />
      </WbField>
      <WbAlert v-if="stuck" variant="warning" data-testid="wb-browser-stuck" :description="t('workbenchPlugins.error.plugin_dependency_missing')" />
      <WbAlert v-if="error" variant="danger" data-testid="wb-browser-error" :description="error" />
    </div>
    <template v-if="chosen" #footer>
      <WbButton variant="outline" data-testid="wb-browser-back" :disabled="installing" @click="back">{{ t('workbenchPlugins.browser.back') }}</WbButton>
      <WbButton v-if="isInstalled(chosen)" variant="default" disabled>{{ t('workbenchPlugins.browser.installed') }}</WbButton>
      <WbButton v-else variant="default" data-testid="wb-browser-install" :loading="installing" :disabled="installing || stuck" @click="install">{{ coming.length ? t('workbenchPlugins.needs.installAll', { n: coming.length + 1 }) : t('workbench.ext.plugins.install.confirm') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-plugin-browser {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.wb-plugin-browser-bar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-plugin-browser-search {
  align-items: center;
  display: flex;
  flex: 1 1 200px;
  min-width: 0;
  position: relative;
}

.wb-plugin-browser-search > svg {
  color: var(--wb-fg-3);
  left: 10px;
  pointer-events: none;
  position: absolute;
  z-index: 1;
}

.wb-plugin-browser-search :deep(.wb-input) {
  padding-left: 32px;
  width: 100%;
}

.wb-plugin-browser-market {
  flex: 0 0 170px;
  width: 170px;
}

.wb-plugin-browser-desc {
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  overflow: hidden;
}

.wb-plugin-browser-none {
  margin: 0;
  padding: 16px 0;
  text-align: center;
}

.wb-plugin-browser-more {
  align-self: center;
}

.wb-plugin-browser-empty {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 28px 16px;
  text-align: center;
}
</style>
