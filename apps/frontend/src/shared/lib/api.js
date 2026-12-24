

const apiV1Path = '/api/v1';

const STUDIO_TOKEN_HEADER = 'X-Studio-Token';

export class ApiError extends Error {
  status;
  reason;
  details;
  data;
  constructor(arg, status, arg2 = {}) {
    super(arg);
    this.name = 'ApiError';
    this.status = status;
    this.reason = typeof arg2?.reason == 'string' ? arg2.reason : null;
    this.details = Array.isArray(arg2?.details) ? arg2.details : [];
    this.data = arg2 || {};
  }
}

export function studioToken() {
  if (typeof window > 'u') return null;
  const apiToken = window.studioDesktop?.apiToken;
  return typeof apiToken == 'string' && apiToken ? apiToken : null;
}

export function apiHeaders(arg = true) {
  const value = {};
  if (arg) {
    value['Content-Type'] = 'application/json';
  }
  const value2 = studioToken();
  return value2 && (value[STUDIO_TOKEN_HEADER] = value2), value;
}

function fn_nd() {
  return typeof performance < 'u' ? performance.now() : Date.now();
}

function fn_wf(arg, arg2, arg3, arg4, arg5) {
  console.log(`%c[API] %c${arg2} ${arg3} %c${arg4}`, 'color:#888', `color:${arg}`, `color:${arg};font-weight:bold`, arg5 ?? '');
}

async function fn_Rk(arg, arg2, arg3, arg4) {
  let value = null;
  try {
    value = await arg.json();
  } catch {}
  const value2 = Math.round(fn_nd() - arg4);
  if (!arg.ok || value?.code && value.code >= 400) {
    const value3 = arg.ok ? Number(value.code) : arg.status;
    throw fn_wf('#ef5350', arg2, arg3, `${value3} ${value2}ms`, value?.message || ''), new ApiError(value?.message || `${value3}`, value3, value && typeof value == 'object' ? value : {});
  }
  return fn_wf('#66bb6a', arg2, arg3, `${arg.status} ${value2}ms`), value?.data ?? value;
}

export async function request(method, arg, arg2, arg3) {
  const value = typeof AbortController < 'u' ? new AbortController() : null;
  let value2 = false,
    value3 = null;
  const signal = arg3?.signal,
    fn = () => value?.abort(signal?.reason);
  if (value && signal) {
    if (signal.aborted) {
      value.abort(signal.reason);
    } else {
      signal.addEventListener('abort', fn, {
        once: true
      });
    }
  }
  if (value && arg3?.timeoutMs && arg3.timeoutMs > 0) {
    value3 = setTimeout(() => {
      value2 = true;
      value.abort(new Error('Request timed out'));
    }, arg3.timeoutMs);
  }
  const value4 = {
    method,
    headers: apiHeaders(true),
    signal: value?.signal
  };
  if (arg2 != null) {
    value4.body = JSON.stringify(arg2);
  }
  const value5 = fn_nd();
  console.log(`%c[API] %c${method} %c${arg}`, 'color:#888', 'color:#4fc3f7;font-weight:bold', 'color:#ccc');
  let value6;
  try {
    value6 = await fetch(`${apiV1Path}${arg}`, value4);
  } catch (error2) {
    throw fn_wf('#ef5350', method, arg, `ERROR ${Math.round(fn_nd() - value5)}ms`, error2?.message), value2 ? new ApiError('Request timed out', 408, {
      reason: 'timeout'
    }) : error2;
  } finally {
    if (value3) {
      clearTimeout(value3);
    }
    if (signal) {
      signal.removeEventListener('abort', fn);
    }
  }
  return fn_Rk(value6, method, arg, value5);
}

export async function uploadFile(arg, arg2, arg3 = 'file') {
  const formData = new FormData();
  formData.append(arg3, arg2);
  const value = fn_nd();
  console.log(`%c[API] %cPOST %c${arg} %c${arg2.name || ''}`, 'color:#888', 'color:#4fc3f7;font-weight:bold', 'color:#ccc', 'color:#888');
  const value2 = await fetch(`${apiV1Path}${arg}`, {
    method: 'POST',
    headers: apiHeaders(false),
    body: formData
  });
  return fn_Rk(value2, 'POST', arg, value);
}

export function errorReason(arg) {
  if (arg instanceof ApiError) return arg.reason;
  const reason2 = arg?.reason;
  return typeof reason2 == 'string' ? reason2 : null;
}

export const api = {
  get: (arg, arg2) => request('GET', arg, undefined, arg2),
  post: (arg, arg2, arg3) => request('POST', arg, arg2, arg3),
  put: (arg, arg2, arg3) => request('PUT', arg, arg2, arg3),
  del: (arg, arg2) => request('DELETE', arg, undefined, arg2)
};

