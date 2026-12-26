<script setup lang="ts">
import { useI18n } from "vue-i18n";
import HookSends from "@/shared/HookSends.vue";
import McpShownPairs from "@/shared/McpShownPairs.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import { versionOf } from "@/settings/plugins/lib/pluginBrowser.js";

/** What a plugin brings, shown before it is installed or updated. */
defineProps({
  preview: { type: Object, required: true },
  source: { default: null },
  /** An update that keeps the hooks the user turned on: the update says so itself. */
  keepsHooks: { type: Boolean }
});
const { t, te } = useI18n();
const RUNS = ['hook', 'mcp', 'lsp'];
const reasonOf = component => {
  const key = `workbenchPlugins.reason.${component.kind === 'hook' ? `hook_${component.reason}` : component.reason}`;
  return t(component.reason && te(key) ? key : 'workbench.ext.plugins.install.unsupported');
};
const titleOf = component => component.kind === 'hook' ? `${component.event}${component.matcher ? ` · ${component.matcher}` : ''}` : component.name;
</script>

<template>
  <div class="wb-plugin-preview" data-testid="wb-plugin-preview">
    <div class="wb-plugin-preview-meta">
      <span class="wb-mcp-name">{{ preview.name }}</span>
      <WbBadge v-if="versionOf(preview.version)" variant="outline" size="sm">{{ versionOf(preview.version) }}</WbBadge>
      <span v-if="preview.author" class="wb-mcp-note">{{ preview.author }}</span>
      <span v-if="preview.license" class="wb-mcp-note">({{ preview.license }})</span>
    </div>
    <p v-if="preview.description" class="wb-mcp-note">{{ preview.description }}</p>
    <p v-if="source" class="wb-mcp-note wb-plugin-preview-source">{{ t('workbenchPlugins.source') }} <span class="wb-mcp-mono">{{ source }}</span><template v-if="preview.commit"> · {{ t('workbenchPlugins.commit') }} <span class="wb-mcp-mono">{{ preview.commit.slice(0, 7) }}</span></template></p>
    <slot />
    <WbAlert variant="warning" :description="t('workbenchPlugins.trust')" />
    <WbAlert
      v-for="warning in preview.warnings.filter(item => !(keepsHooks &amp;&amp; item === 'hooks_require_enablement'))"
      :key="warning"
      variant="info"
      :description="t(`workbench.ext.plugins.install.warning.${warning}`)"
    />
    <div v-if="preview.components.length" class="wb-plugin-preview-group">
      <div class="wb-plugin-preview-label">{{ t('workbench.ext.plugins.install.components') }}</div>
      <ul class="wb-mcp-list">
        <li v-for="(component, index) in preview.components" :key="index" class="wb-mcp-row">
          <WbBadge class="wb-plugin-preview-kind" variant="secondary" size="sm">{{ t(`workbenchPlugins.kind.${component.kind}`) }}</WbBadge>
          <div class="wb-mcp-row-main">
            <span class="wb-mcp-name">{{ titleOf(component) }}</span>
            <span v-if="RUNS.includes(component.kind)" class="wb-mcp-mono wb-mcp-note"><template v-if="component.type">{{ t(`workbench.ext.hooks.type.${component.type}`) }} · </template>{{ [component.command || component.url, ...component.args ?? []].join(' ') }}</span>
            <HookSends :hook="component" />
            <McpShownPairs v-if="component.kind === 'mcp' || component.kind === 'lsp'" :pairs="component.env" :remote="component.kind === 'mcp' && component.transport !== 'stdio'" />
            <span v-if="!RUNS.includes(component.kind) && component.description" class="wb-mcp-note">{{ component.description }}</span>
            <span v-if="!component.supported" class="wb-mcp-err">{{ reasonOf(component) }}</span>
          </div>
        </li>
      </ul>
    </div>
    <div v-if="preview.options?.length" class="wb-plugin-preview-group">
      <div class="wb-plugin-preview-label">{{ t('workbenchPlugins.options.asks') }}</div>
      <ul class="wb-plugin-preview-perms">
        <li v-for="option in preview.options" :key="option.key" class="wb-mcp-note">{{ [option.title, option.required ? t('workbenchPlugins.options.required') : null, option.sensitive ? t('workbenchPlugins.options.secret') : null].filter(Boolean).join(' · ') }}</li>
      </ul>
    </div>
    <div v-if="preview.needs?.length" class="wb-plugin-preview-group" data-testid="wb-plugin-needs">
      <div class="wb-plugin-preview-label">{{ t('workbenchPlugins.needs.title') }}</div>
      <ul class="wb-mcp-list">
        <li v-for="need in preview.needs" :key="need.key ?? need.name" class="wb-mcp-row">
          <div class="wb-mcp-row-main">
            <div class="wb-mcp-row-title">
              <span class="wb-mcp-name">{{ need.name }}</span>
              <span v-if="need.version" class="wb-mcp-note">{{ need.version }}</span>
              <WbBadge :variant="{ ok: 'success', install: 'info' }[need.state] ?? 'warning'" size="sm">{{ t(`workbenchPlugins.needs.${need.state}`, { marketplace: need.marketplace ?? '' }) }}</WbBadge>
            </div>
            <div v-for="(component, index) in need.preview?.components ?? []" :key="index" class="wb-mcp-note">{{ t(`workbenchPlugins.kind.${component.kind}`) }} · {{ titleOf(component) }}<span v-if="RUNS.includes(component.kind)" class="wb-mcp-mono"> · {{ [component.command || component.url, ...component.args ?? []].join(' ') }}</span><HookSends :hook="component" /></div>
          </div>
        </li>
      </ul>
    </div>
    <div v-if="preview.permissions?.length" class="wb-plugin-preview-group">
      <div class="wb-plugin-preview-label">{{ t('workbench.ext.plugins.install.permissions') }}</div>
      <ul class="wb-plugin-preview-perms">
        <li v-for="permission in preview.permissions" :key="permission" class="wb-mcp-note">{{ permission }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.wb-plugin-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.wb-plugin-preview p {
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-plugin-preview-meta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-plugin-preview-kind {
  min-width: 48px;
}

.wb-plugin-preview .wb-mcp-row-main {
  overflow-wrap: anywhere;
}

.wb-plugin-preview-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-plugin-preview-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.4;
}

.wb-plugin-preview-perms {
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: disc;
  margin: 0;
  padding-inline-start: 20px;
}
</style>
