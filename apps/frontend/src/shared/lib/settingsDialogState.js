import { nextTick, readonly, ref } from "vue";
import { fn_AP2, fn_W0, fn_q0 } from "@/shared/lib/theme.js";
import { const_tm } from "@/shared/lib/uiMode.js";

export const const_d1 = ['general', 'models', 'performance', 'styles', 'storage', 'agents', 'usage', 'account', 'workbench', 'about'];

export const const_i7 = [{
  id: 'general',
  group: 'preferences',
  labelZh: '通用',
  labelEn: 'General',
  keywords: ['通用', '外观', '主题', '跟随系统', '亮色', '暗色', '深色', '夜间', '语言', '界面语言', '简体中文', '英文', 'ai 内容语言', '内容语言', '流畅模式', '动画', 'general', 'appearance', 'theme', 'light', 'dark', 'system', 'language', 'locale', 'lite']
}, {
  id: 'models',
  group: 'preferences',
  labelZh: '模型',
  labelEn: 'Models',
  keywords: ['模型', '默认模型', 'ai 服务', '手动配置', '接口', '文本', '图片', '视频', '生图', '生视频', '推理强度', '推理', '思考', '深度思考', '对话推理强度', '文本处理推理强度', 'api key', 'base url', 'temperature', 'anthropic', 'claude', 'gemini', 'openai', 'gpt', 'deepseek', 'volcengine', 'seedance', 'minimax', 'aliyun', 'wan', 'muse', 'models', 'default model', 'provider', 'service', 'reasoning', 'reasoning effort', 'thinking']
}, {
  id: 'performance',
  group: 'preferences',
  labelZh: '性能',
  labelEn: 'Performance',
  keywords: ['性能', '并发', '文本并发', '生图并发', '批量', '批处理', '速度', '队列', 'performance', 'concurrency', 'batch', 'parallel']
}, {
  id: 'styles',
  group: 'preferences',
  labelZh: '画风',
  labelEn: 'Styles',
  keywords: ['画风', '风格', '风格预设', '视觉风格', '系统预设', '自定义风格', '热度', '目录同步', '导入', 'styles', 'visual style', 'preset', 'catalog', 'sync', 'import']
}, {
  id: 'storage',
  group: 'preferences',
  labelZh: '存储',
  labelEn: 'Storage',
  keywords: ['存储', '存储位置', '数据目录', '空间占用', '磁盘', '迁移', '数据库', 'sqlite', '缓存', 'storage', 'directory', 'data dir', 'disk', 'migration', 'database']
}, {
  id: 'agents',
  group: 'preferences',
  labelZh: 'Agent',
  labelEn: 'Agent',
  keywords: ['agent', 'agents', 'prompt', 'system prompt', 'skill', 'skills', '提示词', '技能', '剧本改写', '资产提取', '分镜拆解', '提示词生成', '分集规划', '分镜顾问', '剧本体检', 'script_rewriter', 'extractor', 'storyboard_breaker', 'prompt_generator', 'episode_planner', 'storyboard_advisor', 'story_reviewer']
}, {
  id: 'usage',
  group: 'account',
  labelZh: '用量',
  labelEn: 'Usage',
  keywords: ['用量', '你的用量', '使用情况', '订阅', '限额', '额度', '按量', '余额', '可用余额', '充值', '查看套餐', '套餐', '消费', '今日', '近 7 天', '近 30 天', '按类型拆分', '消费趋势', '按模型汇总', '最近记录', '调用记录', 'tokens', 'usage', 'subscription', 'quota', 'balance', 'top up', 'plans', 'spend', 'trend', 'logs']
}, {
  id: 'account',
  group: 'account',
  labelZh: '账号',
  labelEn: 'Account',
  keywords: ['账号', '账户', '个人信息', '头像', '用户名', '邮箱', '登录', '退出登录', '登出', 'account', 'profile', 'avatar', 'email', 'sign in', 'login', 'sign out', 'logout']
}, {
  id: 'workbench',
  group: 'account',
  labelZh: '编程项目',
  labelEn: 'Coding',
  keywords: ['编程', '编程项目', '工作台', '账号与模型', '官方登录', 'anthropic key', 'fluxgate 登录', '默认权限', '跳过权限', '补充指令', '自定义指令', '权限模式', '默认模型', 'coding', 'workbench', 'official sign-in', 'permission mode', 'bypass', 'custom instructions', 'prompt additions']
}, {
  id: 'about',
  group: 'about',
  labelZh: '关于',
  labelEn: 'About',
  keywords: ['关于', '版本', '当前版本', '检查更新', '更新', '升级', '许可', '开源许可', '字体许可', '思源宋体', 'ofl', 'about', 'version', 'update', 'check for updates', 'license', 'noto serif']
}];

const set18 = new Set([...const_d1, ...const_tm]);

function fn_nm(arg) {
  if (typeof arg != 'string') return 'general';
  const lowerCase = arg.trim().toLowerCase();
  return lowerCase === 'ai' ? 'models' : lowerCase === 'skills' ? 'agents' : set18.has(lowerCase) ? lowerCase : 'general';
}

function fn_r7(arg) {
  if (typeof arg != 'string') return false;
  const lowerCase = arg.trim().toLowerCase();
  return lowerCase === 'ai' || lowerCase === 'skills' || set18.has(lowerCase);
}

export function fn_account(arg, arg2) {
  const value = String(arg || '').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (value === '/account') return 'usage';
  if (value === '/settings') {
    const value2 = Array.isArray(arg2) ? arg2[0] : arg2;
    return fn_nm(value2);
  }
  return null;
}

const const_cl = ref(false);

const const_sd = ref('general');

const const_Hr = ref('general');

const searchQuery = ref('');

let const_qr = null;

export function openSettings(arg, arg2) {
  if (typeof document < 'u' && !const_cl.value && (arg2 instanceof HTMLElement ? const_qr = arg2 : document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? const_qr = document.activeElement : const_qr = null), arg != null && String(arg).trim() !== '') {
    const value = fn_r7(arg) ? fn_nm(arg) : 'general';
    const_sd.value = value;
    const_Hr.value = value;
  } else {
    const_sd.value = fn_AP2().mode.value === 'code' ? 'wb-code' : const_Hr.value.startsWith('wb-') ? 'general' : const_Hr.value;
  }
  searchQuery.value = '';
  const_cl.value = true;
}

function setSettingsSection(arg) {
  const value = fn_nm(arg);
  const_sd.value = value;
  const_Hr.value = value;
}

export function closeSettings() {
  if (!const_cl.value) return;
  const_cl.value = false;
  searchQuery.value = '';
  const value = const_qr;
  const_qr = null;
  if (value && typeof document < 'u') {
    nextTick(() => {
      if (value.isConnected) try {
        value.focus({
          preventScroll: true
        });
      } catch {}
    });
  }
}

export function useSettingsDialog() {
  return {
    isOpen: readonly(const_cl),
    activeSection: readonly(const_sd),
    lastSection: readonly(const_Hr),
    searchQuery,
    openSettings,
    setSettingsSection,
    closeSettings
  };
}

if (typeof window < 'u' && typeof document < 'u') {
  const value = fn_q0({
    path: window.location.pathname,
    search: window.location.search,
    isColdStart: true
  });
  fn_W0(value, document.documentElement);
}
