import { onMounted, onUnmounted, ref, watch } from "vue";
import { showError } from "@/shared/lib/diagnostics.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import { fn_Ko } from "@/pages/director/lib/taskProgress.js";
import { fn_es2 } from "@/pages/director/lib/directorDefaults.js";
import { fn_u2 } from "@/pages/director/lib/shotReferences.js";
import { fn_Er2, fn_Qu, fn_fi2, fn_g2, fn_p2, fn_y2 } from "@/pages/director/lib/flowRules.js";

export function fn__2(arg, arg2, arg3, arg4, caps) {
  return fn_u2({
    media: fn_fi2(arg) ? 'image' : 'video',
    wired: fn_y2(arg, arg2, arg3, arg4),
    panelRefs: fn_g2(arg),
    parentLinked: !!(arg.use_parent_last_frame && arg.parent_shot_id),
    caps
  });
}

export function fn_w2(arg) {
  const {
      activeSceneId,
      shots,
      scenes,
      nodes: nodes3,
      composeBadge,
      selectedShotIds,
      selectedShotId,
      edges,
      loadingProject,
      projectId,
      project,
      exports,
      selectedShot,
      editParams,
      stageSaver,
      fetchVideoConfigs,
      fetchTextModelLabel,
      syncFromLoadedProject,
      flowNodes,
      flowEdges,
      selectedFlowNodeId
    } = arg,
    SHOT_TYPES = ['', '大远景', '远景', '全景', '中景', '近景', '特写', '极特写'],
    CAMERA_MOVEMENTS = ['', '静止', '推镜', '拉镜', '摇镜', '跟镜', '升镜', '降镜', '旋转'],
    LIGHTING_OPTIONS = ['', '自然光', '金色时刻', '蓝调时刻', '高调', '低调', '侧光', '逆光', '人工灯光'],
    STYLE_OPTIONS = ['', '写实', '电影感', '纪录片', '卡通动画', '水彩', '油画', '黑白', '赛博朋克'],
    COMPOSITION_OPTIONS = ['', '三分法', '中心构图', '对角线', '对称', '引导线', '框架构图', '留白'],
    showExamples = ref(false),
    PROMPT_EXAMPLES = ['夕阳下，女孩站在海边，微风轻拂头发，金色光芒洒落，电影感画面', '城市夜晚，霓虹灯下的街道，行人匆匆，慢镜头，赛博朋克风格', '清晨山间，薄雾弥漫，山峰若隐若现，空灵静谧，航拍视角', '咖啡馆内，主角低头看书，窗外阳光斜射，温暖柔和，特写镜头', '雨中奔跑的年轻人，溅起水花，快速跟镜，动感十足'];
  function pickExample(value) {
    arg.editPrompt.value = value;
    showExamples.value = false;
    arg.savePrompt();
  }
  const promptSaved = ref(false);
  arg.promptSavedTimer = null;
  function handlePromptInput() {
    promptSaved.value = false;
    if (arg.promptSavedTimer) {
      clearTimeout(arg.promptSavedTimer);
    }
    arg.promptSavedTimer = setTimeout(() => arg.savePrompt(), 1000);
  }
  function buildNodes() {
    const value = activeSceneId.value,
      value2 = value ? shots.value.filter(shot => shot.scene_id === value) : shots.value,
      set = new Set(fn_Ko(value2.filter(item => item.media !== 'image').map(item => ({
        id: item.id,
        scene_id: item.scene_id,
        sort_order: item.sort_order ?? 0,
        deleted_at: item.deleted_at ?? null,
        parent_shot_id: item.parent_shot_id ?? null,
        variant_of: item.variant_of ?? null,
        variant_index: item.variant_index ?? 0,
        is_active: item.is_active ?? 1
      })), scenes.value.filter(scene => !value || scene.id === value).map(item => ({
        id: item.id,
        sort_order: item.sort_order ?? 0
      }))));
    nodes3.value = value2.map(shot => ({
      id: String(shot.id),
      type: 'shot',
      position: {
        x: shot.pos_x ?? 100,
        y: shot.pos_y ?? 100
      },
      data: {
        shot,
        inCutPath: set.has(shot.id),
        isPlayingInPreview: arg.previewingShotId.value === shot.id,
        onContextMenu: arg.onShotContextMenu,
        composeBadge: composeBadge(shot.id),
        isInMultiSelect: selectedShotIds.value.size >= 2 && selectedShotIds.value.has(shot.id),
        multiSelectActive: selectedShotIds.value.size >= 2
      },
      selected: selectedShotIds.value.size >= 2 ? selectedShotIds.value.has(shot.id) : selectedFlowNodeId.value == null && shot.id === selectedShotId.value
    }));
    const value3 = value ? flowNodes.value.filter(flowNode => flowNode.scene_id === value) : flowNodes.value;
    for (const node3 of value3) {
      nodes3.value.push({
        id: fn_Er2(node3.id),
        type: node3.kind === 'text' ? 'flowText' : 'flowImage',
        position: {
          x: node3.pos_x ?? 100,
          y: node3.pos_y ?? 100
        },
        data: {
          node: node3
        },
        selected: selectedShotIds.value.size < 2 && selectedFlowNodeId.value === node3.id
      });
    }
    const set2 = new Set(edges.value.filter(edge => edge.selected).map(item => item.id));
    edges.value = value2.filter(item => item.parent_shot_id && value2.some(item2 => item2.id === item.parent_shot_id)).map(item => ({
      id: `e${item.parent_shot_id}-${item.id}`,
      source: String(item.parent_shot_id),
      target: String(item.id),
      animated: item.takes?.some(arg2 => arg2.status === 'processing') ?? false,
      style: {
        stroke: 'var(--brand)',
        strokeWidth: 2
      },
      markerEnd: {
        type: 'arrowclosed',
        color: 'var(--brand)'
      }
    }));
    const set3 = new Set(nodes3.value.map(item => item.id));
    for (const edge of flowEdges.value) {
      const source2 = edge.from_kind === 'shot' ? String(edge.from_id) : fn_Er2(edge.from_id),
        target = String(edge.to_shot_id);
      if (!set3.has(source2) || !set3.has(target)) continue;
      const id = fn_p2(edge.id);
      edges.value.push({
        id,
        source: source2,
        target,
        type: 'flowRole',
        data: {
          edge
        },
        selected: set2.has(id)
      });
    }
  }
  watch([activeSceneId], () => buildNodes());
  watch(selectedShotIds, () => buildNodes(), {
    deep: false
  });
  async function loadProject() {
    loadingProject.value = true;
    try {
      const project2 = await directorAPI.getProject(projectId);
      project.value = project2.project;
      scenes.value = project2.scenes;
      shots.value = project2.shots;
      exports.value = project2.exports;
      flowNodes.value = project2.nodes ?? [];
      flowEdges.value = project2.edges ?? [];
      if (scenes.value.length && !activeSceneId.value) {
        activeSceneId.value = scenes.value[0].id;
      }
      buildNodes();
    } catch (error) {
      showError(error);
    } finally {
      loadingProject.value = false;
    }
  }
  let disposeStudioFlush = null;
  async function flushPendingEdits() {
    const list = [];
    if (selectedShot.value && arg.editPrompt.value !== (selectedShot.value.prompt ?? '')) {
      if (arg.promptSavedTimer) {
        clearTimeout(arg.promptSavedTimer);
        arg.promptSavedTimer = null;
      }
      list.push(arg.savePrompt());
    }
    if (arg.paramsDebounceTimer) {
      clearTimeout(arg.paramsDebounceTimer);
      arg.paramsDebounceTimer = null;
      if (selectedShot.value) {
        list.push(directorAPI.updateShot(selectedShot.value.id, {
          params: editParams.value
        }).catch(() => {}));
      }
    }
    if (stageSaver.pending()) {
      list.push(stageSaver.flush());
    }
    if (list.length > 0) {
      await Promise.allSettled(list);
    }
  }
  return onMounted(async () => {
    if (typeof window < 'u' && typeof window.__studioRegisterFlush == 'function') {
      disposeStudioFlush = window.__studioRegisterFlush(flushPendingEdits);
    }
    await Promise.all([loadProject(), fetchVideoConfigs(), fetchTextModelLabel()]);
    syncFromLoadedProject(shots.value.length > 0);
    arg.startProgressPoll();
  }), onUnmounted(() => {
    arg.cancelPolish();
    disposeStudioFlush?.();
    disposeStudioFlush = null;
    if (arg.promptSavedTimer) {
      clearTimeout(arg.promptSavedTimer);
      arg.promptSavedTimer = null;
    }
    if (arg.paramsDebounceTimer) {
      clearTimeout(arg.paramsDebounceTimer);
      arg.paramsDebounceTimer = null;
    }
    stageSaver.flush();
    arg.stopProgressPoll();
  }), {
    SHOT_TYPES,
    CAMERA_MOVEMENTS,
    LIGHTING_OPTIONS,
    STYLE_OPTIONS,
    COMPOSITION_OPTIONS,
    showExamples,
    PROMPT_EXAMPLES,
    pickExample,
    promptSaved,
    onPromptInput: handlePromptInput,
    buildNodes,
    loadProject,
    disposeStudioFlush,
    flushPendingEdits
  };
}

