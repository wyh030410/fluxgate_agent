<script setup lang="ts">
import { CopyIcon, RefreshCwIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbAnchoredToast from "@/shared/WbAnchoredToast.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import { const_mcpAdd } from "@/shared/lib/mcpApi.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  server: {}
});
const emit = defineEmits(['close']);
const {
  t,
  te
} = useI18n();
const anchoredToast = useAnchoredToast();
const copyAnchorRef = ref(null);
const state4 = ref(null);
const failed = ref(false);
const computedValue = computed(() => {
  const value = state4.value;
  if (!value) return '';
  const list = [value.lines.join(`
`)];
  return !value.lines.length && value.lastTest && list.push(`# ${t('workbench.ext.mcp.logsDialog.lastTest')}
${value.lastTest}`), value.install && list.push(`# ${t('workbench.ext.mcp.logsDialog.install')}
${value.install}`), list.filter(Boolean).join(`

`).trim();
});
async function handleClick() {
  failed.value = false;
  if (props.server) try {
    state4.value = await const_mcpAdd.logs(props.server.id);
  } catch {
    state4.value = null;
    failed.value = true;
  }
}
async function handleClick2() {
  try {
    await navigator.clipboard.writeText(computedValue.value);
    anchoredToast.show(copyAnchorRef.value, te('wbSettings.assistant.copied') ? t('wbSettings.assistant.copied') : t('workbench.ext.mcp.logsDialog.copy'));
  } catch {}
}
watch(() => [props.open, props.server?.id], ([arg]) => {
  if (arg) {
    handleClick();
  }
}, {
  immediate: true
});
</script>

<template>
  <WbDialog
    :open="!!(open &amp;&amp; server)"
    size="lg"
    :title="server ? t('workbench.ext.mcp.logsDialog.title', { name: server.name }) : ''"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || emit('close');"
  >
    <div v-if="server" class="wb-mcp-logs-body">
      <div class="wb-mcp-logs-bar">
        <p v-if="server.lastTest &amp;&amp; server.lastTest.pid" class="wb-mcp-note wb-mcp-logs-pid"> PID {{ server.lastTest.pid }} · {{ server.lastTest.processAlive ? t('workbench.ext.mcp.processAlive') : t('workbench.ext.mcp.processGone') }}</p>
        <div class="wb-mcp-logs-head-actions">
          <WbTooltip :text="t('workbench.ext.mcp.logsDialog.refresh')">
            <WbButton
              variant="outline"
              size="icon-sm"
              :aria-label="t('workbench.ext.mcp.logsDialog.refresh')"
              @click="handleClick"
            >
              <RefreshCwIcon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbench.ext.mcp.logsDialog.copy')">
            <span ref_key="copyAnchorRef" ref="copyAnchorRef" class="wb-mcp-copy-anchor">
              <WbButton
                variant="outline"
                size="icon-sm"
                :disabled="!computedValue"
                :aria-label="t('workbench.ext.mcp.logsDialog.copy')"
                @click="handleClick2"
              >
                <CopyIcon :size="15" :stroke-width="1.75" />
              </WbButton>
            </span>
          </WbTooltip>
        </div>
      </div>
      <WbAlert v-if="failed" variant="danger" :title="t('workbench.ext.mcp.loadFailed')" />
      <WbScrollArea v-else-if="computedValue" max-height="46vh">
        <pre class="wb-mcp-log">{{ computedValue }}</pre>
      </WbScrollArea>
      <p v-else class="wb-mcp-note">{{ t('workbench.ext.mcp.logsDialog.empty') }}</p>
      <WbAnchoredToast />
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-mcp-logs-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-mcp-logs-body p {
  margin: 0;
}

.wb-mcp-logs-bar {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.wb-mcp-logs-pid {
  font-variant-numeric: tabular-nums;
}

.wb-mcp-logs-head-actions {
  display: flex;
  gap: 6px;
  margin-inline-start: auto;
}

.wb-mcp-copy-anchor {
  display: inline-flex;
}
</style>
