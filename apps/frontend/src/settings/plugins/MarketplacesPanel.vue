<script setup lang="ts">
import { PlusIcon, RotateCwIcon, Trash2Icon } from "lucide-vue-next";
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { pluginError } from "@/settings/plugins/lib/pluginBrowser.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";

const props = defineProps({
  marketplaces: { type: Array, required: true },
  /** 'loading' | 'ready' | 'failed' */
  state: { type: String, required: true },
  /** Ids of the plugins that have an update. */
  updates: { type: Set, required: true }
});
const emit = defineEmits(['add', 'changed', 'refreshed', 'removed', 'retry']);
const { t, te, locale } = useI18n();
const busy = ref(null);
const notes = ref({});
const target = ref(null);
const removing = ref(false);
// How many are left changes when one is updated.
function noteText(note) {
  if (note.text) return note.text;
  const n = note.updates.filter(id => props.updates.has(id)).length;
  return n ? t('workbenchPlugins.market.refreshedUpdates', { n }, n) : t('workbenchPlugins.market.refreshed');
}
const dateOf = iso => new Date(iso).toLocaleString(locale.value, { dateStyle: 'medium', timeStyle: 'short' });
async function refresh(marketplace) {
  if (busy.value) return;
  busy.value = marketplace.id;
  notes.value = { ...notes.value, [marketplace.id]: null };
  try {
    const { updates } = await const_pluginAdoptMcp.refreshMarketplace(marketplace.id);
    notes.value = { ...notes.value, [marketplace.id]: { updates } };
    emit('refreshed', updates);
  } catch (err) {
    notes.value = { ...notes.value, [marketplace.id]: { text: pluginError(err, t, te), error: true } };
  } finally {
    busy.value = null;
  }
}
const switching = ref(null);
async function setAuto(marketplace) {
  if (switching.value) return;
  switching.value = marketplace.id;
  notes.value = { ...notes.value, [marketplace.id]: null };
  try {
    await const_pluginAdoptMcp.setAutoUpdate(marketplace.id, !marketplace.autoUpdate);
    emit('changed');
  } catch (err) {
    notes.value = { ...notes.value, [marketplace.id]: { text: pluginError(err, t, te), error: true } };
  } finally {
    switching.value = null;
  }
}
async function remove() {
  const marketplace = target.value;
  if (!marketplace) return;
  removing.value = true;
  try {
    const { removed } = await const_pluginAdoptMcp.removeMarketplace(marketplace.id);
    emit('removed', removed);
  } catch (err) {
    notes.value = { ...notes.value, [marketplace.id]: { text: pluginError(err, t, te), error: true } };
  } finally {
    removing.value = false;
    target.value = null;
  }
}
</script>

<template>
  <section class="wb-markets" data-testid="wb-markets" :aria-label="t('workbenchPlugins.market.title')">
    <header class="wb-markets-head">
      <div class="wb-markets-text">
        <h3 class="wb-markets-title">{{ t('workbenchPlugins.market.title') }}</h3>
        <p class="wb-mcp-note">{{ t('workbenchPlugins.market.desc') }}</p>
      </div>
      <WbButton variant="outline" size="sm" data-testid="wb-market-add" @click="emit('add')">
        <PlusIcon :size="14" :stroke-width="1.75" />
        <span>{{ t('workbenchPlugins.market.add') }}</span>
      </WbButton>
    </header>
    <WbAlert v-if="state === 'failed'" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="sm" data-testid="wb-market-retry" @click="emit('retry')">{{ t('workbench.ext.mcp.retry') }}</WbButton>
      </template>
    </WbAlert>
    <WbSkeleton v-else-if="state === 'loading'" height="56px" />
    <div v-else-if="!marketplaces.length" class="wb-markets-empty wb-mcp-note">{{ t('workbenchPlugins.market.empty') }}</div>
    <ul v-if="marketplaces.length" class="wb-mcp-list">
      <li v-for="marketplace in marketplaces" :key="marketplace.id" class="wb-mcp-row" data-testid="wb-market-row">
        <div class="wb-mcp-row-main">
          <div class="wb-mcp-row-title">
            <span class="wb-mcp-name">{{ marketplace.name }}</span>
            <span class="wb-mcp-note">{{ t('workbenchPlugins.market.count', { n: marketplace.pluginCount }, marketplace.pluginCount) }}</span>
          </div>
          <div class="wb-mcp-note wb-mcp-mono wb-markets-label">{{ marketplace.label }}<template v-if="marketplace.commit"> · {{ marketplace.commit.slice(0, 7) }}</template></div>
          <div class="wb-mcp-note">{{ t('workbenchPlugins.market.updated', { date: dateOf(marketplace.updatedAt) }) }}<template v-if="marketplace.checkedAt"> · {{ t('workbenchPlugins.market.checked', { date: dateOf(marketplace.checkedAt) }) }}</template></div>
          <div class="wb-markets-auto">
            <WbSwitch
              :model-value="marketplace.autoUpdate"
              :disabled="switching === marketplace.id"
              :aria-label="`${t('workbenchPlugins.market.auto')} ${marketplace.name}`"
              data-testid="wb-market-auto"
              @update:modelValue="setAuto(marketplace)"
            />
            <span class="wb-mcp-note">{{ t('workbenchPlugins.market.auto') }}</span>
          </div>
          <div v-if="marketplace.autoUpdate" class="wb-mcp-note">{{ t('workbenchPlugins.market.autoNote') }}</div>
          <div v-if="marketplace.problem" class="wb-mcp-err">{{ t(`workbenchPlugins.error.${marketplace.problem}`) }}</div>
          <div v-if="notes[marketplace.id]" :class="notes[marketplace.id].error ? 'wb-mcp-err' : 'wb-mcp-note'" role="status" data-testid="wb-market-note">{{ noteText(notes[marketplace.id]) }}</div>
        </div>
        <div class="wb-mcp-row-actions">
          <WbTooltip :text="t('workbenchPlugins.market.refresh')">
            <WbButton variant="ghost" size="icon-sm" data-testid="wb-market-refresh" :loading="busy === marketplace.id" :disabled="!!busy" :aria-label="`${t('workbenchPlugins.market.refresh')} ${marketplace.name}`" @click="refresh(marketplace)">
              <RotateCwIcon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbenchPlugins.market.remove')">
            <WbButton variant="ghost" size="icon-sm" data-testid="wb-market-remove" :disabled="busy === marketplace.id" :aria-label="`${t('workbenchPlugins.market.remove')} ${marketplace.name}`" @click="target = marketplace">
              <Trash2Icon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </div>
      </li>
    </ul>
    <ConfirmDialog
      :open="!!target"
      :title="t('workbenchPlugins.market.removeTitle')"
      :message="target ? t('workbenchPlugins.market.removeMessage', { name: target.name }) : ''"
      :confirm-text="t('workbenchPlugins.market.remove')"
      :loading="removing"
      @cancel="target = null"
      @confirm="remove"
    />
  </section>
</template>

<style scoped>
.wb-markets {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
  min-width: 0;
}

.wb-markets-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.wb-markets-text {
  flex: 1 1 280px;
  min-width: 0;
}

.wb-markets-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 4px;
}

.wb-markets-text p {
  margin: 0;
}

.wb-markets-auto {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.wb-markets-label {
  overflow-wrap: anywhere;
}

.wb-markets-empty {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  padding: 14px 16px;
}
</style>
