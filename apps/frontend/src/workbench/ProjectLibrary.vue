<script setup lang="ts">
import { ArrowLeftIcon, DownloadIcon, UploadIcon } from "lucide-vue-next";
import { defineAsyncComponent, inject, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import { const_Qr, fn_qr } from "@/ssh/lib/orchestratorApi.js";

const Value = defineAsyncComponent(() => import('@/panels/files/WorkbenchFilesPane.vue'));
const state2 = ref(null);
const editor = ref(null);
const fileInputRef = ref(null);
async function handleClick() {
  if (state2.value) {
    if (editor.value && !(await editor.value.canClose())) return;
    state2.value = null;
  } else {
    emit('back');
  }
}
function fn(value) {
  state2.value = value;
  emit('openOutput', value);
}
const props = defineProps({
  projectId: {}
});
const emit = defineEmits(['back', 'openOutput']);
const {
  t
} = useI18n();
const fn2 = arg => t(`workbenchLead.project.${arg}`);
const lead = (inject(const_Qr, null) ?? fn_qr()).lead;
const state3 = ref(null);
const description = ref('');
const disabled = ref(false);
const state4 = ref(null);
function handleClick2() {
  if (state4.value) {
    URL.revokeObjectURL(state4.value.download);
  }
  state4.value = null;
}
onBeforeUnmount(handleClick2);
async function fn3(arg) {
  const value = await lead.library(arg);
  if (arg === props.projectId) {
    state3.value = value;
  }
}
watch(() => props.projectId, arg => {
  handleClick2();
  state3.value = null;
  fn3(arg).catch(error => {
    description.value = String(error);
  });
}, {
  immediate: true
});
async function fn4(arg) {
  if (!arg || disabled.value) return;
  const projectId2 = props.projectId;
  disabled.value = true;
  description.value = '';
  try {
    for (const item of Array.from(arg)) {
      if (item.size > 16 * 1024 * 1024) throw new Error(fn2('tooLarge'));
      const promise = await new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onerror = () => reject(fileReader.error);
        fileReader.onload = () => resolve(String(fileReader.result).split(',')[1] ?? '');
        fileReader.readAsDataURL(item);
      });
      await lead.projectCommand(projectId2, 'project.library.upload', {
        name: item.name,
        base64: promise
      });
    }
  } catch (error) {
    description.value = String(error);
  } finally {
    try {
      await fn3(projectId2);
    } catch (error) {
      description.value = String(error);
    }
    disabled.value = false;
  }
}
async function fn5(name) {
  description.value = '';
  try {
    const projectId2 = props.projectId,
      value = await lead.libraryFile(projectId2, name);
    if (props.projectId !== projectId2) return;
    const value2 = Uint8Array.from(atob(value.base64), arg => arg.charCodeAt(0)),
      value3 = name.split('.').pop()?.toLowerCase() ?? '',
      value4 = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        webp: 'image/webp'
      };
    handleClick2();
    const objectURL = URL.createObjectURL(new Blob([value2], {
        type: value4[value3] ?? 'application/octet-stream'
      })),
      text = /^(txt|md|json|csv|ya?ml|log|js|ts|py|css|html|xml|sql|toml)$/.test(value3) ? new TextDecoder().decode(value2) : undefined;
    state4.value = {
      name,
      text,
      image: value4[value3] ? objectURL : undefined,
      download: objectURL
    };
  } catch (error) {
    description.value = String(error);
  }
}
</script>

