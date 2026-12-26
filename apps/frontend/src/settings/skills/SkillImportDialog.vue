<script lang="ts">
import { FolderOpenIcon } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import HookSends from "@/shared/HookSends.vue";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";
import { const_skillImport } from "@/settings/skills/lib/skillsApi.js";
import { IMPORT_KINDS, RULE_KINDS, initialChoice } from "@/settings/skills/lib/importModel.js";
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  projectId: {},
  defaultScope: {},
  // Without a preset the user picks a folder. { source, dir, record } goes straight to the preview.
  preset: {
    default: null
  }
});
const emit = defineEmits(['close', 'imported']);
const {
  t,
  te
} = useI18n();
const step = ref('source');
const source = ref(null);
const dir = ref('');
const scan = ref(null);
const loading = ref(false);
const scanError = ref(null);
const choice = ref(initialChoice({ hooks: [] }));
const saving = ref(false);
const saveError = ref(null);
const kinds = computed(() => IMPORT_KINDS.filter(kind => scan.value?.[kind]?.length));
const ruleKinds = computed(() => RULE_KINDS.filter(kind => scan.value?.permissions?.[kind]?.length));
const warnings = computed(() => (scan.value?.warnings ?? []).map(key => te(`workbench.ext.skills.import.warning.${key}`) ? t(`workbench.ext.skills.import.warning.${key}`) : key));
const empty = computed(() => !kinds.value.length && !ruleKinds.value.length && !scan.value?.memory && !scan.value?.hooks.length);
const nothingChosen = computed(() => !choice.value.includeMemory && !choice.value.hooks.length && [...Object.values(choice.value.items), ...Object.values(choice.value.rules)].every(list => !list.length));
function toggle(group, key, value, on) {
  const list = group ? choice.value[group][key] : choice.value.hooks,
    next = on ? [...new Set([...list, value])] : list.filter(item => item !== value);
  if (group) choice.value[group][key] = next;else choice.value.hooks = next;
}
async function pick() {
  try {
    const value = await const_sessionAddDirectory.pick();
    if (value) {
      source.value = { folderHandle: value.folderHandle };
      dir.value = value.displayPath;
    }
  } catch {
    scanError.value = t('workbench.env.folder_failed');
  }
}
async function preview() {
  if (!source.value || loading.value) return;
  loading.value = true;
  scanError.value = null;
  try {
    const value = await const_skillImport.scan(source.value);
    scan.value = value.scan;
    choice.value = initialChoice(value.scan, props.preset?.record);
    step.value = 'preview';
  } catch {
    scanError.value = t('workbench.ext.skills.import.scanFailed');
  } finally {
    loading.value = false;
  }
}
watch(() => props.open, open => {
  if (!open) return;
  step.value = 'source';
  scan.value = scanError.value = saveError.value = null;
  source.value = props.preset?.source ?? null;
  dir.value = props.preset?.dir ?? '';
  if (props.preset) preview();
});
async function run() {
  if (saving.value) return;
  saving.value = true;
  saveError.value = null;
  try {
    const record = props.preset?.record,
      value = await const_skillImport.import({
        ...source.value,
        ...choice.value.items,
        includeMemory: choice.value.includeMemory,
        permissions: choice.value.rules,
        confirmedHookIds: choice.value.hooks,
        scope: record?.scope ?? props.defaultScope ?? 'user',
        projectId: record ? record.projectId : props.projectId,
        ...(record ? { replaceRecordId: record.id } : {})
      });
    emit('imported', value.record, record?.id ?? null);
    emit('close');
  } catch {
    saveError.value = t('workbench.ext.skills.import.failed');
  } finally {
    saving.value = false;
  }
}
const riskVariant = risk => risk === 'high' ? 'danger' : risk === 'medium' ? 'warning' : 'secondary';
</script>

