<script lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { api, errorReason } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_Do, fn_gr } from "@/copilot/lib/studioJobs.js";
import SaveIndicator from "@/copilot/SaveIndicator.vue";
import CopilotEditableField from "@/copilot/CopilotEditableField.vue";

const const_dramas2 = {
  get: arg => api.get(`/dramas/${arg}/source`),
  put: (arg, source_text) => api.put(`/dramas/${arg}/source`, {
    source_text
  }),
  append: (arg, text) => api.post(`/dramas/${arg}/source/append`, {
    text
  })
};
</script>

<script setup lang="ts">
const props = defineProps({
  dramaId: {},
  appendMode: {
    type: Boolean
  }
});
const emit = defineEmits(['updated', 'appended']);
const {
  t
} = useI18n();
const state = ref(null);
const text = ref('');
const state2 = ref('');
const append_only = ref(false);
const state3 = ref(false);
const disabled = ref(false);
const state4 = ref(false);
const textareaRef = ref(null);
const appendRef = ref(null);
const fileInputRef = ref(null);
let value = false;
let value2 = null;
const list = ['queued', 'running', 'interrupted'];
const state5 = ref(null);
const disabled2 = ref(false);
let value3 = null;
let value4 = false;
function fn(value6) {
  state5.value = value6;
  if (value3) {
    clearTimeout(value3);
    value3 = null;
  }
  if (value6 && !value4) {
    value3 = setTimeout(fn2, 3000);
  }
}
async function fn2() {
  value3 = null;
  const value6 = state5.value;
  if (!(!value6 || value4)) {
    try {
      const value7 = await api.get(`/text-jobs/${value6.id}`),
        status = String(value7?.status ?? value7?.job?.status ?? '');
      if (list.includes(status)) {
        fn({
          id: value6.id,
          status
        });
        return;
      }
    } catch {}
    await fn3();
    if (!state5.value) {
      value5.flush();
    }
  }
}
async function fn3() {
  try {
    const value6 = await api.get(`/dramas/${props.dramaId}/text-jobs?active=1`),
      value7 = (Array.isArray(value6) ? value6 : value6?.jobs ?? []).map(item => item?.job ?? item).find(item => list.includes(item?.status));
    fn(value7 ? {
      id: Number(value7.id),
      status: String(value7.status)
    } : null);
  } catch {
    fn(null);
  }
}
async function fn4(arg) {
  const value6 = state5.value;
  if (!(!value6 || disabled2.value)) {
    disabled2.value = true;
    try {
      await api.post(`/text-jobs/${value6.id}/${arg}`, {});
      fn_Do();
      await fn3();
    } catch (error) {
      showError(error);
    } finally {
      disabled2.value = false;
    }
  }
}
onBeforeUnmount(() => {
  value4 = true;
  if (value3) {
    clearTimeout(value3);
  }
});
async function fn5(arg) {
  const value6 = await const_dramas2.put(props.dramaId, arg ?? '');
  state.value = value6;
  value2 = null;
  emit('updated', value6);
}
const value5 = fn_gr(fn5, {
  delay: 800,
  snapshot: () => text.value,
  enabled: () => state3.value && !append_only.value && !state5.value,
  onError: arg => {
    const value6 = errorReason(arg);
    if (value6 === 'job_running') {
      const data = arg?.data || {};
      fn({
        id: Number(data.job_id) || 0,
        status: String(data.job_status || 'running')
      });
      if (!data.job_id) {
        fn3();
      }
      value5.status.value = 'idle';
      return;
    }
    if (value6 && value6 !== value2) {
      showError(arg);
    }
    value2 = value6;
  }
});
function handleApplied(value6) {
  text.value = value6;
  value5.markSaved(value6);
  const_dramas2.get(props.dramaId).then(value7 => {
    state.value = value7;
    append_only.value = value7.append_only;
    emit('updated', value7);
  }).catch(() => {});
}
async function fn6() {
  state3.value = false;
  try {
    const value6 = await const_dramas2.get(props.dramaId);
    state.value = value6;
    text.value = value6.source_text;
    append_only.value = value6.append_only;
    value5.markSaved(value6.source_text);
    emit('updated', value6);
  } catch {}
  await fn3();
  state3.value = true;
  if (props.appendMode) {
    fn7();
  }
}
onMounted(fn6);
watch(() => props.dramaId, async () => {
  await value5.flush();
  await fn6();
});
watch(() => props.appendMode, arg => {
  if (arg && state3.value) {
    fn7();
  }
});
async function fn7() {
  await nextTick();
  const value6 = append_only.value ? appendRef.value : textareaRef.value;
  if (value6 && (value6.scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  }), value6.focus({
    preventScroll: true
  }), !append_only.value)) {
    const length = value6.value.length;
    value6.setSelectionRange(length, length);
    value6.scrollTop = value6.scrollHeight;
  }
}
function handleClick() {
  value = false;
  fileInputRef.value?.click();
}
function handleClick2() {
  value = true;
  fileInputRef.value?.click();
}
async function handleChange(arg) {
  const value6 = arg.target.files?.[0];
  if (value6) {
    disabled.value = true;
    try {
      const value7 = await value6.text();
      if (value) {
        state2.value = value7;
      } else {
        text.value = value7;
        value5.markDirty();
      }
    } catch (error) {
      toast2.error(error?.message || t('plan.source.importing'));
    } finally {
      disabled.value = false;
      if (fileInputRef.value) {
        fileInputRef.value.value = '';
      }
    }
  }
}
async function handleClick3() {
  if (!(!state2.value.trim() || state4.value)) {
    state4.value = true;
    try {
      const value6 = await const_dramas2.append(props.dramaId, state2.value);
      state.value = value6;
      text.value = value6.source_text;
      value5.markSaved(value6.source_text);
      state2.value = '';
      emit('updated', value6);
      emit('appended', value6);
      toast2.success(t('common.saved'));
    } catch (error) {
      if (errorReason(error) === 'job_running') {
        const data = error?.data || {};
        fn({
          id: Number(data.job_id) || 0,
          status: String(data.job_status || 'running')
        });
        if (!data.job_id) {
          fn3();
        }
      } else {
        showError(error);
      }
    } finally {
      state4.value = false;
    }
  }
}
</script>

