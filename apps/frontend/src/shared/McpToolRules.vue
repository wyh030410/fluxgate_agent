<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import { fn_lbe } from "@/shared/lib/mcpApi.js";
import { mcpToolRule } from "@/shared/lib/mcpSignIn.js";
import { fn_workbench } from "@/shared/lib/workbenchClient.js";

const props = defineProps({
  server: {}
});
const { t } = useI18n();
const api = fn_workbench();
const projectId = computed(() => props.server.projectId ?? null);
const rules = ref([]);
const busy = ref(null);
const failed = ref(false);
const options = computed(() => ['none', 'allow', 'ask', 'deny'].map(value => ({
  value,
  label: t(`workbenchMcp.tools.${value}`)
})));
// The rules of exactly this place: a project's server has the project's rules, the user's own server those of all projects.
const rulesOf = tool => {
  const rule = mcpToolRule(props.server.name, tool.name);
  return rules.value.filter(item => item.rule === rule && (item.projectId ?? null) === projectId.value);
};
// The stricter one counts where both exist, as in the engine.
const behaviorOf = tool => ['deny', 'ask', 'allow'].find(behavior => rulesOf(tool).some(item => (item.behavior ?? 'allow') === behavior)) ?? 'none';
async function load() {
  try {
    rules.value = (await api.approvals(projectId.value)).rules;
  } catch {
    failed.value = true;
  }
}
onMounted(load);
async function set(tool, behavior) {
  if (busy.value || behavior === behaviorOf(tool)) return;
  busy.value = tool.name;
  failed.value = false;
  const old = rulesOf(tool).filter(item => (item.behavior ?? 'allow') !== behavior);
  try {
    // The new rule first: there is no moment in which the tool has neither.
    if (behavior !== 'none') await fn_lbe('approval.add', { rule: mcpToolRule(props.server.name, tool.name), behavior, projectId: projectId.value });
    for (const item of old) await fn_lbe('approval.revoke', { kind: 'rule', ruleId: item.id, ...(projectId.value ? { projectId: projectId.value } : {}) });
  } catch {
    failed.value = true;
  } finally {
    await load();
    busy.value = null;
  }
}
</script>

<template>
  <div class="wb-mcp-tools" data-testid="wb-mcp-tools">
    <p class="wb-mcp-note">{{ t('workbenchMcp.tools.note') }}</p>
    <WbAlert v-if="failed" variant="danger" compact="">{{ t('workbenchMcp.tools.failed') }}</WbAlert>
    <ul>
      <li v-for="tool in server.lastTest.tools" :key="tool.name" :data-mcp-tool="tool.name" :data-mcp-rule="behaviorOf(tool)">
        <div class="wb-mcp-tools__text">
          <span class="wb-mcp-tools__name">
            <code>{{ tool.name }}</code>
            <WbBadge v-if="tool.readOnly" variant="outline" size="sm">{{ t('workbenchMcp.tools.readOnly') }}</WbBadge>
            <WbBadge v-else-if="tool.destructive" variant="warning" size="sm">{{ t('workbenchMcp.tools.destructive') }}</WbBadge>
          </span>
          <span v-if="tool.description" class="wb-mcp-note wb-mcp-tools__desc" :title="tool.description">{{ tool.description }}</span>
        </div>
        <WbSegmentedControl
          size="sm"
          :model-value="behaviorOf(tool)"
          :options="options"
          :disabled="!!busy"
          :aria-label="t('workbenchMcp.tools.rule', { name: tool.name })"
          @update:model-value="set(tool, $event)"
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wb-mcp-tools {
  display: grid;
  gap: 8px;
  padding-top: 4px;
}

.wb-mcp-tools p {
  margin: 0;
}

.wb-mcp-tools ul {
  display: grid;
  gap: 8px;
  list-style: none;
  margin: 0;
  max-height: 360px;
  overflow-y: auto;
  padding: 0;
}

.wb-mcp-tools li {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  justify-content: space-between;
}

.wb-mcp-tools__text {
  display: grid;
  flex: 1 1 200px;
  gap: 2px;
  min-width: 0;
}

.wb-mcp-tools__name {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wb-mcp-tools__name code {
  color: var(--wb-fg-1);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  overflow-wrap: anywhere;
}

.wb-mcp-tools__desc {
  -webkit-box-orient: vertical;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
</style>
