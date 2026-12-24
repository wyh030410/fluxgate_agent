import { computed, onBeforeUnmount, ref, watch } from "vue";
import { apiHeaders, uploadFile } from "@/shared/lib/api.js";
import { useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import { const_assetsLibraries, const_myAssets } from "@/shared/lib/presetOptions.js";
import { estimatePrice, fn_h, fn_p } from "@/quick/capabilities/lib/mediaParams.js";
import { fn_G, fn_io as fn_io2, fn_ue } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import { fn_ai } from "@/quick/asset-picker/lib/stage3dSource.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import { fn_io } from "@/pages/quick-session/lib/quickRuns.js";
import { useQuickRuns } from "@/pages/quick-session/lib/submitRun.js";
import { fn_go } from "@/pages/quick-session/lib/ecomAssets.js";
import { const_Be, fn_Et, fn_Yt2, fn__o, fn_bu, fn_gu, fn_hu, fn_ku, fn_mu, fn_uu, fn_vu, fn_yo, fn_yu, max2, max3, maxImages } from "@/pages/quick-session/lib/outfitImages.js";

function fn__u(arg, arg2, arg3 = new Set()) {
  const value = fn__o(arg),
    map = new Map(value.map((item, index) => [fn_G(item), arg2[index]])),
    map2 = new Map(),
    map3 = new Map();
  for (const item of arg) {
    if (item.ref.source === 'mine') {
      if (arg3.has(item.ref.id) || !item.file) {
        map3.set(item.id, 'deleted');
      } else {
        map2.set(item.id, item.file);
      }
      continue;
    }
    const value2 = map.get(fn_G(item.ref)),
      value3 = fn_io2(value2);
    if (value3) {
      map3.set(item.id, value3);
    } else {
      map2.set(item.id, value2.url);
    }
  }
  return {
    files: map2,
    blocked: map3
  };
}

function fn_wu(arg, imageUrl) {
  const role = arg.role;
  return {
    key: fn_G(arg.asset.ref),
    kind: role,
    source: arg.asset.ref.source,
    sourceUrl: '',
    revision: '',
    title: arg.asset.title || (role === 'portrait' ? '人物' : role === 'pose' ? '姿势' : '服装'),
    category: '',
    tags: [],
    thumbnailUrl: arg.asset.thumb,
    imageUrl,
    ...(role === 'pose' && arg.depth ? {
      useDepth: true
    } : {})
  };
}

function fn_Su(arg, arg2, arg3, size) {
  const value = fn_Et(arg, arg2),
    fn = arg4 => {
      const value2 = arg4 ? arg3.get(arg4.id) : undefined;
      return arg4 && value2 ? fn_wu(arg4, value2) : null;
    };
  return {
    version: 1,
    mode: 'try-on',
    portrait: fn(value.find(item => item.role === 'portrait')),
    costumes: value.filter(item => item.role === 'costume').map(fn).filter(item => item !== null),
    pose: fn(value.find(item => item.role === 'pose')),
    scene: arg.scene,
    extraPrompt: arg.extraPrompt,
    size,
    quality: arg.resolution ?? '',
    channelId: '',
    model: ''
  };
}

function fn_xu(arg, arg2) {
  return fn_Et(arg, arg2).map(({
    ref: arg3,
    asset
  }) => arg3.source === 'library' ? {
    source: 'library',
    library: arg3.library,
    item_id: arg3.item_id,
    sha256: arg3.sha256,
    title: asset.title
  } : {
    source: 'mine',
    id: arg3.id,
    title: asset.title
  });
}

function fn_Cu(arg, arg2) {
  const value = arg.costumes.slice(0, const_Be);
  return {
    costume_key: value.map(item => fn_G(item.ref)).join('+'),
    costume_title: value.map(item => item.title).filter(Boolean).join(' + ').slice(0, 200),
    costume_thumb: value[0]?.thumb ?? '',
    portrait_key: fn_G(arg2.portrait.ref),
    portrait_title: arg2.portrait.title,
    portrait_thumb: arg2.portrait.thumb,
    pose_key: arg2.pose ? fn_G(arg2.pose.ref) : '',
    pose_title: arg2.pose?.title ?? '',
    pose_thumb: arg2.pose?.thumb ?? ''
  };
}

function fn_Os(arg, arg2) {
  const value = fn_go(arg) || arg.trim();
  return value.length > arg2 ? `${value.slice(0, arg2 - 1)}\u2026` : value;
}

function fn_Mu2(arg, arg2, arg3) {
  const list = [];
  return arg.poses.length > 1 && arg2.pose && list.push(fn_Os(arg2.pose.title, 12) || `#${(arg2.poseSlot ?? '').slice(5)}`), arg.portraits.length > 1 && list.push(fn_Os(arg2.portrait.title, 9) || `#${arg2.portraitSlot.slice(9)}`), (list.join(' · ') || arg3).slice(0, 24);
}

function fn_qu(arg) {
  const value = fn_Et(arg.draft, arg.combo);
  if (arg.prepared.sheet !== null && !arg.sheetFile) throw new Error('sheet file missing');
  const reference_images = arg.prepared.sheet !== null ? [arg.sheetFile] : value.map(item => {
    const value2 = arg.files.get(item.id);
    if (!value2) throw new Error(`reference file missing: ${item.id}`);
    return value2;
  });
  return {
    slot_key: `outfit-${arg.combo.index}`,
    slot_label: fn_Mu2(arg.draft, arg.combo, arg.label),
    prompt: arg.prepared.prompt,
    reference_images,
    ratio: arg.ratio,
    anchor: null,
    asset_refs: fn_xu(arg.draft, arg.combo),
    ...fn_Cu(arg.draft, arg.combo)
  };
}

function fn_Eu(arg) {
  return `\u751F\u6210\u4E00\u5F20\u7528\u4E8E\u670D\u88C5\u8BD5\u7A7F\u53C2\u8003\u7684\u6A21\u7279\u5168\u8EAB\u7167\uFF1A${arg.trim()}\u3002\u7EAF\u8272\u68DA\u62CD\u80CC\u666F\uFF0C\u5149\u7EBF\u5747\u5300\uFF0C\u6B63\u9762\u7AD9\u7ACB\u3001\u59FF\u6001\u81EA\u7136\uFF0C\u5B8C\u6574\u9732\u51FA\u5934\u90E8\u5230\u811A\u90E8\uFF0C\u7A7F\u7B80\u6D01\u7684\u7EAF\u8272\u57FA\u7840\u6B3E\u670D\u88C5\uFF0C\u753B\u9762\u4E2D\u53EA\u6709\u8FD9\u4E00\u4E2A\u4EBA\uFF0C\u4E0D\u51FA\u73B0\u6587\u5B57\u3001\u6C34\u5370\u6216\u9053\u5177\u3002`;
}

function fn_Iu2(arg, ratio, slot_label) {
  return {
    slot_key: 'model-1',
    slot_label,
    prompt: fn_Eu(arg),
    reference_images: [],
    ratio,
    anchor: null,
    purpose: 'model'
  };
}

function fn_Ps(arg, arg2, arg3, count = 1) {
  return estimatePrice(arg, {
    resolution: arg2.resolution,
    quality: arg2.quality,
    count
  }, arg3 ? 1 : 0);
}

function fn_As(arg = 'outfit', arg2 = Date.now(), arg3 = Math.random) {
  return `${arg}-${arg2.toString(36)}-${Math.floor(arg3() * 36 ** 6).toString(36).padStart(6, '0')}`;
}

const const_Tu2 = 600;

export function fn_quickSessions2(arg) {
  const {
      sessionId,
      t
    } = arg,
    {
      effectiveOption,
      hasModels
    } = useModelSettings(),
    {
      loggedIn,
      showLoginRequired
    } = useDesktopStatus(),
    {
      openSettings
    } = useSettingsDialog(),
    quickRuns = useQuickRuns(),
    draft = ref(fn_mu(arg.initialDraft)),
    imageOption = computed(() => effectiveOption('image')),
    caps = computed(() => fn_h(imageOption.value?.image_capabilities)),
    referenceLimit = computed(() => fn_ku(imageOption.value?.image_capabilities)),
    ratios = computed(() => fn_yo(caps.value.aspect_ratios)),
    ratio = computed(() => fn_yu(draft.value.size, caps.value.aspect_ratios)),
    tier = computed(() => {
      const value4 = fn_p(caps.value, {
        resolution: draft.value.resolution,
        quality: draft.value.quality
      });
      return {
        resolution: value4.resolution,
        quality: value4.quality
      };
    }),
    slots = computed(() => fn_Yt2(draft.value)),
    combos = computed(() => fn_gu(draft.value)),
    imageCount = computed(() => fn_hu(draft.value)),
    overCap = computed(() => imageCount.value > maxImages),
    usesSheet = computed(() => fn_bu(draft.value) > referenceLimit.value && referenceLimit.value >= 1),
    cost = computed(() => {
      const value4 = imageOption.value;
      return value4?.platform ? fn_Ps(value4.price, tier.value, slots.value.length > 0, imageCount.value) : null;
    }),
    modelCost = computed(() => {
      const value4 = imageOption.value;
      return value4?.platform ? fn_Ps(value4.price, tier.value, false) : null;
    }),
    runs = computed(() => fn_io(arg.messages.value)),
    active = computed(() => runs.value.some(run => run.active)),
    isSubmitting2 = computed(() => quickRuns.isSubmitting(sessionId));
  let value = null,
    value2 = false,
    value3 = null;
  async function saveNow() {
    if (value) {
      clearTimeout(value);
      value = null;
    }
    if (value3) {
      await value3;
    }
    if (value2) {
      value2 = false;
      value3 = quickAPI.saveDraft(sessionId, JSON.parse(JSON.stringify(draft.value))).then(() => {}).catch(() => {
        value2 = true;
      }).finally(() => {
        value3 = null;
      });
      await value3;
    }
  }
  watch(draft, () => {
    value2 = true;
    if (value) {
      clearTimeout(value);
    }
    value = setTimeout(() => {
      saveNow();
    }, const_Tu2);
  }, {
    deep: true
  });
  function fn() {
    if (value2) {
      value2 = false;
      try {
        fetch(`/api/v1/quick/sessions/${sessionId}/draft`, {
          method: 'PUT',
          headers: apiHeaders(true),
          body: JSON.stringify({
            draft: draft.value
          }),
          keepalive: true
        }).catch(() => {});
      } catch {}
    }
  }
  if (typeof window < 'u') {
    window.addEventListener('beforeunload', fn);
  }
  onBeforeUnmount(() => {
    if (typeof window < 'u') {
      window.removeEventListener('beforeunload', fn);
    }
    saveNow();
  });
  const blocked = ref(new Map()),
    blocker = ref(null);
  function patch(arg2) {
    draft.value = {
      ...draft.value,
      ...arg2
    };
    blocker.value = null;
  }
  function fn2(arg2) {
    blocked.value = new Map([...blocked.value].filter(([arg3]) => !arg3.startsWith(arg2)));
  }
  function setPortraits(arg2) {
    fn2('portrait-');
    patch({
      portraits: arg2.slice(0, max2)
    });
  }
  function removePortrait(arg2) {
    setPortraits(draft.value.portraits.filter((portrait, index) => index !== arg2));
  }
  function fn3(arg2) {
    const portraits = draft.value.portraits;
    setPortraits(portraits.length < max2 ? [...portraits, arg2] : [...portraits.slice(0, max2 - 1), arg2]);
  }
  function setPoses(arg2) {
    fn2('pose-');
    const poses = arg2.slice(0, max3);
    patch({
      poses,
      useDepth: poses.some(pos => !!pos.depth) ? draft.value.useDepth : false
    });
  }
  function removePose(arg2) {
    setPoses(draft.value.poses.filter((pos, index) => index !== arg2));
  }
  function fn4(arg2) {
    const poses = draft.value.poses;
    setPoses(poses.length < max3 ? [...poses, arg2] : [...poses.slice(0, max3 - 1), arg2]);
  }
  function addCostumes(arg2) {
    fn2('costume-');
    patch({
      costumes: [...draft.value.costumes, ...arg2].slice(0, const_Be)
    });
  }
  function removeCostume(arg2) {
    fn2('costume-');
    patch({
      costumes: draft.value.costumes.filter((costume, index) => index !== arg2)
    });
  }
  const preparing = ref(false),
    preview = ref(null),
    prepareError = ref('');
  async function fn5() {
    const value4 = slots.value,
      value5 = fn__o(value4),
      [value6, value7] = await Promise.all([value5.length > 0 ? const_assetsLibraries.resolve(value5) : Promise.resolve({
        results: []
      }), value4.some(item => item.ref.source === 'mine') ? const_myAssets.list() : Promise.resolve({
        items: []
      })]),
      set3 = new Set(value7.items.map(item => item.id)),
      set4 = new Set(value4.filter(item => item.ref.source === 'mine' && !set3.has(item.ref.id)).map(item => item.ref.id));
    return fn__u(value4, value6.results ?? [], set4);
  }
  function fn6() {
    return imageOption.value ? false : (!loggedIn.value && !hasModels('image') ? showLoginRequired() : openSettings('models'), true);
  }
  async function prepare() {
    if (preparing.value || isSubmitting2.value || overCap.value) return false;
    const value4 = fn_vu(draft.value);
    if (value4) return blocker.value = value4, false;
    if (fn6()) return false;
    preparing.value = true;
    prepareError.value = '';
    try {
      const value5 = await fn5();
      if (blocked.value = value5.blocked, value5.blocked.size > 0) return false;
      const map = new Map(),
        items = [];
      for (const combo of combos.value) {
        const value6 = fn_Su(draft.value, combo, value5.files, ratio.value);
        items.push({
          combo,
          prepared: await fn_uu(value6, referenceLimit.value, map)
        });
      }
      return preview.value = {
        items,
        files: value5.files,
        ratio: ratio.value
      }, true;
    } catch (error) {
      return prepareError.value = error instanceof Error ? error.message : String(error), false;
    } finally {
      preparing.value = false;
    }
  }
  function closePreview() {
    preview.value = null;
  }
  async function confirm() {
    const value4 = preview.value,
      value5 = imageOption.value;
    if (!value4 || !value5 || isSubmitting2.value) return false;
    preparing.value = true;
    try {
      const value6 = await fn5();
      if (value6.blocked.size > 0) return blocked.value = value6.blocked, preview.value = null, false;
      const jobs = [];
      for (const item of value4.items) {
        let sheetFile = null;
        if (item.prepared.sheet !== null) {
          sheetFile = (await uploadFile('/upload/image', fn_ai(item.prepared.sheet, `outfit-sheet-${item.combo.index}.jpg`))).url;
        }
        jobs.push(fn_qu({
          draft: draft.value,
          combo: item.combo,
          prepared: item.prepared,
          files: value4.files,
          sheetFile,
          ratio: value4.ratio,
          label: t('outfit.resultLabel')
        }));
      }
      await saveNow();
      const value7 = await quickRuns.submitRun(sessionId, {
        workflow: 'outfit',
        runId: fn_As(),
        configId: value5.config_id,
        model: value5.model,
        resolution: tier.value.resolution,
        quality: tier.value.quality,
        title: draft.value.costumes[0]?.title || draft.value.portraits[0]?.title || '',
        jobs
      });
      return value7 && (preview.value = null), value7 !== null;
    } catch (error) {
      return showError(error), false;
    } finally {
      preparing.value = false;
    }
  }
  const state = ref(new Map()),
    set2 = new Set();
  async function generateModel(arg2) {
    const value4 = arg2.trim(),
      value5 = imageOption.value;
    if (!value4 || isSubmitting2.value || fn6() || !value5) return false;
    const runId = fn_As('outfit-model');
    return (await quickRuns.submitRun(sessionId, {
      workflow: 'outfit',
      runId,
      configId: value5.config_id,
      model: value5.model,
      resolution: tier.value.resolution,
      quality: tier.value.quality,
      jobs: [fn_Iu2(value4, ratio.value, t('outfit.modelLabel'))]
    })) ? (state.value = new Map(state.value).set(runId, value4.slice(0, 24)), true) : false;
  }
  const generatingModel = computed(() => state.value.size > 0);
  watch(() => arg.messages.value, async arg2 => {
    for (const item of arg2) {
      const value4 = typeof item.params?.run_id == 'string' ? item.params.run_id : '';
      if (!state.value.has(value4) || item.params?.purpose !== 'model' || item.status === 'processing') continue;
      const value5 = state.value.get(value4) ?? '',
        map = new Map(state.value);
      if (map.delete(value4), state.value = map, !(item.status !== 'done' || !item.media_url || set2.has(item.id))) {
        set2.add(item.id);
        try {
          const value6 = await const_myAssets.fromUrl('people', item.media_url, value5),
            value7 = fn_ue(value6);
          if (value7) {
            fn3(value7);
          }
        } catch (error) {
          showError(error);
        }
      }
    }
  }, {
    deep: true
  });
  async function usePoseImage(arg2) {
    try {
      const value4 = await uploadFile('/upload/image', fn_ai(arg2, 'stage3d-pose.png')),
        value5 = await const_myAssets.fromUrl('pose', value4.url, t('outfit.stagePoseTitle')),
        value6 = fn_ue(value5);
      return value6 ? (fn4(value6), true) : false;
    } catch (error) {
      return showError(error, {
        fallback: 'stage3d.exportFailed'
      }), false;
    }
  }
  return {
    draft,
    imageOption,
    caps,
    referenceLimit,
    ratios,
    ratio,
    tier,
    slots,
    combos,
    imageCount,
    overCap,
    usesSheet,
    cost,
    modelCost,
    maxImages,
    runs,
    active,
    isSubmitting: isSubmitting2,
    blocked,
    blocker,
    preparing,
    preview,
    prepareError,
    generatingModel,
    patch,
    setPortraits,
    removePortrait,
    setPoses,
    removePose,
    addCostumes,
    removeCostume,
    prepare,
    closePreview,
    confirm,
    generateModel,
    usePoseImage,
    saveNow
  };
}