export const dramaAPI = {
  list: arg => api.get(arg ? `/dramas?page_size=${arg}` : '/dramas'),
  get: arg => api.get(`/dramas/${arg}`),
  create: arg => api.post('/dramas', arg),
  update: (arg, arg2) => api.put(`/dramas/${arg}`, arg2),
  del: arg => api.del(`/dramas/${arg}`)
};

export const episodeAPI = {
  create: arg => api.post('/episodes', arg),
  update: (arg, arg2) => api.put(`/episodes/${arg}`, arg2),
  del: arg => api.del(`/episodes/${arg}`),
  characters: arg => api.get(`/episodes/${arg}/characters`),
  scenes: arg => api.get(`/episodes/${arg}/scenes`),
  props: arg => api.get(`/episodes/${arg}/props`),
  storyboards: arg => api.get(`/episodes/${arg}/storyboards`),
  pipelineStatus: arg => api.get(`/episodes/${arg}/pipeline-status`),
  extract: (arg, target, arg2, arg3) => api.post(`/episodes/${arg}/extract`, {
    target,
    model: arg2 || undefined,
    config_id: arg3 || undefined
  }),
  extractStatus: arg => api.get(`/episodes/${arg}/extract-status`),
  generateVideoPrompts: (arg, arg2, arg3, arg4) => api.post(`/episodes/${arg}/generate-video-prompts`, {
    model: arg2 || undefined,
    config_id: arg3 || undefined,
    storyboard_ids: arg4?.length ? arg4 : undefined
  }),
  videoPromptsStatus: arg => api.get(`/episodes/${arg}/video-prompts-status`)
};

export const storyboardAPI = {
  create: arg => api.post('/storyboards', arg),
  update: (arg, arg2) => api.put(`/storyboards/${arg}`, arg2),
  del: arg => api.del(`/storyboards/${arg}`)
};

export const characterAPI = {
  uploadVoice: (arg, arg2) => fn_bc(`/characters/${arg}/voice`, arg2),
  removeVoice: arg => api.del(`/characters/${arg}/voice`),
  create: arg => api.post('/characters', arg),
  update: (arg, arg2) => api.put(`/characters/${arg}`, arg2),
  del: arg => api.del(`/characters/${arg}`),
  generatePrompt: (arg, episode_id, force = false, arg2, arg3) => api.post(`/characters/${arg}/generate-prompt`, {
    episode_id,
    force,
    text_model: arg2 || undefined,
    text_config_id: arg3 || undefined
  }),
  generateImage: (arg, episode_id, arg2, arg3, arg4, arg5, arg6, arg7) => api.post(`/characters/${arg}/generate-image`, {
    episode_id,
    model: arg2 || undefined,
    config_id: arg3 || undefined,
    text_model: arg4 || undefined,
    text_config_id: arg5 || undefined,
    quality: arg6 ?? undefined,
    resolution: arg7 ?? undefined
  }),
  batchImages: (character_ids, episode_id, arg, arg2, arg3, arg4, arg5, arg6) => api.post('/characters/batch-generate-images', {
    character_ids,
    episode_id,
    model: arg || undefined,
    config_id: arg2 || undefined,
    text_model: arg3 || undefined,
    text_config_id: arg4 || undefined,
    quality: arg5 ?? undefined,
    resolution: arg6 ?? undefined
  })
};

export const sceneAPI = {
  create: arg => api.post('/scenes', arg),
  update: (arg, arg2) => api.put(`/scenes/${arg}`, arg2),
  del: arg => api.del(`/scenes/${arg}`),
  generatePrompt: (arg, episode_id, force = false, arg2, arg3) => api.post(`/scenes/${arg}/generate-prompt`, {
    episode_id,
    force,
    text_model: arg2 || undefined,
    text_config_id: arg3 || undefined
  }),
  generateImage: (arg, episode_id, arg2, arg3, arg4, arg5, arg6, arg7) => api.post(`/scenes/${arg}/generate-image`, {
    episode_id,
    model: arg2 || undefined,
    config_id: arg3 || undefined,
    text_model: arg4 || undefined,
    text_config_id: arg5 || undefined,
    quality: arg6 ?? undefined,
    resolution: arg7 ?? undefined
  })
};

export const propAPI = {
  create: arg => api.post('/props', arg),
  update: (arg, arg2) => api.put(`/props/${arg}`, arg2),
  del: arg => api.del(`/props/${arg}`),
  generatePrompt: (arg, episode_id, force = false, arg2, arg3) => api.post(`/props/${arg}/generate-prompt`, {
    episode_id,
    force,
    text_model: arg2 || undefined,
    text_config_id: arg3 || undefined
  }),
  generateImage: (arg, episode_id, arg2, arg3, arg4, arg5, arg6, arg7) => api.post(`/props/${arg}/generate-image`, {
    episode_id,
    model: arg2 || undefined,
    config_id: arg3 || undefined,
    text_model: arg4 || undefined,
    text_config_id: arg5 || undefined,
    quality: arg6 ?? undefined,
    resolution: arg7 ?? undefined
  })
};

