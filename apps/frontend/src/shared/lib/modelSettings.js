import { computed, popScopeId, ref } from "vue";
import { i18n } from "@/shared/lib/i18n.js";
import { episodeAPI, settingsAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { episodePath, fn_FS3, fn_hd2 } from "@/shared/lib/dramasStore.js";

export function fn_hy(arg) {
  return Number(arg?.episode_number ?? arg?.episodeNumber ?? arg?.number ?? 0);
}

export function fn_vQ2(arg) {
  return !!(arg?.locked || arg?.completed_at || arg?.completedAt);
}

export function fn_hxe(arg) {
  return [...arg].sort((value, value2) => fn_hy(value) - fn_hy(value2)).find(item => !fn_vQ2(item)) || null;
}

export function fn_mxe(arg, arg2, arg3) {
  return episodePath(arg, arg2, arg3);
}

export const const_gxe = ['plan', 'rewrite', 'assets', 'storyboard', 'production', 'continue'];

export function fn_bxe(arg, arg2 = '') {
  try {
    return localStorage.getItem(`fluxgate-agent:${arg}`) ?? arg2;
  } catch {
    return arg2;
  }
}

export function fn_vxe(arg, arg2) {
  try {
    if (arg2 === null) {
      localStorage.removeItem(`fluxgate-agent:${arg}`);
    } else {
      localStorage.setItem(`fluxgate-agent:${arg}`, arg2);
    }
  } catch {}
}

export function fn_yxe(arg, arg2 = 'zh') {
  const value = Math.max(0, Math.round(Number(arg) || 0)),
    value2 = Math.floor(value / 60),
    value3 = value % 60;
  return arg2 === 'en' ? value2 ? `${value2}m ${String(value3).padStart(2, '0')}s` : `${value3}s` : value2 ? `${value2}\u5206${String(value3).padStart(2, '0')}\u79D2` : `${value3}\u79D2`;
}

export function fn__xe(accept = '.txt,.md,.markdown,text/plain,text/markdown') {
  return new Promise(resolve => {
    const element = document.createElement('input');
    element.type = 'file';
    element.accept = accept;
    element.onchange = async () => {
      const file = element.files?.[0];
      if (!file) return resolve(null);
      if (file.size > 1024 * 1024) return resolve({
        name: file.name,
        text: '',
        file
      });
      resolve({
        name: file.name,
        text: await file.text(),
        file
      });
    };
    element.click();
  });
}

export function fn_workbenchBatchProcess(arg, arg2) {
  if (!arg2) return '';
  const list = [],
    length = arg2.episodes?.length ?? 0;
  list.push(arg('workbench.batch.process', {
    n: length
  }));
  const skipped = arg2.skipped || [];
  if (skipped.length) {
    const map5 = new Map();
    for (const item of skipped) {
      map5.set(item.reason, (map5.get(item.reason) || 0) + 1);
    }
    const value = [...map5.entries()].map(([arg3, arg4]) => `${arg(`workbench.batch.reason.${arg3}`)} ${arg4}`);
    list.push(arg('workbench.batch.skipped', {
      n: skipped.length,
      reasons: value.join(arg('common.listJoin'))
    }));
  }
  if (length) {
    list.push(arg(arg2.sequential ? 'workbench.batch.callsSeq' : 'workbench.batch.calls', {
      n: arg2.calls ?? length
    }));
  }
  if (length && arg2.reasoning_effort && arg2.reasoning_effort !== 'off') {
    list.push(arg('workbench.batch.reasoningNotice', {
      level: arg(`models.reasoning.level.${arg2.reasoning_effort}`)
    }));
  }
  const benefits = arg2.prefix_cache?.benefits;
  return length && list.push(arg(benefits === true ? 'workbench.batch.cacheYes' : 'workbench.batch.cacheMaybe')), list.join(`
`);
}

export async function fn_kxe(arg) {
  try {
    const value = ((await episodeAPI.storyboards(arg)) || []).filter(item => !String(item.video_prompt || item.videoPrompt || '').trim()).map(item => item.id);
    if (!value.length) return 0;
    const value2 = await fn_hd2();
    return await episodeAPI.generateVideoPrompts(arg, value2.model, value2.config_id, value), value.length;
  } catch {
    return 0;
  }
}

export const const_US = ['off', 'low', 'medium', 'high'];

const mediumText = 'medium';

const offText = 'off';

const const_wQ = [/^gpt-3\.5/i, /^gpt-4(?:-(?:turbo|0\d+|1106|32k|vision))?(?:$|[-_])/i, /^(?:chat)?gpt-4o(?:$|[-_])/i, /^gpt-4\.1(?:$|[-_])/i, /^gpt-4\.5(?:$|[-_])/i, /^claude-(?:instant|2(?:\.\d+)?|3-(?:opus|sonnet|haiku)|3[-.]5[-_])/i, /^gemini-1(?:\.\d+)?(?:$|[-_])/i, /^gemini-pro$/i, /^gemini-2\.0-flash(?:-lite|-exp|-001)?$/i, /^(?:qwen-max|qwen-plus|qwen-turbo)(?:$|[-_])/i, /^qwen2(?:\.5)?-(?!.*thinking)/i, /\b(?:non-reasoning|no-thinking|no-think)\b/i];

export function fn_hl(arg) {
  return typeof arg == 'string' && const_US.includes(arg);
}

function fn_kQ2(arg) {
  if (!arg || !arg.model || arg.supports_reasoning === false || arg.max_reasoning_effort === 'off') return false;
  if (arg.supports_reasoning === true) return true;
  const value = String(arg.model).trim();
  if (!value) return false;
  const value2 = value.includes('/') ? value.split('/').pop() : value;
  for (const item of const_wQ) if (item.test(value2)) return false;
  return true;
}

export function fn_Sxe(arg) {
  const value = Math.max(0, Math.floor(Number(arg) || 0)),
    value2 = Math.floor(value / 60),
    value3 = value % 60;
  return value2 > 0 ? `${value2}m ${String(value3).padStart(2, '0')}s` : `${value}s`;
}

function fn_CQ() {
  const map5 = new Map(),
    fn = arg => arg && Number(arg) > 0 ? `session:${Number(arg)}` : 'home';
  return {
    get(arg) {
      return map5.get(fn(arg)) === true;
    },
    set(arg, arg2) {
      const value = fn(arg);
      if (arg2) {
        map5.set(value, true);
      } else {
        map5.delete(value);
      }
    },
    transferHomeToSession(arg) {
      const value = map5.get('home') === true;
      return map5.delete('home'), value && arg > 0 && map5.set(fn(arg), true), value;
    },
    clearAll() {
      map5.clear();
    }
  };
}

export const const_Cxe = fn_CQ();

const models = ref({
  text: null,
  image: null,
  video: null
});

const options2 = ref({
  text: [],
  image: [],
  video: []
});

const chat_reasoning_effort = ref(mediumText);

const text_reasoning_effort = ref(offText);

const unsupported_text_tasks = ref([]);

const activeTextOption = computed(() => {
  const text = options2.value.text || [];
  if (!text.length) return null;
  const text2 = models.value.text;
  if (text2) {
    const value = text.find(item => item.config_id === text2.config_id && item.model === text2.model);
    if (value) return value;
  }
  return text[0] ?? null;
});

const activeTextSupportsReasoning = computed(() => fn_kQ2(activeTextOption.value));

const activeTextMaxReasoningEffort = computed(() => activeTextOption.value?.max_reasoning_effort ?? null);

let const_Zs = null;

let const_HS = false;

async function refresh(arg = false) {
  return const_Zs || (const_Zs = (async () => {
    try {
      const value = models.value,
        value2 = await settingsAPI.defaultModels(arg === true),
        options3 = {
          text: value2.options?.text ?? [],
          image: value2.options?.image ?? [],
          video: value2.options?.video ?? []
        };
      let currentModels = {
        text: value2.text ?? null,
        image: value2.image ?? null,
        video: value2.video ?? null
      };
      currentModels = await fn_FS3({
        storage: typeof localStorage < 'u' ? localStorage : null,
        currentModels,
        options: options3,
        saveDefault: (arg2, arg3, arg4) => settingsAPI.setDefaultModel(arg2, arg3, arg4)
      });
      for (const item of ['text', 'image', 'video']) {
        if (models.value[item] !== value[item]) {
          currentModels[item] = models.value[item];
        }
      }
      options2.value = options3;
      models.value = currentModels;
      if (fn_hl(value2.chat_reasoning_effort)) {
        chat_reasoning_effort.value = value2.chat_reasoning_effort;
      }
      if (fn_hl(value2.text_reasoning_effort)) {
        text_reasoning_effort.value = value2.text_reasoning_effort;
      }
      if (Array.isArray(value2.unsupported_text_tasks)) {
        unsupported_text_tasks.value = value2.unsupported_text_tasks;
      }
      popScopeId();
      const_HS = true;
    } finally {
      const_Zs = null;
    }
  })(), const_Zs);
}

async function refreshImageCatalog() {
  return const_Zs && (await const_Zs), refresh(true);
}

async function setDefault(arg, config_id, model) {
  await settingsAPI.setDefaultModel(arg, config_id, model);
  if (config_id === null || model === null) {
    models.value = {
      ...models.value,
      [arg]: null
    };
  } else {
    models.value = {
      ...models.value,
      [arg]: {
        config_id,
        model
      }
    };
  }
  popScopeId();
  const t = i18n.global.t,
    type = t(`models.type.${arg}`),
    value = config_id === null ? t('models.cleared', {
      type
    }) : t('models.saved', {
      type,
      model
    });
  toast2.success(value);
}

async function setReasoningEffort(arg, chat_reasoning_effort2) {
  const value = arg === 'chat' ? {
      chat_reasoning_effort: chat_reasoning_effort2
    } : {
      text_reasoning_effort: chat_reasoning_effort2
    },
    value2 = await settingsAPI.setReasoningEffort(value);
  if (fn_hl(value2.chat_reasoning_effort)) {
    chat_reasoning_effort.value = value2.chat_reasoning_effort;
  } else {
    if (arg === 'chat') {
      chat_reasoning_effort.value = chat_reasoning_effort2;
    }
  }
  if (fn_hl(value2.text_reasoning_effort)) {
    text_reasoning_effort.value = value2.text_reasoning_effort;
  } else {
    if (arg === 'text') {
      text_reasoning_effort.value = chat_reasoning_effort2;
    }
  }
  if (Array.isArray(value2.unsupported_text_tasks)) {
    unsupported_text_tasks.value = value2.unsupported_text_tasks;
  }
  const t = i18n.global.t,
    target = t(arg === 'chat' ? 'models.reasoning.chatLabel' : 'models.reasoning.textLabel');
  toast2.success(t('models.reasoning.savedToast', {
    target,
    level: t(`models.reasoning.level.${chat_reasoning_effort2}`)
  }));
}

export function fn_qS() {
  return !const_HS && !const_Zs && refresh(), {
    models,
    options: options2,
    chatReasoningEffort: chat_reasoning_effort,
    textReasoningEffort: text_reasoning_effort,
    unsupportedTextTasks: unsupported_text_tasks,
    activeTextOption,
    activeTextSupportsReasoning,
    activeTextMaxReasoningEffort,
    refresh,
    refreshImageCatalog,
    setDefault,
    setReasoningEffort
  };
}

export const const_openaiPng = {
  claude: {
    key: 'claude',
    labelZh: 'Claude',
    labelEn: 'Claude',
    iconFile: 'claude-color.png',
    fallbackInitial: 'C',
    fallbackToneIndex: 0
  },
  openai: {
    key: 'openai',
    labelZh: 'GPT',
    labelEn: 'GPT',
    iconFile: 'openai.png',
    fallbackInitial: 'G',
    fallbackToneIndex: 1
  },
  gemini: {
    key: 'gemini',
    labelZh: 'Gemini',
    labelEn: 'Gemini',
    iconFile: 'gemini-color.png',
    fallbackInitial: 'G',
    fallbackToneIndex: 2
  },
  deepseek: {
    key: 'deepseek',
    labelZh: 'DeepSeek',
    labelEn: 'DeepSeek',
    iconFile: 'deepseek-color.png',
    fallbackInitial: 'D',
    fallbackToneIndex: 2
  },
  doubao: {
    key: 'doubao',
    labelZh: '豆包',
    labelEn: 'Doubao',
    iconFile: 'doubao-color.png',
    fallbackInitial: '豆',
    fallbackToneIndex: 3
  },
  volcengine: {
    key: 'volcengine',
    labelZh: '火山引擎',
    labelEn: 'Volcengine',
    iconFile: 'volcengine-color.png',
    fallbackInitial: 'V',
    fallbackToneIndex: 2
  },
  qwen: {
    key: 'qwen',
    labelZh: '通义千问',
    labelEn: 'Qwen',
    iconFile: 'qwen-color.png',
    fallbackInitial: 'Q',
    fallbackToneIndex: 4
  },
  moonshot: {
    key: 'moonshot',
    labelZh: 'Kimi',
    labelEn: 'Kimi',
    iconFile: 'kimi-color.png',
    fallbackInitial: 'K',
    fallbackToneIndex: 1
  },
  zhipu: {
    key: 'zhipu',
    labelZh: '智谱',
    labelEn: 'Zhipu',
    iconFile: 'zhipu-color.png',
    fallbackInitial: 'Z',
    fallbackToneIndex: 2
  },
  xai: {
    key: 'xai',
    labelZh: 'Grok',
    labelEn: 'Grok',
    iconFile: 'grok.png',
    fallbackInitial: 'X',
    fallbackToneIndex: 5
  },
  minimax: {
    key: 'minimax',
    labelZh: 'MiniMax',
    labelEn: 'MiniMax',
    iconFile: 'minimax-color.png',
    fallbackInitial: 'M',
    fallbackToneIndex: 3
  },
  vidu: {
    key: 'vidu',
    labelZh: 'Vidu',
    labelEn: 'Vidu',
    iconFile: 'vidu-color.png',
    fallbackInitial: 'V',
    fallbackToneIndex: 4
  },
  midjourney: {
    key: 'midjourney',
    labelZh: 'Midjourney',
    labelEn: 'Midjourney',
    iconFile: 'midjourney.png',
    fallbackInitial: 'M',
    fallbackToneIndex: 4
  },
  xiaomi: {
    key: 'xiaomi',
    labelZh: '小米',
    labelEn: 'Xiaomi',
    iconFile: 'xiaomi-color.png',
    fallbackInitial: '米',
    fallbackToneIndex: 0
  },
  ollama: {
    key: 'ollama',
    labelZh: 'Ollama',
    labelEn: 'Ollama',
    iconFile: 'ollama.png',
    fallbackInitial: 'O',
    fallbackToneIndex: 5
  }
};
