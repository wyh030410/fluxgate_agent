<script lang="ts">
import { computed, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import { const_mcpAdd, fn_Ci, fn_Li2, fn_hC2 } from "@/shared/lib/mcpApi.js";
import McpPairEditor from "@/shared/McpPairEditor.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";

const const_cbe = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const const_dbe = /^fluxgate[_-]/i;
const const_ube = /^(?:(?:ANTHROPIC|CLAUDE|FLUXGATE|HUOBAO)_.*|CLAUDECODE)$/i;
const const_pbe = /^[A-Za-z_][A-Za-z0-9_]*$/;
function fn_Ky(transport = 'stdio', scope = 'user', projectId2 = null) {
  return {
    name: '',
    transport,
    scope,
    projectId: projectId2,
    command: '',
    argsText: '',
    env: [],
    url: '',
    headers: [],
    toolTimeoutSec: '',
    enabled: true
  };
}
function fn_Gy(arg) {
  return arg.map(item => item.secret ? {
    key: item.key,
    value: '',
    secret: true,
    masked: item.masked ?? '••••'
  } : {
    key: item.key,
    value: item.value ?? '',
    secret: false,
    masked: null
  });
}
function fn_hbe(arg) {
  return {
    name: arg.name,
    transport: arg.transport,
    scope: arg.scope,
    projectId: arg.projectId,
    command: arg.command ?? '',
    argsText: (arg.args ?? []).join(`
`),
    env: fn_Gy(arg.env ?? []),
    url: arg.url ?? '',
    headers: fn_Gy(arg.headers ?? []),
    toolTimeoutSec: arg.toolTimeoutMs ? String(Math.round(arg.toolTimeoutMs / 1000)) : '',
    enabled: arg.enabled
  };
}
function fn_mbe(arg) {
  return String(arg ?? '').split(/\r?\n/).map(item => item.trim()).filter(item => item.length > 0);
}
function fn_gbe(arg) {
  const list = [];
  for (const item of String(arg ?? '').split(/\r?\n/)) {
    const value = item.trim();
    if (!value || value.startsWith('#')) continue;
    const value2 = value.indexOf('=');
    if (value2 <= 0) continue;
    const value3 = value.slice(0, value2).trim().replace(/^export\s+/, '');
    let value4 = value.slice(value2 + 1).trim();
    if (value4.startsWith('"') && value4.endsWith('"') || value4.startsWith('\'') && value4.endsWith('\'')) {
      value4 = value4.slice(1, -1);
    }
    list.push({
      key: value3,
      value: value4,
      secret: fn_hC2(value3),
      masked: null
    });
  }
  return list;
}
function fn_Qy2(arg) {
  return arg.filter(item => item.key.trim()).map(value => {
    const value2 = value.key.trim();
    return value.secret && value.masked && value.value === '' ? {
      key: value2,
      secret: true,
      keep: true
    } : {
      key: value2,
      value: value.value,
      secret: value.secret
    };
  });
}
function fn_bbe(arg) {
  const value = {
    name: arg.name.trim(),
    transport: arg.transport,
    scope: arg.scope,
    projectId: arg.scope === 'project' ? arg.projectId : null,
    enabled: arg.enabled,
    toolTimeoutMs: arg.toolTimeoutSec.trim() ? Math.round(Number(arg.toolTimeoutSec) * 1000) : null
  };
  return arg.transport === 'stdio' ? {
    ...value,
    command: arg.command.trim(),
    args: fn_mbe(arg.argsText),
    env: fn_Qy2(arg.env)
  } : {
    ...value,
    url: arg.url.trim(),
    headers: fn_Qy2(arg.headers)
  };
}
function fn_vbe(arg) {
  const list = [],
    value = arg.name.trim();
  if (value ? const_cbe.test(value) ? const_dbe.test(value) && list.push({
    field: 'name',
    reason: 'reserved'
  }) : list.push({
    field: 'name',
    reason: 'invalid'
  }) : list.push({
    field: 'name',
    reason: 'required'
  }), arg.transport === 'stdio') {
    if (!arg.command.trim()) {
      list.push({
        field: 'command',
        reason: 'required'
      });
    }
    const set25 = new Set();
    arg.env.forEach((item, index) => {
      const value2 = item.key.trim();
      if (!value2) {
        if (item.value) {
          list.push({
            field: `env[${index}].key`,
            reason: 'required'
          });
        }
        return;
      }
      if (!const_pbe.test(value2)) {
        list.push({
          field: `env[${index}].key`,
          reason: 'invalid'
        });
        return;
      }
      if (set25.has(value2.toUpperCase())) {
        list.push({
          field: `env.${value2}`,
          reason: 'duplicate'
        });
        return;
      }
      set25.add(value2.toUpperCase());
      if (const_ube.test(value2)) {
        list.push({
          field: `env.${value2}`,
          reason: 'reserved'
        });
      }
    });
  } else {
    const value2 = arg.url.trim();
    if (!value2) {
      list.push({
        field: 'url',
        reason: 'required'
      });
    } else try {
      const uRL = new URL(value2);
      if (uRL.protocol !== 'http:' && uRL.protocol !== 'https:') {
        list.push({
          field: 'url',
          reason: 'unsupported_protocol'
        });
      } else {
        if (uRL.username || uRL.password) {
          list.push({
            field: 'url',
            reason: 'credentials_in_url'
          });
        }
      }
    } catch {
      list.push({
        field: 'url',
        reason: 'invalid'
      });
    }
  }
  if (arg.toolTimeoutSec.trim()) {
    const value2 = Number(arg.toolTimeoutSec);
    if (!Number.isFinite(value2) || value2 < 1 || value2 > 3600) {
      list.push({
        field: 'toolTimeoutMs',
        reason: 'invalid'
      });
    }
  }
  return list;
}
function fn_ybe(arg) {
  const value = {};
  for (const item of arg ?? []) {
    if (!value[item.field]) {
      value[item.field] = item.reason;
    }
  }
  return value;
}
function fn_fieldReservedName(arg) {
  return arg === 'reserved' ? 'workbench.ext.mcp.field.reserved_name' : fn_Ci(arg);
}
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  server: {},
  /** A known server to start a new one from. */
  preset: {},
  projectId: {},
  defaultScope: {},
  /** The project is the one that chats without a folder share. */
  withoutFolder: {
    type: Boolean
  }
});
const emit = defineEmits(['close', 'saved']);
const {
  t
} = useI18n();
const list = ['stdio', 'http', 'sse'];
const options3 = computed(() => list.map(value => ({
  value,
  label: t(`workbench.ext.mcp.editor.${value}`)
})));
const options4 = computed(() => [{
  value: 'user',
  label: t('workbench.ext.mcp.editor.scopeUser')
}, {
  value: 'project',
  label: t(props.withoutFolder ? 'workbench.ext.withoutFolder' : 'workbench.ext.mcp.editor.scopeProject')
}]);
const state4 = reactive(fn_Ky());
const fields = ref([]);
const description = ref('');
const disabled = ref(false);
const state5 = ref(false);
const modelValue2 = ref('');
const { asking, remember, close, keep, discard } = useUnsaved(() => [state4, modelValue2.value], () => emit('close'));
const title = computed(() => t(props.server ? 'workbench.ext.mcp.editor.titleEdit' : 'workbench.ext.mcp.editor.titleAdd'));
const errors = computed(() => fn_ybe(fields.value));
const computedValue = computed(() => Object.entries(errors.value).find(([arg]) => arg === 'args' || arg.startsWith('args['))?.[1] ?? null);
const computedValue2 = computed(() => /(^|[\\/])npx(\.cmd|\.exe)?$/i.test(state4.command.trim()) || /^cmd(\.exe)?$/i.test(state4.command.trim()) && /(^|\n)\s*npx(\.cmd)?\s*(\n|$)/i.test(state4.argsText));
watch(() => props.open, arg => {
  if (arg) {
    Object.assign(state4, props.server ? fn_hbe(props.server) : fn_Ky('stdio', props.defaultScope ?? 'user', props.projectId));
    if (!props.server && props.preset) {
      const { name, transport, command, argsText, url } = fn_hbe(props.preset);
      Object.assign(state4, { name, transport, command, argsText, url });
    }
    if (!props.server && state4.scope === 'project') {
      state4.projectId = props.projectId;
    }
    fields.value = [];
    description.value = '';
    state5.value = false;
    modelValue2.value = '';
    remember();
  }
}, {
  immediate: true
});
function fn(scope) {
  state4.scope = scope;
  state4.projectId = scope === 'project' ? props.projectId : null;
}
function handleClick() {
  const value = fn_gbe(modelValue2.value),
    set25 = new Set(value.map(item => item.key.toUpperCase()));
  state4.env = [...state4.env.filter(item => !set25.has(item.key.trim().toUpperCase())), ...value];
  modelValue2.value = '';
  state5.value = false;
}
async function handleClick2() {
  if (disabled.value) return;
  description.value = '';
  const value = fn_vbe(state4);
  if (value.length > 0) {
    fields.value = value;
    return;
  }
  disabled.value = true;
  try {
    const value2 = fn_bbe(state4),
      value3 = props.server ? await const_mcpAdd.update(props.server.id, value2) : await const_mcpAdd.add(value2);
    fields.value = [];
    emit('saved', value3.server);
  } catch (error2) {
    const value2 = fn_Li2(error2);
    if (value2.fields.length > 0) {
      fields.value = value2.fields;
    } else {
      description.value = t('workbench.ext.mcp.requestFailed', {
        code: value2.code
      });
    }
  } finally {
    disabled.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="title"
    :close-label="t('workbench.ext.mcp.close')"
    :close-disabled="disabled"
    @update:open="$event || disabled || close()"
  >
    <form class="wb-mcp-form" @submit.prevent="handleClick2">
      <WbField
        id="wb-mcp-name"
        :label="t('workbench.ext.mcp.editor.name')"
        :error="errors.name ? t(fn_fieldReservedName(errors.name)) : undefined"
      >
        <WbInput
          id="wb-mcp-name"
          v-model="state4.name"
          :invalid="!!errors.name"
          autocomplete="off"
          spellcheck="false"
        />
      </WbField>
      <div class="wb-mcp-row2">
        <WbField :label="t('workbench.ext.mcp.editor.transport')">
          <WbSegmentedControl
            v-model="state4.transport"
            :options="options3"
            :aria-label="t('workbench.ext.mcp.editor.transport')"
          />
        </WbField>
        <WbField v-if="projectId" :label="t('workbench.ext.mcp.editor.scope')">
          <WbSegmentedControl
            :model-value="state4.scope"
            :options="options4"
            :aria-label="t('workbench.ext.mcp.editor.scope')"
            @update:modelValue="fn($event)"
          />
        </WbField>
      </div>
      <template v-if="state4.transport === 'stdio'">
        <WbField
          id="wb-mcp-command"
          :label="t('workbench.ext.mcp.editor.command')"
          :description="!errors.command &amp;&amp; computedValue2 ? t('workbench.ext.mcp.editor.npxNote') : undefined"
          :error="errors.command ? t(fn_Ci(errors.command)) : undefined"
        >
          <WbInput
            id="wb-mcp-command"
            v-model="state4.command"
            class="wb-mcp-mono"
            :invalid="!!errors.command"
            autocomplete="off"
            spellcheck="false"
            placeholder="node"
          />
        </WbField>
        <WbField
          id="wb-mcp-args"
          :label="t('workbench.ext.mcp.editor.args')"
          :error="computedValue ? t(fn_Ci(computedValue)) : undefined"
        >
          <WbTextarea
            id="wb-mcp-args"
            v-model="state4.argsText"
            class="wb-mcp-mono"
            :rows="3"
            :invalid="!!computedValue"
            spellcheck="false"
          />
        </WbField>
        <McpPairEditor
          kind="env"
          :rows="state4.env"
          :errors="errors"
          :label="t('workbench.ext.mcp.editor.env')"
          :note="t('workbench.ext.mcp.editor.envNote')"
          :add-label="t('workbench.ext.mcp.editor.addVar')"
          @update="state4.env = $event"
        />
        <div class="wb-mcp-paste">
          <WbButton v-if="!state5" variant="ghost" size="sm" @click="state5 = true">{{ t('workbench.ext.mcp.editor.pasteVars') }}</WbButton>
          <template v-else>
            <WbTextarea
              v-model="modelValue2"
              class="wb-mcp-mono"
              :rows="3"
              spellcheck="false"
              :aria-label="t('workbench.ext.mcp.editor.pasteVars')"
              placeholder="API_KEY=..."
            />
            <WbButton variant="secondary" size="sm" @click="handleClick">{{ t('workbench.ext.mcp.editor.pasteApply') }}</WbButton>
          </template>
        </div>
      </template>
      <template v-else>
        <WbField
          id="wb-mcp-url"
          :label="t('workbench.ext.mcp.editor.url')"
          :description="errors.url ? undefined : t('workbench.ext.mcp.editor.urlNote')"
          :error="errors.url ? t(fn_Ci(errors.url)) : undefined"
        >
          <WbInput
            id="wb-mcp-url"
            v-model="state4.url"
            class="wb-mcp-mono"
            :invalid="!!errors.url"
            autocomplete="off"
            spellcheck="false"
            placeholder="https://"
          />
        </WbField>
        <McpPairEditor
          kind="headers"
          :rows="state4.headers"
          :errors="errors"
          :label="t('workbench.ext.mcp.editor.headers')"
          :note="t('workbench.ext.mcp.editor.envNote')"
          :add-label="t('workbench.ext.mcp.editor.addHeader')"
          @update="state4.headers = $event"
        />
      </template>
      <WbField
        id="wb-mcp-timeout"
        class="wb-mcp-narrow"
        :label="t('workbench.ext.mcp.editor.timeout')"
        :error="errors.toolTimeoutMs ? t(fn_Ci(errors.toolTimeoutMs)) : undefined"
      >
        <WbInput
          id="wb-mcp-timeout"
          v-model="state4.toolTimeoutSec"
          type="number"
          :invalid="!!errors.toolTimeoutMs"
          inputmode="numeric"
          autocomplete="off"
        />
      </WbField>
      <WbAlert v-if="description" variant="danger" :description="description" />
      <button type="submit" hidden="" />
    </form>
    <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
    <template #footer>
      <span class="wb-mcp-note wb-mcp-foot-note">{{ t('workbench.ext.mcp.editor.restartNote') }}</span>
      <WbButton variant="outline" :disabled="disabled" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
      <WbButton variant="default" :loading="disabled" :disabled="disabled" @click="handleClick2">{{ t('workbench.ext.mcp.editor.save') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-mcp-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-mcp-row2 {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.wb-mcp-narrow {
  max-width: 200px;
}

.wb-mcp-paste {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-mcp-foot-note {
  margin-inline-end: auto;
}
</style>
