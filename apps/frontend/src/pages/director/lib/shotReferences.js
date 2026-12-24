import { computed, ref, shallowRef } from "vue";
import { uploadFile } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_qS } from "@/shared/lib/modelSettings.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import { fn__o } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { fn_ai, fn_ni, fn_ri, fn_ti, source } from "@/quick/asset-picker/lib/stage3dSource.js";
import { fn_es2 } from "@/pages/director/lib/directorDefaults.js";

export function fn_uploadImage(arg) {
  const {
      selectedShot,
      shots,
      t,
      editConfigId,
      editModel,
      editUseParentLastFrame,
      recordShotDefaults
    } = arg,
    reference_images = ref([]),
    uploadingRefImage = ref(false),
    refDragOver = ref(0);
  function refSrc(arg2) {
    return /^(https?:|data:|blob:|\/)/i.test(arg2) ? arg2 : `/${arg2}`;
  }
  const MIN_REF_SLOTS = 3,
    MAX_REF_IMAGES = 9,
    emptyRefSlots = computed(() => {
      const length = reference_images.value.length;
      return length >= MAX_REF_IMAGES ? 0 : Math.max(MIN_REF_SLOTS - length, 1);
    });
  async function uploadRefFiles(arg2) {
    const value = selectedShot.value;
    if (!value || uploadingRefImage.value) return;
    const value2 = MAX_REF_IMAGES - reference_images.value.length,
      value3 = arg2.filter(item => item.type.startsWith('image/')).slice(0, Math.max(0, value2));
    if (!value3.length) return;
    uploadingRefImage.value = true;
    let count = 0;
    try {
      for (const item of value3) {
        const value4 = await uploadFile('/upload/image', item),
          url = typeof value4 == 'string' ? value4 : value4.url ?? value4.path ?? '';
        if (url && selectedShot.value?.id === value.id) {
          reference_images.value.push({
            url,
            source: 'upload'
          });
          count++;
        }
      }
    } catch (error) {
      showError(error);
    } finally {
      if (count && selectedShot.value?.id === value.id) {
        await saveRefImages();
      }
      uploadingRefImage.value = false;
    }
  }
  function handleRefImageUpload(arg2) {
    const target = arg2.target,
      value = Array.from(target.files || []);
    target.value = '';
    uploadRefFiles(value);
  }
  function handleRefDrop(arg2) {
    refDragOver.value = 0;
    uploadRefFiles(Array.from(arg2.dataTransfer?.files || []));
  }
  function addParentLastFrame() {
    const last_frame_url = parentSelectedTake.value?.last_frame_url;
    if (last_frame_url) {
      if (!reference_images.value.find(reference_image => reference_image.url === last_frame_url)) {
        reference_images.value.push({
          url: last_frame_url,
          source: 'last_frame'
        });
        saveRefImages();
      }
    }
  }
  function removeRefImage(arg2) {
    reference_images.value.splice(arg2, 1);
    saveRefImages();
  }
  async function saveRefImages() {
    if (selectedShot.value) try {
      await directorAPI.updateShot(selectedShot.value.id, {
        reference_images: reference_images.value
      });
      const index = shots.value.findIndex(shot => shot.id === selectedShot.value.id);
      if (index >= 0) {
        shots.value[index] = {
          ...shots.value[index],
          reference_images: reference_images.value
        };
      }
    } catch (error) {
      showError(error);
    }
  }
  const stagePanelShotId = ref(null),
    stagePanelInitial = shallowRef(null),
    stagePanelAspect = ref('16:9'),
    stageSaver = fn_ri((arg2, stage3d) => directorAPI.updateShot(arg2, {
      stage3d
    }), {
      onError: arg2 => showError(arg2, {
        fallback: 'stage3d.saveFailed'
      })
    });
  function openStagePanel() {
    const value = selectedShot.value;
    if (value) {
      stagePanelInitial.value = value.stage3d ?? null;
      stagePanelAspect.value = value.ratio || '16:9';
      stagePanelShotId.value = value.id;
    }
  }
  function handleStageChange(stage3d) {
    const value = stagePanelShotId.value;
    if (value === null) return;
    const value2 = shots.value.find(shot => shot.id === value);
    if (value2) {
      value2.stage3d = stage3d;
    }
    if (fn__o(stage3d)) {
      stageSaver.push(value, stage3d);
    }
  }
  function closeStagePanel() {
    stagePanelShotId.value = null;
    stageSaver.flush();
  }
  async function exportStageReference(arg2) {
    const value = stagePanelShotId.value;
    if (value === null || selectedShot.value?.id !== value) return false;
    if (!fn_ti(reference_images.value, '', MAX_REF_IMAGES).ok) return toast2.info(t('stage3d.refsFull')), false;
    try {
      const value2 = await uploadFile('/upload/image', fn_ai(arg2.dataUrl, 'stage3d.png')),
        value3 = typeof value2 == 'string' ? value2 : value2.url ?? value2.path ?? '';
      if (!value3) throw new Error('upload returned no url');
      const value4 = fn_ti(reference_images.value, value3, MAX_REF_IMAGES);
      return !value4.ok || selectedShot.value?.id !== value ? false : (reference_images.value = value4.list, await saveRefImages(), await stageSaver.flush(), true);
    } catch (error) {
      return showError(error, {
        fallback: 'stage3d.exportFailed'
      }), false;
    }
  }
  const {
      options
    } = fn_qS(),
    {
      effectiveOption
    } = useModelSettings(),
    stageRefNotSent = computed(() => {
      if (!reference_images.value.some(reference_image => reference_image.source === source)) return false;
      const video = options.value.video;
      if (editConfigId.value == null) {
        const value = effectiveOption('video');
        return !fn_ni(video, value?.config_id ?? null, value?.model);
      }
      return !fn_ni(video, editConfigId.value, editModel.value);
    }),
    parentShot = computed(() => selectedShot.value?.parent_shot_id ? shots.value.find(shot => shot.id === selectedShot.value.parent_shot_id) ?? null : null),
    parentSelectedTake = computed(() => parentShot.value?.selected_take_id ? parentShot.value.takes?.find(arg2 => arg2.id === parentShot.value.selected_take_id) ?? parentShot.value.selected_take ?? null : null);
  function toggleUseParentLastFrame() {
    if (!selectedShot.value) return;
    editUseParentLastFrame.value = !editUseParentLastFrame.value;
    const use_parent_last_frame = editUseParentLastFrame.value ? 1 : 0;
    arg.saveShotField('use_parent_last_frame', use_parent_last_frame);
    recordShotDefaults({
      use_parent_last_frame
    });
  }
  return {
    refImageList: reference_images,
    uploadingRefImage,
    refDragOver,
    refSrc,
    MIN_REF_SLOTS,
    MAX_REF_IMAGES,
    emptyRefSlots,
    uploadRefFiles,
    onRefImageUpload: handleRefImageUpload,
    onRefDrop: handleRefDrop,
    addParentLastFrame,
    removeRefImage,
    saveRefImages,
    stagePanelShotId,
    stagePanelInitial,
    stagePanelAspect,
    stageSaver,
    openStagePanel,
    onStageChange: handleStageChange,
    closeStagePanel,
    exportStageReference,
    defaultModelOptions: options,
    effectiveModelOption: effectiveOption,
    stageRefNotSent,
    parentShot,
    parentSelectedTake,
    toggleUseParentLastFrame
  };
}

