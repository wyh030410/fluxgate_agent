import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import { uploadFile } from "@/shared/lib/api.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_qS } from "@/shared/lib/modelSettings.js";
import { fn_LQ, fn_VS, useModelSettings } from "@/shared/lib/providerIcons.js";
import { const_assetsLibraries } from "@/shared/lib/presetOptions.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import { fn_h, fn_x } from "@/quick/capabilities/lib/mediaParams.js";
import { fn_io } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import { fn_ai } from "@/quick/asset-picker/lib/stage3dSource.js";
import { fn_Ko } from "@/pages/director/lib/taskProgress.js";
import { fn_Uu2, fn_kr2 } from "@/pages/director/lib/directorDefaults.js";
import { NODE_SIZES } from "@/pages/director/lib/shotReferences.js";
import { fn_Er2, fn_m2, fn_tc } from "@/pages/director/lib/flowRules.js";
import { fn__2 } from "@/pages/director/lib/flowNodes.js";

export function fn_E2(arg) {
  const {
    selectedShot,
    reloadProject,
    shots,
    scenes,
    selectedShotId,
    viewMode,
    activeSceneId,
    nodes: nodes3,
    fitView,
    projectId
  } = arg;
  async function selectTake(arg2) {
    if (selectedShot.value) try {
      await directorAPI.selectTake(selectedShot.value.id, arg2.id);
      await reloadProject();
    } catch (error) {
      showError(error);
    }
  }
  async function deleteTake(arg2) {
    try {
      await directorAPI.deleteTake(arg2.id);
      await reloadProject();
    } catch (error) {
      showError(error);
    }
  }
  const doneShots = computed(() => arg.videoShots.value.filter(videoShot => videoShot.selected_take?.status === 'completed')),
    cutShotIds = computed(() => new Set(fn_Ko(arg.videoShots.value.map(videoShot => ({
      id: videoShot.id,
      scene_id: videoShot.scene_id,
      sort_order: videoShot.sort_order ?? 0,
      deleted_at: videoShot.deleted_at ?? null,
      parent_shot_id: videoShot.parent_shot_id ?? null,
      variant_of: videoShot.variant_of ?? null,
      variant_index: videoShot.variant_index ?? 0,
      is_active: videoShot.is_active ?? 1
    })), scenes.value.map(scene => ({
      id: scene.id,
      sort_order: scene.sort_order ?? 0
    }))))),
    timelineShots = computed(() => {
      const value = fn_Ko(arg.videoShots.value.map(videoShot => ({
          id: videoShot.id,
          scene_id: videoShot.scene_id,
          sort_order: videoShot.sort_order ?? 0,
          deleted_at: videoShot.deleted_at ?? null,
          parent_shot_id: videoShot.parent_shot_id ?? null,
          variant_of: videoShot.variant_of ?? null,
          variant_index: videoShot.variant_index ?? 0,
          is_active: videoShot.is_active ?? 1
        })), scenes.value.map(scene => ({
          id: scene.id,
          sort_order: scene.sort_order ?? 0
        }))),
        map = new Map(shots.value.map(shot => [shot.id, shot]));
      return value.map(item => map.get(item)).filter(Boolean);
    }),
    totalDuration = computed(() => Number(fn_kr2(fn_Uu2(timelineShots.value, 5))));
  function handleTimelineClick(arg2) {
    selectedShotId.value = arg2.id;
    if (viewMode.value === 'canvas') {
      if (activeSceneId.value !== arg2.scene_id) {
        activeSceneId.value = arg2.scene_id;
      }
      nextTick(() => {
        const value = nodes3.value.find(item => item.id === String(arg2.id));
        if (value) {
          nodes3.value = nodes3.value.map(item => ({
            ...item,
            selected: item.id === String(arg2.id)
          }));
          fitView({
            nodes: [value],
            padding: 0.4,
            duration: 300
          });
        } else {
          fitView({
            padding: 0.2,
            duration: 300
          });
        }
      });
    }
  }
  const tlDraggingId = ref(null),
    tlDragOverId = ref(null);
  function handleTlDragStart(arg2, arg3) {
    tlDraggingId.value = arg2.id;
    if (arg3.dataTransfer) {
      arg3.dataTransfer.effectAllowed = 'move';
      arg3.dataTransfer.setData('text/plain', String(arg2.id));
    }
  }
  function handleTlDragOver(arg2) {
    if (arg2.dataTransfer) {
      arg2.dataTransfer.dropEffect = 'move';
    }
  }
  async function handleTlDrop(arg2) {
    const value = tlDraggingId.value;
    if (!value || value === arg2.id) {
      tlDraggingId.value = null;
      tlDragOverId.value = null;
      return;
    }
    const list = [...timelineShots.value],
      index = list.findIndex(item => item.id === value),
      index2 = list.findIndex(item => item.id === arg2.id);
    if (index < 0 || index2 < 0) {
      tlDraggingId.value = null;
      tlDragOverId.value = null;
      return;
    }
    const [value2] = list.splice(index, 1);
    list.splice(index2, 0, value2);
    shots.value = [...shots.value.filter(shot => !list.find(item => item.id === shot.id)), ...list];
    shots.value.sort((value3, value4) => {
      const index3 = list.findIndex(item => item.id === value3.id),
        index4 = list.findIndex(item => item.id === value4.id);
      return index3 === -1 && index4 === -1 ? 0 : index3 === -1 ? 1 : index4 === -1 ? -1 : index3 - index4;
    });
    tlDraggingId.value = null;
    tlDragOverId.value = null;
    try {
      await directorAPI.updateTimeline(projectId, {
        shot_ids: list.map(item => item.id)
      });
    } catch (error) {
      showError(error);
    }
  }
  return {
    selectTake,
    deleteTake,
    doneShots,
    cutShotIds,
    timelineShots,
    totalDuration,
    onTimelineClick: handleTimelineClick,
    tlDraggingId,
    tlDragOverId,
    onTlDragStart: handleTlDragStart,
    onTlDragOver: handleTlDragOver,
    onTlDrop: handleTlDrop
  };
}

