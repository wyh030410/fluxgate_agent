<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, Trash2Icon } from "lucide-vue-next";
import { unref } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";
import DirectorShotInputs from "@/pages/director/DirectorShotInputs.vue";
import DirectorShotRefs from "@/pages/director/DirectorShotRefs.vue";
import DirectorShotPrompt from "@/pages/director/DirectorShotPrompt.vue";
import DirectorShotParams from "@/pages/director/DirectorShotParams.vue";
import DirectorShotTakes from "@/pages/director/DirectorShotTakes.vue";
import DirectorShotFooter from "@/pages/director/DirectorShotFooter.vue";

const {
  confirmDeleteShot,
  isMultiSelect,
  panelCollapsed,
  selectedShot,
  t,
  viewMode
} = useDirectorCtx();
</script>

<template>
  <aside
    v-if="selectedShot &amp;&amp; !isMultiSelect &amp;&amp; viewMode !== 'timeline'"
    class="dir-panel"
    :class="{ collapsed: panelCollapsed }"
  >
    <button
      class="dir-panel-toggle"
      :title="panelCollapsed ? t('director.scene.expandSidebar') : t('director.scene.collapseSidebar')"
      @click="panelCollapsed = !panelCollapsed"
    >
      <ChevronRightIcon v-if="!panelCollapsed" :size="13" />
      <ChevronLeftIcon v-else :size="13" />
    </button>
    <div v-if="!panelCollapsed" class="dir-panel-scroll">
      <div class="dir-panel-head">
        <span class="dir-panel-code">{{ selectedShot.code || '—' }}</span>
        <div class="dir-panel-actions">
          <button
            class="dir-icon-btn danger"
            :title="t('director.shot.deleteShot')"
            @click="confirmDeleteShot(selectedShot)"
          >
            <Trash2Icon :size="13" />
          </button>
        </div>
      </div>
      <DirectorShotInputs />
      <DirectorShotRefs />
      <DirectorShotPrompt />
      <DirectorShotParams />
      <DirectorShotTakes />
    </div>
    <DirectorShotFooter />
  </aside>
</template>

<style scoped>
.dir-panel {
  background: var(--bg-1);
  border-left: 1px solid var(--border);
  border-radius: 0;
  box-shadow: none;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-width: 300px;
  overflow: hidden;
  position: relative;
  transition: width .2s;
  width: 360px;
}

.dir-panel.collapsed {
  min-width: 28px;
  width: 28px;
}

.dir-panel-toggle {
  align-items: center;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-left: none;
  border-radius: 0 5px 5px 0;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  height: 36px;
  justify-content: center;
  left: 0;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  z-index: 2;
}

.dir-panel.collapsed .dir-panel-toggle {
  border-left: 1px solid var(--border);
  border-radius: 4px;
  left: 4px;
  width: 20px;
}

.dir-panel-toggle:hover {
  background: var(--bg-hover);
  color: var(--text-1);
}

.dir-panel-scroll {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--sp-3);
  min-height: 0;
  overflow-y: auto;
  padding: 10px var(--sp-4) var(--sp-4) 24px;
}

.dir-panel-head {
  align-items: center;
  display: flex;
  justify-content: space-between;
  min-height: var(--button-height-sm);
}

.dir-panel-code {
  color: var(--brand);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

.dir-panel-actions {
  display: flex;
  gap: 4px;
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

.timeline-view .dir-panel {
  display: none;
}
</style>