export const stage3dText = 'stage3d';

export const NODE_SIZES = {
  shot: {
    width: 148,
    height: 120
  },
  text: {
    width: 180,
    height: 96
  },
  image: {
    width: 148,
    height: 120
  }
};

function fn_l2(arg) {
  const map = new Map(arg.map(item => [item.key, item]));
  return fn_es2(arg.map(item => ({
    id: item.key,
    x: item.x,
    y: item.y,
    width: item.width,
    height: item.height
  }))).map(item => map.get(item.id));
}

export function fn_u2(arg) {
  const {
      media,
      caps
    } = arg,
    value = fn_l2(arg.wired),
    value2 = value.find(item => item.blocked),
    blocked = value2 ? {
      key: value2.key,
      label: value2.label,
      reason: String(value2.blocked)
    } : null,
    items = [],
    imageUrls = [],
    fn = arg2 => ({
      key: arg2.key,
      edgeId: arg2.edgeId,
      origin: arg2.key.startsWith('parent:') ? 'parent' : 'wired',
      kind: arg2.kind,
      label: arg2.label
    }),
    fn2 = (arg2, url2, skip) => {
      if (!skip && imageUrls.includes(url2)) {
        skip = 'duplicate';
      }
      if (!skip) {
        imageUrls.push(url2);
      }
      items.push({
        ...arg2,
        url: url2,
        n: 0,
        sent: !skip,
        ...(skip ? {
          skip
        } : {})
      });
    },
    value3 = value.filter(item => item.kind === 'image' && typeof item.url == 'string' && item.url !== ''),
    fn3 = arg2 => arg2.stage === true,
    value4 = media === 'video' ? value3.find(item => item.role === 'first' && !fn3(item)) : undefined;
  if (value4) {
    fn2({
      ...fn(value4),
      role: 'first'
    }, value4.url);
  }
  const value5 = media === 'video' && caps.referenceImages;
  let index = -1;
  if (value5 && !value4) {
    index = arg.panelRefs.findIndex(panelRef => !!panelRef && typeof panelRef.url == 'string' && panelRef.url !== '' && panelRef.source !== stage3dText);
    if (index >= 0) {
      fn2({
        key: `panel:${index}`,
        edgeId: null,
        origin: 'panel',
        role: 'first',
        kind: 'image',
        label: ''
      }, arg.panelRefs[index].url);
    }
  }
  const value6 = value5 && imageUrls.length === 0 ? 'reference_needs_first_frame' : undefined;
  for (const item of value3) {
    item === value4 || item.role === 'last' || fn3(item) || fn2({
      ...fn(item),
      role: 'reference'
    }, item.url, value6);
  }
  const list = [];
  arg.panelRefs.forEach((img, index2) => {
    if (!(!img || typeof img.url != 'string' || !img.url)) {
      if (img.source === stage3dText) {
        list.push({
          img,
          i: index2
        });
        return;
      }
      if (index2 !== index) {
        fn2({
          key: `panel:${index2}`,
          edgeId: null,
          origin: 'panel',
          role: 'reference',
          kind: 'image',
          label: ''
        }, img.url);
      }
    }
  });
  const length = items.length,
    value7 = media === 'image' || caps.referenceImages,
    list2 = [...list.map(({
      img,
      i: arg2
    }) => ({
      item: {
        key: `panel-stage:${arg2}`,
        edgeId: null,
        origin: 'panel',
        role: 'stage',
        kind: 'image',
        label: ''
      },
      url: img.url
    })), ...value3.filter(item => fn3(item) && item.role !== 'last').map(item => ({
      item: {
        ...fn(item),
        role: 'stage'
      },
      url: item.url
    }))];
  let url;
  list2.forEach((item, index2) => {
    const value9 = value7 ? value6 ?? (index2 > 0 ? 'stage_extra' : undefined) : 'stage_first_frame_only';
    fn2(item.item, item.url, value9);
    if (!value9) {
      url = item.url;
    }
  });
  const length2 = Math.max(0, Math.floor(caps.maxRefs));
  if (imageUrls.length > length2) {
    const set = new Set(imageUrls.slice(0, length2));
    for (const item of items) {
      if (item.kind === 'image' && item.sent && item.url && !set.has(item.url)) {
        item.sent = false;
        item.skip = 'max_refs';
      }
    }
    imageUrls.length = length2;
  }
  let lastFrameUrl;
  for (const item of value3) {
    if (item.role !== 'last') continue;
    const sent = media === 'video' && caps.lastFrame && lastFrameUrl === undefined;
    if (sent) {
      lastFrameUrl = item.url;
    }
    items.push({
      ...fn(item),
      role: 'last',
      url: item.url,
      n: 0,
      sent,
      ...(sent ? {
        upstream: 'last_frame'
      } : {
        skip: 'last_unsupported'
      })
    });
  }
  const imageRoles = [];
  if (media === 'video') for (const item of items) {
    item.kind !== 'image' || !item.sent || item.role === 'last' || (item.upstream = (value5 ? item.role === 'first' : imageRoles.length === 0) ? 'first_frame' : 'reference', imageRoles.push(item.upstream));
  }
  const texts = [];
  for (const item of value) {
    if (item.kind !== 'text') continue;
    const text = (item.text ?? '').trim();
    if (text) {
      texts.push(text);
    }
    items.push({
      ...fn(item),
      role: 'input',
      text,
      n: 0,
      sent: text !== '',
      ...(text ? {} : {
        skip: 'empty_text'
      })
    });
  }
  let count = 0;
  for (const item of items) {
    if (item.sent) {
      item.n = ++count;
    }
  }
  const value8 = value4 ? items.find(item => item.key === value4.key && item.role === 'first') : undefined;
  return {
    blocked,
    items,
    firstFrameUrl: value8?.sent ? value8.url : undefined,
    lastFrameUrl,
    imageUrls,
    imageRoles,
    texts,
    hasFirstFrame: media === 'video' && (!!arg.parentLinked || (value5 ? imageRoles[0] === 'first_frame' : !!value4 || length > 0)),
    hasStageReference: list2.length > 0,
    stageSent: url !== undefined && imageUrls.includes(url),
    dropped: items.filter(item => !item.sent && item.skip !== 'empty_text' && item.skip !== 'duplicate')
  };
}
