<script setup>
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import CharacterVoice from "@/copilot/CharacterVoice.vue";
import { thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";

const props = defineProps({
  m: {
    type: Object,
    required: true
  },
  pending: {
    type: Boolean,
    default: false
  },
  uploading: {
    type: Boolean,
    default: false
  },
  episodeImportance: {
    type: Number,
    default: null
  }
});
const emit = defineEmits(['generate', 'upload', 'delete', 'edit', 'view', 'voiceUpdated']);
const {
  t
} = useI18n();
function fn(arg) {
  return arg.image_url || arg.imageUrl || arg.localPath || arg.local_path || '';
}
const computedValue = computed(() => !!fn(props.m));
const computedValue2 = computed(() => {
  const value = fn(props.m);
  return value ? /^https?:\/\//i.test(value) || value.startsWith('/') ? value : `/${value}` : '';
});
const title = computed(() => {
  const value = props.m;
  return value.kindKey === 'character' ? value.appearance || value.description || '' : value.kindKey === 'scene' ? value.prompt || value.description || '' : value.description || '';
});
</script>

<template>
  <article
    v-if="m.kindKey === 'character'"
    class="card character-asset-card"
    tabindex="0"
    role="button"
    @click="emit('edit')"
    @keydown.enter.self.prevent="emit('edit')"
    v-on:keydown.space.self.prevent="emit('edit')"
  >
    <div class="character-asset-main">
      <div class="character-asset-overview">
        <div class="character-portrait">
          <img
            v-if="computedValue"
            :src="thumbUrl(computedValue2)"
            class="previewable-image"
            loading="lazy"
            @error="useImageFallback($event, computedValue2)"
            @click.stop="emit('view')"
          >
          <div v-else class="character-portrait-empty">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.3"
              stroke-linecap="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <span class="asset-cover-badge" :class="computedValue ? 'is-ready' : pending ? 'is-pending' : ''">
            <span class="sh-dot" :class="computedValue ? 'is-done' : pending ? 'is-brand' : ''" />
            <span>{{ computedValue ? t('episode.asset.portraitReady') : pending ? t('episode.asset.portraitPending') : t('episode.asset.portraitTodo') }}</span>
          </span>
        </div>
        <div class="character-asset-head">
          <div class="character-title-block">
            <div class="character-name-row">
              <strong class="character-name">{{ m.name }}</strong>
              <span class="tag">{{ m.role || t('common.role') }}</span>
            </div>
            <div class="character-visual-summary" :title="title">
              <span>{{ t('episode.asset.appearance') }}{{ m.appearance || t('detail.assets.todoShort') }}</span>
              <span>{{ t('episode.asset.styling') }}{{ m.styling || t('detail.assets.todoShort') }}</span>
            </div>
          </div>
          <span v-if="false" />
        </div>
      </div>
      <div class="character-asset-actions">
        <button
          class="btn btn-sm"
          type="button"
          :title="t('episode.asset.uploadCharImage')"
          :disabled="uploading"
          @click.stop="emit('upload')"
        ><span v-if="uploading" class="ring-spinner sm" /><svg
            v-else
            width="11"
            height="11"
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
          </svg> {{ t('episode.asset.upload') }}</button>
        <button class="btn btn-sm btn-danger-ghost" type="button" @click.stop="emit('delete')">{{ t('assetsStage.lib.deleteBtn') }}</button>
      </div>
      <div class="asset-final-prompt" :title="m.finalPrompt || ''">
        <span class="afp-label">{{ t('episode.asset.finalPromptTurnaround') }}</span>
        <span class="afp-text" :class="!m.finalPrompt &amp;&amp; 'dim'">{{ m.finalPrompt || t('episode.asset.finalPromptAutoTurnaround') }}</span>
      </div>
      <CharacterVoice :character="m" @updated="(arg, arg2) => emit('voiceUpdated', arg, arg2)" />
    </div>
  </article>
  <div
    v-else
    :class="['card', 'asset-card', 'asset-click-card', m.kindKey === 'prop' ? 'prop-card' : '']"
    tabindex="0"
    role="button"
    @click="emit('edit')"
    @keydown.enter.prevent="emit('edit')"
    v-on:keydown.space.prevent="emit('edit')"
  >
    <div class="asset-cover wide">
      <img
        v-if="computedValue"
        :src="thumbUrl(computedValue2)"
        class="previewable-image"
        loading="lazy"
        @error="useImageFallback($event, computedValue2)"
        @click.stop="emit('view')"
      >
      <div v-else class="asset-cover-empty">
        <svg
          v-if="m.kindKey === 'scene'"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.3"
          stroke-linecap="round"
        >
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <svg
          v-else
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
          />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      </div>
      <span class="asset-cover-badge" :class="computedValue ? 'is-ready' : pending ? 'is-pending' : ''">
        <span class="sh-dot" :class="computedValue ? 'is-done' : pending ? 'is-brand' : ''" />
        <span>{{ computedValue ? t('episode.asset.ready') : pending ? t('episode.asset.generating') : t('episode.asset.todo') }}</span>
      </span>
    </div>
    <div class="asset-body">
      <template v-if="m.kindKey === 'scene'">
        <div class="asset-name" :title="m.location">{{ m.location }}</div>
        <div class="asset-meta asset-desc dim" :title="title">{{ title || t('episode.asset.sceneDescTodo') }}</div>
        <div v-if="m.lighting" class="asset-meta asset-light dim" :title="m.lighting">{{ t('episode.asset.lighting') }}{{ m.lighting }}</div>
      </template>
      <template v-else>
        <div class="prop-name-row">
          <span class="asset-name" :title="m.name">{{ m.name }}</span>
          <span class="tag">{{ m.type || t('common.prop') }}</span>
        </div>
        <div class="asset-meta asset-desc dim" :title="m.description || ''">{{ m.description || t('episode.asset.noDescription') }}</div>
        <div
          v-if="episodeImportance != null"
          class="prop-ep-stars"
          :title="t('assetsStage.lib.propEpImportanceTip', { n: episodeImportance })"
        >
          <span v-for="item in 5" :key="item" class="star" :class="{ filled: item <= episodeImportance }">★</span>
        </div>
      </template>
      <div class="asset-meta asset-final" :class="{ dim: !m.finalPrompt }" :title="m.finalPrompt || ''"><span class="afp-label">{{ m.kindKey === 'scene' ? t('episode.asset.finalPromptFixed') : t('episode.asset.finalPromptWhiteBg') }}</span> {{ m.finalPrompt || (m.kindKey === 'scene' ? t('episode.asset.finalPromptAutoFixed') : t('episode.asset.finalPromptAutoWhiteBg')) }}</div>
    </div>
    <div class="asset-foot">
      <span :class="['dot', computedValue &amp;&amp; 'ok', pending &amp;&amp; 'pending']" />
      <button
        class="btn btn-sm ml-auto"
        type="button"
        :title="t('episode.asset.uploadImage')"
        :disabled="uploading"
        @click.stop="emit('upload')"
      ><span v-if="uploading" class="ring-spinner sm" /><svg
          v-else
          width="11"
          height="11"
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
        </svg> {{ t('episode.asset.upload') }}</button>
      <span v-if="false" />
      <button class="btn btn-sm btn-danger-ghost" type="button" @click.stop="emit('delete')">{{ t('assetsStage.lib.deleteBtn') }}</button>
    </div>
  </div>
</template>

<style scoped>
.character-asset-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.character-asset-card:hover {
  border-color: var(--border-hover);
  box-shadow: none;
}

.character-asset-card:focus-visible {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.character-asset-main {
  min-width: 0;
  padding: 8px;
  width: 100%;
}

.character-asset-main,
.character-asset-overview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.character-portrait {
  align-self: start;
  aspect-ratio: 16/9;
  background: var(--bg-2);
  border: 1px solid var(--surface-outline);
  border-radius: var(--radius);
  margin: 0;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.character-portrait img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.character-portrait-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.character-asset-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  min-width: 0;
}

.character-title-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.character-name-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
}

.character-name {
  color: var(--text-0);
  font-size: 14px;
  line-height: 1.25;
}

.character-gen-btn {
  align-self: center;
  flex-shrink: 0;
}

.character-visual-summary {
  color: var(--text-3);
  display: flex;
  font-size: 11.5px;
  gap: 8px;
  line-height: 1.45;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.character-visual-summary span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.character-asset-actions {
  display: flex;
  gap: 6px;
}

.asset-final-prompt {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  font-size: 11.5px;
  gap: 2px;
  line-height: 1.5;
  padding-top: 7px;
}

.afp-label {
  color: var(--text-3);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: .05em;
}

.afp-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  color: var(--text-2);
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}

.afp-text.dim {
  color: var(--text-3);
}

.asset-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.asset-card:hover {
  border-color: var(--border-hover);
  box-shadow: none;
}

.asset-click-card {
  cursor: pointer;
}

.asset-click-card:focus-visible {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.asset-cover {
  aspect-ratio: 1;
  background: var(--bg-2);
  overflow: hidden;
  position: relative;
}

.asset-cover.wide {
  aspect-ratio: 16/9;
}

.asset-cover img {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.previewable-image {
  cursor: zoom-in;
  transition: transform .18s var(--ease-out),filter .18s var(--ease-out);
}

.previewable-image:hover {
  filter: saturate(1.04);
  transform: scale(1.015);
}

.asset-cover-badge {
  align-items: center;
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  display: inline-flex;
  font-size: 12px;
  font-weight: 500;
  gap: 5px;
  left: 8px;
  line-height: 1.4;
  padding: 2px 7px;
  position: absolute;
  top: 8px;
}

.asset-cover-badge.is-pending,
.asset-cover-badge.is-ready {
  color: var(--text-1);
}

.asset-cover-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.asset-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 9px 11px 8px;
}

.asset-name {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 650;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-meta {
  font-size: 12px;
  line-height: 1.5;
}

.asset-desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}

.asset-light {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-final {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  color: var(--text-2);
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}

.asset-final .afp-label {
  margin-right: 4px;
}

.asset-foot {
  border-top: 1px solid var(--border);
  gap: 4px;
  padding: 7px 11px;
}

.asset-foot,
.prop-name-row {
  align-items: center;
  display: flex;
}

.prop-name-row {
  gap: 8px;
  justify-content: space-between;
}

.prop-name-row .asset-name {
  min-width: 0;
}

.dot {
  background: var(--bg-3);
  border-radius: 50%;
  flex-shrink: 0;
  height: 7px;
  width: 7px;
}

.dot.ok {
  background: var(--success);
}

.dot.pending {
  background: var(--accent);
}

.ring-spinner {
  animation: spin .8s linear infinite;
  border: 2.5px solid var(--border);
  border-radius: 50%;
  border-top-color: var(--accent);
  display: inline-block;
  height: 22px;
  width: 22px;
}

.ring-spinner.sm {
  border-width: 2px;
  height: 13px;
  width: 13px;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

.prop-ep-stars {
  display: flex;
  gap: 1px;
  margin-top: 2px;
}

.star {
  color: var(--text-3);
  font-size: 12px;
}

.star.filled {
  color: var(--brand);
}
</style>