const const_An = 48;

const const_Zi = 60;

const const_Ya = {
  text: {
    width: 180,
    height: 110
  },
  image: {
    width: 148,
    height: 136
  },
  shot: {
    width: 148,
    height: 132
  }
};

function fn_Ua2(arg, width2, height2) {
  const map = new Map(arg.map(item => [String(item.id), item]));
  return fn_es2(arg.map(item => ({
    id: String(item.id),
    x: item.pos_x ?? 0,
    y: item.pos_y ?? 0,
    width: width2,
    height: height2
  }))).map(item => map.get(item.id));
}

export function fn_b2(arg) {
  const map = new Map(),
    map2 = new Map(),
    fn = (arg2, arg3) => {
      const value9 = arg.sizes?.get(arg2);
      return value9 && value9.width > 0 && value9.height > 0 ? value9 : const_Ya[arg3];
    };
  let value = const_Zi;
  function fn2(arg2, arg3, arg4, arg5) {
    let value9 = const_Zi,
      count = 0;
    for (const item of arg2) {
      const value10 = fn(arg3(item), arg4(item));
      arg5(item, {
        x: value,
        y: value9
      });
      value9 += value10.height + const_An;
      count = Math.max(count, value10.width);
    }
    return count;
  }
  const value2 = fn_Ua2(arg.nodes, 180, 150);
  if (value2.length) {
    value += fn2(value2, arg2 => `n${arg2.id}`, arg2 => arg2.kind, (arg2, arg3) => map2.set(arg2.id, arg3)) + const_An;
  }
  const value3 = fn_Ua2(arg.shots.filter(shot => shot.media === 'image'), 148, 120);
  if (value3.length) {
    const map4 = new Map(value3.map(item => [String(item.id), item])),
      value9 = value3.map(item => String(item.id)),
      value10 = fn_Qu(value9, arg.edges.filter(edge => edge.from_kind === 'shot' && map4.has(String(edge.from_id)) && map4.has(String(edge.to_shot_id))).map(item => ({
        fromNodeId: String(item.from_id),
        toNodeId: String(item.to_shot_id)
      }))),
      value11 = value10.cycle.length ? [...value10.layers, value10.cycle] : value10.layers;
    for (const item of value11) {
      value += fn2(item.map(item2 => map4.get(item2)), arg2 => String(arg2.id), () => 'shot', (arg2, arg3) => map.set(arg2.id, arg3)) + const_An;
    }
  }
  const value4 = arg.shots.filter(shot => shot.media !== 'image'),
    set = new Set(value4.map(item => item.id)),
    map3 = new Map();
  for (const item of value4) {
    const value9 = item.parent_shot_id != null && set.has(item.parent_shot_id) ? item.parent_shot_id : null;
    if (!map3.has(value9)) {
      map3.set(value9, []);
    }
    map3.get(value9).push(item);
  }
  const value5 = value4.map(item => fn(String(item.id), 'shot')),
    value6 = Math.max(const_Ya.shot.width, ...value5.map(item => item.width)) + const_An,
    value7 = Math.max(0, ...value5.map(item => item.height)) + const_An,
    value8 = value;
  function fn3(arg2, arg3, arg4) {
    const value9 = map3.get(arg2) || [];
    if (!value9.length) return arg4;
    let value10 = arg4;
    for (const item of value9) {
      map.set(item.id, {
        x: value8 + arg3 * value6,
        y: const_Zi + value10 * value7
      });
      value10 = fn3(item.id, arg3 + 1, value10) + 1;
    }
    return value10 - 1;
  }
  return fn3(null, 0, 0), {
    shots: map,
    nodes: map2
  };
}
