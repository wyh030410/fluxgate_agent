import { nextTick, ref } from "vue";
import { useI18n } from "vue-i18n";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import { fn_Yn, fn_tc, fn_v2 } from "@/pages/director/lib/flowRules.js";
import { fn_b2 } from "@/pages/director/lib/flowNodes.js";

export function fn_directorSceneDeleteScene(arg) {
  const {
    scenes,
    projectId,
    activeSceneId,
    t,
    shots,
    buildNodes,
    getNewShotPayload,
    selectedShotId,
    fitView,
    selectedShot
  } = arg;
  async function addScene() {
    const title = `\u7B2C${scenes.value.length + 1}\u573A`;
    try {
      const scene = await directorAPI.createScene(projectId, {
        title
      });
      scenes.value.push(scene);
      activeSceneId.value = scene.id;
    } catch (error) {
      showError(error);
    }
  }
  const editingScene = ref(null);
  function startEditScene(arg2) {
    editingScene.value = {
      id: arg2.id,
      title: arg2.title
    };
  }
  async function saveSceneTitle() {
    if (!editingScene.value) return;
    const {
      id,
      title
    } = editingScene.value;
    if (title.trim()) try {
      await directorAPI.updateScene(id, {
        title: title.trim()
      });
      const index = scenes.value.findIndex(scene => scene.id === id);
      if (index >= 0) {
        scenes.value[index] = {
          ...scenes.value[index],
          title: title.trim()
        };
      }
    } catch (error) {
      showError(error);
    } finally {
      editingScene.value = null;
    }
  }
  const confirmDialog = ref(null);
  function handleConfirmDialogConfirm() {
    if (confirmDialog.value) {
      confirmDialog.value.onConfirm();
      confirmDialog.value = null;
    }
  }
  async function confirmDeleteScene(arg2) {
    confirmDialog.value = {
      title: t('director.scene.deleteScene'),
      message: t('director.scene.deleteConfirm', {
        title: arg2.title
      }),
      onConfirm: async () => {
        try {
          await directorAPI.deleteScene(arg2.id);
          scenes.value = scenes.value.filter(scene => scene.id !== arg2.id);
          shots.value = shots.value.filter(shot => shot.scene_id !== arg2.id);
          if (activeSceneId.value === arg2.id) {
            activeSceneId.value = scenes.value[0]?.id ?? null;
          }
          buildNodes();
        } catch (error) {
          showError(error);
        }
      }
    };
  }
  async function addShotToScene(value) {
    const value2 = shots.value.filter(shot => shot.scene_id === value),
      value3 = value2[value2.length - 1],
      pos_x = value3 ? (value3.pos_x ?? 100) + 160 : 60,
      pos_y = value3 ? value3.pos_y ?? 60 : 60;
    try {
      const shot = await directorAPI.createShot(value, getNewShotPayload({
        pos_x,
        pos_y
      }));
      shots.value.push(shot);
      selectedShotId.value = shot.id;
      activeSceneId.value = value;
      buildNodes();
      nextTick(() => fitView({
        padding: 0.2,
        duration: 400
      }));
    } catch (error) {
      showError(error);
    }
  }
  async function addContinuationShot(arg2) {
    const value = arg2 && typeof arg2 == 'object' && 'id' in arg2 ? arg2 : selectedShot.value;
    if (!value) return;
    const scene_id = value.scene_id,
      pos_x = (value.pos_x ?? 100) + 240,
      pos_y = value.pos_y ?? 100;
    try {
      const shot = await directorAPI.createShot(scene_id, getNewShotPayload({
        pos_x,
        pos_y,
        parent_shot_id: value.id
      }));
      shots.value.push(shot);
      selectedShotId.value = shot.id;
      activeSceneId.value = scene_id;
      buildNodes();
      nextTick(() => fitView({
        padding: 0.2,
        duration: 400
      }));
    } catch (error) {
      showError(error);
    }
  }
  function autoLayout() {
    const value = activeSceneId.value;
    if (!value) return;
    const shots2 = shots.value.filter(shot => shot.scene_id === value),
      nodes3 = arg.flowNodes.value.filter(flowNode => flowNode.scene_id === value),
      map = new Map();
    if (typeof document < 'u') for (const item of document.querySelectorAll('.dir-flow .vue-flow__node')) {
      if (item.dataset.id) {
        map.set(item.dataset.id, {
          width: item.offsetWidth,
          height: item.offsetHeight
        });
      }
    }
    const value2 = fn_b2({
      shots: shots2,
      nodes: nodes3,
      edges: arg.flowEdges.value,
      sizes: map
    });
    for (const item of shots2) {
      const value3 = value2.shots.get(item.id);
      if (value3) {
        item.pos_x = value3.x;
        item.pos_y = value3.y;
        directorAPI.updateShot(item.id, {
          pos_x: value3.x,
          pos_y: value3.y
        }).catch(() => {});
      }
    }
    for (const item of nodes3) {
      const value3 = value2.nodes.get(item.id);
      if (value3) {
        item.pos_x = value3.x;
        item.pos_y = value3.y;
        directorAPI.updateNode(item.id, {
          pos_x: value3.x,
          pos_y: value3.y
        }).catch(() => {});
      }
    }
    buildNodes();
    nextTick(() => fitView({
      padding: 0.2,
      duration: 400
    }));
  }
  function confirmDeleteShot(arg2) {
    confirmDialog.value = {
      title: t('director.shot.deleteShot'),
      message: t('director.shot.deleteConfirm', {
        code: arg2.code || `#${arg2.id}`
      }),
      onConfirm: async () => {
        try {
          await directorAPI.deleteShot(arg2.id);
          shots.value = shots.value.filter(shot => shot.id !== arg2.id);
          if (selectedShotId.value === arg2.id) {
            selectedShotId.value = null;
          }
          buildNodes();
        } catch (error) {
          showError(error);
        }
      }
    };
  }
  return {
    addScene,
    editingScene,
    startEditScene,
    saveSceneTitle,
    confirmDialog,
    onConfirmDialogConfirm: handleConfirmDialogConfirm,
    confirmDeleteScene,
    addShotToScene,
    addContinuationShot,
    autoLayout,
    confirmDeleteShot
  };
}

