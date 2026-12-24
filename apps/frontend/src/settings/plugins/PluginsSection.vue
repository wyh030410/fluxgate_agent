<script lang="ts">
import { PlusIcon, Trash2Icon } from "lucide-vue-next";
import { computed, onMounted, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";
import PluginInstallDialog from "@/settings/plugins/PluginInstallDialog.vue";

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
  t
} = useI18n();
const projectId2 = computed(() => props.projectId ?? null);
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
    state.value[arg] = state.value[arg]?.filter(arg3 => arg3.name !== arg2) ?? [];
    emit('changed');
  } catch {
    state2.value[arg] = t('workbenchSession.requestFailed');
  }
}
const open = ref(false);
const state3 = ref(null);
const loading2 = ref(false);
const state4 = ref(new Set());
const state5 = ref(new Set());
onMounted(() => {
  refresh();
});
watch(projectId2, () => {
  refresh();
});
function fn3(arg) {
  return arg.components.filter(component => component.kind === 'hook' && component.supported);
}
function fn4(arg) {
  const list = [],
    list2 = ['skill', 'command', 'agent', 'mcp', 'hook'];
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
  emit('changed');
}
async function fn5(arg) {
  const set = new Set(state4.value);
  set.add(arg.id);
  state4.value = set;
  try {
    const value = await const_pluginAdoptMcp.setEnabled(arg.id, !arg.enabled);
    put(value.plugin);
    emit('changed');
  } catch {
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
  try {
    const value2 = !arg.enabledHookIds.includes(arg2),
      value3 = await const_pluginAdoptMcp.setHookEnabled(arg.id, arg2, value2);
    put(value3.plugin);
  } catch {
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
    try {
      await const_pluginAdoptMcp.uninstall(value.id);
      drop(value.id);
      emit('changed');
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
        <WbButton variant="default" size="sm" @click="open = true">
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
      <li v-for="value in plugins" :key="value.id" class="wb-mcp-row" :class="{ 'is-off': !value.enabled }">
        <span class="wb-mcp-dot" :class="value.enabled ? 'is-done' : ''" aria-hidden="true" />
        <div class="wb-mcp-row-main">
          <div class="wb-mcp-row-title">
            <span class="wb-mcp-name">{{ value.name }}</span>
            <WbBadge variant="outline" size="sm">v{{ value.version }}</WbBadge>
            <WbBadge variant="secondary" size="sm">{{ t(`workbench.ext.plugins.scope.${value.scope}`) }}</WbBadge>
          </div>
          <div v-if="value.description" class="wb-mcp-note">{{ value.description }}</div>
          <div class="wb-mcp-note">{{ fn4(value) }}</div>
          <details
            v-if="value.components.some(component => component.kind === 'mcp')"
            class="wb-plugins-mcp-details"
            @toggle="$event.target.open &amp;&amp; fn(value.id);"
          >
            <summary>MCP</summary>
            <div class="wb-plugins-candidates">
              <WbButton
                v-for="item in state[value.id]"
                :key="item.name"
                variant="outline"
                size="sm"
                @click="fn2(value.id, item.name)"
              >{{ t('workbench.ext.mcp.add') }} · {{ item.name }}</WbButton>
            </div>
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
        </div>
        <div class="wb-mcp-row-actions">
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
    <PluginInstallDialog
      :open="open"
      :project-id="projectId2"
      @close="open = false"
      @installed="handleInstalled"
    />
    <ConfirmDialog
      :open="!!state3"
      :title="t('workbench.ext.plugins.removeTitle')"
      :message="state3 ? t('workbench.ext.plugins.removeMessage', { name: state3.name }) : ''"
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

.wb-plugins-switch-ctrl {
  margin-inline-start: 4px;
}
</style>
