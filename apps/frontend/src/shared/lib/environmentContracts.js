import { const_M0, fn_Rn, isPlainObject, schema } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS, PERMISSION_MODES } from "@/shared/lib/deepReviewContracts.js";
import { thinking } from "@/shared/lib/engineContracts.js";
import { const_Qh } from "@/shared/lib/modelRuntime.js";
import { isGlobalShortcut } from "@/shared/lib/globalShortcutRule.js";
import { isProxyAddress } from "@/shared/lib/proxyAddress.js";
import { check } from "@/shared/lib/collabCalls.js";
import { const_Xh, const_Yk } from "@/shared/lib/collabConfig.js";
import { const_sessionCreated2, fn_C8 } from "@/shared/lib/eventContracts.js";

const const_E8 = schema.object({
  v: schema.literal(const_M0),
  id: schema.uuid(),
  sessionId: schema.uuid(),
  accountId: schema.account(),
  seq: schema.number({
    int: true,
    min: 1
  }),
  ts: schema.iso(),
  turnId: schema.nullable(schema.uuid()),
  kind: schema.string({
    min: 1
  })
});

export function fn_A8(event) {
  const error2 = const_E8(event, '$');
  if (error2) return {
    ok: false,
    error: error2,
    unknownKind: null
  };
  const value = event,
    kind = value.kind;
  if (!fn_C8(kind)) return {
    ok: false,
    error: `$.kind: unknown kind ${kind}`,
    unknownKind: kind
  };
  if (!isPlainObject(value.payload)) return {
    ok: false,
    error: '$.payload: expected object',
    unknownKind: null
  };
  const error3 = const_sessionCreated2[kind](value.payload, '$.payload');
  return error3 ? {
    ok: false,
    error: error3,
    unknownKind: null
  } : {
    ok: true,
    event
  };
}

export function fn_I8(arg) {
  return !arg || typeof arg != 'object' || Array.isArray(arg) ? false : Object.entries(arg).every(([arg2, arg3]) => {
    if (!['httpsProxy', 'httpProxy', 'noProxy', 'caFile'].includes(arg2)) return false;
    if (arg3 === null) return true;
    if (typeof arg3 != 'string' || !arg3.length || arg3.length > 2048 || /[\x00-\x1f\x7f]/.test(arg3)) return false;
    if (arg2 === 'caFile') return arg3.startsWith('/') && !arg3.startsWith('//');
    if (arg2 === 'noProxy') return /^[a-zA-Z0-9.*:,/ _\-\[\]]+$/.test(arg3);
    try {
      const uRL = new URL(arg3);
      return ['https:', 'http:'].includes(uRL.protocol) && !uRL.username && !uRL.password && !uRL.search && !uRL.hash && uRL.pathname === '/';
    } catch {
      return false;
    }
  });
}

export const const_P82 = ['machine', 'account', 'project'];

