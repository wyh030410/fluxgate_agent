import { getCurrentScope, onScopeDispose, watch } from "vue";
import { fn_bn, fn_zn } from "@/vendor/nuxt.js";
import { create, fn_B0, fn_EP, fn_U02, fn_cb, fn_xP2, fn_xl, targetOf } from "@/shared/lib/theme.js";
import { fn_settingsBehaviorsStatus } from "@/shared/lib/assistantStream.js";

let const_np3 = null;

export function useWorkbenchHost() {
  if (!const_np3) {
    const_np3 = fn_settingsBehaviorsStatus();
  }
  const value = const_np3;
  return {
    ...value.runtime,
    session(arg) {
      return getCurrentScope() && onScopeDispose(value.retain(arg)), value.runtime.session(arg);
    },
    sessionState(arg) {
      return getCurrentScope() && onScopeDispose(value.retain(arg)), value.runtime.sessionState(arg);
    }
  };
}

window.__fluxgateAccountKey = arg => {
  const workbenchHost = useWorkbenchHost(),
    accountId = workbenchHost.accountId.value;
  return typeof accountId == 'string' && accountId ? `${arg}@${accountId}` : (workbenchHost.refreshLists?.()?.catch?.(() => {}), null);
}, window.__fluxgateClaimKey = arg => {
  try {
    const value = localStorage,
      accountId = useWorkbenchHost().accountId.value;
    if (typeof accountId != 'string' || !accountId.startsWith('fluxgate:')) return;
    const value2 = `${arg}@${accountId}`;
    if (value.getItem(value2) != null) return;
    const list = [`${arg}@pending:fluxgate.${accountId.slice(9)}`];
    for (let count = 0; count < value.length; count++) {
      const value3 = value.key(count);
      if (value3 && value3.startsWith(`${arg}@local:k.`)) {
        list.push(value3);
      }
    }
    for (const item of list) {
      const item2 = value.getItem(item);
      if (item2 != null) {
        value.setItem(value2, item2);
        value.removeItem(item);
        return;
      }
    }
  } catch {}
}, window.__fluxgateAccountReady = (arg = 5000) => new Promise(resolve => {
  const workbenchHost = useWorkbenchHost();
  if (workbenchHost.accountId.value) return resolve(true);
  workbenchHost.refreshLists?.()?.catch?.(() => {});
  let value = null;
  const value2 = watch(() => workbenchHost.accountId.value, arg2 => {
    if (arg2) {
      value2();
      clearTimeout(value);
      resolve(true);
    }
  });
  value = setTimeout(() => {
    value2();
    resolve(false);
  }, arg);
});

try {
  localStorage.removeItem('fluxgate-agent:stage3d-draft');
} catch {}

export const const_uiMode = fn_zn(arg => {
  const value = fn_bn(),
    value2 = fn_B0(),
    cached = value2;
  let value3 = false,
    coldHome = false,
    mode = value2;
  value.beforeEach(arg2 => {
    if (value3) return;
    value3 = true;
    const value5 = arg2.fullPath.includes('?') ? arg2.fullPath.slice(arg2.fullPath.indexOf('?')) : '';
    coldHome = arg2.path === create && !/(?:^\?|&)workbenchSession=/.test(value5);
    const path3 = fn_U02(arg2.path, value2, value5);
    if (path3) return {
      path: path3,
      replace: true
    };
  });
  function fn(arg2) {
    if (mode !== arg2) {
      mode = arg2;
      fn_cb(arg2);
      useWorkbenchHost().setSetting('ui.mode', arg2);
    }
  }
  let value4 = cached !== null;
  value.afterEach(arg2 => {
    const value5 = fn_EP(arg2.fullPath);
    if (value4) {
      fn(value5);
    }
  });
  arg.hook('app:mounted', () => {
    const workbenchHost = useWorkbenchHost();
    workbenchHost.refreshSettings().then(result => {
      const value5 = fn_xP2({
        cached,
        server: result?.machine?.['ui.mode'],
        current: fn_xl(value.currentRoute.value.fullPath),
        coldHome
      });
      value4 = true;
      if (value5.action === 'push-local') {
        workbenchHost.setSetting('ui.mode', value5.mode);
      } else {
        if (value5.action === 'redirect') {
          mode = value5.mode;
          fn_cb(value5.mode);
          value.replace(targetOf(value5.mode));
        } else {
          if (value5.action === 'adopt') {
            fn(value5.mode);
          }
        }
      }
    });
  });
});

export const const_o7 = fn_zn(() => {});

export const const_tm = ['wb-account', 'wb-billing', 'wb-usage', 'wb-appearance', 'wb-assistant', 'wb-features', 'wb-notifications', 'wb-privacy', 'wb-wellbeing', 'wb-plugins', 'wb-code', 'wb-desktop'];

