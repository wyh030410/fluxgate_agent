<script setup lang="ts">
import { ArrowLeftIcon, DownloadIcon, FilmIcon, LayoutGridIcon } from "lucide-vue-next";
import { isRef, unref } from "vue";
import { fn_wE } from "@/vendor/nuxt.js";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  editTitleValue,
  editingTitle,
  exporting,
  hasDoneShots,
  project,
  saveTitle,
  showExport,
  startEditTitle,
  t,
  viewMode
} = useDirectorCtx();
</script>

<template>
  <header class="dir-head app-drag">
    <button class="dir-back-btn app-no-drag" :title="t('director.head.back')" @click="fn_wE('/')">
      <ArrowLeftIcon :size="16" />
    </button>
    <div class="dir-title-wrap app-drag">
      <template v-if="project">
        <input
          v-if="editingTitle"
          v-model="editTitleValue"
          class="dir-title-input app-no-drag"
          @blur="saveTitle"
          @keyup.enter="saveTitle"
          v-on:keyup.escape="editingTitle = false"
        >
        <h1
          v-else
          class="dir-title dir-title-editable app-no-drag"
          :title="t('director.head.renameTitle')"
          @click="startEditTitle"
        >{{ project.title }}</h1>
      </template>
      <span v-else class="sk-bar app-no-drag" style="width:160px;height:18px" />
    </div>
    <div class="dir-view-seg mat-seg app-no-drag">
      <button class="dir-view-btn" :class="{ active: viewMode === 'canvas' }" @click="viewMode = 'canvas'"><LayoutGridIcon :size="13" />{{ t('director.head.viewCanvas') }}</button>
      <button class="dir-view-btn" :class="{ active: viewMode === 'timeline' }" @click="viewMode = 'timeline'"><FilmIcon :size="13" />{{ t('director.head.viewTimeline') }}</button>
    </div>
    <div class="dir-head-actions app-no-drag">
      <button
        class="btn btn-primary dir-export-btn"
        :disabled="exporting || !hasDoneShots"
        :title="hasDoneShots ? '' : t('director.export.noDone')"
        @click="showExport = true"
      ><DownloadIcon :size="14" /> {{ exporting ? t('director.head.exporting') : t('director.head.export') }}</button>
    </div>
  </header>
</template>

<style scoped>
.dir-head {
  background: var(--bg-1);
  border-bottom: 1px solid var(--border);
  box-shadow: none;
  gap: var(--sp-3);
  height: var(--titlebar-h,48px);
  min-height: var(--titlebar-h,48px);
  padding-left: calc(var(--sp-4) + max(0px,var(--titlebar-controls-left, 0px) - var(--sh-sidebar-collapsed-w, 52px)));
  padding-right: calc(var(--sp-4) + var(--titlebar-controls-w, 0px));
  position: relative;
  z-index: 10;
}

.dir-back-btn,
.dir-head {
  align-items: center;
  display: flex;
  flex-shrink: 0;
}

.dir-back-btn {
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--text-2);
  cursor: pointer;
  height: 30px;
  justify-content: center;
  width: 30px;
}

.dir-back-btn:hover {
  background: var(--bg-hover);
  color: var(--text-1);
}

.dir-title-wrap {
  align-items: center;
  display: flex;
  flex: 1;
  min-width: 0;
}

.dir-title {
  color: var(--text-1);
  flex: 0 1 auto;
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.35;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-head-actions {
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-2);
}

.dir-export-btn {
  font-size: 13px;
}

.dir-canvas-empty .btn,
.dir-export-btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
}

.dir-canvas-empty .btn {
  pointer-events: all;
}

.btn {
  align-items: center;
  border: none;
  border-radius: var(--button-radius);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body);
  font-size: 13px;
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

.btn-primary {
  background: var(--action-primary);
  color: var(--action-primary-text);
}

.btn-primary:hover:not(:disabled) {
  background: var(--action-primary-hover);
}

.sk-bar {
  animation: sk-pulse 1.4s ease-in-out infinite;
  background: var(--bg-3);
  border-radius: 4px;
  display: inline-block;
}

@media (prefers-reduced-motion:reduce) {
  .sk-bar {
    animation: none;
  }
}

.dir-view-seg {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px;
}

.dir-view-btn {
  align-items: center;
  background: none;
  border: none;
  border-radius: 4px;
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font-size: 12px;
  font-weight: 500;
  gap: 5px;
  padding: 3px 10px;
  transition: background .12s,color .12s;
  white-space: nowrap;
}

.dir-view-btn.active {
  background: var(--bg-1);
  box-shadow: 0 1px 3px #00000014;
  color: var(--brand);
}

.dir-title-editable {
  cursor: text;
}

.dir-title-editable:hover {
  -webkit-text-decoration: underline dotted;
  text-decoration: underline dotted;
}

.dir-title-input {
  background: var(--bg-input);
  border: 1px solid var(--border-focus);
  border-radius: var(--radius-sm);
  color: var(--text-1);
  flex: 0 1 auto;
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 500;
  max-width: 420px;
  min-width: 160px;
  padding: 2px 8px;
}

.dir-title-input:focus {
  outline: none;
}

@keyframes sk-pulse {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 1;
  }
}
</style>
