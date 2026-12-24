<script setup lang="ts">
import { BoxIcon, Layers3Icon, PlusIcon, XIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  addParentLastFrame,
  editUseParentLastFrame,
  emptyRefSlots,
  onRefDrop,
  onRefImageUpload,
  openStagePanel,
  parentSelectedTake,
  parentShot,
  refDragOver,
  refImageList,
  refSrc,
  removeRefImage,
  panelFirstFrameIndex,
  panelRefsNeedFirstFrame,
  stageRefNotSent,
  t,
  toggleUseParentLastFrame,
  uploadingRefImage
} = useDirectorCtx();
</script>

<template>
  <div class="dir-field">
    <label class="dir-field-label">{{ t('director.shot.refImages') }}</label>
    <div v-if="parentShot" class="dir-field dir-field-row" style="margin-bottom:4px">
      <label class="dir-field-label dir-field-label-sm">{{ t('director.shot.useParentLastFrame') }}</label>
      <button
        class="dir-toggle-btn"
        :class="{ active: editUseParentLastFrame }"
        @click="toggleUseParentLastFrame"
      >{{ editUseParentLastFrame ? t('common.on') : t('common.off') }}</button>
    </div>
    <div class="dir-ref-grid">
      <div
        v-for="(item, index) in refImageList"
        :key="item.url + ':' + index"
        class="dir-ref-item"
        :data-source="item.source"
        :data-testid="item.source === 'stage3d' ? 'dir-ref-stage' : undefined"
      >
        <img :src="refSrc(item.url)" class="dir-ref-img" alt="">
        <span
          v-if="item.source === 'stage3d'"
          class="dir-ref-mark"
          :title="t('stage3d.refBadge')"
          data-testid="dir-ref-stage-mark"
        >
          <BoxIcon :size="10" :stroke-width="2" />
        </span>
        <span v-if="index === panelFirstFrameIndex" class="dir-ref-first" data-testid="dir-ref-first-frame">{{ t('director.flow.role.first') }}</span>
        <span class="dir-ref-source">{{ item.source === 'stage3d' ? t('stage3d.refBadge') : item.source === 'upload' ? t('director.shot.refSourceUpload') : item.source === 'last_frame' ? t('director.shot.refSourceLastFrame') : t('director.shot.refSourceTake') }}</span>
        <button class="dir-ref-del" :aria-label="t('common.delete')" @click="removeRefImage(index)">
          <XIcon :size="10" />
        </button>
      </div>
      <label
        v-for="value in emptyRefSlots"
        :key="'slot-' + value"
        class="dir-ref-slot"
        :class="{ 'is-busy': uploadingRefImage &amp;&amp; value === 1, 'is-over': refDragOver === value }"
        :aria-label="t('director.shot.uploadRef')"
        :title="t('director.shot.uploadRef')"
        @dragover.prevent="refDragOver = value"
        @dragleave="refDragOver = 0"
        @drop.prevent="onRefDrop"
      >
        <span v-if="uploadingRefImage &amp;&amp; value === 1" class="btn-spin" />
        <PlusIcon v-else :size="18" />
        <input
          type="file"
          accept="image/*"
          multiple=""
          class="dir-ref-file"
          :disabled="uploadingRefImage"
          @change="onRefImageUpload"
        >
      </label>
    </div>
    <p v-if="stageRefNotSent" class="dir-ref-note" data-testid="dir-stage-first-frame-note">{{ t('stage3d.firstFrameOnly') }}</p>
    <p v-else-if="panelRefsNeedFirstFrame" class="dir-ref-note" data-testid="dir-refs-need-first-frame">{{ t('director.flow.inputs.skip.reference_needs_first_frame') }}</p>
    <div class="dir-ref-actions">
      <button class="btn btn-ghost btn-sm" data-testid="dir-stage3d-open" @click="openStagePanel"><BoxIcon :size="13" />{{ t('stage3d.title') }}</button>
      <button
        v-if="parentShot &amp;&amp; parentSelectedTake?.last_frame_url"
        class="btn btn-ghost btn-sm"
        @click="addParentLastFrame"
      ><Layers3Icon :size="13" />{{ t('director.shot.addLastFrame') }}</button>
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

.dir-field {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dir-field.dir-field-row {
  align-items: center;
  flex-direction: row;
  gap: var(--sp-3);
  justify-content: space-between;
}

.dir-field-label {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-field-label-sm {
  font-size: 11px;
}

.dir-ref-grid {
  display: grid;
  gap: var(--sp-2);
  grid-template-columns: repeat(3,1fr);
}

.dir-ref-item {
  aspect-ratio: 16/9;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  position: relative;
}

.dir-ref-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.dir-ref-source {
  background: #0009;
  bottom: 0;
  color: #fff;
  font-size: 10px;
  left: 0;
  overflow: hidden;
  padding: 2px 4px;
  position: absolute;
  right: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-ref-del {
  align-items: center;
  background: #00000080;
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  height: 16px;
  justify-content: center;
  opacity: 0;
  position: absolute;
  right: 2px;
  top: 2px;
  transition: opacity .12s;
  width: 16px;
}

.dir-ref-item:hover .dir-ref-del {
  opacity: 1;
}

.dir-ref-first {
  background: var(--brand);
  border-radius: 4px;
  font-size: 10px;
  left: 3px;
  line-height: 14px;
  padding: 0 4px;
  top: 3px;
}

.dir-ref-first,
.dir-ref-mark {
  color: #fff;
  pointer-events: none;
  position: absolute;
}

.dir-ref-mark {
  align-items: center;
  background: #00000080;
  border-radius: 50%;
  display: flex;
  height: 16px;
  justify-content: center;
  left: 2px;
  top: 2px;
  width: 16px;
}

.dir-ref-note {
  color: var(--text-3);
  font-size: 13px;
  line-height: 1.5;
  margin: var(--sp-2) 0 0;
}

.dir-ref-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin-top: var(--sp-2);
}

.dir-ref-slot {
  align-items: center;
  aspect-ratio: 16/9;
  background: var(--surface-muted,var(--bg-1));
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  justify-content: center;
  position: relative;
  transition: border-color .16s var(--ease-out),background .16s var(--ease-out),color .16s var(--ease-out),transform .16s var(--ease-out);
}

.dir-ref-slot.is-over,
.dir-ref-slot:hover {
  background: var(--bg-hover);
  border-color: var(--text-1);
  color: var(--text-0);
}

.dir-ref-slot.is-over {
  transform: scale(1.03);
}

.dir-ref-slot:active {
  transform: scale(.97);
}

.dir-ref-slot:focus-within {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.dir-ref-slot.is-busy {
  cursor: progress;
}

.dir-ref-file {
  cursor: pointer;
  height: 100%;
  inset: 0;
  opacity: 0;
  position: absolute;
  width: 100%;
}

.dir-ref-slot.is-busy .dir-ref-file {
  cursor: progress;
}

.dir-toggle-btn {
  background: none;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  color: var(--text-2);
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  padding: 2px 10px;
  transition: background .12s,border-color .12s;
}

.dir-toggle-btn.active {
  background: var(--brand-bg);
  border-color: var(--brand);
  color: var(--brand);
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

.btn-spin {
  animation: spin .7s linear infinite;
  border: 1.5px solid;
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  display: block;
  flex-shrink: 0;
  height: 12px;
  width: 12px;
}

@media (prefers-reduced-motion:reduce) {
  .btn-spin {
    animation: none;
  }
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