export const taskAPI = {
  generate: arg => api.post('/tasks', arg),
  recover: arg => api.post(`/tasks/${arg}/recover`),
  diagnostics: arg => api.get(`/tasks/${arg}/diagnostics`),
  get: arg => api.get(`/tasks/${arg}`),
  del: arg => api.del(`/tasks/${arg}`),
  list: arg => {
    const uRLSearchParams = new URLSearchParams();
    return arg?.type && uRLSearchParams.set('type', arg.type), arg?.drama_id && uRLSearchParams.set('drama_id', String(arg.drama_id)), arg?.storyboard_id && uRLSearchParams.set('storyboard_id', String(arg.storyboard_id)), api.get(`/tasks${uRLSearchParams.size ? `?${uRLSearchParams.toString()}` : ''}`);
  },
  listByEpisode: arg => api.get(`/episodes/${arg}/generation-tasks`)
};

function fn_bc(arg, arg2) {
  return uploadFile(arg, arg2);
}

export const uploadAPI = {
  image: arg => fn_bc('/upload/image', arg),
  video: arg => fn_bc('/upload/video', arg),
  audio: arg => fn_bc('/upload/audio', arg)
};

export const mergeAPI = {
  merge: (arg, storyboard_ids) => api.post(`/merge/episodes/${arg}/merge`, storyboard_ids?.length ? {
    storyboard_ids
  } : {}),
  status: arg => api.get(`/merge/episodes/${arg}/merge`),
  list: arg => api.get(`/merge/episodes/${arg}/merges`)
};

export const aiConfigAPI = {
  list: arg => api.get(`/ai-configs${arg ? `?service_type=${arg}` : ''}`),
  create: arg => api.post('/ai-configs', arg),
  update: (arg, arg2) => api.put(`/ai-configs/${arg}`, arg2),
  del: arg => api.del(`/ai-configs/${arg}`),
  test: arg => api.post('/ai-configs/test', arg)
};

const fn_Si = arg => arg && arg !== 'zh' ? `?lang=${arg}` : '';

export const promptAPI = {
  list: () => api.get('/prompts'),
  get: (arg, arg2) => api.get(`/prompts/${arg}${fn_Si(arg2)}`),
  update: (arg, arg2, arg3) => api.put(`/prompts/${arg}${fn_Si(arg3)}`, arg2),
  reset: (arg, arg2) => api.post(`/prompts/${arg}/reset${fn_Si(arg2)}`)
};

export const skillsAPI = {
  list: arg => api.get(`/skills${fn_Si(arg)}`),
  get: (arg, arg2) => api.get(`/skills/${arg}${fn_Si(arg2)}`),
  create: arg => api.post('/skills', arg),
  update: (arg, content, arg2) => api.put(`/skills/${arg}${fn_Si(arg2)}`, {
    content
  }),
  del: arg => api.del(`/skills/${arg}`)
};

export const stylePresetAPI = {
  list: (arg = false) => api.get(`/style-presets${arg ? '?all=1' : ''}`),
  create: arg => api.post('/style-presets', arg),
  update: (arg, arg2) => api.put(`/style-presets/${arg}`, arg2),
  del: arg => api.del(`/style-presets/${arg}`),
  duplicate: arg => api.post(`/style-presets/${arg}/duplicate`, {}),
  template: () => api.get('/style-presets/template'),
  catalogStatus: () => api.get('/style-presets/catalog/status'),
  catalogSettings: arg => api.put('/style-presets/catalog/settings', arg),
  catalogSync: () => api.post('/style-presets/catalog/sync', {}),
  catalogImport: json => api.post('/style-presets/catalog/import', {
    json
  })
};

export const storageAPI = {
  info: () => api.get('/storage')
};

export const settingsAPI = {
  contentLanguage: () => api.get('/settings/content-language'),
  setContentLanguage: language => api.put('/settings/content-language', {
    language
  }),
  imageBatchConcurrency: () => api.get('/settings/image-batch-concurrency'),
  setImageBatchConcurrency: concurrency => api.put('/settings/image-batch-concurrency', {
    concurrency
  }),
  defaultModels: (arg = false) => api.get(arg ? '/settings/default-models?refresh_catalog=1' : '/settings/default-models'),
  setDefaultModel: (service_type, config_id, model) => api.put('/settings/default-models', {
    service_type,
    config_id,
    model
  }),
  reasoningEffort: () => api.get('/settings/reasoning-effort'),
  setReasoningEffort: arg => api.put('/settings/reasoning-effort', arg),
  moduleVisibility: () => api.get('/settings/module-visibility'),
  setModuleVisibility: visible2 => api.put('/settings/module-visibility', {
    visible: visible2
  })
};

export const serverUpdateAPI = {
  state: () => api.get('/server-update/state'),
  check: () => api.post('/server-update/check'),
  apply: () => api.post('/server-update/apply')
};
