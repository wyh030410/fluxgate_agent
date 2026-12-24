import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { request } from "@/shared/lib/api.js";
import { openSettings, useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_LQ, fn_VS } from "@/shared/lib/providerIcons.js";
import { directorAPI } from "@/director-api/lib/directorApi.js";
import { fluxgateAgentDirectorShotDefaultsKey, fn_At2, fn_Ba, fn_Ju2, fn_Ki2, fn_Ni, fn_Zu2, fn_ju, fn_o2, fn_so2 } from "@/pages/director/lib/directorDefaults.js";

function fn_i2(arg, arg2 = fn_Ni()) {
  if (arg2) try {
    arg2.setItem(fluxgateAgentDirectorShotDefaultsKey, JSON.stringify(fn_At2(arg)));
  } catch {}
}

function fn_Fa(arg, arg2 = fn_Ni()) {
  if (!arg2 || !arg) return {};
  try {
    const item = arg2.getItem(fn_Ju2(arg));
    return item ? fn_At2(item) : {};
  } catch {
    return {};
  }
}

function fn_Va(arg, arg2, arg3 = fn_Ni()) {
  if (!(!arg3 || !arg)) try {
    arg3.setItem(fn_Ju2(arg), JSON.stringify(fn_At2(arg2)));
  } catch {}
}

function fn_r2(arg) {
  const {
      projectId,
      project,
      videoConfigs,
      videoConfigsLoaded,
      generateCount
    } = arg,
    projectLocalDefaults = ref(fn_Fa(projectId)),
    globalDefaults = ref(fn_Ki2());
  let value = null,
    value2 = null,
    value3 = null;
  async function flushProjectSettings() {
    if (value && (clearTimeout(value), value = null), !value2 || !projectId) return;
    const settings = value2;
    value2 = null;
    try {
      await directorAPI.updateProject(projectId, {
        settings
      });
    } catch {}
  }
  function fn(arg2) {
    value2 = arg2;
    if (value) {
      clearTimeout(value);
    }
    value = setTimeout(() => {
      flushProjectSettings();
    }, 250);
  }
  function syncFromLoadedProject(arg2) {
    projectLocalDefaults.value = fn_Fa(projectId);
    globalDefaults.value = fn_Ki2();
    const settings = project.value?.settings ?? null,
      shot_defaults = fn_Zu2(settings?.shot_defaults, projectLocalDefaults.value);
    projectLocalDefaults.value = shot_defaults;
    if (Object.keys(shot_defaults).length > 0) {
      fn_Va(projectId, shot_defaults);
    }
    const value4 = fn_Ba({
      projectSettings: settings,
      projectLocalDefaults: projectLocalDefaults.value,
      globalDefaults: globalDefaults.value,
      projectAspectRatio: project.value?.aspect_ratio,
      videoConfigs: videoConfigsLoaded.value ? videoConfigs.value : undefined
    });
    if (generateCount.value = value4.generate_count, !project.value) return;
    const settings2 = {
      ...(settings || {})
    };
    let value5 = false;
    const _ts = settings?.shot_defaults?._ts ?? 0;
    if ((shot_defaults._ts ?? 0) > _ts) {
      settings2.shot_defaults = shot_defaults;
      value5 = true;
    }
    if (!arg2 && settings2.video_prompt_style === undefined && value4.video_prompt_style === 'refined') {
      settings2.video_prompt_style = 'refined';
      value5 = true;
    }
    if (value5) {
      project.value = {
        ...project.value,
        settings: settings2
      };
      fn(settings2);
    }
  }
  function recordShotDefaults(arg2) {
    const value4 = {
        ...arg2,
        _ts: Date.now()
      },
      shot_defaults = fn_so2(projectLocalDefaults.value, value4);
    projectLocalDefaults.value = shot_defaults;
    fn_Va(projectId, shot_defaults);
    const value5 = fn_so2(fn_Ki2(), value4);
    if (globalDefaults.value = value5, fn_i2(value5), project.value) {
      const settings = {
        ...(project.value.settings || {}),
        shot_defaults
      };
      if (arg2.video_prompt_style !== undefined) {
        settings.video_prompt_style = arg2.video_prompt_style;
      }
      project.value = {
        ...project.value,
        settings
      };
      fn(settings);
    }
  }
  function getNewShotPayload(arg2) {
    const value4 = fn_Ba({
      projectSettings: project.value?.settings ?? null,
      projectLocalDefaults: projectLocalDefaults.value,
      globalDefaults: globalDefaults.value,
      projectAspectRatio: project.value?.aspect_ratio,
      videoConfigs: videoConfigsLoaded.value ? videoConfigs.value : undefined
    });
    return fn_o2(value4, arg2);
  }
  function resolveModelForGenerate(arg2, arg3) {
    return videoConfigsLoaded.value ? fn_ju(arg2, arg3, videoConfigs.value) : {
      config_id: arg2 ?? null,
      model: arg3 ?? null
    };
  }
  return onMounted(() => {
    if (typeof window < 'u' && typeof window.__studioRegisterFlush == 'function') {
      value3 = window.__studioRegisterFlush(() => flushProjectSettings());
    }
  }), onUnmounted(() => {
    value3?.();
    flushProjectSettings();
  }), {
    syncFromLoadedProject,
    recordShotDefaults,
    getNewShotPayload,
    resolveModelForGenerate,
    flushProjectSettings
  };
}

