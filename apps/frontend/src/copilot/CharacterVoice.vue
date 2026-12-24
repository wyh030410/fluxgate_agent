<script lang="ts">
import { AudioLinesIcon, LoaderCircleIcon, UploadIcon } from "lucide-vue-next";
import { computed, isRef, ref, toRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_un } from "@/vendor/nuxt.js";
import { characterAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";

const const_qs = '$s';
function fn_Ks(...arg) {
  const value = typeof arg[arg.length - 1] == 'string' ? arg.pop() : undefined;
  if (typeof arg[0] != 'string') {
    arg.unshift(value);
  }
  const [value2, value3] = arg;
  if (!value2 || typeof value2 != 'string') throw new TypeError('[nuxt] [useState] key must be a string: ' + value2);
  if (value3 !== undefined && typeof value3 != 'function') throw new Error('[nuxt] [useState] init must be a function: ' + value3);
  const value4 = const_qs + value2,
    value5 = fn_un(),
    value6 = toRef(value5.payload.state, value4);
  if (value6.value === undefined && value3) {
    const value7 = value3();
    if (isRef(value7)) return value5.payload.state[value4] = value7, value7;
    value6.value = value7;
  }
  return value6;
}
</script>

<script setup lang="ts">
const props = defineProps({
  character: {}
});
const emit = defineEmits(['updated']);
const {
  t
} = useI18n();
const fileInput = ref(null);
const value = fn_Ks('character-voice-busy', () => []);
const disabled = computed(() => value.value.includes(props.character.id));
const state = ref(false);
const src = computed(() => {
  const value2 = props.character.voice_audio_url ?? props.character.voiceAudioUrl ?? '';
  return value2 && !value2.startsWith('/') && !/^https?:\/\//i.test(value2) ? `/${value2}` : value2;
});
const title = computed(() => props.character.voice_audio_name || props.character.voiceAudioName || t('characterVoice.sample'));
watch(src, () => {
  state.value = false;
});
async function handleChange(arg) {
  const target = arg.target,
    value2 = target.files?.[0];
  if (target.value = '', !value2 || disabled.value) return;
  if (!/\.(mp3|wav|m4a|aac)$/i.test(value2.name)) {
    toast2.error(t('characterVoice.invalidFormat'));
    return;
  }
  if (!value2.size) {
    toast2.error(t('characterVoice.emptyFile'));
    return;
  }
  if (value2.size > 20 * 1024 * 1024) {
    toast2.error(t('characterVoice.tooLarge'));
    return;
  }
  const id = props.character.id;
  value.value = [...value.value, id];
  try {
    const value3 = await characterAPI.uploadVoice(id, value2);
    emit('updated', id, value3);
    toast2.success(t('characterVoice.saved'));
  } catch (error) {
    showError(error);
  } finally {
    value.value = value.value.filter(item => item !== id);
  }
}
async function handleClick() {
  if (disabled.value) return;
  const id = props.character.id;
  value.value = [...value.value, id];
  try {
    const value2 = await characterAPI.removeVoice(id);
    emit('updated', id, value2);
    toast2.success(t('characterVoice.removed'));
  } catch (error) {
    showError(error);
  } finally {
    value.value = value.value.filter(item => item !== id);
  }
}
function handlePlay(arg) {
  state.value = false;
  document.querySelectorAll('audio[data-character-voice]').forEach(item => {
    if (item !== arg.target) {
      item.pause();
    }
  });
}
</script>

<template>
  <section
    class="character-voice"
    :aria-label="t('characterVoice.forCharacter', { name: character.name })"
    @click.stop
    @keydown.stop
  >
    <div class="voice-heading">
      <div class="voice-label">
        <AudioLinesIcon :size="14" />
        <span>{{ t('characterVoice.title') }}</span>
        <span class="voice-optional-tag">{{ t('characterVoice.optional') }}</span>
      </div>
      <button type="button" class="btn btn-sm" :disabled="disabled" @click="fileInput?.click()"><LoaderCircleIcon v-if="disabled" :size="12" class="animate-spin" /><UploadIcon v-else :size="12" /> {{ disabled ? t('characterVoice.saving') : src ? t('characterVoice.replace') : t('characterVoice.upload') }}</button>
      <input
        ref_key="fileInput"
        ref="fileInput"
        class="voice-file-input"
        type="file"
        accept=".mp3,.wav,.m4a,.aac,audio/mpeg,audio/wav,audio/mp4,audio/aac"
        :disabled="disabled"
        :aria-label="t('characterVoice.upload')"
        @change="handleChange"
      >
    </div>
    <template v-if="src">
      <div class="voice-file-row">
        <span class="voice-filename" :title="title">{{ title }}</span>
        <button type="button" class="voice-remove" :disabled="disabled" @click="handleClick">{{ t('characterVoice.remove') }}</button>
      </div>
      <audio
        :key="src"
        :src="src"
        controls=""
        preload="none"
        data-character-voice=""
        :aria-label="t('characterVoice.preview', { name: character.name })"
        @play="handlePlay"
        @error="state = true"
      />
      <p v-if="state" class="voice-error" role="alert">{{ t('characterVoice.playbackError') }}</p>
    </template>
    <p v-else class="voice-hint">{{ t('characterVoice.hint') }}</p>
    <p class="voice-formats">{{ t('characterVoice.formats') }}</p>
  </section>
</template>

<style scoped>
.character-voice {
  border-top: 1px solid var(--border);
  cursor: default;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
  min-width: 0;
  padding-top: 12px;
}

.voice-file-row,
.voice-heading,
.voice-label {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.voice-file-row,
.voice-heading {
  justify-content: space-between;
}

.voice-label {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}

.voice-label svg {
  color: var(--text-3);
  flex-shrink: 0;
}

.voice-optional-tag {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 99px;
  color: var(--text-3);
  display: inline-flex;
  font-size: 10.5px;
  font-weight: 600;
  height: 16px;
  letter-spacing: .04em;
  line-height: 1;
  padding: 0 6px;
}

.voice-heading .btn {
  flex-shrink: 0;
}

.voice-file-input {
  display: none;
}

.voice-filename {
  color: var(--text-2);
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.voice-remove {
  background: none;
  border: none;
  color: var(--text-3);
  cursor: pointer;
  flex-shrink: 0;
  font: inherit;
  font-size: 13px;
  padding: 4px;
  transition: color .15s;
}

.voice-remove:hover {
  color: var(--action-danger);
}

.voice-remove:focus-visible {
  border-radius: 4px;
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.voice-remove:disabled {
  cursor: default;
  opacity: .5;
}

.character-voice audio {
  display: block;
  height: 36px;
  min-width: 0;
  width: 100%;
}

.voice-error,
.voice-formats,
.voice-hint {
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
}

.voice-hint {
  color: var(--text-2);
}

.voice-formats {
  color: var(--text-3);
}

.voice-error {
  color: var(--action-danger);
}
</style>
