<script setup lang="ts">
import { ImagePlusIcon, PlayIcon, Trash2Icon } from "lucide-vue-next";
import { unref } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  deleteTake,
  fmtTime,
  previewVideo,
  selectTake,
  selectedShot,
  t,
  previewingImage,
  takeToNode
} = useDirectorCtx();
</script>

<template>
  <div class="dir-takes-section">
    <div class="dir-takes-head">{{ selectedShot.media === 'image' ? t('director.flow.image.takes') : t('director.shot.takes') }}</div>
    <div v-if="!selectedShot.takes?.length" class="dir-takes-empty">{{ t('director.shot.noTakes') }}</div>
    <div
      v-for="value in selectedShot.takes"
      :key="value.id"
      class="dir-take-item"
      :class="{ selected: value.id === selectedShot.selected_take_id }"
    >
      <div
        class="dir-take-thumb"
        :style="value.video_url || value.image_url ? 'cursor:pointer' : ''"
        @click="value.video_url ? previewVideo(value) : value.image_url ? previewingImage = value : null"
      >
        <img v-if="value.poster_url" :src="`/${value.poster_url}`" class="dir-take-img" alt="">
        <img
          v-else-if="value.image_url"
          :src="`/${value.image_url}`"
          class="dir-take-img"
          alt=""
          data-testid="dir-take-image"
        >
        <div v-else class="dir-take-thumb-empty" />
        <div v-if="value.video_url" class="dir-take-play-icon">
          <PlayIcon :size="12" />
        </div>
      </div>
      <div class="dir-take-info">
        <span class="dir-take-status" :class="`s-${value.status}`">{{ t(`director.shot.takeStatus.${value.status}`) }}</span>
        <span class="dir-take-time">{{ fmtTime(value.created_at) }}</span>
        <span v-if="value.error" class="dir-take-error">{{ value.error }}</span>
      </div>
      <div class="dir-take-actions">
        <button
          v-if="value.status === 'completed' &amp;&amp; value.id !== selectedShot.selected_take_id"
          class="btn btn-ghost btn-sm"
          @click="selectTake(value)"
        >{{ t('director.shot.selectTake') }}</button>
        <span v-else-if="value.id === selectedShot.selected_take_id" class="dir-take-selected-badge">✓</span>
        <button
          v-if="value.image_url &amp;&amp; value.status === 'completed'"
          class="dir-icon-btn"
          :title="t('director.flow.image.asNode')"
          :aria-label="t('director.flow.image.asNode')"
          data-testid="dir-take-as-node"
          @click="takeToNode(value)"
        >
          <ImagePlusIcon :size="11" />
        </button>
        <button class="dir-icon-btn danger" @click="deleteTake(value)">
          <Trash2Icon :size="11" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dir-canvas-empty .btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  pointer-events: all;
}

.dir-takes-section {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dir-takes-head {
  color: var(--text-3);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-takes-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: var(--sp-4) 0;
  text-align: center;
}

.dir-take-item {
  align-items: flex-start;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  gap: var(--sp-2);
  padding: var(--sp-2);
  transition: border-color .12s;
}

.dir-take-item.selected {
  background: var(--brand-bg);
  border-color: var(--brand);
}

.dir-take-thumb {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  border-radius: 4px;
  flex-shrink: 0;
  overflow: hidden;
  position: relative;
  width: 52px;
}

.dir-take-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.dir-take-thumb-empty {
  background: var(--bg-3);
  height: 100%;
  width: 100%;
}

.dir-take-play-icon {
  align-items: center;
  background: #0000004d;
  color: #fff;
  display: flex;
  inset: 0;
  justify-content: center;
  opacity: 0;
  position: absolute;
  transition: opacity .12s;
}

.dir-take-thumb:hover .dir-take-play-icon {
  opacity: 1;
}

.dir-take-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.dir-take-status {
  font-size: 12px;
  font-weight: 600;
}

.dir-take-status.s-completed {
  color: var(--state-done);
}

.dir-take-status.s-processing {
  color: var(--brand);
}

.dir-take-status.s-pending {
  color: var(--text-3);
}

.dir-take-status.s-failed {
  color: var(--error);
}

.dir-take-time {
  color: var(--text-3);
  font-size: 11px;
}

.dir-take-error {
  color: var(--error);
  font-size: 11px;
  word-break: break-all;
}

.dir-take-actions {
  align-items: flex-end;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 2px;
}

.dir-take-selected-badge {
  color: var(--state-done);
  font-size: 12px;
  font-weight: 700;
  padding: 2px 4px;
}

.dir-icon-btn {
  align-items: center;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  height: 24px;
  justify-content: center;
  transition: background .12s,color .12s;
  width: 24px;
}

.dir-icon-btn:hover {
  background: var(--bg-hover);
  color: var(--text-1);
}

.dir-icon-btn.danger:hover {
  background: var(--action-danger-bg);
  color: var(--action-danger);
}

.btn {
  align-items: center;
  border: none;
  border-radius: var(--button-radius);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  gap: var(--sp-2);
  height: var(--button-height);
  justify-content: center;
  padding: 0 var(--button-padding-x);
  text-decoration: none;
  transition: background .12s,opacity .12s;
  white-space: nowrap;
}

.btn:disabled {
  cursor: default;
  opacity: .5;
}

.btn-ghost {
  background: none;
  color: var(--text-1);
}

.btn-ghost:hover:not(:disabled) {
  background: var(--bg-hover);
}

.btn-sm {
  font-size: 13px;
  height: var(--button-height-sm);
  padding: 0 12px;
}
</style>
