// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUTH_MODES } from "./auth";
import { UNRELATED_TASK_MODES } from "./behaviors";
import { COLLAB_ACCOUNT_DEFAULTS_CHECK, DEFAULT_COLLAB_ACCOUNT_DEFAULTS } from "./collab";
import { c3, isPlainObject5, isUuid } from "./common";
import { THINKING_SELECTION_CHECK } from "./models";
import { EFFORT_LEVELS, PERMISSION_MODES } from "./permissions";
import { validRemoteNetwork } from "./ssh-network";
import { advancedSettingsCheck } from "../settings-behaviors/advanced-settings";

/** desktop.globalShortcut: at least two modifier keys, in this order, and one key (also desktop/src/workbench/global-shortcut.ts). */
export const isGlobalShortcut = (value) => typeof value === "string" && /^(?=(?:\w+\+){2})(?:Ctrl\+)?(?:Alt\+)?(?:Shift\+)?(?:Cmd\+)?(?:[A-Z]|[0-9]|F(?:[1-9]|1[0-2])|Space)$/.test(value);
/** network.proxyUrl. No user name or password: settings are stored and exported in clear. */
function isProxyAddress(value) {
  if (value === "direct") return !0;
  if (typeof value != "string" || value.length > 500 || !/^https?:\/\/[^\s/?#@]+\/?$/i.test(value)) return !1;
  try {
    return !!new URL(value).hostname;
  } catch {
    return !1;
  }
}
function isValidGitBranchName(name40) {
  if (!name40 || name40 === "@" || name40.startsWith("-") || name40.startsWith("/") || name40.endsWith("/") || name40.endsWith(".") || name40.includes("//") || name40.includes("..") || name40.includes("@{") || name40.includes("\\") || /[\x00-\x20\x7f~^:?*[]/.test(name40)) return !1;
  for (let part of name40.split("/"))
    if (!part || part.startsWith(".") || part.endsWith(".lock")) return !1;
  return !0;
}
function isValidBranchPrefix(prefix) {
  return prefix.length <= 100 && isValidGitBranchName(`${prefix}${BRANCH_PREFIX_EXAMPLE_SUFFIX}`);
}
function sidebarOrganizationSessionIds(org) {
  let ids2 = /* @__PURE__ */ new Set();
  for (let id of org.pinnedIds) ids2.add(id);
  for (let id of org.unreadIds) ids2.add(id);
  for (let id of org.sessionOrder) ids2.add(id);
  for (let id of org.collapsedParents ?? []) ids2.add(id);
  for (let section of org.sections)
    for (let id of section.sessionIds) ids2.add(id);
  for (let [childId, parentId] of Object.entries(org.manualParents))
    ids2.add(childId), ids2.add(parentId);
  return ids2;
}
function pruneSidebarOrganizationSession(org, sessionId2) {
  let changed = !1, filterIds = (list) => {
    let next = list.filter((id) => id !== sessionId2);
    return next.length !== list.length && (changed = !0), next;
  }, pinnedIds = filterIds(org.pinnedIds), unreadIds = filterIds(org.unreadIds), sessionOrder = filterIds(org.sessionOrder), collapsedParents = org.collapsedParents ? filterIds(org.collapsedParents) : void 0, sections = org.sections.map((section) => {
    let sessionIds = filterIds(section.sessionIds);
    return sessionIds.length === section.sessionIds.length ? section : { ...section, sessionIds };
  }), manualParents = {};
  for (let [childId, parentId] of Object.entries(org.manualParents)) {
    if (childId === sessionId2 || parentId === sessionId2) {
      changed = !0;
      continue;
    }
    manualParents[childId] = parentId;
  }
  return changed ? {
    changed: !0,
    next: {
      pinnedIds,
      unreadIds,
      sections,
      manualParents,
      sessionOrder,
      ...org.sortOverrides ? { sortOverrides: org.sortOverrides } : {},
      ...org.projectsCollapsed !== void 0 ? { projectsCollapsed: org.projectsCollapsed } : {},
      ...collapsedParents !== void 0 ? { collapsedParents } : {}
    }
  } : { next: org, changed: !1 };
}
function isWorkbenchSettingKey(value) {
  return typeof value == "string" && Object.hasOwn(WORKBENCH_SETTINGS, value);
}
function settingScope(key) {
  return WORKBENCH_SETTINGS[key].scope;
}
function checkSettingValue(key, value) {
  return WORKBENCH_SETTINGS[key].check(value, key);
}
function accountSyncPayload(values2) {
  let out2 = {};
  for (let [key, value] of Object.entries(values2))
    isWorkbenchSettingKey(key) && settingScope(key) === "account" && (out2[key] = value);
  return out2;
}
const SKILL_VISIBILITIES = ["on", "name-only", "user-invocable-only", "off"];
const skillOverridesCheck = (value, path107) => c3.record(c3.oneOf(SKILL_VISIBILITIES))(value, path107) ?? (Object.keys(value).length > 1e3 || Object.keys(value).some((name) => !name || name.length > 200) ? `${path107}: too many or invalid names` : null);
/** A built-in style, the text from the settings, or `style:<name>` for a style file. */
const outputStyleCheck = (value, path107) => typeof value == "string" && (OUTPUT_STYLE_CHOICES.includes(value) || /^style:[^\x00-\x1f]{1,100}$/.test(value)) ? null : `${path107}: expected an output style`;
let SETTING_SCOPES, BRANCH_PREFIX_EXAMPLE_SUFFIX, numberIn, OUTPUT_STYLE_CHOICES, OUTPUT_STYLE_CUSTOM_MAX, AUTO_ARCHIVE_DAYS, BREAK_REMINDER_MINUTES, PROJECT_NOTIFICATION_MODES, branchPrefixCheck, SIDEBAR_SORT_MODES, SIDEBAR_SECTION_NAME_MAX, SIDEBAR_SECTIONS_MAX, SIDEBAR_LIST_MAX, EMPTY_SIDEBAR_ORGANIZATION, sidebarSectionIdCheck, sidebarSectionCheck, manualParentsCheck, sortOverridesCheck, SIDEBAR_ORGANIZATION_CHECK, WORKBENCH_SETTINGS, WORKBENCH_SETTING_KEYS;







    SETTING_SCOPES = ["machine", "account", "project"];
    BRANCH_PREFIX_EXAMPLE_SUFFIX = "session-1a2b3c";
    numberIn = (values2) => (value, path107) => typeof value == "number" && values2.includes(value) ? null : `${path107}: expected one of ${values2.join(", ")}`, OUTPUT_STYLE_CHOICES = ["default", "proactive", "concise", "explanatory", "learning", "custom"], OUTPUT_STYLE_CUSTOM_MAX = 2e4, AUTO_ARCHIVE_DAYS = [0, 1, 3, 7, 30], BREAK_REMINDER_MINUTES = [0, 30, 60, 90, 120], PROJECT_NOTIFICATION_MODES = ["off", "session", "project"], branchPrefixCheck = (value, path107) => typeof value != "string" ? `${path107}: expected string` : isValidBranchPrefix(value) ? null : `${path107}: not a valid git branch prefix`, SIDEBAR_SORT_MODES = ["updated", "title", "manual"], SIDEBAR_SECTION_NAME_MAX = 60, SIDEBAR_SECTIONS_MAX = 50, SIDEBAR_LIST_MAX = 2e3, EMPTY_SIDEBAR_ORGANIZATION = {
      pinnedIds: [],
      unreadIds: [],
      sections: [],
      manualParents: {},
      sessionOrder: []
    }, sidebarSectionIdCheck = (value, path107) => typeof value == "string" && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? null : `${path107}: expected a section id`, sidebarSectionCheck = (value, path107) => {
      let err = c3.object({
        id: sidebarSectionIdCheck,
        name: c3.string({ min: 1, max: SIDEBAR_SECTION_NAME_MAX }),
        collapsed: c3.optional(c3.boolean()),
        sessionIds: c3.array(c3.uuid(), { max: SIDEBAR_LIST_MAX }),
        sortBy: c3.optional(c3.oneOf(SIDEBAR_SORT_MODES))
      })(value, path107);
      return err || (String(value.name).trim().length === 0 ? `${path107}.name: must not be blank` : null);
    }, manualParentsCheck = (value, path107) => {
      if (!isPlainObject5(value)) return `${path107}: expected object`;
      let entries = Object.entries(value);
      if (entries.length > SIDEBAR_LIST_MAX) return `${path107}: too many manual parent entries`;
      for (let [childId, parentId] of entries) {
        if (!isUuid(childId)) return `${path107}.${childId}: expected uuid key`;
        if (!isUuid(parentId)) return `${path107}.${childId}: expected uuid parent`;
        if (childId === parentId) return `${path107}.${childId}: cannot parent a session under itself`;
      }
      return null;
    }, sortOverridesCheck = (value, path107) => {
      if (!isPlainObject5(value)) return `${path107}: expected object`;
      let entries = Object.entries(value);
      if (entries.length > SIDEBAR_SECTIONS_MAX + 10) return `${path107}: too many sort overrides`;
      for (let [k2, v10] of entries) {
        if (k2.length < 1 || k2.length > 64) return `${path107}.${k2}: invalid key`;
        if (typeof v10 != "string" || !SIDEBAR_SORT_MODES.includes(v10)) return `${path107}.${k2}: invalid sort mode`;
      }
      return null;
    }, SIDEBAR_ORGANIZATION_CHECK = c3.object({
      pinnedIds: c3.array(c3.uuid(), { max: SIDEBAR_LIST_MAX }),
      unreadIds: c3.array(c3.uuid(), { max: SIDEBAR_LIST_MAX }),
      sections: c3.array(sidebarSectionCheck, { max: SIDEBAR_SECTIONS_MAX }),
      manualParents: manualParentsCheck,
      sessionOrder: c3.array(c3.uuid(), { max: SIDEBAR_LIST_MAX }),
      sortOverrides: c3.optional(sortOverridesCheck),
      projectsCollapsed: c3.optional(c3.boolean()),
      collapsedParents: c3.optional(c3.array(c3.uuid(), { max: SIDEBAR_LIST_MAX }))
    });
    WORKBENCH_SETTINGS = {
      // account scope: preferences
      "promptAdditions.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "Fluxgate \u8865\u5145\u6307\u4EE4\u5F00\u5173\uFF08DECISIONS 7\uFF09\uFF0C\u5173\u6389\u540E\u8BF7\u6C42\u4E0E\u547D\u4EE4\u884C\u975E\u4EA4\u4E92\u6A21\u5F0F\u4E00\u81F4" },
      customInstructions: { scope: "account", default: "", check: c3.string({ max: 2e4 }), doc: "\u7528\u6237\u81EA\u5DF1\u5199\u7684\u81EA\u5B9A\u4E49\u6307\u4EE4\uFF0C\u9ED8\u8BA4\u7A7A" },
      "defaults.model": { scope: "account", default: null, check: c3.nullable(c3.string({ min: 1, max: 200 })), doc: "\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u6A21\u578B\uFF08\u7A7A = \u5F15\u64CE\u9ED8\u8BA4\uFF09" },
      "defaults.effort": { scope: "account", default: null, check: c3.nullable(c3.oneOf(EFFORT_LEVELS)), doc: "\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u601D\u8003\u5F3A\u5EA6" },
      "defaults.collab": { scope: "account", default: DEFAULT_COLLAB_ACCOUNT_DEFAULTS, check: COLLAB_ACCOUNT_DEFAULTS_CHECK, doc: "\u534F\u4F5C\u6A21\u5F0F\u9ED8\u8BA4\u8BBE\u7F6E\uFF080.6.0 B3\uFF0C\u8DDF\u968F\u5230\u65B0\u4F1A\u8BDD\uFF0C\u9886\u5BFC\u8005\u9664\u5916\uFF09" },
      "defaults.permissionMode": { scope: "account", default: "default", check: c3.oneOf(PERMISSION_MODES), doc: "\u65B0\u9879\u76EE\u9ED8\u8BA4\u6743\u9650\u6A21\u5F0F\uFF08PERM-01 \u9ED8\u8BA4\u624B\u52A8\uFF09" },
      "permissions.allowBypass": { scope: "account", default: !1, check: c3.boolean(), doc: "\u662F\u5426\u5141\u8BB8\u9009\u62E9\u300C\u8DF3\u8FC7\u6743\u9650\u300D\uFF08PERM-05\uFF0C\u9700\u786E\u8BA4\u98CE\u9669\uFF09" },
      "worktree.enabledByDefault": { scope: "account", default: !1, check: c3.boolean(), doc: "Git \u9879\u76EE\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u72EC\u7ACB worktree\uFF08WT-01\uFF09" },
      "worktree.branchPrefix": { scope: "account", default: "fluxgate/", check: branchPrefixCheck, doc: "worktree \u5206\u652F\u524D\u7F00\uFF08WT-04\uFF0C\u6309 Git \u5206\u652F\u540D\u89C4\u5219\u6821\u9A8C\uFF0C\u53EF\u4E3A\u7A7A\uFF09" },
      // 0.6.4: off unless the user turned it on. Each suggestion is one more model request on the user's
      // key, billed like the turn itself. An account that never chose has no row and reads this default;
      // an explicit true / false row written by an earlier version is the user's choice and is kept.
      "suggestions.enabled": { scope: "account", default: !1, check: c3.boolean(), doc: "\u7A7A\u8F93\u5165\u6846\u4E0B\u4E00\u53E5\u5EFA\u8BAE\uFF08CHAT-10\uFF0C\u4F1A\u989D\u5916\u8C03\u7528\u6A21\u578B\uFF0C\u9ED8\u8BA4\u5173\u95ED\uFF09" },
      // Off by default like the suggestions: every running agent asks the model for a line now and then.
      "agents.progressSummaries": { scope: "account", default: !1, check: c3.boolean(), doc: "\u5B50\u4EE3\u7406\u8FDB\u5EA6\u6458\u8981\uFF08\u4F1A\u989D\u5916\u8C03\u7528\u6A21\u578B\uFF0C\u9ED8\u8BA4\u5173\u95ED\uFF09" },
      // Off: the engine switches to another model by itself when the chosen one declines a message, and says so.
      "models.askBeforeSwitch": { scope: "account", default: !1, check: c3.boolean(), doc: "模型拒绝回答时先询问再换模型" },
      "defaults.fallbackModels": { scope: "account", default: [], check: c3.array(c3.string({ min: 1, max: 200 }), { max: 3 }), doc: "\u4E3B\u6A21\u578B\u4E0D\u53EF\u7528\u65F6\u4F9D\u6B21\u6539\u7528\u7684\u6A21\u578B\uFF08\u6700\u591A 3 \u4E2A\uFF0C\u53EA\u80FD\u662F\u8D26\u53F7\u91CC\u6709\u7684\uFF0C\u9ED8\u8BA4\u7A7A\uFF09" },
      // One short request to a small model per session, billed like any other.
      "sessionTitles.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "\u7528\u5C0F\u6A21\u578B\u4E3A\u4F1A\u8BDD\u8D77\u6807\u9898\uFF08\u6BCF\u4E2A\u4F1A\u8BDD\u4E00\u4E24\u6B21\u77ED\u8BF7\u6C42\uFF09" },
      "transcript.viewMode": { scope: "account", default: "normal", check: c3.oneOf(["normal", "thinking", "verbose"]), doc: "\u8F6C\u5F55\u89C6\u56FE\uFF08CHAT-16\uFF09" },
      locale: { scope: "account", default: "zh", check: c3.oneOf(["zh", "en"]), doc: "\u754C\u9762\u8BED\u8A00" },
      "sidebar.organization": { scope: "account", default: EMPTY_SIDEBAR_ORGANIZATION, check: SIDEBAR_ORGANIZATION_CHECK, doc: "\u4FA7\u680F\u6574\u7406\u6570\u636E\uFF08\u7F6E\u9876\u3001\u624B\u52A8\u672A\u8BFB\u3001\u5206\u533A\u3001\u624B\u52A8\u987A\u5E8F\u3001\u624B\u52A8\u6302\u9760\u3001\u6298\u53E0\u72B6\u6001\uFF09" },
      "onboarding.workbenchTourSeen": { scope: "account", default: !1, check: c3.boolean(), doc: "\u5DE5\u4F5C\u53F0\u65B0\u624B\u5F15\u5BFC\u5DF2\u770B\u8FC7\uFF080.6.2 S1\uFF1A\u6309\u8D26\u53F7\u5B58\u672C\u673A\u540E\u7AEF\uFF0C\u6362\u7AEF\u53E3 / \u6E05\u6D4F\u89C8\u5668\u5B58\u50A8\u540E\u4E0D\u518D\u91CD\u590D\u5F39\u51FA\uFF09" },
      // machine scope: paths, environment, sign-in
      "auth.mode": { scope: "machine", default: "fluxgate", check: c3.oneOf(AUTH_MODES), doc: "\u5F53\u524D\u767B\u5F55\u65B9\u5F0F\uFF08\u4E09\u5165\u53E3\u4E4B\u4E00\uFF09" },
      "worktree.root": { scope: "machine", default: null, check: c3.nullable(c3.string({ min: 1, max: 1e3 })), doc: "worktree \u5B58\u653E\u4F4D\u7F6E\uFF08WT-03\uFF0C\u53EF\u9009\u5176\u4ED6\u78C1\u76D8\uFF09" },
      "notifications.enabled": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u7CFB\u7EDF\u901A\u77E5\uFF08NOTIFY-01\uFF09" },
      "browser.keepCookies": { scope: "machine", default: !1, check: c3.boolean(), doc: "\u5185\u7F6E\u6D4F\u89C8\u5668\u4FDD\u7559 Cookie\uFF08BROWSER-05\uFF09" },
      "browser.enabled": { scope: "machine", default: !0, check: c3.boolean(), doc: "Browser tools \u603B\u5F00\u5173\uFF08BROWSER-07\uFF0CC3\uFF09\uFF1A\u5173\u95ED\u540E\u5185\u7F6E\u6D4F\u89C8\u5668\u4E0D\u53EF\u7528\u3001\u6D4F\u89C8\u5668\u5DE5\u5177\uFF08\u9884\u89C8\u5DE5\u5177\u3001\u6269\u5C55\u5DE5\u5177\uFF09\u4E0D\u5411\u5F15\u64CE\u6CE8\u518C\uFF0C\u53EA\u80FD\u5728\u8BBE\u7F6E\u91CC\u663E\u5F0F\u91CD\u5F00" },
      "browser.openLinksIn": { scope: "machine", default: "ask", check: c3.oneOf(["ask", "builtin", "system"]), doc: "\u804A\u5929\u5916\u94FE\u6253\u5F00\u4F4D\u7F6E\uFF08BROWSER-03\uFF0CC3\uFF09\uFF1Aask = \u7B2C\u4E00\u6B21\u95EE\uFF0Cbuiltin = \u5185\u7F6E\u6D4F\u89C8\u5668\uFF0Csystem = \u7CFB\u7EDF\u6D4F\u89C8\u5668" },
      "ssh.remoteNetwork": { scope: "project", default: {}, check: (v10, path107) => validRemoteNetwork(v10) ? null : path107 + ": invalid remote tool network settings", doc: "Proxy origin and remote CA bundle path for SSH tools" },
      "network.proxyUrl": { scope: "machine", default: null, check: (v10, path107) => v10 === null || isProxyAddress(v10) ? null : path107 + ": expected null, \"direct\" or an http(s) address without a user name", doc: "\u6211\u4EEC\u81EA\u5DF1\u7684\u4EE3\u7406\u8BBE\u7F6E\uFF08\u5B98\u65B9\u767B\u5F55\u9700\u6D77\u5916\u7F51\u7EDC\u65F6\u7528\uFF09\uFF1B\u7CFB\u7EDF\u4EE3\u7406\u53D8\u91CF\u4E00\u5F8B\u4E0D\u7EE7\u627F" },
      "webFetch.skipDomainCheck": { scope: "machine", default: !1, check: c3.boolean(), doc: "WebFetch without asking api.anthropic.com about the host name first; this also removes Anthropic's list of blocked sites" },
      "ui.mode": { scope: "machine", default: "code", check: c3.oneOf(["code", "create"]), doc: "\u5916\u58F3\u6A21\u5F0F\uFF1Acode = \u7F16\u7A0B\uFF08\u5DE5\u4F5C\u53F0\uFF09\uFF0Ccreate = \u521B\u4F5C\uFF08DECISIONS 26\uFF0C\u6309\u672C\u673A\u8BB0\u4F4F\uFF0C\u9996\u6B21\u9ED8\u8BA4\u7F16\u7A0B\uFF09" },
      // ── C4 (W4-INTEG-BE): the settings key table of W4-SETTINGS-BEHAVIOR (single owner of key names) ──
      // account: session behaviour (W4-SETTINGS-BEHAVIOR)
      "sessionStatus.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "\u6309\u72B6\u6001\u6807\u8BB0\u4F1A\u8BDD\uFF08\u5F85\u56DE\u590D / \u5F85\u5BA1\u6838 / \u5DF2\u5B8C\u6210\uFF09\uFF1B\u89C4\u5219\u5224\u65AD\uFF0C\u4E0D\u53D1\u8BF7\u6C42" },
      "sessionStatus.modelAssist": { scope: "account", default: !1, check: c3.boolean(), doc: "\u72B6\u6001\u6807\u8BB0\u7684\u5C0F\u6A21\u578B\u590D\u6838\uFF08\u53EF\u9009\uFF0C\u9ED8\u8BA4\u5173\uFF09\uFF1A\u6BCF\u8F6E\u7ED3\u675F\u6700\u591A 1 \u6B21\u5C0F\u6A21\u578B\u8BF7\u6C42" },
      "hooks.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "Run hooks from project folders, imports and plugins" },
      "skills.overrides": { scope: "account", default: {}, check: skillOverridesCheck, doc: "Which skills Claude and the / menu get: name -> on / name-only / user-invocable-only / off (the skillOverrides setting of Claude Code)" },
      "engine.advanced": { scope: "account", default: {}, check: advancedSettingsCheck, doc: "Harmless keys of Claude Code's settings.json (settings-behaviors/advanced-settings.ts)" },
      "workflows.dynamic": { scope: "account", default: !0, check: c3.boolean(), doc: "\u52A8\u6001\u5DE5\u4F5C\u6D41\u7A0B\uFF1A\u5141\u8BB8Workflow \u5DE5\u5177\uFF1B\u5173\u6389\u540E\u4E0B\u6B21\u5F15\u64CE\u542F\u52A8\u65F6\u79FB\u9664\u8FD9\u4E9B\u5DE5\u5177" },
      "summaries.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "\u6458\u8981\u548C\u540E\u7EED\u6B65\u9AA4\uFF1A\u6BCF\u8F6E\u7ED3\u675F\u663E\u793A\u7B80\u77ED\u603B\u7ED3\u548C\u4E0B\u4E00\u6B65\uFF08\u65B0\u4F1A\u8BDD\u751F\u6548\uFF09" },
      "unrelatedTask.mode": { scope: "account", default: "ask", check: c3.oneOf(UNRELATED_TASK_MODES), doc: "\u63D0\u51FA\u4E0E\u5F53\u524D\u4F1A\u8BDD\u65E0\u5173\u7684\u4EFB\u52A1\u65F6\uFF1A\u95EE\u6211 / \u65B0\u5F00\u4F1A\u8BDD / \u5728\u5F53\u524D\u4F1A\u8BDD\u505A\uFF08\u65B0\u4F1A\u8BDD\u751F\u6548\uFF09" },
      outputStyle: { scope: "account", default: "default", check: outputStyleCheck, doc: "\u8F93\u51FA\u98CE\u683C\uFF1A\u9ED8\u8BA4 / \u89E3\u91CA\u578B / \u5B66\u4E60\u578B / \u81EA\u5B9A\u4E49\uFF08\u65B0\u4F1A\u8BDD\u751F\u6548\uFF09" },
      "outputStyle.custom": { scope: "account", default: "", check: c3.string({ max: OUTPUT_STYLE_CUSTOM_MAX }), doc: "\u81EA\u5B9A\u4E49\u8F93\u51FA\u98CE\u683C\u7684\u6587\u5B57\uFF08\u7528\u6237\u81EA\u5DF1\u5199\u7684\u5185\u5BB9\uFF09" },
      "autoArchive.afterDays": { scope: "account", default: 0, check: numberIn(AUTO_ARCHIVE_DAYS), doc: "\u65E0\u6D3B\u52A8\u540E\u81EA\u52A8\u5F52\u6863\uFF1A0 = \u4ECE\u4E0D\uFF1B\u8FD0\u884C\u4E2D\u7684\u4F1A\u8BDD\u6C38\u4E0D\u5F52\u6863" },
      "wellbeing.breakReminderMinutes": { scope: "account", default: 0, check: numberIn(BREAK_REMINDER_MINUTES), doc: "\u8FDE\u7EED\u4F7F\u7528\u591A\u5C11\u5206\u949F\u540E\u63D0\u9192\u4F11\u606F\uFF080 = \u5173\uFF1B\u53EA\u5728\u672C\u673A\u8BA1\u7B97\uFF1B\u603B\u6307\u6325\u5B9A\u9ED8\u8BA4\u5173\uFF09" },
      "wellbeing.lateNightReminder": { scope: "account", default: !1, check: c3.boolean(), doc: "\u6DF1\u591C\uFF08\u672C\u673A\u65F6\u95F4 22:00\u201305:00\uFF09\u4F7F\u7528\u63D0\u9192\uFF08\u53EA\u5728\u672C\u673A\u8BA1\u7B97\uFF1B\u603B\u6307\u6325\u5B9A\u9ED8\u8BA4\u5173\uFF09" },
      "defaults.thinking": { scope: "account", default: null, check: c3.nullable(THINKING_SELECTION_CHECK), doc: "\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u601D\u8003\u8BBE\u7F6E\uFF08ENV-13 / ENV-14\uFF0CW4-MODELS-USAGE\uFF1B\u7A7A = \u5F15\u64CE\u9ED8\u8BA4\uFF09" },
      // account: pull requests (W5-PR keys from the key table; W5-INTEG must not add them again)
      "pr.autoCreate": { scope: "account", default: !1, check: c3.boolean(), doc: "\u63A8\u9001\u540E\u7ACB\u5373\u5EFA PR\uFF08W5-PR\uFF09" },
      "pr.createAsDraft": { scope: "account", default: !1, check: c3.boolean(), doc: "\u4EE5\u8349\u7A3F\u5F62\u5F0F\u521B\u5EFA PR\uFF08W5-PR\uFF09" },
      "pr.autoFix": { scope: "account", default: !1, check: c3.boolean(), doc: "\u81EA\u52A8\u4FEE\u590D\u672A\u901A\u8FC7\u7684\u68C0\u67E5\uFF08W5-PR\uFF09" },
      "pr.autoArchive": { scope: "account", default: !1, check: c3.boolean(), doc: "PR \u5408\u5E76\u6216\u5173\u95ED\u540E\u81EA\u52A8\u5F52\u6863\uFF08W5-PR\uFF09" },
      "pr.mergeStrategy": { scope: "account", default: "squash", check: c3.oneOf(["squash", "merge", "rebase"]), doc: "PR \u5408\u5E76\u65B9\u5F0F\uFF08W5-PR\uFF09" },
      // account: orchestration (W5-ORCH keys; W5-INTEG must not add them again)
      "orchestrator.confirmStart": { scope: "account", default: !1, check: c3.boolean(), doc: "Confirm before starting a collaborating session" },
      "orchestrator.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "\u4F1A\u8BDD\u534F\u4F5C\u5DE5\u5177\uFF08W5-ORCH\uFF09" },
      "orchestrator.inboundDefault": { scope: "account", default: "parity", check: c3.oneOf(["parity", "accept", "hold", "refuse"]), doc: "\u6536\u5230\u522B\u7684\u4F1A\u8BDD\u6D88\u606F\u65F6\u7684\u9ED8\u8BA4\u5904\u7406\uFF08W5-ORCH\uFF09" },
      // machine
      "orchestrator.maxParallelSessions": { scope: "machine", default: 4, check: c3.number({ int: !0, min: 1, max: 16 }), doc: "\u540C\u65F6\u8FD0\u884C\u7684\u534F\u4F5C\u4F1A\u8BDD\u4E0A\u9650\uFF08W5-ORCH\uFF09" },
      "computerUse.enabled": { scope: "machine", default: !1, check: c3.boolean(), doc: "\u7535\u8111\u64CD\u63A7\uFF08W5-CU\uFF09" },
      "computerUse.unhideWhenDone": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u64CD\u63A7\u7ED3\u675F\u540E\u6062\u590D\u9690\u85CF\u7684\u7A97\u53E3\uFF08W5-CU\uFF09" },
      "computerUse.hideOtherWindows": { scope: "machine", default: !1, check: c3.boolean(), doc: "\u64CD\u63A7\u65F6\u9690\u85CF\u5176\u4ED6\u7A97\u53E3\uFF08W5-CU\uFF09" },
      "computerUse.inputMode": { scope: "machine", default: "foreground", check: c3.oneOf(["foreground", "background"]), doc: "\u64CD\u63A7\u8F93\u5165\u65B9\u5F0F\uFF08W5-CU\uFF09" },
      "keepAwake.enabled": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u6709\u4F1A\u8BDD\u8FD0\u884C\u65F6\u4FDD\u6301\u8FD9\u53F0\u7535\u8111\u5524\u9192\uFF08powerSaveBlocker\uFF0C\u53EF\u5173\uFF1B\u603B\u6307\u6325\u5B9A\u9ED8\u8BA4\u5F00\uFF09" },
      "keepAwake.schedules": { scope: "machine", default: !1, check: c3.boolean(), doc: "While a schedule is active, keep this computer awake for it (off by default)." },
      "appearance.codeTheme": { scope: "machine", default: "default", check: c3.string({ min: 1, max: 64 }), doc: "\u4EE3\u7801\u4E3B\u9898\uFF08\u6587\u4EF6 / diff / \u7EC8\u7AEF\u89C6\u56FE\uFF09" },
      "appearance.diffColors": { scope: "machine", default: "default", check: c3.oneOf(["default", "blue-orange"]), doc: "Colours of added and removed lines: green and red, or blue and orange." },
      "appearance.codeFontFamily": { scope: "machine", default: "", check: c3.string({ max: 200 }), doc: "\u4EE3\u7801\u5B57\u4F53\uFF08\u7A7A = \u5E94\u7528\u9ED8\u8BA4\uFF09" },
      "appearance.codeFontSize": { scope: "machine", default: 14, check: c3.number({ int: !0, min: 10, max: 24 }), doc: "\u4EE3\u7801\u5B57\u53F7" },
      "notifications.taskDone": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u4EFB\u52A1\u5B8C\u6210\u901A\u77E5\uFF08notifications.enabled \u7684\u5B50\u5F00\u5173\uFF09" },
      "notifications.approvalNeeded": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u7B49\u5F85\u5BA1\u6279\u901A\u77E5\uFF08notifications.enabled \u7684\u5B50\u5F00\u5173\uFF09" },
      "notifications.scheduledResult": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u5B9A\u65F6\u4EFB\u52A1\u7ED3\u679C\u901A\u77E5\uFF08W5-SCHED\uFF09" },
      "schedules.catchUp": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u9519\u8FC7\u7684\u5B9A\u65F6\u4EFB\u52A1\u5728\u4E0B\u6B21\u542F\u52A8\u65F6\u8865\u8DD1\uFF08W5-SCHED\uFF09" },
      "voice.provider": { scope: "machine", default: "fluxgate_gateway", check: c3.oneOf(["fluxgate_gateway", "windows_offline"]), doc: "\u8BED\u97F3\u8F93\u5165\u65B9\u5F0F\uFF08W5-VOICE\uFF09" },
      "desktop.launchOnStartup": { scope: "machine", default: !1, check: c3.boolean(), doc: "\u5F00\u673A\u542F\u52A8\uFF08\u684C\u9762\u4E3B\u8FDB\u7A0B\uFF09" },
      "desktop.minimizeToTray": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u5173\u95ED\u7A97\u53E3\u65F6\u6700\u5C0F\u5316\u5230\u6258\u76D8\uFF08\u684C\u9762\u4E3B\u8FDB\u7A0B\uFF09" },
      "desktop.globalShortcut": { scope: "machine", default: null, check: (v10, path107) => v10 === null || isGlobalShortcut(v10) ? null : path107 + ": expected null or a combination like Ctrl+Alt+Space", doc: "Key combination that brings up a new session from every program (null: off)" },
      "desktop.autoUpdate": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u81EA\u52A8\u66F4\u65B0\uFF08Fluxgate \u66F4\u65B0\u901A\u9053\uFF0C\u4ECE\u4E0D\u66F4\u65B0\u968F\u9644\u7684 Claude Code\uFF09" },
      // project (C4): W5-PROJECT-LEAD keys + per-project notifications
      "project.defaults.lead.model": { scope: "project", default: null, check: c3.nullable(c3.string({ min: 1, max: 200 })), doc: "\u9879\u76EE\u4E3B\u5BFC\u4F1A\u8BDD\u7684\u9ED8\u8BA4\u6A21\u578B\uFF08W5-PROJECT-LEAD\uFF1B\u7A7A = \u8D26\u53F7\u9ED8\u8BA4\uFF09" },
      "project.defaults.lead.effort": { scope: "project", default: null, check: c3.nullable(c3.oneOf(EFFORT_LEVELS)), doc: "\u9879\u76EE\u4E3B\u5BFC\u4F1A\u8BDD\u7684\u9ED8\u8BA4\u601D\u8003\u5F3A\u5EA6" },
      "project.defaults.side.model": { scope: "project", default: null, check: c3.nullable(c3.string({ min: 1, max: 200 })), doc: "\u9879\u76EE\u534F\u4F5C\u4F1A\u8BDD\u7684\u9ED8\u8BA4\u6A21\u578B" },
      "project.defaults.side.effort": { scope: "project", default: null, check: c3.nullable(c3.oneOf(EFFORT_LEVELS)), doc: "\u9879\u76EE\u534F\u4F5C\u4F1A\u8BDD\u7684\u9ED8\u8BA4\u601D\u8003\u5F3A\u5EA6" },
      "project.defaults.permissionMode": { scope: "project", default: null, check: c3.nullable(c3.literal("default", "acceptEdits", "plan")), doc: "\u9879\u76EE\u65B0\u4F1A\u8BDD\u9ED8\u8BA4\u6743\u9650\u6A21\u5F0F\uFF08\u7A7A = \u8D26\u53F7\u9ED8\u8BA4 / \u6587\u4EF6\u5939\u8BB0\u5FC6\uFF09" },
      "project.sides.reportToLead": { scope: "project", default: !0, check: c3.boolean(), doc: "\u534F\u4F5C\u4F1A\u8BDD\u5B8C\u6210\u65F6\u5411\u4E3B\u5BFC\u4F1A\u8BDD\u6C47\u62A5\uFF08W5-PROJECT-LEAD\uFF09" },
      "project.notifications.mode": { scope: "project", default: "session", check: c3.oneOf(PROJECT_NOTIFICATION_MODES), doc: "\u9879\u76EE\u901A\u77E5\u65B9\u5F0F\uFF08NOTIFY-02\uFF09\uFF1Aoff = \u4E0D\u901A\u77E5\uFF0Csession = \u6BCF\u4E2A\u4F1A\u8BDD\u5B8C\u6210\u65F6\u901A\u77E5\uFF0Cproject = \u6309\u9879\u76EE\u5408\u5E76" }
    }, WORKBENCH_SETTING_KEYS = Object.keys(WORKBENCH_SETTINGS);

export { SKILL_VISIBILITIES, outputStyleCheck, AUTO_ARCHIVE_DAYS, BRANCH_PREFIX_EXAMPLE_SUFFIX, BREAK_REMINDER_MINUTES, EMPTY_SIDEBAR_ORGANIZATION, OUTPUT_STYLE_CHOICES, OUTPUT_STYLE_CUSTOM_MAX, PROJECT_NOTIFICATION_MODES, SETTING_SCOPES, SIDEBAR_LIST_MAX, SIDEBAR_ORGANIZATION_CHECK, SIDEBAR_SECTIONS_MAX, SIDEBAR_SECTION_NAME_MAX, SIDEBAR_SORT_MODES, WORKBENCH_SETTINGS, WORKBENCH_SETTING_KEYS, accountSyncPayload, branchPrefixCheck, checkSettingValue, isValidBranchPrefix, isValidGitBranchName, isWorkbenchSettingKey, manualParentsCheck, numberIn, pruneSidebarOrganizationSession, settingScope, sidebarOrganizationSessionIds, sidebarSectionCheck, sidebarSectionIdCheck, sortOverridesCheck };
