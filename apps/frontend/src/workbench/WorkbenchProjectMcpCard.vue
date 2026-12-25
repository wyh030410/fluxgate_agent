<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import McpShownPairs from "@/shared/McpShownPairs.vue";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import WbFrame from "@/shared/WbFrame.vue";
import { const_mcpAdd, fn_Li2 } from "@/shared/lib/mcpApi.js";
import { allowedVariables, startVariables, variableRows } from "@/shared/lib/mcpProject.js";

// The servers a project's .mcp.json wants to start: none does before the user has allowed it.
const props = defineProps({
  projectId: {},
  // Next to a conversation: one line until the user wants to read it.
  compact: {
    type: Boolean,
    default: false
  },
  // Read the file again when this changes: Claude may have written it.
  revision: {}
});
const { t } = useI18n();
const titleId = `wb-project-mcp-${useId()}`;
const reading = ref(false);
const folded = computed(() => props.compact && !reading.value);
const items = ref([]);
const ticks = ref({});
const busy = ref(false);
const error = ref(null);
const waiting = computed(() => items.value.filter(item => item.importable && (item.state === 'pending' || item.state === 'changed')));
const keyOf = item => `${item.name}|${item.fingerprint}`;
const ticksOf = item => ticks.value[keyOf(item)] ?? startVariables(item);
function tick(item, name, on) {
  ticks.value = { ...ticks.value, [keyOf(item)]: { ...ticksOf(item), [name]: on } };
}
let run = 0;
async function load() {
  const id = ++run;
  try {
    const file = props.projectId ? await const_mcpAdd.projectFile(props.projectId) : null;
    if (id === run) items.value = file?.found ? file.items : [];
  } catch {
    if (id === run) items.value = [];
  }
}
watch(() => props.projectId, () => {
  error.value = null;
  load();
}, { immediate: true });
watch(() => props.revision, load);
async function decide(item, decision) {
  if (busy.value) return;
  busy.value = true;
  error.value = null;
  try {
    await const_mcpAdd.decideProject(props.projectId, item.name, item.fingerprint, decision, decision === 'approve' ? allowedVariables(item, ticksOf(item)) : []);
  } catch (failure) {
    error.value = fn_Li2(failure).code;
  } finally {
    await load();
    busy.value = false;
  }
}
</script>