<template>
  <WbDialog
    :open="open"
    size="md"
    :title="t('workbench.ext.skills.import.title')"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || emit('close');"
  >
    <div v-if="step === 'source'" class="wb-skill-dialog-body">
      <p class="wb-mcp-note">{{ t('workbench.ext.skills.import.note') }}</p>
      <WbField v-if="!preset" :label="t('workbench.ext.skills.import.sourceDirLabel')">
        <WbButton variant="outline" class="wb-skill-folder-btn" @click="pick">
          <FolderOpenIcon :size="14" :stroke-width="1.75" />
          <span class="wb-skill-folder-text">{{ dir || t('workbenchSession.chooseFolder') }}</span>
        </WbButton>
      </WbField>
      <WbSkeleton v-else-if="loading" height="56px" />
      <WbAlert v-if="scanError" variant="danger" :description="scanError" />
    </div>
    <div v-else-if="scan" class="wb-skill-dialog-body" data-testid="wb-import-preview">
      <p class="wb-mcp-note">{{ t('workbench.ext.skills.import.folderFrom', { dir }) }} {{ t('workbench.ext.skills.import.note') }}</p>
      <WbAlert v-for="warning in warnings" :key="warning" variant="warning" :description="warning" />
      <div v-if="scan.memory" class="wb-skill-group">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.memoryLabel') }}</div>
        <div class="wb-mcp-list">
          <label class="wb-skill-row">
            <WbCheckbox v-model="choice.includeMemory" />
            <span class="wb-skill-row-label">
              <span class="wb-skill-name">CLAUDE.md</span>
              <span class="wb-skill-preview wb-mcp-note">{{ scan.memory.contentPreview }}</span>
            </span>
          </label>
        </div>
      </div>
      <div v-for="kind in kinds" :key="kind" class="wb-skill-group" :data-testid="`wb-import-${kind}`">
        <div class="wb-skill-group-label">{{ t(`workbench.ext.skills.import.${kind}Label`) }} ({{ scan[kind].length }})</div>
        <ul class="wb-mcp-list">
          <li v-for="item in scan[kind]" :key="item.name" class="wb-skill-row" :class="{ 'is-off': item.problem }">
            <WbCheckbox
              :id="`im-${kind}-${item.name}`"
              :model-value="choice.items[kind].includes(item.name)"
              :disabled="!!item.problem"
              @update:modelValue="toggle('items', kind, item.name, $event)"
            />
            <label :for="`im-${kind}-${item.name}`" class="wb-skill-row-label">
              <span class="wb-skill-hook-head">
                <span class="wb-skill-name">{{ item.name }}</span>
                <span v-if="item.files > 1" class="wb-mcp-note">{{ t('workbench.ext.skills.import.files', { n: item.files }, item.files) }}</span>
              </span>
              <span class="wb-skill-preview wb-mcp-note">{{ item.problem ? t('workbench.ext.skills.import.hasHooks') : item.contentPreview }}</span>
            </label>
          </li>
        </ul>
      </div>
      <div v-if="ruleKinds.length" class="wb-skill-group" data-testid="wb-import-permissions">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.permissionsLabel') }}</div>
        <p class="wb-mcp-note">{{ t('workbench.ext.skills.import.permissionsNote') }}</p>
        <ul class="wb-mcp-list">
          <template v-for="kind in ruleKinds" :key="kind">
            <li v-for="rule in scan.permissions[kind]" :key="rule" class="wb-skill-row">
              <WbCheckbox
                :id="`im-${kind}-${rule}`"
                :model-value="choice.rules[kind].includes(rule)"
                @update:modelValue="toggle('rules', kind, rule, $event)"
              />
              <label :for="`im-${kind}-${rule}`" class="wb-skill-row-label">
                <span class="wb-skill-hook-head">
                  <WbBadge :variant="kind === 'allow' ? 'warning' : 'secondary'" size="sm">{{ t(`workbench.ext.skills.import.rule.${kind}`) }}</WbBadge>
                  <span class="wb-mcp-mono wb-skill-code">{{ rule }}</span>
                </span>
              </label>
            </li>
          </template>
        </ul>
      </div>
      <div v-if="scan.hooks.length" class="wb-skill-group" data-testid="wb-import-hooks">
        <div class="wb-skill-group-label">{{ t('workbench.ext.skills.import.hooksLabel') }}</div>
        <p class="wb-mcp-note">{{ t('workbench.ext.skills.import.hooksNote') }}</p>
        <ul class="wb-mcp-list">
          <li v-for="hook in scan.hooks" :key="hook.id" class="wb-skill-row">
            <WbCheckbox
              :id="`hk-${hook.id}`"
              :model-value="choice.hooks.includes(hook.id)"
              @update:modelValue="toggle(null, null, hook.id, $event)"
            />
            <label :for="`hk-${hook.id}`" class="wb-skill-row-label">
              <span class="wb-skill-hook-head">
                <span class="wb-skill-name">{{ hook.event }}</span>
                <span v-if="hook.matcher" class="wb-mcp-note">{{ hook.matcher }}</span>
                <WbBadge :variant="riskVariant(hook.riskLevel)" size="sm">{{ t(`workbench.ext.skills.hook.risk.${hook.riskLevel}`) }}</WbBadge>
              </span>
              <span class="wb-skill-code wb-mcp-mono wb-mcp-note">{{ hook.command }}</span>
              <HookSends :hook="hook" />
            </label>
          </li>
        </ul>
      </div>
      <div v-if="empty" class="wb-mcp-note">{{ t('workbench.ext.skills.import.empty') }}</div>
      <WbAlert v-if="saveError" variant="danger" :description="saveError" />
    </div>
    <template #footer>
      <template v-if="step === 'source'">
        <WbButton variant="outline" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
        <WbBlocked :reason="source || loading ? '' : t('workbench.ext.skills.import.scanBlocked')">
          <WbButton
            variant="default"
            :loading="loading"
            :disabled="!source || loading"
            @click="preview"
          >{{ t('workbench.ext.skills.import.scan') }}</WbButton>
        </WbBlocked>
      </template>
      <template v-else>
        <WbButton variant="outline" :disabled="saving" @click="preset ? emit('close') : step = 'source';">{{ t(preset ? 'workbench.ext.mcp.editor.cancel' : 'workbench.ext.skills.import.back') }}</WbButton>
        <WbButton
          variant="default"
          :loading="saving"
          :disabled="saving || nothingChosen"
          data-testid="wb-import-run"
          @click="run"
        >{{ t('workbench.ext.skills.import.run') }}</WbButton>
      </template>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-skill-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-skill-dialog-body p {
  margin: 0;
}

.wb-skill-folder-btn {
  justify-content: flex-start;
  max-width: 100%;
}

.wb-skill-folder-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-skill-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-skill-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.4;
}

.wb-skill-row {
  align-items: flex-start;
  border-top: 1px solid var(--wb-border);
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 10px 14px;
}

.wb-skill-row:first-child {
  border-top: 0;
}

.wb-skill-row :deep(.wb-checkbox) {
  margin-top: 2px;
}

.wb-skill-row-label {
  cursor: pointer;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-skill-hook-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-skill-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.4;
}

.wb-skill-code {
  overflow-wrap: anywhere;
}

.is-off {
  cursor: default;
  opacity: 0.55;
}

.wb-skill-preview {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