<template>
  <section
    class="wb-library"
    data-project-library=""
    @dragover.prevent
    @drop.prevent="fn4($event.dataTransfer?.files)"
  >
    <header class="wb-library__head">
      <WbButton variant="ghost" size="sm" @click="handleClick">
        <ArrowLeftIcon :size="14" :stroke-width="1.75" />
        <span>{{ t('workbenchLead.rail.title') }}</span>
      </WbButton>
      <h2 class="wb-library__title">{{ fn2('library') }}</h2>
    </header>
    <WbAlert v-if="description" variant="danger" :description="description" />
    <Value
      v-if="state2"
      ref_key="editor"
      ref="editor"
      :session-id="state2.sessionId"
      :project-id="projectId"
      :open-path="state2.path"
    />
    <template v-else-if="state4">
      <template v-for="item in state4 ? [state4] : []" :key="item.download">
        <header class="wb-library__preview-head">
          <WbButton
            variant="ghost"
            size="icon-sm"
            :aria-label="t('workbenchLead.rail.back')"
            @click="handleClick2"
          >
            <ArrowLeftIcon :size="15" :stroke-width="1.75" />
          </WbButton>
          <strong class="wb-library__preview-name">{{ item.name }}</strong>
        </header>
        <img v-if="item.image" :src="item.image" :alt="item.name" class="wb-library__img">
        <WbScrollArea v-else-if="item.text !== undefined" max-height="46vh">
          <pre class="wb-library__pre">{{ item.text }}</pre>
        </WbScrollArea>
        <div>
          <WbButton variant="outline" size="sm" :href="item.download" :download="item.name">
            <DownloadIcon :size="14" :stroke-width="1.75" />
            <span>{{ fn2('download') }}</span>
          </WbButton>
        </div>
      </template>
    </template>
    <template v-else>
      <div class="wb-library__drop" @click="fileInputRef?.click()">
        <UploadIcon :size="18" :stroke-width="1.75" class="wb-library__drop-icon" aria-hidden="true" />
        <span class="wb-library__drop-text">{{ fn2('drop') }}</span>
        <WbButton variant="outline" size="sm" :disabled="disabled" @click.stop="fileInputRef?.click()">{{ fn2('chooseFiles') }}</WbButton>
        <input
          ref_key="fileInputRef"
          ref="fileInputRef"
          type="file"
          multiple=""
          hidden=""
          :disabled="disabled"
          @change="fn4($event.target.files), $event.target.value = '';"
        >
      </div>
      <template v-for="item in state3 ? [state3] : []" key="library-data">
        <div class="wb-library__group">
          <h3 class="wb-library__subhead">{{ fn2('uploaded') }}</h3>
          <p v-if="!item.uploads.length" class="wb-library__empty">{{ fn2('noUploads') }}</p>
          <WbFrame v-else class="wb-library__list">
            <button
              v-for="upload in item.uploads"
              :key="upload.name"
              type="button"
              class="wb-library__item"
              @click="fn5(upload.name)"
            >{{ upload.name }}</button>
          </WbFrame>
        </div>
        <div class="wb-library__group">
          <h3 class="wb-library__subhead">{{ fn2('outputs') }}</h3>
          <p v-if="!item.outputs.length" class="wb-library__empty">{{ fn2('noOutputs') }}</p>
          <WbFrame v-else class="wb-library__list">
            <button
              v-for="output in item.outputs"
              :key="output.sessionId + '/' + output.path"
              type="button"
              class="wb-library__item"
              @click="fn(output)"
            >{{ output.path }}</button>
          </WbFrame>
        </div>
      </template>
    </template>
  </section>
</template>

<style scoped>
.wb-library {
  align-items: stretch;
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  overflow: auto;
  padding: 12px;
}

.wb-library__head,
.wb-library__preview-head {
  align-items: center;
  display: flex;
  gap: 10px;
}

.wb-library__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.wb-library__preview-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  overflow-wrap: anywhere;
}

.wb-library__drop {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border-hover);
  border-radius: var(--wb-radius-lg);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  text-align: center;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-library__drop:hover {
  background: var(--wb-bg-hover);
  border-color: var(--wb-primary);
}

.wb-library__drop-icon {
  color: var(--wb-fg-3);
}

.wb-library__drop-text {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-library__group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-library__subhead {
  font-weight: 500;
  margin: 4px 0 0;
}

.wb-library__empty,
.wb-library__subhead {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-library__empty {
  margin: 0;
}

.wb-library__list {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}

.wb-library__item {
  background: transparent;
  border: 0;
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--wb-text-sm);
  overflow-wrap: anywhere;
  padding: 8px 12px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-library__item:first-child {
  border-top: 0;
}

.wb-library__item:hover {
  background: var(--wb-bg-hover);
}

.wb-library__item:focus-visible {
  box-shadow: inset var(--wb-ring);
  outline: none;
}

.wb-library__pre {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
  padding: 10px 12px;
  white-space: pre-wrap;
}

.wb-library__img {
  border-radius: var(--wb-radius-md);
  max-width: 100%;
  -o-object-fit: contain;
  object-fit: contain;
}
</style>
