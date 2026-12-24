import { computed, readonly, ref } from "vue";
import { ApiError, aiConfigAPI, api, request, settingsAPI, uploadFile } from "@/shared/lib/api.js";
import { fn_fs2 } from "@/shared/lib/assistantStream.js";

const const_BK2 = ['chat', 'drama'];

const const_LS2 = ['chat', 'drama'];

const const_Zf2 = ref(false);

const visible = ref([...const_LS2]);

const const_MS2 = ref([...const_LS2]);

const const_NS2 = ref([...const_BK2]);

async function fn_uy() {
  try {
    const value = await settingsAPI.moduleVisibility();
    if (value?.visible) {
      visible.value = value.visible;
    }
    if (value?.defaults) {
      const_MS2.value = value.defaults;
    }
    if (value?.all) {
      const_NS2.value = value.all;
    }
  } catch {}
  const_Zf2.value = true;
}

export function fn_UK() {
  if (!const_Zf2.value) {
    fn_uy();
  }
  const isVisible = computed(() => arg => visible.value.includes(arg));
  async function setVisible(arg, arg2) {
    const value = arg2 ? [...new Set([...visible.value, arg])] : visible.value.filter(item => item !== arg);
    visible.value = value;
    try {
      const value2 = await settingsAPI.setModuleVisibility(value);
      if (value2?.visible) {
        visible.value = value2.visible;
      }
    } catch {
      visible.value = arg2 ? value.filter(item => item !== arg) : [...value, arg];
    }
  }
  async function reload() {
    const_Zf2.value = false;
    await fn_uy();
  }
  return {
    visible: readonly(visible),
    defaults: readonly(const_MS2),
    all: readonly(const_NS2),
    isVisible,
    setVisible,
    reload
  };
}

const const_modelChat = {
  text: 'fluxgate-agent:model:chat',
  image: 'fluxgate-agent:model:image',
  video: 'fluxgate-agent:model:video'
};

function fn_fQ(arg, arg2) {
  const value = String(arg || '').trim();
  return !value || !arg2.length ? null : arg2.find(item => `${item.provider}/${item.model}` === value) || (arg2.find(item => item.model === value) ?? null);
}

export async function fn_FS3(arg) {
  const {
      storage,
      currentModels,
      options: options3,
      saveDefault
    } = arg,
    value = {
      text: currentModels.text,
      image: currentModels.image,
      video: currentModels.video
    };
  if (!storage) return value;
  for (const item of ['text', 'image', 'video']) {
    const value2 = const_modelChat[item];
    let item2 = '';
    try {
      item2 = storage.getItem(value2) || '';
    } catch {
      continue;
    }
    if (!item2) continue;
    if (value[item] !== null) {
      try {
        storage.removeItem(value2);
      } catch {}
      continue;
    }
    const value3 = options3[item] || [];
    if (!value3.length) continue;
    const value4 = fn_fQ(item2, value3);
    if (value4) try {
      await saveDefault(item, value4.config_id, value4.model);
      value[item] = {
        config_id: value4.config_id,
        model: value4.model
      };
    } catch {
      continue;
    }
    try {
      storage.removeItem(value2);
    } catch {}
  }
  return value;
}

const const_hQ2 = ['script', 'videos', 'resume'];

export const panelText = 'panel';

export function episodePath(arg, arg2, arg3) {
  const value = `/drama/${arg}/episode/${arg2}`;
  return arg3 ? `${value}?${panelText}=${arg3}` : value;
}

export function fn_lxe(arg) {
  const value = arg?.[panelText],
    value2 = String(Array.isArray(value) ? value[0] : value ?? '');
  return const_hQ2.includes(value2) ? value2 : '';
}

export function fn_cxe(arg, arg2) {
  return arg === 'videos' ? {
    panel: 'production',
    prodTab: 'videos'
  } : arg === 'script' || !arg2 || !arg2.hasScript ? {
    panel: 'script'
  } : arg2.shotCount <= 0 ? {
    panel: 'production',
    prodTab: 'assets'
  } : arg2.videoDoneCount < arg2.shotCount ? {
    panel: 'production',
    prodTab: 'videos'
  } : {
    panel: 'export'
  };
}

export function fn_dxe(arg) {
  return arg instanceof ApiError ? arg.reason : null;
}

export function fn_uxe(arg) {
  if (arg instanceof ApiError) return arg.reason === 'episode_locked';
  const message = arg?.message || '';
  return /锁定|locked/i.test(String(message));
}

export function fn_fy(arg) {
  return arg instanceof ApiError ? arg.status === 404 && !arg.reason && !arg.data?.code : /^404$|Unexpected token|not valid JSON/i.test(String(arg?.message || ''));
}