export function fn_directorErrorExportFailed(arg) {
  const {
      exports,
      doneShots,
      projectId,
      t,
      composing,
      shots
    } = arg,
    showExport = ref(false),
    exporting = ref(false),
    exportSelected = ref([]),
    latestExport = computed(() => exports.value[0] ?? null),
    hasDoneShots = computed(() => doneShots.value.length > 0);
  watch(showExport, arg2 => {
    if (arg2) {
      exportSelected.value = doneShots.value.map(doneShot => doneShot.id);
    }
  });
  function exportSelectAll() {
    exportSelected.value = doneShots.value.map(doneShot => doneShot.id);
  }
  function exportSelectNone() {
    exportSelected.value = [];
  }
  async function startExport() {
    if (!(!exportSelected.value.length || exporting.value)) {
      exporting.value = true;
      try {
        const value = await directorAPI.exportProject(projectId, {
          shot_ids: exportSelected.value
        });
        pollExport(value.export_id);
      } catch (error) {
        showError(error);
        exporting.value = false;
      }
    }
  }
  function pollExport(arg2, arg3 = 0) {
    if (arg3 > 60) {
      exporting.value = false;
      return;
    }
    setTimeout(async () => {
      try {
        const project = await directorAPI.getProject(projectId);
        exports.value = project.exports;
        const value = project.exports.find(exportValue => exportValue.id === arg2);
        if (!value || value.status === 'processing') {
          pollExport(arg2, arg3 + 1);
        } else {
          exporting.value = false;
          if (value.status === 'failed') {
            toast2.error(value.error || t('director.error.exportFailed'));
          }
        }
      } catch {
        pollExport(arg2, arg3 + 1);
      }
    }, 2000);
  }
  function pollCompose(arg2, arg3 = 0) {
    if (arg3 > 60) {
      composing.value = false;
      return;
    }
    setTimeout(async () => {
      try {
        const project = await directorAPI.getProject(projectId);
        exports.value = project.exports;
        const value = project.exports.find(exportValue => exportValue.id === arg2);
        if (!value || value.status === 'processing') {
          pollCompose(arg2, arg3 + 1);
        } else {
          composing.value = false;
          if (value.status === 'failed') {
            toast2.error(value.error || t('director.error.exportFailed'));
          }
        }
      } catch {
        pollCompose(arg2, arg3 + 1);
      }
    }, 2000);
  }
  function sceneShotsCount(arg2) {
    const value = shots.value.filter(shot => shot.scene_id === arg2 && shot.media !== 'image'),
      value2 = value.filter(item => item.selected_take?.status === 'completed');
    return {
      total: value.length,
      done: value2.length
    };
  }
  function sceneInProgressCount(arg2) {
    return shots.value.filter(shot => shot.scene_id === arg2 && shot.takes?.some(arg3 => arg3.status === 'processing' || arg3.status === 'pending')).length;
  }
  function fmtTime(arg2) {
    const date = new Date(arg2);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
  function minimapNodeColor(arg2) {
    const value = shots.value.find(shot => shot.id === Number(arg2.id));
    if (!value) return 'var(--bg-3)';
    const status = value.selected_take?.status;
    return status === 'completed' ? 'var(--state-done)' : status === 'processing' ? 'var(--brand)' : status === 'failed' ? 'var(--error)' : 'var(--bg-3)';
  }
  return {
    showExport,
    exporting,
    exportSelected,
    latestExport,
    hasDoneShots,
    exportSelectAll,
    exportSelectNone,
    startExport,
    pollExport,
    pollCompose,
    sceneShotsCount,
    sceneInProgressCount,
    fmtTime,
    minimapNodeColor
  };
}

export function fn_uploadImage2(arg) {
  const {
      t,
      projectId,
      project,
      shots,
      scenes,
      flowNodes,
      flowEdges,
      flowMutations,
      selectedFlowNodeId,
      activeSceneId,
      selectedShot,
      selectedShotId,
      selectedShotIds,
      buildNodes,
      nodes: nodes3,
      getSelectedEdges,
      setCenter,
      screenToFlowCoordinate,
      editConfigId,
      editModel,
      viewMode,
      resolveModelForGenerate,
      confirmDialog
    } = arg,
    {
      options
    } = fn_qS(),
    {
      effectiveOption
    } = useModelSettings();
  function fn(arg2, arg3, arg4) {
    const value7 = options.value[arg2] ?? [];
    if (arg3 == null) return effectiveOption(arg2);
    const value8 = value7.filter(item => item.config_id === arg3);
    return (arg4 ? value8.find(item => item.model === arg4) : undefined) ?? value8[0] ?? effectiveOption(arg2);
  }
  function sendCapsForShot(arg2) {
    if (arg2.media === 'image') return {
      maxRefs: fn_h(fn('image', arg2.config_id, arg2.model)?.image_capabilities).max_refs,
      referenceImages: true,
      lastFrame: false
    };
    const value7 = arg2.id === selectedShotId.value ? resolveModelForGenerate(editConfigId.value, editModel.value) : {
        config_id: arg2.config_id,
        model: arg2.model
      },
      value8 = fn_x(fn('video', value7.config_id, value7.model)?.video_capabilities);
    return {
      maxRefs: value8.max_refs,
      referenceImages: value8.reference_images,
      lastFrame: value8.last_frame === true
    };
  }
  const imageOptions = computed(() => options.value.image ?? []),
    hasImageConfig = computed(() => imageOptions.value.length > 0),
    selectedIsImageShot = computed(() => selectedShot.value?.media === 'image'),
    imageShotOption = computed(() => {
      const value7 = selectedShot.value;
      return !value7 || value7.media !== 'image' ? null : fn('image', value7.config_id, value7.model);
    }),
    imageShotCaps = computed(() => fn_h(imageShotOption.value?.image_capabilities)),
    imageShotMaxCount = computed(() => imageShotCaps.value.max_count),
    imageShotCustomSelected = computed(() => {
      const value7 = selectedShot.value;
      if (!value7 || value7.media !== 'image' || value7.config_id == null) return null;
      const value8 = imageOptions.value.find(imageOption => imageOption.config_id === value7.config_id && (!value7.model || imageOption.model === value7.model));
      return value8 ? {
        config_id: value8.config_id,
        model: value8.model
      } : null;
    }),
    imageShotModelLabel = computed(() => {
      const value7 = imageShotOption.value;
      return value7 ? fn_VS(value7.model, 18) : t('director.shot.configDefault');
    }),
    imageShotModelIcon = computed(() => {
      const value7 = imageShotOption.value;
      return value7 ? fn_LQ(value7.provider, value7.model, value7.name, value7.platform) : undefined;
    }),
    imageDefaultLabel = computed(() => {
      const value7 = effectiveOption('image');
      return value7 ? [value7.name, value7.model].filter(Boolean).join(' · ') : '';
    }),
    imageModelBtnRef = ref(null),
    imageModelPopoverOpen = ref(false);
  function handleImageModelBtnClick() {
    if (!hasImageConfig.value) {
      openSettings('models', imageModelBtnRef.value);
      return;
    }
    imageModelPopoverOpen.value = !imageModelPopoverOpen.value;
  }
  async function handleSelectImageShotOption(arg2) {
    await arg.saveShotFields({
      config_id: arg2 ? arg2.config_id : null,
      model: arg2 ? arg2.model : null
    });
  }
  const imageShotResolution = computed(() => {
      const value7 = imageShotCaps.value,
        image_resolution = selectedShot.value?.image_resolution;
      return image_resolution && value7.resolutions.includes(image_resolution) ? image_resolution : value7.default_resolution;
    }),
    imageShotQuality = computed(() => {
      const value7 = imageShotCaps.value,
        image_quality = selectedShot.value?.image_quality;
      return image_quality && value7.qualities.includes(image_quality) ? image_quality : value7.default_quality;
    }),
    selectedSendPlan = computed(() => {
      const value7 = selectedShot.value;
      return value7 ? fn__2(value7, shots.value, flowNodes.value, flowEdges.value, sendCapsForShot(value7)) : null;
    }),
    shotInputItems = computed(() => (selectedSendPlan.value?.items ?? []).filter(item => item.origin !== 'panel')),
    panelDroppedCount = computed(() => (selectedSendPlan.value?.dropped ?? []).filter(item => item.origin === 'panel' && item.skip !== 'reference_needs_first_frame').length),
    panelRefsNeedFirstFrame = computed(() => (selectedSendPlan.value?.dropped ?? []).some(item => item.origin === 'panel' && item.skip === 'reference_needs_first_frame')),
    panelFirstFrameIndex = computed(() => {
      const value7 = (selectedSendPlan.value?.items ?? []).find(item => item.origin === 'panel' && item.sent && item.upstream === 'first_frame'),
        value8 = value7 ? /^panel:(\d+)$/.exec(value7.key) : null;
      return value8 ? Number(value8[1]) : -1;
    });
  function fn2(arg2) {
    const value7 = /^(node|shot|parent):(\d+)$/.exec(arg2.key);
    return value7 ? value7[1] === 'node' ? fn_Er2(Number(value7[2])) : value7[2] : null;
  }
  function focusInput(arg2) {
    const value7 = fn2(arg2);
    if (!value7) return;
    const value8 = nodes3.value.find(item => item.id === value7);
    if (!value8) return;
    const value9 = value7.startsWith('n') ? NODE_SIZES.image : NODE_SIZES.shot;
    setCenter(value8.position.x + value9.width / 2, value8.position.y + value9.height / 2, {
      zoom: 1,
      duration: 300
    });
    focusedCanvasId.value = value7;
    if (value) {
      clearTimeout(value);
    }
    value = setTimeout(() => {
      focusedCanvasId.value = null;
    }, 1600);
  }
  const focusedCanvasId = ref(null);
  let value = null;
  const previewingImage = ref(null);
  function reportDroppedInputs(arg2) {
    if (!arg2?.length) return;
    const value7 = arg2.map(item => item.label || t(item.role === 'stage' ? 'director.flow.inputs.stageRef' : 'director.flow.inputs.panelRef')),
      value8 = t('director.flow.inputs.droppedToast', {
        n: arg2.length,
        list: value7.join('、')
      }),
      value9 = arg2.some(item => item.reason === 'reference_needs_first_frame');
    toast2.warning(value9 ? `${value8}\uFF08${t('director.flow.inputs.skip.reference_needs_first_frame')}\uFF09` : value8, {
      duration: 8000
    });
  }
  function fn3() {
    const value7 = typeof document < 'u' ? document.querySelector('.dir-flow') : null;
    if (!value7) return null;
    const boundingClientRect = value7.getBoundingClientRect(),
      value8 = screenToFlowCoordinate({
        x: boundingClientRect.left,
        y: boundingClientRect.top
      }),
      value9 = screenToFlowCoordinate({
        x: boundingClientRect.right,
        y: boundingClientRect.bottom
      });
    return {
      x1: value8.x,
      y1: value8.y,
      x2: value9.x,
      y2: value9.y
    };
  }
  function fn4(arg2) {
    const value7 = arg2.id.startsWith('n') ? {
      width: 180,
      height: 150
    } : NODE_SIZES.shot;
    return {
      x: arg2.position.x,
      y: arg2.position.y,
      ...value7
    };
  }
  function fn5(arg2, arg3) {
    const value7 = nodes3.value.map(item => fn4(item)),
      fn16 = (arg4, arg5) => !value7.some(item => arg4 < item.x + item.width + 24 && arg4 + arg3.width + 24 > item.x && arg5 < item.y + item.height + 24 && arg5 + arg3.height + 24 > item.y);
    if (fn16(arg2.x, arg2.y)) return {
      x: Math.round(arg2.x),
      y: Math.round(arg2.y)
    };
    const value8 = fn3(),
      fn17 = (arg4, arg5) => !value8 || arg4 >= value8.x1 + 8 && arg5 >= value8.y1 + 56 && arg4 + arg3.width <= value8.x2 - 8 && arg5 + arg3.height + 40 <= value8.y2 - 8;
    for (const item of [true, false]) for (let count = 1; count <= 14; count++) {
      const list = [];
      for (let value10 = -count; value10 <= count; value10++) for (let value11 = -count; value11 <= count; value11++) {
        if (Math.max(Math.abs(value10), Math.abs(value11)) === count) {
          list.push({
            x: arg2.x + value10 * 40,
            y: arg2.y + value11 * 40
          });
        }
      }
      list.sort((value10, value11) => Math.hypot(value10.x - arg2.x, value10.y - arg2.y) - Math.hypot(value11.x - arg2.x, value11.y - arg2.y) || value10.y - value11.y || value10.x - value11.x);
      const value9 = list.find(item2 => fn16(item2.x, item2.y) && (!item || fn17(item2.x, item2.y)));
      if (value9) return {
        x: Math.round(value9.x),
        y: Math.round(value9.y)
      };
    }
    return {
      x: Math.round(arg2.x + 28),
      y: Math.round(arg2.y + 28)
    };
  }
  function fn6(arg2, arg3 = NODE_SIZES.image) {
    if (arg2) return fn5(arg2, arg3);
    const value7 = fn3();
    return fn5(value7 ? {
      x: (value7.x1 + value7.x2) / 2 - arg3.width / 2,
      y: (value7.y1 + value7.y2) / 2 - arg3.height / 2
    } : {
      x: 100,
      y: 100
    }, arg3);
  }
  function fn7(value7) {
    selectedShotIds.value = new Set();
    selectedFlowNodeId.value = value7;
    buildNodes();
  }
  async function fn8(arg2, arg3) {
    const value7 = activeSceneId.value;
    if (!value7) return null;
    const value8 = fn6(arg3, arg2.kind === 'text' ? NODE_SIZES.text : NODE_SIZES.image);
    try {
      const node3 = await directorAPI.createNode(value7, {
        ...arg2,
        pos_x: value8.x,
        pos_y: value8.y
      });
      return flowNodes.value = [...flowNodes.value, node3], fn7(node3.id), node3;
    } catch (error) {
      return showError(error), null;
    }
  }
  const editingTextNodeId = ref(null);
  async function addTextNode(arg2) {
    const value7 = await fn8({
      kind: 'text',
      text: ''
    }, arg2);
    if (value7) {
      editingTextNodeId.value = value7.id;
    }
  }
  async function addImageShot(arg2) {
    const value7 = activeSceneId.value;
    if (!value7) return;
    const value8 = fn6(arg2, NODE_SIZES.shot);
    try {
      const shot = await directorAPI.createShot(value7, {
        media: 'image',
        pos_x: value8.x,
        pos_y: value8.y,
        ratio: project.value?.aspect_ratio || '16:9'
      });
      shots.value.push(shot);
      selectedFlowNodeId.value = null;
      selectedShotIds.value = new Set();
      selectedShotId.value = shot.id;
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  async function fn9(arg2) {
    try {
      const value7 = await createImageBitmap(arg2),
        value8 = {
          width: value7.width,
          height: value7.height
        };
      return value7.close?.(), value8;
    } catch {
      return {};
    }
  }
  const uploadingFlowImage = ref(false);
  async function addImageNodesFromFiles(arg2, origin, arg3) {
    const value7 = arg2.filter(item => item.type.startsWith('image/'));
    if (!(!value7.length || uploadingFlowImage.value)) {
      uploadingFlowImage.value = true;
      try {
        let count = 0;
        for (const item of value7) {
          const value8 = await uploadFile('/upload/image', item),
            image_url = typeof value8 == 'string' ? value8 : value8.url ?? value8.path ?? '';
          if (!image_url) continue;
          const value9 = await fn9(item),
            value10 = item.name.replace(/\.[^.]+$/, '').slice(0, 40);
          await fn8({
            kind: 'image',
            image_url,
            title: /^(image|blob|clipboard)$/i.test(value10) ? '' : value10,
            image_meta: {
              ...value9,
              origin
            }
          }, arg3 ? {
            x: arg3.x + count * 28,
            y: arg3.y + count * 28
          } : null);
          count++;
        }
      } catch (error) {
        showError(error);
      } finally {
        uploadingFlowImage.value = false;
      }
    }
  }
  const flowFileInput = ref(null);
  let value2 = {
    at: null,
    nodeId: null
  };
  function openImageUpload(arg2, nodeId = null) {
    value2 = {
      at: arg2 ?? null,
      nodeId
    };
    flowFileInput.value?.click();
  }
  async function handleFlowFileChange(arg2) {
    const target = arg2.target,
      value7 = Array.from(target.files || []);
    target.value = '';
    const {
      at,
      nodeId
    } = value2;
    if (value2 = {
      at: null,
      nodeId: null
    }, nodeId == null) {
      await addImageNodesFromFiles(value7, 'upload', at);
      return;
    }
    const value8 = value7.find(item => item.type.startsWith('image/'));
    if (value8) try {
      const value9 = await uploadFile('/upload/image', value8),
        image_url = typeof value9 == 'string' ? value9 : value9.url ?? '';
      if (!image_url) return;
      await patchFlowNode(nodeId, {
        image_url,
        image_meta: {
          ...(await fn9(value8)),
          origin: 'upload'
        }
      });
    } catch (error) {
      showError(error);
    }
  }
  const flowAssetPickerMounted = ref(false),
    flowAssetPickerOpen = ref(false);
  let value3 = null;
  function openFlowAssetPicker(arg2) {
    value3 = arg2 ?? null;
    flowAssetPickerMounted.value = true;
    nextTick(() => {
      flowAssetPickerOpen.value = true;
    });
  }
  async function handleFlowAssetPicked(arg2) {
    const value7 = value3;
    value3 = null;
    let count = 0;
    for (const item of arg2) try {
      let file = item.file;
      if (item.ref.source === 'library') {
        const {
            results
          } = await const_assetsLibraries.resolve([item.ref]),
          value8 = fn_io(results?.[0]);
        if (value8) {
          toast2.info(t(`outfit.block.${value8}`));
          continue;
        }
        file = results[0].url;
      }
      if (!file) continue;
      await fn8({
        kind: 'image',
        image_url: file,
        title: item.title.slice(0, 40),
        image_meta: {
          origin: item.ref.source,
          asset: {
            ...item.ref,
            title: item.title.slice(0, 80)
          }
        }
      }, value7 ? {
        x: value7.x + count * 28,
        y: value7.y + count * 28
      } : null);
      count++;
    } catch (error) {
      showError(error);
    }
  }
  const flowStageOpen = ref(false),
    flowStageInitial = shallowRef(null),
    flowStageAspect = computed(() => project.value?.aspect_ratio || '16:9');
  let value4 = null,
    value5 = null;
  function openFlowStage(arg2) {
    value5 = arg2 ?? null;
    flowStageInitial.value = value4;
    flowStageOpen.value = true;
  }
  function handleFlowStageChange(arg2) {
    value4 = arg2;
  }
  function closeFlowStage() {
    flowStageOpen.value = false;
  }
  async function exportFlowStage(arg2) {
    try {
      const value7 = await uploadFile('/upload/image', fn_ai(arg2.dataUrl, 'stage3d.png')),
        image_url = typeof value7 == 'string' ? value7 : value7.url ?? value7.path ?? '';
      if (!image_url) throw new Error('upload returned no url');
      const value8 = await fn8({
        kind: 'image',
        image_url,
        title: t('director.flow.node.stageTitle'),
        image_meta: {
          width: arg2.width,
          height: arg2.height,
          origin: 'stage3d'
        }
      }, value5);
      return value8 && (flowStageOpen.value = false), !!value8;
    } catch (error) {
      return showError(error, {
        fallback: 'stage3d.exportFailed'
      }), false;
    }
  }
  async function takeToNode(arg2) {
    const value7 = shots.value.find(shot => shot.id === arg2.shot_id);
    !value7 || !arg2.image_url || (await fn8({
      kind: 'image',
      image_url: arg2.image_url,
      title: value7.code || '',
      image_meta: {
        ...(arg2.width && arg2.height ? {
          width: arg2.width,
          height: arg2.height
        } : {}),
        origin: 'take'
      }
    }, {
      x: (value7.pos_x ?? 100) + NODE_SIZES.shot.width + 40,
      y: value7.pos_y ?? 100
    }));
  }
  async function patchFlowNode(arg2, arg3) {
    try {
      const value7 = await directorAPI.updateNode(arg2, arg3);
      flowNodes.value = flowNodes.value.map(flowNode => flowNode.id === arg2 ? value7 : flowNode);
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  const map = new Map(),
    map2 = new Map();
  function handleFlowTextInput(arg2, text) {
    map2.set(arg2, text);
    const value7 = flowNodes.value.find(flowNode => flowNode.id === arg2);
    if (value7) {
      value7.text = text;
    }
    const value8 = map.get(arg2);
    if (value8) {
      clearTimeout(value8);
    }
    map.set(arg2, setTimeout(() => {
      flushFlowText(arg2);
    }, 1000));
  }
  async function flushFlowText(arg2) {
    const value7 = map.get(arg2);
    if (value7 && clearTimeout(value7), map.delete(arg2), !map2.has(arg2)) return;
    const text = map2.get(arg2);
    map2.delete(arg2);
    try {
      await directorAPI.updateNode(arg2, {
        text
      });
    } catch (error) {
      showError(error);
    }
  }
  async function fn10() {
    await Promise.allSettled([...map2.keys()].map(item => flushFlowText(item)));
  }
  async function saveFlowNodeTitle(arg2, title) {
    const value7 = flowNodes.value.find(flowNode => flowNode.id === arg2);
    !value7 || value7.title === title || (await patchFlowNode(arg2, {
      title
    }));
  }
  async function fn11(arg2) {
    const value7 = map.get(arg2.id);
    if (value7) {
      clearTimeout(value7);
    }
    map.delete(arg2.id);
    map2.delete(arg2.id);
    try {
      await directorAPI.deleteNode(arg2.id);
      flowMutations.seq++;
      flowNodes.value = flowNodes.value.filter(flowNode => flowNode.id !== arg2.id);
      flowEdges.value = flowEdges.value.filter(flowEdge => !(flowEdge.from_kind === 'node' && flowEdge.from_id === arg2.id));
      if (selectedFlowNodeId.value === arg2.id) {
        selectedFlowNodeId.value = null;
      }
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  function deleteFlowNode(arg2) {
    const length = flowEdges.value.filter(flowEdge => flowEdge.from_kind === 'node' && flowEdge.from_id === arg2.id).length,
      value7 = arg2.kind === 'text' ? !!arg2.text?.trim() : !!arg2.image_url;
    if (!length && !value7) {
      fn11(arg2);
      return;
    }
    confirmDialog.value = {
      title: t('director.flow.node.deleteTitle'),
      message: length ? t('director.flow.node.deleteWired', {
        n: length
      }) : t('director.flow.node.deleteConfirm'),
      onConfirm: () => {
        fn11(arg2);
      }
    };
  }
  async function cycleEdgeRole(arg2) {
    const edge = flowEdges.value.find(flowEdge => flowEdge.id === arg2);
    if (!edge) return;
    const value7 = shots.value.find(shot => shot.id === edge.to_shot_id),
      value8 = fn_m2({
        edge,
        shots: shots.value,
        nodes: flowNodes.value,
        edges: flowEdges.value,
        lastFrameSupported: value7 ? sendCapsForShot(value7).lastFrame : false
      });
    if (value8) {
      if ('refused' in value8) {
        toast2.info(t(`director.flow.refuse.${value8.refused}`));
        return;
      }
      try {
        const value9 = await directorAPI.updateEdge(arg2, {
          role: value8.role
        });
        flowMutations.seq++;
        flowEdges.value = flowEdges.value.map(flowEdge => flowEdge.id === arg2 ? value9 : flowEdge);
        buildNodes();
      } catch (error) {
        showError(error);
      }
    }
  }
  async function deleteFlowEdge(arg2) {
    try {
      await directorAPI.deleteEdge(arg2);
      flowMutations.seq++;
      flowEdges.value = flowEdges.value.filter(flowEdge => flowEdge.id !== arg2);
      buildNodes();
    } catch (error) {
      showError(error);
    }
  }
  function fn12(arg2) {
    const value7 = arg2;
    return !value7 || typeof value7.closest != 'function' ? false : !!value7.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], .dir-modal-overlay');
  }
  function fn13() {
    return typeof document < 'u' && !!document.querySelector('.sh-overlay, .dir-modal-overlay, [role="dialog"], [role="alertdialog"], [data-testid="stage3d-panel"]');
  }
  function fn14(arg2) {
    if (arg2.key !== 'Delete' && arg2.key !== 'Backspace' || viewMode.value !== 'canvas' || fn12(arg2.target) || fn13()) return;
    const value7 = getSelectedEdges.value.map(getSelectedEdge => fn_tc(getSelectedEdge.id)).filter(item => item !== null);
    if (value7.length) {
      arg2.preventDefault();
      for (const item of value7) {
        deleteFlowEdge(item);
      }
      return;
    }
    if (selectedFlowNodeId.value != null) {
      const value8 = flowNodes.value.find(flowNode => flowNode.id === selectedFlowNodeId.value);
      if (value8) {
        arg2.preventDefault();
        deleteFlowNode(value8);
      }
    }
  }
  function handleCanvasDragOver(arg2) {
    if (arg2.dataTransfer?.types?.includes('Files')) {
      arg2.preventDefault();
      arg2.dataTransfer.dropEffect = 'copy';
    }
  }
  function handleCanvasDrop(arg2) {
    const value7 = Array.from(arg2.dataTransfer?.files || []).filter(item => item.type.startsWith('image/'));
    if (value7.length) {
      arg2.preventDefault();
      addImageNodesFromFiles(value7, 'upload', screenToFlowCoordinate({
        x: arg2.clientX,
        y: arg2.clientY
      }));
    }
  }
  function fn15(arg2) {
    if (viewMode.value !== 'canvas' || fn12(arg2.target) || fn13() || !activeSceneId.value) return;
    const value7 = Array.from(arg2.clipboardData?.files || []).filter(item => item.type.startsWith('image/'));
    if (value7.length) {
      arg2.preventDefault();
      addImageNodesFromFiles(value7, 'paste', null);
    }
  }
  const addMenu = ref(null);
  function openAddMenuAt(arg2, arg3, at) {
    addMenu.value = {
      x: arg2,
      y: arg3,
      at
    };
  }
  function handlePaneContextMenu(arg2) {
    if (activeSceneId.value) {
      arg2.preventDefault();
      openAddMenuAt(arg2.clientX, arg2.clientY, screenToFlowCoordinate({
        x: arg2.clientX,
        y: arg2.clientY
      }));
    }
  }
  function handleAddMenuPick(arg2) {
    const at = addMenu.value?.at ?? null;
    addMenu.value = null;
    if (arg2 === 'videoShot') {
      if (activeSceneId.value) {
        arg.addShotToScene(activeSceneId.value);
      }
    } else {
      if (arg2 === 'imageShot') {
        addImageShot(at);
      } else {
        if (arg2 === 'text') {
          addTextNode(at);
        } else {
          if (arg2 === 'upload') {
            openImageUpload(at);
          } else {
            if (arg2 === 'library') {
              openFlowAssetPicker(at);
            } else {
              openFlowStage(at);
            }
          }
        }
      }
    }
  }
  watch(() => shots.value.map(shot => shot.id).join(','), () => {
    const set = new Set(shots.value.map(shot => shot.id)),
      value7 = flowEdges.value.filter(flowEdge => set.has(flowEdge.to_shot_id) && (flowEdge.from_kind !== 'shot' || set.has(flowEdge.from_id)));
    if (value7.length !== flowEdges.value.length) {
      flowEdges.value = value7;
      nextTick(() => buildNodes());
    }
  });
  watch(() => scenes.value.map(scene => scene.id).join(','), () => {
    const set = new Set(scenes.value.map(scene => scene.id)),
      value7 = flowNodes.value.filter(flowNode => set.has(flowNode.scene_id));
    if (value7.length !== flowNodes.value.length) {
      const set2 = new Set(flowNodes.value.filter(flowNode => !set.has(flowNode.scene_id)).map(item => item.id));
      flowNodes.value = value7;
      flowEdges.value = flowEdges.value.filter(flowEdge => !(flowEdge.from_kind === 'node' && set2.has(flowEdge.from_id)));
    }
  });
  watch(selectedShotId, (arg2, arg3) => {
    if (arg2 != null && arg2 !== arg3 && selectedFlowNodeId.value != null) {
      selectedFlowNodeId.value = null;
    }
  });
  let value6 = null;
  return onMounted(() => {
    window.addEventListener('keydown', fn14);
    window.addEventListener('paste', fn15);
    const __studioRegisterFlush = window.__studioRegisterFlush;
    if (typeof __studioRegisterFlush == 'function') {
      value6 = __studioRegisterFlush(fn10);
    }
  }), onUnmounted(() => {
    window.removeEventListener('keydown', fn14);
    window.removeEventListener('paste', fn15);
    value6?.();
    fn10();
    if (value) {
      clearTimeout(value);
    }
  }), {
    imageOptions,
    hasImageConfig,
    selectedIsImageShot,
    imageShotOption,
    imageShotCaps,
    imageShotMaxCount,
    imageShotCustomSelected,
    imageShotModelLabel,
    imageShotModelIcon,
    imageDefaultLabel,
    imageModelBtnRef,
    imageModelPopoverOpen,
    onImageModelBtnClick: handleImageModelBtnClick,
    onSelectImageShotOption: handleSelectImageShotOption,
    imageShotResolution,
    imageShotQuality,
    selectedSendPlan,
    shotInputItems,
    panelDroppedCount,
    panelRefsNeedFirstFrame,
    panelFirstFrameIndex,
    focusInput,
    focusedCanvasId,
    reportDroppedInputs,
    addTextNode,
    addImageShot,
    addImageNodesFromFiles,
    uploadingFlowImage,
    flowFileInput,
    openImageUpload,
    onFlowFileChange: handleFlowFileChange,
    flowAssetPickerMounted,
    flowAssetPickerOpen,
    openFlowAssetPicker,
    onFlowAssetPicked: handleFlowAssetPicked,
    flowStageOpen,
    flowStageInitial,
    flowStageAspect,
    openFlowStage,
    onFlowStageChange: handleFlowStageChange,
    closeFlowStage,
    exportFlowStage,
    takeToNode,
    patchFlowNode,
    onFlowTextInput: handleFlowTextInput,
    flushFlowText,
    saveFlowNodeTitle,
    deleteFlowNode,
    editingTextNodeId,
    cycleEdgeRole,
    deleteFlowEdge,
    onCanvasDragOver: handleCanvasDragOver,
    onCanvasDrop: handleCanvasDrop,
    addMenu,
    openAddMenuAt,
    onPaneContextMenu: handlePaneContextMenu,
    onAddMenuPick: handleAddMenuPick,
    sendCapsForShot,
    previewingImage
  };
}
