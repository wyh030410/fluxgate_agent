<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-vue-next";
import { unref } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  activeSceneId,
  addScene,
  addShotToScene,
  confirmDeleteScene,
  sceneInProgressCount,
  sceneShotsCount,
  scenes,
  sidebarCollapsed,
  startEditScene,
  t
} = useDirectorCtx();
</script>

<template>
  <aside class="dir-sidebar" :class="{ collapsed: sidebarCollapsed }">
    <button
      class="dir-sidebar-toggle"
      :title="sidebarCollapsed ? t('director.scene.expandSidebar') : t('director.scene.collapseSidebar')"
      @click="sidebarCollapsed = !sidebarCollapsed"
    >
      <ChevronLeftIcon v-if="!sidebarCollapsed" :size="13" />
      <ChevronRightIcon v-else :size="13" />
    </button>
    <template v-if="!sidebarCollapsed">
      <div class="dir-sidebar-head">
        <button class="dir-add-scene-btn btn btn-ghost btn-sm" @click="addScene"><PlusIcon :size="14" />{{ t('director.scene.addScene') }}</button>
      </div>
      <div class="dir-scene-list">
        <div
          v-for="scene in scenes"
          :key="scene.id"
          class="dir-scene-item"
          :class="{ active: activeSceneId === scene.id }"
          @click="activeSceneId = scene.id"
        >
          <div class="dir-scene-item-row">
            <span class="dir-scene-title">{{ scene.title }}</span>
            <div class="dir-scene-actions">
              <button
                class="dir-icon-btn"
                :title="t('director.scene.addShot')"
                @click.stop="addShotToScene(scene.id)"
              >
                <PlusIcon :size="12" />
              </button>
              <button
                class="dir-icon-btn"
                :title="t('director.scene.editTitle')"
                @click.stop="startEditScene(scene)"
              >
                <PencilIcon :size="12" />
              </button>
              <button
                class="dir-icon-btn danger"
                :title="t('director.scene.deleteScene')"
                @click.stop="confirmDeleteScene(scene)"
              >
                <Trash2Icon :size="12" />
              </button>
            </div>
          </div>
          <div class="dir-scene-shots-count">{{ t('director.scene.shotsCount', { n: sceneShotsCount(scene.id).total }) }} <span v-if="sceneShotsCount(scene.id).done > 0" class="dir-scene-done-count">· {{ sceneShotsCount(scene.id).done }} {{ t('director.scene.doneSuffix') }}</span><span v-if="sceneInProgressCount(scene.id) > 0" class="dir-scene-progress-count">· {{ t('progress.inProgress', { n: sceneInProgressCount(scene.id) }) }}</span></div>
        </div>
        <div v-if="scenes.length === 0" class="dir-scene-empty">{{ t('director.canvas.empty') }}</div>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.dir-sidebar {
  background: var(--bg-1);
  border-radius: 0;
  border-right: 1px solid var(--border);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-width: 160px;
  overflow: hidden;
  position: relative;
  transition: width .2s;
  width: 204px;
}

.dir-sidebar.collapsed {
  min-width: 28px;
  width: 28px;
}

.dir-sidebar-toggle {
  align-items: center;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: 5px 0 0 5px;
  border-right: none;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  height: 36px;
  justify-content: center;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  z-index: 2;
}

.dir-sidebar.collapsed .dir-sidebar-toggle {
  border-radius: 4px;
  border-right: 1px solid var(--border);
  right: 4px;
  width: 20px;
}

.dir-sidebar-toggle:hover {
  background: var(--bg-hover);
  color: var(--text-1);
}

.dir-sidebar-head {
  flex-shrink: 0;
  padding: 10px 10px 6px;
}

.dir-add-scene-btn {
  align-items: center;
  border: 1px solid var(--border);
  display: flex;
  font-size: 13px;
  gap: 6px;
  justify-content: center;
  width: 100%;
}

.dir-scene-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  padding: var(--sp-2) var(--sp-2);
}

.dir-scene-item {
  border-radius: var(--radius-sm);
  cursor: pointer;
  padding: var(--sp-2) var(--sp-3);
  transition: background .12s;
}

.dir-scene-item:hover {
  background: var(--bg-hover);
}

.dir-scene-item.active {
  background: var(--brand-bg);
}

.dir-scene-item-row {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
}

.dir-scene-title {
  color: var(--text-1);
  flex: 1;
  font-family: var(--font-content);
  font-size: 14.5px;
  font-weight: 400;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-scene-item.active .dir-scene-title {
  font-weight: 500;
}

.dir-scene-actions {
  display: none;
  flex-shrink: 0;
  gap: 1px;
}

.dir-scene-item:hover .dir-scene-actions {
  display: flex;
}

.dir-scene-shots-count {
  color: var(--text-3);
  font-size: 12px;
  margin-top: 1px;
}

.dir-scene-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: var(--sp-6) var(--sp-4);
  text-align: center;
}

.dir-canvas-empty .btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  pointer-events: all;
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

.dir-scene-done-count {
  color: var(--state-done);
  font-size: 12px;
}

.dir-scene-progress-count {
  color: var(--brand);
  font-size: 12px;
}
</style>
