<script setup lang="ts">
import { ChevronDownIcon, Columns2Icon, GitBranchIcon, PlayIcon, PlusIcon } from "lucide-vue-next";
import { isRef, unref } from "vue";
import { toast2 } from "@/vendor/reka-ui.js";
import AssetPicker from "@/quick/asset-picker/AssetPicker.vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";
import { const_Ay, const_Hy, const__0, const_zoomWheel } from "@/vendor/vue-flow.js";
import DirectorAddMenu from "@/pages/director/DirectorAddMenu.vue";

const {
  activeSceneId,
  addContinuationShot,
  addShotToScene,
  autoLayout,
  canPlayCut,
  canvasNodes,
  clearCompose,
  composeEligibleShots,
  composing,
  edges,
  isMultiSelect,
  loadingProject,
  minimapNodeColor,
  nodeTypes,
  nodes: nodes3,
  onBoxSelectionEnd,
  onConnect,
  onEdgeClick,
  onNodeClick,
  onNodeDragStop,
  onShotContextMenu,
  openCutPreview,
  selectedShot,
  selectedShotIds,
  shots,
  startCompose,
  t,
  viewMode,
  buildNodes,
  edgeTypes,
  flowAssetPickerMounted,
  flowAssetPickerOpen,
  flowFileInput,
  onCanvasDragOver,
  onCanvasDrop,
  onConnectEnd,
  onConnectStart,
  onFlowAssetPicked,
  onFlowFileChange,
  onPaneContextMenu,
  openAddMenuAt,
  selectedFlowNodeId
} = useDirectorCtx();
function fn(arg) {
  const boundingClientRect = arg.currentTarget.getBoundingClientRect();
  openAddMenuAt(boundingClientRect.left, boundingClientRect.bottom + 4, null);
}
</script>

<template>
  <main class="dir-canvas-wrap" @dragover="onCanvasDragOver" @drop="onCanvasDrop" v-show="viewMode === 'canvas'">
    <div class="dir-canvas-toolbar">
      <button
        v-if="activeSceneId"
        class="btn btn-ghost btn-sm dir-canvas-tool-btn"
        @click="addShotToScene(activeSceneId)"
      ><PlusIcon :size="13" />{{ t('director.canvas.addShot') }}</button>
      <button
        v-if="activeSceneId"
        type="button"
        class="btn btn-ghost btn-sm dir-canvas-tool-btn dir-add-more-btn"
        :title="t('director.flow.add.title')"
        :aria-label="t('director.flow.add.title')"
        data-testid="flow-add-more"
        @click.stop="fn"
      >
        <ChevronDownIcon :size="13" />
      </button>
      <button
        v-if="selectedShot &amp;&amp; selectedShot.media !== 'image'"
        class="btn btn-ghost btn-sm dir-canvas-tool-btn"
        data-testid="dir-continue-shot"
        @click="addContinuationShot"
      ><GitBranchIcon :size="13" />{{ t('director.canvas.continueShot') }}</button>
      <button v-if="canvasNodes.length > 1" class="btn btn-ghost btn-sm dir-canvas-tool-btn" @click="autoLayout"><Columns2Icon :size="13" />{{ t('director.canvas.autoLayout') }}</button>
      <span
        class="dir-cut-btn-wrap"
        :title="canPlayCut ? '' : t('director.cut.noVideoHint')"
        @click="canPlayCut ? undefined : toast2.info(t('director.cut.noVideoHint'))"
      >
        <button
          type="button"
          class="btn btn-primary btn-sm dir-canvas-tool-btn"
          data-testid="canvas-preview-cut-btn"
          :disabled="!canPlayCut"
          @click.stop="openCutPreview()"
        ><PlayIcon :size="13" />{{ t('director.cut.previewAll') }}</button>
      </span>
    </div>
    <const_Ay
      v-model:nodes="nodes3"
      v-model:edges="edges"
      :node-types="nodeTypes"
      :edge-types="edgeTypes"
      :delete-key-code="null"
      :min-zoom="0.3"
      :max-zoom="2"
      :default-zoom="0.85"
      :connect-on-click="false"
      class="dir-flow"
      @node-click="onNodeClick"
      @node-context-menu="({ node: node3, event }) => { const value = shots.find(shot => shot.id === Number(node3.id)); if (value) { onShotContextMenu(value, event); } }"
      @edge-click="onEdgeClick"
      @connect="onConnect"
      @connect-start="onConnectStart"
      @connect-end="onConnectEnd"
      @node-drag-stop="onNodeDragStop"
      @pane-click="() => { if (isMultiSelect) { clearCompose(); } if (selectedFlowNodeId != null) { selectedFlowNodeId = null; buildNodes(); } }"
      @pane-context-menu="onPaneContextMenu"
      @selection-end="onBoxSelectionEnd"
    >
      <const_Hy pattern-color="var(--border)" :gap="20" :size="1" />
      <const__0 :show-interactive="false" />
      <const_zoomWheel :node-color="minimapNodeColor" :width="152" :height="92" class="dir-minimap" />
    </const_Ay>
    <Transition name="dir-compose-bar-fade">
      <div
        v-if="isMultiSelect &amp;&amp; viewMode === 'canvas'"
        class="dir-compose-bar"
        data-testid="dir-compose-bar"
      >
        <span class="dir-compose-count">{{ t('director.compose.bar', { n: selectedShotIds.size }) }}</span>
        <span v-if="composeEligibleShots.length < 2" class="dir-compose-hint">{{ t('director.compose.disabled') }}</span>
        <button
          class="btn btn-primary btn-sm"
          :disabled="composing || composeEligibleShots.length < 2"
          data-testid="dir-compose-btn"
          @click="startCompose"
        >{{ composing ? t('director.compose.composing') : t('director.compose.action') }}</button>
        <button class="btn btn-ghost btn-sm" @click="clearCompose">{{ t('director.compose.cancel') }}</button>
      </div>
    </Transition>
    <div v-if="canvasNodes.length === 0 &amp;&amp; !loadingProject" class="dir-canvas-empty">
      <p>{{ t('director.canvas.empty') }}</p>
      <button v-if="activeSceneId" class="btn btn-primary" @click="addShotToScene(activeSceneId)"><PlusIcon :size="14" />{{ t('director.canvas.addFirst') }}</button>
      <p v-else class="dir-canvas-empty-hint">{{ t('director.canvas.selectSceneFirst') }}</p>
    </div>
    <DirectorAddMenu />
    <input
      ref_key="flowFileInput"
      ref="flowFileInput"
      type="file"
      accept="image/*"
      multiple=""
      hidden=""
      data-testid="flow-file-input"
      @change="onFlowFileChange"
    >
    <AssetPicker
      v-if="flowAssetPickerMounted"
      v-model:open="flowAssetPickerOpen"
      :kinds="['people', 'clothing', 'pose']"
      :max="1"
      @confirm="onFlowAssetPicked"
    />
  </main>
