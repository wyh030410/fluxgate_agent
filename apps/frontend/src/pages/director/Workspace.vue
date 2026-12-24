<script lang="ts">
import { computed, defineAsyncComponent, markRaw, onMounted, onUnmounted, provide, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { studioDesktop } from "@/shared/lib/theme.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import ShotContextMenu from "@/pages/director/ShotContextMenu.vue";
import CutPreview from "@/pages/director/CutPreview.vue";
import { const_cl, fn_es2 } from "@/pages/director/lib/directorDefaults.js";
import DirectorHeader from "@/pages/director/DirectorHeader.vue";
import DirectorScenes from "@/pages/director/DirectorScenes.vue";
import { fn_ze } from "@/vendor/vue-flow.js";
import DirectorCanvas from "@/pages/director/DirectorCanvas.vue";
import DirectorTimelineFull from "@/pages/director/DirectorTimelineFull.vue";
import DirectorTimelineDock from "@/pages/director/DirectorTimelineDock.vue";
import DirectorMultiPanel from "@/pages/director/DirectorMultiPanel.vue";
import DirectorShotPanel from "@/pages/director/DirectorShotPanel.vue";
import DirectorDialogs from "@/pages/director/DirectorDialogs.vue";
import ShotNode from "@/pages/director/ShotNode.vue";
import FlowTextNode from "@/pages/director/FlowTextNode.vue";
import FlowImageNode from "@/pages/director/FlowImageNode.vue";
import FlowRoleEdge from "@/pages/director/FlowRoleEdge.vue";
import { fn_aiConfigs } from "@/pages/director/lib/shotGeneration.js";
import { fn_uploadImage } from "@/pages/director/lib/shotReferences.js";
import { fn_w2 } from "@/pages/director/lib/flowNodes.js";
import { fn_directorSceneDeleteScene, fn_targetNotShot } from "@/pages/director/lib/flowEditing.js";
import { fn_directorCutNoVideoHint, fn_directorShotPromptRequired } from "@/pages/director/lib/shotActions.js";
import { fn_E2, fn_directorErrorExportFailed, fn_uploadImage2 } from "@/pages/director/lib/flowCanvas.js";

function fn_Jd(arg) {
  provide(const_cl, arg);
}
function fn_Rk(arg) {
  const {
      t
    } = useI18n(),
    route = useRoute(),
    projectId = Number(route.params.id),
    project = ref(null),
    scenes = ref([]),
    shots = ref([]),
    exports = ref([]),
    loadingProject = ref(false),
    activeSceneId = ref(null),
    selectedShotId = ref(null),
    selectedShotIds = ref(new Set()),
    selectedShot = computed(() => shots.value.find(shot => shot.id === selectedShotId.value) ?? null),
    isMultiSelect = computed(() => selectedShotIds.value.size >= 2),
    flowNodes = ref([]),
    flowEdges = ref([]),
    flowMutations = {
      seq: 0
    },
    selectedFlowNodeId = ref(null),
    videoShots = computed(() => shots.value.filter(shot => shot.media !== 'image')),
    nodeTypes = markRaw({
      shot: ShotNode,
      flowText: FlowTextNode,
      flowImage: FlowImageNode
    }),
    edgeTypes = markRaw({
      flowRole: FlowRoleEdge
    }),
    nodes3 = ref([]),
    edges = ref([]),
    canvasNodes = computed(() => nodes3.value),
    {
      fitView,
      getSelectedNodes,
      getSelectedEdges,
      setCenter,
      screenToFlowCoordinate
    } = fn_ze();
  return {
    t,
    route,
    projectId,
    project,
    scenes,
    shots,
    exports,
    loadingProject,
    activeSceneId,
    selectedShotId,
    selectedShotIds,
    selectedShot,
    isMultiSelect,
    nodeTypes,
    nodes: nodes3,
    edges,
    canvasNodes,
    fitView,
    getSelectedNodes,
    flowNodes,
    flowEdges,
    flowMutations,
    selectedFlowNodeId,
    videoShots,
    edgeTypes,
    getSelectedEdges,
    setCenter,
    screenToFlowCoordinate
  };
}
const width = 148;
const height = 120;
function fn_Jk2(arg) {
  const {
      selectedShotIds,
      activeSceneId,
      shots,
      projectId,
      nodes: nodes3,
      selectedShotId
    } = arg,
    composeOrderedShots = computed(() => {
      if (selectedShotIds.value.size < 2) return [];
      const value = activeSceneId.value,
        value2 = (value ? shots.value.filter(shot => shot.scene_id === value) : shots.value).filter(item => selectedShotIds.value.has(item.id) && item.media !== 'image').map(_shot => ({
          id: String(_shot.id),
          x: _shot.pos_x ?? 0,
          y: _shot.pos_y ?? 0,
          width,
          height,
          _shot
        }));
      return fn_es2(value2).map(item => item._shot);
    }),
    composeEligibleShots = computed(() => composeOrderedShots.value.filter(composeOrderedShot => composeOrderedShot.selected_take?.status === 'completed' && composeOrderedShot.selected_take.video_url));
  function composeBadge(arg2) {
    const index = composeEligibleShots.value.findIndex(composeEligibleShot => composeEligibleShot.id === arg2);
    return index >= 0 ? index + 1 : undefined;
  }
  const composing = ref(false);
  async function startCompose() {
    if (!(composing.value || composeEligibleShots.value.length < 2)) {
      composing.value = true;
      try {
        const value = composeEligibleShots.value.map(composeEligibleShot => composeEligibleShot.id),
          value2 = await directorAPI.composeShots(projectId, value);
        arg.pollCompose(value2.export_id);
      } catch (error) {
        showError(error);
        composing.value = false;
      }
    }
  }
  const previewingExport = ref(null),
    canShowExportInFolder = computed(() => !!studioDesktop()?.showItemInFolder);
  async function showExportInFolder(arg2) {
    const value = studioDesktop();
    if (value?.showItemInFolder) try {
      const {
        path
      } = await directorAPI.getExportFilePath(arg2.id);
      value.showItemInFolder(path);
    } catch (error) {
      showError(error);
    }
  }
  function clearCompose() {
    selectedShotIds.value = new Set();
    nodes3.value = nodes3.value.map(item => ({
      ...item,
      selected: item.id === String(selectedShotId.value)
    }));
  }
  function handleComposeKeydown(arg2) {
    if (arg2.key === 'Escape' && selectedShotIds.value.size >= 2) {
      clearCompose();
    }
  }
  return onMounted(() => window.addEventListener('keydown', handleComposeKeydown)), onUnmounted(() => window.removeEventListener('keydown', handleComposeKeydown)), {
    composeOrderedShots,
    composeEligibleShots,
    composeBadge,
    composing,
    startCompose,
    previewingExport,
    canShowExportInFolder,
    showExportInFolder,
    clearCompose,
    onComposeKeydown: handleComposeKeydown
  };
}
</script>

<script setup lang="ts">
const Value = defineAsyncComponent(() => import('@/stage3d/Stage3dPanel.vue'));
const value = {};
Object.assign(value, fn_Rk());
Object.assign(value, fn_Jk2(value));
Object.assign(value, fn_aiConfigs(value));
Object.assign(value, fn_uploadImage(value));
Object.assign(value, fn_w2(value));
Object.assign(value, fn_directorSceneDeleteScene(value));
Object.assign(value, fn_targetNotShot(value));
Object.assign(value, fn_directorShotPromptRequired(value));
Object.assign(value, fn_directorCutNoVideoHint(value));
Object.assign(value, fn_E2(value));
Object.assign(value, fn_directorErrorExportFailed(value));
Object.assign(value, fn_uploadImage2(value));
fn_Jd(value);
const {
  canPlayCutForShot,
  closeCutPreview,
  closeStagePanel,
  ctxMenu,
  cutPreviewStartShotId,
  cutPreviewThroughShotId,
  cutShotIds,
  descendantCount,
  exportStageReference,
  generateCount,
  onCtxActivate,
  onCtxContinue,
  onCtxDelete,
  onCtxDeleteCascade,
  onCtxDetach,
  onCtxDownload,
  onCtxDuplicate,
  onCtxGenerate,
  onCtxPlay,
  onCtxViewCutFrom,
  onCutPreviewAdopt,
  onPreviewPlayingShotChange,
  onStageChange,
  scenes,
  shots,
  showCutPreview,
  showExport,
  stagePanelAspect,
  stagePanelInitial,
  stagePanelShotId,
  viewMode,
  closeFlowStage,
  exportFlowStage,
  flowStageAspect,
  flowStageInitial,
  flowStageOpen,
  onFlowStageChange,
  previewingImage,
  videoShots
} = value;
</script>

<template>
  <div class="director-workspace">
    <DirectorHeader />
    <div class="dir-main-area" :class="{ 'timeline-view': viewMode === 'timeline' }">
      <div class="dir-stage-col">
        <div class="dir-body">
          <DirectorScenes />
          <DirectorCanvas />
          <DirectorTimelineFull />
        </div>
        <DirectorTimelineDock />
      </div>
      <DirectorMultiPanel />
      <DirectorShotPanel />
    </div>
    <DirectorDialogs />
    <ShotContextMenu
      v-if="ctxMenu"
      :shot="ctxMenu.shot"
      :x="ctxMenu.x"
      :y="ctxMenu.y"
      :visible="!!ctxMenu"
      :in-cut-path="cutShotIds.has(ctxMenu.shot.id)"
      :descendant-count="descendantCount(ctxMenu.shot.id)"
      :generate-count="generateCount"
      :can-play-cut="canPlayCutForShot(ctxMenu.shot.id)"
      @close="ctxMenu = null"
      @play="onCtxPlay"
      @continue="onCtxContinue"
      @generate="onCtxGenerate"
      @activate="onCtxActivate"
      @duplicate="onCtxDuplicate"
      @detach="onCtxDetach"
      @download="onCtxDownload"
      @delete="(arg, arg2) => arg2 ? onCtxDeleteCascade(arg) : onCtxDelete(arg)"
      @view-cut-from="onCtxViewCutFrom"
    />
    <div v-if="showCutPreview" class="dir-modal-overlay" @click.self="closeCutPreview">
      <CutPreview
        :shots="videoShots"
        :scenes="scenes"
        :through-shot-id="cutPreviewThroughShotId"
        :start-shot-id="cutPreviewStartShotId"
        @close="closeCutPreview"
        @playing-shot-change="onPreviewPlayingShotChange"
        @adopt="onCutPreviewAdopt"
        @export-combination="closeCutPreview(), showExport = true;"
      />
    </div>
    <Value
      v-if="stagePanelShotId !== null"
      :stage="stagePanelInitial"
      :aspect="stagePanelAspect"
      :export-handler="exportStageReference"
      @change="onStageChange"
      @close="closeStagePanel"
    />
    <Value
      v-if="flowStageOpen"
      :stage="flowStageInitial"
      :aspect="flowStageAspect"
      :export-handler="exportFlowStage"
      @change="onFlowStageChange"
      @close="closeFlowStage"
    />
    <div
      v-if="previewingImage"
      class="dir-modal-overlay dir-image-preview"
      data-testid="dir-image-preview"
      @click="previewingImage = null"
    >
      <img :src="`/${previewingImage.image_url}`" alt="" @click.stop>
    </div>
  </div>
</template>

<style scoped>
.dir-image-preview {
  cursor: zoom-out;
}

.dir-image-preview img {
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg,0 12px 40px rgba(0,0,0,.35));
  cursor: default;
  max-height: 86vh;
  max-width: 86vw;
}

.director-workspace {
  background: var(--bg-0);
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.dir-main-area {
  flex: 1;
}

.dir-main-area,
.dir-stage-col {
  display: flex;
  min-height: 0;
  overflow: hidden;
}

.dir-stage-col {
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.dir-body {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.dir-upload-label {
  align-items: center;
  cursor: pointer;
  display: inline-flex;
  gap: var(--sp-2);
}

.dir-upload-label.disabled {
  cursor: not-allowed;
  opacity: .5;
}

.dir-modal-overlay {
  background: var(--scrim);
  inset: 0;
  position: fixed;
  z-index: var(--z-menu);
}

.dir-modal-overlay,
.dir-tl-play-placeholder {
  align-items: center;
  display: flex;
  justify-content: center;
}

.dir-tl-play-placeholder {
  color: var(--text-3);
  flex-direction: column;
  gap: var(--sp-3);
  padding: 48px 80px;
}

.dir-tl-play-info {
  background: #00000080;
  color: #ffffffb3;
  display: flex;
  font-size: 13px;
  justify-content: space-between;
  padding: 8px 12px;
}

.dir-cut-preview-modal {
  background: var(--bg-1);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  max-width: 92vw;
  min-width: 480px;
  overflow: hidden;
  position: relative;
}
</style>
