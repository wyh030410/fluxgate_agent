<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { isRef, unref } from "vue";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  canShowExportInFolder,
  confirmDialog,
  doneShots,
  editingScene,
  exportSelectAll,
  exportSelectNone,
  exportSelected,
  exporting,
  latestExport,
  onConfirmDialogConfirm,
  previewingExport,
  previewingTake,
  saveSceneTitle,
  showExport,
  showExportInFolder,
  startExport,
  t
} = useDirectorCtx();
</script>

<template>
  <div v-if="editingScene" class="dir-modal-overlay" @click.self="editingScene = null">
    <div class="dir-modal mat-float">
      <h3 class="dir-modal-title">{{ t('director.scene.editTitle') }}</h3>
      <input v-model="editingScene.title" class="dir-input" @keyup.enter="saveSceneTitle">
      <div class="dir-modal-actions">
        <button class="btn btn-ghost" @click="editingScene = null">{{ t('common.cancel') }}</button>
        <button class="btn btn-primary" @click="saveSceneTitle">{{ t('common.confirm') }}</button>
      </div>
    </div>
  </div>
  <ConfirmDialog
    :open="!!confirmDialog"
    :title="confirmDialog?.title ?? ''"
    :message="confirmDialog?.message ?? ''"
    @confirm="onConfirmDialogConfirm"
    @cancel="confirmDialog = null"
  />
  <div v-if="showExport" class="dir-modal-overlay" @click.self="showExport = false">
    <div class="dir-modal dir-export-modal mat-float">
      <h3 class="dir-modal-title">{{ t('director.export.title') }}</h3>
      <div class="dir-export-select-all">
        <button class="btn btn-ghost btn-sm" @click="exportSelectAll">{{ t('director.export.selectAll') }}</button>
        <button class="btn btn-ghost btn-sm" @click="exportSelectNone">{{ t('director.export.selectNone') }}</button>
      </div>
      <div class="dir-export-shots">
        <label v-for="doneShot in doneShots" :key="doneShot.id" class="dir-export-shot-row">
          <input v-model="exportSelected" type="checkbox" :value="doneShot.id" class="dir-export-check">
          <div class="dir-export-thumb">
            <img
              v-if="doneShot.selected_take?.poster_url"
              :src="`/${doneShot.selected_take.poster_url}`"
              class="dir-tl-img"
              alt=""
            >
          </div>
          <span class="dir-export-code">{{ doneShot.code }}</span>
        </label>
      </div>
      <div v-if="!doneShots.length" class="dir-export-empty">{{ t('director.export.noDone') }}</div>
      <div class="dir-modal-actions">
        <button class="btn btn-ghost" @click="showExport = false">{{ t('common.cancel') }}</button>
        <button class="btn btn-primary" :disabled="exporting || !exportSelected.length" @click="startExport">{{ exporting ? t('director.export.submitting') : t('director.export.submit') }}</button>
      </div>
      <div v-if="latestExport?.status === 'completed'" class="dir-export-result">
        <span>{{ latestExport.exportType === 'selection' ? t('director.compose.exportLabel', { n: JSON.parse(latestExport.shotIds || '[]').length }) : t('director.export.done') }}</span>
        <div class="dir-export-result-actions">
          <button
            v-if="latestExport.videoUrl"
            class="btn btn-ghost btn-sm"
            @click="previewingExport = { video_url: latestExport.videoUrl }"
          >{{ t('director.export.play') }}</button>
          <button
            v-if="canShowExportInFolder"
            class="btn btn-ghost btn-sm"
            @click="showExportInFolder(latestExport)"
          >{{ t('director.export.openFolder') }}</button>
          <a :href="`/${latestExport.videoUrl}`" download="" class="btn btn-primary btn-sm">{{ t('director.export.download') }}</a>
        </div>
      </div>
      <div v-if="latestExport?.status === 'processing'" class="dir-export-progress"><span class="spin-sm" />{{ t('director.export.submitting') }}</div>
      <div v-else-if="latestExport?.status === 'failed'" class="dir-export-error">{{ latestExport.error || t('director.export.error') }}</div>
    </div>
  </div>
  <div
    v-if="previewingTake || previewingExport"
    class="dir-modal-overlay"
    @click.self="previewingTake = null, previewingExport = null;"
  >
    <div class="dir-preview-modal mat-float">
      <button class="dir-preview-close" @click="previewingTake = null, previewingExport = null;">
        <XIcon :size="16" />
      </button>
      <video
        :src="previewingTake ? `/${previewingTake.video_url}` : `/${previewingExport.video_url}`"
        class="dir-preview-video"
        controls=""
        autoplay=""
      />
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