export function fn_aiConfigs(arg) {
  const {
      project,
      projectId,
      t
    } = arg,
    viewMode = ref('canvas'),
    timelineCollapsed = ref(false),
    sidebarCollapsed = ref(false),
    panelCollapsed = ref(false),
    editingTitle = ref(false),
    editTitleValue = ref('');
  function startEditTitle() {
    if (project.value) {
      editTitleValue.value = project.value.title;
      editingTitle.value = true;
      nextTick(() => {
        const element = document.querySelector('.dir-title-input');
        element?.focus();
        element?.select();
      });
    }
  }
  async function saveTitle() {
    if (!editingTitle.value || !project.value) return;
    editingTitle.value = false;
    const title = editTitleValue.value.trim();
    if (!(!title || title === project.value.title)) try {
      await directorAPI.updateProject(projectId, {
        title
      });
      project.value = {
        ...project.value,
        title
      };
      window.dispatchEvent(new Event('studio:recent-changed'));
    } catch (error) {
      showError(error);
    }
  }
  const editParams = ref({}),
    editAudio = ref(false),
    editConfigId = ref(null),
    editModel = ref(null),
    editUseParentLastFrame = ref(false),
    videoConfigs = ref([]),
    videoConfigsLoaded = ref(false),
    hasVideoConfig = computed(() => videoConfigs.value.length > 0),
    generateCount = ref(1),
    {
      syncFromLoadedProject,
      recordShotDefaults,
      getNewShotPayload,
      resolveModelForGenerate
    } = fn_r2({
      projectId,
      project,
      videoConfigs,
      videoConfigsLoaded,
      generateCount
    });
  async function fetchVideoConfigs() {
    try {
      const value = await request('GET', '/ai-configs?service_type=video'),
        value2 = value.items ?? value ?? [];
      videoConfigs.value = (Array.isArray(value2) ? value2 : []).filter(item => item.is_active).map(item => ({
        id: item.id,
        name: item.name,
        provider: item.provider,
        model: Array.isArray(item.model) ? item.model : [],
        priority: Number(item.priority) || 0
      }));
    } catch {} finally {
      videoConfigsLoaded.value = true;
    }
  }
  const {
    isOpen
  } = useSettingsDialog();
  watch(isOpen, (arg2, arg3) => {
    if (!arg2 && arg3) {
      fetchVideoConfigs();
    }
  });
  const defaultVideoConfig = computed(() => [...videoConfigs.value].sort((value, value2) => value2.priority - value.priority)[0] ?? null),
    defaultVideoLabel = computed(() => {
      const value = defaultVideoConfig.value;
      return value ? [value.name, value.model[0]].filter(Boolean).join(' · ') : '';
    }),
    videoChoiceValue = computed(() => {
      if (editConfigId.value == null) return '';
      const value = videoConfigs.value.find(videoConfig => videoConfig.id === editConfigId.value);
      if (!value) return '';
      const value2 = editModel.value && value.model.includes(editModel.value) ? editModel.value : value.model[0] ?? '';
      return `${value.id}::${value2}`;
    }),
    videoChoiceLabel = computed(() => {
      if (!videoChoiceValue.value) return defaultVideoLabel.value;
      const [value, value2] = videoChoiceValue.value.split('::');
      return [videoConfigs.value.find(videoConfig => String(videoConfig.id) === value)?.name, value2].filter(Boolean).join(' · ');
    }),
    shotModelBtnRef = ref(null),
    shotModelPopoverOpen = ref(false),
    directorVideoOptions = computed(() => {
      const list = [],
        value = [...videoConfigs.value].sort((value2, value3) => value3.priority - value2.priority);
      for (const item of value) {
        const value2 = item.model.length ? item.model : [item.name];
        for (const model of value2) {
          if (model) {
            list.push({
              config_id: item.id,
              name: item.name,
              provider: item.provider || 'fluxgate',
              model,
              price: null,
              platform: value2.length === 1 && (item.provider === 'fluxgate' || item.provider === 'platform')
            });
          }
        }
      }
      return list;
    }),
    shotCustomSelected = computed(() => {
      if (!videoChoiceValue.value) return null;
      const value = videoChoiceValue.value.indexOf('::');
      return value < 0 ? null : {
        config_id: Number(videoChoiceValue.value.slice(0, value)),
        model: videoChoiceValue.value.slice(value + 2)
      };
    }),
    activeShotVideoOption = computed(() => shotCustomSelected.value ? directorVideoOptions.value.find(directorVideoOption => directorVideoOption.config_id === shotCustomSelected.value.config_id && directorVideoOption.model === shotCustomSelected.value.model) ?? null : directorVideoOptions.value[0] ?? null),
    shotVideoVendorIcon = computed(() => {
      const value = activeShotVideoOption.value;
      if (value) return fn_LQ(value.provider, value.model, value.name, value.platform);
    }),
    shotVideoButtonLabel = computed(() => {
      if (!shotCustomSelected.value) {
        const value = directorVideoOptions.value[0];
        return value ? fn_VS(value.model, 18) : t('director.shot.configDefault');
      }
      return fn_VS(shotCustomSelected.value.model, 18);
    });
  function handleShotModelBtnClick() {
    if (directorVideoOptions.value.length === 0) {
      openSettings('models', shotModelBtnRef.value);
      return;
    }
    shotModelPopoverOpen.value = !shotModelPopoverOpen.value;
  }
  async function handleSelectShotVideoOption(arg2) {
    const config_id = arg2 ? arg2.config_id : null,
      model = arg2 ? arg2.model : null;
    editConfigId.value = config_id;
    editModel.value = model;
    recordShotDefaults({
      config_id,
      model
    });
    await arg.saveShotFields({
      config_id,
      model
    });
  }
  const polishModelLabel = ref(''),
    PROMPT_STYLES = ['simple', 'refined'],
    promptStyle = computed(() => project.value?.settings?.video_prompt_style === 'refined' ? 'refined' : 'simple');
  async function setPromptStyle(video_prompt_style) {
    if (!project.value || promptStyle.value === video_prompt_style) return;
    recordShotDefaults({
      video_prompt_style
    });
    const settings = project.value.settings || {},
      settings2 = {
        ...settings,
        video_prompt_style
      };
    project.value = {
      ...project.value,
      settings: settings2
    };
    try {
      await directorAPI.updateProject(project.value.id, {
        settings: settings2
      });
    } catch (error) {
      project.value = {
        ...project.value,
        settings
      };
      showError(error);
    }
  }
  async function fetchTextModelLabel() {
    try {
      const value = await request('GET', '/ai-configs?service_type=text'),
        value2 = value.items ?? value ?? [],
        value3 = (Array.isArray(value2) ? value2 : []).filter(item => item.is_active).sort((value4, value5) => (Number(value5.priority) || 0) - (Number(value4.priority) || 0))[0];
      polishModelLabel.value = value3 ? [value3.name, Array.isArray(value3.model) ? value3.model[0] : ''].filter(Boolean).join(' · ') : '';
    } catch {}
  }
  return {
    viewMode,
    timelineCollapsed,
    sidebarCollapsed,
    panelCollapsed,
    editingTitle,
    editTitleValue,
    startEditTitle,
    saveTitle,
    editParams,
    editAudio,
    editConfigId,
    editModel,
    editUseParentLastFrame,
    videoConfigs,
    videoConfigsLoaded,
    hasVideoConfig,
    generateCount,
    syncFromLoadedProject,
    recordShotDefaults,
    getNewShotPayload,
    resolveModelForGenerate,
    fetchVideoConfigs,
    settingsDialogOpen: isOpen,
    defaultVideoConfig,
    defaultVideoLabel,
    videoChoiceValue,
    videoChoiceLabel,
    shotModelBtnRef,
    shotModelPopoverOpen,
    directorVideoOptions,
    shotCustomSelected,
    activeShotVideoOption,
    shotVideoVendorIcon,
    shotVideoButtonLabel,
    onShotModelBtnClick: handleShotModelBtnClick,
    onSelectShotVideoOption: handleSelectShotVideoOption,
    polishModelLabel,
    PROMPT_STYLES,
    promptStyle,
    setPromptStyle,
    fetchTextModelLabel
  };
}