<template>
  <div class="source-editor">
    <div class="source-editor-header">
      <span class="source-editor-title">{{ t('plan.source.title') }}</span>
      <span v-if="state" class="source-meta">{{ t('plan.source.charCount', { n: state.effective_chars }) }} · {{ t('plan.source.paraCount', { n: state.paragraph_count }) }}</span>
      <div class="source-editor-actions">
        <SaveIndicator :status="value5.status.value" :saved-at="value5.savedAt.value" @retry="value5.flush" />
        <button
          v-if="!append_only"
          type="button"
          class="btn btn-sm"
          :disabled="disabled || !!state5"
          :title="t('plan.source.importHint')"
          @click="handleClick"
        ><span v-if="disabled" class="ring-spinner sm" /><svg
            v-else
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg> {{ t('plan.source.import') }}</button>
      </div>
    </div>
    <Transition name="src-block">
      <div v-if="state5" class="source-append-hint source-job-block" role="status">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span class="source-job-text">{{ state5.status === 'interrupted' ? t('plan.source.jobInterrupted') : t('plan.source.jobRunning') }}</span>
        <template v-if="state5.status === 'interrupted'">
          <button type="button" class="btn btn-sm" :disabled="disabled2" @click="fn4('cancel')">{{ t('jobConflict.cancel') }}</button>
          <button type="button" class="btn btn-sm btn-primary" :disabled="disabled2" @click="fn4('resume')">{{ t('jobConflict.resume') }}</button>
        </template>
      </div>
    </Transition>
    <div v-if="append_only" class="source-append-hint"><svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg> {{ t('plan.source.appendMode') }}</div>
    <CopilotEditableField
      v-if="!append_only"
      :target="{ type: 'drama_source', id: dramaId }"
      :text="text"
      :label="t('copilot.target.source')"
      :flush="value5.flush"
      @applied="handleApplied"
    >
      <textarea
        ref_key="textareaRef"
        ref="textareaRef"
        v-model="text"
        class="textarea source-textarea"
        :placeholder="t('plan.source.textPlaceholder')"
        :readonly="!!state5"
        rows="12"
        spellcheck="false"
        @input="value5.markDirty()"
      ></textarea>
    </CopilotEditableField>
    <template v-else>
      <CopilotEditableField
        :target="{ type: 'drama_source', id: dramaId }"
        :text="text"
        :label="t('copilot.target.source')"
        @applied="handleApplied"
      >
        <div class="source-readonly-preview">
          <span class="source-readonly-label">{{ t('plan.source.title') }}</span>
          <span class="source-readonly-meta">{{ t('plan.source.charCount', { n: state?.effective_chars ?? 0 }) }}</span>
        </div>
      </CopilotEditableField>
      <div class="source-append-block">
        <textarea
          ref_key="appendRef"
          ref="appendRef"
          v-model="state2"
          class="textarea source-append-textarea"
          :placeholder="t('plan.source.appendTextPlaceholder')"
          :readonly="!!state5"
          rows="5"
        ></textarea>
        <div class="source-append-foot">
          <button
            type="button"
            class="btn btn-sm"
            :title="t('plan.source.importHint')"
            :disabled="disabled"
            @click="handleClick2"
          ><span v-if="disabled" class="ring-spinner sm" /> {{ t('plan.source.import') }}</button>
          <button
            type="button"
            class="btn btn-sm btn-primary"
            :disabled="!state2.trim() || state4 || !!state5"
            @click="handleClick3"
          ><span v-if="state4" class="ring-spinner sm" /> {{ t('plan.source.append') }}</button>
        </div>
      </div>
    </template>
    <input
      ref_key="fileInputRef"
      ref="fileInputRef"
      type="file"
      accept=".txt,.md"
      style="display:none"
      @change="handleChange"
    >
  </div>
