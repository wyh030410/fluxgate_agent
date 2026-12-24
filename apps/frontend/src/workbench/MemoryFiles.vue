<script lang="ts">
import { pathInside } from "@/workbench/lib/fileLinks.js";

/** The instruction files (CLAUDE.md and what belongs to it) that the engine of a session has loaded, each once. */
export function memoryFilesOf(session) {
  const seen = new Set(),
    cwd = session?.cwd ?? null,
    out = [];
  for (const { path } of session?.engine?.memoryFiles ?? []) {
    const key = path.replace(/\\/g, '/').toLowerCase();
    // The note that only points to an imported CLAUDE.md is ours; the file itself is in the list.
    if (seen.has(key) || /\/rules\/imported-[^/]+\.md$/.test(key)) continue;
    seen.add(key);
    const inside = pathInside(cwd, path);
    out.push({
      path,
      inside,
      name: inside ?? path.replace(/\\/g, '/').split('/').slice(-2).join('/'),
      imported: /\/imported\/[^/]+\//.test(key)
    });
  }
  return out;
}
/** The folder has no instructions of its own, and the engine has said so. */
export const canInit = session => !!session?.cwd && !session.noFolder && !session.sshEnvironmentId && session.state !== 'archived' && Array.isArray(session.engine?.memoryFiles) && !memoryFilesOf(session).some(file => file.inside && /(^|\/)(claude|agents)(\.local)?\.md$/i.test(file.inside));
</script>

<script setup lang="ts">
import { FileTextIcon } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";

const props = defineProps({
  session: {}
});
defineEmits(['open', 'init']);
const {
  t
} = useI18n();
const files = computed(() => memoryFilesOf(props.session));
const busy = computed(() => !!props.session?.turnId);
</script>

<template>
  <div class="wb-memory-files" data-testid="wb-memory-files">
    <p v-if="!files.length" class="wb-memory-note">{{ t('wbMemoryFiles.none') }}</p>
    <ul v-else>
      <li v-for="file in files" :key="file.path">
        <button
          v-if="file.inside"
          type="button"
          class="wb-memory-file"
          :title="file.path"
          :data-memory-file="file.inside"
          @click="$emit('open', file.path)"
        >
          <FileTextIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ file.name }}</span>
        </button>
        <span v-else class="wb-memory-file is-outside" :title="t('wbMemoryFiles.outside', { path: file.path })" data-memory-outside="">
          <FileTextIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ file.imported ? t('wbMemoryFiles.imported') : file.name }}</span>
        </span>
      </li>
    </ul>
    <WbButton
      v-if="canInit(session)"
      variant="outline"
      size="xs"
      :disabled="busy"
      data-testid="wb-memory-init"
      @click="$emit('init')"
    >{{ t('wbMemoryFiles.create') }}</WbButton>
  </div>
</template>

<style scoped>
.wb-memory-files {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wb-memory-files ul {
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
}

.wb-memory-note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.wb-memory-file {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  min-height: 26px;
  outline: none;
  padding: 2px 6px;
  text-align: left;
  width: 100%;
}

.wb-memory-file svg {
  color: var(--wb-fg-2);
  flex: 0 0 14px;
}

.wb-memory-file span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

button.wb-memory-file:hover {
  background: var(--wb-bg-hover);
}

button.wb-memory-file:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-memory-file.is-outside {
  color: var(--wb-fg-3);
  cursor: default;
}
</style>