.dir-tl-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.dir-input {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-1);
  font-family: var(--font-body);
  font-size: 13px;
  padding: 6px var(--sp-3);
  width: 100%;
}

.dir-input:focus {
  border-color: var(--border-focus);
  outline: none;
}

.dir-modal-overlay {
  align-items: center;
  background: var(--scrim);
  display: flex;
  inset: 0;
  justify-content: center;
  position: fixed;
  z-index: var(--z-menu);
}

.dir-modal {
  background: var(--mat-surface);
  border: none;
  border-radius: var(--mat-radius);
  box-shadow: var(--mat-highlight),var(--mat-elev-3);
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  max-width: 90vw;
  padding: var(--sp-6);
  width: min(540px,calc(100vw - 48px));
}

html.lite .dir-modal {
  background: var(--bg-1);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-xl);
}

.dir-export-modal {
  width: min(620px,calc(100vw - 48px));
}

.dir-modal-title {
  color: var(--text-1);
  font-family: var(--font-content);
  font-size: 16px;
  font-weight: 500;
}

.dir-modal-actions {
  display: flex;
  gap: var(--sp-2);
  justify-content: flex-end;
}

.dir-preview-modal {
  background: #000;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  max-height: 90vh;
  max-width: 90vw;
  overflow: hidden;
  position: relative;
}

.dir-preview-video {
  display: block;
  max-height: 80vh;
  max-width: 90vw;
}

.dir-preview-close {
  align-items: center;
  background: #0009;
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  height: 30px;
  justify-content: center;
  position: absolute;
  right: 8px;
  top: 8px;
  width: 30px;
  z-index: 10;
}

.dir-preview-close:hover {
  background: #000c;
}

.dir-export-select-all,
.dir-export-shots {
  display: flex;
  gap: var(--sp-2);
}

.dir-export-shots {
  flex-direction: column;
  max-height: 280px;
  overflow-y: auto;
}

.dir-export-shot-row {
  align-items: center;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  gap: var(--sp-3);
  padding: var(--sp-2);
}

.dir-export-shot-row:hover {
  background: var(--bg-hover);
}

.dir-export-check {
  cursor: pointer;
  flex-shrink: 0;
  height: 14px;
  width: 14px;
}

.dir-export-thumb {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  border-radius: 4px;
  flex-shrink: 0;
  overflow: hidden;
  width: 44px;
}

.dir-export-code {
  color: var(--text-1);
  font-size: 12px;
  font-weight: 600;
}

.dir-export-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: var(--sp-4) 0;
  text-align: center;
}

.dir-export-result {
  align-items: center;
  color: var(--state-done);
  display: flex;
  font-size: 13px;
  gap: var(--sp-3);
  justify-content: space-between;
}

.dir-export-result-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-2);
}

.dir-export-error {
  color: var(--error);
  font-size: 12px;
}

.dir-export-progress {
  color: var(--text-2);
  display: flex;
  font-size: 12px;
}

.btn,
.dir-export-progress {
  align-items: center;
  gap: var(--sp-2);
}

.btn {
  border: none;
  border-radius: var(--button-radius);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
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

.btn-primary {
  background: var(--action-primary);
  color: var(--action-primary-text);
}

.btn-primary:hover:not(:disabled) {
  background: var(--action-primary-hover);
}

.btn-ghost {
  background: none;
  color: var(--text-1);
}

.btn-ghost:hover:not(:disabled) {
  background: var(--bg-hover);
}

.btn-sm {
  font-size: 12px;
  height: var(--button-height-sm);
  padding: 0 12px;
}

.spin-sm {
  animation: spin .8s linear infinite;
  border: 1.5px solid var(--brand);
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  display: block;
  height: 10px;
  width: 10px;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