export const const_pxe = ['setup', 'rising', 'turn', 'climax', 'resolution'];

function fn_bQ(arg) {
  const model = arg?.model;
  if (!model) return [];
  if (Array.isArray(model)) return model.filter(Boolean);
  try {
    const value = JSON.parse(model);
    return Array.isArray(value) ? value.filter(Boolean) : [value].filter(Boolean);
  } catch {
    return [model].filter(Boolean);
  }
}

let const_Pr = null;

export async function fn_hd2() {
  if (const_Pr && Date.now() - const_Pr.at < 30000) return const_Pr.value;
  let value = {};
  try {
    const value2 = await settingsAPI.defaultModels(),
      options3 = {
        text: value2?.options?.text ?? [],
        image: value2?.options?.image ?? [],
        video: value2?.options?.video ?? []
      },
      text = (await fn_FS3({
        storage: typeof localStorage < 'u' ? localStorage : null,
        currentModels: {
          text: value2?.text ?? null,
          image: value2?.image ?? null,
          video: value2?.video ?? null
        },
        options: options3,
        saveDefault: (arg, arg2, arg3) => settingsAPI.setDefaultModel(arg, arg2, arg3)
      })).text,
      text2 = options3.text;
    if (text) {
      const value3 = text2.find(item => item.config_id === text.config_id && item.model === text.model);
      if (value3) {
        value = {
          model: value3.model,
          config_id: value3.config_id
        };
      }
    }
    if (!value.model && text2.length > 0 && (value = {
      model: text2[0].model,
      config_id: text2[0].config_id
    }), !value.model) {
      const value3 = (await aiConfigAPI.list('text')) || [],
        set25 = new Set(),
        list = [];
      for (const item of [...value3].filter(item2 => item2.is_active).sort((value5, value6) => (value6.priority || 0) - (value5.priority || 0))) for (const model of fn_bQ(item)) {
        const value5 = `${item.provider}/${model}`;
        if (!set25.has(value5)) {
          set25.add(value5);
          list.push({
            key: value5,
            model,
            configId: item.id
          });
        }
      }
      const value4 = list[0];
      if (value4) {
        value = {
          model: value4.model,
          config_id: value4.configId
        };
      }
    }
  } catch {}
  return const_Pr = {
    at: Date.now(),
    value
  }, value;
}

async function fn_Us(arg = {}) {
  return arg.model || arg.config_id ? {
    ...(arg.model ? {
      model: arg.model
    } : {}),
    ...(arg.config_id ? {
      config_id: arg.config_id
    } : {})
  } : fn_hd2();
}

