<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import { request } from "@/shared/lib/api.js";
import { settingsTarget } from "@/shared/lib/settingsDialogState.js";
import { fn_projects } from "@/shared/lib/workbenchSettings.js";

// 没选文件夹的聊天共用一份记忆，挂在后端自动建的「无文件夹」项目上。
const { t } = useI18n();
const lead = fn_projects({
  request: (method: string, path: string, body?: unknown) => request(method, path, body),
  clientId: `win-${globalThis.crypto.randomUUID()}`
});
const projectId = ref<string | null>(null);
const files = ref<{ name: string; size: number }[]>([]);
const open = ref<string | null>(null);
const saved = ref('');
const text = ref('');
const busy = ref(false);
const error = ref('');

async function run(action: () => Promise<void>) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await action();
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    busy.value = false;
  }
}
async function refresh() {
  if (projectId.value) files.value = (await lead.memory(projectId.value)).filter((f: { size: number }) => f.size > 0);
}
const load = () => run(async () => {
  const projects: { id: string; noFolder?: boolean }[] = await request('GET', '/workbench/projects');
  projectId.value = projects.find(p => p.noFolder === true)?.id ?? null;
  await refresh();
});
const show = (name: string) => run(async () => {
  if (open.value === name) {
    open.value = null;
    return;
  }
  const content: string = (await lead.memoryFile(projectId.value, name)).text;
  open.value = name;
  saved.value = text.value = content;
});
const save = () => run(async () => {
  const sent = text.value;
  await lead.projectCommand(projectId.value, 'project.memory.write', { name: open.value, text: sent });
  saved.value = sent;
  await refresh();
});
const remove = () => run(async () => {
  await lead.projectCommand(projectId.value, 'project.memory.delete', { name: open.value });
  open.value = null;
  await refresh();
});
onMounted(load);
const frame = ref<HTMLElement | null>(null);
// Asked for from a chat: it stands below the other settings of the assistant.
watch([settingsTarget, frame], ([target, element]) => {
  if (target !== 'wb-chat-memory' || !element) return;
  settingsTarget.value = null;
  element.scrollIntoView({ block: 'center' });
}, { flush: 'post' });
</script>

<template>
  <WbFrame :title="t('wbSettings.assistant.chatMemory')" :description="t('wbSettings.assistant.chatMemoryDesc')" panel-padding="md">
    <div ref="frame" class="chat-memory" data-testid="wb-chat-memory">
      <WbAlert v-if="error" variant="danger" :description="error" />
      <p v-else-if="!files.length" class="chat-memory-empty" data-testid="wb-chat-memory-empty">{{ t('wbSettings.assistant.chatMemoryEmpty') }}</p>
      <template v-for="file in files" :key="file.name">
        <button
          type="button"
          class="chat-memory-file"
          :aria-expanded="open === file.name"
          :disabled="open !== null && text !== saved"
          data-testid="wb-chat-memory-file"
          @click="show(file.name)"
        >{{ file.name }}</button>
        <div v-if="open === file.name" class="chat-memory-edit">
          <WbTextarea v-model="text" :rows="8" :aria-label="file.name" maxlength="1000000" data-testid="wb-chat-memory-text" />
          <div class="chat-memory-actions">
            <WbButton variant="destructive-outline" size="sm" :disabled="busy" data-testid="wb-chat-memory-delete" @click="remove">{{ t('wbSettings.assistant.chatMemoryDelete') }}</WbButton>
            <WbButton variant="default" size="sm" :disabled="busy || text === saved" data-testid="wb-chat-memory-save" @click="save">{{ t('wbSettings.assistant.customInstructionsSave') }}</WbButton>
          </div>
        </div>
      </template>
    </div>
  </WbFrame>
</template>

<style scoped>
.chat-memory {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.chat-memory-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  margin: 0;
}

.chat-memory-file {
  background: transparent;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-1);
  cursor: pointer;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-sm);
  padding: 7px 10px;
  text-align: left;
}

.chat-memory-file:hover {
  background: var(--wb-bg-subtle);
}

.chat-memory-file:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.chat-memory-edit {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 6px;
}

.chat-memory-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