export const const_c1 = [{
  id: 'wb-account',
  group: 'account',
  labelZh: '账户',
  labelEn: 'Account',
  keywords: ['账户', '账号', '登录', 'fluxgate 登录', '官方登录', 'anthropic key', 'api key', '退出登录', '三种登录', '接入方式', '令牌', 'account', 'login', 'sign in', 'sign out', 'official login', 'api key', 'token']
}, {
  id: 'wb-billing',
  group: 'account',
  labelZh: '账单',
  labelEn: 'Billing',
  keywords: ['账单', '余额', '充值', '套餐', '按量', '可用余额', '充值记录', 'billing', 'balance', 'top up', 'recharge', 'subscription', 'plan']
}, {
  id: 'wb-usage',
  group: 'account',
  labelZh: '使用情况',
  labelEn: 'Usage',
  keywords: ['使用情况', '用量', '消费', '消费趋势', '按模型汇总', '调用记录', 'tokens', '上下文', 'usage', 'spend', 'tokens used', 'context', 'history', 'logs']
}, {
  id: 'wb-appearance',
  group: 'preferences',
  labelZh: '外观',
  labelEn: 'Appearance',
  keywords: ['外观', '主题', '跟随系统', '亮色', '暗色', '代码主题', '字体', '字号', '缩放', '高亮', '等宽字体', '编辑器字体', 'diff 字体', '终端字体', 'appearance', 'theme', 'light', 'dark', 'code theme', 'font', 'font size', 'zoom', 'scale']
}, {
  id: 'wb-assistant',
  group: 'preferences',
  labelZh: '你的助手',
  labelEn: 'Your Assistant',
  keywords: ['你的助手', 'fluxgate 补充指令', '补充指令', '自定义指令', '系统提示词', '查看原文', 'assistant', 'fluxgate instructions', 'custom instructions', 'system prompt', 'prompt additions']
}, {
  id: 'wb-features',
  group: 'preferences',
  labelZh: '功能',
  labelEn: 'Features',
  keywords: ['功能', '语音输入', '定时任务', '录音', '麦克风', 'features', 'voice input', 'scheduled tasks', 'microphone', 'speech']
}, {
  id: 'wb-notifications',
  group: 'preferences',
  labelZh: '通知',
  labelEn: 'Notifications',
  keywords: ['通知', '任务完成', '等待审批', '定时任务结果', '系统通知', 'notifications', 'task done', 'approval', 'scheduled', 'system notification']
}, {
  id: 'wb-privacy',
  group: 'preferences',
  labelZh: '隐私',
  labelEn: 'Privacy',
  keywords: ['隐私', '数据处理', '日志', '诊断', '清除数据', '本机数据', 'privacy', 'data', 'logs', 'diagnostics', 'clear data', 'local data']
}, {
  id: 'wb-wellbeing',
  group: 'preferences',
  labelZh: '身心健康',
  labelEn: 'Wellbeing',
  keywords: ['身心健康', '使用提醒', '连续使用', '深夜提醒', '休息', '工作时长', 'wellbeing', 'usage reminder', 'break reminder', 'late night', 'health']
}, {
  id: 'wb-plugins',
  group: 'code',
  labelZh: '插件',
  labelEn: 'Plugins',
  keywords: ['插件', 'mcp', '技能', '扩展', 'mcp 服务器', '斜杠命令', '钩子', 'plugins', 'skills', 'extensions', 'mcp servers', 'slash commands', 'hooks']
}, {
  id: 'wb-code',
  group: 'code',
  labelZh: 'Code',
  labelEn: 'Code',
  keywords: ['编程', '工作台', '分支前缀', '会话标记', '转录视图', '代码主题', '登录方式', '动态工作流', '多子代理', '提示词建议', '摘要', '归档', 'worktree', '工作树', '拉取请求', 'pr', '自动创建', '浏览器工具', '电脑操控', '远程控制', '云环境', 'code', 'workbench', 'branch prefix', 'session label', 'transcript view', 'dynamic workflows', 'subagents', 'prompt suggestions', 'summary', 'auto archive', 'worktree', 'pull request', 'browser tools', 'computer control', 'remote control', 'cloud environment', '保持唤醒', '唤醒', '睡眠', '文件夹', '常用文件夹', '手机', '输出风格', '无关的任务', '自动修复', '草稿', '会话协作', '浏览器扩展', 'keep awake', 'sleep', 'folders', 'output style', 'unrelated task', 'auto fix', 'draft', 'session collaboration', 'browser extension', 'phone']
}, {
  id: 'wb-desktop',
  group: 'desktop',
  labelZh: '桌面应用',
  labelEn: 'Desktop App',
  keywords: ['桌面应用', '开机启动', '托盘', '最小化', '自动更新', '数据目录', '快捷键', 'desktop', 'launch on startup', 'tray', 'minimize', 'auto update', 'data directory', 'shortcuts']
}];
