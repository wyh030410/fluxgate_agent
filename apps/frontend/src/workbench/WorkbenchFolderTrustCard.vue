<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { useI18n } from "vue-i18n";
import HookSends from "@/shared/HookSends.vue";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";

const props = defineProps({
  setup: {},
  // Next to a conversation: one line until the user wants to read it.
  compact: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['decide']);
const {
  t
} = useI18n();
const reading = ref(false);
const folded = computed(() => props.compact && !reading.value);
const titleId = `wb-folder-trust-${useId()}`;
// What acts without Claude being asked first stands on top.
const groups = computed(() => {
  const setup = props.setup,
    ofKind = kind => setup.items.filter(item => item.kind === kind).map(item => ({
      text: item.name,
      note: item.source,
      mark: item.power
    }));
  return [
    ['hooks', setup.hooks.map(hook => ({ text: hook.command, note: [hook.event, hook.matcher].filter(Boolean).join(' · '), hook }))],
    ['allow', setup.allow.map(text => ({ text }))],
    ['directories', setup.directories.map(text => ({ text }))],
    ['skills', ofKind('skill')],
    ['commands', ofKind('command')],
    ['agents', ofKind('agent')]
  ].filter(group => group[1].length).map(([id, rows]) => ({ id, rows }));
});
</script>

<template>
  <WbFrame
    class="wb-folder-trust"
    :class="{ 'is-folded': folded, 'is-compact': compact }"
    :panel-padding="folded ? 'sm' : 'md'"
    role="region"
    :aria-labelledby="titleId"
    data-testid="workbench-folder-trust"
  >
    <div class="wb-folder-trust__panel">
      <header class="wb-folder-trust__head" :class="{ 'px-night': !folded }">
        <PermissionMark name="folder" :size="folded ? 'bare' : 'large'" />
        <h3 :id="titleId">{{ t(setup.changed ? 'workbenchFolderSetup.titleChanged' : 'workbenchFolderSetup.title') }}</h3>
        <WbButton
          v-if="compact"
          :variant="folded ? 'secondary' : 'ghost'"
          size="sm"
          :aria-expanded="folded ? 'false' : 'true'"
          data-testid="workbench-folder-trust-review"
          @click="reading = !reading"
        >{{ t(folded ? 'workbenchFolderSetup.review' : 'workbenchFolderSetup.fold') }}</WbButton>
        <WbButton v-if="folded" variant="ghost" size="sm" :disabled="busy" data-testid="workbench-folder-trust-decline" @click="emit('decide', false)">{{ t('workbenchFolderSetup.decline') }}</WbButton>
      </header>
      <template v-if="!folded">
      <p class="wb-folder-trust__body">{{ t(setup.changed ? 'workbenchFolderSetup.bodyChanged' : 'workbenchFolderSetup.body') }}</p>
      <div class="px-subject"><code class="wb-folder-trust__path">{{ setup.root }}</code></div>
      <div class="wb-folder-trust__list">
        <section v-for="group in groups" :key="group.id" :data-testid="`workbench-folder-trust-${group.id}`">
          <p class="wb-folder-trust__label">{{ t(`workbenchFolderSetup.group.${group.id}`) }}</p>
          <ul>
            <li v-for="(row, index) in group.rows" :key="index">
              <code>{{ row.text }}</code>
              <span v-if="row.note" class="wb-folder-trust__note">{{ row.note }}</span>
              <HookSends v-if="row.hook" :hook="row.hook" />
              <WbBadge v-if="row.mark" variant="warning" size="sm">{{ t('workbenchFolderSetup.power') }}</WbBadge>
            </li>
          </ul>
        </section>
      </div>
      <WbAlert v-if="setup.truncated" variant="warning" compact="">{{ t('workbenchFolderSetup.truncated') }}</WbAlert>
      <WbAlert v-if="setup.hooksOff" variant="warning" compact="" data-testid="workbench-folder-trust-hooks-off">{{ t('workbenchFolderSetup.hooksOff') }}</WbAlert>
      <WbAlert v-if="setup.shellOff" variant="warning" compact="" data-testid="workbench-folder-trust-shell-off">{{ t('workbenchFolderSetup.shellOff') }}</WbAlert>
      <WbAlert v-for="part in setup.blocked" :key="part.file" variant="warning" compact="">{{ t('workbenchFolderSetup.blocked', { file: part.file.split(/[\\/]/).pop(), keys: part.keys.join(', ') }) }}</WbAlert>
      </template>
      <WbAlert v-if="error" variant="danger" compact="">{{ t(`workbenchFolderSetup.error.${error}`) }}</WbAlert>
      <footer v-if="!folded" class="wb-folder-trust__actions">
        <WbButton
          variant="ghost"
          size="sm"
          :disabled="busy"
          data-testid="workbench-folder-trust-decline"
          @click="emit('decide', false)"
        >{{ t('workbenchFolderSetup.decline') }}</WbButton>
        <WbButton
          variant="default"
          size="sm"
          :loading="busy"
          :disabled="busy"
          data-testid="workbench-folder-trust-accept"
          @click="emit('decide', true)"
        >{{ t('workbenchFolderSetup.accept') }}</WbButton>
      </footer>
    </div>
  </WbFrame>
</template>

<style scoped>
.wb-folder-trust {
  background: var(--wb-bg-surface);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  text-align: left;
}

.wb-folder-trust__panel {
  display: grid;
  gap: 8px;
}

.wb-folder-trust__head {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  gap: 8px;
}

.wb-folder-trust__head.px-night {
  border-radius: calc(var(--wb-radius-lg,12px) - 1px) calc(var(--wb-radius-lg,12px) - 1px) 0 0;
  gap: 12px;
  margin: -16px -18px 6px;
  padding: 11px 18px 15px;
}

.wb-folder-trust__head h3 {
  color: var(--wb-fg-0);
  flex: 1;
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.45;
  margin: 0;
  min-width: 0;
}

.wb-folder-trust.is-folded {
  flex-shrink: 0;
}

.wb-folder-trust.is-folded h3 {
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-folder-trust__body {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.wb-folder-trust code {
  color: var(--wb-fg-1);
  font-family: var(--wb-font-mono);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-folder-trust .wb-folder-trust__path {
  color: var(--wb-fg-1);
}

.wb-folder-trust__list {
  display: grid;
  gap: 8px;
  margin: 4px 0;
  max-height: min(240px, 24vh);
  overflow-y: auto;
}

.wb-folder-trust.is-compact .wb-folder-trust__list {
  max-height: min(260px, 22vh);
}

.wb-folder-trust__list section {
  display: grid;
  gap: 4px 12px;
  grid-template-columns: 148px minmax(0, 1fr);
}

.wb-folder-trust__label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.6;
  margin: 0;
}

.wb-folder-trust ul {
  display: grid;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-folder-trust li {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  min-width: 0;
}

.wb-folder-trust__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-folder-trust__actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