export function fn_targetNotShot(arg) {
  const {
    selectedShotIds,
    selectedShotId,
    nodes: nodes3,
    getSelectedNodes,
    shots,
    buildNodes,
    flowNodes,
    flowEdges,
    flowMutations,
    selectedFlowNodeId,
    projectId,
    t
  } = arg;
  function fn(arg2) {
    const value2 = fn_Yn(arg2);
    if (value2?.kind !== 'shot') return false;
    const value3 = shots.value.find(shot => shot.id === value2.id);
    return !!value3 && value3.media !== 'image';
  }
  function handleNodeClick({
    node: node3,
    event
  }) {
    const value2 = fn_Yn(node3.id);
    if (value2?.kind === 'node') {
      selectedShotIds.value = new Set();
      selectedFlowNodeId.value = value2.id;
      nodes3.value = nodes3.value.map(item => ({
        ...item,
        selected: item.id === node3.id
      }));
      return;
    }
    selectedFlowNodeId.value = null;
    const value3 = Number(node3.id);
    if ((event.ctrlKey || event.metaKey || event.shiftKey) && fn(node3.id)) {
      const set = new Set(selectedShotIds.value);
      if (set.size === 0 && selectedShotId.value != null && selectedShotId.value !== value3 && fn(String(selectedShotId.value)) && set.add(selectedShotId.value), set.has(value3) ? set.delete(value3) : set.add(value3), selectedShotIds.value = set, set.size > 1) {
        nodes3.value = nodes3.value.map(item => ({
          ...item,
          selected: set.has(Number(item.id))
        }));
        return;
      }
      if (set.size === 1) {
        const value4 = [...set][0];
        selectedShotId.value = value4;
        nodes3.value = nodes3.value.map(item => ({
          ...item,
          selected: item.id === String(value4)
        }));
      } else {
        selectedShotId.value = null;
        nodes3.value = nodes3.value.map(item => ({
          ...item,
          selected: false
        }));
      }
    } else {
      selectedShotIds.value = new Set();
      selectedShotId.value = value3;
      nodes3.value = nodes3.value.map(item => ({
        ...item,
        selected: item.id === node3.id
      }));
    }
  }
  function handleBoxSelectionEnd() {
    const value2 = getSelectedNodes.value;
    if (!value2.length) return;
    const value3 = value2.filter(item => fn(item.id)).map(item => Number(item.id)).filter(Boolean);
    if (!value3.length) return;
    const set = new Set(value3);
    if (selectedShotIds.value = set, set.size > 1) {
      nodes3.value = nodes3.value.map(item => ({
        ...item,
        selected: set.has(Number(item.id))
      }));
    } else if (set.size === 1) {
      const value4 = [...set][0];
      selectedShotId.value = value4;
      nodes3.value = nodes3.value.map(item => ({
        ...item,
        selected: item.id === String(value4)
      }));
    }
  }
  async function handleEdgeClick({
    edge
  }) {
    if (fn_tc(edge.id) !== null) return;
    const value2 = Number(edge.target);
    try {
      await directorAPI.updateShot(value2, {
        parent_shot_id: null,
        mode: 't2v'
      });
      const index = shots.value.findIndex(shot => shot.id === value2);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          parent_shot_id: null,
          mode: 't2v'
        };
      }
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  let nodeId = null,
    value = false;
  function handleConnectStart(arg2) {
    nodeId = arg2?.nodeId ?? null;
    value = false;
  }
  function handleConnectEnd(arg2) {
    const value2 = nodeId;
    if (nodeId = null, !value2 || value || !arg2 || typeof document > 'u') return;
    const value3 = 'changedTouches' in arg2 ? arg2.changedTouches[0] : arg2;
    if (!value3) return;
    const value4 = document.elementFromPoint(value3.clientX, value3.clientY)?.closest('.flow-node'),
      flowNodeId = value4?.dataset.flowNodeId;
    if (value4 && flowNodeId && `n${flowNodeId}` !== value2) {
      toast2.info(t('director.flow.refuse.target_not_shot'));
    }
  }
  async function handleConnect(arg2) {
    value = true;
    const value2 = fn_v2({
      source: arg2.source,
      target: arg2.target,
      shots: shots.value,
      nodes: flowNodes.value,
      edges: flowEdges.value
    });
    if (value2.kind === 'refused') {
      if (value2.reason !== 'self') {
        toast2.info(t(`director.flow.refuse.${value2.reason}`));
      }
      return;
    }
    if (value2.kind === 'edge') {
      try {
        const edge = await directorAPI.createEdge(projectId, {
          from_kind: value2.fromKind,
          from_id: value2.fromId,
          to_shot_id: value2.toShotId,
          role: value2.role
        });
        flowMutations.seq++;
        flowEdges.value = [...flowEdges.value, edge];
        buildNodes();
      } catch (error) {
        showError(error);
      }
      return;
    }
    const shotId = value2.shotId,
      parent_shot_id = value2.parentShotId;
    try {
      await directorAPI.updateShot(shotId, {
        parent_shot_id,
        mode: 'i2v'
      });
      const index = shots.value.findIndex(shot => shot.id === shotId);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          parent_shot_id,
          mode: 'i2v'
        };
      }
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  async function handleNodeDragStop({
    node: node3
  }) {
    const {
        x: pos_x,
        y: pos_y
      } = node3.position,
      value2 = fn_Yn(node3.id);
    if (value2?.kind === 'node') {
      const value5 = flowNodes.value.find(flowNode => flowNode.id === value2.id);
      if (!value5) return;
      value5.pos_x = pos_x;
      value5.pos_y = pos_y;
      try {
        await directorAPI.updateNode(value5.id, {
          pos_x,
          pos_y
        });
      } catch {}
      return;
    }
    const value3 = Number(node3.id),
      value4 = shots.value.find(shot => shot.id === value3);
    if (value4) {
      value4.pos_x = pos_x;
      value4.pos_y = pos_y;
      try {
        await directorAPI.updateShot(value3, {
          pos_x,
          pos_y
        });
      } catch {}
    }
  }
  return {
    onNodeClick: handleNodeClick,
    onBoxSelectionEnd: handleBoxSelectionEnd,
    onEdgeClick: handleEdgeClick,
    onConnect: handleConnect,
    onNodeDragStop: handleNodeDragStop,
    onConnectStart: handleConnectStart,
    onConnectEnd: handleConnectEnd
  };
}