function fn_S8(arg) {
  if (!arg || arg === '@' || arg.startsWith('-') || arg.startsWith('/') || arg.endsWith('/') || arg.endsWith('.') || arg.includes('//') || arg.includes('..') || arg.includes('@{') || arg.includes('\\') || /[\x00-\x20\x7f~^:?*[]/.test(arg)) return false;
  for (const item of arg.split('/')) if (!item || item.startsWith('.') || item.endsWith('.lock')) return false;
  return true;
}

const session1a2b3cText = 'session-1a2b3c';

function fn_O82(arg) {
  return arg.length <= 100 && fn_S8(`${arg}${session1a2b3cText}`);
}

const fn_lv = arg => (arg2, arg3) => typeof arg2 == 'number' && arg.includes(arg2) ? null : `${arg3}: expected one of ${arg.join(', ')}`;

const const_D82 = ['default', 'proactive', 'concise', 'explanatory', 'learning', 'custom'];
// `style:<name>` is a style file.
const outputStyleCheck = (value, path) => const_D82.includes(value) || typeof value == 'string' && /^style:[^\x00-\x1f]{1,100}$/.test(value) ? null : `${path}: expected an output style`;

const max7 = 20000;

const const_M82 = [0, 1, 3, 7, 30];

const const_N82 = [0, 30, 60, 90, 120];

const const_F8 = ['off', 'session', 'project'];

const check2 = (arg, arg2) => typeof arg != 'string' ? `${arg2}: expected string` : fn_O82(arg) ? null : `${arg2}: not a valid git branch prefix`;

const const_t1 = ['updated', 'title', 'manual'];

export const max8 = 60;

export const max9 = 50;

const max10 = 2000;

export const const_U82 = {
  pinnedIds: [],
  unreadIds: [],
  sections: [],
  manualParents: {},
  sessionOrder: []
};

const fn_H8 = (arg, arg2) => typeof arg == 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(arg) ? null : `${arg2}: expected a section id`;

const fn_q8 = (arg, arg2) => schema.object({
  id: fn_H8,
  name: schema.string({
    min: 1,
    max: max8
  }),
  collapsed: schema.optional(schema.boolean()),
  sessionIds: schema.array(schema.uuid(), {
    max: max10
  }),
  sortBy: schema.optional(schema.oneOf(const_t1))
})(arg, arg2) || (String(arg.name).trim().length === 0 ? `${arg2}.name: must not be blank` : null);

const manualParents = (arg, arg2) => {
  if (!isPlainObject(arg)) return `${arg2}: expected object`;
  const value = Object.entries(arg);
  if (value.length > max10) return `${arg2}: too many manual parent entries`;
  for (const [item, item2] of value) {
    if (!fn_Rn(item)) return `${arg2}.${item}: expected uuid key`;
    if (!fn_Rn(item2)) return `${arg2}.${item}: expected uuid parent`;
    if (item === item2) return `${arg2}.${item}: cannot parent a session under itself`;
  }
  return null;
};

const fn_W8 = (arg, arg2) => {
  if (!isPlainObject(arg)) return `${arg2}: expected object`;
  const value = Object.entries(arg);
  if (value.length > max9 + 10) return `${arg2}: too many sort overrides`;
  for (const [item, item2] of value) {
    if (item.length < 1 || item.length > 64) return `${arg2}.${item}: invalid key`;
    if (typeof item2 != 'string' || !const_t1.includes(item2)) return `${arg2}.${item}: invalid sort mode`;
  }
  return null;
};

const check3 = schema.object({
  pinnedIds: schema.array(schema.uuid(), {
    max: max10
  }),
  unreadIds: schema.array(schema.uuid(), {
    max: max10
  }),
  sections: schema.array(fn_q8, {
    max: max9
  }),
  manualParents,
  sessionOrder: schema.array(schema.uuid(), {
    max: max10
  }),
  sortOverrides: schema.optional(fn_W8),
  projectsCollapsed: schema.optional(schema.boolean()),
  collapsedParents: schema.optional(schema.array(schema.uuid(), {
    max: max10
  }))
});

export const const_promptAdditionsEnabled = {
  'promptAdditions.enabled': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: 'Fluxgate 补充指令开关（DECISIONS 7），关掉后请求与命令行非交互模式一致'
  },
  customInstructions: {
    scope: 'account',
    default: '',
    check: schema.string({
      max: 20000
    }),
    doc: '用户自己写的自定义指令，默认空'
  },
  'defaults.model': {
    scope: 'account',
    default: null,
    check: schema.nullable(schema.string({
      min: 1,
      max: 200
    })),
    doc: '新会话默认模型（空 = 引擎默认）'
  },
  'defaults.effort': {
    scope: 'account',
    default: null,
    check: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
    doc: '新会话默认思考强度'
  },
  'defaults.collab': {
    scope: 'account',
    default: const_Qh,
    check,
    doc: '协作模式默认设置（0.6.0 B3，跟随到新会话，领导者除外）'
  },
  'defaults.permissionMode': {
    scope: 'account',
    default: 'default',
    check: schema.oneOf(PERMISSION_MODES),
    doc: '新项目默认权限模式（PERM-01 默认手动）'
  },
  'permissions.allowBypass': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '是否允许选择「跳过权限」（PERM-05，需确认风险）'
  },
  'worktree.enabledByDefault': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: 'Git 项目新会话默认独立 worktree（WT-01）'
  },
  'worktree.branchPrefix': {
    scope: 'account',
    default: 'fluxgate/',
    check: check2,
    doc: 'worktree 分支前缀（WT-04，按 Git 分支名规则校验，可为空）'
  },
  'suggestions.enabled': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '空输入框下一句建议（CHAT-10）'
  },
  'agents.progressSummaries': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '子代理进度摘要（会额外调用模型，默认关闭）'
  },
  'models.askBeforeSwitch': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '模型拒绝回答时先询问再换模型'
  },
  'defaults.fallbackModels': {
    scope: 'account',
    default: [],
    check: schema.array(schema.string({
      min: 1,
      max: 200
    }), {
      max: 3
    }),
    doc: '主模型不可用时依次改用的模型（最多 3 个，默认空）'
  },
  'transcript.viewMode': {
    scope: 'account',
    default: 'normal',
    check: schema.oneOf(['normal', 'thinking', 'verbose']),
    doc: '转录视图（CHAT-16）'
  },
  locale: {
    scope: 'account',
    default: 'zh',
    check: schema.oneOf(['zh', 'en']),
    doc: '界面语言'
  },
  'sidebar.organization': {
    scope: 'account',
    default: const_U82,
    check: check3,
    doc: '侧栏整理数据（置顶、手动未读、分区、手动顺序、手动挂靠、折叠状态）'
  },
  'onboarding.workbenchTourSeen': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '工作台新手引导已看过（0.6.2 S1：按账号存本机后端，换端口 / 清浏览器存储后不再重复弹出）'
  },
  'auth.mode': {
    scope: 'machine',
    default: 'fluxgate',
    check: schema.oneOf(const_Xh),
    doc: '当前登录方式（三入口之一）'
  },
  'worktree.root': {
    scope: 'machine',
    default: null,
    check: schema.nullable(schema.string({
      min: 1,
      max: 1000
    })),
    doc: 'worktree 存放位置（WT-03，可选其他磁盘）'
  },
  'notifications.enabled': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '系统通知（NOTIFY-01）'
  },
  'browser.keepCookies': {
    scope: 'machine',
    default: false,
    check: schema.boolean(),
    doc: '内置浏览器保留 Cookie（BROWSER-05）'
  },
  'browser.enabled': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: 'Browser tools 总开关（BROWSER-07，C3）：关闭后内置浏览器不可用、浏览器工具（预览工具、扩展工具）不向引擎注册，只能在设置里显式重开'
  },
  'browser.openLinksIn': {
    scope: 'machine',
    default: 'ask',
    check: schema.oneOf(['ask', 'builtin', 'system']),
    doc: '聊天外链打开位置（BROWSER-03，C3）：ask = 第一次问，builtin = 内置浏览器，system = 系统浏览器'
  },
  'ssh.remoteNetwork': {
    scope: 'project',
    default: {},
    check: (arg, arg2) => fn_I8(arg) ? null : arg2 + ': invalid remote tool network settings',
    doc: 'Proxy origin and remote CA bundle path for SSH tools'
  },
  'network.proxyUrl': {
    scope: 'machine',
    default: null,
    check: (value, path) => value === null || isProxyAddress(value) ? null : `${path}: expected null, "direct" or an http(s) address without a user name`,
    doc: '我们自己的代理设置（官方登录需海外网络时用）；系统代理变量一律不继承'
  },
  'webFetch.skipDomainCheck': {
    scope: 'machine',
    default: false,
    check: schema.boolean(),
    doc: 'WebFetch 不先向 api.anthropic.com 查询域名（同时不再使用 Anthropic 的屏蔽名单）'
  },
  'ui.mode': {
    scope: 'machine',
    default: 'code',
    check: schema.oneOf(['code', 'create']),
    doc: '外壳模式：code = 编程（工作台），create = 创作（DECISIONS 26，按本机记住，首次默认编程）'
  },
  'sessionTitles.enabled': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: '用小模型为会话起标题（每个会话一两次短请求）'
  },
  'sessionStatus.enabled': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: '按状态标记会话（待回复 / 待审核 / 已完成）；规则判断，不发请求'
  },
  'sessionStatus.modelAssist': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '状态标记的小模型复核（可选，默认关）：每轮结束最多 1 次小模型请求'
  },
  'hooks.enabled': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: 'Run hooks from project folders, imports and plugins'
  },
  'skills.overrides': {
    scope: 'account',
    default: {},
    check: schema.record(schema.oneOf(['on', 'name-only', 'user-invocable-only', 'off'])),
    doc: 'Which skills Claude and the / menu get'
  },
  'workflows.dynamic': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: '动态工作流程：允许 Workflow 工具；关掉后下次引擎启动时移除这些工具'
  },
  'summaries.enabled': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: '摘要和后续步骤：每轮结束显示简短总结和下一步（新会话生效）'
  },
  'unrelatedTask.mode': {
    scope: 'account',
    default: 'ask',
    check: schema.oneOf(const_Yk),
    doc: '提出与当前会话无关的任务时：问我 / 新开会话 / 在当前会话做（新会话生效）'
  },
  outputStyle: {
    scope: 'account',
    default: 'default',
    check: outputStyleCheck,
    doc: '输出风格：默认 / 解释型 / 学习型 / 自定义（新会话生效）'
  },
  'outputStyle.custom': {
    scope: 'account',
    default: '',
    check: schema.string({
      max: max7
    }),
    doc: '自定义输出风格的文字（用户自己写的内容）'
  },
  'autoArchive.afterDays': {
    scope: 'account',
    default: 0,
    check: fn_lv(const_M82),
    doc: '无活动后自动归档：0 = 从不；运行中的会话永不归档'
  },
  'wellbeing.breakReminderMinutes': {
    scope: 'account',
    default: 0,
    check: fn_lv(const_N82),
    doc: '连续使用多少分钟后提醒休息（0 = 关；只在本机计算；总指挥定默认关）'
  },
  'wellbeing.lateNightReminder': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '深夜（本机时间 22:00–05:00）使用提醒（只在本机计算；总指挥定默认关）'
  },
  'defaults.thinking': {
    scope: 'account',
    default: null,
    check: schema.nullable(thinking),
    doc: '新会话默认思考设置（ENV-13 / ENV-14，W4-MODELS-USAGE；空 = 引擎默认）'
  },
  'pr.autoCreate': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '推送后立即建 PR（W5-PR）'
  },
  'pr.createAsDraft': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '以草稿形式创建 PR（W5-PR）'
  },
  'pr.autoFix': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: '自动修复未通过的检查（W5-PR）'
  },
  'pr.autoArchive': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: 'PR 合并或关闭后自动归档（W5-PR）'
  },
  'pr.mergeStrategy': {
    scope: 'account',
    default: 'squash',
    check: schema.oneOf(['squash', 'merge', 'rebase']),
    doc: 'PR 合并方式（W5-PR）'
  },
  'orchestrator.confirmStart': {
    scope: 'account',
    default: false,
    check: schema.boolean(),
    doc: 'Confirm before starting a collaborating session'
  },
  'orchestrator.enabled': {
    scope: 'account',
    default: true,
    check: schema.boolean(),
    doc: '会话协作工具（W5-ORCH）'
  },
  'orchestrator.inboundDefault': {
    scope: 'account',
    default: 'parity',
    check: schema.oneOf(['parity', 'accept', 'hold', 'refuse']),
    doc: '收到别的会话消息时的默认处理（W5-ORCH）'
  },
  'orchestrator.maxParallelSessions': {
    scope: 'machine',
    default: 4,
    check: schema.number({
      int: true,
      min: 1,
      max: 16
    }),
    doc: '同时运行的协作会话上限（W5-ORCH）'
  },
  'computerUse.enabled': {
    scope: 'machine',
    default: false,
    check: schema.boolean(),
    doc: '电脑操控（W5-CU）'
  },
  'computerUse.unhideWhenDone': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '操控结束后恢复隐藏的窗口（W5-CU）'
  },
  'computerUse.hideOtherWindows': {
    scope: 'machine',
    default: false,
    check: schema.boolean(),
    doc: '操控时隐藏其他窗口（W5-CU）'
  },
  'computerUse.inputMode': {
    scope: 'machine',
    default: 'foreground',
    check: schema.oneOf(['foreground', 'background']),
    doc: '操控输入方式（W5-CU）'
  },
  'keepAwake.enabled': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '有会话运行时保持这台电脑唤醒（powerSaveBlocker，可关；总指挥定默认开）'
  },
  'keepAwake.schedules': {
    scope: 'machine',
    default: false,
    check: schema.boolean(),
    doc: '有启用的定时任务时也保持这台电脑唤醒（默认关）'
  },
  'appearance.codeTheme': {
    scope: 'machine',
    default: 'default',
    check: schema.string({
      min: 1,
      max: 64
    }),
    doc: '代码主题（文件 / diff / 终端视图）'
  },
  'appearance.diffColors': {
    scope: 'machine',
    default: 'default',
    check: schema.oneOf(['default', 'blue-orange']),
    doc: '增加和删除的行的颜色'
  },
  'appearance.codeFontFamily': {
    scope: 'machine',
    default: '',
    check: schema.string({
      max: 200
    }),
    doc: '代码字体（空 = 应用默认）'
  },
  'appearance.codeFontSize': {
    scope: 'machine',
    default: 14,
    check: schema.number({
      int: true,
      min: 10,
      max: 24
    }),
    doc: '代码字号'
  },
  'notifications.taskDone': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '任务完成通知（notifications.enabled 的子开关）'
  },
  'notifications.approvalNeeded': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '等待审批通知（notifications.enabled 的子开关）'
  },
  'notifications.scheduledResult': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '定时任务结果通知（W5-SCHED）'
  },
  'schedules.catchUp': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '错过的定时任务在下次启动时补跑（W5-SCHED）'
  },
  'voice.provider': {
    scope: 'machine',
    default: 'fluxgate_gateway',
    check: schema.oneOf(['fluxgate_gateway', 'windows_offline']),
    doc: '语音输入方式（W5-VOICE）'
  },
  'desktop.launchOnStartup': {
    scope: 'machine',
    default: false,
    check: schema.boolean(),
    doc: '开机启动（桌面主进程）'
  },
  'desktop.minimizeToTray': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '关闭窗口时最小化到托盘（桌面主进程）'
  },
  'desktop.globalShortcut': {
    scope: 'machine',
    default: null,
    check: (value, path) => value === null || isGlobalShortcut(value) ? null : `${path}: expected null or a combination like Ctrl+Alt+Space`,
    doc: 'Key combination that brings up a new session from every program (null: off)'
  },
  'desktop.autoUpdate': {
    scope: 'machine',
    default: true,
    check: schema.boolean(),
    doc: '自动更新（Fluxgate 更新通道，从不更新随附的 Claude Code）'
  },
  'project.defaults.lead.model': {
    scope: 'project',
    default: null,
    check: schema.nullable(schema.string({
      min: 1,
      max: 200
    })),
    doc: '项目主导会话的默认模型（W5-PROJECT-LEAD；空 = 账号默认）'
  },
  'project.defaults.lead.effort': {
    scope: 'project',
    default: null,
    check: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
    doc: '项目主导会话的默认思考强度'
  },
  'project.defaults.side.model': {
    scope: 'project',
    default: null,
    check: schema.nullable(schema.string({
      min: 1,
      max: 200
    })),
    doc: '项目协作会话的默认模型'
  },
  'project.defaults.side.effort': {
    scope: 'project',
    default: null,
    check: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
    doc: '项目协作会话的默认思考强度'
  },
  'project.defaults.permissionMode': {
    scope: 'project',
    default: null,
    check: schema.nullable(schema.literal('default', 'acceptEdits', 'plan')),
    doc: '项目新会话默认权限模式（空 = 账号默认 / 文件夹记忆）'
  },
  'project.sides.reportToLead': {
    scope: 'project',
    default: true,
    check: schema.boolean(),
    doc: '协作会话完成时向主导会话汇报（W5-PROJECT-LEAD）'
  },
  'project.notifications.mode': {
    scope: 'project',
    default: 'session',
    check: schema.oneOf(const_F8),
    doc: '项目通知方式（NOTIFY-02）：off = 不通知，session = 每个会话完成时通知，project = 按项目合并'
  }
};
