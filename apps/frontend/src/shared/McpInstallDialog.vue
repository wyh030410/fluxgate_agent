<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { const_mcpAdd } from "@/shared/lib/mcpApi.js";
import WbCheckbox from "@/shared/WbCheckbox.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  server: {}
});
const emit = defineEmits(['close', 'started']);
const {
  t,
  te
} = useI18n();
const registries = ref([]);
const modelValue2 = ref('');
const modelValue3 = ref(false);
const computedValue = computed(() => props.server?.installJob ?? null);
const disabled = computed(() => computedValue.value?.state === 'running');
function fn(arg) {
  const value = `workbench.ext.mcp.installDialog.registries.${arg}`;
  return te(value) ? t(value) : arg;
}
const options3 = computed(() => registries.value.map(registry => ({
  value: registry.id,
  label: `${fn(registry.id)} \xB7 ${registry.url}`
})));
watch(() => props.open, async arg => {
  if (arg) {
    modelValue3.value = false;
    try {
      const value = await const_mcpAdd.registries();
      registries.value = value.registries;
      modelValue2.value = value.default;
    } catch {
      registries.value = [];
    }
  }
}, {
  immediate: true
});
async function handleClick() {
  !props.server || !modelValue2.value || (await const_mcpAdd.install(props.server.id, modelValue2.value, modelValue3.value), emit('started'));
}
</script>

<template>
  <WbDialog
    :open="!!(open &amp;&amp; server)"
    size="md"
    :title="t('workbench.ext.mcp.installDialog.title')"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || emit('close');"
  >
    <div v-if="server" class="wb-mcp-install-body">
      <div class="wb-mcp-field">
        <span class="wb-mcp-label">{{ t('workbench.ext.mcp.installDialog.package') }}</span>
        <code class="wb-mcp-pkg wb-mcp-mono">{{ server.launcher?.spec }}</code>
      </div>
      <WbField
        id="wb-mcp-registry"
        :label="t('workbench.ext.mcp.installDialog.registry')"
        :description="t('workbench.ext.mcp.installDialog.registryNote')"
      >
        <WbSelect id="wb-mcp-registry" v-model="modelValue2" :options="options3" :disabled="disabled" />
      </WbField>
      <p class="wb-mcp-note">{{ t('workbench.ext.mcp.installDialog.scriptsOff') }}</p>
      <label class="wb-mcp-install-scripts">
        <WbCheckbox v-model="modelValue3" :disabled="disabled" />
        <span>{{ t('workbench.ext.mcp.installDialog.allowScripts') }}</span>
      </label>
      <p v-if="disabled" class="wb-mcp-install-status wb-mcp-note" role="status">
        <span class="wb-mcp-dot is-brand" aria-hidden="true" />
        <span>{{ t('workbench.ext.mcp.installDialog.running') }}</span>
      </p>
      <WbAlert
        v-else-if="computedValue?.state === 'failed'"
        variant="danger"
        :description="t(`workbench.ext.mcp.installDialog.error.${computedValue.errorKind || 'failed'}`)"
      />
      <template v-else-if="server.install &amp;&amp; computedValue?.state === 'succeeded'">
        <WbAlert
          variant="success"
          :description="t('workbench.ext.mcp.installDialog.succeeded', { version: server.install.version })"
        />
        <p
          v-if="server.install.declaredScripts.length &amp;&amp; !server.install.scriptsRun"
          class="wb-mcp-note"
        >{{ t('workbench.ext.mcp.installDialog.scriptsSkipped', { scripts: server.install.declaredScripts.join(', ') }) }}</p>
      </template>
      <WbScrollArea v-if="computedValue?.logTail" max-height="240px">
        <pre class="wb-mcp-log">{{ computedValue.logTail }}</pre>
      </WbScrollArea>
    </div>
    <template #footer>
      <WbButton variant="outline" @click="emit('close')">{{ t('workbench.ext.mcp.close') }}</WbButton>
      <WbButton variant="default" :loading="disabled" :disabled="disabled || !modelValue2" @click="handleClick">{{ computedValue?.state === 'failed' ? t('workbench.ext.mcp.installDialog.retry') : t('workbench.ext.mcp.installDialog.start') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-mcp-install-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-mcp-install-body p {
  margin: 0;
}

.wb-mcp-pkg {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-code-fg);
  display: inline-block;
  max-width: 100%;
  overflow-wrap: anywhere;
  padding: 3px 8px;
  width: -moz-fit-content;
  width: fit-content;
}

.wb-mcp-install-scripts {
  color: var(--wb-fg-1);
  cursor: pointer;
  font-size: var(--wb-text-sm);
}

.wb-mcp-install-scripts,
.wb-mcp-install-status {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}

.wb-mcp-install-status .wb-mcp-dot {
  margin-top: 0;
}
</style>
