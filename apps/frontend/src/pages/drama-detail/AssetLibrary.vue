<script>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { aiConfigAPI, api, characterAPI, propAPI, sceneAPI, settingsAPI, taskAPI, uploadAPI } from "@/shared/lib/api.js";
import { isAbortError } from "@/shared/lib/assistantStream.js";
import { useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { dramaOverviewAPI } from "@/shared/lib/dramasStore.js";
import { fn_bxe, fn_hy, fn_vQ2, fn_vxe } from "@/shared/lib/modelSettings.js";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";
import StreamingText from "@/ui/streaming-text/StreamingText.vue";
import { createStreamingText } from "@/ui/streaming-text/lib/staticThumb.js";
import { useCopilotBridge } from "@/copilot/lib/copilotBridge.js";
import CopilotEditableField from "@/copilot/CopilotEditableField.vue";
import CharacterVoice from "@/copilot/CharacterVoice.vue";
import { thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import AssetCard from "@/pages/drama-detail/AssetCard.vue";
import BranchAnchor from "@/pages/drama-detail/BranchAnchor.vue";

const const_dramas11 = {
  getDeleteImpact: (arg, arg2) => api.get(`/${arg}/${arg2}/delete-impact`),
  deleteAsset: (arg, arg2) => api.del(`/${arg}/${arg2}`),
  getDeletedAssets: arg => api.get(`/dramas/${arg}/deleted-assets`),
  restoreAsset: (arg, arg2) => api.post(`/${arg}/${arg2}/restore`, {})
};
const assetsLibFoldedKey = 'assets:lib-folded';
</script>

<script setup>
const props = defineProps({
  drama: {
    type: Object,
    default: null
  },
  links: {
    type: Object,
    default: null
  },
  filterKeys: {
    type: Array,
    default: null
  },
  episodeId: {
    type: Number,
    default: null
  },
  reload: {
    type: Function,
    default: null
  }
});
const {
  t
} = useI18n();
const computedValue = computed(() => props.drama);
const computedValue2 = computed(() => {
  const value5 = [...(props.drama?.episodes || [])].sort((value6, value7) => fn_hy(value6) - fn_hy(value7));
  return props.episodeId && value5.some(item => item.id === props.episodeId) ? props.episodeId : (value5.find(item => !fn_vQ2(item)) || value5[0])?.id || null;
});
const state = ref('all');
const state2 = ref({
  open: false,
  src: '',
  title: ''
});
const set = ref(new Set());
const computedValue3 = computed(() => [{
  label: t('index.status.all'),
  value: 'all'
}, {
  label: t('common.role'),
  value: 'character'
}, {
  label: t('common.scene'),
  value: 'scene'
}, {
  label: t('common.prop'),
  value: 'prop'
}]);
const value = {
  character: 0,
  scene: 1,
  prop: 2
};
function fn(arg) {
  return arg.image_url || arg.imageUrl || arg.localPath || arg.local_path || '';
}
function fn2(arg) {
  return !!fn(arg);
}
function fn3(arg) {
  const value5 = fn(arg);
  return value5 ? /^https?:\/\//i.test(value5) || value5.startsWith('/') ? value5 : `/${value5}` : '';
}
function fn4(arg) {
  return arg === 'character' ? 'is-character' : arg === 'scene' ? 'is-scene' : 'is-prop';
}
function fn5(arg) {
  return computedValue3.value.find(item => item.value === arg)?.label || '';
}
const computedValue4 = computed(() => {
  const value5 = computedValue.value;
  if (!value5) return [];
  const value6 = props.filterKeys ? new Set(props.filterKeys) : null,
    fn32 = (arg, arg2) => !arg.deleted_at && !arg.deletedAt && (!value6 || value6.has(`${arg2}:${arg.id}`)),
    list = [];
  for (const item of (value5.characters || []).filter(character2 => fn32(character2, 'character'))) {
    list.push({
      ...item,
      kind: t('common.role'),
      kindKey: 'character'
    });
  }
  for (const item of (value5.scenes || []).filter(scene => fn32(scene, 'scene'))) {
    list.push({
      ...item,
      kind: t('common.scene'),
      kindKey: 'scene'
    });
  }
  for (const item of (value5.props || []).filter(prop => fn32(prop, 'prop'))) {
    list.push({
      ...item,
      kind: t('common.prop'),
      kindKey: 'prop'
    });
  }
  return list.sort((value7, value8) => value[value7.kindKey] - value[value8.kindKey] || value7.id - value8.id);
});
const computedValue5 = computed(() => state.value === 'all' ? computedValue4.value : computedValue4.value.filter(item => item.kindKey === state.value));
const computedValue6 = computed(() => {
  const list = [{
    kindKey: 'character',
    label: t('common.role'),
    items: computedValue4.value.filter(item => item.kindKey === 'character')
  }, {
    kindKey: 'scene',
    label: t('common.scene'),
    items: computedValue4.value.filter(item => item.kindKey === 'scene')
  }, {
    kindKey: 'prop',
    label: t('common.prop'),
    items: computedValue4.value.filter(item => item.kindKey === 'prop')
  }];
  return state.value === 'all' ? list : list.filter(item => item.kindKey === state.value);
});
function fn6(arg) {
  return `${arg.kindKey}:${arg.id}`;
}
function fn7(arg) {
  return set.value.has(fn6(arg));
}
function fn8(arg) {
  return new Promise(resolve => setTimeout(resolve, arg));
}
async function fn9(arg) {
  const value5 = computedValue2.value;
  if (!value5) {
    toast2.error(t('detail.mat.needEpisodeForImage'));
    return;
  }
  const value6 = fn6(arg);
  if (!set.value.has(value6)) {
    set.value = new Set(set.value).add(value6);
    try {
      if (arg.kindKey === 'character') {
        await characterAPI.generateImage(arg.id, value5);
      } else {
        if (arg.kindKey === 'scene') {
          await sceneAPI.generateImage(arg.id, value5);
        } else {
          await propAPI.generateImage(arg.id, value5);
        }
      }
      toast2.success(t('detail.mat.generating', {
        kind: arg.kind,
        name: arg.name
      }));
      fn10(arg);
    } catch (error) {
      set.value = new Set([...set.value].filter(item => item !== value6));
      showError(error);
    }
  }
}
async function fn10(arg) {
  const value5 = fn6(arg);
  for (let count = 0; count < 40; count++) {
    await fn8(2500);
    await props.reload?.();
    const value6 = computedValue.value,
      value7 = (arg.kindKey === 'character' ? value6?.characters : arg.kindKey === 'scene' ? value6?.scenes : value6?.props)?.find(arg2 => arg2.id === arg.id);
    if (value7 && fn(value7)) {
      set.value = new Set([...set.value].filter(item => item !== value5));
      return;
    }
  }
  set.value = new Set([...set.value].filter(item => item !== value5));
  toast2.info(t('detail.mat.genTimeout', {
    kind: arg.kind,
    name: arg.name
  }));
}
const set2 = ref(new Set());
function fn11(arg) {
  return set2.value.has(fn6(arg));
}
function fn12(arg) {
  const value5 = fn6(arg);
  if (set2.value.has(value5)) return;
  const element = document.createElement('input');
  element.type = 'file';
  element.accept = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
  element.onchange = async () => {
    const value6 = element.files?.[0];
    if (value6) {
      set2.value = new Set(set2.value).add(value5);
      try {
        const value7 = await uploadAPI.image(value6),
          value8 = {
            image_url: value7.path,
            local_path: value7.path
          };
        if (arg.kindKey === 'character') {
          await characterAPI.update(arg.id, value8);
        } else {
          if (arg.kindKey === 'scene') {
            await sceneAPI.update(arg.id, value8);
          } else {
            await propAPI.update(arg.id, value8);
          }
        }
        toast2.success(t('detail.mat.uploaded', {
          kind: arg.kind,
          name: arg.name
        }));
        await props.reload?.();
        if (character.value && character.value.kindKey === arg.kindKey && character.value.id === arg.id) {
          character.value = {
            ...character.value,
            image_url: value7.path,
            local_path: value7.path
          };
        }
      } catch (error) {
        showError(error);
      } finally {
        set2.value = new Set([...set2.value].filter(item => item !== value5));
      }
    }
  };
  element.click();
}
function fn13(arg) {
  state2.value = {
    open: true,
    src: fn3(arg),
    title: `${arg.kind} \xB7 ${arg.name}`
  };
}
function handleClick() {
  state2.value = {
    open: false,
    src: '',
    title: ''
  };
}
const state3 = ref(false);
const disabled = ref(false);
const character = ref(null);
function handleUpdated(arg, arg2) {
  const value5 = {
      ...arg2,
      voiceAudioUrl: arg2.voice_audio_url,
      voiceAudioName: arg2.voice_audio_name
    },
    value6 = computedValue.value?.characters?.find(arg3 => arg3.id === arg);
  if (value6) {
    Object.assign(value6, value5);
  }
  if (character.value?.kindKey === 'character' && character.value.id === arg) {
    Object.assign(character.value, value5);
  }
}
const state4 = reactive({});
function fn14(value5) {
  character.value = value5;
  Object.keys(state4).forEach(item => delete state4[item]);
  if (value5.kindKey === 'character') {
    Object.assign(state4, {
      name: value5.name || '',
      role: value5.role || '',
      appearance: value5.appearance || '',
      description: value5.description || '',
      styling: value5.styling || ''
    });
  } else {
    if (value5.kindKey === 'scene') {
      Object.assign(state4, {
        location: value5.location || '',
        time: value5.time || '',
        prompt: value5.prompt || '',
        lighting: value5.lighting || ''
      });
    } else {
      Object.assign(state4, {
        name: value5.name || '',
        type: value5.type || '',
        description: value5.description || ''
      });
    }
  }
  state4.finalPrompt = value5.finalPrompt || value5.final_prompt || '';
  state3.value = true;
}
const state5 = ref(false);
const state6 = reactive({
  active: false,
  text: '',
  step: 'writing_prompt'
});
const streamingText = createStreamingText(arg => {
  state6.active = arg.active;
  state6.text = arg.streamingText;
  state6.step = arg.step;
});
let value2 = null;
function handleCancel() {
  if (value2) {
    value2.abort();
    value2 = null;
  }
  streamingText.abort();
  state5.value = false;
  toast2.info(t('streaming.cancelledTask'));
}
async function fn15(arg) {
  const value5 = computedValue2.value;
  if (!value5) {
    toast2.error(t('detail.mat.needEpisodeForPrompt'));
    return;
  }
  if (state5.value) return;
  const abortController = new AbortController();
  value2 = abortController;
  state5.value = true;
  streamingText.begin('starting');
  try {
    const value6 = await dramaOverviewAPI.streamAssetFinalPrompt(arg.kindKey, arg.id, value5, true, undefined, undefined, {
      onStep: arg2 => streamingText.setStep(arg2 || 'writing_prompt'),
      onTextReset: () => streamingText.resetText(),
      onTextDelta: arg2 => streamingText.pushDelta(arg2)
    }, abortController.signal);
    if (abortController.signal.aborted) {
      streamingText.abort();
      return;
    }
    const value7 = value6?.final_prompt || value6?.finalPrompt || streamingText.state.streamingText;
    if (!value7) throw new Error(t('episode.asset.promptGenFailedRetry'));
    await streamingText.commit(value7, {
      applyDraft: finalPrompt => {
        character.value = {
          ...arg,
          finalPrompt
        };
        state4.finalPrompt = finalPrompt;
      }
    });
    toast2.success(t('episode.asset.promptGenerated'));
  } catch (error) {
    if (streamingText.abort(), isAbortError(error) || abortController.signal.aborted) return;
    showError(error);
  } finally {
    if (value2 === abortController) {
      value2 = null;
      state5.value = false;
    }
  }
}
function handleClick2() {
  if (value2) {
    value2.abort();
    value2 = null;
    streamingText.abort();
    state5.value = false;
  }
  state3.value = false;
  character.value = null;
}
onBeforeUnmount(() => {
  if (value2) {
    value2.abort();
    value2 = null;
  }
});
const copilotBridge = useCopilotBridge();
const value3 = {
  character_prompt: 'character',
  scene_prompt: 'scene',
  prop_prompt: 'prop'
};
const value4 = copilotBridge.onReveal(arg => {
  const value5 = value3[arg.type];
  return value5 ? (openEditByKey(value5, arg.id), true) : false;
});
onBeforeUnmount(value4);
async function flush() {
  const value5 = character.value;
  !value5 || (value5.finalPrompt || value5.final_prompt || '') === state4.finalPrompt || (await (value5.kindKey === 'character' ? characterAPI : value5.kindKey === 'scene' ? sceneAPI : propAPI).update(value5.id, {
    finalPrompt: state4.finalPrompt || null
  }), character.value = {
    ...value5,
    finalPrompt: state4.finalPrompt,
    final_prompt: state4.finalPrompt
  });
}
function handleApplied(finalPrompt) {
  state4.finalPrompt = finalPrompt;
  if (character.value) {
    character.value = {
      ...character.value,
      finalPrompt,
      final_prompt: finalPrompt
    };
  }
  props.reload?.();
}
async function handleClick3() {
  const value5 = character.value;
  if (value5) {
    if (value5.kindKey === 'character' && !String(state4.name ?? '').trim()) {
      toast2.error(t('episode.create.nameRequired'));
      return;
    }
    if (value5.kindKey === 'scene' && !String(state4.location ?? '').trim()) {
      toast2.error(t('detail.mat.locationRequired'));
      return;
    }
    if (value5.kindKey === 'prop' && !String(state4.name ?? '').trim()) {
      toast2.error(t('episode.create.nameRequired'));
      return;
    }
    disabled.value = true;
    try {
      const finalPrompt = state4.finalPrompt || null;
      if (value5.kindKey === 'character') {
        await characterAPI.update(value5.id, {
          name: state4.name,
          role: state4.role,
          appearance: state4.appearance,
          description: state4.description,
          styling: state4.styling,
          finalPrompt
        });
      } else {
        if (value5.kindKey === 'scene') {
          await sceneAPI.update(value5.id, {
            location: state4.location,
            time: state4.time,
            prompt: state4.prompt,
            lighting: state4.lighting,
            finalPrompt
          });
        } else {
          await propAPI.update(value5.id, {
            name: state4.name,
            type: state4.type,
            description: state4.description,
            finalPrompt
          });
        }
      }
      toast2.success(t('common.saved'));
      handleClick2();
      props.reload?.();
    } catch (error) {
      showError(error);
    } finally {
      disabled.value = false;
    }
  }
}
function openEditByKey(kindKey, arg) {
  const value5 = computedValue4.value.find(item => item.kindKey === kindKey && item.id === arg) || (() => {
    const value6 = computedValue.value,
      value7 = (kindKey === 'character' ? value6?.characters : kindKey === 'scene' ? value6?.scenes : value6?.props)?.find(arg2 => arg2.id === arg);
    if (!value7) return null;
    const kind = t(kindKey === 'character' ? 'common.role' : kindKey === 'scene' ? 'common.scene' : 'common.prop');
    return {
      ...value7,
      kind,
      kindKey
    };
  })();
  if (value5) {
    fn14(value5);
  }
}
function fn16() {
  try {
    const value5 = JSON.parse(fn_bxe(assetsLibFoldedKey, '[]'));
    return Array.isArray(value5) ? value5.filter(item => item in value) : [];
  } catch {
    return [];
  }
}
const state7 = ref(new Set(fn16()));
function fn17(arg) {
  return state7.value.has(arg);
}
function fn18(arg, arg2) {
  const set4 = new Set(state7.value);
  if (arg2) {
    set4.add(arg);
  } else {
    set4.delete(arg);
  }
  state7.value = set4;
  fn_vxe(assetsLibFoldedKey, JSON.stringify([...set4]));
}
function fn19(arg) {
  fn18(arg, !fn17(arg));
}
const libRoot = ref(null);
function setKind(arg) {
  if (arg in value) {
    state8.value = 'all';
    fn18(arg, false);
    nextTick(() => {
      const value5 = libRoot.value?.querySelector(`[data-kind-head="${arg}"]`);
      if (value5) {
        value5.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      } else {
        libRoot.value?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  }
}
const state8 = ref('all');
function fn20(arg) {
  return t('workbench.epShort', {
    n: String(fn_hy(arg)).padStart(2, '0')
  });
}
const computedValue7 = computed(() => {
  const value5 = computedValue.value,
    links4 = props.links;
  if (!value5) return [];
  const value6 = [...(value5.episodes || [])].sort((value8, value9) => fn_hy(value8) - fn_hy(value9)),
    map = new Map();
  for (const item of (value5.characters || []).filter(character2 => !character2.deleted_at && !character2.deletedAt)) {
    map.set(`character:${item.id}`, {
      ...item,
      kind: t('common.role'),
      kindKey: 'character'
    });
  }
  for (const item of (value5.scenes || []).filter(scene => !scene.deleted_at && !scene.deletedAt)) {
    map.set(`scene:${item.id}`, {
      ...item,
      kind: t('common.scene'),
      kindKey: 'scene'
    });
  }
  for (const item of (value5.props || []).filter(prop => !prop.deleted_at && !prop.deletedAt)) {
    map.set(`prop:${item.id}`, {
      ...item,
      kind: t('common.prop'),
      kindKey: 'prop'
    });
  }
  if (!links4) return value6.map(ep => ({
    ep,
    assets: [...map.values()]
  })).filter(item => item.assets.length);
  const characters = links4.characters || [],
    scenes = links4.scenes || [],
    props2 = links4.props || [],
    value7 = {
      character: 0,
      scene: 1,
      prop: 2
    };
  return value6.map(ep => {
    const assets = [];
    for (const character2 of characters) if (character2.episodes?.some(arg => arg.episode_id === ep.id)) {
      const value8 = map.get(`character:${character2.id}`);
      if (value8) {
        assets.push(value8);
      }
    }
    for (const scene of scenes) if (scene.episodes?.some(arg => arg.episode_id === ep.id)) {
      const value8 = map.get(`scene:${scene.id}`);
      if (value8) {
        assets.push(value8);
      }
    }
    for (const item of props2) if (item.episodes?.some(arg => arg.episode_id === ep.id)) {
      const value8 = map.get(`prop:${item.id}`);
      if (value8) {
        assets.push(value8);
      }
    }
    return assets.sort((value8, value9) => value7[value8.kindKey] - value7[value9.kindKey] || value8.id - value9.id), {
      ep,
      assets
    };
  }).filter(item => item.assets.length > 0);
});
function switchToEpisodeView(value5) {
  state8.value = 'episode';
  if (value5) {
    id.value = value5;
    nextTick(() => {
      document.querySelector(`[data-flow-id="asl-ep-${value5}"]`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    });
  }
}
const id = ref(null);
watch(computedValue7, arg => {
  if (arg.length && !id.value) {
    id.value = arg[0].ep.id;
  }
}, {
  immediate: true
});
function fn21(value5) {
  id.value = value5;
}
const computedValue8 = computed(() => computedValue7.value.find(item => item.ep.id === id.value) || null);
const computedValue9 = computed(() => {
  if (!computedValue8.value) return [];
  const assets = computedValue8.value.assets,
    list = [{
      kindKey: 'character',
      label: t('common.role'),
      items: assets.filter(asset => asset.kindKey === 'character')
    }, {
      kindKey: 'scene',
      label: t('common.scene'),
      items: assets.filter(asset => asset.kindKey === 'scene')
    }, {
      kindKey: 'prop',
      label: t('common.prop'),
      items: assets.filter(asset => asset.kindKey === 'prop')
    }];
  return state.value === 'all' ? list : list.filter(item => item.kindKey === state.value);
});
const computedValue10 = computed(() => {
  const ep = computedValue8.value?.ep;
  if (!ep) return {};
  const props2 = props.links?.props || [],
    value5 = {};
  for (const item of props2) {
    const value6 = item.episodes?.find(arg => arg.episode_id === ep.id);
    if (value6 && value6.importance != null) {
      value5[item.id] = value6.importance;
    }
  }
  return value5;
});
const computedValue11 = computed(() => {
  const set4 = new Set();
  for (const item of computedValue7.value) for (const asset of item.assets) {
    set4.add(`${asset.kindKey}:${asset.id}`);
  }
  return set4.size;
});
const set3 = new Set(['brand', 'muted', 'done', 'setup', 'rising', 'turn', 'climax', 'resolution', 'character', 'scene', 'prop']);
function fn22(arg) {
  return set3.has(arg) ? arg : 'muted';
}
const links2 = computed(() => {
  const value5 = computedValue7.value;
  if (!value5.length) return [];
  const list = [],
    value6 = id.value;
  if (value5.length <= 12) {
    const length = value5.length;
    for (let count = 0; count < length; count++) {
      const value7 = value5[count],
        active = value6 === value7.ep.id,
        tone = fn22(value7.ep.phase_key);
      list.push({
        from: 'asl-ep-root',
        to: `asl-ep-${value7.ep.id}`,
        tone,
        active,
        faint: !active,
        fromAt: length === 1 ? 0.5 : count / (length - 1)
      });
    }
  } else {
    list.push({
      from: 'asl-ep-root',
      to: `asl-ep-${value5[0].ep.id}`,
      tone: 'muted',
      faint: value6 !== value5[0].ep.id
    });
    for (let count = 0; count < value5.length - 1; count++) {
      list.push({
        from: `asl-ep-${value5[count].ep.id}`,
        to: `asl-ep-${value5[count + 1].ep.id}`,
        tone: 'muted',
        fromSide: 'right',
        toSide: 'left',
        noArrow: true
      });
    }
  }
  return value6 && list.push({
    from: `asl-ep-${value6}`,
    to: 'asl-ep-panel',
    active: true,
    tone: 'brand'
  }), list;
});
const computedValue12 = computed(() => {
  const characters = props.links?.characters || [],
    scenes = props.links?.scenes || [],
    props2 = props.links?.props || [],
    length = (computedValue.value?.episodes || []).length || 1;
  function fn32(arg) {
    const value5 = characters.find(character2 => character2.id === arg.id),
      lowerCase = (value5?.role || arg.role || '').toLowerCase();
    if (lowerCase === 'lead' || lowerCase === 'main' || lowerCase === '主角') return 'core';
    const length2 = value5?.episodes?.length || 0;
    return length > 0 && length2 >= length * 0.5 ? 'key' : 'minor';
  }
  function fn33(arg) {
    const length2 = scenes.find(scene => scene.id === arg.id)?.episodes?.length || 0;
    return length === 0 ? 'minor' : length2 >= length * 0.5 ? 'core' : length2 >= 2 ? 'key' : 'minor';
  }
  function fn34(arg) {
    const value5 = props2.find(item => item.id === arg.id),
      value6 = value5 ? Math.max(0, ...(value5.episodes || []).map(episode => episode.importance || 0)) : 0;
    return value6 >= 5 ? 'core' : value6 >= 3 ? 'key' : 'minor';
  }
  const items = [],
    items2 = [],
    items3 = [];
  for (const item of computedValue4.value) {
    const value5 = item.kindKey === 'character' ? fn32(item) : item.kindKey === 'scene' ? fn33(item) : fn34(item);
    if (value5 === 'core') {
      items.push(item);
    } else {
      if (value5 === 'key') {
        items2.push(item);
      } else {
        items3.push(item);
      }
    }
  }
  return [{
    key: 'core',
    label: t('assetsStage.lib.tierCore'),
    items
  }, {
    key: 'key',
    label: t('assetsStage.lib.tierKey'),
    items: items2
  }, {
    key: 'minor',
    label: t('assetsStage.lib.tierMinor'),
    items: items3
  }];
});
const state9 = ref('core');
watch([() => state8.value, computedValue12], ([arg]) => {
  if (arg !== 'importance') return;
  const value5 = computedValue12.value,
    value6 = value5.find(item => item.key === state9.value);
  if (!value6 || !value6.items.length) {
    const value7 = value5.find(item => item.items.length);
    if (value7) {
      state9.value = value7.key;
    }
  }
}, {
  immediate: true
});
function fn23(value5) {
  state9.value = value5;
}
const computedValue13 = computed(() => computedValue12.value.find(item => item.key === state9.value)?.items || []);
const computedValue14 = computed(() => {
  const value5 = computedValue13.value,
    list = [{
      kindKey: 'character',
      label: t('common.role'),
      items: value5.filter(item => item.kindKey === 'character')
    }, {
      kindKey: 'scene',
      label: t('common.scene'),
      items: value5.filter(item => item.kindKey === 'scene')
    }, {
      kindKey: 'prop',
      label: t('common.prop'),
      items: value5.filter(item => item.kindKey === 'prop')
    }];
  return state.value === 'all' ? list : list.filter(item => item.kindKey === state.value);
});
const links3 = computed(() => {
  const list = [],
    value5 = state9.value,
    value6 = {
      core: 'climax',
      key: 'brand',
      minor: 'muted'
    };
  for (const item of computedValue12.value) {
    list.push({
      from: 'asl-tier-root',
      to: `asl-tier-node-${item.key}`,
      tone: value6[item.key] || 'muted',
      active: value5 === item.key,
      faint: value5 !== item.key
    });
  }
  return value5 && list.push({
    from: `asl-tier-node-${value5}`,
    to: 'asl-tier-panel',
    active: true,
    tone: 'brand'
  }), list;
});
const state10 = ref(true);
const concurrency = ref(4);
const state11 = ref(false);
const done = ref(0);
const total = ref(0);
const state12 = ref(0);
const state13 = ref(false);
async function fn24() {
  try {
    const value5 = await aiConfigAPI.list('image');
    state10.value = !!(value5 && value5.length);
  } catch {
    state10.value = false;
  }
}
fn24();
const {
  isOpen
} = useSettingsDialog();
watch(isOpen, (arg, arg2) => {
  if (!arg && arg2) {
    fn24();
  }
});
function fn25() {
  return (state8.value === 'importance' ? computedValue12.value.flatMap(item => item.items) : state8.value === 'episode' ? computedValue8.value?.assets || [] : computedValue5.value).filter(item => !fn2(item) && !fn7(item));
}
async function fn26() {
  if (state11.value) return;
  if (!state10.value) {
    toast2.error(t('assetsStage.lib.noImageModel'));
    return;
  }
  const value5 = fn25();
  if (!value5.length) return;
  state11.value = true;
  done.value = 0;
  state12.value = 0;
  total.value = value5.length;
  state13.value = false;
  const list = [...value5];
  async function fn32(arg) {
    const value6 = computedValue2.value;
    if (!value6) {
      state12.value++;
      return;
    }
    const value7 = fn6(arg);
    if (set.value.has(value7)) {
      state12.value++;
      return;
    }
    set.value = new Set(set.value).add(value7);
    let image_generation_id = null;
    try {
      let value9;
      if (arg.kindKey === 'character') {
        value9 = await characterAPI.generateImage(arg.id, value6);
      } else {
        if (arg.kindKey === 'scene') {
          value9 = await sceneAPI.generateImage(arg.id, value6);
        } else {
          value9 = await propAPI.generateImage(arg.id, value6);
        }
      }
      image_generation_id = value9?.image_generation_id ?? null;
    } catch {
      set.value = new Set([...set.value].filter(item => item !== value7));
      if (!state13.value) {
        state12.value++;
      }
      return;
    }
    const count = 120;
    let value8 = false;
    for (let count2 = 0; count2 < count; count2++) {
      if (await fn8(2500), state13.value) {
        set.value = new Set([...set.value].filter(item => item !== value7));
        return;
      }
      await props.reload?.();
      const value9 = computedValue.value,
        value10 = (arg.kindKey === 'character' ? value9?.characters : arg.kindKey === 'scene' ? value9?.scenes : value9?.props)?.find(arg2 => arg2.id === arg.id);
      if (value10 && fn(value10)) {
        value8 = true;
        break;
      }
      if (image_generation_id) try {
        if ((await taskAPI.diagnostics(image_generation_id))?.status === 'failed') break;
      } catch {}
    }
    set.value = new Set([...set.value].filter(item => item !== value7));
    if (!state13.value) {
      if (value8) {
        done.value++;
      } else {
        state12.value++;
      }
    }
  }
  async function fn33() {
    for (; list.length && !state13.value;) {
      const value6 = list.shift();
      if (!value6) break;
      await fn32(value6);
    }
  }
  const length = Math.max(1, concurrency.value);
  await Promise.all(Array.from({
    length
  }, () => fn33()));
  state11.value = false;
  if (!state13.value) {
    if (state12.value) {
      toast2.warning(t('assetsStage.lib.generateFailed', {
        n: state12.value
      }));
    } else {
      toast2.success(t('assetsStage.lib.generateDone'));
    }
  }
}
function handleClick4() {
  state13.value = true;
}
const state14 = ref(null);
const state15 = ref(false);
const checked = ref(false);
const state16 = ref([]);
async function fn27() {
  const id2 = computedValue.value?.id;
  if (id2) try {
    const deletedAssets = await const_dramas11.getDeletedAssets(id2),
      fn32 = (kindKey, arg) => ({
        id: arg.id,
        kindKey,
        name: arg.name || arg.location || '',
        image_url: arg.image_url || null,
        deleted_at: arg.deleted_at || null,
        episode_numbers: arg.episode_numbers || []
      });
    state16.value = [...(deletedAssets.characters || []).map(character2 => fn32('character', character2)), ...(deletedAssets.scenes || []).map(scene => fn32('scene', scene)), ...(deletedAssets.props || []).map(prop => fn32('prop', prop))];
  } catch {}
}
onMounted(() => {
  fn27();
  settingsAPI.imageBatchConcurrency().then(result => {
    concurrency.value = result.concurrency;
  }).catch(() => {});
});
watch(() => computedValue.value?.id, arg => {
  if (arg) {
    fn27();
  }
});
async function fn28(material) {
  state15.value = true;
  state14.value = {
    material,
    impact: null
  };
  try {
    const deleteImpact = await const_dramas11.getDeleteImpact(fn29(material.kindKey), material.id);
    state14.value = {
      material,
      impact: deleteImpact
    };
    checked.value = false;
  } catch (error) {
    state14.value = null;
    showError(error);
  } finally {
    state15.value = false;
  }
}
function fn29(arg) {
  return arg === 'character' ? 'characters' : arg === 'scene' ? 'scenes' : 'props';
}
function handleClick5() {
  state14.value = null;
}
async function handleClick6() {
  const value5 = state14.value;
  if (!value5) return;
  const material = value5.material;
  state14.value = null;
  try {
    await const_dramas11.deleteAsset(fn29(material.kindKey), material.id);
    const name = material.name || material.location || '';
    toast2(t('assetsStage.lib.deleteToast', {
      name
    }), {
      action: {
        label: t('assetsStage.lib.undoDelete'),
        onClick: () => fn30(material.id, material.kindKey)
      },
      duration: 6000
    });
    await props.reload?.();
    await fn27();
  } catch (error) {
    if (value5.impact?.blocked) {
      toast2.error(t('assetsStage.lib.deleteBlocked', {
        reason: value5.impact.blocked_reason || ''
      }));
    } else {
      showError(error);
    }
  }
}
async function fn30(arg, arg2) {
  try {
    const value5 = await const_dramas11.restoreAsset(fn29(arg2), arg);
    if (value5?.unbound_storyboards > 0) {
      toast2.success(t('assetsStage.lib.restoredUnbound', {
        n: value5.unbound_storyboards
      }));
    } else {
      toast2.success(t('assetsStage.lib.restored'));
    }
    await props.reload?.();
    await fn27();
  } catch (error) {
    showError(error);
  }
}
async function fn31(arg) {
  try {
    const value5 = await const_dramas11.restoreAsset(fn29(arg.kindKey), arg.id);
    if (value5?.unbound_storyboards > 0) {
      toast2.success(t('assetsStage.lib.restoredUnbound', {
        n: value5.unbound_storyboards
      }));
    } else {
      toast2.success(t('assetsStage.lib.restored'));
    }
    await props.reload?.();
    await fn27();
  } catch (error) {
    if (error?.status === 409 || error?.statusCode === 409) {
      toast2.error(t('assetsStage.lib.restoreConflict', {
        reason: error?.message || ''
      }));
    } else {
      showError(error);
    }
  }
}
defineExpose({
  openEditByKey,
  setKind,
  switchToEpisodeView
});
</script>

<template>
  <div ref_key="libRoot" ref="libRoot" class="asset-lib">
    <div class="asset-toolbar">
      <div class="seg seg-sm asset-view-seg">
        <button type="button" class="seg-item" :class="{ on: state8 === 'all' }" @click="state8 = 'all'">{{ t('assetsStage.lib.viewAll') }}</button>
        <button type="button" class="seg-item" :class="{ on: state8 === 'episode' }" @click="state8 = 'episode'">{{ t('assetsStage.lib.viewEpisode') }}</button>
        <button
          type="button"
          class="seg-item"
          :class="{ on: state8 === 'importance' }"
          @click="state8 = 'importance'"
        >{{ t('assetsStage.lib.viewImportance') }}</button>
      </div>
      <div class="asset-gen-all-wrap">
        <template v-if="state11">
          <span class="gen-all-progress">{{ t('assetsStage.lib.generatingProgress', { done: done, total: total }) }}</span>
          <button type="button" class="btn btn-sm" @click="handleClick4">{{ t('assetsStage.lib.cancelGenerate') }}</button>
        </template>
        <span v-if="false" />
      </div>
    </div>
    <div v-if="!computedValue4.length &amp;&amp; state8 === 'all'" class="empty-state">
      <div class="empty-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg></div>
      <p class="empty-title">{{ filterKeys ? t('assetsStage.lib.emptyEpisode') : t('detail.assets.emptyTitle') }}</p>
      <p class="empty-desc">{{ filterKeys ? t('assetsStage.lib.emptyEpisodeDesc') : t('assetsStage.lib.emptyDesc') }}</p>
    </div>
    <div v-if="computedValue4.length &amp;&amp; state8 === 'all'" class="asset-groups">
      <template v-for="item in computedValue6" :key="item.kindKey">
        <template v-if="item.items.length">
          <button
            v-if="state === 'all'"
            type="button"
            class="asset-group-head"
            :class="[fn4(item.kindKey), { 'is-folded': fn17(item.kindKey) }]"
            :data-kind-head="item.kindKey"
            :aria-expanded="!fn17(item.kindKey)"
            @click="fn19(item.kindKey)"
          >
            <span class="group-icon">
              <svg
                v-if="item.kindKey === 'character'"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <svg
                v-else-if="item.kindKey === 'scene'"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <svg
                v-else
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
                />
                <path d="M3.27 6.96 12 12l8.73-5.04M12 22.08V12" />
              </svg>
            </span>
            <span class="group-label">{{ item.label }}</span>
            <span class="group-count">{{ item.items.length }}</span>
            <span class="group-fold">
              <span>{{ fn17(item.kindKey) ? t('assetsStage.tree.expand') : t('assetsStage.tree.collapse') }}</span>
              <svg
                class="group-fold-icon"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          </button>
          <div
            class="ag-fold"
            :class="{ folded: state === 'all' &amp;&amp; fn17(item.kindKey) }"
            :inert="state === 'all' &amp;&amp; fn17(item.kindKey) || undefined"
          >
            <div class="ag-fold-inner">
              <div v-if="item.kindKey === 'character'" class="character-asset-grid">
                <AssetCard
                  v-for="item2 in item.items"
                  :key="'character-' + item2.id"
                  :m="item2"
                  :pending="fn7(item2)"
                  :uploading="fn11(item2)"
                  @generate="fn9(item2)"
                  @upload="fn12(item2)"
                  @delete="fn28(item2)"
                  @edit="fn14(item2)"
                  @view="fn13(item2)"
                  @voice-updated="(arg, arg2) => handleUpdated(arg, arg2)"
                />
              </div>
              <div v-else class="asset-grid">
                <AssetCard
                  v-for="item2 in item.items"
                  :key="item.kindKey + '-' + item2.id"
                  :m="item2"
                  :pending="fn7(item2)"
                  :uploading="fn11(item2)"
                  @generate="fn9(item2)"
                  @upload="fn12(item2)"
                  @delete="fn28(item2)"
                  @edit="fn14(item2)"
                  @view="fn13(item2)"
                />
              </div>
            </div>
          </div>
        </template>
      </template>
      <div v-if="state !== 'all' &amp;&amp; !computedValue5.length" class="empty-state">
        <div class="empty-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg></div>
        <p class="empty-title">{{ t('detail.assets.emptyKindTitle', { kind: fn5(state) }) }}</p>
        <p class="empty-desc">{{ t('detail.assets.emptyKindDesc', { kind: fn5(state) }) }}</p>
      </div>
    </div>
    <div
      v-if="state8 === 'episode'"
      class="asl-ep-tree"
      :class="{ 'is-chain': computedValue7.length > 12 }"
      style="position:relative"
    >
      <FlowLinks :links="links2" :animate="true" />
      <div v-if="!computedValue7.length" class="empty-state">
        <div class="empty-icon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg></div>
        <p class="empty-title">{{ t('detail.assets.emptyTitle') }}</p>
        <p class="empty-desc">{{ t('assetsStage.lib.emptyDesc') }}</p>
      </div>
      <template v-else>
        <div class="asl-ep-root-row">
          <div data-flow-id="asl-ep-root" class="asl-ep-root-node">
            <span class="asl-ep-root-title">{{ computedValue?.title }}</span>
            <span class="asl-ep-root-sub">{{ t('assetsStage.lib.epTreeRootTotal', { n: computedValue11 }) }}</span>
          </div>
        </div>
        <div class="asl-ep-nodes-wrap">
          <div class="asl-ep-nodes-row">
            <div
              v-for="item in computedValue7"
              :key="item.ep.id"
              :data-flow-id="`asl-ep-${item.ep.id}`"
              :data-ep-id="item.ep.id"
              class="asl-ep-node"
              :class="{ 'is-selected': id === item.ep.id }"
              @click="fn21(item.ep.id)"
            >
              <span
                class="asl-ep-node-phase"
                :class="item.ep.phase_key ? `phase-bg-${item.ep.phase_key}` : 'phase-bg-muted'"
              />
              <span class="asl-ep-node-kicker">{{ fn20(item.ep) }}</span>
              <span class="asl-ep-node-title">{{ item.ep.title || fn20(item.ep) }}</span>
              <span class="asl-ep-node-count">{{ item.assets.length }}</span>
            </div>
          </div>
        </div>
        <Transition name="asl-panel">
          <div v-if="id" class="asl-ep-panel" style="position:relative">
            <BranchAnchor :target="`asl-ep-${id}`" flow-id="asl-ep-panel" />
            <template v-if="computedValue8">
              <div v-if="!computedValue8.assets.length" class="empty-state" style="min-height:140px">
                <p class="empty-title">{{ t('assetsStage.lib.epTreeEmpty') }}</p>
              </div>
              <template v-else>
                <template v-for="item in computedValue9" :key="item.kindKey">
                  <template v-if="item.items.length">
                    <button
                      v-if="state === 'all'"
                      type="button"
                      class="asset-group-head"
                      :class="[fn4(item.kindKey), { 'is-folded': fn17(item.kindKey) }]"
                      :data-kind-head="item.kindKey"
                      :aria-expanded="!fn17(item.kindKey)"
                      @click="fn19(item.kindKey)"
                    >
                      <span class="group-icon">
                        <svg
                          v-if="item.kindKey === 'character'"
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.9"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        <svg
                          v-else-if="item.kindKey === 'scene'"
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.9"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <svg
                          v-else
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.9"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <path
                            d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
                          />
                          <path d="M3.27 6.96 12 12l8.73-5.04M12 22.08V12" />
                        </svg>
                      </span>
                      <span class="group-label">{{ item.label }}</span>
                      <span class="group-count">{{ item.items.length }}</span>
                      <span class="group-fold">
                        <span>{{ fn17(item.kindKey) ? t('assetsStage.tree.expand') : t('assetsStage.tree.collapse') }}</span>
                        <svg
                          class="group-fold-icon"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2.2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </button>
                    <div
                      class="ag-fold"
                      :class="{ folded: state === 'all' &amp;&amp; fn17(item.kindKey) }"
                      :inert="state === 'all' &amp;&amp; fn17(item.kindKey) || undefined"
                    >
                      <div class="ag-fold-inner">
                        <div v-if="item.kindKey === 'character'" class="character-asset-grid">
                          <AssetCard
                            v-for="item2 in item.items"
                            :key="'ep-char-' + item2.id"
                            :m="item2"
                            :pending="fn7(item2)"
                            :uploading="fn11(item2)"
                            @generate="fn9(item2)"
                            @upload="fn12(item2)"
                            @delete="fn28(item2)"
                            @edit="fn14(item2)"
                            @view="fn13(item2)"
                            @voice-updated="(arg, arg2) => handleUpdated(arg, arg2)"
                          />
                        </div>
                        <div v-else class="asset-grid">
                          <AssetCard
                            v-for="item2 in item.items"
                            :key="'ep-mat-' + item.kindKey + '-' + item2.id"
                            :m="item2"
                            :pending="fn7(item2)"
                            :uploading="fn11(item2)"
                            :episode-importance="item.kindKey === 'prop' &amp;&amp; computedValue10[item2.id] || null"
                            @generate="fn9(item2)"
                            @upload="fn12(item2)"
                            @delete="fn28(item2)"
                            @edit="fn14(item2)"
                            @view="fn13(item2)"
                          />
                        </div>
                      </div>
                    </div>
                  </template>
                </template>
                <div
                  v-if="state !== 'all' &amp;&amp; !computedValue9.some(item => item.items.length)"
                  class="empty-state"
                  style="min-height:120px"
                >
                  <p class="empty-title">{{ t('detail.assets.emptyKindTitle', { kind: fn5(state) }) }}</p>
                </div>
              </template>
            </template>
          </div>
        </Transition>
      </template>
    </div>
    <div v-if="state8 === 'importance'" class="asl-tier-tree" style="position:relative">
      <FlowLinks :links="links3" :animate="true" />
      <div class="asl-tier-root-row">
        <div data-flow-id="asl-tier-root" class="asl-tier-root-node">
          <span class="asl-tier-root-title">{{ t('assetsStage.lib.tierTreeTitle') }}</span>
          <span class="asl-tier-root-sub">{{ t('assetsStage.lib.tierTreeTotal', { n: computedValue4.length }) }}</span>
        </div>
      </div>
      <div class="asl-tier-nodes-row">
        <div
          v-for="item in computedValue12"
          :key="item.key"
          :data-flow-id="`asl-tier-node-${item.key}`"
          :class="['asl-tier-node', `asl-tier-${item.key}`, { 'is-selected': state9 === item.key }]"
          @click="fn23(item.key)"
        >
          <span class="asl-tier-node-label">{{ item.label }}</span>
          <span class="asl-tier-node-count">{{ item.items.length }}</span>
        </div>
      </div>
      <Transition name="asl-panel">
        <div v-if="state9" class="asl-tier-panel" style="position:relative">
          <BranchAnchor :target="`asl-tier-node-${state9}`" flow-id="asl-tier-panel" />
          <template v-if="computedValue13">
            <div v-if="!computedValue13.length" class="empty-state" style="min-height:140px">
              <p class="empty-title">{{ t('assetsStage.lib.tierTreeEmpty') }}</p>
            </div>
            <template v-else>
              <template v-for="item in computedValue14" :key="item.kindKey">
                <template v-if="item.items.length">
                  <button
                    v-if="state === 'all'"
                    type="button"
                    class="asset-group-head"
                    :class="[fn4(item.kindKey), { 'is-folded': fn17(item.kindKey) }]"
                    :data-kind-head="item.kindKey"
                    :aria-expanded="!fn17(item.kindKey)"
                    @click="fn19(item.kindKey)"
                  >
                    <span class="group-icon">
                      <svg
                        v-if="item.kindKey === 'character'"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.9"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <svg
                        v-else-if="item.kindKey === 'scene'"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.9"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <svg
                        v-else
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.9"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path
                          d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
                        />
                        <path d="M3.27 6.96 12 12l8.73-5.04M12 22.08V12" />
                      </svg>
                    </span>
                    <span class="group-label">{{ item.label }}</span>
                    <span class="group-count">{{ item.items.length }}</span>
                    <span class="group-fold">
                      <span>{{ fn17(item.kindKey) ? t('assetsStage.tree.expand') : t('assetsStage.tree.collapse') }}</span>
                      <svg
                        class="group-fold-icon"
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>
                  <div
                    class="ag-fold"
                    :class="{ folded: state === 'all' &amp;&amp; fn17(item.kindKey) }"
                    :inert="state === 'all' &amp;&amp; fn17(item.kindKey) || undefined"
                  >
                    <div class="ag-fold-inner">
                      <div v-if="item.kindKey === 'character'" class="character-asset-grid">
                        <AssetCard
                          v-for="item2 in item.items"
                          :key="'tier-char-' + item2.id"
                          :m="item2"
                          :pending="fn7(item2)"
                          :uploading="fn11(item2)"
                          @generate="fn9(item2)"
                          @upload="fn12(item2)"
                          @delete="fn28(item2)"
                          @edit="fn14(item2)"
                          @view="fn13(item2)"
                          @voice-updated="(arg, arg2) => handleUpdated(arg, arg2)"
                        />
                      </div>
                      <div v-else class="asset-grid">
                        <AssetCard
                          v-for="item2 in item.items"
                          :key="'tier-mat-' + item.kindKey + '-' + item2.id"
                          :m="item2"
                          :pending="fn7(item2)"
                          :uploading="fn11(item2)"
                          @generate="fn9(item2)"
                          @upload="fn12(item2)"
                          @delete="fn28(item2)"
                          @edit="fn14(item2)"
                          @view="fn13(item2)"
                        />
                      </div>
                    </div>
                  </div>
                </template>
              </template>
              <div
                v-if="state !== 'all' &amp;&amp; !computedValue14.some(item => item.items.length)"
                class="empty-state"
                style="min-height:120px"
              >
                <p class="empty-title">{{ t('detail.assets.emptyKindTitle', { kind: fn5(state) }) }}</p>
              </div>
            </template>
          </template>
        </div>
      </Transition>
    </div>
    <details v-if="state16.length" class="deleted-drawer">
      <summary class="deleted-drawer-head">{{ t('assetsStage.lib.trashCount', { n: state16.length }) }}</summary>
      <ul class="deleted-list">
        <li v-for="item in state16" :key="item.kindKey + ':' + item.id" class="deleted-item">
          <div class="deleted-thumb">
            <img
              v-if="item.image_url"
              :src="thumbUrl(item.image_url.startsWith('/') || /^https?:/.test(item.image_url) ? item.image_url : '/' + item.image_url)"
              loading="lazy"
            >
            <svg
              v-else-if="item.kindKey === 'character'"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <svg
              v-else-if="item.kindKey === 'scene'"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <svg
              v-else
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
              />
            </svg>
          </div>
          <div class="deleted-info">
            <span class="deleted-name">{{ item.name }}</span>
            <span v-if="item.episode_numbers?.length" class="deleted-eps dim">{{ item.episode_numbers.map(episode_number => t('workbench.epShort', { n: String(episode_number).padStart(2, '0') })).join(' · ') }}</span>
            <span v-if="item.deleted_at" class="deleted-time dim">{{ new Date(item.deleted_at).toLocaleDateString() }}</span>
          </div>
          <button type="button" class="btn btn-sm" @click="fn31(item)">{{ t('assetsStage.lib.restore') }}</button>
        </li>
      </ul>
    </details>
    <div v-if="state14" class="sh-overlay mat-delete-overlay" @click.self="handleClick5">
      <section
        class="sh-dialog mat-delete-dialog"
        role="dialog"
        :aria-label="t('assetsStage.lib.deleteTitle', { kind: state14.material.kind })"
      >
        <header class="sh-dialog-head mat-delete-head">
          <h2 class="sh-dialog-title mat-delete-title">{{ t('assetsStage.lib.deleteTitle', { kind: state14.material.kind }) }}</h2>
          <button type="button" class="sh-icon-btn dialog-close" @click="handleClick5">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>
        <div class="dialog-body mat-delete-body">
          <div v-if="state15" class="mat-delete-loading">
            <span class="ring-spinner" />
          </div>
          <template v-else-if="state14.impact">
            <p v-if="state14.impact.blocked" class="mat-delete-blocked"><svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg> {{ t('assetsStage.lib.deleteBlocked', { reason: state14.impact.blocked_reason || '' }) }}</p>
            <template v-else>
              <p class="mat-delete-impact-label">{{ t('assetsStage.lib.deleteImpact', { kind: state14.material.kind, name: state14.material.name || state14.material.location }) }}</p>
              <ul v-if="state14.impact.episodes?.length" class="mat-delete-episodes">
                <li
                  v-for="episode in state14.impact.episodes"
                  :key="episode.episode_id"
                  class="mat-delete-ep-item"
                >
                  <span class="mat-delete-ep-name">{{ t('workbench.epShort', { n: String(episode.episode_number).padStart(2, '0') }) }} · {{ episode.title || '' }}</span>
                  <span v-if="episode.locked" class="mat-delete-ep-badge badge-locked">{{ t('workbench.locked') }}</span>
                  <span v-if="episode.mentioned_in_script" class="mat-delete-ep-badge badge-script">{{ t('assetsStage.lib.inScript') }}</span>
                  <span v-if="episode.storyboard_bindings > 0" class="mat-delete-ep-badge badge-sb">{{ t('assetsStage.lib.sbBindings', { n: episode.storyboard_bindings }) }}</span>
                </li>
              </ul>
              <label v-if="state14.impact.episodes?.length" class="mat-delete-rewrite-check">
                <span class="custom-checkbox" :class="{ checked: checked }" @click.stop="checked = !checked">
                  <svg
                    v-if="checked"
                    width="10"
                    height="10"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="1 6 4.5 9.5 11 2.5" />
                  </svg>
                </span>
                <input v-model="checked" type="checkbox" class="sr-only">
                <span>{{ t('assetsStage.lib.deleteRewrite', { kind: state14.material.kind }) }}</span>
              </label>
            </template>
          </template>
        </div>
        <footer class="sh-dialog-foot mat-delete-foot">
          <button type="button" class="sh-btn sh-btn-secondary" @click="handleClick5">{{ t('common.close') }}</button>
          <button
            v-if="state14.impact &amp;&amp; !state14.impact.blocked &amp;&amp; !state15"
            type="button"
            class="sh-btn btn-danger"
            @click="handleClick6"
          >{{ t('assetsStage.lib.deleteConfirm') }}</button>
        </footer>
      </section>
    </div>
    <div v-if="state3 &amp;&amp; character" class="sh-overlay mat-detail-overlay" @click.self="handleClick2">
      <section class="sh-dialog mat-detail-dialog" :aria-label="t('detail.mat.dialogAria')">
        <header class="sh-dialog-head mat-detail-head">
          <div class="mat-detail-title-block">
            <span class="mat-detail-kicker">{{ character.kindKey === 'character' ? t('episode.asset.typeChar') : character.kindKey === 'scene' ? t('episode.asset.typeScene') : t('episode.asset.typeProp') }}</span>
            <h2 class="sh-dialog-title mat-detail-title">{{ character.name || t('detail.mat.unnamed') }}</h2>
          </div>
          <div class="mat-detail-head-actions">
            <span v-if="character.kindKey === 'character'" class="tag">{{ character.role || t('common.role') }}</span>
            <span v-else-if="character.kindKey === 'prop'" class="tag">{{ character.type || t('common.prop') }}</span>
            <span v-else class="tag">{{ character.time || t('episode.asset.noTime') }}</span>
            <button type="button" class="sh-icon-btn dialog-close" @click="handleClick2">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </header>
        <div class="dialog-body mat-detail-body">
          <div class="mat-detail-shell">
            <aside class="mat-detail-preview-panel">
              <div class="mat-detail-section-title">
                <span>{{ t('episode.asset.visualPreview') }}</span>
                <span class="mat-detail-state" :class="fn2(character) ? 'is-ready' : ''">{{ fn2(character) ? t('episode.asset.ready') : t('episode.asset.todo') }}</span>
              </div>
              <button
                type="button"
                class="mat-detail-media-frame"
                :disabled="!fn2(character)"
                @click.stop="fn13(character)"
              >
                <img
                  v-if="fn2(character)"
                  :src="thumbUrl(fn3(character))"
                  @error="useImageFallback($event, fn3(character))"
                >
                <span v-else class="mat-detail-media-empty">
                  <svg
                    v-if="character.kindKey === 'character'"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linecap="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <svg
                    v-else-if="character.kindKey === 'prop'"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path
                      d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"
                    />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                  <svg
                    v-else
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.3"
                    stroke-linecap="round"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
              </button>
              <div class="mat-detail-meta-row">
                <div class="mat-detail-meta-item">
                  <span>{{ t('episode.asset.kindLabel') }}</span>
                  <strong>{{ character.kindKey === 'character' ? t('episode.asset.charPortrait') : character.kindKey === 'prop' ? t('common.prop') : t('episode.asset.sceneImage') }}</strong>
                </div>
                <div class="mat-detail-meta-item">
                  <span>{{ character.kindKey === 'character' ? t('episode.asset.roleLabel') : character.kindKey === 'prop' ? t('episode.asset.propTypeLabel') : t('episode.asset.timeLabel') }}</span>
                  <strong>{{ character.kindKey === 'character' ? character.role || t('common.role') : character.kindKey === 'prop' ? character.type || t('common.prop') : character.time || t('episode.asset.noTime') }}</strong>
                </div>
              </div>
              <CharacterVoice
                v-if="character.kindKey === 'character'"
                :key="character.id"
                :character="character"
                @updated="handleUpdated"
              />
            </aside>
            <section class="mat-detail-editor-panel">
              <div class="mat-detail-section-title">
                <span>{{ t('episode.asset.editInfo') }}</span>
                <span class="dim">{{ character.kindKey === 'character' ? t('episode.asset.editHintChar') : character.kindKey === 'prop' ? t('episode.asset.editHintProp') : t('episode.asset.editHintScene') }}</span>
              </div>
              <div v-if="character.kindKey === 'prop'" class="mat-detail-edit-grid mat-detail-edit-grid--prop">
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.create.name') }}</span>
                  <input
                    v-model="state4.name"
                    class="input"
                    :placeholder="t('episode.create.namePlaceholderProp')"
                  >
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.create.typeField') }}</span>
                  <input v-model="state4.type" class="input" :placeholder="t('detail.mat.propTypePlaceholder')">
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.asset.appearanceOfObject') }}</span>
                  <textarea
                    v-model="state4.description"
                    class="textarea mat-detail-textarea"
                    rows="6"
                    :placeholder="t('episode.asset.appearancePlaceholder')"
                  ></textarea>
                </label>
              </div>
              <div
                v-else-if="character.kindKey === 'character'"
                class="mat-detail-edit-grid mat-detail-edit-grid--character"
              >
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.create.name') }}</span>
                  <input
                    v-model="state4.name"
                    class="input"
                    :placeholder="t('episode.create.namePlaceholderChar')"
                  >
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.create.roleField') }}</span>
                  <input v-model="state4.role" class="input" :placeholder="t('episode.create.rolePlaceholder')">
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.asset.appearanceField') }}</span>
                  <textarea
                    v-model="state4.appearance"
                    class="textarea mat-detail-textarea"
                    rows="5"
                    :placeholder="t('episode.asset.appearanceFieldPlaceholder')"
                  ></textarea>
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.asset.stylingField') }}</span>
                  <textarea
                    v-model="state4.styling"
                    class="textarea mat-detail-textarea"
                    rows="5"
                    :placeholder="t('episode.asset.stylingFieldPlaceholder')"
                  ></textarea>
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('detail.mat.personaField') }}</span>
                  <textarea
                    v-model="state4.description"
                    class="textarea mat-detail-textarea"
                    rows="4"
                    :placeholder="t('detail.mat.personaPlaceholder')"
                  ></textarea>
                </label>
              </div>
              <div v-else class="mat-detail-edit-grid mat-detail-edit-grid--scene">
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.create.location') }}</span>
                  <input
                    v-model="state4.location"
                    class="input"
                    :placeholder="t('detail.mat.locationPlaceholder')"
                  >
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.create.time') }}</span>
                  <input v-model="state4.time" class="input" :placeholder="t('detail.mat.timePlaceholder')">
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.asset.sceneDescField') }}</span>
                  <textarea
                    v-model="state4.prompt"
                    class="textarea mat-detail-textarea"
                    rows="5"
                    :placeholder="t('episode.asset.sceneDescPlaceholder')"
                  ></textarea>
                </label>
                <label class="mat-detail-edit-field">
                  <span>{{ t('episode.asset.sceneLightField') }}</span>
                  <textarea
                    v-model="state4.lighting"
                    class="textarea mat-detail-textarea"
                    rows="5"
                    :placeholder="t('episode.asset.sceneLightPlaceholder')"
                  ></textarea>
                </label>
              </div>
            </section>
          </div>
          <section class="mat-detail-prompt-panel">
            <div class="mat-detail-section-title">
              <span>{{ t('detail.mat.finalPromptLabel') }}</span>
              <span class="dim">{{ t('detail.mat.finalPromptSub') }}</span>
              <button
                class="btn btn-sm mat-detail-prompt-gen"
                :disabled="state5 || !computedValue2"
                :title="computedValue2 ? t('detail.mat.genPromptTitle') : t('detail.mat.needEpisodeFirst')"
                @click="fn15(character)"
              ><svg
                  v-if="!state5"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12 3v3m0 12v3m9-9h-3M6 12H3m13.5-6.5L14 8m-4 8-2.5 2.5m11 0L16 16M8 8 5.5 5.5" />
                  <circle cx="12" cy="12" r="3" />
                </svg> {{ state5 ? t('episode.asset.generating') + '…' : state4.finalPrompt ? t('episode.sb.regenPrompt') : t('episode.asset.genPrompt') }}</button>
            </div>
            <template v-if="state5">
              <div class="mat-detail-prompt-stream">
                <StreamingText
                  :text="state6.text"
                  :streaming="true"
                  :placeholder="t('streaming.waitingPrompt')"
                  max-height="150px"
                  compact=""
                />
              </div>
              <LiveStatusLine :step="state6.step || 'writing_prompt'" cancellable="" @cancel="handleCancel" />
            </template>
            <CopilotEditableField
              v-else
              :target="{ type: `${character.kindKey}_prompt`, id: character.id }"
              :text="state4.finalPrompt"
              :label="t('copilot.target.assetPrompt')"
              :flush="flush"
              @applied="handleApplied"
            >
              <textarea
                v-model="state4.finalPrompt"
                class="textarea mat-detail-prompt-text"
                rows="5"
                :placeholder="t('detail.mat.promptPlaceholder')"
              ></textarea>
            </CopilotEditableField>
          </section>
        </div>
        <footer class="sh-dialog-foot mat-detail-foot">
          <div class="mat-detail-primary-actions" style="margin-left:auto">
            <button type="button" class="sh-btn sh-btn-ghost" @click="handleClick2">{{ t('common.close') }}</button>
            <button
              type="button"
              class="sh-btn sh-btn-secondary"
              :disabled="fn11(character)"
              @click="fn12(character)"
            ><span v-if="fn11(character)" class="ring-spinner sm" /><svg
                v-else
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg> {{ t('episode.asset.uploadImage') }}</button>
            <span v-if="false" />
            <button type="button" class="sh-btn sh-btn-primary" :disabled="disabled" @click="handleClick3">{{ disabled ? t('detail.mat.saving') : t('episode.asset.saveChanges') }}</button>
          </div>
        </footer>
      </section>
    </div>
    <div v-if="state2.open" class="sh-overlay viewer-overlay" @click.self="handleClick">
      <div class="sh-dialog viewer-dialog">
        <div class="viewer-head">
          <span class="viewer-title">{{ state2.title }}</span>
          <button type="button" class="sh-icon-btn dialog-close" @click="handleClick">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <img :src="state2.src" :alt="state2.title" class="viewer-img">
      </div>
    </div>
  </div>
</template>

<style scoped>
.asset-lib {
  min-width: 0;
}

.asset-grid {
  align-items: stretch;
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill,minmax(190px,1fr));
}

.character-asset-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(auto-fill,minmax(230px,260px));
  justify-content: start;
}

.asset-group-head {
  align-items: center;
  background: var(--bg-1);
  border: none;
  border-left: 3px solid var(--text-3);
  border-radius: var(--radius);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  gap: 8px;
  margin: 4px 0 14px;
  padding: 7px 10px 7px 14px;
  text-align: left;
  transition: background .16s var(--ease-out),margin .26s var(--ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: 100%;
}

.asset-group-head .group-icon {
  color: var(--text-2);
  display: inline-flex;
}

.asset-group-head .group-label {
  letter-spacing: .02em;
}

.asset-group-head .group-count {
  background: var(--bg-2);
  border-radius: 99px;
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 600;
  margin-left: auto;
  padding: 1px 9px;
}

.asset-group-head.is-character,
.asset-group-head.is-prop,
.asset-group-head.is-scene {
  background: var(--surface-muted);
  border-left-color: var(--text-0);
  color: var(--text-0);
}

.asset-group-head .group-icon {
  color: var(--text-1);
}

.asset-group-head:hover {
  background: var(--bg-hover);
}

.asset-group-head:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.asset-group-head.is-folded {
  margin-bottom: 8px;
}

.group-fold {
  align-items: center;
  color: var(--text-2);
  display: inline-flex;
  font-size: 12px;
  font-weight: 600;
  gap: 3px;
  justify-content: flex-end;
  min-width: 52px;
}

.group-fold-icon {
  transform: rotate(180deg);
  transition: transform .22s var(--ease-out);
}

.asset-group-head.is-folded .group-fold-icon {
  transform: rotate(0);
}

.ag-fold {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows .26s var(--ease-out),opacity .2s var(--ease-out);
}

.ag-fold.folded {
  grid-template-rows: 0fr;
  opacity: 0;
}

.ag-fold-inner {
  margin: -6px -6px 0;
  min-height: 0;
  overflow: hidden;
  padding: 6px 6px 12px;
  transition: padding .26s var(--ease-out);
}

.ag-fold.folded .ag-fold-inner {
  padding-bottom: 0;
  padding-top: 0;
}

@media (prefers-reduced-motion:reduce) {
  .ag-fold,
  .ag-fold-inner,
  .group-fold-icon {
    transition: none;
  }
}

.asset-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.asset-card:hover {
  border-color: var(--border-hover);
  box-shadow: none;
}

.asset-click-card,
.character-asset-card {
  cursor: pointer;
}

.asset-click-card:focus-visible,
.character-asset-card:focus-visible {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.character-asset-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.character-asset-card:hover {
  border-color: var(--border-hover);
  box-shadow: none;
}

.character-portrait {
  align-self: start;
  aspect-ratio: 16/9;
  background: var(--bg-2);
  border: 1px solid var(--surface-outline);
  border-radius: var(--radius);
  margin: 0;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.character-portrait img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.character-portrait-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.character-asset-main {
  min-width: 0;
  padding: 8px;
  width: 100%;
}

.character-asset-main,
.character-asset-overview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.character-asset-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  min-width: 0;
}

.character-title-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.character-name-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
}

.character-name {
  color: var(--text-0);
  font-size: 13px;
  line-height: 1.25;
}

.character-gen-btn {
  align-self: center;
  flex-shrink: 0;
}

.asset-final-prompt {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  font-size: 10.5px;
  gap: 2px;
  line-height: 1.5;
  padding-top: 7px;
}

.afp-label {
  color: var(--text-3);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: .05em;
}

.afp-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  color: var(--text-2);
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}

.afp-text.dim {
  color: var(--text-3);
}

.asset-final {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  color: var(--text-2);
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}

.asset-final .afp-label {
  margin-right: 4px;
}

.character-visual-summary {
  color: var(--text-3);
  display: flex;
  font-size: 10.5px;
  gap: 8px;
  line-height: 1.45;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.character-visual-summary span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.asset-cover {
  aspect-ratio: 1;
  background: var(--bg-2);
  overflow: hidden;
  position: relative;
}

.asset-cover.wide {
  aspect-ratio: 16/9;
}

.asset-cover img {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.previewable-image {
  cursor: zoom-in;
  transition: transform .18s var(--ease-out),filter .18s var(--ease-out);
}

.previewable-image:hover {
  filter: saturate(1.04);
  transform: scale(1.015);
}

.asset-cover-badge {
  align-items: center;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  background: var(--header-bg);
  border-radius: 999px;
  box-shadow: var(--shadow-xs);
  color: var(--text-2);
  display: inline-flex;
  font-size: 9.5px;
  font-weight: 700;
  left: 7px;
  padding: 2px 7px;
  position: absolute;
  top: 7px;
}

.asset-cover-badge.is-ready {
  background: var(--success-bg);
  color: var(--tag-success-text);
}

.asset-cover-badge.is-pending {
  background: var(--accent-bg);
  color: var(--accent-text);
}

.asset-cover-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.asset-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 9px 11px 8px;
}

.asset-name {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 650;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-meta {
  font-size: 11px;
  line-height: 1.5;
}

.asset-desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}

.asset-light {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-foot {
  border-top: 1px solid var(--border);
  gap: 4px;
  padding: 7px 11px;
}

.asset-foot,
.prop-name-row {
  align-items: center;
  display: flex;
}

.prop-name-row {
  gap: 8px;
  justify-content: space-between;
}

.prop-name-row .asset-name {
  min-width: 0;
}

.dot {
  background: var(--bg-3);
  border-radius: 50%;
  flex-shrink: 0;
  height: 7px;
  width: 7px;
}

.dot.ok {
  background: var(--success);
}

.dot.pending {
  background: var(--accent);
}

.ring-spinner {
  animation: spin .8s linear infinite;
  border: 2.5px solid var(--border);
  border-radius: 50%;
  border-top-color: var(--accent);
  height: 22px;
  width: 22px;
}

.ring-spinner.sm {
  border-width: 2px;
  height: 13px;
  width: 13px;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

.empty-state {
  align-items: center;
  background: transparent;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  min-height: 160px;
  text-align: center;
}

.empty-icon {
  display: none;
}

.empty-title {
  color: var(--text-2);
  font-size: 13.5px;
  font-weight: 500;
}

.empty-desc {
  color: var(--text-3);
  font-size: 12.5px;
  line-height: 1.5;
  max-width: 320px;
}

.viewer-overlay {
  align-items: center;
}

.viewer-dialog {
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-lg);
  box-shadow: var(--sh-shadow-float);
  padding: 16px 20px;
  width: min(960px,calc(100vw - 48px));
}

.viewer-head {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  margin-bottom: 12px;
}

.viewer-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.viewer-img {
  background: var(--bg-2);
  border-radius: var(--sh-radius-md);
  display: block;
  max-height: 76vh;
  -o-object-fit: contain;
  object-fit: contain;
  width: 100%;
}

.mat-detail-overlay {
  padding: 28px;
  z-index: 118;
}

.mat-detail-dialog {
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-lg);
  box-shadow: var(--sh-shadow-float);
  max-height: calc(100vh - 56px);
  width: min(1040px,calc(100vw - 56px));
}

.mat-detail-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 16px 20px;
}

.mat-detail-title-block {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.mat-detail-kicker {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
}

.mat-detail-title {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.mat-detail-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.mat-detail-body {
  min-height: 0;
  overflow: auto;
  padding: 16px;
}

.mat-detail-shell {
  align-items: start;
  display: grid;
  gap: 14px;
  grid-template-columns: minmax(280px,380px) minmax(0,1fr);
}

.mat-detail-editor-panel,
.mat-detail-preview-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.mat-detail-preview-panel {
  position: sticky;
  top: 0;
}

.mat-detail-section-title {
  align-items: center;
  color: var(--text-1);
  display: flex;
  font-size: 12px;
  font-weight: 820;
  gap: 10px;
  justify-content: space-between;
  letter-spacing: .02em;
  min-height: 24px;
}

.mat-detail-section-title .dim {
  font-size: 11px;
  font-weight: 560;
  letter-spacing: 0;
  text-align: right;
}

.mat-detail-prompt-panel {
  border-top: 1px solid var(--border);
  margin-top: 18px;
  padding-top: 16px;
}

.mat-detail-prompt-gen {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 5px;
  margin-left: auto;
}

.mat-detail-prompt-text {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-0);
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.6;
  margin-top: 10px;
  min-height: 112px;
  padding: 10px 12px;
  resize: vertical;
  width: 100%;
}

.mat-detail-prompt-text:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg);
  outline: none;
}

.mat-detail-prompt-text::-moz-placeholder {
  color: var(--text-3);
}

.mat-detail-prompt-text::placeholder {
  color: var(--text-3);
}

.mat-detail-state {
  align-items: center;
  background: var(--overlay-track);
  border-radius: 999px;
  color: var(--text-3);
  display: inline-flex;
  font-size: 10px;
  font-weight: 760;
  min-height: 20px;
  padding: 0 7px;
  white-space: nowrap;
}

.mat-detail-state.is-ready {
  background: var(--success-bg);
  color: var(--success);
}

.mat-detail-media-frame {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  border: 1px solid var(--surface-outline);
  border-radius: var(--radius);
  color: var(--text-3);
  cursor: zoom-in;
  display: block;
  overflow: hidden;
  padding: 0;
  position: relative;
  width: 100%;
}

.mat-detail-media-frame:disabled {
  cursor: default;
  opacity: 1;
}

.mat-detail-media-frame:focus-visible {
  border-color: var(--action-primary);
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.mat-detail-media-frame img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.mat-detail-media-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.mat-detail-meta-row {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.mat-detail-meta-item {
  background: var(--surface-muted);
  border: 1px solid var(--surface-outline);
  border-radius: var(--radius);
  min-width: 0;
  padding: 9px 10px;
}

.mat-detail-meta-item span {
  color: var(--text-3);
  display: block;
  font-size: 10px;
  font-weight: 780;
  letter-spacing: .04em;
}

.mat-detail-meta-item strong {
  color: var(--text-0);
  display: block;
  font-size: 12px;
  line-height: 1.35;
  margin-top: 4px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mat-detail-edit-grid {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.mat-detail-edit-grid--character,
.mat-detail-edit-grid--scene {
  grid-template-columns: 1fr;
}

.mat-detail-edit-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.mat-detail-edit-field>input::-moz-placeholder,
.mat-detail-textarea::-moz-placeholder {
  color: var(--text-3);
  font-size: 10px;
  font-weight: 780;
  letter-spacing: .04em;
}

.mat-detail-edit-field>input::placeholder,
.mat-detail-edit-field>span,
.mat-detail-textarea::placeholder {
  color: var(--text-3);
  font-size: 10px;
  font-weight: 780;
  letter-spacing: .04em;
}

.mat-detail-textarea {
  min-height: 138px;
  resize: vertical;
}

.mat-detail-edit-grid--character .mat-detail-textarea,
.mat-detail-edit-grid--scene .mat-detail-textarea {
  min-height: 164px;
}

.mat-detail-foot {
  border-top: 1px solid var(--surface-outline);
  justify-content: space-between;
  padding: 12px 16px;
}

.mat-detail-foot,
.mat-detail-primary-actions,
.mat-detail-secondary-actions {
  align-items: center;
  display: flex;
  gap: 8px;
}

.asset-toolbar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.asset-view-seg {
  flex-shrink: 0;
}

.asset-gen-all-wrap {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.gen-all-progress {
  color: var(--text-2);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.gen-no-model {
  color: var(--text-3);
  font-size: 11.5px;
}

.btn-danger-ghost {
  color: var(--action-danger);
}

.btn-danger-ghost:hover {
  background: var(--danger-bg,color-mix(in srgb,var(--action-danger) 10%,transparent));
}

.asset-ep-groups {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.asset-ep-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.asset-tier-title {
  color: var(--text-1);
  flex: 1;
  font-size: 13px;
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ep-kicker {
  font-variant-numeric: tabular-nums;
  letter-spacing: .03em;
}

.asl-ep-tree {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-top: 8px;
}

.asl-ep-root-row {
  display: flex;
  justify-content: center;
  padding: 8px 0 32px;
}

.asl-ep-root-node {
  align-items: center;
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  cursor: default;
  display: inline-flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 20px;
}

.asl-ep-root-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: .01em;
}

.asl-ep-root-sub {
  color: var(--text-3);
  font-size: 11px;
}

.asl-ep-nodes-wrap {
  overflow-x: auto;
  padding-bottom: 8px;
}

.asl-ep-nodes-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  margin: 0 auto;
  padding: 8px 4px 4px;
  width: -moz-max-content;
  width: max-content;
}

.asl-ep-tree.is-chain .asl-ep-root-row {
  justify-content: flex-start;
  padding-left: 4px;
}

.asl-ep-tree.is-chain .asl-ep-nodes-row {
  margin: 0;
}

.asl-ep-node {
  align-items: center;
  background: var(--bg-1);
  border: 1.5px solid var(--border);
  border-radius: var(--radius);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 4px;
  min-width: 80px;
  padding: 8px 14px 10px;
  transition: border-color .15s,background .15s,box-shadow .15s;
}

.asl-ep-node:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
}

.asl-ep-node.is-selected {
  background: var(--accent-bg,color-mix(in srgb,var(--brand) 10%,transparent));
  border-color: var(--brand,var(--accent));
  box-shadow: 0 0 0 2px color-mix(in srgb,var(--brand,var(--accent)) 20%,transparent);
}

.asl-ep-node-phase {
  background: var(--text-3);
  border-radius: 2px;
  display: block;
  height: 3px;
  margin-bottom: 2px;
  width: 100%;
}

.phase-bg-setup {
  background: var(--phase-setup,#60a5fa);
}

.phase-bg-rising {
  background: var(--phase-rising,#34d399);
}

.phase-bg-turn {
  background: var(--phase-turn,#fbbf24);
}

.phase-bg-climax {
  background: var(--phase-climax,#f87171);
}

.phase-bg-resolution {
  background: var(--phase-resolution,#a78bfa);
}

.phase-bg-muted {
  background: var(--text-3);
}

.asl-ep-node-kicker {
  color: var(--text-3);
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.asl-ep-node-title {
  color: var(--text-1);
  font-size: 11.5px;
  font-weight: 600;
  max-width: 100px;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asl-ep-node-count {
  background: var(--bg-2);
  border-radius: 999px;
  color: var(--text-3);
  font-size: 10.5px;
  font-weight: 600;
  padding: 1px 7px;
}

.asl-ep-panel,
.asl-tier-panel {
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 24px;
  padding: 16px;
}

.asl-panel-enter-active {
  transition: opacity .22s var(--ease-out),transform .22s var(--ease-out);
}

.asl-panel-leave-active {
  transition: opacity .15s ease,transform .15s ease;
}

.asl-panel-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.asl-panel-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

.asl-tier-tree {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-top: 8px;
}

.asl-tier-root-row {
  display: flex;
  justify-content: center;
  padding: 8px 0 32px;
}

.asl-tier-root-node {
  align-items: center;
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  display: inline-flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 20px;
}

.asl-tier-root-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 700;
}

.asl-tier-root-sub {
  color: var(--text-3);
  font-size: 11px;
}

.asl-tier-nodes-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  justify-content: center;
  padding: 4px 0 24px;
}

.asl-tier-node {
  align-items: center;
  background: var(--bg-1);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 110px;
  padding: 10px 24px 12px;
  transition: border-color .15s,background .15s,box-shadow .15s;
}

.asl-tier-node:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
}

.asl-tier-node.is-selected {
  background: var(--accent-bg,color-mix(in srgb,var(--brand) 10%,transparent));
  border-color: var(--brand,var(--accent));
  box-shadow: 0 0 0 2px color-mix(in srgb,var(--brand,var(--accent)) 20%,transparent);
}

.asl-tier-node.asl-tier-core.is-selected {
  background: color-mix(in srgb,var(--phase-climax,#f87171) 10%,transparent);
  border-color: var(--phase-climax,#f87171);
}

.asl-tier-node-label {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 700;
}

.asl-tier-node-count {
  background: var(--bg-2);
  border-radius: 999px;
  color: var(--text-3);
  font-size: 11px;
  font-weight: 600;
  padding: 1px 9px;
}

.asset-tiers {
  gap: 24px;
}

.asset-tier,
.asset-tiers {
  display: flex;
  flex-direction: column;
}

.asset-tier {
  gap: 12px;
}

.asset-tier-head {
  align-items: center;
  background: var(--bg-1);
  border-radius: var(--radius);
  color: var(--text-0);
  display: flex;
  font-size: 13px;
  font-weight: 700;
  gap: 10px;
  padding: 6px 12px;
}

.asset-tier-count {
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 600;
  margin-left: auto;
}

.asset-tier-empty {
  color: var(--text-3);
  font-size: 12px;
  padding: 12px;
  text-align: center;
}

.deleted-drawer {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  margin-top: 24px;
  overflow: hidden;
}

.deleted-drawer-head {
  align-items: center;
  background: var(--bg-1);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font-size: 12.5px;
  font-weight: 600;
  gap: 8px;
  list-style: none;
  padding: 10px 14px;
}

.deleted-drawer-head::-webkit-details-marker {
  display: none;
}

.deleted-list {
  list-style: none;
  margin: 0;
  padding: 8px 0;
}

.deleted-item {
  align-items: center;
  display: flex;
  gap: 10px;
  padding: 7px 14px;
}

.deleted-item:hover {
  background: var(--bg-hover);
}

.deleted-thumb {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--surface-outline);
  border-radius: 6px;
  color: var(--text-3);
  display: flex;
  flex-shrink: 0;
  height: 36px;
  justify-content: center;
  overflow: hidden;
  width: 36px;
}

.deleted-thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.deleted-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.deleted-name {
  color: var(--text-1);
  font-size: 12.5px;
}

.deleted-eps,
.deleted-name,
.deleted-time {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.deleted-eps,
.deleted-time {
  font-size: 11px;
}

.mat-delete-overlay {
  z-index: 120;
}

.mat-delete-dialog {
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-lg);
  box-shadow: var(--sh-shadow-float);
  width: min(480px,calc(100vw - 48px));
}

.mat-delete-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  justify-content: space-between;
  padding: 16px 20px;
}

.mat-delete-title {
  color: var(--text-0);
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.mat-delete-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
}

.mat-delete-loading {
  display: flex;
  justify-content: center;
  padding: 24px;
}

.mat-delete-blocked {
  align-items: center;
  color: var(--action-danger);
  display: flex;
  font-size: 13px;
  font-weight: 500;
  gap: 8px;
}

.mat-delete-impact-label {
  color: var(--text-1);
  font-size: 13px;
}

.mat-delete-episodes {
  color: var(--text-2);
  display: flex;
  flex-direction: column;
  font-size: 12.5px;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.mat-delete-ep-item {
  align-items: center;
  display: flex;
  gap: 6px;
  padding: 4px 0;
}

.mat-delete-ep-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mat-delete-ep-badge {
  border-radius: 999px;
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 7px;
  white-space: nowrap;
}

.badge-locked {
  background: var(--overlay-track);
  color: var(--text-3);
}

.badge-script {
  background: var(--accent-bg,color-mix(in srgb,var(--accent) 12%,transparent));
  color: var(--accent,var(--brand));
}

.badge-sb {
  background: var(--bg-2);
  color: var(--text-2);
}

.mat-delete-rewrite-check {
  align-items: flex-start;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font-size: 12.5px;
  gap: 8px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.custom-checkbox {
  align-items: center;
  background: var(--surface-base,var(--bg-0));
  border: 1.5px solid var(--border-strong);
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  height: 16px;
  justify-content: center;
  margin-top: 1px;
  transition: background .15s,border-color .15s;
  width: 16px;
}

.custom-checkbox.checked {
  background: var(--action-primary,var(--brand));
  border-color: var(--action-primary,var(--brand));
  color: #fff;
}

.sr-only {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0,0,0,0);
  border: 0;
}

.mat-delete-foot {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  padding: 12px 16px;
}

.btn-danger {
  background: var(--action-danger);
  border-color: var(--action-danger);
  color: #fff;
}

.btn-danger:hover {
  opacity: .88;
}

.gen-settings-link {
  font-size: 11.5px;
}

.mat-detail-prompt-stream {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  padding: 8px 10px;
}
</style>