export function fn_directorErrorGenerateFailed(arg, arg2) {
  const {
      t
    } = useI18n(),
    progressActiveCount = ref(0),
    progressActiveTakes = ref([]);
  let value = null,
    value2 = false;
  const previewingTake = ref(null);
  function previewVideo(value3) {
    previewingTake.value = value3;
  }
  function startProgressPoll() {
    if (!value) {
      fn();
    }
  }
  function markGenerationStarted() {
    value2 = true;
  }
  function stopProgressPoll() {
    if (value) {
      clearTimeout(value);
      value = null;
    }
  }
  function fn() {
    value = setTimeout(async () => {
      if (value = null, typeof document < 'u' && document.hidden) {
        fn();
        return;
      }
      try {
        const progress = await directorAPI.getProgress(arg);
        if (progressActiveCount.value = progress.active, progressActiveTakes.value = progress.takes, progress.active > 0) {
          value2 = true;
          await arg2();
          fn();
        } else if (value2) {
          value2 = false;
          await arg2();
          const value3 = progress.takes.filter(take => take.status === 'failed');
          if (value3.length > 0) {
            const error = value3.reduce((total, item) => item.id > total.id ? item : total).error;
            toast2.error(error ? `${t('director.error.generateFailed')}\uFF1A${error}` : t('director.error.generateFailed'));
          }
        }
      } catch {
        fn();
      }
    }, 4000);
  }
  return {
    progressActiveCount,
    progressActiveTakes,
    previewingTake,
    previewVideo,
    startProgressPoll,
    stopProgressPoll,
    markGenerationStarted
  };
}
