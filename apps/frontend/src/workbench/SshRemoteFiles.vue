<script setup lang="ts">
import { ChevronLeftIcon, FileTextIcon, FolderIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import { const_ce, downloadBlob } from "@/ssh/lib/sshRemoteApi.js";
import ProjectSwitch from "@/ssh/ProjectSwitch.vue";
import SshRemotePreviewNotice from "@/workbench/SshRemotePreviewNotice.vue";

const props = defineProps({
  environmentId: {},
  path: {},
  preview: {
    type: Boolean
  },
  active: {
    type: Boolean
  }
});
const emit = defineEmits(['previewFile']);
const {
  t
} = useI18n();
const state2 = ref('');
const title = ref('');
const state3 = ref([]);
const content = ref('');
const preview2 = ref(null);
const state4 = ref(false);
const computedValue = computed(() => preview2.value?.sandbox === 'allow-scripts');
const state5 = ref(false);
const state6 = ref(false);
const state7 = ref(0);
const title2 = computed(() => title.value || state2.value || '~');
watch(() => props.path, arg => {
  title.value = arg ?? '';
}, {
  immediate: true
});
watch([() => props.environmentId, title, () => props.preview, () => props.active], () => {
  state4.value = false;
}, {
  flush: 'sync'
});
watch([() => props.environmentId, title, state2, () => props.preview, state7, state4], async (arg, arg2, arg3) => {
  let value = true;
  arg3(() => {
    value = false;
  });
  content.value = '';
  state3.value = [];
  preview2.value = null;
  state6.value = false;
  state5.value = true;
  try {
    if (title.value) {
      if (props.preview) {
        const previewResult = await const_ce.preview(props.environmentId, title.value, state4.value);
        if (value) {
          preview2.value = previewResult;
        }
      } else {
        const value2 = await const_ce.file(props.environmentId, title.value);
        if (value) {
          content.value = value2.file.content;
        }
      }
    } else {
      const value2 = await const_ce.files(props.environmentId, state2.value);
      if (value) {
        state3.value = value2.entries.filter(entry => entry.type === 'dir' || entry.type === 'file' && (!props.preview || /\.html?$/i.test(entry.name)));
      }
    }
  } catch {
    if (value) {
      state6.value = true;
    }
  } finally {
    if (value) {
      state5.value = false;
    }
  }
}, {
  immediate: true
});
function fn(value, arg) {
  if (arg === 'dir') {
    state2.value = value;
  } else {
    if (!props.preview && /\.html?$/i.test(value)) {
      emit('previewFile', value);
    } else {
      title.value = value;
    }
  }
}
function handleClick() {
  if (title.value) {
    title.value = '';
  } else {
    state2.value = state2.value.split('/').slice(0, -1).join('/');
  }
}
async function handleExport() {
  try {
    const value = await const_ce.exportFile(props.environmentId, title.value),
      value2 = Uint8Array.from(atob(value.base64), arg => arg.charCodeAt(0));
    downloadBlob(new Blob([value2]), value.name);
  } catch {
    state6.value = true;
  }
}
</script>

<template>
  <section class="ssh-files" data-ssh-remote-files="">
    <header class="ssh-files__head">
      <WbTooltip v-if="title || state2" :text="t('wbWave6.back')">
        <WbButton size="icon-xs" variant="ghost" :aria-label="t('wbWave6.back')" @click="handleClick">
          <ChevronLeftIcon :size="15" :stroke-width="1.75" />
        </WbButton>
      </WbTooltip>
      <span class="ssh-files__path" :title="title2">{{ title2 }}</span>
      <ProjectSwitch
        v-if="preview &amp;&amp; title"
        class="ssh-files__scripts"
        :label="t('workbench.sshRemote.preview.allow_scripts')"
        :model-value="preview2 ? computedValue : state4"
        :disabled="!!preview2 &amp;&amp; state4 &amp;&amp; !computedValue"
        @update:modelValue="state4 = $event"
      />
    </header>
    <p class="ssh-files__note">{{ t('workbench.sshRemote.files.view_only') }}</p>
    <div v-if="state6" class="ssh-files__state">
      <WbAlert variant="danger" :description="t('workbenchSession.requestFailed')">
        <template #action>
          <WbButton size="xs" variant="outline" @click="state7++">{{ t('workbenchSession.retry') }}</WbButton>
        </template>
      </WbAlert>
    </div>
    <div
      v-else-if="state5"
      class="ssh-files__state ssh-files__skeleton"
      role="status"
      :aria-label="t('workbenchSession.loading')"
    >
      <WbSkeleton width="45%" height="16px" />
      <WbSkeleton width="80%" height="16px" />
      <WbSkeleton width="65%" height="16px" />
    </div>
    <div v-else-if="preview2" class="ssh-files__preview">
      <SshRemotePreviewNotice :key="preview2.sourcePath" :preview="preview2" @export="handleExport" />
      <iframe
        :title="title"
        :sandbox="computedValue ? 'allow-scripts' : ''"
        referrerpolicy="no-referrer"
        :srcdoc="preview2.html"
      />
    </div>
    <pre v-else-if="title" class="ssh-files__text">{{ content }}</pre>
    <ul v-else-if="state3.length" class="ssh-files__list">
      <li v-for="item in state3" :key="item.path">
        <button type="button" class="ssh-files__row" @click="fn(item.path, item.type)">
          <FolderIcon v-if="item.type === 'dir'" :size="15" :stroke-width="1.75" aria-hidden="true" />
          <FileTextIcon v-else :size="15" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ item.name }}</span>
        </button>
      </li>
    </ul>
    <WbEmpty v-else variant="compact" :title="title2" :description="t('workbench.sshRemote.files.view_only')" />
  </section>
</template>

<style scoped>
.ssh-files {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  height: 100%;
  min-height: 0;
}

.ssh-files__head {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
}

.ssh-files__path {
  color: var(--wb-fg-0);
  font: var(--wb-text-xs)/1.4 var(--font-mono,ui-monospace,monospace);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ssh-files__scripts {
  flex-shrink: 0;
  margin-left: auto;
}

.ssh-files__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
  padding: 8px 12px;
}

.ssh-files__state {
  padding: 12px;
}

.ssh-files__skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ssh-files__list {
  flex: 1;
  list-style: none;
  margin: 0;
  min-height: 0;
  overflow: auto;
  padding: 0 6px 8px;
}

.ssh-files__row {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 8px;
  min-height: 28px;
  outline: none;
  padding: 0 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.ssh-files__row:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.ssh-files__row:focus-visible {
  box-shadow: var(--wb-ring-inset);
}

.ssh-files__row svg {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.ssh-files__row span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ssh-files__text {
  color: var(--wb-fg-0);
  flex: 1;
  font: var(--wb-text-xs)/1.6 var(--font-mono,ui-monospace,monospace);
  margin: 0;
  min-height: 0;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 10px 14px;
  white-space: pre-wrap;
}

.ssh-files__preview {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  padding: 0 12px 12px;
}

.ssh-files__preview iframe {
  background: #fff;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  flex: 1;
  min-height: 240px;
  width: 100%;
}

@media (prefers-reduced-motion:reduce) {
  .ssh-files__row {
    transition: none !important;
  }
}
</style>
