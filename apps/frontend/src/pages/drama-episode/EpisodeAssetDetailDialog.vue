<script setup>
import { CopyIcon, LoaderCircleIcon, MapPinIcon, PackageIcon, UploadIcon, UserIcon, XIcon } from "lucide-vue-next";
import { computed, onUnmounted, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import StreamingText from "@/ui/streaming-text/StreamingText.vue";
import CopilotEditableField from "@/copilot/CopilotEditableField.vue";
import CharacterVoice from "@/copilot/CharacterVoice.vue";
import { thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";

const props = defineProps({
  detail: {
    type: Object,
    required: true
  },
  draft: {
    type: Object,
    required: true
  },
  promptDraft: {
    type: String,
    default: ''
  },
  flushPrompt: {
    type: Function,
    default: undefined
  },
  generatingPrompt: {
    type: Boolean,
    default: false
  },
  streamingPrompt: {
    type: Boolean,
    default: false
  },
  streamingPromptText: {
    type: String,
    default: ''
  },
  streamingPromptStep: {
    type: String,
    default: 'writing_prompt'
  },
  imagePending: {
    type: Boolean,
    default: false
  },
  uploading: {
    type: Boolean,
    default: false
  },
  saving: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['close', 'preview-image', 'voice-updated', 'update-draft', 'prompt-input', 'assistant-applied', 'gen-prompt', 'cancel-prompt', 'copy-prompt', 'delete', 'upload-image', 'gen-image', 'save']);
const {
  t
} = useI18n();
function fn(arg) {
  if (arg.key === 'Escape') {
    emit('close');
  }
}
watch(() => props.detail?.open, arg => {
  if (!(typeof window > 'u')) {
    if (arg) {
      window.addEventListener('keydown', fn);
    } else {
      window.removeEventListener('keydown', fn);
    }
  }
}, {
  immediate: true
});
onUnmounted(() => {
  if (typeof window < 'u') {
    window.removeEventListener('keydown', fn);
  }
});
const computedValue = computed(() => {
  const item = props.detail?.item;
  return item?.final_prompt || item?.finalPrompt || '';
});
function fn2(arg) {
  const value = arg?.image_url || arg?.imageUrl || '';
  return value ? /^https?:\/\//i.test(value) || value.startsWith('/') ? value : `/${value}` : '';
}
function fn3(arg) {
  return arg?.item ? arg.type === 'character' ? arg.item.name || t('episode.asset.unnamedChar') : arg.type === 'prop' ? arg.item.name || t('episode.asset.unnamedProp') : arg.item.location || t('episode.asset.unnamedScene') : '';
}
function fn4(arg) {
  return {
    character: t('episode.asset.typeChar'),
    scene: t('episode.asset.typeScene'),
    prop: t('episode.asset.typeProp')
  }[arg] || t('episode.asset.fallbackType');
}
function fn5(arg) {
  if (!arg?.item) return '';
  const value = arg.type === 'character' ? t('episode.asset.charPortrait') : arg.type === 'scene' ? t('episode.asset.sceneImage') : t('common.prop');
  return `${fn3(arg)} ${value}`;
}
</script>

<template>
  <div
    v-if="detail.open &amp;&amp; detail.item"
    class="sh-overlay asset-detail-overlay"
    @click.self="emit('close')"
  >
    <section
      class="sh-dialog asset-detail-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="t('episode.asset.detailTitle', { type: fn4(detail.type) })"
    >
      <header class="sh-dialog-head asset-detail-head">
        <div class="asset-detail-title-block">
          <span class="asset-detail-kicker">{{ fn4(detail.type) }}</span>
          <h2 class="sh-dialog-title asset-detail-title">{{ fn3(detail) }}</h2>
        </div>
        <div class="asset-detail-head-actions">
          <span v-if="detail.type === 'character'" class="asset-detail-tag">{{ detail.item.role || t('common.role') }}</span>
          <span v-else-if="detail.type === 'prop'" class="asset-detail-tag">{{ detail.item.type || t('common.prop') }}</span>
          <span v-else class="asset-detail-tag">{{ detail.item.time || t('episode.asset.noTime') }}</span>
          <button
            type="button"
            class="sh-icon-btn dialog-close"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
      </header>
      <div class="sh-dialog-body asset-detail-body sh-scroll">
        <div class="asset-detail-shell">
          <aside class="asset-detail-preview-panel">
            <div class="asset-detail-section-title">
              <span>{{ t('episode.asset.visualPreview') }}</span>
              <span class="asset-detail-state" :class="fn2(detail.item) ? 'is-ready' : ''">
                <span class="sh-dot" :class="fn2(detail.item) ? 'is-done' : ''" />
                <span>{{ fn2(detail.item) ? t('episode.asset.ready') : t('episode.asset.todo') }}</span>
              </span>
            </div>
            <button
              type="button"
              class="asset-detail-media-frame"
              :disabled="!fn2(detail.item)"
              @click.stop="emit('preview-image', fn2(detail.item), fn5(detail))"
            >
              <img
                v-if="fn2(detail.item)"
                :src="thumbUrl(fn2(detail.item))"
                class="previewable-image"
                @error="useImageFallback($event, fn2(detail.item))"
              >
              <span v-else class="asset-detail-media-empty">
                <UserIcon v-if="detail.type === 'character'" :size="24" :stroke-width="1.75" />
                <PackageIcon v-else-if="detail.type === 'prop'" :size="24" :stroke-width="1.75" />
                <MapPinIcon v-else :size="24" :stroke-width="1.75" />
              </span>
            </button>
            <div class="asset-detail-meta-row">
              <div class="asset-detail-meta-item">
                <span>{{ t('episode.asset.kindLabel') }}</span>
                <strong>{{ detail.type === 'character' ? t('episode.asset.charPortrait') : detail.type === 'prop' ? t('common.prop') : t('episode.asset.sceneImage') }}</strong>
              </div>
              <div class="asset-detail-meta-item">
                <span>{{ detail.type === 'character' ? t('episode.asset.roleLabel') : detail.type === 'prop' ? t('episode.asset.propTypeLabel') : t('episode.asset.timeLabel') }}</span>
                <strong>{{ detail.type === 'character' ? detail.item.role || t('common.role') : detail.type === 'prop' ? detail.item.type || t('common.prop') : detail.item.time || t('episode.asset.noTime') }}</strong>
              </div>
            </div>
            <CharacterVoice
              v-if="detail.type === 'character'"
              :key="detail.item.id"
              :character="detail.item"
              @updated="(arg, arg2) => emit('voice-updated', arg, arg2)"
            />
          </aside>
          <section class="asset-detail-editor-panel">
            <div class="asset-detail-section-title">
              <span>{{ t('episode.asset.editInfo') }}</span>
              <span class="dim">{{ detail.type === 'character' ? t('episode.asset.editHintChar') : detail.type === 'prop' ? t('episode.asset.editHintProp') : t('episode.asset.editHintScene') }}</span>
            </div>
            <div v-if="detail.type === 'prop'" class="asset-detail-edit-grid asset-detail-edit-grid--prop">
              <label class="asset-detail-edit-field">
                <span>{{ t('episode.asset.appearanceOfObject') }}</span>
                <textarea
                  :value="draft.description"
                  class="textarea asset-detail-textarea"
                  rows="6"
                  :placeholder="t('episode.asset.appearancePlaceholder')"
                  @input="emit('update-draft', 'description', $event.target.value)"
                ></textarea>
              </label>
            </div>
            <div v-else class="asset-detail-edit-grid" :class="`asset-detail-edit-grid--${detail.type}`">
              <label v-if="detail.type === 'character'" class="asset-detail-edit-field">
                <span>{{ t('episode.asset.appearanceField') }}</span>
                <textarea
                  :value="draft.appearance"
                  class="textarea asset-detail-textarea"
                  rows="6"
                  :placeholder="t('episode.asset.appearanceFieldPlaceholder')"
                  @input="emit('update-draft', 'appearance', $event.target.value)"
                ></textarea>
              </label>
              <label v-if="detail.type === 'character'" class="asset-detail-edit-field">
                <span>{{ t('episode.asset.stylingField') }}</span>
                <textarea
                  :value="draft.styling"
                  class="textarea asset-detail-textarea"
                  rows="6"
                  :placeholder="t('episode.asset.stylingFieldPlaceholder')"
                  @input="emit('update-draft', 'styling', $event.target.value)"
                ></textarea>
              </label>
              <label v-if="detail.type === 'scene'" class="asset-detail-edit-field">
                <span>{{ t('episode.asset.sceneDescField') }}</span>
                <textarea
                  :value="draft.prompt"
                  class="textarea asset-detail-textarea"
                  rows="5"
                  :placeholder="t('episode.asset.sceneDescPlaceholder')"
                  @input="emit('update-draft', 'prompt', $event.target.value)"
                ></textarea>
              </label>
              <label v-if="detail.type === 'scene'" class="asset-detail-edit-field">
                <span>{{ t('episode.asset.sceneLightField') }}</span>
                <textarea
                  :value="draft.lighting"
                  class="textarea asset-detail-textarea"
                  rows="5"
                  :placeholder="t('episode.asset.sceneLightPlaceholder')"
                  @input="emit('update-draft', 'lighting', $event.target.value)"
                ></textarea>
              </label>
            </div>
          </section>
        </div>
        <section class="asset-detail-prompt-panel">
          <div class="asset-detail-section-title">
            <span>{{ detail.type === 'character' ? t('episode.asset.finalPromptTurnaround') : detail.type === 'scene' ? t('episode.asset.finalPromptFixed') : t('episode.asset.finalPromptWhiteBg') }}</span>
            <div class="asset-detail-prompt-head-actions">
              <span class="asset-detail-state" :class="computedValue &amp;&amp; 'is-ready'">
                <span class="sh-dot" :class="computedValue &amp;&amp; 'is-done'" />
                <span>{{ computedValue ? t('episode.asset.ready') : t('episode.asset.todo') }}</span>
              </span>
              <button
                v-if="promptDraft"
                type="button"
                class="sh-btn sh-btn-ghost sh-btn-sm asset-detail-copy-btn"
                @click="emit('copy-prompt')"
              >
                <CopyIcon :size="14" :stroke-width="1.75" />
                <span>{{ t('common.copy') }}</span>
              </button>
              <button
                type="button"
                class="sh-btn sh-btn-secondary sh-btn-sm"
                :disabled="generatingPrompt || imagePending"
                @click="emit('gen-prompt')"
              >
                <LoaderCircleIcon v-if="generatingPrompt" :size="14" :stroke-width="1.75" class="animate-spin" />
                <span>{{ generatingPrompt ? t('episode.asset.generating') : computedValue ? t('episode.asset.regenPrompt') : t('episode.asset.genPrompt') }}</span>
              </button>
            </div>
          </div>
          <template v-if="streamingPrompt">
            <div class="asset-detail-prompt-stream">
              <StreamingText
                :text="streamingPromptText"
                :streaming="true"
                :placeholder="t('streaming.waitingPrompt')"
                max-height="150px"
                compact=""
              />
            </div>
            <LiveStatusLine
              :step="streamingPromptStep || 'writing_prompt'"
              cancellable=""
              @cancel="emit('cancel-prompt')"
            />
          </template>
          <CopilotEditableField
            v-else
            :target="{ type: `${detail.type}_prompt`, id: detail.item.id }"
            :text="promptDraft"
            :label="t('copilot.target.assetPrompt')"
            :flush="flushPrompt"
            @applied="emit('assistant-applied', $event)"
          >
            <textarea
              :value="promptDraft"
              @input="emit('prompt-input', $event)"
              class="textarea asset-detail-prompt-textarea"
              rows="5"
              :placeholder="detail.type === 'character' ? t('episode.asset.promptPlaceholderChar') : detail.type === 'scene' ? t('episode.asset.promptPlaceholderScene') : t('episode.asset.promptPlaceholderProp')"
            ></textarea>
          </CopilotEditableField>
          <p class="asset-detail-prompt-hint">{{ detail.type === 'character' ? t('episode.asset.promptHintChar') : detail.type === 'scene' ? t('episode.asset.promptHintScene') : t('episode.asset.promptHintProp') }}</p>
        </section>
      </div>
      <footer class="sh-dialog-foot asset-detail-foot">
        <button type="button" class="sh-btn sh-btn-danger asset-detail-del-btn" @click="emit('delete')">{{ t('common.delete') }}</button>
        <div class="asset-detail-primary-actions">
          <button type="button" class="sh-btn sh-btn-ghost" @click="emit('close')">{{ t('common.close') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-secondary"
            :disabled="uploading"
            @click="emit('upload-image')"
          >
            <LoaderCircleIcon v-if="uploading" :size="14" :stroke-width="1.75" class="animate-spin" />
            <UploadIcon v-else :size="14" :stroke-width="1.75" />
            <span>{{ t('episode.asset.uploadImage') }}</span>
          </button>
          <span v-if="false" />
          <button type="button" class="sh-btn sh-btn-primary" :disabled="saving" @click="emit('save')">
            <LoaderCircleIcon v-if="saving" :size="14" :stroke-width="1.75" class="animate-spin" />
            <span>{{ t('episode.asset.saveChanges') }}</span>
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.dim {
  color: var(--text-3);
}

.previewable-image {
  cursor: zoom-in;
}

.asset-detail-overlay {
  padding: 24px;
  z-index: 118;
}

.asset-detail-dialog {
  max-height: calc(100vh - 48px);
  width: min(920px,calc(100vw - 48px));
}

.asset-detail-title-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.asset-detail-kicker {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
}

.asset-detail-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.asset-detail-tag {
  align-items: center;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-2);
  display: inline-flex;
  font-size: 11.5px;
  font-weight: 500;
  padding: 2px 8px;
}

.asset-detail-shell {
  align-items: start;
  display: grid;
  gap: 18px;
  grid-template-columns: minmax(260px,340px) minmax(0,1fr);
}

.asset-detail-editor-panel,
.asset-detail-preview-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.asset-detail-preview-panel {
  position: sticky;
  top: 0;
}

.asset-detail-section-title {
  align-items: center;
  color: var(--text-1);
  display: flex;
  font-size: 12.5px;
  font-weight: 600;
  gap: 10px;
  justify-content: space-between;
  min-height: 24px;
}

.asset-detail-section-title .dim {
  font-size: 11.5px;
  font-weight: 400;
  text-align: right;
}

.asset-detail-state {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  font-size: 11.5px;
  font-weight: 500;
  gap: 5px;
  white-space: nowrap;
}

.asset-detail-state.is-ready {
  color: var(--text-1);
}

.asset-detail-media-frame {
  aspect-ratio: 16/9;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-3);
  cursor: zoom-in;
  display: block;
  overflow: hidden;
  padding: 0;
  position: relative;
  width: 100%;
}

.asset-detail-media-frame:disabled {
  cursor: default;
  opacity: 1;
}

.asset-detail-media-frame:focus-visible {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.asset-detail-media-frame img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.asset-detail-media-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.asset-detail-edit-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.asset-detail-edit-grid--character,
.asset-detail-edit-grid--prop,
.asset-detail-edit-grid--scene {
  grid-template-columns: 1fr;
}

.asset-detail-edit-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.asset-detail-edit-field span {
  color: var(--text-2);
  display: block;
  font-size: 12px;
  font-weight: 500;
}

.asset-detail-textarea {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.7;
  min-height: 138px;
  resize: vertical;
}

.asset-detail-textarea::-moz-placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.asset-detail-textarea::placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.asset-detail-edit-grid--character .asset-detail-textarea,
.asset-detail-edit-grid--scene .asset-detail-textarea {
  min-height: 156px;
}

.asset-detail-meta-row {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.asset-detail-meta-item {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  min-width: 0;
  padding: 8px 10px;
}

.asset-detail-meta-item span {
  color: var(--text-3);
  display: block;
  font-size: 11px;
  font-weight: 500;
}

.asset-detail-meta-item strong {
  color: var(--text-0);
  display: block;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.35;
  margin-top: 3px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-detail-foot {
  justify-content: space-between;
}

.asset-detail-del-btn {
  margin-right: auto;
}

.asset-detail-primary-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.asset-detail-prompt-panel {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
  min-width: 0;
  padding-top: 16px;
}

.asset-detail-prompt-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.asset-detail-copy-btn {
  gap: 5px;
}

.asset-detail-prompt-textarea {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.7;
  max-height: 260px;
  min-height: 96px;
  overflow: auto;
  padding: 12px 14px;
  resize: vertical;
  white-space: pre-wrap;
  width: 100%;
  word-break: break-word;
}

.asset-detail-prompt-textarea::-moz-placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.asset-detail-prompt-textarea::placeholder {
  font-family: var(--font-body);
  font-size: 13px;
}

.asset-detail-prompt-stream {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  padding: 8px 10px;
}

.asset-detail-prompt-hint {
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.5;
  margin: 0;
}

@media (max-width:860px) {
  .asset-detail-overlay {
    padding: 16px;
  }
  .asset-detail-dialog {
    max-height: calc(100vh - 32px);
    width: calc(100vw - 32px);
  }
  .asset-detail-shell {
    grid-template-columns: 1fr;
  }
  .asset-detail-preview-panel {
    position: static;
  }
}
</style>