export const dramaOverviewAPI = {
  overview: arg => api.get(`/dramas/${arg}/overview`),
  assetLinks: arg => api.get(`/dramas/${arg}/asset-links`),
  storyboardOverview: arg => api.get(`/episodes/by-drama/${arg}/overview`),
  storyboardPlans: arg => api.get(`/episodes/${arg}/storyboard-plans`),
  scriptStatus: arg => api.get(`/episodes/${arg}/script`),
  complete: arg => request('POST', `/episodes/${arg}/complete`, {}),
  deleteEpisode: arg => request('DELETE', `/episodes/${arg}`),
  reopen: arg => request('POST', `/episodes/${arg}/reopen`, {}),
  deleteProp: arg => request('DELETE', `/props/${arg}`),
  removePropFromEpisode: (arg, arg2) => request('DELETE', `/episodes/${arg}/props/${arg2}`),
  runAiPlan: async (arg, instruction) => request('POST', `/episodes/${arg}/storyboard-plans/ai/run`, {
    ...(await fn_hd2()),
    ...(instruction ? {
      instruction
    } : {})
  }),
  streamRunAiPlan: async (arg, instruction, arg2, signal) => fn_fs2(`/episodes/${arg}/storyboard-plans/ai/run`, {
    method: 'POST',
    body: {
      ...(await fn_hd2()),
      ...(instruction ? {
        instruction
      } : {})
    },
    signal,
    ...(arg2 || {})
  }),
  adoptAiPlan: async (drama_id, episode_id, arg = false, arg2 = {}) => request('POST', '/agent/storyboard_breaker/chat', {
    mode: 'ai_plan',
    drama_id,
    episode_id,
    ...(arg ? {
      force: true
    } : {}),
    ...(await fn_Us(arg2))
  }),
  streamAdoptAiPlan: async (drama_id, episode_id, arg = false, arg2 = {}, arg3, signal) => fn_fs2('/agent/storyboard_breaker/chat', {
    method: 'POST',
    body: {
      mode: 'ai_plan',
      drama_id,
      episode_id,
      ...(arg ? {
        force: true
      } : {}),
      ...(await fn_Us(arg2))
    },
    signal,
    ...(arg3 || {})
  }),
  regenerateStoryboard: async (drama_id, episode_id, arg = {}) => request('POST', '/agent/storyboard_breaker/chat', {
    mode: 'rule',
    drama_id,
    episode_id,
    ...(arg.message ? {
      message: arg.message
    } : {}),
    ...(arg.instruction ? {
      instruction: arg.instruction
    } : {}),
    ...(arg.force ? {
      force: true
    } : {}),
    ...(await fn_Us(arg))
  }),
  streamRegenerateStoryboard: async (drama_id, episode_id, arg = {}, arg2, signal) => fn_fs2('/agent/storyboard_breaker/chat', {
    method: 'POST',
    body: {
      mode: 'rule',
      drama_id,
      episode_id,
      ...(arg.message ? {
        message: arg.message
      } : {}),
      ...(arg.instruction ? {
        instruction: arg.instruction
      } : {}),
      ...(arg.force ? {
        force: true
      } : {}),
      ...(await fn_Us(arg))
    },
    signal,
    ...(arg2 || {})
  }),
  importStoryboard: async (drama_id, episode_id, user_script, arg = false, arg2 = {}) => {
    const body = {
      mode: 'import',
      drama_id,
      episode_id,
      user_script,
      ...(arg ? {
        force: true
      } : {}),
      ...(await fn_Us(arg2))
    };
    return arg2.streamHandlers || arg2.signal ? fn_fs2('/agent/storyboard_breaker/chat', {
      method: 'POST',
      body,
      signal: arg2.signal,
      ...(arg2.streamHandlers || {})
    }) : request('POST', '/agent/storyboard_breaker/chat', body);
  },
  streamImportStoryboard: async (drama_id, episode_id, user_script, arg = false, arg2 = {}, arg3, signal) => fn_fs2('/agent/storyboard_breaker/chat', {
    method: 'POST',
    body: {
      mode: 'import',
      drama_id,
      episode_id,
      user_script,
      ...(arg ? {
        force: true
      } : {}),
      ...(await fn_Us(arg2))
    },
    signal,
    ...(arg3 || {})
  }),
  rewriteScript: async (drama_id, episode_id, arg = {}) => request('POST', '/agent/script_rewriter/chat', {
    drama_id,
    episode_id,
    ...(arg.message ? {
      message: arg.message
    } : {}),
    ...(arg.instruction ? {
      instruction: arg.instruction
    } : {}),
    ...(arg.force ? {
      force: true
    } : {}),
    ...(await fn_Us(arg))
  }),
  streamRewriteScript: async (drama_id, episode_id, arg = {}, arg2, signal) => fn_fs2('/agent/script_rewriter/chat', {
    method: 'POST',
    body: {
      drama_id,
      episode_id,
      ...(arg.message ? {
        message: arg.message
      } : {}),
      ...(arg.instruction ? {
        instruction: arg.instruction
      } : {}),
      ...(arg.force ? {
        force: true
      } : {}),
      ...(await fn_Us(arg))
    },
    signal,
    ...(arg2 || {})
  }),
  streamVideoPrompt: async (body, arg, signal) => fn_fs2('/agent/prompt_generator/chat', {
    method: 'POST',
    body,
    signal,
    ...(arg || {})
  }),
  streamAssetFinalPrompt: (arg, arg2, episode_id, force = false, arg3, arg4, arg5, signal) => fn_fs2(`/${arg === 'character' ? 'characters' : arg === 'scene' ? 'scenes' : 'props'}/${arg2}/generate-prompt`, {
    method: 'POST',
    body: {
      episode_id,
      force,
      text_model: arg3 || undefined,
      text_config_id: arg4 || undefined
    },
    signal,
    ...(arg5 || {})
  }),
  saveScript: async (arg, script_content, arg2 = {}) => {
    try {
      return await request('PUT', `/episodes/${arg}/script`, {
        script_content,
        ...(arg2.keepVersion ? {
          keep_version: true
        } : {})
      });
    } catch (error2) {
      if (!fn_fy(error2)) throw error2;
      return request('PUT', `/episodes/${arg}`, {
        script_content
      });
    }
  },
  uploadScript: async (arg, arg2) => {
    try {
      return await uploadFile(`/episodes/${arg}/script/upload`, arg2);
    } catch (error2) {
      if (!fn_fy(error2)) throw error2;
      const script_content = await arg2.text();
      return request('PUT', `/episodes/${arg}`, {
        script_content
      });
    }
  }
};
