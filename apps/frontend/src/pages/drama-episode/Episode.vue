<script>
import { ArrowRightIcon, CheckIcon, ClapperboardIcon, DownloadIcon, FileTextIcon, FileUpIcon, FilmIcon, ImageIcon, InfoIcon, Layers3Icon, LoaderCircleIcon, LockIcon, MapPinIcon, PackageIcon, PlayIcon, PlusIcon, RefreshCwIcon, RotateCcwIcon, SearchIcon, StarsIcon, TriangleAlertIcon, Undo2Icon, UploadIcon, UserIcon, UsersIcon, XIcon } from "lucide-vue-next";
import { computed, isRef, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Ud, fn_bn, fn_wE } from "@/vendor/nuxt.js";
import { i18n } from "@/shared/lib/i18n.js";
import { aiConfigAPI, api, characterAPI, dramaAPI, episodeAPI, mergeAPI, propAPI, sceneAPI, storyboardAPI, taskAPI, uploadAPI } from "@/shared/lib/api.js";
import { fn_Z2e2, isAbortError, setInterval2 } from "@/shared/lib/assistantStream.js";
import { openSettings, useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { const_JW2 } from "@/shared/lib/desktopStatus.js";
import { fn_errorsLocalAuth, showError } from "@/shared/lib/diagnostics.js";
import { dramaOverviewAPI, fn_cxe, fn_dxe, fn_lxe, fn_uxe, panelText } from "@/shared/lib/dramasStore.js";
import { fn_hxe } from "@/shared/lib/modelSettings.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import Tip from "@/shared/Tip.vue";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { fn_Xe } from "@/ui/app-menu/lib/assistantThreads.js";
import { fn_h } from "@/quick/capabilities/lib/mediaParams.js";
import StreamingText from "@/ui/streaming-text/StreamingText.vue";
import { createStreamingText } from "@/ui/streaming-text/lib/staticThumb.js";
import { createDramaNavigator, fn_gr } from "@/copilot/lib/studioJobs.js";
import { fn_Sr } from "@/copilot/lib/copilotBridge.js";
import CopilotEditableField from "@/copilot/CopilotEditableField.vue";
import ActionDialog from "@/copilot/ActionDialog.vue";
import { fn_Ir, fn_textJobs } from "@/copilot/lib/textJobs.js";
import CharacterVoice from "@/copilot/CharacterVoice.vue";
import { fn_Mr } from "@/copilot/lib/episodePipelineApi.js";
import ShotRiskBadge from "@/copilot/ShotRiskBadge.vue";
import CoverStudio from "@/copilot/CoverStudio.vue";
import CopilotPanel from "@/copilot/CopilotPanel.vue";
import { fn_static, thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import MentionTextarea from "@/pages/drama-episode/MentionTextarea.vue";
import ModelSelect from "@/pages/drama-episode/ModelSelect.vue";
import EpisodeTopbar from "@/pages/drama-episode/EpisodeTopbar.vue";
import EpisodePipelineNav from "@/pages/drama-episode/EpisodePipelineNav.vue";
import EpisodeTaskDrawer from "@/pages/drama-episode/EpisodeTaskDrawer.vue";
import EpisodeAssetDetailDialog from "@/pages/drama-episode/EpisodeAssetDetailDialog.vue";
import EpisodeAssetCreateDialog from "@/pages/drama-episode/EpisodeAssetCreateDialog.vue";
import EpisodeBatchVideoDialog from "@/pages/drama-episode/EpisodeBatchVideoDialog.vue";
import EpisodeMediaViewerDialog from "@/pages/drama-episode/EpisodeMediaViewerDialog.vue";

function fn_agent() {
  const running = ref(false),
    runningType = ref(null);
  async function run(value, message, drama_id, episode_id, arg, arg2, arg3) {
    if (running.value) {
      toast2.warning(i18n.global.t('composables.agent.busy'));
      return;
    }
    running.value = true;
    runningType.value = value;
    try {
      const value2 = await api.post(`/agent/${value}/chat`, {
        message,
        drama_id,
        episode_id,
        model: arg2 || undefined,
        config_id: arg3 || undefined
      });
      toast2.success(i18n.global.t('composables.agent.done'));
      arg?.();
    } catch (error) {
      showError(error);
    } finally {
      running.value = false;
      runningType.value = null;
    }
  }
  return {
    running,
    runningType,
    run
  };
}
function fn_iv(arg) {
  const value = String(arg.raw ?? '').trim(),
    value2 = String(arg.script ?? '').trim();
  return {
    next: !!value2,
    useOriginal: !value2 && !!value,
    restoreOriginal: !!value2 && !!value && value2 !== value
  };
}
const fluxgateAgentWorkbenchSelectedSbKey = 'fluxgate-agent:workbench:selected-sb';
const fluxgateAgentSidebarCollapsedKey = 'fluxgate-agent:sidebar-collapsed';
</script>

<script setup>
const {
  t
} = useI18n();
const value = fn_Ud();
const drama_id = Number(value.params.id);
const episodeNumber = Number(value.params.episodeNumber);
const state = ref(null);
const state2 = ref(null);
const state3 = ref([]);
const state4 = ref([]);
const state5 = ref([]);
const state6 = ref([]);
const statusResult = ref(null);
const value2 = `fluxgate-agent:workbench:panel:${drama_id}:${episodeNumber}`;
const value3 = (() => {
  try {
    return performance.getEntriesByType('navigation')[0]?.type === 'reload';
  } catch {
    return false;
  }
})();
let value4 = fn_lxe(value.query);
const value5 = (() => {
  if (!value3 || value4) return null;
  try {
    return JSON.parse(localStorage.getItem(value2) || 'null');
  } catch {
    return null;
  }
})();
let value6 = !!value5;
const value7 = value4 && value4 !== 'resume' ? fn_cxe(value4) : null;
const panel = ref(value7?.panel ?? (['production', 'export'].includes(value5?.panel) ? value5.panel : 'script'));
const {
  running
} = fn_agent();
const text = ref('');
const text2 = ref('');
const computedValue = computed(() => state2.value?.content || '');
const computedValue2 = computed(() => state2.value?.script_content || state2.value?.scriptContent || '');
const episode_id = computed(() => state2.value?.id || 0);
const computedValue3 = computed(() => text.value.replace(/\s/g, '').length || 0);
const computedValue4 = computed(() => text2.value.replace(/\s/g, '').length || 0);
const disabled = computed(() => !!(state2.value?.completed_at || state2.value?.completedAt));
const computedValue5 = computed(() => {
  const completed_at = state2.value?.completed_at || state2.value?.completedAt;
  if (!completed_at) return '';
  const date = new Date(completed_at);
  return Number.isNaN(date.getTime()) ? '' : `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
});
function fn(arg, arg2) {
  if (fn_uxe(arg)) {
    toast2.error(t('workbench.lockedToast'));
    return;
  }
  if (!dramaNavigator.handle(arg)) {
    showError(arg, arg2);
  }
}
const dramaNavigator = createDramaNavigator({
  dramaId: () => drama_id,
  onChanged: () => handleRefresh2()
});
const script_stale = ref(false);
const value8 = fn_gr(async content => {
  if (episode_id.value) {
    await episodeAPI.update(episode_id.value, {
      content
    });
  }
}, {
  delay: 1200,
  snapshot: () => text.value,
  enabled: () => !!episode_id.value && !disabled.value,
  onSaved: content => {
    if (state2.value) {
      state2.value.content = content;
    }
  }
});
const value9 = fn_gr(async () => {
  if (!episode_id.value) return;
  const value30 = await dramaOverviewAPI.saveScript(episode_id.value, text2.value);
  if (value30 && typeof value30.script_stale == 'boolean') {
    script_stale.value = value30.script_stale;
  }
}, {
  delay: 1200,
  snapshot: () => text2.value,
  enabled: () => !!episode_id.value && !disabled.value,
  onSaved: script_content => {
    if (state2.value) {
      state2.value.script_content = script_content;
    }
  }
});
const {
  status,
  savedAt,
  flush
} = value8;
const {
  status: status2,
  savedAt: savedAt2,
  flush: flush2
} = value9;
function handleApplied(content) {
  text.value = content;
  value8.markSaved(content);
  if (state2.value) {
    state2.value.content = content;
  }
}
function handleApplied2(script_content) {
  text2.value = script_content;
  value9.markSaved(script_content);
  if (state2.value) {
    state2.value.script_content = script_content;
    state2.value.scriptContent = script_content;
  }
}
function fn2(arg, arg2, arg3) {
  if (!arg) return;
  arg[arg2] = arg3;
  const value30 = fn68(arg2);
  if (value30 !== arg2) {
    arg[value30] = arg3;
  }
}
const value10 = {
  character_prompt: 'character',
  scene_prompt: 'scene',
  prop_prompt: 'prop'
};
function fn3(arg) {
  const type2 = value10[arg.type];
  if (!type2) return null;
  const item = (type2 === 'character' ? state3.value : type2 === 'scene' ? state4.value : state5.value).find(item2 => item2.id === arg.id);
  return item ? {
    type: type2,
    item
  } : null;
}
function fn4(final_prompt2, arg) {
  const value30 = arg ? fn3(arg) : detail.value.item ? {
    type: detail.value.type,
    item: detail.value.item
  } : null;
  if (value30) {
    value30.item.final_prompt = final_prompt2;
    value30.item.finalPrompt = final_prompt2;
    if (detail.value.open && detail.value.item?.id === value30.item.id && detail.value.type === value30.type) {
      final_prompt.value = final_prompt2;
      state20.value = false;
    }
  }
}
async function flushPrompt() {
  const {
    type: type2,
    item
  } = detail.value;
  !state20.value || !item || (await (type2 === 'character' ? characterAPI : type2 === 'scene' ? sceneAPI : propAPI).update(item.id, {
    final_prompt: final_prompt.value
  }), item.final_prompt = final_prompt.value, item.finalPrompt = final_prompt.value, state20.value = false);
}
const scope = computed(() => {
  if (!episode_id.value) return null;
  const value30 = {
    project_id: drama_id,
    episode_id: episode_id.value
  };
  return panel.value === 'script' ? {
    ...value30,
    stage_key: 'ep_script'
  } : panel.value === 'production' && prodTab.value === 'assets' ? {
    ...value30,
    stage_key: 'ep_assets'
  } : panel.value === 'production' && prodTab.value === 'videos' ? {
    ...value30,
    stage_key: 'ep_videos'
  } : null;
});
const defaultTarget = computed(() => panel.value === 'script' ? {
  type: scriptStep.value === 0 ? 'episode_raw' : 'episode_script',
  id: episode_id.value
} : panel.value === 'production' && prodTab.value === 'videos' && state29.value ? {
  type: 'storyboard_field',
  id: state29.value.id,
  field: 'video_prompt'
} : null);
function fn5() {
  const value30 = fn_Xe(value.query);
  if (value30) {
    if (value30 === 'ep_script') {
      panel.value = 'script';
    } else {
      if (value30 === 'ep_assets' || value30 === 'ep_videos') {
        panel.value = 'production';
        prodTab.value = value30 === 'ep_assets' ? 'assets' : 'videos';
      }
    }
    value11.replace({
      query: {}
    });
  }
}
const value11 = fn_bn();
onMounted(fn5);
watch(() => value.query.copilotThread, arg => {
  if (arg) {
    fn5();
  }
});
fn_Sr({
  reveal(arg) {
    if (arg.type === 'episode_raw' || arg.type === 'episode_script') return panel.value = 'script', scriptStep.value = arg.type === 'episode_raw' ? 0 : 1, true;
    if (arg.type === 'storyboard_field') {
      const value31 = state6.value.find(item => item.id === arg.id);
      return value31 ? (panel.value = 'production', prodTab.value = 'videos', state29.value = value31, true) : false;
    }
    const value30 = fn3(arg);
    return value30 ? (panel.value = 'production', prodTab.value = 'assets', fn25(value30.type, value30.item), true) : false;
  },
  applied(arg, arg2) {
    if (arg.type === 'episode_raw') {
      handleApplied(arg2);
    } else {
      if (arg.type === 'episode_script') {
        handleApplied2(arg2);
      } else {
        if (arg.type === 'storyboard_field') {
          fn2(state6.value.find(item => item.id === arg.id), arg.field, arg2);
        } else {
          fn4(arg2, arg);
        }
      }
    }
  }
});
watch(text, () => value8.markDirty());
watch(text2, () => value9.markDirty());
const state7 = ref([]);
const state8 = ref([]);
let value12 = false;
const computedValue6 = computed(() => state6.value.filter(item => fn111(item)).map(item => item.id));
const computedValue7 = computed(() => state7.value.filter(item => computedValue6.value.includes(item)));
watch(computedValue6, arg => {
  if (value12) {
    state7.value = state7.value.filter(item => arg.includes(item));
  } else {
    state7.value = [...arg];
  }
});
function fn6(arg) {
  return state7.value.includes(arg);
}
function fn7(arg) {
  if (fn111(arg)) {
    value12 = true;
    state7.value = fn6(arg.id) ? state7.value.filter(item => item !== arg.id) : [...state7.value, arg.id];
  }
}
function handleClick() {
  value12 = true;
  state7.value = computedValue7.value.length === computedValue6.value.length ? [] : [...computedValue6.value];
}
async function handleClick2() {
  if (episode_id.value) try {
    state8.value = (await mergeAPI.list(episode_id.value)) || [];
  } catch {}
}
const scriptStep = ref(value5 ? value5.scriptStep === 0 ? 0 : 1 : 0);
const value13 = value5?.prodTab === 'storyboard' ? 'videos' : value5?.prodTab;
const prodTab = ref(value7?.prodTab ?? (['assets', 'videos'].includes(value13) ? value13 : 'assets'));
function fn8() {
  try {
    localStorage.setItem(value2, JSON.stringify({
      panel: panel.value,
      scriptStep: scriptStep.value,
      prodTab: prodTab.value
    }));
  } catch {}
}
watch([panel, scriptStep, prodTab], fn8);
function fn9(arg) {
  if (value4) {
    if (value4 === 'resume') {
      const value30 = fn_cxe('resume', arg);
      panel.value = value30.panel;
      if (value30.prodTab) {
        prodTab.value = value30.prodTab;
      }
    }
    value4 = '';
    fn8();
  }
}
onMounted(() => {
  if (value.query[panelText] !== undefined && !value.query.copilotThread) {
    value11.replace({
      query: {}
    });
  }
});
const vtChipsEl = ref(null);
function fn10(arg) {
  const value30 = fn51(arg.storyboard),
    title = arg.title || '',
    value31 = arg.error ? ' · ' + String(arg.error).slice(0, 60) : '';
  return `${title} \xB7 ${value30}${value31}`;
}
function fn11(arg) {
  if (!computedValue14.value.length) return;
  const index = computedValue14.value.findIndex(item => item.storyboard.id === state29.value?.id),
    value30 = computedValue14.value[(index + arg + computedValue14.value.length) % computedValue14.value.length];
  if (value30) {
    fn56(value30.storyboard);
  }
}
function fn12() {
  nextTick(() => {
    if (!vtChipsEl.value) return;
    const element = vtChipsEl.value.querySelector('.vt-chip.active');
    if (element) {
      element.scrollIntoView({
        block: 'nearest',
        inline: 'nearest'
      });
    }
  });
}
const state9 = ref([]);
const state10 = ref([]);
const state11 = ref([]);
const {
  models,
  effectiveOption,
  refresh
} = useModelSettings();
const collapsed = ref((() => {
  try {
    return localStorage.getItem(fluxgateAgentSidebarCollapsedKey) === '1';
  } catch {
    return false;
  }
})());
function handleToggleCollapse() {
  collapsed.value = !collapsed.value;
  try {
    if (collapsed.value) {
      localStorage.setItem(fluxgateAgentSidebarCollapsedKey, '1');
    } else {
      localStorage.removeItem(fluxgateAgentSidebarCollapsedKey);
    }
  } catch {}
}
function fn13() {
  return effectiveOption('text')?.model || computedValue20.value[0]?.model || undefined;
}
function fn14() {
  return effectiveOption('text')?.config_id || computedValue20.value[0]?.configId || undefined;
}
function fn15() {
  return effectiveOption('image')?.model || computedValue21.value[0]?.model || undefined;
}
function fn16() {
  return effectiveOption('image')?.config_id || computedValue21.value[0]?.configId || undefined;
}
function fn17() {
  return fn_h(effectiveOption('image')?.image_capabilities).default_quality || undefined;
}
function fn18() {
  return fn_h(effectiveOption('image')?.image_capabilities).default_resolution || undefined;
}
function fn19() {
  const video = models.value?.video;
  if (video?.model) {
    const value31 = effectiveOption('video');
    if (value31 && value31.config_id === video.config_id && value31.model === video.model) return value31.model;
  }
  const value30 = effectiveOption('video');
  return value30?.model ? value30.model : fn59(computedValue22.value)[0] || undefined;
}
function fn20() {
  const video = models.value?.video;
  if (video?.config_id) {
    const value30 = effectiveOption('video');
    if (value30 && value30.config_id === video.config_id && value30.model === video.model) return value30.config_id;
  }
  return computedValue22.value?.id || effectiveOption('video')?.config_id || undefined;
}
const state12 = ref([]);
const state13 = ref([]);
const state14 = ref([]);
const state15 = ref([]);
const state16 = ref({});
const tasks = ref([]);
const merges = ref([]);
const open = ref(false);
let value14 = null;
function handleOpenTasks() {
  open.value = true;
  handleRefresh();
}
function handleClose() {
  open.value = false;
}
const imageViewer = ref({
  open: false,
  src: '',
  title: ''
});
const activeMerge = ref(null);
const previewShot = ref(null);
function fn21(arg) {
  const index = state6.value.findIndex(item => item.id === arg?.id);
  return index >= 0 ? index + 1 : 0;
}
const computedValue8 = computed(() => disabled.value);
const computedValue9 = computed(() => state8.value.some(item => item.status === 'completed' && (item.merged_url || item.mergedUrl)) || !!(state2.value?.video_url || state2.value?.videoUrl));
const disabled2 = ref(false);
const open2 = ref(false);
async function handleClick3() {
  if (!(!episode_id.value || disabled2.value)) {
    disabled2.value = true;
    try {
      await Promise.all([flush(), flush2()]);
      await dramaOverviewAPI.complete(episode_id.value);
      toast2.success(t('workbench.completedToast'));
      await handleRefresh2();
    } catch (error) {
      if (fn_dxe(error) === 'no_completed_merge') {
        toast2.error(t('workbench.needExport'));
      } else {
        if (fn_dxe(error) === 'already_completed') {
          await handleRefresh2();
        } else {
          fn(error);
        }
      }
    } finally {
      disabled2.value = false;
    }
  }
}
const state17 = reactive({
  open: false,
  loading: false
});
async function handleConfirm() {
  if (!(!episode_id.value || state17.loading)) {
    state17.loading = true;
    try {
      await dramaOverviewAPI.reopen(episode_id.value);
      state17.open = false;
      toast2.success(t('workbench.unlockedToast'));
      await handleRefresh2();
    } catch (error) {
      fn(error);
    } finally {
      state17.loading = false;
    }
  }
}
function handleClick4() {
  const value30 = fn_hxe(state.value?.episodes || []),
    value31 = value30 ? `?stage=production&focus=${value30.id}` : '?stage=continue';
  fn_wE(`/drama/${drama_id}${value31}`);
}
const state18 = reactive({
  open: false,
  message: '',
  resolve: null
});
function fn22(arg) {
  return new Promise(resolve => {
    const target = arg?.data?.target;
    state18.message = t(target === 'script' ? 'workbench.overwriteScriptMsg' : target === 'storyboard' ? 'workbench.overwriteStoryboardMsg' : 'workbench.overwriteMsg');
    state18.resolve = arg2 => {
      state18.open = false;
      state18.resolve = null;
      resolve(arg2);
    };
    state18.open = true;
  });
}
async function fn23(arg) {
  try {
    return await arg(false);
  } catch (error) {
    if (fn_dxe(error) !== 'user_authored') throw error;
    return (await fn22(error)) ? arg(true) : null;
  }
}
const state19 = reactive({
  open: false,
  kind: 'script',
  text: ''
});
function handleConfirm2() {
  const value30 = state19.text.trim();
  state19.open = false;
  if (state19.kind === 'script') {
    fn79(value30);
  } else {
    fn97(value30);
  }
}
const detail = ref({
  open: false,
  type: '',
  item: null
});
function handleVoiceUpdated(arg, arg2) {
  const value30 = {
      ...arg2,
      voiceAudioUrl: arg2.voice_audio_url,
      voiceAudioName: arg2.voice_audio_name
    },
    value31 = state3.value.find(item => item.id === arg);
  if (value31) {
    Object.assign(value31, value30);
  }
  if (detail.value.type === 'character' && detail.value.item?.id === arg) {
    Object.assign(detail.value.item, value30);
  }
}
const draft = ref({
  appearance: '',
  styling: '',
  prompt: '',
  lighting: '',
  description: ''
});
const final_prompt = ref('');
const state20 = ref(false);
const saving = ref(false);
function fn24(arg) {
  return state12.value.includes(arg);
}
function handlePreviewImage(src, title = '') {
  if (src) {
    imageViewer.value = {
      open: true,
      src,
      title
    };
  }
}
function handleCloseImage() {
  imageViewer.value = {
    open: false,
    src: '',
    title: ''
  };
}
function fn25(type2, item) {
  if (item) {
    detail.value = {
      open: true,
      type: type2,
      item
    };
    draft.value = {
      appearance: item.appearance || '',
      styling: item.styling || '',
      prompt: item.prompt || (type2 === 'prop' ? '' : item.description) || '',
      lighting: item.lighting || '',
      description: item.description || ''
    };
    final_prompt.value = item.final_prompt || item.finalPrompt || '';
    state20.value = false;
  }
}
function handleClose2() {
  if (value15) {
    value15.abort();
    value15 = null;
    streamingText.abort();
    state24.value = '';
  }
  detail.value = {
    open: false,
    type: '',
    item: null
  };
  draft.value = {
    appearance: '',
    styling: '',
    prompt: '',
    lighting: '',
    description: ''
  };
  final_prompt.value = '';
  state20.value = false;
}
const computedValue10 = computed(() => ({
  character: t('common.role'),
  scene: t('common.scene'),
  prop: t('common.prop')
}));
function fn26(arg) {
  return computedValue10.value[arg] || t('episode.asset.fallbackType');
}
const state21 = ref({
  open: false,
  type: 'character',
  saving: false
});
const draft2 = ref({});
const typeLabel = computed(() => fn26(state21.value.type));
function fn27(type2) {
  draft2.value = {
    name: '',
    role: '',
    appearance: '',
    styling: '',
    location: '',
    time: '',
    prompt: '',
    lighting: '',
    type: '',
    description: ''
  };
  state21.value = {
    open: true,
    type: type2,
    saving: false
  };
}
async function handleSave() {
  const value30 = draft2.value,
    type2 = state21.value.type;
  if (!state21.value.saving) {
    if (type2 === 'scene' ? !value30.location?.trim() : !value30.name?.trim()) {
      toast2.warning(t(type2 === 'scene' ? 'episode.create.locationRequired' : 'episode.create.nameRequired'));
      return;
    }
    state21.value.saving = true;
    try {
      const value31 = {
        drama_id,
        episode_id: episode_id.value
      };
      if (type2 === 'character') {
        await characterAPI.create({
          ...value31,
          name: value30.name,
          role: value30.role,
          appearance: value30.appearance,
          styling: value30.styling
        });
      } else {
        if (type2 === 'scene') {
          await sceneAPI.create({
            ...value31,
            location: value30.location,
            time: value30.time,
            prompt: value30.prompt,
            lighting: value30.lighting
          });
        } else {
          await propAPI.create({
            ...value31,
            name: value30.name,
            type: value30.type,
            description: value30.description
          });
        }
      }
      toast2.success(t('episode.create.created', {
        type: typeLabel.value
      }));
      state21.value.open = false;
      await handleRefresh2();
    } catch (error) {
      fn(error);
    } finally {
      state21.value.saving = false;
    }
  }
}
const state22 = ref({
  open: false,
  type: '',
  item: null,
  loading: false
});
const type = computed(() => fn26(state22.value.type));
const name = computed(() => state22.value.item?.name || state22.value.item?.location || '');
function fn28(type2, item) {
  state22.value = {
    open: true,
    type: type2,
    item,
    loading: false
  };
}
async function handleConfirm3() {
  const {
    type: type2,
    item
  } = state22.value;
  if (!(!item || state22.value.loading)) {
    state22.value.loading = true;
    try {
      if (type2 === 'character') {
        await characterAPI.del(item.id);
      } else {
        if (type2 === 'scene') {
          await sceneAPI.del(item.id);
        } else {
          await propAPI.del(item.id);
        }
      }
      toast2.success(t('episode.delete.deleted', {
        type: type.value
      }));
      state22.value.open = false;
      if (detail.value.open && detail.value.type === type2 && detail.value.item?.id === item.id) {
        handleClose2();
      }
      await handleRefresh2();
    } catch (error) {
      fn(error);
    } finally {
      state22.value.loading = false;
    }
  }
}
function handlePromptInput(arg) {
  final_prompt.value = arg.target.value;
  state20.value = true;
}
const computedValue11 = computed(() => {
  const item = detail.value?.item;
  return item?.final_prompt || item?.finalPrompt || '';
});
function fn29(arg, arg2, final_prompt2) {
  const value30 = {
      final_prompt: final_prompt2,
      finalPrompt: final_prompt2
    },
    value31 = (arg === 'character' ? state3.value : arg === 'scene' ? state4.value : state5.value).find(item => item.id === arg2);
  if (value31) {
    Object.assign(value31, value30);
  }
  if (detail.value.open && detail.value.type === arg && detail.value.item?.id === arg2) {
    Object.assign(detail.value.item, value30);
  }
}
const state23 = ref([]);
function fn30(arg, arg2) {
  return state23.value.includes(`${arg}:${arg2}`);
}
function fn31(arg, arg2) {
  return arg === 'character' ? fn24(arg2) : arg === 'scene' ? fn40(arg2) : fn106(arg2);
}
async function fn32(arg, arg2, arg3 = false) {
  const value30 = `${arg}:${arg2}`;
  if (state23.value.includes(value30)) return '';
  state23.value.push(value30);
  try {
    const value31 = arg === 'character' ? await characterAPI.generatePrompt(arg2, episode_id.value, arg3, fn13(), fn14()) : arg === 'scene' ? await sceneAPI.generatePrompt(arg2, episode_id.value, arg3, fn13(), fn14()) : await propAPI.generatePrompt(arg2, episode_id.value, arg3, fn13(), fn14()),
      value32 = value31?.final_prompt || value31?.finalPrompt || '';
    return value32 && fn29(arg, arg2, value32), value32;
  } finally {
    state23.value = state23.value.filter(item => item !== value30);
  }
}
const state24 = ref('');
const state25 = reactive({
  active: false,
  text: '',
  step: 'writing_prompt'
});
const streamingText = createStreamingText(arg => {
  state25.active = arg.active;
  state25.text = arg.streamingText;
  state25.step = arg.step;
});
let value15 = null;
function handleCancelPrompt() {
  const value30 = state24.value;
  if (value15) {
    value15.abort();
    value15 = null;
  }
  streamingText.abort();
  state24.value = '';
  if (value30) {
    state23.value = state23.value.filter(item => item !== value30);
  }
  toast2.info(t('streaming.cancelledTask'));
}
async function handleGenPrompt() {
  const value30 = detail.value;
  if (!value30.open || !value30.item?.id || !episode_id.value) return;
  const type2 = value30.type,
    id = value30.item.id,
    value31 = `${type2}:${id}`;
  if (state23.value.includes(value31)) return;
  const value32 = !!computedValue11.value,
    abortController = new AbortController();
  value15 = abortController;
  state24.value = value31;
  state23.value.push(value31);
  streamingText.begin('starting');
  try {
    const value33 = await dramaOverviewAPI.streamAssetFinalPrompt(type2, id, episode_id.value, value32, fn13(), fn14(), {
      onStep: arg => streamingText.setStep(arg || 'writing_prompt'),
      onTextReset: () => streamingText.resetText(),
      onTextDelta: arg => streamingText.pushDelta(arg)
    }, abortController.signal);
    if (abortController.signal.aborted) {
      streamingText.abort();
      return;
    }
    const value34 = value33?.final_prompt || value33?.finalPrompt || streamingText.state.streamingText;
    if (!value34) throw new Error(t('episode.asset.promptGenFailedRetry'));
    await streamingText.commit(value34, {
      applyDraft: value35 => {
        fn29(type2, id, value35);
        final_prompt.value = value35;
        state20.value = false;
      }
    });
    toast2.success(t(value32 ? 'episode.asset.promptRegenerated' : 'episode.asset.promptGenerated'));
  } catch (error) {
    if (streamingText.abort(), isAbortError(error) || abortController.signal.aborted) return;
    fn(error, {
      fallback: 'episode.asset.promptGenFailed'
    });
  } finally {
    if (value15 === abortController) {
      value15 = null;
      state24.value = '';
    }
    state23.value = state23.value.filter(item => item !== value31);
  }
}
async function handleCopyPrompt() {
  const value30 = final_prompt.value || computedValue11.value;
  if (value30) try {
    await navigator.clipboard.writeText(value30);
    toast2.success(t('episode.asset.promptCopied'));
  } catch {
    toast2.error(t('episode.asset.copyFailed'));
  }
}
async function handleSave2() {
  const value30 = detail.value;
  if (!value30.open || !value30.item?.id) return;
  const item = value30.item,
    value31 = {};
  let value32 = false;
  if (value30.type === 'character' ? (draft.value.appearance !== (item.appearance || '') && (value31.appearance = draft.value.appearance), draft.value.styling !== (item.styling || '') && (value31.styling = draft.value.styling)) : value30.type === 'scene' ? (draft.value.prompt !== (item.prompt || '') && (value31.prompt = draft.value.prompt), draft.value.lighting !== (item.lighting || '') && (value31.lighting = draft.value.lighting)) : draft.value.description !== (item.description || '') && (value31.description = draft.value.description), value32 = Object.keys(value31).length > 0, state20.value && (value31.final_prompt = final_prompt.value.trim() || ''), !value32 && !state20.value) {
    toast2.info(t('episode.asset.noChanges'));
    return;
  }
  saving.value = true;
  try {
    if (value30.type === 'character') {
      await characterAPI.update(item.id, value31);
    } else {
      if (value30.type === 'scene') {
        await sceneAPI.update(item.id, value31);
      } else {
        await propAPI.update(item.id, value31);
      }
    }
    const {
        final_prompt: final_prompt2,
        ...value33
      } = value31,
      final_prompt3 = state20.value ? value31.final_prompt || null : value32 ? null : item.final_prompt || item.finalPrompt || null;
    Object.assign(item, value33, {
      final_prompt: final_prompt3,
      finalPrompt: final_prompt3
    });
    const value34 = (value30.type === 'character' ? state3.value : value30.type === 'scene' ? state4.value : state5.value).find(item2 => item2.id === item.id);
    if (value34) {
      Object.assign(value34, value33, {
        final_prompt: final_prompt3,
        finalPrompt: final_prompt3
      });
    }
    if (state20.value) {
      final_prompt.value = value31.final_prompt || '';
    }
    state20.value = false;
    toast2.success(t('episode.asset.saved'));
  } catch (error) {
    fn(error, {
      fallback: 'episode.asset.saveFailed'
    });
  } finally {
    saving.value = false;
  }
}
function fn33(arg) {
  const value30 = arg?.image_url || arg?.imageUrl || '';
  return value30 ? /^https?:\/\//i.test(value30) || value30.startsWith('/') ? value30 : `/${value30}` : '';
}
function fn34(arg) {
  return arg?.appearance || t('episode.asset.appearanceTodo');
}
function fn35(arg) {
  return arg?.styling || t('episode.asset.stylingTodo');
}
function fn36(arg) {
  return `${t('episode.asset.appearance')}${fn34(arg)} \xB7 ${t('episode.asset.styling')}${fn35(arg)}`;
}
function fn37(arg) {
  return arg?.prompt || arg?.description || t('episode.asset.sceneDescTodo');
}
function fn38(arg) {
  return arg?.lighting || t('episode.asset.sceneLightTodo');
}
function fn39(arg) {
  if (arg.key === 'Escape') {
    if (imageViewer.value.open) {
      handleCloseImage();
    } else {
      if (detail.value.open) {
        handleClose2();
      } else {
        if (open.value) {
          handleClose();
        }
      }
    }
  }
}
onMounted(() => {
  window.addEventListener('keydown', fn39);
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', fn39);
  fn64();
  fn81();
  fn89();
  if (value20) {
    value20.abort();
    value20 = null;
  }
  if (value15) {
    value15.abort();
    value15 = null;
  }
  if (value28) {
    value28.abort();
    value28 = null;
  }
  for (const item of Object.keys(value26)) {
    value26[item]?.abort();
    delete value26[item];
  }
});
function fn40(arg) {
  return state13.value.includes(arg);
}
function fn41(arg) {
  return state15.value.includes(arg);
}
function fn42(arg) {
  return state16.value[arg] || '';
}
function fn43(arg) {
  return const_JW2.test(String(arg || '')) ? t('episode.vid.moderationHint') : '';
}
function fn44(arg) {
  return fn111(arg) ? 'done' : fn41(arg?.id) ? 'pending' : fn42(arg?.id) ? 'failed' : 'ready';
}
function fn45(arg) {
  return tasks.value.filter(task => task.type === 'video' && task.storyboard_id === arg).sort((value30, value31) => value31.id - value30.id)[0];
}
const computedValue12 = computed(() => state6.value.filter(item => fn46(item.id)).length);
function fn46(arg) {
  const value30 = fn45(arg);
  return !!value30 && value30.status === 'failed' && value30.error_code !== 'generation_failed' && !!(value30.task_id || value30.result_url);
}
function fn47(arg) {
  const value30 = fn45(arg?.id);
  return !!value30 && (!!value30.result_url || value30.error_code === 'delivery_failed' || value30.stage === 'transferring');
}
function fn48(arg, arg2) {
  const value30 = fn45(arg);
  return value30?.error_code === 'delivery_failed' || value30?.result_url && value30?.status === 'failed' ? t('episode.recovery.downloadFailed') : value30?.error_code === 'submission_unknown' ? t('episode.recovery.unknownSubmission') : fn_errorsLocalAuth(arg2);
}
async function fn49(arg) {
  const value30 = fn45(arg);
  if (value30) {
    await handleCopyDiagnostics(value30.id);
  }
}
async function handleCopyDiagnostics(arg) {
  try {
    const value30 = await taskAPI.diagnostics(arg);
    await navigator.clipboard.writeText(JSON.stringify(value30, null, 2));
    toast2.success(t('episode.recovery.copied'));
  } catch (error) {
    fn(error);
  }
}
async function fn50(arg) {
  const value30 = fn45(arg.id);
  if (value30) return handleRecover(value30.id, arg.id);
}
async function handleRecover(arg, arg2) {
  if (!fn41(arg2)) {
    if (arg2) {
      state15.value.push(arg2);
    }
    try {
      await taskAPI.recover(arg);
      delete state16.value[arg2];
      await handleRefresh2();
      fn137(arg, arg2);
    } catch (error) {
      state15.value = state15.value.filter(item => item !== arg2);
      fn(error);
    }
  }
}
function fn51(arg) {
  const value30 = fn44(arg);
  if (value30 === 'done') return t('episode.status.done');
  if (value30 === 'pending') {
    const stage = fn45(arg.id)?.stage;
    return t(stage === 'downloading' ? 'episode.recovery.downloading' : stage === 'transferring' ? 'episode.recovery.transferring' : 'episode.status.generating');
  }
  return value30 === 'failed' && fn45(arg?.id)?.result_url ? t('episode.recovery.localDownloadFailed') : t(value30 === 'failed' ? 'episode.status.failed' : 'episode.status.todo');
}
function fn52(arg) {
  if (fn46(arg?.id)) return t('episode.recovery.restore');
  if (fn45(arg?.id)?.status === 'failed') return t('episode.recovery.newGeneration');
  const value30 = fn44(arg);
  return t(value30 === 'done' ? 'episode.asset.regen' : value30 === 'pending' ? 'episode.asset.generating' : 'episode.asset.generate');
}
const computedValue13 = computed(() => state6.value.map((storyboard, index) => {
  const value30 = Number(storyboard.duration || 5),
    referenceCount = fn120(storyboard).length,
    meta = fn76(storyboard);
  return {
    id: storyboard.id,
    index,
    storyboard,
    title: storyboard.description || t('episode.vid.shotN', {
      n: String(index + 1).padStart(2, '0')
    }),
    meta,
    duration: Number.isFinite(value30) ? value30 : 5,
    referenceCount,
    state: fn44(storyboard),
    error: fn44(storyboard) === 'failed' ? fn42(storyboard.id) : ''
  };
}));
const state26 = ref('');
const computedValue14 = computed(() => state26.value ? computedValue13.value.filter(item => item.state === state26.value) : computedValue13.value);
const computedValue15 = computed(() => computedValue13.value.filter(item => item.state === 'done').length);
const computedValue16 = computed(() => computedValue13.value.filter(item => item.state === 'failed').length);
function fn53(arg) {
  state26.value = state26.value === arg ? '' : arg;
}
const isOn = ref(false);
const state27 = ref([]);
const state28 = ref({
  open: false,
  targets: []
});
function fn54(arg) {
  return state27.value.includes(arg);
}
function fn55(arg) {
  state27.value = fn54(arg) ? state27.value.filter(item => item !== arg) : [...state27.value, arg];
}
function handleClick5() {
  isOn.value = !isOn.value;
  if (!isOn.value) {
    state27.value = [];
  }
}
function fn56(value30) {
  if (isOn.value) {
    fn55(value30.id);
  } else {
    state29.value = value30;
  }
}
function fn57(arg) {
  const lowerCase = `${arg?.name || ''} ${arg?.role || ''}`.toLowerCase();
  return ['旁白', '画外音', 'narrator', 'ナレーター', 'ナレーション', '내레이션', '해설'].some(item => lowerCase.includes(item));
}
const computedValue17 = computed(() => state3.value.filter(item => !fn57(item)));
const computedValue18 = computed(() => state2.value?.video_config_id || state2.value?.videoConfigId || null);
const value16 = {
  volcengine: ['480p', '720p'],
  minimax: ['720p', '1080p'],
  aliyun: ['480p', '720p', '1080p']
};
const value17 = {
  volcengine: {
    '480p': '480p',
    '720p': '720p',
    '1080p': '720p'
  },
  minimax: {
    '480p': '768P',
    '720p': '768P',
    '1080p': '2K'
  },
  aliyun: {
    '480p': '480P',
    '720p': '720P',
    '1080p': '1080P'
  }
};
const computedValue19 = computed(() => value16[computedValue22.value?.provider] ? computedValue22.value.provider : 'volcengine');
const resolutionOptions = computed(() => value16[computedValue19.value].map(item => ({
  key: item,
  model: `${value17[computedValue19.value][item]} \xB7 ${t(`episode.resolution.${item === '480p' ? 'smooth' : item === '720p' ? 'hd' : 'uhd'}`)}`
})));
const episodeResolution = computed({
  get: () => {
    const resolution = state2.value?.resolution;
    return resolutionOptions.value.some(resolutionOption => resolutionOption.key === resolution) ? resolution : '720p';
  },
  set: arg => {
    fn58(arg);
  }
});
async function fn58(resolution) {
  if (!state2.value || resolution === episodeResolution.value) return;
  const resolution2 = state2.value.resolution;
  state2.value.resolution = resolution;
  const model = resolutionOptions.value.find(resolutionOption => resolutionOption.key === resolution)?.model || resolution;
  try {
    await episodeAPI.update(episode_id.value, {
      resolution
    });
    toast2.success(t('episode.vid.resolutionSwitched', {
      label: model
    }));
  } catch (error) {
    state2.value.resolution = resolution2;
    fn(error);
  }
}
const aspect_ratio = computed(() => state.value?.aspect_ratio || state.value?.aspectRatio || '16:9');
function fn59(arg) {
  const model = arg?.model;
  if (!model) return [];
  if (Array.isArray(model)) return model.filter(Boolean);
  try {
    const value30 = JSON.parse(model);
    return Array.isArray(value30) ? value30.filter(Boolean) : [value30].filter(Boolean);
  } catch {
    return [model].filter(Boolean);
  }
}
function fn60(arg) {
  const set2 = new Set(),
    list2 = [],
    value30 = [...arg].filter(item => item.is_active).sort((value31, value32) => (value32.priority || 0) - (value31.priority || 0));
  for (const item of value30) for (const model of fn59(item)) {
    const value31 = `${item.provider}/${model}`;
    if (!set2.has(value31)) {
      set2.add(value31);
      list2.push({
        key: value31,
        model,
        provider: item.provider,
        configId: item.id,
        configName: item.name || item.provider
      });
    }
  }
  return list2;
}
const computedValue20 = computed(() => fn60(state11.value));
const computedValue21 = computed(() => fn60(state9.value));
const computedValue22 = computed(() => {
  const video = models.value?.video;
  if (video?.config_id) {
    const value32 = state10.value.find(item => item.id === video.config_id && item.is_active);
    if (value32) return value32;
  }
  const value30 = state10.value.find(item => item.id === computedValue18.value && item.is_active);
  if (value30) return value30;
  const value31 = effectiveOption('video');
  if (value31?.config_id) {
    const value32 = state10.value.find(item => item.id === value31.config_id && item.is_active);
    if (value32) return value32;
  }
  return [...state10.value].filter(item => item.is_active).sort((value32, value33) => (value33.priority || 0) - (value32.priority || 0))[0];
});
const computedValue23 = computed(() => computedValue22.value?.provider === 'aliyun' || String(fn19() || '').startsWith('wan3.0-video'));
const computedValue24 = computed(() => computedValue23.value ? 10 : 9);
const modelLabel = computed(() => fn19() || fn59(computedValue22.value)[0] || '');
const resolutionLabel = computed(() => resolutionOptions.value.find(resolutionOption => resolutionOption.key === episodeResolution.value)?.model || episodeResolution.value);
const res = computed(() => value17[computedValue19.value][episodeResolution.value] || episodeResolution.value);
const dur = computed(() => Number(state29.value?.duration || 10));
const totalDuration = computed(() => state28.value.targets.reduce((total2, item) => total2 + (Number(item.duration) || 5), 0));
function fn61(arg) {
  const targets = arg.filter(item => !fn41(item.id));
  if (!targets.length) {
    toast2.info(t('episode.vid.noneToGenerate'));
    return;
  }
  state28.value = {
    open: true,
    targets
  };
}
function fn62() {
  const value30 = isOn.value && state27.value.length ? state6.value.filter(item => state27.value.includes(item.id)) : state6.value.filter(item => !fn111(item));
  fn61(value30);
}
async function fn63() {
  await Promise.allSettled(state6.value.filter(item => fn46(item.id)).map(fn50));
}
function handleConfirm4() {
  const list2 = [...state28.value.targets];
  if (state28.value = {
    open: false,
    targets: []
  }, !list2.length) return;
  const value30 = list2.map(item => item.id);
  list2.forEach(item => fn136(item, {
    silent: true
  }));
  toast2.success(t('episode.vid.batchStarted', {
    n: value30.length
  }));
  fn102(() => value30.every(item => {
    const value31 = state6.value.find(item2 => item2.id === item),
      value32 = !!fn110(value31);
    return value32 && (state15.value = state15.value.filter(item2 => item2 !== item)), value32;
  }), 80, 4000);
  if (isOn.value) {
    handleClick5();
  }
}
async function handleRefresh() {
  if (episode_id.value) try {
    const byEpisode = await taskAPI.listByEpisode(episode_id.value);
    tasks.value = byEpisode?.tasks || [];
    merges.value = byEpisode?.merges || [];
    const value30 = tasks.value.filter(task => task.type === 'video' && task.storyboard_id),
      map = new Map();
    for (const item of value30) {
      const value32 = map.get(item.storyboard_id);
      if (!value32 || String(item.created_at || '') > String(value32.created_at || '') || String(item.created_at || '') === String(value32.created_at || '') && item.id > value32.id) {
        map.set(item.storyboard_id, item);
      }
    }
    const set2 = new Set(),
      value31 = {};
    for (const [item, item2] of map) {
      if (!fn111(state6.value.find(item3 => item3.id === item))) {
        if (item2.status === 'processing') {
          set2.add(item);
        } else {
          if (item2.status === 'failed') {
            value31[item] = item2.error_msg || 'Task failed';
          }
        }
      }
    }
    for (const item of state15.value) {
      if (!map.has(item)) {
        set2.add(item);
      }
    }
    for (const item of Object.keys(state16.value)) {
      if (!map.has(Number(item))) {
        value31[item] = state16.value[item];
      }
    }
    state15.value = [...set2];
    state16.value = value31;
  } catch {}
}
function fn64() {
  if (value14) {
    clearInterval(value14);
    value14 = null;
  }
}
const activeTaskCount = computed(() => tasks.value.filter(task => task.status === 'processing').length + merges.value.filter(merge => merge.status === 'processing' || merge.status === 'pending').length);
const doneCount = computed(() => tasks.value.filter(task => task.status === 'completed').length + merges.value.filter(merge => merge.status === 'completed').length);
const failedCount = computed(() => tasks.value.filter(task => task.status === 'failed').length + merges.value.filter(merge => merge.status === 'failed').length);
function fn65(arg) {
  if (arg.storyboard_id) {
    const value30 = state6.value.find(item => item.id === arg.storyboard_id);
    return t('episode.tasks.sbN', {
      n: value30?.storyboard_number ?? value30?.storyboardNumber ?? arg.storyboard_id
    });
  }
  if (arg.character_id) {
    const value30 = state3.value.find(item => item.id === arg.character_id);
    return `${t('common.role')} \xB7 ${value30?.name || arg.character_id}`;
  }
  if (arg.scene_id) {
    const value30 = state4.value.find(item => item.id === arg.scene_id);
    return `${t('common.scene')} \xB7 ${value30?.location || arg.scene_id}`;
  }
  if (arg.prop_id) {
    const value30 = state5.value.find(item => item.id === arg.prop_id);
    return `${t('common.prop')} \xB7 ${value30?.name || arg.prop_id}`;
  }
  return t('episode.tasks.generic');
}
const rows = computed(() => {
  const value30 = tasks.value.map(task => ({
      key: `task-${task.id}`,
      kind: task.type,
      id: task.id,
      targetLabel: fn65(task),
      provider: task.provider || '',
      model: task.model || '',
      status: task.status || 'processing',
      errorMsg: task.error_msg || '',
      storyboardId: task.storyboard_id,
      recoverable: task.type === 'video' && task.error_code !== 'generation_failed' && !!(task.task_id || task.result_url),
      previewUrl: task.local_path || task.result_url || '',
      prompt: task.prompt || '',
      createdAt: task.created_at || '',
      completedAt: task.completed_at || ''
    })),
    value31 = merges.value.map(merge => ({
      key: `merge-${merge.id}`,
      kind: 'merge',
      id: merge.id,
      targetLabel: t('episode.tasks.fullMerge'),
      provider: merge.provider || 'ffmpeg',
      model: merge.model || '',
      status: merge.status || 'pending',
      errorMsg: merge.error_msg || '',
      previewUrl: merge.merged_url || '',
      prompt: '',
      createdAt: merge.created_at || '',
      completedAt: merge.completed_at || ''
    }));
  return [...value30, ...value31].sort((value32, value33) => (value33.createdAt || '').localeCompare(value32.createdAt || ''));
});
let value18 = false;
watch(activeTaskCount, arg => {
  fn64();
  if (arg > 0) {
    value14 = setInterval2(async () => {
      if (!value18) {
        value18 = true;
        try {
          await handleRefresh2();
        } finally {
          value18 = false;
        }
      }
    }, 4000);
  }
});
const computedValue25 = computed(() => computedValue2.value ? '' : t('episode.prod.scriptFirst'));
const computedValue26 = computed(() => computedValue2.value ? t('episode.prod.goBack') : t('episode.export.gotoScript'));
function handleClick6() {
  if (!computedValue2.value) {
    panel.value = 'script';
    scriptStep.value = computedValue.value ? 1 : 0;
    return;
  }
  panel.value = 'production';
  prodTab.value = 'assets';
}
const computedValue27 = computed(() => computedValue17.value.filter(item => item.image_url || item.imageUrl).length);
const computedValue28 = computed(() => state4.value.filter(item => item.image_url || item.imageUrl).length);
const computedValue29 = computed(() => state5.value.filter(item => item.image_url || item.imageUrl).length);
const done = computed(() => state6.value.filter(item => item.video_url || item.videoUrl).length);
const computedValue30 = computed(() => computedValue17.value.length);
const total = computed(() => computedValue30.value + state4.value.length + state5.value.length);
const ready = computed(() => computedValue27.value + computedValue28.value + computedValue29.value);
const sections = computed(() => [{
  id: 'script',
  label: t('episode.stage.script'),
  items: [{
    key: 'script:raw',
    label: t('episode.script.raw'),
    desc: '',
    icon: FileTextIcon
  }, {
    key: 'script:rewrite',
    label: t('episode.script.rewrite'),
    desc: '',
    icon: FileTextIcon
  }]
}, {
  id: 'production',
  label: t('episode.stage.production'),
  items: [{
    key: 'prod:assets',
    label: t('episode.prod.assets'),
    desc: '',
    icon: UsersIcon
  }, {
    key: 'prod:videos',
    label: t('episode.prod.videos'),
    desc: '',
    icon: ClapperboardIcon
  }]
}, {
  id: 'export',
  label: t('episode.stage.export'),
  items: [{
    key: 'export:merge',
    label: t('episode.stage.mergeExport'),
    desc: '',
    icon: DownloadIcon
  }]
}]);
function fn66(arg) {
  return arg === 'script' ? !!computedValue2.value : arg === 'assets' ? total.value > 0 && ready.value === total.value : arg === 'videos' ? !!state6.value.length && done.value === state6.value.length : arg === 'export' ? computedValue8.value : false;
}
const activeSubStepKey = computed(() => panel.value === 'script' ? scriptStep.value === 0 ? 'script:raw' : 'script:rewrite' : panel.value === 'production' ? `prod:${prodTab.value}` : 'export:merge');
function handleSelectStep(arg) {
  if (arg.startsWith('script:')) {
    panel.value = 'script';
    const value30 = {
      'script:raw': 0,
      'script:rewrite': 1
    };
    scriptStep.value = value30[arg] ?? 0;
    return;
  }
  if (arg.startsWith('prod:')) {
    panel.value = 'production';
    prodTab.value = arg.replace('prod:', '');
    return;
  }
  panel.value = 'export';
}
const dur2 = computed(() => state6.value.reduce((total2, item) => total2 + (item.duration || 10), 0));
const state29 = ref(null);
const computedValue31 = computed(() => {
  const index = computedValue14.value.findIndex(item => String(item.id) === String(state29.value?.id));
  return index >= 0 ? index + 1 : 0;
});
const computedValue32 = computed(() => state29.value && fn44(state29.value) === 'failed' ? fn42(state29.value.id) : '');
watch(state29, arg => {
  try {
    if (arg) {
      localStorage.setItem(fluxgateAgentWorkbenchSelectedSbKey, String(arg.id));
    } else {
      localStorage.removeItem(fluxgateAgentWorkbenchSelectedSbKey);
    }
  } catch {}
  fn12();
});
function fn67(arg, arg2, arg3) {
  if ((arg[arg2] ?? arg[fn68(arg2)]) === arg3) return;
  arg[arg2] = arg3;
  const value30 = fn68(arg2);
  if (value30 !== arg2) {
    arg[value30] = arg3;
  }
  storyboardAPI.update(arg.id, {
    [arg2]: arg3
  }).catch(error => fn(error));
}
function fn68(arg) {
  return arg.replace(/_([a-z])/g, (arg2, arg3) => arg3.toUpperCase());
}
function fn69(arg) {
  return arg?.character_ids || arg?.characterIds || [];
}
function fn70(arg) {
  const value30 = fn69(arg);
  return computedValue17.value.filter(item => value30.includes(item.id));
}
function fn71(arg) {
  const scene_id = arg?.scene_id || arg?.sceneId;
  return scene_id && state4.value.find(item => item.id === scene_id) || null;
}
function fn72(arg, arg2) {
  const value30 = fn69(arg),
    value31 = value30.includes(arg2) ? value30.filter(item => item !== arg2) : [...value30, arg2];
  fn67(arg, 'character_ids', value31);
}
function fn73(arg) {
  return arg?.prop_ids || arg?.propIds || [];
}
function fn74(arg) {
  const value30 = fn73(arg);
  return state5.value.filter(item => value30.includes(item.id));
}
function fn75(arg, arg2) {
  const value30 = fn73(arg),
    value31 = value30.includes(arg2) ? value30.filter(item => item !== arg2) : [...value30, arg2];
  fn67(arg, 'prop_ids', value31);
}
function fn76(arg) {
  const value30 = fn71(arg);
  return value30 ? `${value30.location} \xB7 ${value30.time || t('episode.asset.noTime')}` : '';
}
watch(computedValue, value30 => {
  if (value30 !== value8.lastSaved()) {
    text.value = value30;
    value8.markSaved(value30);
  }
}, {
  immediate: true
});
watch(computedValue2, value30 => {
  if (value30 !== value9.lastSaved()) {
    text2.value = value30;
    value9.markSaved(value30);
  }
}, {
  immediate: true
});
async function handleRefresh2() {
  try {
    state.value = await dramaAPI.get(drama_id);
    const value30 = state.value.episodes?.find(arg => (arg.episode_number || arg.episodeNumber) === episodeNumber);
    if (value30) {
      state2.value = value30;
      try {
        state3.value = await episodeAPI.characters(value30.id);
      } catch {
        state3.value = [];
      }
      try {
        state4.value = await episodeAPI.scenes(value30.id);
      } catch {
        state4.value = [];
      }
      try {
        state5.value = await episodeAPI.props(value30.id);
      } catch {
        state5.value = [];
      }
      if (state6.value = await episodeAPI.storyboards(value30.id), state27.value = state27.value.filter(item => state6.value.some(item2 => item2.id === item)), state6.value.length) {
        const id = state29.value?.id;
        let item = null;
        try {
          item = localStorage.getItem(fluxgateAgentWorkbenchSelectedSbKey);
        } catch {}
        const value32 = id || item;
        let value33 = value32 ? state6.value.find(item2 => String(item2.id) === String(value32)) : null;
        if (!value33) {
          value33 = state6.value.find(item2 => !fn111(item2));
        }
        if (!value33) {
          value33 = state6.value[0];
        }
        state29.value = value33 || null;
      } else {
        state29.value = null;
      }
      const value31 = !!state2.value?.content,
        hasScript = !!(state2.value?.script_content || state2.value?.scriptContent);
      if (value6) {
        value6 = false;
      } else {
        if (hasScript || value31) {
          scriptStep.value = 1;
        } else {
          scriptStep.value = 0;
        }
      }
      fn9({
        hasScript,
        shotCount: state6.value.length,
        videoDoneCount: state6.value.filter(fn111).length
      });
    }
  } catch (error) {
    fn(error);
  }
  try {
    statusResult.value = await mergeAPI.status(episode_id.value);
  } catch {}
  if (episode_id.value) {
    dramaOverviewAPI.scriptStatus(episode_id.value).then(result => {
      script_stale.value = !!result?.script_stale;
    }).catch(() => {});
  }
  await Promise.all([handleRefresh(), handleClick2()]);
}
function fn77() {
  return flush();
}
function fn78() {
  return flush2();
}
function handleClick7() {
  fn79('');
}
function handleClick8() {
  state19.kind = 'script';
  state19.text = '';
  state19.open = true;
}
const scriptRewrite = ref(false);
const value19 = fn_textJobs(() => drama_id);
const state30 = reactive({
  active: false,
  text: '',
  step: 'starting'
});
const streamingText2 = createStreamingText(arg => {
  state30.active = arg.active;
  state30.text = arg.streamingText;
  state30.step = arg.step;
});
let value20 = null;
const computedValue33 = computed(() => {
  if (state30.active) return true;
  if (value19.active.value && episode_id.value) {
    const value30 = value19.slotOfEpisode(episode_id.value);
    if (value30 && value30.status === 'running') return true;
  }
  return false;
});
const text3 = computed(() => state30.active ? state30.text : value19.active.value && episode_id.value && value19.slotOfEpisode(episode_id.value)?.text || '');
const step = computed(() => state30.active ? state30.step || 'writing_script' : value19.active.value && episode_id.value && value19.slotOfEpisode(episode_id.value)?.step || 'writing_script');
value19.onItemSaved(arg => {
  if (Number(arg?.episodeId) === episode_id.value && arg?.kind === 'script') {
    handleRefresh2();
  }
});
function handleCancel() {
  if (value20) {
    value20.abort();
    value20 = null;
  }
  streamingText2.abort();
  scriptRewrite.value = false;
  toast2.info(t('streaming.cancelledTask'));
}
async function fn79(arg) {
  if (scriptRewrite.value || !episode_id.value) return;
  await Promise.all([fn77(), fn78()]);
  scriptRewrite.value = true;
  streamingText2.begin('starting');
  let abortController = new AbortController();
  value20 = abortController;
  try {
    const value30 = {
        message: '请读取剧本并改写为格式化剧本，然后保存',
        instruction: arg || undefined,
        model: fn13(),
        config_id: fn14()
      },
      fn140 = (force, arg2) => dramaOverviewAPI.streamRewriteScript(drama_id, episode_id.value, {
        ...value30,
        force
      }, {
        onStep: arg3 => {
          if (!arg2.signal.aborted) {
            streamingText2.setStep(arg3 || 'writing_script');
          }
        },
        onTextReset: () => {
          if (!arg2.signal.aborted) {
            streamingText2.resetText();
          }
        },
        onTextDelta: arg3 => {
          if (!arg2.signal.aborted) {
            streamingText2.pushDelta(arg3);
          }
        }
      }, arg2.signal);
    let value31 = null;
    try {
      value31 = await fn140(false, abortController);
    } catch (error) {
      if (isAbortError(error) || abortController.signal.aborted) {
        streamingText2.abort();
        return;
      }
      if (fn_dxe(error) !== 'user_authored') throw error;
      if (streamingText2.abort(), scriptRewrite.value = false, !(await fn22(error))) return;
      scriptRewrite.value = true;
      streamingText2.begin('starting');
      abortController = new AbortController();
      value20 = abortController;
      value31 = await fn140(true, abortController);
    }
    if (abortController.signal.aborted) {
      streamingText2.abort();
      return;
    }
    if (value31 !== null) {
      await handleRefresh2();
      const value32 = computedValue2.value || streamingText2.state.streamingText;
      await streamingText2.commit(value32, {
        applyDraft: value33 => {
          text2.value = value33;
        },
        markSaved: arg2 => {
          value9.markSaved(arg2);
        }
      });
      toast2.success(t('composables.agent.done'));
    }
  } catch (error) {
    streamingText2.abort();
    if (!isAbortError(error) && !abortController.signal.aborted) {
      fn(error);
    }
  } finally {
    if (value20 === abortController) {
      value20 = null;
      scriptRewrite.value = false;
    }
  }
}
const state31 = ref(false);
const state32 = reactive({
  open: false,
  file: null
});
function handleClick9() {
  fn133('.txt,.md,.markdown,text/plain,text/markdown', file => {
    if (file.size > 1024 * 1024) {
      toast2.error(t('workbench.dialog.fileTooLarge'));
      return;
    }
    if (computedValue2.value.trim()) {
      state32.file = file;
      state32.open = true;
    } else {
      state32.file = file;
      handleConfirm5();
    }
  });
}
async function handleConfirm5() {
  const file = state32.file;
  if (state32.open = false, !(!file || !episode_id.value)) {
    state31.value = true;
    try {
      const value30 = await dramaOverviewAPI.uploadScript(episode_id.value, file);
      if (typeof value30?.script_stale == 'boolean') {
        script_stale.value = value30.script_stale;
      }
      toast2.success(t('workbench.uploaded'));
      await handleRefresh2();
      scriptStep.value = 1;
    } catch (error) {
      fn(error);
    } finally {
      state31.value = false;
      state32.file = null;
    }
  }
}
const computedValue34 = computed(() => fn_iv({
  raw: text.value || computedValue.value,
  script: computedValue2.value || text2.value
}));
function handleClick10() {
  panel.value = 'production';
  prodTab.value = 'assets';
}
async function handleClick11() {
  if (!computedValue34.value.useOriginal) return;
  const value30 = (text.value || computedValue.value || '').trim();
  if (!value30) {
    toast2.warning(t('episode.script.rawRequired'));
    return;
  }
  text2.value = value30;
  await fn78();
  toast2.success(t('workbench.useOriginalDone'));
  handleClick10();
}
const state33 = reactive({
  open: false
});
const state34 = ref(false);
async function handleConfirm6() {
  state33.open = false;
  const value30 = (text.value || computedValue.value || '').trim();
  if (!(!value30 || !episode_id.value || state34.value)) {
    state34.value = true;
    try {
      await Promise.all([fn77(), fn78()]);
      const value31 = await dramaOverviewAPI.saveScript(episode_id.value, value30, {
        keepVersion: true
      });
      if (value31 && typeof value31.script_stale == 'boolean') {
        script_stale.value = value31.script_stale;
      }
      handleApplied2(value30);
      toast2.success(t('workbench.restoreOriginalDone'));
    } catch (error) {
      fn(error);
    } finally {
      state34.value = false;
    }
  }
}
const computedValue35 = computed(() => [{
  key: 'characters',
  label: t('common.role')
}, {
  key: 'scenes',
  label: t('common.scene')
}, {
  key: 'props',
  label: t('common.prop')
}]);
const state35 = ref([]);
const state36 = reactive({
  step: 'extracting_characters',
  hintCount: 0
});
let value21 = null;
const types = computed(() => computedValue35.value.filter(item => state35.value.includes(item.key)).map(item => item.label).join(t('common.listJoin')));
function fn80(arg) {
  return state35.value.includes(arg);
}
function fn81() {
  if (value21) {
    value21.stop();
    value21 = null;
  }
}
function fn82() {
  if (!episode_id.value || value21) return;
  const value30 = episode_id.value,
    value31 = fn_Z2e2(`/episodes/${value30}/extract/live`, {
      onSnapshot: arg => {
        const slots = arg?.slots || {},
          value32 = Object.values(slots).find(item => item && item.status === 'running');
        if (value32) {
          state36.step = value32.step || 'extracting_characters';
          state36.hintCount = Number(value32.hintCount || 0);
        }
      },
      onStep: (arg, arg2) => {
        state36.step = arg || 'extracting_characters';
        state36.hintCount = Number(arg2?.hintCount || 0);
      },
      onItemSaved: async arg => {
        if (episode_id.value === value30) try {
          if (arg?.kind === 'characters') {
            state3.value = await episodeAPI.characters(value30);
          } else {
            if (arg?.kind === 'scenes') {
              state4.value = await episodeAPI.scenes(value30);
            } else {
              if (arg?.kind === 'props') {
                state5.value = await episodeAPI.props(value30);
              }
            }
          }
        } catch {}
      },
      onSlotDone: arg => {
        const value32 = arg?.slot;
        if (value32 && ['characters', 'scenes', 'props'].includes(value32)) {
          state35.value = state35.value.filter(item => item !== value32);
          const label = computedValue35.value.find(item => item.key === value32)?.label || value32;
          if (arg?.status === 'done') {
            toast2.success(t('episode.extract.done', {
              type: label
            }));
          }
        }
      },
      onDone: () => {
        fn81();
        state35.value = [];
        handleRefresh2();
      },
      onError: () => {
        fn81();
      }
    });
  value21 = value31;
  value31.done.catch(() => {
    if (value21 === value31) {
      fn81();
    }
  });
}
async function fn83(arg) {
  fn80(arg) || !episode_id.value || (state35.value.push(arg), state36.step = arg === 'scenes' ? 'extracting_scenes' : arg === 'props' ? 'extracting_props' : 'extracting_characters', state36.hintCount = 0, await fn78(), episodeAPI.extract(episode_id.value, arg, fn13(), fn14()).then(() => {
    fn82();
    fn84(arg);
  }).catch(error => {
    state35.value = state35.value.filter(item => item !== arg);
    fn(error);
  }));
}
function handleClick12() {
  computedValue35.value.forEach(item => fn83(item.key));
}
function fn84(arg, arg2 = 150) {
  const label = computedValue35.value.find(item => item.key === arg)?.label || arg,
    fn140 = async arg3 => {
      try {
        const value30 = (await episodeAPI.extractStatus(episode_id.value))?.[arg];
        if (value30 && value30.status !== 'running') {
          const value31 = fn80(arg);
          state35.value = state35.value.filter(item => item !== arg);
          if (!state35.value.length) {
            fn81();
          }
          if (value31) {
            if (value30.status === 'done') {
              toast2.success(t('episode.extract.done', {
                type: label
              }));
              await handleRefresh2();
            } else {
              fn(value30.error, {
                fallback: 'episode.extract.failed'
              });
            }
          }
          return;
        }
      } catch {}
      if (arg3 > 0) {
        setTimeout(() => fn140(arg3 - 1), 2500);
      } else {
        state35.value = state35.value.filter(item => item !== arg);
      }
    };
  setTimeout(() => fn140(arg2), 2500);
}
async function fn85() {
  if (episode_id.value) {
    value19.attach('rewrite');
    try {
      const value30 = await episodeAPI.extractStatus(episode_id.value);
      let value31 = false;
      for (const item of computedValue35.value) {
        if (value30?.[item.key]?.status === 'running') {
          value31 = true;
          if (!fn80(item.key)) {
            state35.value.push(item.key);
            fn84(item.key);
          }
        }
      }
      if (value31) {
        fn82();
      }
    } catch {}
    try {
      const value30 = await episodeAPI.videoPromptsStatus(episode_id.value);
      if (value30?.status === 'running' && !state37.value.running) {
        state37.value = {
          running: true,
          total: value30.total || 0,
          completed: value30.completed || 0
        };
        fn94();
        fn95();
      }
    } catch {}
  }
}
const list = ['simple', 'refined'];
const {
  options,
  set
} = fn_Ir(() => state.value);
const computedValue36 = computed(() => options.value.videoPromptStyle);
const value22 = fn_Mr(() => episode_id.value, {
  enabled: () => options.value.shootability,
  refLimit: () => computedValue24.value
});
let value23 = null;
watch(() => state6.value.map(item => [item.id, item.description, item.title, item.duration, (item.character_ids || item.characterIds || []).length, (item.prop_ids || item.propIds || []).length, item.scene_id ?? item.sceneId ?? null].join('|')).join(`
`), (arg, arg2) => {
  !options.value.shootability || arg === arg2 || (clearTimeout(value23), value23 = setTimeout(() => {
    value22.refresh();
  }, 600));
});
const mode = computed(() => t(`video.style.${computedValue36.value}`));
let value24 = null;
async function fn86(arg) {
  if (arg === computedValue36.value || disabled.value) return;
  const value30 = set('videoPromptStyle', arg);
  value24 = value30;
  try {
    await value30;
  } finally {
    if (value24 === value30) {
      value24 = null;
    }
  }
}
async function fn87() {
  if (value24) try {
    await value24;
  } catch {}
}
function fn88() {
  return computedValue36.value === 'refined' ? '格式按系统指令中的「视频提示词：精细模式」：第一行写出场信息，之后每个子镜头一行【镜头N｜起-止秒｜景别｜角度｜运镜】，子镜头与 description 的【镜头N】一一对应、时间连续且总长等于分镜时长，最后写【声音】与【约束】；用 @角色名/@场景名/@道具名 引用参考素材，不跨场景' : '按 3 秒分段换行、用 @角色名/@场景名/@道具名 引用参考素材；段落内允许多镜头切镜,但不跨场景,切镜点对齐 description 的【镜头N】结构';
}
const value25 = /^\s*[【[]\s*(?:镜头|Shot)\s*\d+\s*[｜|]/im;
const computedValue37 = computed(() => {
  const value30 = String(state29.value?.video_prompt || state29.value?.videoPrompt || '');
  return value30.trim() ? value25.test(value30) ? 'refined' : 'simple' : null;
});
const state37 = ref({
  running: false,
  total: 0,
  completed: 0
});
const state38 = ref([]);
const state39 = reactive({});
const state40 = reactive({});
const value26 = {};
let value27 = null;
function fn89() {
  if (value27) {
    value27.stop();
    value27 = null;
  }
  for (const item of Object.keys(state40)) {
    delete state40[item];
  }
}
function fn90(arg) {
  if (!arg) return false;
  if (state39[arg]) return true;
  const value30 = state40[`sb:${arg}`];
  return !!(value30 && value30.status === 'running');
}
function fn91(arg) {
  return arg ? state39[arg] ? state39[arg].text || '' : state40[`sb:${arg}`]?.text || '' : '';
}
function fn92(arg) {
  return arg ? state39[arg] ? state39[arg].step || 'writing_prompt' : state40[`sb:${arg}`]?.step || 'writing_prompt' : 'writing_prompt';
}
async function fn93() {
  if (episode_id.value) try {
    const value30 = await episodeAPI.storyboards(episode_id.value);
    if (state6.value = value30 || [], state29.value) {
      const value31 = state6.value.find(item => item.id === state29.value.id);
      if (value31) {
        state29.value = value31;
      }
    } else {
      if (state6.value.length) {
        state29.value = state6.value[0];
      }
    }
  } catch {}
}
function fn94() {
  if (!episode_id.value || value27) return;
  const value30 = episode_id.value,
    value31 = fn_Z2e2(`/episodes/${value30}/video-prompts/live`, {
      onSnapshot: arg => {
        const slots = arg?.slots || {};
        for (const item of Object.keys(state40)) {
          delete state40[item];
        }
        for (const [item, item2] of Object.entries(slots)) {
          state40[item] = {
            status: item2.status || 'running',
            step: item2.step || 'writing_prompt',
            text: String(item2.text || '')
          };
        }
        const batch_status = arg?.batch_status || arg?.video_prompts_status;
        if (batch_status && batch_status.status === 'running') {
          state37.value = {
            running: true,
            total: batch_status.total || state37.value.total,
            completed: batch_status.completed || 0
          };
        }
      },
      onStep: (arg, arg2) => {
        const value32 = String(arg2?.slot || (arg2?.targetId ? `sb:${arg2.targetId}` : 'main'));
        if (state40[value32]) {
          state40[value32].step = arg || 'writing_prompt';
        } else {
          state40[value32] = {
            status: 'running',
            step: arg || 'writing_prompt',
            text: ''
          };
        }
      },
      onTextReset: arg => {
        const value32 = String(arg?.slot || (arg?.targetId ? `sb:${arg.targetId}` : 'main'));
        if (state40[value32]) {
          state40[value32].text = '';
        }
      },
      onTextDelta: (text4, arg) => {
        if (!text4) return;
        const value32 = String(arg?.slot || (arg?.targetId ? `sb:${arg.targetId}` : 'main'));
        if (!state40[value32]) {
          state40[value32] = {
            status: 'running',
            step: 'writing_prompt',
            text: ''
          };
        }
        state40[value32].text += text4;
      },
      onSlotDone: arg => {
        const value32 = String(arg?.slot || (arg?.targetId ? `sb:${arg.targetId}` : 'main'));
        if (state40[value32]) {
          state40[value32].status = arg?.status || 'done';
          state40[value32].text = '';
        }
        if (arg?.status === 'done') {
          state37.value = {
            ...state37.value,
            completed: Math.min(state37.value.total || 999, (state37.value.completed || 0) + 1)
          };
        }
        fn93();
      },
      onDone: () => {
        fn89();
        state37.value = {
          running: false,
          total: 0,
          completed: 0
        };
        fn93();
      },
      onError: () => {
        fn89();
      }
    });
  value27 = value31;
  value31.done.catch(() => {
    if (value27 === value31) {
      fn89();
    }
  });
}
function handleClick13() {
  state27.value = state27.value.length === state6.value.length ? [] : state6.value.map(item => item.id);
}
function handleClick14() {
  state27.value = state6.value.filter(item => !fn111(item)).map(item => item.id);
}
async function handleClick15() {
  if (state37.value.running || !episode_id.value) return;
  if (!state6.value.length) {
    toast2.warning(t('episode.sb.breakFirst'));
    return;
  }
  const value30 = isOn.value && state27.value.length ? [...state27.value] : undefined;
  try {
    await fn87();
    const value31 = await episodeAPI.generateVideoPrompts(episode_id.value, fn13(), fn14(), value30);
    if (!value31?.total) {
      if (value31?.already_running) {
        state37.value = {
          running: true,
          total: 0,
          completed: 0
        };
        fn94();
        fn95();
      } else {
        toast2.info(t(value30 ? 'episode.sb.selectedMissing' : 'episode.sb.allHavePrompts'));
      }
      return;
    }
    state37.value = {
      running: true,
      total: value31.total,
      completed: 0
    };
    toast2.info(t('episode.sb.batchStarted', {
      n: value31.total
    }));
    fn94();
    fn95();
  } catch (error) {
    fn(error);
  }
}
function fn95(arg = 240) {
  const fn140 = async arg2 => {
    try {
      const value30 = await episodeAPI.videoPromptsStatus(episode_id.value);
      if (value30 && value30.status !== 'running') {
        const running2 = state37.value.running;
        fn89();
        state37.value = {
          running: false,
          total: 0,
          completed: 0
        };
        await handleRefresh2();
        if (running2) {
          if (value30.status === 'done') {
            toast2.success(value30.failed ? t('episode.sb.batchDoneFailed', {
              n: value30.failed
            }) : t('episode.sb.batchDone'));
          } else {
            fn(value30.error, {
              fallback: 'episode.sb.batchFailed'
            });
          }
        }
        return;
      }
      if (value30) {
        const completed = state37.value.completed;
        state37.value = {
          running: true,
          total: value30.total || 0,
          completed: value30.completed || 0
        };
        if ((value30.completed || 0) !== completed) {
          await fn93();
        }
      }
    } catch {}
    if (arg2 > 0) {
      setTimeout(() => fn140(arg2 - 1), 2500);
    } else {
      fn89();
      state37.value = {
        running: false,
        total: 0,
        completed: 0
      };
    }
  };
  setTimeout(() => fn140(arg), 2500);
}
const state41 = ref(null);
const state42 = reactive({
  step: 'starting',
  hintCount: 0,
  savedCount: 0
});
let value28 = null;
function handleCancel2() {
  if (value28) {
    value28.abort();
    value28 = null;
  }
  state41.value = null;
  toast2.info(t('streaming.cancelledTask'));
}
function fn96(arg) {
  return {
    onStep: (arg2, arg3) => {
      if (!arg.signal.aborted) {
        state42.step = arg2 || 'breaking_storyboards';
        state42.hintCount = Number(arg3?.hintCount || 0);
      }
    },
    onItemSaved: arg2 => {
      if (!arg.signal.aborted) {
        if (arg2?.kind === 'storyboards') {
          state42.savedCount += Number(arg2?.count || 0);
          fn93();
        }
      }
    }
  };
}
function handleClick16() {
  if (!state6.value.length) {
    fn97('');
    return;
  }
  state19.kind = 'storyboard';
  state19.text = '';
  state19.open = true;
}
const state43 = reactive({
  open: false,
  text: ''
});
function handleClick17() {
  state43.text = '';
  state43.open = true;
}
async function handleConfirm7() {
  const value30 = state43.text.trim();
  if (!value30 || !episode_id.value || state41.value) return;
  state43.open = false;
  state41.value = 'import';
  let abortController = null;
  try {
    await fn87();
    const value31 = await fn23(arg => dramaOverviewAPI.importStoryboard(drama_id, episode_id.value, value30, arg, {
      model: fn13(),
      config_id: fn14(),
      ...(state41.value = 'import', state42.step = 'starting', state42.hintCount = 0, state42.savedCount = 0, abortController = new AbortController(), value28 = abortController, {
        streamHandlers: fn96(abortController),
        signal: abortController.signal
      })
    }));
    if (abortController?.signal.aborted) return;
    if (value31 !== null) {
      toast2.success(t('storyboardStage.importDone'));
      await fn98();
    }
  } catch (error) {
    if (!isAbortError(error) && !abortController?.signal.aborted) {
      fn(error);
    }
  } finally {
    if (value28 === abortController) {
      value28 = null;
      state41.value = null;
    }
  }
}
async function fn97(arg = '') {
  if (state41.value || !episode_id.value) return;
  const value30 = state3.value.length ? state3.value.map(item => `${item.name}(ID:${item.id})`).join('、') : '（当前集还没有角色）',
    value31 = state4.value.length ? state4.value.map(item => `${item.location} \xB7 ${item.time || '未设时间'}(ID:${item.id})`).join('、') : '（当前集还没有场景）',
    value32 = state5.value.length ? state5.value.map(item => `${item.name}(ID:${item.id})`).join('、') : '（当前集还没有道具）',
    message = `\u8BF7\u57FA\u4E8E\u5F53\u524D\u96C6\u5267\u672C\u62C6\u5206\u5206\u955C\uFF0C\u5E76\u4E3A\u6BCF\u4E2A\u5206\u955C\u6BB5\u843D\u540C\u65F6\u751F\u6210 video_prompt\uFF08\u89C6\u9891\u751F\u6210\u63D0\u793A\u8BCD\uFF09\u3002
\u672C\u6B21\u89C6\u9891\u6A21\u578B\uFF1A${modelLabel.value}\uFF0C\u8BF7\u6309\u8BE5\u6A21\u578B\u7684\u7279\u6027\u4E0E\u65F6\u957F\u9650\u5236\u751F\u6210 video_prompt\u3002

\u5F53\u524D\u96C6\u5DF2\u6709\u89D2\u8272\uFF1A${value30}
\u5F53\u524D\u96C6\u5DF2\u6709\u573A\u666F\uFF1A${value31}
\u5F53\u524D\u96C6\u5DF2\u6709\u9053\u5177\uFF1A${value32}

\u7ED1\u5B9A\u8981\u6C42\uFF1A
- \u6BCF\u4E2A\u955C\u5934\u5FC5\u987B\u6839\u636E\u5267\u672C\u5185\u5BB9\uFF0C\u4ECE\u4E0A\u8FF0\u5F53\u524D\u96C6\u5DF2\u6709\u89D2\u8272\u4E2D\u9009\u51FA\u51FA\u573A\u7684\u89D2\u8272\u7ED1\u5B9A character_ids\uFF08ID \u5FC5\u987B\u6765\u81EA\u4E0A\u8FF0\u5217\u8868\uFF1B\u6709\u89D2\u8272\u51FA\u573A\u5C31\u5FC5\u987B\u7ED1\u5B9A\uFF0C\u4E0D\u8981\u9057\u6F0F\uFF09
- \u6BCF\u4E2A\u955C\u5934\u5C3D\u91CF\u5339\u914D\u4E0A\u8FF0\u5DF2\u6709\u573A\u666F\u586B\u5199 scene_id\uFF08ID \u5FC5\u987B\u6765\u81EA\u4E0A\u8FF0\u5217\u8868\uFF09\uFF0C\u4E0D\u8981\u51ED\u7A7A\u521B\u9020\u65B0\u573A\u666F
- \u6BCF\u4E2A\u955C\u5934\u51FA\u73B0\u5173\u952E\u9053\u5177\uFF08\u88AB\u4F7F\u7528\u3001\u4EA4\u63A5\u3001\u7279\u5199\u6216\u5728\u753B\u9762\u4E2D\u660E\u663E\u53EF\u89C1\uFF09\u65F6\uFF0C\u4ECE\u4E0A\u8FF0\u5F53\u524D\u96C6\u5DF2\u6709\u9053\u5177\u4E2D\u7ED1\u5B9A prop_ids\uFF08ID \u5FC5\u987B\u6765\u81EA\u4E0A\u8FF0\u5217\u8868\uFF09\uFF1B\u6CA1\u6709\u9053\u5177\u51FA\u73B0\u53EF\u4F20\u7A7A\u6570\u7EC4
- \u53EA\u6709\u7EAF\u73AF\u5883\u7A7A\u955C\u5934\u624D\u53EF\u4EE5\u4E0D\u7ED1\u5B9A\u89D2\u8272`;
  state41.value = 'regen';
  state42.step = 'starting';
  state42.hintCount = 0;
  state42.savedCount = 0;
  let abortController = new AbortController();
  value28 = abortController;
  try {
    await fn87();
    const value33 = {
      message,
      instruction: arg || undefined,
      model: fn13(),
      config_id: fn14()
    };
    let value34 = null;
    try {
      value34 = await dramaOverviewAPI.streamRegenerateStoryboard(drama_id, episode_id.value, {
        ...value33,
        force: false
      }, fn96(abortController), abortController.signal);
    } catch (error) {
      if (isAbortError(error) || abortController.signal.aborted) return;
      if (fn_dxe(error) !== 'user_authored') throw error;
      if (state41.value = null, !(await fn22(error))) return;
      state41.value = 'regen';
      state42.step = 'starting';
      state42.hintCount = 0;
      state42.savedCount = 0;
      abortController = new AbortController();
      value28 = abortController;
      value34 = await dramaOverviewAPI.streamRegenerateStoryboard(drama_id, episode_id.value, {
        ...value33,
        force: true
      }, fn96(abortController), abortController.signal);
    }
    if (abortController.signal.aborted) return;
    if (value34 !== null) {
      toast2.success(t('composables.agent.done'));
      await fn98();
    }
  } catch (error) {
    if (!isAbortError(error) && !abortController.signal.aborted) {
      fn(error);
    }
  } finally {
    if (value28 === abortController) {
      value28 = null;
      state41.value = null;
    }
  }
}
async function fn98() {
  await handleRefresh2();
  if (state6.value.filter(item => !(item.video_prompt || item.videoPrompt || '').trim()).length) {
    handleClick15();
  }
}
function fn99(arg) {
  if (arg) {
    if (value26[arg]) {
      value26[arg].abort();
      delete value26[arg];
    }
    delete state39[arg];
    state38.value = state38.value.filter(item => item !== arg);
    toast2.info(t('streaming.cancelledTask'));
  }
}
async function fn100(arg) {
  if (!arg || state38.value.includes(arg.id)) return;
  const id = arg.id,
    value30 = state6.value.indexOf(arg) + 1,
    value31 = computedValue22.value,
    value32 = value31 ? `${value31.name} (${value31.provider})` : '默认',
    value33 = fn70(arg).map(item => item.name).join('、') || '无',
    value34 = fn74(arg).map(item => item.name).join('、') || '无',
    abortController = new AbortController();
  value26[id] = abortController;
  state39[id] = {
    step: 'starting',
    text: ''
  };
  state38.value.push(id);
  try {
    if (await fn87(), await dramaOverviewAPI.streamVideoPrompt({
      message: `\u8BF7\u4E3A\u5206\u955C #${value30}(ID:${id})\u751F\u6210\u89C6\u9891\u63D0\u793A\u8BCD(video_prompt)\u3002\u89C6\u9891\u6A21\u578B:${value32},\u8BF7\u6839\u636E\u8BE5\u6A21\u578B\u7684\u7279\u6027\u548C\u65F6\u957F\u9650\u5236\u751F\u6210\u3002

\u8BE5\u5206\u955C\u4FE1\u606F:\u65F6\u957F ${arg.duration || 10}s;\u573A\u666F:${fn76(arg) || '未绑定'};\u89D2\u8272:${value33};\u9053\u5177:${value34}\u3002

\u8BF7\u5148\u8C03\u7528 read_storyboard_context \u83B7\u53D6\u8BE5\u5206\u955C\u7684\u753B\u9762\u63CF\u8FF0(\u542B\u3010\u955C\u5934N\u3011\u5B50\u955C\u5934\u4E0E\u53F0\u8BCD/\u65C1\u767D)\u3001\u6C1B\u56F4\u53CA\u65F6\u957F,\u636E\u6B64\u751F\u6210 video_prompt(${fn88()}),\u7136\u540E\u8C03\u7528 update_storyboard \u4FDD\u5B58\u5230\u5206\u955C ID:${id}\u3002\u53EA\u66F4\u65B0 video_prompt \u5B57\u6BB5,\u4E0D\u8981\u6539\u52A8\u5176\u4ED6\u5B57\u6BB5,\u4E0D\u8981\u91CD\u65B0\u62C6\u5206\u6574\u96C6\u3002`,
      drama_id,
      episode_id: episode_id.value,
      model: fn13() || undefined,
      config_id: fn14() || undefined
    }, {
      onStep: arg2 => {
        abortController.signal.aborted || !state39[id] || (state39[id].step = arg2 || 'writing_prompt');
      },
      onTextReset: () => {
        abortController.signal.aborted || !state39[id] || (state39[id].text = '');
      },
      onTextDelta: text4 => {
        abortController.signal.aborted || !state39[id] || !text4 || (state39[id].text += text4);
      }
    }, abortController.signal), abortController.signal.aborted) return;
    await fn93();
    toast2.success(t('episode.sb.promptGenerated', {
      n: value30
    }));
  } catch (error) {
    if (!isAbortError(error) && !abortController.signal.aborted) {
      fn(error);
    }
  } finally {
    if (value26[id] === abortController) {
      delete value26[id];
      delete state39[id];
    }
    state38.value = state38.value.filter(item => item !== id);
  }
}
function fn101(arg) {
  return new Promise(resolve => setTimeout(resolve, arg));
}
function fn102(arg, arg2 = 24, arg3 = 2500) {
  (async () => {
    for (let count2 = 0; count2 < arg2; count2++) if (await fn101(arg3), await handleRefresh2(), arg()) return;
  })();
}
async function fn103(arg) {
  try {
    if (!fn24(arg)) {
      state12.value.push(arg);
    }
    const value30 = state3.value.find(item => item.id === arg);
    if (value30 && !(value30.final_prompt || value30.finalPrompt)) {
      toast2.info(t('episode.asset.generatingPrompt'));
      try {
        await fn32('character', arg);
      } catch {}
    }
    await characterAPI.generateImage(arg, episode_id.value, fn15(), fn16(), fn13(), fn14(), fn17(), fn18());
    toast2.success(t('episode.image.generatingChar'));
    await handleRefresh2();
    fn102(() => {
      const value31 = state3.value.find(item => item.id === arg),
        value32 = !!(value31?.image_url || value31?.imageUrl);
      return value32 && (state12.value = state12.value.filter(item => item !== arg)), value32;
    });
  } catch (error) {
    state12.value = state12.value.filter(item => item !== arg);
    fn(error);
  }
}
function fn104() {
  const value30 = computedValue17.value.filter(item => !(item.image_url || item.imageUrl)).map(item => item.id);
  if (!value30.length) {
    toast2.info(t('episode.image.allCharsDone'));
    return;
  }
  state12.value = [...new Set([...state12.value, ...value30])];
  characterAPI.batchImages(value30, episode_id.value, fn15(), fn16(), fn13(), fn14(), fn17(), fn18()).then(async () => {
    toast2.success(t('episode.image.batchGeneratingChar'));
    await handleRefresh2();
    fn102(() => value30.every(item => {
      const value31 = state3.value.find(item2 => item2.id === item),
        value32 = !!(value31?.image_url || value31?.imageUrl);
      return value32 && (state12.value = state12.value.filter(item2 => item2 !== item)), value32;
    }), 36);
  }).catch(error => {
    state12.value = state12.value.filter(item => !value30.includes(item));
    fn(error);
  });
}
async function fn105(arg) {
  try {
    if (!fn40(arg)) {
      state13.value.push(arg);
    }
    const value30 = state4.value.find(item => item.id === arg);
    if (value30 && !(value30.final_prompt || value30.finalPrompt)) {
      toast2.info(t('episode.asset.generatingPrompt'));
      try {
        await fn32('scene', arg);
      } catch {}
    }
    await sceneAPI.generateImage(arg, episode_id.value, fn15(), fn16(), fn13(), fn14(), fn17(), fn18());
    toast2.success(t('episode.image.generatingScene'));
    await handleRefresh2();
    fn102(() => {
      const value31 = state4.value.find(item => item.id === arg),
        value32 = !!(value31?.image_url || value31?.imageUrl);
      return value32 && (state13.value = state13.value.filter(item => item !== arg)), value32;
    });
  } catch (error) {
    state13.value = state13.value.filter(item => item !== arg);
    fn(error);
  }
}
function fn106(arg) {
  return state14.value.includes(arg);
}
async function fn107(arg) {
  try {
    if (!fn106(arg)) {
      state14.value.push(arg);
    }
    const value30 = state5.value.find(item => item.id === arg);
    if (value30 && !(value30.final_prompt || value30.finalPrompt)) {
      toast2.info(t('episode.asset.generatingPrompt'));
      try {
        await fn32('prop', arg);
      } catch {}
    }
    await propAPI.generateImage(arg, episode_id.value, fn15(), fn16(), fn13(), fn14(), fn17(), fn18());
    toast2.success(t('episode.image.generatingProp'));
    await handleRefresh2();
    fn102(() => {
      const value31 = state5.value.find(item => item.id === arg),
        value32 = !!(value31?.image_url || value31?.imageUrl);
      return value32 && (state14.value = state14.value.filter(item => item !== arg)), value32;
    });
  } catch (error) {
    state14.value = state14.value.filter(item => item !== arg);
    fn(error);
  }
}
function fn108() {
  const value30 = state4.value.filter(item => !(item.image_url || item.imageUrl)).map(item => item.id);
  if (!value30.length) {
    toast2.info(t('episode.image.allScenesDone'));
    return;
  }
  state13.value = [...new Set([...state13.value, ...value30])];
  value30.forEach(item => {
    sceneAPI.generateImage(item, episode_id.value, fn15(), fn16(), fn13(), fn14(), fn17(), fn18()).then(() => handleRefresh2()).catch(error => fn(error));
  });
  toast2.success(t('episode.image.batchGeneratingScene'));
  fn102(() => value30.every(item => {
    const value31 = state4.value.find(item2 => item2.id === item),
      value32 = !!(value31?.image_url || value31?.imageUrl);
    return value32 && (state13.value = state13.value.filter(item2 => item2 !== item)), value32;
  }), 36);
}
function fn109() {
  const value30 = state5.value.filter(item => !(item.image_url || item.imageUrl)).map(item => item.id);
  if (!value30.length) {
    toast2.info(t('episode.image.allPropsDone'));
    return;
  }
  state14.value = [...new Set([...state14.value, ...value30])];
  value30.forEach(item => {
    propAPI.generateImage(item, episode_id.value, fn15(), fn16(), fn13(), fn14(), fn17(), fn18()).then(() => handleRefresh2()).catch(error => fn(error));
  });
  toast2.success(t('episode.image.batchGeneratingProp'));
  fn102(() => value30.every(item => {
    const value31 = state5.value.find(item2 => item2.id === item),
      value32 = !!(value31?.image_url || value31?.imageUrl);
    return value32 && (state14.value = state14.value.filter(item2 => item2 !== item)), value32;
  }), 36);
}
function fn110(arg) {
  return arg?.video_url || arg?.videoUrl || arg?.composed_video_url || arg?.composedVideoUrl || null;
}
function fn111(arg) {
  return !!fn110(arg);
}
const state44 = ref([]);
const video_url = ref('');
const state45 = ref(false);
function fn112(arg) {
  return arg ? /^https?:\/\//i.test(arg) ? arg : '/' + arg.replace(/^\/+/, '') : '';
}
const href = computed(() => {
  if (video_url.value) return fn112(video_url.value);
  const value30 = fn45(state29.value?.id),
    value31 = value30 && value30.status !== 'completed' ? fn113(value30) : '';
  return fn112(value31 || fn110(state29.value));
});
const computedValue38 = computed(() => /^https?:\/\//i.test(href.value));
watch(href, () => {
  state45.value = false;
});
function fn113(arg) {
  return arg?.local_path || arg?.localPath || arg?.result_url || arg?.resultUrl || '';
}
function fn114(arg) {
  return arg?.created_at || arg?.createdAt || '';
}
function fn115(arg) {
  const value30 = fn113(arg);
  return !!value30 && value30 === fn110(state29.value);
}
async function fn116() {
  if (video_url.value = '', !state29.value?.id) {
    state44.value = [];
    return;
  }
  try {
    const value30 = await taskAPI.list({
      type: 'video',
      storyboard_id: state29.value.id
    });
    state44.value = (Array.isArray(value30) ? value30 : []).filter(item => item.status === 'completed' && fn113(item)).sort((value31, value32) => fn114(value32).localeCompare(fn114(value31)));
  } catch {
    state44.value = [];
  }
}
watch(() => [state29.value?.id, fn110(state29.value)], () => {
  fn116();
});
function fn117(arg) {
  video_url.value = fn115(arg) ? '' : fn113(arg);
}
async function handleClick18() {
  const value30 = state29.value;
  if (!(!value30 || !video_url.value || computedValue38.value)) try {
    await storyboardAPI.update(value30.id, {
      video_url: video_url.value
    });
    value30.video_url = video_url.value;
    value30.videoUrl = video_url.value;
    toast2.success(t('episode.vid.setMainDone'));
  } catch (error) {
    fn(error, {
      fallback: 'episode.vid.setMainFailed'
    });
  }
}
async function fn118(arg) {
  try {
    await taskAPI.del(arg.id);
    state44.value = state44.value.filter(item => item.id !== arg.id);
    if (video_url.value === fn113(arg)) {
      video_url.value = '';
    }
    toast2.success(arg('episode.vid.historyDeleted'));
  } catch (error) {
    fn(error, {
      fallback: 'common.deleteFailed'
    });
  }
}
function fn119(arg) {
  if (!arg) return '';
  const date = new Date(arg);
  if (Number.isNaN(date.getTime())) return '';
  const fn140 = arg2 => String(arg2).padStart(2, '0');
  return `${fn140(date.getMonth() + 1)}-${fn140(date.getDate())} ${fn140(date.getHours())}:${fn140(date.getMinutes())}`;
}
function fn120(arg) {
  const list2 = [],
    fn140 = arg2 => {
      !arg2 || list2.includes(arg2) || list2.length >= computedValue24.value || list2.push(arg2);
    },
    value30 = fn71(arg);
  fn140(value30?.image_url || value30?.imageUrl);
  for (const item of fn70(arg)) {
    fn140(item?.image_url || item?.imageUrl);
  }
  for (const item of fn74(arg)) {
    fn140(item?.image_url || item?.imageUrl);
  }
  return list2;
}
function fn121(arg) {
  const list2 = [];
  for (const item of computedValue17.value) {
    const imageUrl = item.image_url || item.imageUrl || '';
    list2.push({
      key: `character-${item.id}`,
      id: item.id,
      kind: 'character',
      typeLabel: t('common.role'),
      name: item.name || t('episode.asset.unnamedChar'),
      meta: item.role || t('episode.asset.charPortrait'),
      imageUrl,
      ready: !!imageUrl,
      bound: fn69(arg).includes(item.id)
    });
  }
  for (const item of state4.value) {
    const imageUrl = item.image_url || item.imageUrl || '';
    list2.push({
      key: `scene-${item.id}`,
      id: item.id,
      kind: 'scene',
      typeLabel: t('common.scene'),
      name: `${item.location} \xB7 ${item.time || t('episode.asset.noTime')}`,
      meta: item.time || t('episode.asset.sceneImage'),
      imageUrl,
      ready: !!imageUrl,
      bound: (arg?.scene_id || arg?.sceneId) === item.id
    });
  }
  for (const item of state5.value) {
    const imageUrl = item.image_url || item.imageUrl || '';
    list2.push({
      key: `prop-${item.id}`,
      id: item.id,
      kind: 'prop',
      typeLabel: t('common.prop'),
      name: item.name || t('episode.asset.unnamedProp'),
      meta: item.type || t('episode.asset.propSingleImage'),
      imageUrl,
      ready: !!imageUrl,
      bound: fn73(arg).includes(item.id)
    });
  }
  return list2;
}
const computedValue39 = computed(() => {
  const value30 = state29.value;
  return value30 ? fn121(value30) : [];
});
const computedValue40 = computed(() => computedValue39.value.filter(item => item.bound));
const computedValue41 = computed(() => [{
  kind: 'character',
  label: t('common.role')
}, {
  kind: 'scene',
  label: t('common.scene')
}, {
  kind: 'prop',
  label: t('common.prop')
}]);
function fn122(arg, arg2) {
  if (arg2.kind === 'scene') {
    const scene_id = arg?.scene_id || arg?.sceneId;
    fn67(arg, 'scene_id', scene_id === arg2.id ? null : arg2.id);
    return;
  }
  if (arg2.kind === 'character') {
    fn72(arg, arg2.id);
    return;
  }
  fn75(arg, arg2.id);
}
const mentionOptions = computed(() => {
  const value30 = state29.value;
  if (!value30) return [];
  const value31 = fn71(value30);
  return [...fn70(value30).map(item => ({
    label: item.name,
    value: item.name,
    kind: 'character',
    group: t('common.role'),
    image: thumbUrl(fn33(item))
  })), ...fn70(value30).filter(item => item.voice_audio_url || item.voiceAudioUrl).map(item => ({
    label: item.name,
    value: item.name,
    aliases: [`${item.name}\u97F3\u8272`],
    trigger: '#',
    kind: 'voice',
    group: t('characterVoice.title')
  })), ...(value31 ? [{
    label: `${value31.location} \xB7 ${value31.time || t('episode.asset.noTime')}`,
    value: value31.location,
    kind: 'scene',
    group: t('common.scene'),
    image: thumbUrl(fn33(value31))
  }] : []), ...fn74(value30).map(item => ({
    label: item.name,
    value: item.name,
    kind: 'prop',
    group: t('common.prop'),
    image: thumbUrl(fn33(item))
  }))];
});
function fn123(arg) {
  const list2 = [],
    set2 = new Set(),
    fn140 = (name2, imageUrl) => {
      !imageUrl || set2.has(imageUrl) || list2.length >= computedValue24.value || (set2.add(imageUrl), list2.push({
        name: name2,
        imageUrl
      }));
    },
    value30 = fn71(arg);
  fn140(value30?.location || '', value30?.image_url || value30?.imageUrl);
  for (const item of fn70(arg)) {
    fn140(item.name || '', item?.image_url || item?.imageUrl);
  }
  for (const item of fn74(arg)) {
    fn140(item.name || '', item?.image_url || item?.imageUrl);
  }
  const value31 = {};
  return list2.forEach((item, index) => {
    if (item.name && !(item.name in value31)) {
      value31[item.name] = index + 1;
    }
  }), value31;
}
function fn124(arg) {
  const value30 = arg.video_prompt || arg.videoPrompt || '',
    value31 = fn123(arg),
    value32 = Object.keys(value31).sort((value33, value34) => value34.length - value33.length);
  return value32.length ? value30.replace(/@([^\s@#]+)/g, (arg2, arg3) => {
    for (const item of value32) if (arg3.startsWith(item)) return `@\u56FE\u7247${value31[item]}${item}${arg3.slice(item.length)}`;
    return arg2;
  }) : value30;
}
const state46 = ref({
  sbId: null,
  items: [],
  stats: null
});
let count = 0;
let value29 = null;
const computedValue42 = computed(() => {
  const value30 = state29.value;
  return !value30 || panel.value !== 'production' || prodTab.value !== 'videos' ? '' : JSON.stringify([value30.id, value30.video_prompt || value30.videoPrompt || '', value30.duration, fn69(value30), fn73(value30), value30.scene_id || value30.sceneId || null, computedValue40.value.map(item => `${item.key}:${item.ready ? 1 : 0}`), computedValue36.value]);
});
async function fn125(sbId) {
  const value30 = ++count;
  try {
    await fn87();
    const value31 = await api.get(`/pipeline/storyboards/${sbId}/prompt-lint`);
    if (value30 === count) {
      state46.value = {
        sbId,
        items: value31?.items || [],
        stats: value31?.stats || null
      };
    }
  } catch {
    if (value30 === count) {
      state46.value = {
        sbId,
        items: [],
        stats: null
      };
    }
  }
}
watch(computedValue42, arg => {
  if (clearTimeout(value29), !arg) return;
  const id = state29.value?.id;
  value29 = setTimeout(() => fn125(id), 250);
}, {
  immediate: true
});
const computedValue43 = computed(() => {
  const value30 = state46.value;
  if (!state29.value || value30.sbId !== state29.value.id || !value30.stats || !value30.stats.chars) return null;
  const items = [...value30.items].sort((value31, value32) => value31.level === value32.level ? 0 : value31.level === 'warn' ? -1 : 1);
  return {
    items,
    stats: value30.stats,
    warnCount: items.filter(item => item.level === 'warn').length
  };
});
const stats = computed(() => {
  const stats2 = computedValue43.value?.stats;
  return stats2 ? stats2.cjk ? t('video.lint.statsChars', {
    n: stats2.chars
  }) : t('video.lint.statsWords', {
    n: stats2.words
  }) : '';
});
function fn126(arg) {
  const params = arg.params || {};
  return arg.code === 'cast_mismatch' ? t(params.missing ? 'video.lint.cast_mismatch_missing' : 'video.lint.cast_mismatch', params) : arg.code === 'too_long' ? t(params.unit === 'words' ? 'video.lint.too_long_words' : 'video.lint.too_long', params) : t(`video.lint.${arg.code}`, params);
}
const ariaExpanded = ref(false);
const lintChipEl = ref(null);
const lintPanelEl = ref(null);
const state47 = ref({});
function fn127() {
  const value30 = lintChipEl.value?.getBoundingClientRect?.();
  if (!value30) return;
  const value31 = Math.min(340, window.innerWidth - 16),
    value32 = Math.min(Math.max(8, value30.left), window.innerWidth - value31 - 8);
  state47.value = value30.top > 240 ? {
    left: `${value32}px`,
    bottom: `${window.innerHeight - value30.top + 8}px`,
    width: `${value31}px`
  } : {
    left: `${value32}px`,
    top: `${value30.bottom + 8}px`,
    width: `${value31}px`
  };
}
function handleClick19() {
  ariaExpanded.value = !ariaExpanded.value;
  if (ariaExpanded.value) {
    fn127();
  }
}
function fn128(arg) {
  lintPanelEl.value?.contains(arg.target) || lintChipEl.value?.contains(arg.target) || (ariaExpanded.value = false);
}
function fn129(arg) {
  if (arg.key === 'Escape') {
    ariaExpanded.value = false;
  }
}
function fn130() {
  ariaExpanded.value = false;
}
function fn131(arg) {
  if (!lintPanelEl.value?.contains(arg.target)) {
    ariaExpanded.value = false;
  }
}
function fn132() {
  document.removeEventListener('pointerdown', fn128, true);
  document.removeEventListener('keydown', fn129);
  window.removeEventListener('resize', fn130);
  window.removeEventListener('scroll', fn131, true);
}
watch(ariaExpanded, arg => {
  fn132();
  if (arg) {
    document.addEventListener('pointerdown', fn128, true);
    document.addEventListener('keydown', fn129);
    window.addEventListener('resize', fn130);
    window.addEventListener('scroll', fn131, true);
  }
});
watch(() => state29.value?.id, () => {
  ariaExpanded.value = false;
});
watch(() => computedValue43.value?.items.length || 0, arg => {
  if (!arg) {
    ariaExpanded.value = false;
  }
});
onBeforeUnmount(() => {
  clearTimeout(value29);
  fn132();
});
function handleChange(arg) {
  const value30 = state29.value;
  if (!value30) return;
  const count2 = 2,
    count3 = 30;
  let value31 = Math.round(Number(arg.target.value));
  if (!Number.isFinite(value31)) {
    value31 = Number(value30.duration || 10);
  }
  value31 = Math.min(count3, Math.max(count2, value31));
  arg.target.value = value31;
  fn67(value30, 'duration', value31);
}
function fn133(accept, arg) {
  const element = document.createElement('input');
  element.type = 'file';
  element.accept = accept;
  element.onchange = () => {
    const value30 = element.files?.[0];
    if (value30) {
      arg(value30);
    }
  };
  element.click();
}
const computedValue44 = computed(() => ({
  character: t('episode.asset.charPortrait'),
  scene: t('episode.asset.sceneImage'),
  prop: t('episode.asset.propImage')
}));
const state48 = ref([]);
function fn134(arg, arg2) {
  return state48.value.includes(`${arg}:${arg2}`);
}
function fn135(arg, arg2) {
  fn133('image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp', async arg3 => {
    const value30 = `${arg}:${arg2}`;
    if (!state48.value.includes(value30)) {
      state48.value.push(value30);
    }
    try {
      const value31 = await uploadAPI.image(arg3),
        value32 = {
          image_url: value31.path,
          local_path: value31.path
        };
      if (arg === 'character') {
        await characterAPI.update(arg2, value32);
      } else {
        if (arg === 'scene') {
          await sceneAPI.update(arg2, value32);
        } else {
          await propAPI.update(arg2, value32);
        }
      }
      toast2.success(t('episode.upload.assetDone', {
        type: computedValue44.value[arg] || ''
      }));
      await handleRefresh2();
    } catch (error) {
      fn(error);
    } finally {
      state48.value = state48.value.filter(item => item !== value30);
    }
  });
}
async function fn136(arg, arg2 = {}) {
  if (!arg2.forceNew && fn46(arg.id)) return fn50(arg);
  const value30 = fn45(arg.id),
    forceNew = arg2.forceNew || value30?.status === 'failed';
  if (forceNew && !window.confirm(t('episode.recovery.confirmNew'))) return;
  const reference_image_urls = fn120(arg),
    value31 = {
      storyboard_id: arg.id,
      drama_id,
      prompt: fn124(arg),
      duration: Number(arg.duration || 10),
      aspect_ratio: aspect_ratio.value,
      generate_audio: true,
      model: fn19(),
      config_id: fn20(),
      reference_image_urls
    };
  if (!value31.prompt && !reference_image_urls.length) {
    toast2.error(t('episode.vid.needRefOrPrompt'));
    return;
  }
  try {
    delete state16.value[arg.id];
    if (!fn41(arg.id)) {
      state15.value.push(arg.id);
    }
    const value32 = await taskAPI.generate({
      type: 'video',
      ...value31,
      force_new: !!forceNew
    });
    if (!arg2.silent) {
      toast2.success(t('episode.vid.generating'));
    }
    await handleRefresh2();
    fn137(value32?.id, arg.id);
  } catch (error) {
    state15.value = state15.value.filter(item => item !== arg.id);
    state16.value = {
      ...state16.value,
      [arg.id]: error.message || t('episode.vid.genFailed')
    };
    fn(error, {
      fallback: 'episode.vid.genFailed'
    });
  }
}
async function fn137(arg, arg2) {
  if (!arg) {
    fn102(() => {
      const value30 = state6.value.find(item => item.id === arg2),
        value31 = !!(value30?.video_url || value30?.videoUrl);
      return value31 && (state15.value = state15.value.filter(item => item !== arg2)), value31;
    }, 60, 4000);
    return;
  }
  for (let count2 = 0; count2 < 120; count2++) {
    await fn101(4000);
    try {
      const value30 = await taskAPI.get(arg);
      if (await handleRefresh2(), value30?.status === 'completed') {
        state15.value = state15.value.filter(item => item !== arg2);
        delete state16.value[arg2];
        toast2.success(t('episode.vid.genDone'));
        return;
      }
      if (value30?.status === 'failed') {
        state15.value = state15.value.filter(item => item !== arg2);
        const value31 = value30?.error_msg || value30?.errorMsg || t('episode.vid.genFailed');
        state16.value = {
          ...state16.value,
          [arg2]: value31
        };
        fn(value31, {
          fallback: 'episode.vid.genFailed'
        });
        return;
      }
    } catch {}
  }
  await handleRefresh();
}
async function fn138(arg) {
  const value30 = Array.isArray(arg) ? arg : undefined;
  if (value30 && !value30.length) {
    toast2.error(t('episode.export.selectFirst'));
    return;
  }
  try {
    await mergeAPI.merge(episode_id.value, value30);
    toast2.success(t('episode.export.mergingToast'));
  } catch (error) {
    fn(error, {
      fallback: 'episode.export.mergeFailed'
    });
    return;
  }
  const value31 = setInterval2(async () => {
    try {
      statusResult.value = await mergeAPI.status(episode_id.value);
    } catch {}
    if (statusResult.value?.status === 'completed' || statusResult.value?.status === 'failed') {
      clearInterval(value31);
      if (statusResult.value.status === 'completed') {
        toast2.success(t('episode.export.mergeDone'));
        handleClick2();
      } else {
        fn(statusResult.value?.error_msg || statusResult.value?.errorMsg, {
          fallback: 'episode.export.mergeFailed'
        });
      }
    }
  }, 3000);
}
async function fn139() {
  try {
    const [value30, value31, value32] = await Promise.all([aiConfigAPI.list('image'), aiConfigAPI.list('video'), aiConfigAPI.list('text')]);
    state9.value = value30 || [];
    state10.value = value31 || [];
    state11.value = value32 || [];
  } catch (error) {
    console.error('Failed to load AI configs', error);
  }
}
const {
  isOpen
} = useSettingsDialog();
watch(isOpen, (arg, arg2) => {
  if (!arg && arg2) {
    fn139();
    refresh();
  }
});
onMounted(async () => {
  refresh();
  await handleRefresh2();
  fn139();
  fn85();
});
onMounted(() => setTimeout(() => {}, 900));
</script>

<template>
  <div v-if="state" class="studio">
    <EpisodeTopbar
      :drama-title="state.title"
      :episode-number="episodeNumber"
      :episodes="state.episodes || []"
      :raw-save-status="status"
      :raw-saved-at="savedAt"
      :script-save-status="status2"
      :script-saved-at="savedAt2"
      :episode-resolution="episodeResolution"
      @update:episodeResolution="episodeResolution = $event"
      :resolution-options="resolutionOptions"
      :active-task-count="activeTaskCount"
      @back="fn_wE(`/drama/${drama_id}`)"
      @switch-episode="Promise.all([flush(), flush2()]).finally(() => fn_wE(`/drama/${drama_id}/episode/${$event}`))"
      @retry-save="() => { if (status === 'error') { flush(); } if (status2 === 'error') { flush2(); } }"
      @open-model-settings="openSettings('models')"
      @refresh="handleRefresh2"
      @open-tasks="handleOpenTasks"
    />
    <Transition name="lock-banner">
      <div v-if="disabled" class="lock-banner" role="status">
        <LockIcon :size="14" :stroke-width="1.75" />
        <span class="lock-banner-text">{{ t('workbench.lockedBanner') }}</span>
        <span v-if="computedValue5" class="lock-banner-date mono">{{ computedValue5 }}</span>
        <span class="lock-banner-spacer" />
        <button type="button" class="sh-btn sh-btn-ghost sh-btn-sm" @click="state17.open = true">{{ t('workbench.unlock') }}</button>
        <button type="button" class="sh-btn sh-btn-secondary sh-btn-sm" @click="handleClick4">{{ t('workbench.continue') }}<ArrowRightIcon :size="14" :stroke-width="1.75" /></button>
      </div>
    </Transition>
    <div class="studio-body">
      <EpisodePipelineNav
        :sections="sections"
        :collapsed="collapsed"
        :active-sub-step-key="activeSubStepKey"
        :step-done-map="{ 'script:raw': !!computedValue, 'script:rewrite': fn66('script'), 'prod:assets': fn66('assets'), 'prod:videos': fn66('videos'), 'export:merge': fn66('export') }"
        :step-doing-map="{ 'script:raw': false, 'script:rewrite': scriptRewrite, 'prod:assets': !!(state35.length || state12.length || state13.length || state14.length), 'prod:videos': !!(running || state15.length), 'export:merge': merges.some(merge => merge.status === 'processing' || merge.status === 'pending') }"
        @select-step="handleSelectStep"
        @toggle-collapse="handleToggleCollapse"
      />
      <main class="main">
        <div v-if="panel === 'script'" class="content-panel script-panel-scroll sh-scroll">
          <fieldset class="lock-scope" :disabled="disabled">
            <div v-if="scriptStep === 0" class="script-center">
              <header class="ep-step-header">
                <div class="ep-step-head-left">
                  <h2 class="ep-step-title">{{ t('episode.script.raw') }}</h2>
                  <span v-if="computedValue3" class="ep-step-sub mono">{{ t('episode.script.charCount', { n: computedValue3 }) }}</span>
                </div>
                <div class="ep-step-head-right">
                  <button
                    v-if="computedValue"
                    type="button"
                    class="sh-btn"
                    :class="computedValue2 ? 'sh-btn-secondary' : 'sh-btn-primary'"
                    @click="scriptStep = 1"
                  >
                    <span>{{ t('workbench.nextToRewrite') }}</span>
                    <ArrowRightIcon :size="16" :stroke-width="1.75" />
                  </button>
                </div>
              </header>
              <CopilotEditableField
                fill=""
                :target="{ type: 'episode_raw', id: episode_id }"
                :text="text"
                :label="t('copilot.target.raw')"
                :flush="flush"
                @applied="handleApplied"
              >
                <textarea
                  class="fill-textarea script-prose-area"
                  v-model="text"
                  :placeholder="t('episode.script.rawPlaceholder')"
                ></textarea>
              </CopilotEditableField>
            </div>
            <div v-else-if="scriptStep === 1" class="script-center">
              <header class="ep-step-header">
                <div class="ep-step-head-left">
                  <h2 class="ep-step-title">{{ t('episode.script.rewrite') }}</h2>
                  <span v-if="computedValue4" class="ep-step-sub mono">{{ t('episode.script.charCount', { n: computedValue4 }) }}</span>
                  <button
                    v-if="script_stale &amp;&amp; computedValue2"
                    type="button"
                    class="stale-chip"
                    :title="t('workbench.staleTip')"
                    @click="handleClick8"
                  ><span class="sh-dot is-warn" />{{ t('workbench.stale') }}</button>
                </div>
                <div class="ep-step-head-right">
                  <button
                    v-if="computedValue2"
                    type="button"
                    class="sh-btn sh-btn-primary"
                    :title="t('workbench.rewriteTip')"
                    :disabled="running || scriptRewrite"
                    @click="handleClick8"
                  >
                    <LoaderCircleIcon v-if="scriptRewrite" :size="16" :stroke-width="1.75" class="animate-spin" />
                    <RotateCcwIcon v-else :size="16" :stroke-width="1.75" />
                    <span>{{ t('workbench.rewrite') }}</span>
                  </button>
                </div>
              </header>
              <div class="script-tool-row">
                <button
                  v-if="computedValue34.next"
                  type="button"
                  class="sh-btn sh-btn-ghost sh-btn-sm"
                  data-testid="script-next"
                  @click="handleClick10"
                >
                  <ArrowRightIcon :size="16" :stroke-width="1.75" />
                  <span>{{ t('workbench.nextStep') }}</span>
                </button>
                <button
                  v-else-if="computedValue34.useOriginal"
                  type="button"
                  class="sh-btn sh-btn-ghost sh-btn-sm"
                  data-testid="script-use-original"
                  :disabled="scriptRewrite"
                  @click="handleClick11"
                >
                  <ArrowRightIcon :size="16" :stroke-width="1.75" />
                  <span>{{ t('workbench.useOriginal') }}</span>
                </button>
                <button
                  type="button"
                  class="sh-btn sh-btn-ghost sh-btn-sm"
                  :title="t('workbench.uploadScriptTip')"
                  :disabled="scriptRewrite || state31"
                  @click="handleClick9"
                >
                  <LoaderCircleIcon v-if="state31" :size="16" :stroke-width="1.75" class="animate-spin" />
                  <FileUpIcon v-else :size="16" :stroke-width="1.75" />
                  <span>{{ t('workbench.upload') }}</span>
                </button>
                <button
                  v-if="computedValue34.restoreOriginal"
                  type="button"
                  class="sh-btn sh-btn-ghost sh-btn-sm"
                  data-testid="script-restore-original"
                  :disabled="scriptRewrite || state34"
                  @click="state33.open = true"
                >
                  <LoaderCircleIcon v-if="state34" :size="16" :stroke-width="1.75" class="animate-spin" />
                  <Undo2Icon v-else :size="16" :stroke-width="1.75" />
                  <span>{{ t('workbench.restoreOriginal') }}</span>
                </button>
              </div>
              <CopilotEditableField
                v-if="!computedValue2 &amp;&amp; !computedValue33 &amp;&amp; !scriptRewrite"
                fill=""
                :target="{ type: 'episode_script', id: episode_id }"
                :text="text2"
                :label="t('copilot.target.script')"
                :flush="flush2"
                @applied="handleApplied2"
              >
                <div class="step-empty">
                  <p class="empty-desc">{{ t('episode.script.emptyDesc') }}</p>
                  <div class="step-empty-actions">
                    <button
                      type="button"
                      class="sh-btn sh-btn-primary"
                      :disabled="running || scriptRewrite"
                      @click="handleClick7"
                    >
                      <StarsIcon :size="16" :stroke-width="1.75" />
                      <span>{{ t('episode.script.startRewrite') }}</span>
                    </button>
                  </div>
                </div>
              </CopilotEditableField>
              <div v-else-if="computedValue33 || scriptRewrite" class="script-stream-panel">
                <div class="ep-live-bar">
                  <LiveStatusLine
                    :step="step"
                    :progress-text="text3.length ? t('streaming.charsGenerated', { n: text3.length }) : ''"
                    :cancellable="scriptRewrite"
                    @cancel="handleCancel"
                  />
                </div>
                <div class="script-stream-box">
                  <StreamingText
                    :text="text3"
                    :streaming="true"
                    :placeholder="t('streaming.waitingScript')"
                    max-height="520px"
                  />
                </div>
              </div>
              <CopilotEditableField
                v-else
                fill=""
                :target="{ type: 'episode_script', id: episode_id }"
                :text="text2"
                :label="t('copilot.target.script')"
                :flush="flush2"
                @applied="handleApplied2"
              >
                <textarea
                  class="fill-textarea script-prose-area"
                  v-model="text2"
                  :placeholder="t('episode.script.scriptPlaceholder')"
                ></textarea>
              </CopilotEditableField>
            </div>
          </fieldset>
        </div>
        <div v-else-if="panel === 'production'" class="content-panel">
          <div v-if="computedValue25" class="step-empty" style="flex:1">
            <div class="empty-title">{{ t('episode.prod.notReady') }}</div>
            <p class="empty-desc">{{ computedValue25 }}</p>
            <button type="button" class="sh-btn sh-btn-primary" @click="handleClick6">
              <span>{{ computedValue26 }}</span>
              <ArrowRightIcon :size="16" :stroke-width="1.75" />
            </button>
          </div>
          <template v-else>
            <div v-if="prodTab === 'assets'" class="prod-content prod-assets-panel sh-scroll">
              <header class="ep-step-header">
                <div class="ep-step-head-left">
                  <h2 class="ep-step-title">{{ t('episode.prod.assets') }}</h2>
                  <span class="ep-step-sub mono">{{ t('episode.prod.readyCount', { ready: ready, total: total }) }}</span>
                </div>
                <div class="ep-step-head-right asset-bar-actions">
                  <button
                    v-for="item in computedValue35"
                    :key="item.key"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm asset-btn-extract"
                    :disabled="disabled || fn80(item.key)"
                    :title="disabled ? t('workbench.lockedTip') : undefined"
                    @click="fn83(item.key)"
                  >
                    <LoaderCircleIcon v-if="fn80(item.key)" :size="16" :stroke-width="1.75" class="animate-spin" />
                    <SearchIcon v-else :size="16" :stroke-width="1.75" />
                    <span>{{ (item.key === 'characters' ? state3.length : item.key === 'scenes' ? state4.length : state5.length) ? t('episode.prod.reextract', { type: item.label }) : t('episode.prod.extract', { type: item.label }) }}</span>
                  </button>
                </div>
              </header>
              <div v-if="state35.length" class="ep-live-bar ep-extract-live-bar">
                <LiveStatusLine
                  :step="state36.step || 'extracting_characters'"
                  :hint-count="state36.hintCount || 0"
                  :progress-text="types"
                />
              </div>
              <div
                v-if="state35.length &amp;&amp; !state3.length &amp;&amp; !state4.length &amp;&amp; !state5.length"
                class="step-loading"
              >
                <LoaderCircleIcon :size="16" :stroke-width="1.75" class="animate-spin" />
                <div class="loading-text">{{ t('episode.prod.extractingTypes', { types: types }) }}</div>
              </div>
              <div
                v-else-if="!state3.length &amp;&amp; !state4.length &amp;&amp; !state5.length"
                class="step-empty asset-empty-state"
              >
                <div class="empty-title">{{ t('episode.prod.emptyTitle') }}</div>
                <p class="empty-desc">{{ t('episode.prod.emptyDesc') }}</p>
                <button
                  type="button"
                  class="sh-btn sh-btn-primary"
                  :disabled="disabled || !!state35.length"
                  @click="handleClick12"
                >
                  <LoaderCircleIcon v-if="state35.length" :size="16" :stroke-width="1.75" class="animate-spin" />
                  <StarsIcon v-else :size="16" :stroke-width="1.75" />
                  <span>{{ state35.length ? t('episode.prod.extractingTypesDots', { types: types }) : t('episode.prod.startExtract') }}</span>
                </button>
              </div>
              <template v-else>
                <div class="asset-section-title">
                  <span>{{ t('common.role') }}</span>
                  <button
                    v-if="!disabled"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm asset-add-btn"
                    @click="fn27('character')"
                  >
                    <PlusIcon :size="16" :stroke-width="1.75" />
                    <span>{{ t('common.add') }}</span>
                  </button>
                </div>
                <div v-if="computedValue17.length" class="character-asset-grid">
                  <article
                    v-for="character in computedValue17"
                    :key="character.id"
                    class="character-asset-card"
                    tabindex="0"
                    role="button"
                    @click="fn25('character', character)"
                    @keydown.enter.self.prevent="fn25('character', character)"
                    v-on:keydown.space.self.prevent="fn25('character', character)"
                  >
                    <button
                      v-if="!disabled"
                      type="button"
                      class="asset-del-btn"
                      :title="t('episode.asset.delChar')"
                      @click.stop="fn28('character', character)"
                    >
                      <XIcon :size="14" :stroke-width="1.75" />
                    </button>
                    <div class="character-asset-main">
                      <div class="character-asset-overview">
                        <div class="character-portrait">
                          <img
                            v-if="character.image_url || character.imageUrl"
                            :src="thumbUrl(fn33(character))"
                            class="previewable-image"
                            loading="lazy"
                            @error="useImageFallback($event, fn33(character))"
                            @click.stop="handlePreviewImage(fn33(character), t('episode.asset.charImageTitle', { name: character.name }))"
                          >
                          <div v-else class="character-portrait-empty">
                            <UserIcon :size="20" :stroke-width="1.75" />
                          </div>
                          <span
                            class="asset-cover-badge"
                            :class="character.image_url || character.imageUrl ? 'is-ready' : fn24(character.id) ? 'is-pending' : ''"
                          >
                            <span
                              class="sh-dot"
                              :class="character.image_url || character.imageUrl ? 'is-done' : fn24(character.id) ? 'is-brand' : ''"
                            />
                            <span>{{ character.image_url || character.imageUrl ? t('episode.asset.portraitReady') : fn24(character.id) ? t('episode.asset.portraitPending') : t('episode.asset.portraitTodo') }}</span>
                          </span>
                        </div>
                        <div class="character-asset-head">
                          <div class="character-title-block">
                            <div class="character-name-row">
                              <strong class="character-name">{{ character.name }}</strong>
                              <span class="ep-meta-tag">{{ character.role || t('common.role') }}</span>
                            </div>
                            <div class="character-visual-summary" :title="fn36(character)">
                              <span>{{ t('episode.asset.appearance') }}{{ fn34(character) }}</span>
                              <span>{{ t('episode.asset.styling') }}{{ fn35(character) }}</span>
                            </div>
                          </div>
                          <div class="character-card-actions">
                            <span v-if="false" />
                            <button
                              type="button"
                              class="sh-btn sh-btn-ghost sh-btn-sm"
                              :title="t('episode.asset.uploadCharImage')"
                              :disabled="fn134('character', character.id)"
                              @click.stop="fn135('character', character.id)"
                            >
                              <LoaderCircleIcon
                                v-if="fn134('character', character.id)"
                                :size="14"
                                :stroke-width="1.75"
                                class="animate-spin"
                              />
                              <UploadIcon v-else :size="14" :stroke-width="1.75" />
                              <span>{{ t('episode.asset.upload') }}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                      <div
                        class="asset-final-prompt"
                        :title="character.final_prompt || character.finalPrompt || ''"
                      >
                        <span class="afp-label">{{ t('episode.asset.finalPromptTurnaround') }}</span>
                        <span
                          class="afp-text"
                          :class="!(character.final_prompt || character.finalPrompt) &amp;&amp; 'dim'"
                        >{{ character.final_prompt || character.finalPrompt || t('episode.asset.finalPromptAutoTurnaround') }}</span>
                      </div>
                      <CharacterVoice :character="character" @updated="handleVoiceUpdated" />
                    </div>
                  </article>
                </div>
                <div class="asset-section-title">
                  <span>{{ t('common.scene') }}</span>
                  <button
                    v-if="!disabled"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm asset-add-btn"
                    @click="fn27('scene')"
                  >
                    <PlusIcon :size="16" :stroke-width="1.75" />
                    <span>{{ t('common.add') }}</span>
                  </button>
                </div>
                <div v-if="state4.length" class="asset-grid">
                  <div
                    v-for="item in state4"
                    :key="item.id"
                    class="asset-card asset-click-card"
                    tabindex="0"
                    role="button"
                    @click="fn25('scene', item)"
                    @keydown.enter.prevent="fn25('scene', item)"
                    v-on:keydown.space.prevent="fn25('scene', item)"
                  >
                    <button
                      v-if="!disabled"
                      type="button"
                      class="asset-del-btn"
                      :title="t('episode.asset.delScene')"
                      @click.stop="fn28('scene', item)"
                    >
                      <XIcon :size="14" :stroke-width="1.75" />
                    </button>
                    <div class="asset-cover wide">
                      <img
                        v-if="item.image_url || item.imageUrl"
                        :src="thumbUrl(fn33(item))"
                        class="previewable-image"
                        loading="lazy"
                        @error="useImageFallback($event, fn33(item))"
                        @click.stop="handlePreviewImage(fn33(item), t('episode.asset.sceneImageTitle', { name: item.location }))"
                      >
                      <div v-else class="asset-cover-empty">
                        <MapPinIcon :size="20" :stroke-width="1.75" />
                      </div>
                      <span
                        class="asset-cover-badge"
                        :class="item.image_url || item.imageUrl ? 'is-ready' : fn40(item.id) ? 'is-pending' : ''"
                      >
                        <span
                          class="sh-dot"
                          :class="item.image_url || item.imageUrl ? 'is-done' : fn40(item.id) ? 'is-brand' : ''"
                        />
                        <span>{{ item.image_url || item.imageUrl ? t('episode.asset.ready') : fn40(item.id) ? t('episode.asset.generating') : t('episode.asset.todo') }}</span>
                      </span>
                    </div>
                    <div class="asset-body">
                      <div class="asset-name" :title="item.location">{{ item.location }}</div>
                      <div class="asset-meta asset-desc dim" :title="fn37(item)">{{ fn37(item) }}</div>
                      <div v-if="fn38(item)" class="asset-meta asset-light dim" :title="fn38(item)">{{ t('episode.asset.lighting') }}{{ fn38(item) }}</div>
                      <div
                        class="asset-meta asset-final"
                        :class="{ dim: !(item.final_prompt || item.finalPrompt) }"
                        :title="item.final_prompt || item.finalPrompt || ''"
                      ><span class="afp-label">{{ t('episode.asset.finalPromptFixed') }}</span> {{ item.final_prompt || item.finalPrompt || t('episode.asset.finalPromptAutoFixed') }}</div>
                    </div>
                    <div class="asset-foot">
                      <span
                        :class="['sh-dot', (item.image_url || item.imageUrl) &amp;&amp; 'is-done', fn40(item.id) &amp;&amp; 'is-brand']"
                      />
                      <button
                        type="button"
                        class="sh-btn sh-btn-ghost sh-btn-sm ml-auto"
                        :title="t('episode.asset.uploadSceneImage')"
                        :disabled="fn134('scene', item.id)"
                        @click.stop="fn135('scene', item.id)"
                      >
                        <LoaderCircleIcon
                          v-if="fn134('scene', item.id)"
                          :size="14"
                          :stroke-width="1.75"
                          class="animate-spin"
                        />
                        <UploadIcon v-else :size="14" :stroke-width="1.75" />
                        <span>{{ t('episode.asset.upload') }}</span>
                      </button>
                      <span v-if="false" />
                    </div>
                  </div>
                </div>
                <div class="asset-section-title">
                  <span>{{ t('common.prop') }}</span>
                  <button
                    v-if="!disabled"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm asset-add-btn"
                    @click="fn27('prop')"
                  >
                    <PlusIcon :size="16" :stroke-width="1.75" />
                    <span>{{ t('common.add') }}</span>
                  </button>
                </div>
                <div v-if="state5.length" class="asset-grid">
                  <div
                    v-for="item in state5"
                    :key="item.id"
                    class="asset-card asset-click-card prop-card"
                    tabindex="0"
                    role="button"
                    @click="fn25('prop', item)"
                    @keydown.enter.prevent="fn25('prop', item)"
                    v-on:keydown.space.prevent="fn25('prop', item)"
                  >
                    <button
                      v-if="!disabled"
                      type="button"
                      class="asset-del-btn"
                      :title="t('episode.asset.delProp')"
                      @click.stop="fn28('prop', item)"
                    >
                      <XIcon :size="14" :stroke-width="1.75" />
                    </button>
                    <div class="asset-cover wide">
                      <img
                        v-if="item.image_url || item.imageUrl"
                        :src="thumbUrl(fn33(item))"
                        class="previewable-image"
                        loading="lazy"
                        @error="useImageFallback($event, fn33(item))"
                        @click.stop="handlePreviewImage(fn33(item), t('episode.asset.propImageTitle', { name: item.name }))"
                      >
                      <div v-else class="asset-cover-empty">
                        <PackageIcon :size="20" :stroke-width="1.75" />
                      </div>
                      <span
                        class="asset-cover-badge"
                        :class="item.image_url || item.imageUrl ? 'is-ready' : fn106(item.id) ? 'is-pending' : ''"
                      >
                        <span
                          class="sh-dot"
                          :class="item.image_url || item.imageUrl ? 'is-done' : fn106(item.id) ? 'is-brand' : ''"
                        />
                        <span>{{ item.image_url || item.imageUrl ? t('episode.asset.ready') : fn106(item.id) ? t('episode.asset.generating') : t('episode.asset.todo') }}</span>
                      </span>
                    </div>
                    <div class="asset-body">
                      <div class="prop-name-row">
                        <span class="asset-name" :title="item.name">{{ item.name }}</span>
                        <span class="ep-meta-tag">{{ item.type || t('common.prop') }}</span>
                      </div>
                      <div class="asset-meta asset-desc dim" :title="item.description || ''">{{ item.description || t('episode.asset.noDescription') }}</div>
                      <div
                        class="asset-meta asset-final"
                        :class="{ dim: !(item.final_prompt || item.finalPrompt) }"
                        :title="item.final_prompt || item.finalPrompt || ''"
                      ><span class="afp-label">{{ t('episode.asset.finalPromptWhiteBg') }}</span> {{ item.final_prompt || item.finalPrompt || t('episode.asset.finalPromptAutoWhiteBg') }}</div>
                    </div>
                    <div class="asset-foot">
                      <span
                        :class="['sh-dot', (item.image_url || item.imageUrl) &amp;&amp; 'is-done', fn106(item.id) &amp;&amp; 'is-brand']"
                      />
                      <button
                        type="button"
                        class="sh-btn sh-btn-ghost sh-btn-sm ml-auto"
                        :title="t('episode.asset.uploadPropImage')"
                        :disabled="fn134('prop', item.id)"
                        @click.stop="fn135('prop', item.id)"
                      >
                        <LoaderCircleIcon
                          v-if="fn134('prop', item.id)"
                          :size="14"
                          :stroke-width="1.75"
                          class="animate-spin"
                        />
                        <UploadIcon v-else :size="14" :stroke-width="1.75" />
                        <span>{{ t('episode.asset.upload') }}</span>
                      </button>
                      <span v-if="false" />
                    </div>
                  </div>
                </div>
                <div v-else class="asset-props-empty">{{ t('episode.asset.propsEmpty') }}</div>
              </template>
            </div>
            <div v-if="prodTab === 'videos'" class="prod-content prod-videos-panel">
              <fieldset class="lock-scope" :disabled="disabled">
                <header class="ep-step-header video-step-header">
                  <div class="ep-step-head-left">
                    <h2 class="ep-step-title">{{ t('episode.prod.videos') }}</h2>
                    <span class="ep-step-sub mono">{{ t('episode.sb.segmentStat', { n: state6.length, dur: dur2 }) }} · {{ aspect_ratio }}</span>
                    <Tip :text="t('video.style.barTip', { mode: mode })" placement="bottom">
                      <span
                        class="vp-mode-tag"
                        :class="{ 'is-refined': computedValue36 === 'refined' }"
                        tabindex="0"
                      >{{ t('video.style.barTag', { mode: mode }) }}</span>
                    </Tip>
                  </div>
                  <div class="ep-step-head-right video-step-actions">
                    <button
                      type="button"
                      class="sh-btn sh-btn-ghost sh-btn-sm"
                      :title="t('storyboardStage.importTip')"
                      :disabled="running || !!state41"
                      @click="handleClick17"
                    >
                      <LoaderCircleIcon
                        v-if="state41 === 'import'"
                        :size="16"
                        :stroke-width="1.75"
                        class="animate-spin"
                      />
                      <FileUpIcon v-else :size="16" :stroke-width="1.75" />
                      <span>{{ t('storyboardStage.import') }}</span>
                    </button>
                    <button
                      type="button"
                      class="sh-btn sh-btn-ghost sh-btn-sm"
                      :title="t('storyboardStage.regenTip')"
                      :disabled="running || !!state41"
                      @click="handleClick16"
                    >
                      <LoaderCircleIcon
                        v-if="state41 === 'regen'"
                        :size="16"
                        :stroke-width="1.75"
                        class="animate-spin"
                      />
                      <RotateCcwIcon v-else-if="state6.length" :size="16" :stroke-width="1.75" />
                      <StarsIcon v-else :size="16" :stroke-width="1.75" />
                      <span>{{ state6.length ? t('storyboardStage.regen') : t('workbench.generateStoryboard') }}</span>
                    </button>
                    <button
                      type="button"
                      class="sh-btn sh-btn-ghost sh-btn-sm"
                      :disabled="state37.running || !state6.length"
                      @click="handleClick15"
                    >
                      <LoaderCircleIcon
                        v-if="state37.running"
                        :size="16"
                        :stroke-width="1.75"
                        class="animate-spin"
                      />
                      <FileTextIcon v-else :size="16" :stroke-width="1.75" />
                      <span>{{ state37.running ? t('episode.sb.promptProgress', { done: state37.completed, total: state37.total }) : isOn && state27.length ? t('episode.sb.promptSelected', { n: state27.length }) : t('episode.sb.batchPrompts') }}</span>
                    </button>
                    <span v-if="false" />
                    <button
                      type="button"
                      class="sh-btn sh-btn-ghost sh-btn-sm video-select-toggle"
                      :class="{ 'is-on': isOn }"
                      @click="handleClick5"
                    >
                      <span>{{ isOn ? t('episode.vid.selectDone', { n: state27.length }) : t('episode.vid.select') }}</span>
                    </button>
                    <span v-if="false" />
                  </div>
                </header>
                <div v-if="state41" class="ep-live-bar ep-sb-live-bar">
                  <LiveStatusLine
                    :step="state42.step || 'breaking_storyboards'"
                    :hint-count="state42.hintCount || 0"
                    :progress-text="state42.savedCount ? t('streaming.storyboardsSaved', { n: state42.savedCount }) : ''"
                    cancellable=""
                    @cancel="handleCancel2"
                  />
                </div>
                <div v-if="!state6.length" class="step-empty video-task-empty-state">
                  <div class="empty-title">{{ t('episode.sb.emptyTitle') }}</div>
                  <p class="empty-desc">{{ t('episode.sb.emptyDesc') }}</p>
                  <div class="locked-config-banner">{{ t('episode.vid.lockedModel') }}{{ modelLabel }}</div>
                  <div class="step-empty-actions">
                    <button
                      type="button"
                      class="sh-btn sh-btn-secondary"
                      :disabled="running || !!state41"
                      @click="handleClick17"
                    >
                      <LoaderCircleIcon
                        v-if="state41 === 'import'"
                        :size="16"
                        :stroke-width="1.75"
                        class="animate-spin"
                      />
                      <FileUpIcon v-else :size="16" :stroke-width="1.75" />
                      <span>{{ t('storyboardStage.import') }}</span>
                    </button>
                    <button
                      type="button"
                      class="sh-btn sh-btn-primary"
                      :disabled="running || !!state41"
                      @click="handleClick16"
                    >
                      <LoaderCircleIcon
                        v-if="state41 === 'regen'"
                        :size="16"
                        :stroke-width="1.75"
                        class="animate-spin"
                      />
                      <StarsIcon v-else :size="16" :stroke-width="1.75" />
                      <span>{{ t('workbench.generateStoryboard') }}</span>
                    </button>
                  </div>
                </div>
                <div v-else class="video-task-workbench">
                  <section class="vt-bar">
                    <div class="vt-bar-header">
                      <div class="vt-bar-title-block">
                        <span class="video-task-title">{{ t('episode.vid.listTitle') }}</span>
                        <span class="video-task-meta">{{ state26 ? t('episode.vid.listMetaFiltered', { n: computedValue14.length, total: computedValue13.length }) : t('episode.vid.listMeta', { n: computedValue14.length }) }}</span>
                      </div>
                      <div class="video-task-metrics">
                        <button
                          type="button"
                          class="video-task-metric is-pending"
                          :class="{ on: state26 === 'pending' }"
                          @click="fn53('pending')"
                        >
                          <span class="sh-dot is-brand" />
                          <span>{{ t('episode.vid.metricPending', { n: state15.length }) }}</span>
                        </button>
                        <button
                          type="button"
                          class="video-task-metric is-done"
                          :class="{ on: state26 === 'done' }"
                          @click="fn53('done')"
                        >
                          <span class="sh-dot is-done" />
                          <span>{{ t('episode.vid.metricDone', { n: computedValue15 }) }}</span>
                        </button>
                        <button
                          type="button"
                          class="video-task-metric is-failed"
                          :class="{ on: state26 === 'failed' }"
                          @click="fn53('failed')"
                        >
                          <span class="sh-dot is-error" />
                          <span>{{ t('episode.vid.metricFailed', { n: computedValue16 }) }}</span>
                        </button>
                      </div>
                    </div>
                    <div v-if="isOn" class="shot-quick-actions video-quick-actions vt-bar-actions">
                      <button type="button" class="shot-quick-btn" @click="handleClick13">{{ t('episode.sb.selectAll') }}</button>
                      <button type="button" class="shot-quick-btn" @click="handleClick14">{{ t('episode.vid.selectMissing') }}</button>
                      <button type="button" class="shot-quick-btn" @click="state27 = []">{{ t('episode.sb.clear') }}</button>
                    </div>
                    <div class="vt-chips sh-scroll" ref_key="vtChipsEl" ref="vtChipsEl">
                      <div
                        v-for="item in computedValue14"
                        :key="item.id"
                        :class="['vt-chip', 'is-' + fn44(item.storyboard), { active: !isOn &amp;&amp; state29?.id === item.storyboard.id, 'is-selected': isOn &amp;&amp; fn54(item.id) }]"
                        role="button"
                        tabindex="0"
                        :title="fn10(item)"
                        @click="fn56(item.storyboard)"
                        @keydown.enter.prevent="fn56(item.storyboard)"
                        v-on:keydown.left.prevent="fn11(-1)"
                        v-on:keydown.right.prevent="fn11(1)"
                      >
                        <span v-if="isOn" class="vt-chip-check" :class="{ on: fn54(item.id) }">
                          <CheckIcon v-if="fn54(item.id)" :size="10" :stroke-width="2.5" />
                        </span>
                        <div class="vt-chip-body">
                          <div class="vt-chip-top">
                            <i class="vt-chip-dot" />
                            <span class="vt-chip-label">{{ String(item.index + 1).padStart(2, '0') }} {{ t('episode.vid.videoWord') }}</span>
                            <ShotRiskBadge
                              v-if="value22.report.value"
                              :risk="value22.riskOf(item.storyboard.id)"
                              :focusable="false"
                            />
                          </div>
                          <div class="vt-chip-status">
                            <LoaderCircleIcon
                              v-if="fn44(item.storyboard) === 'pending'"
                              :size="11"
                              :stroke-width="2"
                              class="vt-chip-status-icon animate-spin"
                            />
                            <span class="vt-chip-status-text">{{ fn51(item.storyboard) }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                  <div v-if="state29" class="video-task-side">
                    <div class="video-main-col">
                      <div class="video-main-scroll sh-scroll">
                        <div class="video-main-grid">
                          <section class="video-inspector-section">
                            <span class="video-inspector-label">{{ t('episode.sb.descSection') }}</span>
                            <label class="field">
                              <span class="field-label">{{ t('episode.sb.descLabel') }} <span class="dim">({{ t('episode.sb.descHint') }})</span></span>
                              <CopilotEditableField
                                :target="{ type: 'storyboard_field', id: state29.id, field: 'description' }"
                                :text="state29.description || ''"
                                :label="t('copilot.target.shotDescription')"
                                @applied="fn2(state29, 'description', $event)"
                              >
                                <textarea
                                  :value="state29.description || ''"
                                  class="textarea video-flat-textarea"
                                  rows="7"
                                  @blur="fn67(state29, 'description', $event.target.value)"
                                  :placeholder="t('episode.sb.descPlaceholder')"
                                ></textarea>
                              </CopilotEditableField>
                            </label>
                            <label class="field">
                              <span class="field-label">{{ t('episode.sb.atmosphere') }}</span>
                              <CopilotEditableField
                                :target="{ type: 'storyboard_field', id: state29.id, field: 'atmosphere' }"
                                :text="state29.atmosphere || ''"
                                :label="t('copilot.target.shotAtmosphere')"
                                @applied="fn2(state29, 'atmosphere', $event)"
                              >
                                <textarea
                                  :value="state29.atmosphere || ''"
                                  class="textarea video-flat-textarea"
                                  rows="2"
                                  @blur="fn67(state29, 'atmosphere', $event.target.value)"
                                  :placeholder="t('episode.sb.atmospherePlaceholder')"
                                ></textarea>
                              </CopilotEditableField>
                            </label>
                          </section>
                          <section class="video-inspector-section">
                            <div class="video-inspector-prompt-head">
                              <span class="video-inspector-label">{{ t('episode.ref.title') }}</span>
                              <span class="ep-meta-tag mono">{{ t('episode.ref.boundCount', { bound: computedValue39.filter(item => item.bound).length, total: computedValue39.length }) }}</span>
                            </div>
                            <div class="storyboard-ref-list is-embedded sh-scroll">
                              <template v-for="item in computedValue41" :key="item.kind">
                                <div
                                  v-if="computedValue39.filter(item2 => item2.kind === item.kind).length"
                                  class="storyboard-ref-group"
                                >
                                  <div class="storyboard-ref-group-label">{{ item.label }}</div>
                                  <div
                                    v-for="item2 in computedValue39.filter(item2 => item2.kind === item.kind)"
                                    :key="item2.key"
                                    class="storyboard-ref-item"
                                    :class="{ bound: item2.bound }"
                                    :title="item2.bound ? t('episode.ref.clickRemove') : t('episode.ref.clickAdd')"
                                    @click="fn122(state29, item2)"
                                  >
                                    <button
                                      type="button"
                                      class="storyboard-ref-thumb"
                                      :disabled="!item2.ready"
                                      @click.stop="$event => item2.ready &amp;&amp; handlePreviewImage(fn33({ imageUrl: item2.imageUrl }), `${item2.name} ${item2.typeLabel}`)"
                                    >
                                      <img
                                        v-if="item2.ready"
                                        :src="thumbUrl(fn33({ imageUrl: item2.imageUrl }))"
                                        class="previewable-image"
                                        loading="lazy"
                                        @error="useImageFallback($event, fn33({ imageUrl: item2.imageUrl }))"
                                      >
                                      <span v-else>{{ item2.kind === 'scene' ? t('episode.ref.shortScene') : item2.kind === 'prop' ? t('episode.ref.shortProp') : t('episode.ref.shortChar') }}</span>
                                    </button>
                                    <div class="storyboard-ref-main">
                                      <span class="storyboard-ref-name">{{ item2.name }}</span>
                                      <span class="storyboard-ref-meta">{{ item2.typeLabel }} · {{ item2.meta }}</span>
                                      <span
                                        class="storyboard-ref-state"
                                        :class="item2.bound &amp;&amp; item2.ready ? 'is-ready' : ''"
                                      >{{ item2.bound ? item2.ready ? t('episode.ref.usable') : t('episode.ref.notReady') : t('episode.ref.unbound') }}</span>
                                      <button
                                        v-if="item2.bound &amp;&amp; !item2.ready"
                                        type="button"
                                        class="storyboard-ref-goto"
                                        @click.stop="prodTab = 'assets'"
                                      >{{ t('episode.ref.gotoGenerate') }}</button>
                                    </div>
                                  </div>
                                </div>
                              </template>
                              <div v-if="!computedValue39.length" class="storyboard-ref-empty">{{ t('episode.ref.empty') }}</div>
                            </div>
                          </section>
                        </div>
                        <section class="video-inspector-section">
                          <div class="video-inspector-prompt-head">
                            <span class="video-inspector-label video-inspector-label-hero">{{ t('episode.sb.videoPromptSection') }} <Tip v-if="computedValue37 === 'refined'" :text="t('video.style.formatTagTip')">
                                <span class="vp-format-tag">{{ t('video.style.refined') }}</span>
                              </Tip></span>
                            <div class="vp-head-actions">
                              <div
                                class="vp-seg"
                                :class="{ 'is-refined': computedValue36 === 'refined' }"
                                role="radiogroup"
                                :aria-label="t('video.style.label')"
                              >
                                <span class="vp-seg-thumb" aria-hidden="true" />
                                <button
                                  v-for="item in list"
                                  :key="item"
                                  type="button"
                                  role="radio"
                                  :aria-checked="computedValue36 === item"
                                  class="vp-seg-btn"
                                  :class="{ on: computedValue36 === item }"
                                  @click="fn86(item)"
                                >{{ t(`video.style.${item}`) }}</button>
                              </div>
                              <Tip :text="t('video.style.tip')">
                                <span class="vp-info" tabindex="0" :aria-label="t('video.style.label')">
                                  <InfoIcon :size="12" />
                                </span>
                              </Tip>
                              <button
                                type="button"
                                class="sh-btn sh-btn-secondary sh-btn-sm"
                                :disabled="state38.includes(state29?.id) || state37.running"
                                @click="fn100(state29)"
                              >
                                <LoaderCircleIcon
                                  v-if="state38.includes(state29?.id)"
                                  :size="14"
                                  :stroke-width="1.75"
                                  class="animate-spin"
                                />
                                <span>{{ state29.video_prompt || state29.videoPrompt ? t('episode.sb.regenPrompt') : t('episode.sb.aiGenerate') }}</span>
                              </button>
                            </div>
                          </div>
                          <template v-if="fn90(state29.id)">
                            <div class="ep-live-bar ep-vp-live-bar">
                              <LiveStatusLine
                                :step="fn92(state29.id)"
                                :cancellable="state38.includes(state29.id)"
                                @cancel="fn99(state29.id)"
                              />
                            </div>
                            <div class="ep-vp-stream-box">
                              <StreamingText
                                :text="fn91(state29.id)"
                                :streaming="true"
                                :placeholder="t('streaming.waitingPrompt')"
                                max-height="260px"
                              />
                            </div>
                          </template>
                          <CopilotEditableField
                            v-else
                            :target="{ type: 'storyboard_field', id: state29.id, field: 'video_prompt' }"
                            :text="state29.video_prompt || state29.videoPrompt || ''"
                            :label="t('copilot.target.videoPrompt')"
                            :mention-options="mentionOptions"
                            @applied="fn2(state29, 'video_prompt', $event)"
                          >
                            <MentionTextarea
                              :model-value="state29.video_prompt || state29.videoPrompt || ''"
                              :options="mentionOptions"
                              :rows="14"
                              input-class="textarea video-inspector-prompt video-flat-textarea"
                              :placeholder="t('episode.inspector.videoPromptPlaceholder')"
                              @commit="fn67(state29, 'video_prompt', $event)"
                            />
                          </CopilotEditableField>
                          <p class="voice-reference-hint">{{ t('characterVoice.referenceHint') }}</p>
                        </section>
                      </div>
                    </div>
                    <aside class="video-task-inspector">
                      <aside class="video-task-player">
                        <div class="video-player-head">
                          <div class="video-player-head-info">
                            <div class="video-player-title">{{ t('episode.vid.playerTitle', { n: String(computedValue31).padStart(2, '0') }) }}</div>
                            <span class="video-task-status" :class="'is-' + fn44(state29)">
                              <span
                                :class="['sh-dot', fn44(state29) === 'done' &amp;&amp; 'is-done', fn44(state29) === 'pending' &amp;&amp; 'is-brand', fn44(state29) === 'failed' &amp;&amp; 'is-error']"
                              />
                              <span>{{ fn51(state29) }}</span>
                            </span>
                            <span v-if="state29.duration" class="video-player-sub mono">{{ state29.duration }}s</span>
                          </div>
                          <button
                            v-if="video_url &amp;&amp; !computedValue38"
                            type="button"
                            class="sh-btn sh-btn-secondary sh-btn-sm"
                            @click="handleClick18"
                          >{{ t('episode.vid.setMain') }}</button>
                          <a
                            v-if="href"
                            :href="href"
                            :target="computedValue38 ? '_blank' : undefined"
                            rel="noopener noreferrer"
                            download=""
                            class="sh-btn sh-btn-ghost sh-btn-sm"
                          >
                            <DownloadIcon :size="14" :stroke-width="1.75" />
                            <span>{{ t('common.download') }}</span>
                          </a>
                        </div>
                        <div class="video-player-stage">
                          <video
                            v-if="href"
                            :key="href"
                            :src="href"
                            :poster="computedValue38 ? undefined : fn_static(href) || undefined"
                            @error="state45 = true"
                            controls=""
                            preload="metadata"
                            playsinline=""
                            class="video-player-video"
                          />
                          <div v-else class="video-player-empty">
                            <FilmIcon :size="20" :stroke-width="1.75" />
                            <div class="video-player-empty-copy">
                              <div class="video-player-empty-title">{{ fn47(state29) ? t('episode.recovery.awaitingDelivery') : fn44(state29) === 'pending' ? t('episode.vid.emptyGenerating') : t('episode.vid.emptyNoVideo') }}</div>
                              <div class="video-player-empty-desc">{{ fn47(state29) || fn46(state29?.id) ? t('episode.recovery.restoreHint') : fn44(state29) === 'pending' ? t('episode.vid.emptyGeneratingDesc') : t('episode.vid.emptyNoVideoDesc') }}</div>
                            </div>
                            <span v-if="false" />
                          </div>
                        </div>
                        <div v-if="computedValue38" class="video-remote-source">
                          <span>{{ t('episode.recovery.remotePreview') }}</span>
                          <a :href="href" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">{{ href }}</a>
                          <span v-if="state45">{{ t('episode.recovery.remoteUnavailable') }}</span>
                          <span v-if="false" />
                        </div>
                      </aside>
                      <div v-if="state44.length" class="video-player-history">
                        <div class="video-player-history-head">
                          <span>{{ t('episode.vid.history') }}</span>
                          <span class="video-player-history-count mono">{{ state44.length }}</span>
                        </div>
                        <div class="video-player-history-list">
                          <div
                            v-for="item in state44"
                            :key="item.id"
                            class="video-history-item"
                            :class="{ current: fn115(item), viewing: !!video_url &amp;&amp; video_url === fn113(item) }"
                            role="button"
                            tabindex="0"
                            @click="fn117(item)"
                            @keydown.enter.prevent="fn117(item)"
                          >
                            <video
                              :src="fn112(fn113(item))"
                              :poster="fn_static(fn112(fn113(item))) || undefined"
                              preload="none"
                              muted=""
                              playsinline=""
                              tabindex="-1"
                            />
                            <span class="video-history-time">{{ fn119(fn114(item)) }}</span>
                            <span v-if="fn115(item)" class="video-history-badge">{{ t('episode.vid.current') }}</span>
                            <button
                              v-else
                              type="button"
                              class="video-history-del"
                              :title="t('episode.vid.deleteRecord')"
                              @click.stop="fn118(item)"
                            >
                              <XIcon :size="12" :stroke-width="2" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div class="video-inspector-body sh-scroll">
                        <section class="video-inspector-section">
                          <div class="video-inspector-prompt-head">
                            <span class="video-inspector-label">{{ t('episode.inspector.boundRefs') }}</span>
                            <span class="ep-meta-tag mono">{{ computedValue40.length }}</span>
                          </div>
                          <div v-if="computedValue40.length" class="video-bound-refs">
                            <button
                              v-for="item in computedValue40"
                              :key="item.key"
                              type="button"
                              class="video-bound-ref"
                              :disabled="!item.ready"
                              :title="`${item.name} \xB7 ${item.typeLabel}`"
                              @click="$event => item.ready &amp;&amp; handlePreviewImage(fn33({ imageUrl: item.imageUrl }), `${item.name} ${item.typeLabel}`)"
                            >
                              <img
                                v-if="item.ready"
                                :src="thumbUrl(fn33({ imageUrl: item.imageUrl }))"
                                :alt="item.name"
                                loading="lazy"
                                @error="useImageFallback($event, fn33({ imageUrl: item.imageUrl }))"
                              >
                              <span v-else class="video-bound-ref-empty">{{ item.kind === 'scene' ? t('episode.ref.shortScene') : item.kind === 'prop' ? t('episode.ref.shortProp') : t('episode.ref.shortChar') }}</span>
                              <small>{{ item.name }}</small>
                            </button>
                          </div>
                          <div v-else class="video-bound-refs-empty">{{ t('episode.inspector.noBoundRefs') }}</div>
                        </section>
                      </div>
                      <div v-if="computedValue32" class="vt-error-panel">
                        <div class="vt-error-head">
                          <span class="sh-dot is-error" />
                          <div class="vt-error-msg">{{ fn48(state29.id, computedValue32) }}</div>
                        </div>
                        <div v-if="fn43(computedValue32)" class="video-task-error-hint vt-error-moderation">{{ fn43(computedValue32) }}</div>
                        <div class="vt-error-actions">
                          <button
                            type="button"
                            class="sh-btn sh-btn-secondary sh-btn-sm"
                            @click="fn49(state29.id)"
                          >{{ t('episode.recovery.diagnostics') }}</button>
                          <span v-if="false" />
                        </div>
                      </div>
                      <div class="video-inspector-footer">
                        <section class="video-inspector-section video-params-card">
                          <div v-if="resolutionOptions.length" class="video-param-row">
                            <span class="video-param-name">{{ t('episode.topbar.resolution') }}</span>
                            <ModelSelect
                              v-model="episodeResolution"
                              :options="resolutionOptions"
                              hide-default=""
                            />
                          </div>
                          <div class="video-param-row">
                            <span class="video-param-name">{{ t('episode.inspector.duration') }}</span>
                            <span class="video-param-control">
                              <input
                                :value="state29.duration || 10"
                                type="number"
                                min="2"
                                max="30"
                                class="sh-input video-duration-input"
                                @change="handleChange"
                              >
                              <span class="video-param-unit">{{ t('episode.inspector.durationUnit') }}</span>
                            </span>
                          </div>
                          <div class="video-param-hint">{{ t('episode.inspector.durationHint') }}</div>
                        </section>
                        <div class="video-inspector-effective">{{ t('episode.inspector.effective', { model: modelLabel || t('episode.vid.defaultModel'), res: res, dur: dur }) }}</div>
                        <div class="vp-action-row">
                          <template v-if="computedValue43">
                            <button
                              v-if="computedValue43.items.length"
                              ref_key="lintChipEl"
                              ref="lintChipEl"
                              type="button"
                              class="vp-lint-chip"
                              :class="{ 'has-warn': computedValue43.warnCount, open: ariaExpanded }"
                              :aria-expanded="ariaExpanded"
                              :aria-label="t('video.lint.title')"
                              @click="handleClick19"
                            ><TriangleAlertIcon v-if="computedValue43.warnCount" :size="12" /><InfoIcon v-else :size="12" /> {{ t('video.lint.count', { n: computedValue43.items.length }, computedValue43.items.length) }}</button>
                            <Tip v-else :text="t('video.lint.clean', { stats: stats })">
                              <span class="vp-lint-ok" tabindex="0" :aria-label="t('video.lint.title')">
                                <CheckIcon :size="13" />
                              </span>
                            </Tip>
                          </template>
                          <span v-if="false" />
                        </div>
                        <Teleport to="body">
                          <div
                            v-if="ariaExpanded &amp;&amp; computedValue43?.items.length"
                            ref_key="lintPanelEl"
                            ref="lintPanelEl"
                            class="vp-lint-panel"
                            :style="state47"
                            role="dialog"
                            :aria-label="t('video.lint.title')"
                          >
                            <div class="vp-lint-head">
                              <span>{{ t('video.lint.title') }}</span>
                              <span class="vp-lint-meta">{{ stats }}</span>
                            </div>
                            <ul class="vp-lint-list">
                              <li
                                v-for="(item, index) in computedValue43.items"
                                :key="`${item.code}-${index}`"
                                class="vp-lint-item"
                                :class="`is-${item.level}`"
                              >
                                <i class="vp-lint-dot" aria-hidden="true" />
                                <span>{{ fn126(item) }}</span>
                              </li>
                            </ul>
                            <div class="vp-lint-foot">{{ t('video.lint.foot') }}</div>
                          </div>
                        </Teleport>
                      </div>
                    </aside>
                  </div>
                </div>
              </fieldset>
            </div>
          </template>
        </div>
        <div v-else class="content-panel">
          <div v-if="!state6.length" class="step-empty" style="flex:1">
            <div class="empty-title">{{ t('episode.prod.notReady') }}</div>
            <p class="empty-desc">{{ t('episode.export.notReadyDesc') }}</p>
            <button type="button" class="sh-btn sh-btn-primary" @click="panel = 'script'">
              <span>{{ t('episode.export.gotoScript') }}</span>
              <ArrowRightIcon :size="16" :stroke-width="1.75" />
            </button>
          </div>
          <div v-else class="export-split">
            <div class="export-main sh-scroll">
              <div class="export-section">
                <header class="ep-step-header export-section-head">
                  <div class="ep-step-head-left">
                    <h2 class="ep-step-title">{{ t('episode.export.filmList') }}</h2>
                    <span class="ep-step-sub mono">{{ t('episode.export.countN', { n: state8.length }) }}</span>
                  </div>
                  <div class="ep-step-head-right">
                    <button type="button" class="sh-btn sh-btn-ghost sh-btn-sm" @click="handleClick2">
                      <RefreshCwIcon :size="16" :stroke-width="1.75" />
                      <span>{{ t('common.refresh') }}</span>
                    </button>
                    <button
                      type="button"
                      :class="['sh-btn', 'sh-btn-sm', 'cover-studio-trigger', disabled ? 'sh-btn-primary' : 'sh-btn-secondary', !disabled &amp;&amp; !computedValue9 &amp;&amp; 'is-muted']"
                      @click="open2 = true"
                    >
                      <ImageIcon :size="16" :stroke-width="1.75" />
                      <span>{{ t('cover.studio.title') }}</span>
                    </button>
                    <CoverStudio
                      :open="open2"
                      :episode-id="episode_id"
                      :episode-number="state2?.episodeNumber"
                      :drama-title="state?.title"
                      @close="open2 = false"
                      @cover-set="state2 &amp;&amp; (state2.thumbnail = $event);"
                    />
                    <Transition name="lock-banner">
                      <button
                        v-if="!disabled &amp;&amp; computedValue9"
                        type="button"
                        class="sh-btn sh-btn-primary sh-btn-sm export-done-btn"
                        :title="t('workbench.completeTip')"
                        :disabled="disabled2"
                        @click="handleClick3"
                      >
                        <LoaderCircleIcon v-if="disabled2" :size="16" :stroke-width="1.75" class="animate-spin" />
                        <CheckIcon v-else :size="16" :stroke-width="1.75" />
                        <span>{{ t('workbench.complete') }}</span>
                      </button>
                    </Transition>
                  </div>
                </header>
                <div v-if="state8.length" class="export-merge-strip">
                  <div
                    v-for="value33 in state8"
                    :key="value33.id"
                    class="merge-card"
                    :class="value33.status === 'completed' &amp;&amp; value33.merged_url &amp;&amp; 'playable'"
                    :role="value33.status === 'completed' &amp;&amp; value33.merged_url ? 'button' : undefined"
                    :tabindex="value33.status === 'completed' &amp;&amp; value33.merged_url ? 0 : undefined"
                    @click="$event => value33.status === 'completed' &amp;&amp; value33.merged_url &amp;&amp; (activeMerge = value33)"
                    @keydown.enter.prevent="$event => value33.status === 'completed' &amp;&amp; value33.merged_url &amp;&amp; (activeMerge = value33)"
                  >
                    <div class="merge-card-thumb">
                      <video
                        v-if="value33.status === 'completed' &amp;&amp; value33.merged_url"
                        :src="'/' + value33.merged_url"
                        :poster="fn_static('/' + value33.merged_url) || undefined"
                        preload="none"
                        muted=""
                        playsinline=""
                        tabindex="-1"
                      />
                      <div
                        v-else
                        class="merge-card-pending"
                        :class="value33.status === 'failed' &amp;&amp; 'is-failed'"
                        :title="value33.status === 'failed' ? value33.error_msg : null"
                      >{{ value33.status === 'failed' ? fn_errorsLocalAuth(value33.error_msg, { fallback: 'episode.export.mergeFailed' }) : t('episode.export.merging') }}</div>
                      <span
                        v-if="value33.status === 'completed' &amp;&amp; value33.merged_url"
                        class="merge-card-play"
                      >
                        <PlayIcon :size="20" :stroke-width="1.75" />
                      </span>
                    </div>
                    <div class="merge-card-meta">
                      <span class="mono">{{ fn119(value33.created_at) }}</span>
                      <span v-if="value33.duration">· {{ value33.duration }}s</span>
                      <a
                        v-if="value33.status === 'completed' &amp;&amp; value33.merged_url"
                        :href="'/' + value33.merged_url"
                        download=""
                        class="sh-btn sh-btn-ghost sh-btn-sm merge-download-btn"
                        @click.stop
                      >
                        <DownloadIcon :size="14" :stroke-width="1.75" />
                        <span>{{ t('common.download') }}</span>
                      </a>
                    </div>
                  </div>
                </div>
                <div v-else class="export-merge-empty">{{ t('episode.export.empty') }}</div>
              </div>
              <fieldset class="lock-scope" :disabled="disabled">
                <div class="export-section export-section-grow export-shots-section">
                  <header class="ep-step-header export-section-head">
                    <div class="ep-step-head-left">
                      <h3 class="ep-step-title ep-step-title-sub">{{ t('episode.export.shotAssets') }}</h3>
                      <span class="ep-step-sub mono">{{ t('episode.export.shotStat', { done: done, total: state6.length, selected: computedValue7.length }) }}</span>
                    </div>
                    <div class="ep-step-head-right">
                      <button
                        type="button"
                        class="sh-btn sh-btn-ghost sh-btn-sm"
                        :disabled="!computedValue6.length"
                        @click="handleClick"
                      >
                        <span>{{ computedValue7.length === computedValue6.length && computedValue6.length ? t('episode.export.clearSelection') : t('episode.export.selectAllReady') }}</span>
                      </button>
                      <button
                        type="button"
                        class="sh-btn sh-btn-primary sh-btn-sm"
                        :disabled="!computedValue7.length"
                        @click="fn138(computedValue7)"
                      >
                        <Layers3Icon :size="16" :stroke-width="1.75" />
                        <span>{{ t('episode.export.mergeSelected', { n: computedValue7.length }) }}</span>
                      </button>
                    </div>
                  </header>
                  <div class="export-grid">
                    <div
                      v-for="(value33, index) in state6"
                      :key="value33.id"
                      class="exp-card"
                      :class="{ selected: fn6(value33.id), playable: fn111(value33) }"
                      :role="fn111(value33) ? 'button' : undefined"
                      :tabindex="fn111(value33) ? 0 : undefined"
                      @click="fn7(value33)"
                      @keydown.enter.prevent="fn7(value33)"
                    >
                      <div class="exp-thumb">
                        <video
                          v-if="fn111(value33)"
                          :src="'/' + fn110(value33)"
                          :poster="fn_static('/' + fn110(value33)) || undefined"
                          preload="none"
                          muted=""
                          playsinline=""
                          tabindex="-1"
                        />
                        <div v-else class="exp-thumb-empty">
                          <FilmIcon :size="18" :stroke-width="1.75" />
                        </div>
                        <span class="exp-thumb-index">#{{ String(index + 1).padStart(2, '0') }}</span>
                        <span v-if="value33.duration" class="exp-thumb-duration">{{ value33.duration }}s</span>
                        <span
                          v-if="fn111(value33)"
                          class="exp-play"
                          :title="t('episode.export.previewShot')"
                          @click.stop="previewShot = value33"
                        >
                          <PlayIcon :size="16" :stroke-width="1.75" />
                        </span>
                        <span v-if="fn111(value33)" class="exp-check" :class="fn6(value33.id) &amp;&amp; 'on'">
                          <CheckIcon v-if="fn6(value33.id)" :size="11" :stroke-width="2.5" />
                        </span>
                      </div>
                      <div class="exp-row-line">
                        <span class="truncate exp-row-desc">{{ value33.description || value33.title || '—' }}</span>
                        <span class="sh-dot" :class="fn111(value33) &amp;&amp; 'is-done'" />
                      </div>
                    </div>
                  </div>
                </div>
              </fieldset>
            </div>
          </div>
        </div>
        <EpisodeTaskDrawer
          :open="open"
          :rows="rows"
          :active-count="activeTaskCount"
          :done-count="doneCount"
          :failed-count="failedCount"
          @close="handleClose"
          @refresh="handleRefresh"
          @preview-image="handlePreviewImage"
          @recover="handleRecover"
          @copy-diagnostics="handleCopyDiagnostics"
        />
        <EpisodeAssetDetailDialog
          :detail="detail"
          :flush-prompt="flushPrompt"
          @assistant-applied="fn4($event)"
          :draft="draft"
          :prompt-draft="final_prompt"
          :generating-prompt="!!(detail.item &amp;&amp; fn30(detail.type, detail.item.id))"
          :streaming-prompt="!!(detail.item &amp;&amp; state25.active &amp;&amp; state24 === `${detail.type}:${detail.item.id}`)"
          :streaming-prompt-text="state25.text"
          :streaming-prompt-step="state25.step"
          :image-pending="!!(detail.item &amp;&amp; fn31(detail.type, detail.item.id))"
          :uploading="!!(detail.item &amp;&amp; fn134(detail.type, detail.item.id))"
          :saving="saving"
          @close="handleClose2"
          @preview-image="handlePreviewImage"
          @voice-updated="handleVoiceUpdated"
          @update-draft="(arg, arg2) => { draft[arg] = arg2; }"
          @prompt-input="handlePromptInput"
          @gen-prompt="handleGenPrompt"
          @cancel-prompt="handleCancelPrompt"
          @copy-prompt="handleCopyPrompt"
          @delete="fn28(detail.type, detail.item)"
          @upload-image="fn135(detail.type, detail.item.id)"
          @gen-image="detail.type === 'character' ? fn103(detail.item.id) : detail.type === 'scene' ? fn105(detail.item.id) : fn107(detail.item.id)"
          @save="handleSave2"
        />
        <EpisodeMediaViewerDialog
          :image-viewer="imageViewer"
          :preview-shot="previewShot"
          :shot-number="previewShot ? fn21(previewShot) : 0"
          :shot-video-url="previewShot &amp;&amp; fn110(previewShot) || ''"
          :active-merge="activeMerge"
          @close-image="handleCloseImage"
          @close-shot="previewShot = null"
          @close-merge="activeMerge = null"
        />
        <EpisodeAssetCreateDialog
          :open="state21.open"
          :type="state21.type"
          :type-label="typeLabel"
          :saving="state21.saving"
          :draft="draft2"
          @close="state21.open = false"
          @update-draft="(arg, arg2) => { draft2[arg] = arg2; }"
          @save="handleSave"
        />
        <EpisodeBatchVideoDialog
          :open="state28.open"
          :shot-count="state28.targets.length"
          :total-duration="totalDuration"
          :model-label="modelLabel"
          :resolution-label="resolutionLabel"
          @close="state28.open = false"
          @confirm="handleConfirm4"
        />
        <ConfirmDialog
          :open="state22.open"
          :title="t('episode.delete.title', { type: type })"
          :message="t('episode.delete.message', { type: type, name: name })"
          :loading="state22.loading"
          @confirm="handleConfirm3"
          @cancel="state22.open = false"
        />
        <ActionDialog
          v-model="state19.text"
          :open="state19.open"
          :title="state19.kind === 'script' ? t('workbench.rewriteTitle') : t('storyboardStage.regenTitle')"
          :message="state19.kind === 'script' ? t('workbench.rewriteMsg') : t('storyboardStage.regenMsg')"
          :confirm-text="state19.kind === 'script' ? t('workbench.rewrite') : t('storyboardStage.generate')"
          input="line"
          :placeholder="t('workbench.instructionPlaceholder')"
          @confirm="handleConfirm2"
          @cancel="state19.open = false"
        />
        <ActionDialog
          v-model="state43.text"
          :open="state43.open"
          :title="t('storyboardStage.importTitle')"
          :message="t('storyboardStage.importMsg')"
          :confirm-text="t('storyboardStage.importConfirm')"
          input="text"
          required=""
          file-accept=".txt,.md,.markdown,text/plain,text/markdown"
          :placeholder="t('storyboardStage.importPlaceholder')"
          @confirm="handleConfirm7"
          @cancel="state43.open = false"
        />
        <ActionDialog
          :open="state32.open"
          :title="t('workbench.uploadTitle')"
          :message="t('workbench.uploadMsg', { name: state32.file?.name || '' })"
          :confirm-text="t('workbench.upload')"
          @confirm="handleConfirm5"
          @cancel="state32.open = false"
        />
        <ActionDialog
          :open="state33.open"
          :title="t('workbench.restoreOriginalTitle')"
          :message="t('workbench.restoreOriginalMsg')"
          :confirm-text="t('workbench.restoreOriginalConfirm')"
          danger=""
          @confirm="handleConfirm6"
          @cancel="state33.open = false"
        />
        <ActionDialog
          :open="state18.open"
          :title="t('workbench.overwriteTitle')"
          :message="state18.message"
          :confirm-text="t('workbench.overwriteConfirm')"
          danger=""
          @confirm="state18.resolve?.(true)"
          @cancel="state18.resolve?.(false)"
        />
        <ActionDialog
          :open="state17.open"
          :title="t('workbench.unlockTitle')"
          :message="t('workbench.unlockMsg')"
          :confirm-text="t('workbench.unlock')"
          :loading="state17.loading"
          @confirm="handleConfirm"
          @cancel="state17.open = false"
        />
      </main>
      <CopilotPanel v-if="scope" :scope="scope" :default-target="defaultTarget" />
    </div>
  </div>
</template>

<style scoped>
.voice-reference-hint {
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.6;
  margin: 8px 0 0;
}

.studio {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  padding: 0;
  --sel: var(--text-0);
  --sel-bg: var(--bg-active);
  --sel-text: var(--text-0);
  --sel-glow: var(--bg-hover);
}

.main,
.studio {
  background: var(--sh-bg-page);
}

.main {
  border: none;
  box-shadow: none;
}

.studio-body {
  display: grid;
  flex: 1;
  gap: 0;
  grid-template-columns: auto minmax(0,1fr) auto;
  grid-template-rows: minmax(0,1fr);
  min-height: 0;
  position: relative;
}

.main {
  border-radius: 0;
  min-width: 0;
}

.content-panel,
.main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.content-panel {
  position: relative;
}

.stage-subnav {
  align-self: flex-start;
  flex-shrink: 0;
  margin: 4px 12px 0;
  max-width: calc(100% - 24px);
  overflow-x: auto;
}

.stage-subnav-item {
  align-items: center;
  display: inline-flex;
  font-size: 12px;
  gap: 6px;
  padding: 4px 13px;
  white-space: nowrap;
}

.stage-subnav-item.active {
  background: var(--seg-active-bg);
  box-shadow: 0 1px 4px #0000001f;
  color: var(--text-0);
}

.stage-subnav-item.done {
  color: var(--text-1);
}

.stage-subnav-item.active.done {
  color: var(--text-0);
}

.stage-subnav-dot {
  background: var(--success);
  border-radius: 999px;
  height: 6px;
  width: 6px;
}

.ep-step-header {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  min-height: 36px;
}

.ep-step-head-left {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}

.ep-step-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: var(--sh-font-title,18px);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.4;
  margin: 0;
}

.ep-step-sub {
  color: var(--text-3);
  font-size: var(--sh-font-xs,12px);
  line-height: 1.4;
}

.ep-step-head-right {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}

.script-panel-scroll {
  overflow-y: auto;
}

.script-center {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  margin: 0 auto;
  max-width: 880px;
  min-height: 0;
  padding: 28px 32px 48px;
  width: 100%;
}

.script-tool-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0 -8px;
}

.fill-textarea {
  background: transparent;
  border: none;
  border-radius: 0;
  color: var(--text-0);
  flex: 1;
  font-family: var(--font-content);
  font-size: 15px;
  letter-spacing: 0;
  line-height: 1.85;
  outline: none;
  padding: 16px 0;
  resize: none;
}

.script-prose-area {
  border-top: 1px solid var(--border);
  min-height: 460px;
}

.fill-textarea::-moz-placeholder {
  color: var(--text-3);
  font-family: var(--font-body);
  font-size: var(--sh-font-body,14px);
}

.fill-textarea::placeholder {
  color: var(--text-3);
  font-family: var(--font-body);
  font-size: var(--sh-font-body,14px);
}

.fill-textarea:focus {
  box-shadow: none;
}

.step-empty {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  justify-content: center;
  min-height: 220px;
  padding: 36px 24px;
}

.empty-visual {
  display: none;
}

.empty-title {
  color: var(--text-2);
  font-family: var(--font-content);
  font-size: 15px;
  font-weight: 400;
}

.empty-desc {
  color: var(--text-3);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
  max-width: 440px;
  text-align: center;
}

.step-empty-actions {
  flex-wrap: wrap;
}

.step-empty-actions,
.step-loading {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: center;
}

.step-loading {
  border-top: 1px solid var(--border);
  color: var(--text-2);
  flex: 1;
  min-height: 200px;
}

.loading-text {
  color: var(--text-2);
  font-size: 13px;
}

.storyboard-ref-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-height: 0;
  overflow-y: auto;
  padding: 10px;
}

.storyboard-ref-list.is-embedded {
  overflow: visible;
  padding: 0;
}

.video-main-grid .storyboard-ref-list.is-embedded {
  max-height: 300px;
  overflow-y: auto;
}

.video-quick-actions {
  border-top: none;
  margin: 0 12px 10px;
  padding-top: 0;
}

.storyboard-ref-group {
  display: grid;
  gap: 5px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.storyboard-ref-group+.storyboard-ref-group {
  margin-top: 4px;
}

.storyboard-ref-group-label {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 600;
  grid-column: 1/-1;
  letter-spacing: .02em;
  padding: 0 2px;
}

.storyboard-ref-goto {
  align-self: center;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  cursor: pointer;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 500;
  padding: 0 4px;
}

.storyboard-ref-goto:hover {
  background: var(--bg-hover);
}

.storyboard-ref-item {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  cursor: pointer;
  display: grid;
  gap: 8px;
  grid-template-columns: 26px minmax(0,1fr);
  min-height: 34px;
  padding: 4px 8px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
}

.storyboard-ref-item:hover {
  border-color: var(--border-hover);
}

.storyboard-ref-item:not(.bound) {
  background: transparent;
  border-color: var(--border);
}

.storyboard-ref-item:not(.bound):hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.storyboard-ref-item:not(.bound) .storyboard-ref-main .storyboard-ref-name {
  color: var(--text-2);
  font-weight: 400;
}

.storyboard-ref-item.bound {
  background: var(--bg-active);
  border-color: var(--text-0);
}

.storyboard-ref-item.bound:hover {
  border-color: var(--text-0);
}

.storyboard-ref-thumb {
  align-items: center;
  aspect-ratio: 1;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-3);
  display: flex;
  font-size: 10px;
  font-weight: 600;
  justify-content: center;
  overflow: hidden;
  width: 26px;
}

.storyboard-ref-thumb:disabled {
  cursor: default;
}

.storyboard-ref-thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.storyboard-ref-main {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 6px;
  min-width: 0;
}

.storyboard-ref-name {
  color: var(--text-0);
  flex: none;
  font-size: 12px;
  font-weight: 600;
  max-width: 44%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.storyboard-ref-state {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 10.5px;
  margin-left: auto;
}

.storyboard-ref-state.is-ready {
  color: var(--success);
}

.storyboard-ref-meta {
  color: var(--text-3);
  flex: 1;
  font-size: 11px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.storyboard-ref-empty {
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-3);
  font-size: 12px;
  line-height: 1.5;
  padding: 14px 12px;
}

.detail-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow-y: auto;
}

.detail-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  padding: 9px 14px;
}

.detail-head-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-head-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 700;
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
}

.detail-hero {
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  display: grid;
  gap: 12px;
  grid-template-columns: minmax(0,1.2fr) minmax(220px,.9fr);
  padding: 12px;
}

.detail-hero-copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.detail-hero-label {
  color: var(--text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
}

.detail-hero-text {
  color: var(--text-1);
  font-size: 13px;
  line-height: 1.7;
}

.detail-status-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-section {
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
}

.detail-section-head {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.detail-section-title {
  color: var(--text-0);
  font-size: 12px;
  font-weight: 700;
}

.detail-section-copy {
  color: var(--text-3);
  font-size: 11px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: var(--text-1);
  font-size: 12px;
  font-weight: 500;
}

.field-row {
  display: flex;
  gap: 12px;
}

.field-grid {
  display: grid;
  gap: 12px;
}

.field-grid-2 {
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.field-grid-4 {
  grid-template-columns: repeat(4,minmax(0,1fr));
}

.locked-config {
  align-items: center;
  background: var(--surface-muted);
  border: 1px solid var(--surface-outline);
  border-radius: 999px;
  color: var(--text-1);
  display: inline-flex;
  font-size: 11px;
  font-weight: 600;
  height: 30px;
  padding: 0 12px;
}

.locked-config-banner {
  color: var(--text-2);
  margin-bottom: 8px;
}

.prod-tabs {
  background: var(--bg-2);
  border-radius: var(--radius);
  display: flex;
  gap: 4px;
  padding: 2px;
}

.prod-tab {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: calc(var(--radius) - 2px);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font-size: 11px;
  font-weight: 650;
  gap: 4px;
  line-height: 1;
  min-height: 26px;
  padding: 0 10px;
  transition: all .18s var(--ease-out);
}

.prod-tab:hover {
  background: var(--button-bg);
  border-color: var(--button-border);
  color: var(--text-0);
}

.prod-tab.active {
  background: var(--accent-bg);
  border-color: var(--accent-glow);
  box-shadow: none;
  color: var(--accent-text);
  font-weight: 650;
}

.prod-tab:focus-visible {
  border-color: var(--action-primary);
  box-shadow: 0 0 0 3px var(--button-focus),var(--button-shadow);
  outline: none;
}

.prod-tab-badge {
  background: var(--bg-3);
  border-radius: 99px;
  font-family: var(--font-mono);
  font-size: 10px;
  padding: 0 4px;
}

.prod-tab.active .prod-tab-badge {
  background: var(--accent-bg);
  color: var(--accent-text);
}

.prod-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding: 10px 12px 12px;
}

.prod-assets-panel {
  gap: 18px;
  padding: 24px 28px 36px;
}

.prod-section-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.asset-bar-actions,
.ep-meta-tag,
.prod-section-bar {
  align-items: center;
}

.ep-meta-tag {
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-2);
  display: inline-flex;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.4;
  padding: 1px 6px;
  white-space: nowrap;
}

.asset-section-title {
  align-items: center;
  color: var(--text-1);
  display: flex;
  font-size: 13px;
  font-weight: 600;
  gap: 8px;
  margin-top: 4px;
}

.asset-add-btn {
  color: var(--text-2);
}

.asset-click-card,
.character-asset-card {
  position: relative;
}

.asset-del-btn {
  align-items: center;
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  height: 24px;
  justify-content: center;
  opacity: 0;
  position: absolute;
  right: 10px;
  top: 10px;
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 24px;
  z-index: 3;
}

.asset-del-btn:hover {
  background: var(--action-danger-bg);
  border-color: transparent;
  color: var(--action-danger);
}

.asset-click-card:hover .asset-del-btn,
.character-asset-card:hover .asset-del-btn {
  opacity: 1;
}

.shot-check {
  align-items: center;
  background: transparent;
  border: 1.5px solid var(--surface-outline-strong);
  border-radius: 4px;
  color: var(--on-accent);
  cursor: pointer;
  display: inline-flex;
  flex: none;
  height: 14px;
  justify-content: center;
  transition: background .15s,border-color .15s;
  width: 14px;
}

.shot-check.on,
.shot-check:hover {
  border-color: var(--accent);
}

.shot-check.on {
  background: var(--accent);
}

.shot-quick-btn {
  background: transparent;
  border: none;
  color: var(--text-2);
  cursor: pointer;
  font-size: 11px;
  font-weight: 500;
  padding: 0;
  white-space: nowrap;
}

.shot-quick-btn:hover {
  color: var(--text-0);
}

.shot-quick-actions {
  border-top: 1px solid var(--border);
  display: flex;
  gap: 6px;
  margin-top: 10px;
  padding-top: 10px;
}

.shot-quick-actions .shot-quick-btn {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  flex: 1;
  padding: 5px 0;
  text-align: center;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
}

.shot-quick-actions .shot-quick-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-0);
  text-decoration: none;
}

.prop-name-row {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.prop-name-row .asset-name {
  min-width: 0;
}

.asset-props-empty {
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-3);
  font-size: 13px;
  padding: 16px;
  text-align: center;
}

.asset-grid {
  align-items: stretch;
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill,minmax(210px,1fr));
}

.character-asset-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fill,minmax(250px,300px));
  justify-content: start;
}

.asset-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
  padding: 16px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.asset-card:hover {
  border-color: var(--border-hover);
  box-shadow: none;
  transform: none;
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
  transform: none;
}

.character-portrait {
  align-self: start;
  aspect-ratio: 16/9;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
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
  padding: 16px;
  width: 100%;
}

.character-asset-main,
.character-asset-overview {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.character-asset-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
  min-width: 0;
}

.character-card-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.character-title-block {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.character-name-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.character-name {
  color: var(--text-0);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.3;
}

.character-gen-btn {
  align-self: center;
  flex-shrink: 0;
}

.asset-final-prompt {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  font-size: 11px;
  gap: 3px;
  line-height: 1.5;
  padding-top: 8px;
}

.afp-label {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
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
  font-size: 11.5px;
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
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
}

.asset-cover.wide {
  aspect-ratio: 16/9;
}

.asset-cover img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.previewable-image {
  cursor: zoom-in;
}

.asset-cover-badge {
  align-items: center;
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  display: inline-flex;
  font-size: 11px;
  font-weight: 500;
  gap: 5px;
  left: 8px;
  line-height: 1.4;
  padding: 2px 7px;
  position: absolute;
  top: 8px;
}

.asset-cover-badge.is-pending,
.asset-cover-badge.is-ready {
  color: var(--text-1);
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
  gap: 4px;
  min-width: 0;
  padding: 0;
}

.asset-name {
  color: var(--text-0);
  font-size: 13.5px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-meta {
  font-size: 12px;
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
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 6px;
  padding: 10px 0 0;
}

.frame-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.frame-row {
  align-items: center;
  border: 1.5px solid transparent;
  border-radius: var(--radius-lg);
  cursor: pointer;
  display: flex;
  gap: 14px;
  padding: 12px 14px;
  transition: all .15s;
}

.frame-row:hover {
  background: var(--bg-0);
  border-color: var(--border);
}

.frame-row.active {
  background: var(--bg-0);
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.frame-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.frame-top {
  align-items: center;
  display: flex;
  gap: 8px;
}

.frame-num {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 800;
}

.frame-badge {
  background: var(--accent-bg);
  border: 1px solid var(--accent-glow);
  border-radius: 20px;
  color: var(--accent);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  white-space: nowrap;
}

.frame-desc {
  color: var(--text-1);
  display: -webkit-box;
  font-size: 12px;
  -webkit-line-clamp: 2;
  line-height: 1.5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.frame-meta {
  align-items: center;
  display: flex;
  gap: 6px;
}

.frame-thumbs {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.frame-thumb-wrap {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.frame-thumb-label {
  color: var(--text-3);
  font-size: 10px;
  font-weight: 600;
}

.frame-thumb {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  border: 1.5px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  position: relative;
  transition: all .15s;
  width: 130px;
}

.frame-thumb:hover {
  border-color: var(--accent);
  box-shadow: 0 2px 8px #0003;
}

.frame-thumb img {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.frame-thumb-empty {
  color: var(--text-3);
  display: flex;
  height: 100%;
  width: 100%;
}

.frame-re,
.frame-thumb-empty {
  align-items: center;
  justify-content: center;
}

.frame-re {
  background: #00000080;
  border-radius: 50%;
  color: #fff;
  display: none;
  height: 18px;
  position: absolute;
  right: 3px;
  top: 3px;
  width: 18px;
}

.frame-thumb:hover .frame-re {
  display: flex;
}

.frame-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 10px 12px;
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
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.prod-videos-panel {
  gap: 0;
  overflow: hidden;
  padding: 0;
}

.video-step-header {
  border-bottom: 1px solid var(--border);
  padding: 18px 24px 14px;
}

.locked-config-banner {
  color: var(--text-3);
  font-size: 12px;
}

.video-task-workbench {
  border: none;
  border-radius: 0;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.video-task-workbench,
.vt-bar {
  background: var(--sh-bg-page);
  display: flex;
}

.vt-bar {
  flex: none;
  flex-direction: column;
}

.vt-bar,
.vt-bar-header {
  border-bottom: 1px solid var(--border);
}

.vt-bar-header {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  min-height: 36px;
  padding: 6px 24px;
}

.vt-bar-title-block {
  align-items: baseline;
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
}

.vt-bar-actions {
  border-bottom: 1px solid var(--border);
  margin: 0;
  padding: 6px 24px;
}

.vt-chips {
  align-content: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: 136px;
  overflow-y: auto;
  padding: 8px 24px;
}

.vt-chip {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  box-shadow: none;
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 auto;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.vt-chip-body {
  gap: 8px;
  min-width: 0;
}

.vt-chip-body,
.vt-chip-top {
  align-items: center;
  display: flex;
}

.vt-chip-top {
  gap: 6px;
}

.vt-chip:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.vt-chip:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.vt-chip.active,
.vt-chip.is-selected {
  background: var(--bg-active);
  border-color: var(--text-0);
  box-shadow: none;
}

.vt-chip-label {
  color: var(--text-1);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.vt-chip.active .vt-chip-label,
.vt-chip.is-selected .vt-chip-label {
  color: var(--text-0);
  font-weight: 600;
}

.vt-chip-status {
  align-items: center;
  display: inline-flex;
  gap: 4px;
}

.vt-chip-status-text {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 400;
  white-space: nowrap;
}

.vt-chip.is-failed .vt-chip-status-text {
  color: var(--error);
}

.vt-chip-status-icon {
  color: var(--brand);
  flex-shrink: 0;
}

.vt-chip-dot {
  background: var(--text-3);
  border-radius: 50%;
  flex-shrink: 0;
  height: 6px;
  width: 6px;
}

.vt-chip.is-done .vt-chip-dot {
  background: var(--success);
}

.vt-chip.is-pending .vt-chip-dot {
  background: var(--brand);
}

.vt-chip.is-failed .vt-chip-dot {
  background: var(--error);
}

.vt-chip-check {
  align-items: center;
  background: transparent;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  color: var(--action-primary-text);
  display: inline-flex;
  flex-shrink: 0;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.vt-chip-check.on {
  background: var(--action-primary);
  border-color: var(--action-primary);
}

.vt-error-panel {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--error);
  font-size: 12px;
  line-height: 1.5;
  margin: 10px 16px 2px;
  padding: 10px 12px;
}

.vt-error-head {
  align-items: flex-start;
  display: flex;
  gap: 7px;
}

.vt-error-head .sh-dot {
  margin-top: 6px;
}

.vt-error-msg {
  flex: 1;
  min-width: 0;
  word-break: break-word;
}

.vt-error-moderation {
  color: var(--text-2);
  font-weight: 500;
  margin-top: 6px;
}

.vt-error-actions {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}

.video-task-side {
  background: var(--sh-bg-page);
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0,1fr) var(--vright,340px);
  min-height: 0;
  min-width: 0;
}

.video-main-col {
  display: flex;
  min-height: 0;
  min-width: 0;
}

.video-main-scroll {
  background: var(--sh-bg-page);
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 18px;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 24px 28px;
}

.video-flat-textarea,
:deep(.video-flat-textarea) {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.7;
}

.video-flat-textarea::-moz-placeholder,
:deep(.video-flat-textarea::-moz-placeholder) {
  font-family: var(--font-body);
  font-size: 13px;
}

.video-flat-textarea::placeholder,
:deep(.video-flat-textarea::placeholder) {
  font-family: var(--font-body);
  font-size: 13px;
}

:deep(.video-flat-textarea.mention-backdrop) {
  background: var(--bg-input);
  border-color: transparent;
}

:deep(.video-flat-textarea.mention-input) {
  background: transparent;
}

.video-flat-textarea:focus,
:deep(.video-flat-textarea:focus) {
  border-color: var(--border-focus);
  box-shadow: none;
}

.video-main-grid {
  align-items: start;
  display: grid;
  gap: 18px;
  grid-template-columns: minmax(0,1.05fr) minmax(0,1fr);
}

.video-remote-source {
  align-items: flex-start;
  color: var(--text-2);
  display: flex;
  flex-direction: column;
  font-size: 12px;
  gap: 8px;
  padding: 10px 16px 2px;
}

.video-remote-source a {
  color: var(--text-1);
  max-width: 100%;
  overflow-wrap: anywhere;
}

.video-player-history {
  background: transparent;
  border-bottom: 1px solid var(--border);
  min-height: 0;
  padding: 10px 16px 12px;
}

.video-player-history-head {
  align-items: center;
  color: var(--text-1);
  display: flex;
  font-size: 12px;
  font-weight: 600;
  gap: 6px;
  margin-bottom: 7px;
}

.video-player-history-count {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
}

.video-player-history-list {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.video-history-item {
  aspect-ratio: 16/9;
  background: var(--media-surface);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  cursor: pointer;
  flex: 0 0 auto;
  overflow: hidden;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
  width: 96px;
}

.video-history-item:hover {
  border-color: var(--border-hover);
}

.video-history-item video {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.video-history-item.current,
.video-history-item.viewing {
  border-color: var(--text-0);
}

.video-history-time {
  background: #0000009e;
  bottom: 4px;
  color: #fff;
  font-family: var(--font-mono);
  left: 4px;
  padding: 1px 4px;
}

.video-history-badge,
.video-history-time {
  border-radius: 4px;
  font-size: 9px;
  position: absolute;
}

.video-history-badge {
  background: var(--action-primary);
  color: var(--action-primary-text);
  font-weight: 600;
  padding: 1px 5px;
  right: 4px;
  top: 4px;
}

.video-history-del {
  align-items: center;
  background: #000000a6;
  border: 0;
  border-radius: 4px;
  color: #fff;
  cursor: pointer;
  display: none;
  height: 18px;
  justify-content: center;
  position: absolute;
  right: 3px;
  top: 3px;
  width: 18px;
}

.video-history-item:hover .video-history-del {
  display: flex;
}

.video-task-player {
  background: transparent;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  padding-bottom: 12px;
}

.video-player-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  justify-content: space-between;
  min-height: 40px;
  padding: 10px 16px 8px;
}

.video-player-head-info {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.video-player-title {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.video-player-sub {
  color: var(--text-3);
  font-size: 11.5px;
  white-space: nowrap;
}

.video-player-stage {
  align-items: center;
  aspect-ratio: 16/9;
  background: var(--media-surface);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  display: flex;
  flex: none;
  justify-content: center;
  margin: 0 16px;
  max-height: 210px;
  overflow: hidden;
}

.video-player-video {
  display: block;
  height: 100%;
  max-height: 100%;
  max-width: 100%;
  -o-object-fit: contain;
  object-fit: contain;
  width: 100%;
}

.video-player-empty {
  background: var(--bg-1);
  color: var(--text-3);
  gap: 6px;
  height: 100%;
  justify-content: center;
  padding: 14px 16px;
  text-align: center;
  width: 100%;
}

.video-player-empty,
.video-player-empty-copy {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.video-player-empty-title {
  color: var(--text-1);
  font-size: 12.5px;
  font-weight: 600;
}

.video-player-empty-desc {
  font-size: 11px;
  line-height: 1.5;
  margin-top: 2px;
}

.video-player-empty-action {
  flex-shrink: 0;
  margin-top: 4px;
}

.video-task-list {
  background: transparent;
  border: 0;
  border-radius: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.video-task-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  min-height: 44px;
  padding: 10px 12px;
}

.video-task-title {
  color: var(--text-1);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.3;
}

.video-task-meta {
  color: var(--text-3);
  font-size: 11.5px;
  line-height: 1.3;
}

.video-task-metrics {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: flex-end;
  margin-left: auto;
}

.video-task-metric,
.video-task-status {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  display: inline-flex;
  font-size: 11.5px;
  font-weight: 500;
  gap: 5px;
  height: 24px;
  padding: 0 8px;
  white-space: nowrap;
}

.video-task-status {
  height: auto;
  padding: 0 4px;
}

.video-task-status.is-done {
  color: var(--text-2);
}

.video-task-status.is-pending {
  color: var(--text-1);
}

.video-task-status.is-failed {
  color: var(--error);
}

.video-task-table {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}

button.video-task-metric {
  cursor: pointer;
  font-family: inherit;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
}

button.video-task-metric:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

button.video-task-metric.on {
  border-color: var(--border-strong);
}

.video-select-toggle.is-on,
button.video-task-metric.on {
  background: var(--bg-active);
  color: var(--text-0);
  font-weight: 600;
}

.video-retry-failed {
  color: var(--warning);
}

.video-task-row.is-selected {
  background: var(--bg-active);
}

.video-task-check {
  background: #00000073;
  border-color: #ffffff8c;
  position: absolute;
  right: 5px;
  top: 5px;
  z-index: 2;
}

.video-task-check.on {
  background: var(--action-primary);
  border-color: var(--action-primary);
}

.video-inspector-effective {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 400;
  line-height: 1.4;
  margin: 0;
  overflow: hidden;
  padding: 2px 4px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.video-params-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  gap: 8px;
  padding: 10px 12px;
}

.video-param-hint {
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.4;
}

.video-task-error-hint {
  color: var(--text-2);
  font-weight: 500;
  margin-top: 3px;
}

.video-task-row {
  align-items: center;
  border-top: 1px solid var(--border);
  cursor: pointer;
  display: grid;
  gap: 8px;
  grid-template-columns: 56px minmax(0,1fr) auto;
  padding: 6px 8px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
}

.video-task-row:first-child {
  border-top: 0;
}

.video-task-row:hover {
  background: var(--bg-hover);
}

.video-task-row.active {
  background: var(--bg-active);
}

.video-task-row:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: -2px;
}

.video-task-preview {
  aspect-ratio: 16/9;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
  width: 56px;
}

.video-task-preview img,
.video-task-preview video {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.video-task-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.video-task-index {
  background: #0000008f;
  border-radius: 3px;
  color: #fff;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 600;
  left: 3px;
  padding: 0 4px;
  position: absolute;
  top: 3px;
}

.video-task-main {
  min-width: 0;
}

.video-task-line {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.video-task-name {
  color: var(--text-0);
  font-size: 12px;
  line-height: 1.35;
  text-overflow: ellipsis;
}

.video-task-meta-line,
.video-task-name {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.video-task-meta-line {
  align-items: center;
  color: var(--text-3);
  display: flex;
  font-size: 10.5px;
  gap: 5px;
  margin-top: 2px;
}

.video-task-loc {
  color: var(--text-2);
}

.video-task-sep {
  color: var(--text-3);
  opacity: .5;
}

.video-task-error {
  color: var(--error);
  font-size: 11px;
  line-height: 1.45;
  margin-top: 5px;
}

.video-task-status {
  align-self: center;
  justify-self: end;
}

.video-task-state {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 500;
  gap: 4px;
  white-space: nowrap;
}

.video-task-state.is-done {
  color: var(--success);
}

.video-task-state.is-pending {
  color: var(--text-1);
}

.video-task-state.is-failed {
  color: var(--error);
}

.video-task-action {
  align-self: center;
  height: 24px;
  justify-self: end;
  min-width: 0;
  padding: 0;
  width: 24px;
}

.video-task-inspector {
  background: var(--sh-bg-panel);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.video-task-inspector .video-player-history,
.video-task-inspector .video-task-player {
  flex: none;
}

.video-inspector-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: 48px;
  padding: 10px 16px;
}

.video-inspector-title {
  color: var(--text-0);
  font-size: 13.5px;
  font-weight: 600;
}

.video-inspector-sub {
  color: var(--text-3);
  font-size: 11px;
  margin-top: 2px;
}

.video-inspector-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px;
}

.video-inspector-footer {
  background: var(--sh-bg-panel);
  border-top: 1px solid var(--border);
  flex: none;
  padding: 12px 16px 14px;
}

.video-inspector-footer,
.video-inspector-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.video-inspector-label {
  color: var(--text-0);
  font-size: 12.5px;
  font-weight: 600;
}

.video-inspector-label-hero {
  align-items: center;
  color: var(--text-0);
  display: flex;
  font-size: 13px;
  font-weight: 600;
  gap: 6px;
}

.video-inspector-prompt-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.vp-head-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 6px;
}

.vp-seg {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  padding: 2px;
  position: relative;
}

.vp-seg-thumb {
  background: var(--inverse-surface);
  border-radius: 6px;
  bottom: 2px;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: transform var(--sh-dur-panel) var(--sh-ease);
  width: calc(50% - 2px);
}

.vp-seg.is-refined .vp-seg-thumb {
  transform: translate(100%);
}

.vp-seg-btn {
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font: 500 11.5px var(--font-body);
  height: 22px;
  min-width: 42px;
  padding: 0 10px;
  position: relative;
  transition: color var(--sh-dur-hover) var(--sh-ease);
  z-index: 1;
}

.vp-seg-btn:hover {
  color: var(--text-0);
}

.vp-seg-btn.on {
  color: var(--on-inverse);
  font-weight: 600;
}

.vp-seg-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.vp-seg-btn:disabled {
  cursor: default;
}

.vp-info {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
}

.vp-info:focus-visible,
.vp-info:hover {
  color: var(--text-0);
  outline: none;
}

.vp-format-tag {
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-2);
  font: 500 10.5px/1.6 var(--font-body);
}

.vp-format-tag,
.vp-mode-tag {
  cursor: default;
  padding: 0 6px;
}

.vp-mode-tag {
  align-items: center;
  border-radius: var(--sh-radius-sm);
  color: var(--text-3);
  display: inline-flex;
  font: 500 11.5px var(--font-body);
  gap: 5px;
  transition: color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.vp-mode-tag:before {
  background: var(--text-3);
  border-radius: 50%;
  content: "";
  height: 5px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 5px;
}

.vp-mode-tag.is-refined {
  color: var(--text-1);
}

.vp-mode-tag.is-refined:before {
  background: var(--success);
}

.vp-mode-tag:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.vp-action-row {
  align-items: center;
  display: flex;
  gap: 8px;
}

.vp-action-row .video-inspector-action {
  flex: 1;
  min-width: 0;
  width: auto;
}

.vp-lint-chip {
  align-items: center;
  animation: vp-fade-in .2s var(--ease-out);
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  flex: none;
  font: 500 12px var(--font-body);
  gap: 5px;
  height: 32px;
  padding: 0 10px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.vp-lint-chip svg {
  color: var(--text-3);
}

.vp-lint-chip.has-warn svg {
  color: var(--warning);
}

.vp-lint-chip.open,
.vp-lint-chip:hover {
  border-color: var(--border-hover);
  color: var(--text-0);
}

.vp-lint-chip:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.vp-lint-ok {
  align-items: center;
  animation: vp-fade-in .2s var(--ease-out);
  color: var(--success);
  cursor: default;
  display: inline-flex;
  flex: none;
  height: 32px;
  justify-content: center;
  opacity: .5;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
  width: 28px;
}

.vp-lint-ok:focus-visible,
.vp-lint-ok:hover {
  opacity: 1;
  outline: none;
}

.vp-lint-panel {
  animation: vp-pop-in .16s var(--ease-out);
  background: var(--sh-bg-float);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: var(--sh-shadow-float);
  color: var(--text-1);
  font-size: 12px;
  line-height: 1.55;
  max-height: min(60vh,420px);
  overflow-y: auto;
  padding: 12px 14px;
  position: fixed;
  z-index: 1150;
}

.vp-lint-head {
  align-items: baseline;
  color: var(--text-0);
  display: flex;
  font-size: 12.5px;
  font-weight: 600;
  gap: 8px;
  justify-content: space-between;
  margin-bottom: 7px;
}

.vp-lint-meta {
  color: var(--text-3);
  font: 500 10.5px var(--font-mono);
}

.vp-lint-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.vp-lint-item {
  align-items: flex-start;
  display: flex;
  gap: 8px;
}

.vp-lint-dot {
  background: var(--text-3);
  border-radius: 50%;
  flex: none;
  height: 6px;
  margin-top: 6px;
  width: 6px;
}

.vp-lint-item.is-warn .vp-lint-dot {
  background: var(--warning);
}

.vp-lint-foot {
  border-top: 1px solid var(--border);
  color: var(--text-3);
  font-size: 11px;
  margin-top: 8px;
  padding-top: 7px;
}

@keyframes vp-pop-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes vp-fade-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .vp-mode-tag,
  .vp-seg-btn,
  .vp-seg-thumb {
    transition: none;
  }
  .vp-lint-chip,
  .vp-lint-ok,
  .vp-lint-panel {
    animation: none;
  }
}

:deep(.video-inspector-prompt) {
  font-family: var(--font-content);
  font-size: 14px;
  letter-spacing: 0;
  line-height: 1.7;
  min-height: 176px;
}

.video-inspector-params {
  display: grid;
  gap: 8px;
}

.video-inspector-params div {
  display: flex;
  font-size: 12px;
  gap: 12px;
  justify-content: space-between;
}

.video-inspector-params dt {
  color: var(--text-3);
}

.video-inspector-params dd {
  color: var(--text-1);
  margin: 0;
  text-align: right;
}

.video-inspector-action {
  font-size: 13px;
  height: 32px;
  min-height: 32px;
  padding: 0 12px;
  width: 100%;
}

.video-bound-refs {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill,minmax(64px,1fr));
}

.video-bound-ref {
  aspect-ratio: 1;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-3);
  cursor: pointer;
  overflow: hidden;
  padding: 0;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
}

.video-bound-ref:hover {
  border-color: var(--border-hover);
}

.video-bound-ref:disabled {
  cursor: default;
}

.video-bound-ref:disabled:hover {
  border-color: var(--border);
}

.video-bound-ref img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.video-bound-ref small {
  background: #0009;
  bottom: 0;
  color: #fff;
  font-size: 9.5px;
  left: 0;
  overflow: hidden;
  padding: 2px 5px;
  position: absolute;
  right: 0;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.video-bound-ref-empty {
  align-items: center;
  display: flex;
  font-size: 11px;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.video-bound-refs-empty {
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-3);
  font-size: 12px;
  line-height: 1.5;
  padding: 10px 12px;
}

.video-param-row {
  align-items: center;
  display: flex;
  font-size: 12px;
  gap: 10px;
  justify-content: space-between;
  white-space: nowrap;
}

.video-param-name {
  color: var(--text-1);
  flex-shrink: 0;
  font-weight: 500;
}

.video-param-value {
  color: var(--text-1);
  font-size: 11px;
  text-align: right;
}

.video-param-control {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.video-param-unit {
  color: var(--text-2);
  font-size: 11.5px;
}

.video-duration-input {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  height: 28px;
  padding: 2px 8px;
  text-align: center;
  width: 60px;
}

.prod-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill,minmax(190px,1fr));
}

.prod-card {
  background: var(--surface-raised);
  border: 1px solid var(--surface-outline);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform .18s var(--ease-out),box-shadow .18s var(--ease-out),border-color .18s var(--ease-out);
}

.prod-card:hover {
  box-shadow: var(--shadow-lift);
  transform: translateY(-2px);
}

.prod-cover {
  aspect-ratio: 16/9;
  background: var(--bg-2);
  overflow: hidden;
  position: relative;
}

.prod-cover img,
.prod-video {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.prod-video {
  background: #000;
  display: block;
}

.prod-cover-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.prod-idx {
  background: #00000080;
  color: #fff;
  font-family: var(--font-mono);
  font-weight: 700;
  left: 5px;
  top: 5px;
}

.prod-idx,
.prod-overlay-badge {
  border-radius: 3px;
  font-size: 10px;
  padding: 1px 5px;
  position: absolute;
}

.prod-overlay-badge {
  background: var(--success);
  bottom: 5px;
  color: var(--on-accent);
  font-weight: 600;
  right: 5px;
}

.prod-info {
  padding: 10px 12px 8px;
}

.prod-desc {
  font-size: 12px;
  line-height: 1.4;
}

.prod-meta-line {
  font-size: 10px;
}

.prod-dots,
.prod-meta-line {
  color: var(--text-3);
  margin-top: 5px;
}

.prod-dots {
  align-items: center;
  display: flex;
  gap: 4px;
}

.prod-error {
  color: var(--error);
  font-size: 11px;
  line-height: 1.45;
  margin-top: 6px;
}

.prod-actions {
  border-top: 1px solid var(--surface-outline);
  display: flex;
  gap: 6px;
  padding: 8px 10px 10px;
}

.prod-actions .btn {
  flex: 1;
  justify-content: center;
}

.export-main,
.export-split {
  display: flex;
  flex: 1;
  min-height: 0;
}

.export-main {
  align-items: stretch;
  flex-direction: column;
  gap: 24px;
  overflow-y: auto;
  padding: 24px 28px 36px;
}

.export-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
}

.export-shots-section {
  border-top: 1px solid var(--border);
  padding-top: 24px;
}

.export-section-grow {
  flex: 1;
}

.export-section-head {
  margin-bottom: 0;
}

.ep-step-title-sub {
  font-size: 16px;
}

.cover-studio-trigger.is-muted {
  opacity: .72;
}

.export-merge-strip {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.merge-card {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease);
  width: 268px;
}

.merge-card video {
  background: var(--media-surface);
  display: block;
}

.merge-card video,
.merge-card-pending {
  aspect-ratio: 16/9;
  border-radius: var(--sh-radius-sm);
  width: 100%;
}

.merge-card-pending {
  align-items: center;
  background: var(--bg-1);
  color: var(--text-3);
  display: flex;
  font-size: 11.5px;
  justify-content: center;
  padding: 0 12px;
  text-align: center;
}

.merge-card-pending.is-failed {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  color: var(--error);
}

.merge-card-meta {
  align-items: center;
  color: var(--text-3);
  display: flex;
  font-size: 11.5px;
  gap: 6px;
  min-width: 0;
}

.merge-download-btn {
  margin-left: auto;
}

.merge-card.playable {
  cursor: pointer;
}

.merge-card.playable:hover {
  border-color: var(--border-hover);
  box-shadow: none;
}

.merge-card-thumb {
  position: relative;
}

.merge-card-play {
  align-items: center;
  background: #00000047;
  border-radius: var(--sh-radius-sm);
  color: #fff;
  display: flex;
  inset: 0;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
}

.merge-card.playable:hover .merge-card-play {
  opacity: 1;
}

.export-merge-empty {
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-3);
  font-size: 13px;
  padding: 18px;
  text-align: center;
}

.export-grid {
  align-content: start;
  display: grid;
  flex: 1;
  gap: 14px;
  grid-template-columns: repeat(auto-fill,minmax(210px,1fr));
  min-height: 0;
  overflow-y: auto;
}

.exp-card {
  align-items: stretch;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
}

.exp-card:hover {
  border-color: var(--border-hover);
  box-shadow: none;
}

.exp-card.playable {
  cursor: pointer;
}

.exp-card.selected {
  background: var(--bg-active);
  border-color: var(--text-0);
  box-shadow: none;
}

.exp-check {
  align-items: center;
  background: #00000061;
  border: 1.5px solid hsla(0,0%,100%,.9);
  border-radius: 5px;
  color: #fff;
  display: flex;
  height: 18px;
  justify-content: center;
  position: absolute;
  right: 8px;
  top: 8px;
  width: 18px;
}

.exp-check.on {
  background: var(--action-primary);
  border-color: var(--action-primary);
  color: var(--action-primary-text);
}

.exp-thumb {
  aspect-ratio: 16/9;
  background: var(--media-surface);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
  width: 100%;
}

.exp-thumb video {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.exp-thumb-empty {
  align-items: center;
  color: var(--text-3);
  display: flex;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.exp-thumb-index {
  background: #00000094;
  font-size: 10px;
  font-weight: 600;
  left: 6px;
  top: 6px;
}

.exp-thumb-duration,
.exp-thumb-index {
  border-radius: 4px;
  color: #fff;
  font-family: var(--font-mono);
  padding: 1px 5px;
  position: absolute;
}

.exp-thumb-duration {
  background: #0009;
  bottom: 6px;
  font-size: 9.5px;
  right: 6px;
}

.exp-play {
  align-items: center;
  background: #000000a3;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  height: 34px;
  justify-content: center;
  left: 50%;
  opacity: 0;
  position: absolute;
  top: 50%;
  transform: translate(-50%,-50%);
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 34px;
}

.exp-card:hover .exp-play {
  opacity: 1;
}

.exp-play:hover {
  background: #000000d1;
}

.exp-row-line {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.exp-row-desc {
  color: var(--text-1);
  flex: 1;
  font-size: 12px;
}

.dim {
  color: var(--text-3);
}

@media (max-width:1080px) {
  .studio {
    --sh-subnav-w: 176px;
  }
  .video-task-side {
    grid-template-columns: minmax(0,1fr) var(--vright,260px);
  }
  .video-main-grid {
    grid-template-columns: 1fr;
  }
  .export-split,
  .split-layout {
    flex-direction: column;
  }
  .sb-scene-select {
    flex: 1;
    max-width: none;
  }
  .detail-panel {
    min-height: 420px;
  }
  .field-grid-4 {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
  .character-asset-grid {
    grid-template-columns: repeat(auto-fill,minmax(420px,1fr));
  }
  .video-task-head {
    align-items: flex-start;
    flex-direction: column;
  }
  .video-task-metrics {
    justify-content: flex-start;
    margin-left: 0;
    width: 100%;
  }
  .video-task-row {
    grid-template-columns: 56px minmax(0,1fr);
  }
  .video-task-action {
    justify-self: start;
  }
}

@media (max-width:860px) {
  .export-bar,
  .toolbar-right {
    flex-wrap: wrap;
  }
  .asset-grid,
  .character-asset-grid,
  .prod-grid {
    grid-template-columns: 1fr;
  }
  .character-asset-card {
    min-height: 0;
  }
  .character-asset-overview {
    grid-template-columns: 1fr;
  }
  .character-portrait {
    width: auto;
  }
  .character-asset-main {
    padding: 10px;
  }
  .character-asset-head {
    align-items: stretch;
    flex-direction: column;
  }
  .video-task-workbench {
    overflow-y: auto;
  }
  .vt-chips {
    max-height: none;
  }
  .video-task-inspector,
  .video-task-side {
    border-left: 0;
    border-top: 1px solid var(--surface-outline);
  }
  .video-main-col,
  .video-task-side {
    display: flex;
    flex-direction: column;
  }
  .video-main-col {
    flex: none;
  }
  .video-main-scroll {
    flex: none;
    overflow: visible;
  }
  .video-task-side .video-task-inspector {
    border-top: 0;
    display: flex;
    flex: none;
    flex-direction: column;
    overflow: visible;
  }
  .video-inspector-body {
    overflow: visible;
  }
  .video-task-player {
    flex: none;
  }
  .video-player-stage {
    flex: none;
    max-height: 220px;
  }
  .frame-row {
    align-items: stretch;
    flex-direction: column;
  }
  .detail-hero,
  .field-grid-2,
  .field-grid-4 {
    grid-template-columns: 1fr;
  }
  .frame-thumb,
  .frame-thumbs {
    width: 100%;
  }
}

.lock-banner {
  align-items: center;
  background: var(--sh-bg-panel);
  border-bottom: 1px solid var(--border);
  color: var(--text-2);
  display: flex;
  flex-shrink: 0;
  font-size: 12px;
  gap: 8px;
  height: 36px;
  min-height: 36px;
  overflow: hidden;
  padding: 0 20px;
}

.lock-banner-text {
  color: var(--text-1);
  font-weight: 400;
}

.lock-banner-date {
  color: var(--text-3);
  font-size: 11px;
}

.lock-banner-spacer {
  flex: 1;
}

.lock-banner-enter-active,
.lock-banner-leave-active {
  max-height: 36px;
  transition: opacity var(--sh-dur-panel) var(--sh-ease),max-height var(--sh-dur-panel) var(--sh-ease);
}

.lock-banner-enter-from,
.lock-banner-leave-to {
  max-height: 0;
  opacity: 0;
}

.lock-scope {
  border: 0;
  display: contents;
  margin: 0;
  min-width: 0;
  padding: 0;
}

.lock-scope:disabled .fill-textarea,
.lock-scope:disabled .textarea {
  cursor: default;
  opacity: .85;
}

.stale-chip {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--warning);
  cursor: pointer;
  display: inline-flex;
  font: 500 12px var(--font-body);
  gap: 5px;
  height: 24px;
  padding: 0 8px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
}

.stale-chip:hover {
  background: var(--bg-hover);
}

.stale-chip:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

@media (prefers-reduced-motion:reduce) {
  .lock-banner-enter-active,
  .lock-banner-leave-active {
    transition: none;
  }
}

.ep-live-bar {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  margin-bottom: 10px;
  padding: 6px 12px;
}

.ep-sb-live-bar {
  margin: 0 20px 10px;
}

.script-stream-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 360px;
}

.script-stream-box {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  flex: 1;
  min-height: 320px;
  padding: 14px 16px;
}

.ep-vp-stream-box {
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  min-height: 180px;
  padding: 10px 12px;
}
</style>
