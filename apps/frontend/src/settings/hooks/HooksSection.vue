<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";

const {
  t,
  te,
  locale
} = useI18n();
const workbenchHost = useWorkbenchHost();
const state = ref(null);
const failed = ref(false);
const busy = ref(false);
async function load() {
  failed.value = false;
  try {
    state.value = await request('GET', '/workbench/hooks');
  } catch {
    failed.value = true;
  }
}
async function toggle(enabled) {
  busy.value = true;
  try {
    const problem = await workbenchHost.setSetting('hooks.enabled', enabled);
    await load();
    if (problem) failed.value = true;
  } catch {
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
async function forget(id) {
  busy.value = true;
  try {
    await request('POST', '/workbench/folder-setup/forget', { id });
    await load();
  } catch {
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
const KNOWN_REASONS = ['event', 'worktree', 'args', 'powershell', 'if', 'credential', 'neighbour', 'mcp_tool', 'url', 'prompt', 'user_config'];
const reason = hook => {
  const kind = hook.kind === 'event' && hook.event.startsWith('Worktree') ? 'worktree' : hook.kind;
  return t(`workbench.ext.hooks.reason.${KNOWN_REASONS.includes(kind) ? kind : 'type'}`, { type: hook.kind });
};
const day = value => new Date(value).toLocaleDateString(locale.value);
onMounted(load);
</script>

<template>
  <section class="wb-hooks-section" :aria-label="t('workbench.ext.hooks.title')" data-testid="wb-hooks-section">
    <header class="wb-hooks-head">
      <div class="wb-hooks-head-text">
        <h3>{{ t('workbench.ext.hooks.title') }}</h3>
        <p class="wb-mcp-note">{{ t('workbench.ext.hooks.desc') }}</p>
      </div>
      <WbSwitch
        v-if="state"
        :model-value="state.enabled"
        :disabled="busy || state.locked"
        :aria-label="t('workbench.ext.hooks.switch')"
        data-testid="wb-hooks-switch"
        @update:modelValue="toggle"
      />
    </header>
    <WbAlert v-if="failed" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="sm" @click="load">{{ t('workbench.ext.mcp.retry') }}</WbButton>
      </template>
    </WbAlert>
    <WbSkeleton v-if="!state && !failed" height="56px" />
    <template v-if="state">
      <WbAlert v-if="state.locked" variant="warning" :description="t('workbench.ext.hooks.locked')" />
      <p v-if="!state.hooks.length" class="wb-hooks-empty wb-mcp-note">{{ t('workbench.ext.hooks.empty') }}</p>
      <ul v-else class="wb-mcp-list" :class="{ 'is-off': !state.enabled }">
        <li v-for="(hook, index) in state.hooks" :key="index" class="wb-mcp-row" data-testid="wb-hooks-row">
          <div class="wb-mcp-row-main">
            <div class="wb-mcp-row-title">
              <span class="wb-mcp-name">{{ hook.event }}</span>
              <span v-if="hook.matcher" class="wb-mcp-note">{{ hook.matcher }}</span>
              <WbBadge variant="secondary" size="sm">{{ t(`workbench.ext.hooks.source.${hook.source}`, { name: hook.name }) }}</WbBadge>
              <WbBadge v-if="hook.type && hook.type !== 'command'" variant="outline" size="sm">{{ te(`workbench.ext.hooks.type.${hook.type}`) ? t(`workbench.ext.hooks.type.${hook.type}`) : hook.type }}</WbBadge>
            </div>
            <div class="wb-hooks-command wb-mcp-mono wb-mcp-note">{{ hook.command }}</div>
          </div>
        </li>
      </ul>
      <template v-if="state.skipped?.length">
        <div>
          <h3>{{ t('workbench.ext.hooks.skipped') }}</h3>
          <p class="wb-mcp-note">{{ t('workbench.ext.hooks.skippedDesc') }}</p>
        </div>
        <ul class="wb-mcp-list">
          <li v-for="(hook, index) in state.skipped" :key="index" class="wb-mcp-row" data-testid="wb-hooks-skipped">
            <div class="wb-mcp-row-main">
              <div class="wb-mcp-row-title">
                <span class="wb-mcp-name">{{ hook.event }}</span>
                <span v-if="hook.matcher" class="wb-mcp-note">{{ hook.matcher }}</span>
                <WbBadge variant="secondary" size="sm">{{ t(`workbench.ext.hooks.source.${hook.source}`, { name: hook.name }) }}</WbBadge>
                <WbBadge variant="warning" size="sm">{{ reason(hook) }}</WbBadge>
              </div>
              <div v-if="hook.command" class="wb-hooks-command wb-mcp-mono wb-mcp-note">{{ hook.command }}</div>
            </div>
          </li>
        </ul>
      </template>
      <template v-if="state.folders.length">
        <h3>{{ t('workbench.ext.hooks.folders') }}</h3>
        <ul class="wb-mcp-list">
          <li v-for="folder in state.folders" :key="folder.id" class="wb-mcp-row" data-testid="wb-trusted-folder">
            <div class="wb-mcp-row-main">
              <div class="wb-hooks-command wb-mcp-mono">{{ folder.root }}</div>
              <div class="wb-mcp-note">{{ t('workbench.ext.hooks.trustedAt', { date: day(folder.trustedAt) }) }}</div>
            </div>
            <div class="wb-mcp-row-actions">
              <WbButton
                variant="outline"
                size="sm"
                :disabled="busy"
                data-testid="wb-trusted-folder-forget"
                @click="forget(folder.id)"
              >{{ t('workbench.ext.hooks.forget') }}</WbButton>
            </div>
          </li>
        </ul>
      </template>
    </template>
  </section>
</template>

<style scoped>
.wb-hooks-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.wb-hooks-head {
  align-items: flex-start;
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.wb-hooks-head-text {
  min-width: 0;
}

.wb-hooks-section h3 {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 4px;
}

.wb-hooks-section p {
  margin: 0;
}

.wb-hooks-command {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-hooks-empty {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  padding: 14px 16px;
}

.is-off {
  opacity: 0.55;
}
</style>
