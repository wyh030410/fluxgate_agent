<script lang="ts">
import { onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { ApiError, api } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import SaveIndicator from "@/copilot/SaveIndicator.vue";

const const_dramas8 = {
  get: arg => api.get(`/dramas/${arg}/story-bible`),
  put: (arg, story_bible) => api.put(`/dramas/${arg}/story-bible`, {
    story_bible
  })
};
</script>

<script setup lang="ts">
const props = defineProps({
  dramaId: {},
  planned: {
    type: Boolean
  },
  notGenerated: {
    type: Boolean
  },
  retryDisabled: {
    type: Boolean
  },
  episodes: {}
});
const emit = defineEmits(['retry', 'saved']);
const {
  t
} = useI18n();
const story_bible = ref(null);
const state = ref(false);
const state2 = ref(false);
const disabled = ref(false);
const state3 = ref('');
const message = ref(null);
const state4 = ref([]);
const status = ref('idle');
const savedAt = ref(null);
async function load() {
  state.value = true;
  try {
    const value = await const_dramas8.get(props.dramaId);
    story_bible.value = value.story_bible;
  } catch {} finally {
    state.value = false;
  }
}
onMounted(load);
watch(() => props.dramaId, load);
function handleClick() {
  state3.value = story_bible.value ? JSON.stringify(story_bible.value, null, 2) : '{}';
  message.value = null;
  state4.value = [];
  state2.value = true;
}
function handleClick2() {
  const episode_outline = [...(props.episodes || [])].sort((value2, value3) => Number(value2.episode_number || 0) - Number(value3.episode_number || 0)).map((item, index) => ({
      number: Number(item.episode_number) || index + 1,
      title: item.title || '',
      phase: item.phase_key || 'setup',
      summary: item.summary || '',
      key_events: [],
      ending_hook: ''
    })),
    value = {
      logline: '',
      world: {
        era: '',
        setting: '',
        rules: []
      },
      tone: '',
      characters: [],
      threads: [],
      episode_outline
    };
  state3.value = JSON.stringify(value, null, 2);
  message.value = null;
  state4.value = [];
  state2.value = true;
}
function handleClick3() {
  state2.value = false;
  state3.value = '';
  message.value = null;
  state4.value = [];
}
function handleInput() {
  try {
    JSON.parse(state3.value);
    message.value = null;
  } catch (error) {
    message.value = error?.message || 'Invalid JSON';
  }
}
async function handleClick4() {
  if (handleInput(), !(message.value || disabled.value)) {
    disabled.value = true;
    status.value = 'saving';
    state4.value = [];
    try {
      const value = JSON.parse(state3.value),
        value2 = await const_dramas8.put(props.dramaId, value);
      story_bible.value = value2.story_bible;
      state2.value = false;
      savedAt.value = new Date();
      status.value = 'saved';
      toast2.success(t('plan.bible.saveSuccess'));
      emit('saved');
    } catch (error) {
      status.value = 'error';
      if (error instanceof ApiError && error.reason === 'invalid_story_bible') {
        state4.value = error.details.map(detail => typeof detail == 'string' ? detail : JSON.stringify(detail)).slice(0, 8);
        toast2.error(t('plan.bible.validationError'));
      } else {
        showError(error);
      }
    } finally {
      disabled.value = false;
    }
  }
}
defineExpose({
  load
});
</script>

<template>
  <div class="story-bible-wrap">
    <div class="story-bible-head">
      <span class="story-bible-title">{{ t('plan.bible.title') }}</span>
      <div class="story-bible-actions">
        <SaveIndicator v-if="state2" :status="status" :saved-at="savedAt" />
        <button v-if="!state2 &amp;&amp; story_bible" type="button" class="btn btn-sm" @click="handleClick">{{ t('plan.bible.edit') }}</button>
        <template v-if="state2">
          <button type="button" class="btn btn-sm" @click="handleClick3">{{ t('plan.bible.cancel') }}</button>
          <button type="button" class="btn btn-sm btn-primary" :disabled="disabled" @click="handleClick4"><span v-if="disabled" class="ring-spinner sm" /> {{ t('plan.bible.save') }}</button>
        </template>
      </div>
    </div>
    <div v-if="state" class="bible-skeleton">
      <div v-for="item in 3" :key="item" class="skeleton-row" />
    </div>
    <div
      v-else-if="!story_bible &amp;&amp; !state2 &amp;&amp; (planned || notGenerated)"
      class="bible-empty bible-missing"
      role="status"
    >
      <span>{{ notGenerated ? t('plan.bible.notGenerated') : t('plan.bible.missing') }}</span>
      <div class="bible-missing-actions">
        <button type="button" class="btn btn-sm" :disabled="retryDisabled" @click="emit('retry')">{{ t('plan.bible.retry') }}</button>
        <button type="button" class="btn btn-sm btn-primary" @click="handleClick2">{{ t('plan.bible.manual') }}</button>
      </div>
    </div>
    <div v-else-if="!story_bible &amp;&amp; !state2" class="bible-empty">
      <span>{{ t('plan.bible.empty') }}</span>
    </div>
    <div v-else-if="!state2 &amp;&amp; story_bible" class="bible-view">
      <div v-if="story_bible.logline" class="bible-field">
        <span class="bible-field-label">{{ t('plan.bible.logline') }}</span>
        <p class="bible-field-value bible-logline">{{ story_bible.logline }}</p>
      </div>
      <div v-if="story_bible.tone" class="bible-field">
        <span class="bible-field-label">{{ t('plan.bible.tone') }}</span>
        <p class="bible-field-value">{{ story_bible.tone }}</p>
      </div>
      <div v-if="story_bible.characters?.length" class="bible-field">
        <span class="bible-field-label">{{ t('plan.bible.characters') }} ({{ story_bible.characters.length }})</span>
        <div class="bible-chars">
          <div v-for="character in story_bible.characters" :key="character.name" class="bible-char">
            <strong class="bible-char-name">{{ character.name }}</strong>
            <span class="bible-char-identity">{{ character.identity }}</span>
            <span v-if="character.arc" class="bible-char-arc">{{ character.arc }}</span>
          </div>
        </div>
      </div>
      <div v-if="story_bible.threads?.length" class="bible-field">
        <span class="bible-field-label">{{ t('plan.bible.threads') }}</span>
        <ul class="bible-threads">
          <li v-for="(thread, index) in story_bible.threads" :key="index">{{ thread }}</li>
        </ul>
      </div>
    </div>
    <div v-else-if="state2" class="bible-edit">
      <div class="bible-json-label">{{ t('plan.bible.jsonEditorLabel') }}</div>
      <textarea
        v-model="state3"
        class="textarea bible-json-textarea"
        spellcheck="false"
        rows="18"
        @input="handleInput"
      ></textarea>
      <div v-if="message" class="bible-json-error"><svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg> {{ t('plan.bible.validationError') }}: {{ message }}</div>
      <ul v-if="state4.length" class="bible-json-error bible-server-errors">
        <li v-for="(item, index) in state4" :key="index">{{ item }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.story-bible-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.story-bible-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.story-bible-title {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 600;
}

.story-bible-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  margin-left: auto;
}

.bible-skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-row {
  animation: shimmer 1.4s ease-in-out infinite;
  background: var(--bg-2);
  border-radius: var(--radius);
  height: 32px;
}

@keyframes shimmer {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .skeleton-row {
    animation: none;
  }
}

.bible-empty {
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  color: var(--text-3);
  font-size: 12.5px;
  padding: 16px;
  text-align: center;
}

.bible-missing {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bible-missing-actions {
  display: flex;
  gap: 8px;
}

.bible-server-errors {
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding-left: 18px;
}

.bible-view {
  gap: 12px;
}

.bible-field,
.bible-view {
  display: flex;
  flex-direction: column;
}

.bible-field {
  gap: 4px;
}

.bible-field-label {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.bible-field-value {
  color: var(--text-0);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}

.bible-logline {
  font-style: italic;
  font-weight: 500;
}

.bible-chars {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.bible-char {
  background: var(--bg-2);
  border-radius: var(--radius);
  display: flex;
  flex-direction: column;
  font-size: 12px;
  gap: 2px;
  min-width: 110px;
  padding: 8px 12px;
}

.bible-char-name {
  color: var(--text-0);
  font-weight: 600;
}

.bible-char-identity {
  color: var(--text-3);
  font-size: 11px;
}

.bible-char-arc {
  color: var(--text-2);
  font-size: 11px;
  font-style: italic;
}

.bible-threads {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0 0 0 16px;
}

.bible-threads li {
  color: var(--text-1);
  font-size: 12.5px;
  line-height: 1.5;
}

.bible-edit {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bible-json-label {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 600;
}

.bible-json-textarea {
  font-family: var(--font-mono,monospace);
  font-size: 12px;
  line-height: 1.6;
  min-height: 280px;
  resize: vertical;
}

.bible-json-error {
  align-items: flex-start;
  color: var(--error);
  display: flex;
  font-size: 11.5px;
  gap: 6px;
  line-height: 1.5;
}

.bible-json-error svg {
  flex-shrink: 0;
  margin-top: 1px;
}
</style>