</template>

<style scoped>
.dir-add-more-btn {
  margin-left: -4px;
  padding-left: 5px;
  padding-right: 5px;
}

.dir-canvas-wrap {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.dir-flow {
  background: var(--bg-0);
  height: 100%;
  width: 100%;
}

.dir-minimap {
  background: var(--bg-1) !important;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  padding: 0 !important;
}

.dir-minimap :deep(.vue-flow__minimap-svg) {
  background: var(--bg-2);
  display: block;
  height: 100%;
  width: 100%;
}

.dir-minimap :deep(.vue-flow__minimap-mask) {
  fill: var(--bg-0);
  fill-opacity: .65;
}

.dir-flow :deep(.vue-flow__controls) {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  box-shadow: none;
  margin: 12px;
  overflow: hidden;
}

.dir-flow :deep(.vue-flow__controls-button) {
  background: var(--bg-1);
  border-bottom: 1px solid var(--border);
  color: var(--text-1);
  fill: currentColor;
}

.dir-flow :deep(.vue-flow__controls-button:last-child) {
  border-bottom: none;
}

.dir-flow :deep(.vue-flow__controls-button:hover) {
  background: var(--bg-hover);
}

.dir-canvas-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  flex-direction: column;
  font-family: var(--font-content);
  font-size: 15px;
  gap: var(--sp-4);
  inset: 0;
  justify-content: center;
  pointer-events: none;
  position: absolute;
  z-index: 10;
}

.dir-canvas-empty .btn {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  pointer-events: all;
}

.dir-canvas-empty-hint {
  color: var(--text-3);
  font-size: 13px;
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
  font-size: 13px;
  height: var(--button-height-sm);
  padding: 0 12px;
}

.dir-canvas-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  left: 10px;
  position: absolute;
  top: 10px;
  z-index: 10;
}

.dir-canvas-tool-btn {
  align-items: center;
  box-shadow: var(--shadow-sm);
  display: flex;
  font-size: 13px;
  gap: 5px;
}

.dir-cut-btn-wrap {
  display: inline-flex;
}

.dir-compose-bar {
  align-items: center;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  bottom: 20px;
  box-shadow: var(--shadow-sm);
  display: flex;
  gap: var(--sp-2);
  height: 44px;
  left: 50%;
  padding: 0 var(--sp-3);
  position: absolute;
  transform: translate(-50%);
  z-index: 20;
}

.dir-compose-bar-fade-enter-active,
.dir-compose-bar-fade-leave-active {
  transition: opacity .15s,transform .15s;
}

html.lite .dir-compose-bar-fade-enter-active,
html.lite .dir-compose-bar-fade-leave-active {
  transition: none;
}

.dir-compose-bar-fade-enter-from,
.dir-compose-bar-fade-leave-to {
  opacity: 0;
  transform: translate(-50%) translateY(8px);
}

.dir-compose-count {
  color: var(--text-2);
  font-size: 13px;
  white-space: nowrap;
}

.dir-compose-hint {
  color: var(--text-3);
  font-size: 12px;
}
</style>
