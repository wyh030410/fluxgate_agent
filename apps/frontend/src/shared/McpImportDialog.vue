<script lang="ts">
import { FileJsonIcon } from "lucide-vue-next";
import { computed, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbInput from "@/shared/WbInput.vue";
import { const_mcpAdd, fn_Li2 } from "@/shared/lib/mcpApi.js";
import WbCheckbox from "@/shared/WbCheckbox.vue";

function fn_Ibe(arg) {
  return Object.fromEntries(arg.map(item => [item.name, item.importable]));
}
function fn_Pbe(arg, arg2, arg3 = {}) {
  return arg.filter(item => item.importable && arg2[item.name]).map(item => {
    const as = (arg3[item.name] ?? '').trim();
    return as && as !== item.suggestedName ? {
      name: item.name,
      as
    } : {
      name: item.name
    };
  });
}
function fn_Sbe2(arg) {
  const value = arg.indexOf(':');
  return {
    key: `workbench.ext.mcp.warning.${value > 0 ? arg.slice(0, value) : arg}`,
    param: value > 0 ? arg.slice(value + 1) : ''
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  }
});
const emit = defineEmits(['close', 'imported']);
const {
  t
} = useI18n();
const fileInput = ref(null);
const state4 = ref(null);
const state5 = ref(null);
const state6 = reactive({});
const state7 = reactive({});
const disabled = ref(false);
const description = ref('');
const state8 = ref(null);
const computedValue = computed(() => state4.value ? fn_Pbe(state4.value.items, state6, state7) : []);
watch(() => props.open, arg => {
  if (arg) {
    state4.value = null;
    state5.value = null;
    state8.value = null;
    description.value = '';
  }
});
function fn(value) {
  state4.value = value;
  state8.value = null;
  description.value = value.error ? t(`workbench.ext.mcp.import.fileError.${value.error}`) : '';
  for (const item of Object.keys(state6)) {
    delete state6[item];
  }
  for (const item of Object.keys(state7)) {
    delete state7[item];
  }
  Object.assign(state6, fn_Ibe(value.items));
  for (const item of value.items) {
    state7[item.name] = item.suggestedName;
  }
}
async function handleClick() {
  disabled.value = true;
  try {
    state5.value = {
      kind: 'default'
    };
    fn(await const_mcpAdd.previewDesktopDefault());
  } catch (error2) {
    description.value = t('workbench.ext.mcp.requestFailed', {
      code: fn_Li2(error2).code
    });
  } finally {
    disabled.value = false;
  }
}
async function handleChange(arg) {
  const target = arg.target,
    value = target.files?.[0];
  if (target.value = '', !!value) {
    disabled.value = true;
    try {
      const text = await value.text();
      state5.value = {
        kind: 'text',
        text
      };
      fn(await const_mcpAdd.previewDesktopText(text));
    } catch (error2) {
      description.value = t('workbench.ext.mcp.requestFailed', {
        code: fn_Li2(error2).code
      });
    } finally {
      disabled.value = false;
    }
  }
}
function fn2(arg) {
  const value = fn_Sbe2(arg);
  return t(value.key, {
    param: value.param
  });
}
async function handleClick2() {
  if (!(!state5.value || !computedValue.value.length)) {
    disabled.value = true;
    try {
      const value = state5.value,
        value2 = await const_mcpAdd.importDesktop(value.kind, value.kind === 'text' ? value.text : undefined, computedValue.value);
      state8.value = value2;
      emit('imported', value2.imported);
    } catch (error2) {
      description.value = t('workbench.ext.mcp.requestFailed', {
        code: fn_Li2(error2).code
      });
    } finally {
      disabled.value = false;
    }
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="t('workbench.ext.mcp.import.title')"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || emit('close');"
  >
    <div class="wb-mcp-import-body">
      <p class="wb-mcp-note">{{ t('workbench.ext.mcp.import.note') }}</p>
      <div class="wb-mcp-import-actions">
        <WbButton variant="outline" size="sm" :disabled="disabled" @click="handleClick">
          <FileJsonIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('workbench.ext.mcp.import.readDefault') }}</span>
        </WbButton>
        <WbButton variant="outline" size="sm" :disabled="disabled" @click="fileInput?.click()">
          <span>{{ t('workbench.ext.mcp.import.pickFile') }}</span>
        </WbButton>
        <input
          ref_key="fileInput"
          ref="fileInput"
          type="file"
          accept=".json,application/json"
          hidden=""
          @change="handleChange"
        >
      </div>
      <p v-if="state4?.path" class="wb-mcp-note wb-mcp-mono">{{ t('workbench.ext.mcp.import.path', { path: state4.path }) }}</p>
      <WbAlert v-if="description" variant="danger" :description="description" />
      <ul v-if="state4 &amp;&amp; state4.items.length" class="wb-mcp-list">
        <li
          v-for="item in state4.items"
          :key="item.name"
          class="wb-mcp-import-item"
          :class="{ 'is-skipped': !item.importable }"
        >
          <label class="wb-mcp-import-check">
            <WbCheckbox
              :model-value="!!state6[item.name]"
              :disabled="!item.importable"
              @update:modelValue="state6[item.name] = $event"
            />
            <span class="wb-mcp-import-name">{{ item.name }}</span>
          </label>
          <div class="wb-mcp-import-detail">
            <span class="wb-mcp-note wb-mcp-mono wb-mcp-ellipsis">{{ item.transport === 'stdio' ? [item.command, ...item.args].join(' ') : item.url }}</span>
            <span v-if="item.env.length" class="wb-mcp-import-env">
              <WbBadge
                v-for="item2 in item.env"
                :key="item2.key"
                variant="outline"
                size="sm"
                class="wb-mcp-mono"
              >{{ item2.key }}={{ item2.secret ? item2.masked : item2.value }}</WbBadge>
            </span>
            <span v-if="!item.importable" class="wb-mcp-err">{{ t(`workbench.ext.mcp.import.skip.${item.skipReason || 'invalid_entry'}`) }}</span>
            <span v-for="warning in item.warnings" :key="warning" class="wb-mcp-note wb-mcp-warn">{{ fn2(warning) }}</span>
            <label v-if="item.importable &amp;&amp; state6[item.name]" class="wb-mcp-import-rename">
              <span class="wb-mcp-note">{{ t('workbench.ext.mcp.import.importAs') }}</span>
              <WbInput
                v-model="state7[item.name]"
                size="sm"
                class="wb-mcp-mono wb-mcp-rename-input"
                autocomplete="off"
                spellcheck="false"
              />
            </label>
          </div>
        </li>
      </ul>
      <WbAlert v-if="state8" variant="success" role="status">
        <p>{{ t('workbench.ext.mcp.import.result', { n: state8.imported.length }) }}</p>
        <p v-if="state8.skipped.length" class="wb-mcp-note">{{ t('workbench.ext.mcp.import.skipped', { names: state8.skipped.map(item => item.name).join(', ') }) }}</p>
      </WbAlert>
    </div>
    <template #footer>
      <WbButton variant="outline" @click="emit('close')">{{ t('workbench.ext.mcp.close') }}</WbButton>
      <WbButton
        variant="default"
        :loading="disabled"
        :disabled="disabled || !computedValue.length"
        @click="handleClick2"
      >{{ t('workbench.ext.mcp.import.run') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-mcp-import-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-mcp-import-body p {
  margin: 0;
}

.wb-mcp-import-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-mcp-import-item {
  border-top: 1px solid var(--wb-border);
  display: grid;
  gap: 12px;
  grid-template-columns: 180px minmax(0,1fr);
  padding: 10px 14px;
}

.wb-mcp-import-item:first-child {
  border-top: 0;
}

.wb-mcp-import-item.is-skipped {
  opacity: var(--wb-disabled-opacity);
}

.wb-mcp-import-check {
  align-items: center;
  cursor: pointer;
  display: inline-flex;
  gap: 8px;
  min-width: 0;
}

.wb-mcp-import-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mcp-import-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.wb-mcp-import-env {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.wb-mcp-import-rename {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-top: 2px;
}

.wb-mcp-rename-input {
  max-width: 240px;
}

.wb-mcp-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mcp-warn {
  color: var(--wb-warning-fg);
}

@media (max-width:640px) {
  .wb-mcp-import-item {
    grid-template-columns: 1fr;
  }
}
</style>
