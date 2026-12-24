<script setup lang="ts">
import { CheckIcon, PencilIcon, Trash2Icon, UploadIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  tiles: {},
  selectedKeys: {},
  numbered: {
    type: Boolean,
    default: false
  },
  uploadTile: {
    type: Boolean,
    default: false
  },
  editable: {
    type: Boolean,
    default: false
  },
  uploading: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  hasMore: {
    type: Boolean,
    default: false
  },
  emptyText: {
    default: ''
  }
});
const computedValue = computed(() => new Map([...props.selectedKeys].map((item, index) => [item, index + 1])));
const emit = defineEmits(['toggle', 'confirm', 'upload', 'rename', 'remove', 'more']);
const {
  t
} = useI18n();
const state = ref(null);
const title = ref('');
const renameRef = ref(null);
function fn(arg) {
  state.value = arg.key;
  title.value = arg.title;
  nextTick(() => {
    renameRef.value?.[0]?.focus();
    renameRef.value?.[0]?.select();
  });
}
function fn2(arg) {
  if (state.value !== arg.key) return;
  state.value = null;
  const value = title.value.trim();
  if (value && value !== arg.title) {
    emit('rename', arg, value);
  }
}
</script>

<template>
  <div class="apg" data-testid="asset-grid">
    <button
      v-if="uploadTile"
      type="button"
      class="apg-tile apg-upload"
      :disabled="uploading"
      data-testid="asset-upload-tile"
      @click="emit('upload')"
    >
      <span class="apg-thumb apg-upload-box">
        <UploadIcon :size="16" :stroke-width="1.75" />
        <span>{{ uploading ? t('assets.uploading') : t('assets.upload') }}</span>
      </span>
    </button>
    <div
      v-for="tile in tiles"
      :key="tile.key"
      class="apg-tile"
      :class="{ 'is-selected': selectedKeys.has(tile.key), 'is-blocked': tile.block !== null }"
      :data-key="tile.key"
      :data-blocked="tile.block ?? undefined"
      data-testid="asset-tile"
    >
      <button
        type="button"
        class="apg-thumb"
        :disabled="tile.block !== null"
        :aria-pressed="selectedKeys.has(tile.key)"
        :title="tile.title"
        data-testid="asset-tile-btn"
        @click="emit('toggle', tile)"
        @dblclick="emit('confirm', tile)"
      >
        <img
          v-if="tile.thumb"
          :src="tile.thumb"
          :alt="tile.title"
          loading="lazy"
          decoding="async"
          draggable="false"
        >
        <span
          v-if="selectedKeys.has(tile.key)"
          class="apg-check"
          aria-hidden="true"
          data-testid="asset-tile-check"
        >
          <span v-if="numbered" class="apg-order">{{ computedValue.get(tile.key) }}</span>
          <CheckIcon v-else :size="12" :stroke-width="2.6" />
        </span>
        <span v-if="tile.block" class="apg-block">{{ t(`assets.block.${tile.block}`) }}</span>
      </button>
      <input
        v-if="state === tile.key"
        ref_key="renameRef"
        ref="renameRef"
        v-model="title"
        class="sh-input apg-rename"
        maxlength="40"
        data-testid="asset-rename-input"
        @keyup.enter="fn2(tile)"
        v-on:keyup.escape="state = null"
        @blur="fn2(tile)"
      >
      <div v-else class="apg-caption">
        <span class="apg-title">{{ tile.title || t('assets.untitled') }}</span>
        <span v-if="editable" class="apg-actions">
          <button
            type="button"
            class="apg-act"
            :title="t('assets.rename')"
            :aria-label="t('assets.rename')"
            data-testid="asset-rename"
            @click="fn(tile)"
          >
            <PencilIcon :size="12" :stroke-width="1.75" />
          </button>
          <button
            type="button"
            class="apg-act"
            :title="t('common.delete')"
            :aria-label="t('common.delete')"
            data-testid="asset-delete"
            @click="emit('remove', tile)"
          >
            <Trash2Icon :size="12" :stroke-width="1.75" />
          </button>
        </span>
      </div>
    </div>
    <p
      v-if="!loading &amp;&amp; tiles.length === 0 &amp;&amp; emptyText"
      class="apg-empty"
      data-testid="asset-empty"
    >{{ emptyText }}</p>
    <div v-if="hasMore" class="apg-more">
      <button
        type="button"
        class="sh-btn sh-btn-secondary sh-btn-sm"
        :disabled="loading"
        data-testid="asset-load-more"
        @click="emit('more')"
      >{{ t('assets.loadMore') }}</button>
    </div>
  </div>
</template>

<style scoped>
.apg {
  align-content: start;
  display: grid;
  gap: 16px 12px;
  grid-template-columns: repeat(auto-fill,minmax(124px,1fr));
}

.apg-tile {
  background: transparent;
  border: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 0;
  text-align: left;
}

.apg-thumb {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  aspect-ratio: 1;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  cursor: pointer;
  overflow: hidden;
  padding: 0;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.apg-thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.apg-thumb:hover:not(:disabled) {
  border-color: var(--border-hover);
}

.apg-thumb:focus-visible {
  border-color: var(--border-focus);
  outline: none;
}

.apg-tile.is-selected .apg-thumb {
  border-color: var(--border-focus);
  box-shadow: inset 0 0 0 1px var(--border-focus);
}

.apg-tile.is-blocked .apg-thumb {
  cursor: not-allowed;
}

.apg-tile.is-blocked .apg-thumb img {
  opacity: .3;
}

.apg-check {
  align-items: center;
  background: var(--action-primary);
  border-radius: 50%;
  color: var(--action-primary-text);
  display: inline-flex;
  height: 20px;
  justify-content: center;
  position: absolute;
  right: 6px;
  top: 6px;
  width: 20px;
}

.apg-order {
  font: 600 var(--sh-font-xs)/1 var(--font-body);
  font-variant-numeric: tabular-nums;
}

.apg-block {
  color: var(--text-1);
  font-size: var(--sh-font-xs);
  inset: auto 6px 6px;
  line-height: 1.4;
  position: absolute;
  text-align: center;
}

.apg-upload {
  cursor: pointer;
}

.apg-upload-box {
  align-items: center;
  background: transparent;
  border-color: var(--border-strong);
  border-style: dashed;
  color: var(--text-1);
  display: flex;
  flex-direction: column;
  font: 500 var(--sh-font-xs)/1.4 var(--font-body);
  gap: 6px;
  justify-content: center;
}

.apg-upload:hover:not(:disabled) .apg-upload-box {
  background: var(--bg-hover);
}

.apg-caption {
  align-items: center;
  display: flex;
  gap: 4px;
  min-height: 20px;
}

.apg-title {
  color: var(--text-2);
  flex: 1;
  font-size: var(--sh-font-xs);
  line-height: 1.4;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.apg-actions {
  display: inline-flex;
  opacity: 0;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
}

.apg-tile:focus-within .apg-actions,
.apg-tile:hover .apg-actions {
  opacity: 1;
}

.apg-act {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  height: 20px;
  justify-content: center;
  width: 20px;
}

.apg-act:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.apg-rename {
  font-size: var(--sh-font-xs);
  height: 24px;
  padding: 0 6px;
}

.apg-empty {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
  grid-column: 1/-1;
  margin: 0;
  padding: 72px 0;
  text-align: center;
}

.apg-more {
  display: flex;
  grid-column: 1/-1;
  justify-content: center;
  padding: 4px 0 8px;
}
</style>

<style>
html.lite .apg-actions,
html.lite .apg-thumb {
  transition: none !important;
}
</style>