<template>
  <WbFrame
    v-if="waiting.length"
    class="wb-project-mcp"
    :class="{ 'is-folded': folded, 'is-compact': compact }"
    :panel-padding="folded ? 'sm' : 'md'"
    role="region"
    :aria-labelledby="titleId"
    data-testid="workbench-project-mcp"
  >
    <div class="wb-project-mcp__panel">
      <header class="wb-project-mcp__head" :class="{ 'px-night': !folded }">
        <PermissionMark name="tool" :size="folded ? 'bare' : 'large'" />
        <h3 :id="titleId">{{ t('workbenchMcp.project.title') }}</h3>
        <WbButton
          v-if="compact"
          :variant="folded ? 'secondary' : 'ghost'"
          size="sm"
          :aria-expanded="folded ? 'false' : 'true'"
          data-testid="workbench-project-mcp-review"
          @click="reading = !reading"
        >{{ t(folded ? 'workbenchFolderSetup.review' : 'workbenchFolderSetup.fold') }}</WbButton>
      </header>
      <p v-if="!folded" class="wb-project-mcp__body">{{ t('workbenchMcp.project.body') }}</p>
      <ul v-if="!folded">
        <li v-for="item in waiting" :key="item.name" :data-mcp-server="item.name">
          <div class="wb-project-mcp__text">
            <span class="wb-project-mcp__name">
              <strong>{{ item.name }}</strong>
              <WbBadge v-if="item.state === 'changed'" variant="warning" size="sm">{{ t('workbench.ext.mcp.project.state.changed') }}</WbBadge>
            </span>
            <code class="wb-project-mcp__start">{{ item.transport === 'stdio' ? [item.command, ...item.args].join(' ') : item.url }}</code>
            <span v-if="item.targetChanged" class="wb-project-mcp__note" data-mcp-target-changed="">{{ t(`workbenchMcp.project.${item.transport === 'stdio' ? 'commandChanged' : 'urlChanged'}`) }}</span>
            <WbAlert v-if="item.overrides" variant="warning" compact="" data-mcp-overrides="">{{ t('workbenchMcp.project.overrides', { name: item.overrides }) }}</WbAlert>
            <McpShownPairs :pairs="item.env" :removed="item.removed" :remote="item.transport !== 'stdio'" />
            <div v-if="item.variables?.length" class="wb-project-mcp__vars">
              <span class="wb-project-mcp__note">{{ t('workbench.ext.mcp.project.variables.title') }}</span>
              <label v-for="row in variableRows(item)" :key="row.name" :class="{ 'is-off': !row.selectable }">
                <WbCheckbox
                  :model-value="!!ticksOf(item)[row.name]"
                  :disabled="!row.selectable || busy"
                  @update:model-value="tick(item, row.name, $event)"
                />
                <span>{{ t(row.key, row.params) }}</span>
              </label>
            </div>
          </div>
          <div class="wb-project-mcp__actions">
            <WbButton variant="ghost" size="sm" data-mcp-decide="reject" :disabled="busy" @click="decide(item, 'reject')">{{ t('workbench.ext.mcp.project.reject') }}</WbButton>
            <WbButton variant="secondary" size="sm" data-mcp-decide="approve" :disabled="busy" @click="decide(item, 'approve')">{{ t('workbench.ext.mcp.project.approve') }}</WbButton>
          </div>
        </li>
      </ul>
      <WbAlert v-if="error" variant="danger" compact="">{{ t('workbench.ext.mcp.requestFailed', { code: error }) }}</WbAlert>
    </div>
  </WbFrame>
</template>

<style scoped>
.wb-project-mcp {
  background: var(--wb-bg-surface);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  text-align: left;
}

.wb-project-mcp__panel {
  display: grid;
  gap: 8px;
}

.wb-project-mcp__head {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  gap: 8px;
}

.wb-project-mcp__head.px-night {
  border-radius: calc(var(--wb-radius-lg,12px) - 1px) calc(var(--wb-radius-lg,12px) - 1px) 0 0;
  gap: 12px;
  margin: -16px -18px 6px;
  padding: 11px 18px 15px;
}

.wb-project-mcp__start {
  background: #13100e;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm,6px);
  margin: 4px 0;
  padding: 7px 10px;
}

.wb-project-mcp__head h3 {
  flex: 1;
  min-width: 0;
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.45;
  margin: 0;
}

.wb-project-mcp.is-folded {
  flex-shrink: 0;
}

.wb-project-mcp.is-folded h3 {
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-project-mcp.is-compact ul {
  max-height: min(300px, 24vh);
}

.wb-project-mcp__body {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.wb-project-mcp ul {
  display: grid;
  gap: 10px;
  list-style: none;
  margin: 4px 0 0;
  max-height: min(300px, 36vh);
  overflow-y: auto;
  padding: 0;
}

.wb-project-mcp li {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
}

.wb-project-mcp__text {
  display: grid;
  flex: 1 1 240px;
  gap: 2px;
  min-width: 0;
}

.wb-project-mcp__name {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.wb-project-mcp__name strong {
  font-weight: 500;
}

.wb-project-mcp code {
  color: var(--wb-fg-2);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.wb-project-mcp__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
}

.wb-project-mcp__vars {
  display: grid;
  gap: 6px;
  margin-top: 4px;
}

.wb-project-mcp__vars label {
  align-items: flex-start;
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 8px;
  line-height: 1.5;
}

.wb-project-mcp__vars label.is-off {
  color: var(--wb-fg-3);
  cursor: default;
}

.wb-project-mcp__actions {
  display: flex;
  gap: 4px;
}
</style>