</template>

<style scoped>
.source-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.source-editor-header {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.source-editor-title {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}

.source-meta {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 11.5px;
}

.source-editor-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  margin-left: auto;
}

.source-append-hint {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-3);
  display: flex;
  font-size: 11.5px;
  gap: 6px;
  padding: 6px 10px;
}

.source-job-block {
  flex-wrap: wrap;
}

.source-job-text {
  flex: 1;
  min-width: 0;
}

.src-block-enter-active,
.src-block-leave-active {
  transition: opacity .2s var(--ease-out),transform .2s var(--ease-out);
}

.src-block-enter-from,
.src-block-leave-to {
  opacity: 0;
  transform: translateY(-3px);
}

@media (prefers-reduced-motion:reduce) {
  .src-block-enter-active,
  .src-block-leave-active {
    transition: none;
  }
}

.source-textarea[readonly] {
  color: var(--text-2);
  cursor: not-allowed;
}

.source-textarea {
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.75;
  min-height: 220px;
  resize: vertical;
}

.source-textarea::-moz-placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.source-textarea::placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.source-readonly-preview {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-2);
  display: flex;
  font-size: 12.5px;
  gap: 10px;
  padding: 8px 12px;
}

.source-readonly-label {
  font-weight: 600;
}

.source-readonly-meta {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 11.5px;
  margin-left: auto;
}

.source-append-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.source-append-textarea {
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.75;
  min-height: 100px;
  resize: vertical;
}

.source-append-textarea::-moz-placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.source-append-textarea::placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.source-append-foot {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
