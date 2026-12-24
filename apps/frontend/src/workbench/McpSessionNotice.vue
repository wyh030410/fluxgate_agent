<script setup lang="ts">
import { RotateCwIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { const_mcpAdd, fn_lEe } from "@/shared/lib/mcpApi.js";

const props = defineProps({
  sessionId: {},
  engineReady: {},
  revision: {},
  restarting: {
    type: Boolean
  }
});
const emit = defineEmits(['restart']);
const {
  t,
  te
} = useI18n();
const state2 = ref(null);
const computedValue = computed(() => fn_lEe(props.engineReady));
const computedValue2 = computed(() => state2.value?.applied?.skipped ?? []);
const computedValue3 = computed(() => new Set((state2.value?.processes ?? []).filter(process => !process.alive).map(item => item.name)));
function fn(arg) {
  const value = `workbench.ext.mcp.session.status.${arg}`;
  return te(value) ? t(value) : arg;
}
function fn2(arg) {
  const value = `workbench.ext.mcp.session.skipReason.${arg}`;
  return te(value) ? t(value) : arg;
}
async function fn3() {
  if (props.sessionId) try {
    state2.value = await const_mcpAdd.sessionStatus(props.sessionId);
  } catch {
    state2.value = null;
  }
}
onMounted(fn3);
watch(() => [props.sessionId, props.engineReady, props.revision], fn3);
</script>

<template>
  <div
    v-if="state2?.restartRequired || computedValue.length || computedValue2.length"
    class="wb-mcp-session"
    role="status"
  >
    <div v-if="state2?.restartRequired" class="wb-mcp-session-restart">
      <span class="wb-mcp-dot is-warn" aria-hidden="true" />
      <span>{{ t('workbench.ext.mcp.session.restartRequired') }}</span>
      <WbButton
        variant="outline"
        size="sm"
        :loading="restarting"
        :disabled="restarting"
        @click="emit('restart')"
      >
        <RotateCwIcon :size="14" :stroke-width="1.75" />
        <span>{{ t('workbench.ext.mcp.session.restart') }}</span>
      </WbButton>
    </div>
    <ul v-if="computedValue.length || computedValue2.length" class="wb-mcp-session-list">
      <li v-for="item in computedValue" :key="item.name">
        <span
          class="wb-mcp-dot"
          :class="item.status === 'connected' ? 'is-done' : item.status === 'failed' ? 'is-error' : 'is-brand'"
          aria-hidden="true"
        />
        <span class="wb-mcp-session-name">{{ item.name }}</span>
        <span class="wb-mcp-session-meta">{{ fn(item.status) }}<template v-if="item.status === 'connected'"> · {{ t('workbench.ext.mcp.tools', { n: item.toolCount }) }}</template></span>
        <span v-if="computedValue3.has(item.name)" class="wb-mcp-session-gone">{{ t('workbench.ext.mcp.session.processGone') }}</span>
      </li>
      <li v-for="item in computedValue2" :key="`skip-${item.name}`">
        <span class="wb-mcp-dot is-warn" aria-hidden="true" />
        <span class="wb-mcp-session-name">{{ t('workbench.ext.mcp.session.skipped', { name: item.name }) }}</span>
        <span class="wb-mcp-session-meta">{{ fn2(item.reason) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wb-mcp-session {
  color: var(--wb-fg-2);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-xs);
  gap: 8px;
}

.wb-mcp-session-restart {
  align-items: center;
  color: var(--wb-fg-1);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-mcp-session-list .wb-mcp-dot,
.wb-mcp-session-restart .wb-mcp-dot {
  margin-top: 0;
}

.wb-mcp-session-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-mcp-session-list li {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-mcp-session-name {
  color: var(--wb-fg-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-mcp-session-meta {
  color: var(--wb-fg-3);
  white-space: nowrap;
}

.wb-mcp-session-gone {
  color: var(--wb-danger-fg);
  white-space: nowrap;
}
</style>
