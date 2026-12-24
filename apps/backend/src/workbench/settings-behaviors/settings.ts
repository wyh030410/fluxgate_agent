// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { UNRELATED_TASK_MODES } from "../contracts/behaviors";
import { c3 } from "../contracts/common";
import { outputStyleCheck } from "../contracts/settings";
import { CUSTOM_STYLE_MAX } from "./engine-options";

function isBehaviorSettingKey(value) {
  return typeof value == "string" && Object.hasOwn(BEHAVIOR_SETTINGS, value);
}
function checkBehaviorSetting(key, value) {
  return BEHAVIOR_SETTINGS[key].check(value, key);
}
let AUTO_ARCHIVE_DAYS2, BREAK_REMINDER_MINUTES2, LATE_NIGHT_WINDOW, numberOneOf, BEHAVIOR_SETTINGS, BEHAVIOR_SETTING_KEYS, BehaviorSettings;



    AUTO_ARCHIVE_DAYS2 = [0, 1, 3, 7, 30], BREAK_REMINDER_MINUTES2 = [0, 30, 60, 90, 120], LATE_NIGHT_WINDOW = { start: "22:00", end: "05:00" }, numberOneOf = (allowed) => (value, path107) => typeof value == "number" && allowed.includes(value) ? null : `${path107}: expected one of ${allowed.join(", ")}`, BEHAVIOR_SETTINGS = {
      "sessionStatus.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "\u6309\u72B6\u6001\u6807\u8BB0\u4F1A\u8BDD\uFF08\u5F85\u56DE\u590D / \u5F85\u5BA1\u6838 / \u5DF2\u5B8C\u6210\uFF09\uFF1B\u89C4\u5219\u5224\u65AD\uFF0C\u4E0D\u53D1\u8BF7\u6C42" },
      "sessionStatus.modelAssist": { scope: "account", default: !1, check: c3.boolean(), doc: "\u72B6\u6001\u6807\u8BB0\u7684\u5C0F\u6A21\u578B\u590D\u6838\uFF08\u53EF\u9009\uFF0C\u9ED8\u8BA4\u5173\uFF09\uFF1A\u6BCF\u8F6E\u7ED3\u675F\u6700\u591A 1 \u6B21\u5C0F\u6A21\u578B\u8BF7\u6C42" },
      "workflows.dynamic": { scope: "account", default: !0, check: c3.boolean(), doc: "\u52A8\u6001\u5DE5\u4F5C\u6D41\u7A0B\uFF1A\u5141\u8BB8\u5B50\u4EE3\u7406 / Workflow \u5DE5\u5177\uFF1B\u5173\u6389\u540E\u4E0B\u6B21\u5F15\u64CE\u542F\u52A8\u65F6\u79FB\u9664\u8FD9\u4E9B\u5DE5\u5177" },
      "summaries.enabled": { scope: "account", default: !0, check: c3.boolean(), doc: "\u6458\u8981\u548C\u540E\u7EED\u6B65\u9AA4\uFF1A\u6BCF\u8F6E\u7ED3\u675F\u663E\u793A\u7B80\u77ED\u603B\u7ED3\u548C\u4E0B\u4E00\u6B65\uFF08\u65B0\u4F1A\u8BDD\u751F\u6548\uFF09" },
      "unrelatedTask.mode": { scope: "account", default: "ask", check: c3.oneOf(UNRELATED_TASK_MODES), doc: "\u63D0\u51FA\u4E0E\u5F53\u524D\u4F1A\u8BDD\u65E0\u5173\u7684\u4EFB\u52A1\u65F6\uFF1A\u95EE\u6211 / \u65B0\u5F00\u4F1A\u8BDD / \u5728\u5F53\u524D\u4F1A\u8BDD\u505A\uFF08\u65B0\u4F1A\u8BDD\u751F\u6548\uFF09" },
      outputStyle: { scope: "account", default: "default", check: outputStyleCheck, doc: "\u8F93\u51FA\u98CE\u683C\uFF1A\u9ED8\u8BA4 / \u89E3\u91CA\u578B / \u5B66\u4E60\u578B / \u81EA\u5B9A\u4E49\uFF08\u65B0\u4F1A\u8BDD\u751F\u6548\uFF09" },
      "outputStyle.custom": { scope: "account", default: "", check: c3.string({ max: CUSTOM_STYLE_MAX }), doc: "\u81EA\u5B9A\u4E49\u8F93\u51FA\u98CE\u683C\u7684\u6587\u5B57\uFF08\u7528\u6237\u81EA\u5DF1\u5199\u7684\u5185\u5BB9\uFF09" },
      "autoArchive.afterDays": { scope: "account", default: 0, check: numberOneOf(AUTO_ARCHIVE_DAYS2), doc: "\u65E0\u6D3B\u52A8\u540E\u81EA\u52A8\u5F52\u6863\uFF1A0 = \u4ECE\u4E0D\uFF1B\u8FD0\u884C\u4E2D\u7684\u4F1A\u8BDD\u6C38\u4E0D\u5F52\u6863" },
      "keepAwake.enabled": { scope: "machine", default: !0, check: c3.boolean(), doc: "\u6709\u4F1A\u8BDD\u8FD0\u884C\u65F6\u4FDD\u6301\u8FD9\u53F0\u7535\u8111\u5524\u9192\uFF08powerSaveBlocker\uFF0C\u53EF\u5173\uFF09" },
      "keepAwake.schedules": { scope: "machine", default: !1, check: c3.boolean(), doc: "While a schedule is active, keep this computer awake for it (off by default)." },
      "wellbeing.breakReminderMinutes": { scope: "account", default: 0, check: numberOneOf(BREAK_REMINDER_MINUTES2), doc: "\u8FDE\u7EED\u4F7F\u7528\u591A\u5C11\u5206\u949F\u540E\u63D0\u9192\u4F11\u606F\uFF080 = \u5173\uFF1B\u53EA\u5728\u672C\u673A\u8BA1\u7B97\uFF09" },
      "wellbeing.lateNightReminder": { scope: "account", default: !1, check: c3.boolean(), doc: "\u6DF1\u591C\uFF08\u672C\u673A\u65F6\u95F4 22:00\u201305:00\uFF09\u4F7F\u7528\u63D0\u9192\uFF08\u53EA\u5728\u672C\u673A\u8BA1\u7B97\uFF09" }
    }, BEHAVIOR_SETTING_KEYS = Object.keys(BEHAVIOR_SETTINGS);
    BehaviorSettings = class {
      constructor(store2) {
        this.store = store2;
      }
      store;
      owner(key, accountId) {
        return BEHAVIOR_SETTINGS[key].scope === "machine" ? "machine" : accountId;
      }
      get(accountId, key) {
        let def = BEHAVIOR_SETTINGS[key], v10;
        try {
          v10 = this.store.getSetting(def.scope, this.owner(key, accountId), key);
        } catch {
          v10 = void 0;
        }
        return v10 === void 0 || def.check(v10, key) ? def.default : v10;
      }
      /** All keys with defaults (for the settings page and diagnostics). */
      values(accountId) {
        let out2 = {};
        for (let key of BEHAVIOR_SETTING_KEYS) out2[key] = this.get(accountId, key);
        return out2;
      }
      /** Interim writer (until the keys are registered for `settings.set`); returns an error message or null. */
      set(accountId, key, value) {
        if (!isBehaviorSettingKey(key)) return "unknown setting";
        let err = checkBehaviorSetting(key, value);
        return err || (this.store.setSetting(BEHAVIOR_SETTINGS[key].scope, this.owner(key, accountId), key, value), null);
      }
      view(accountId) {
        let g = (k2) => this.get(accountId, k2);
        return {
          sessionStatus: { enabled: g("sessionStatus.enabled") === !0, modelAssist: g("sessionStatus.modelAssist") === !0 },
          dynamicWorkflows: g("workflows.dynamic") !== !1,
          summaries: g("summaries.enabled") === !0,
          unrelatedTask: g("unrelatedTask.mode"),
          outputStyle: { choice: g("outputStyle"), customText: String(g("outputStyle.custom") ?? "") },
          autoArchiveDays: Number(g("autoArchive.afterDays")),
          keepAwake: g("keepAwake.enabled") === !0,
          wellbeing: {
            breakMinutes: Number(g("wellbeing.breakReminderMinutes")),
            lateNight: g("wellbeing.lateNightReminder") === !0
          }
        };
      }
    };

export { AUTO_ARCHIVE_DAYS2, BEHAVIOR_SETTINGS, BEHAVIOR_SETTING_KEYS, BREAK_REMINDER_MINUTES2, BehaviorSettings, LATE_NIGHT_WINDOW, checkBehaviorSetting, isBehaviorSettingKey, numberOneOf };
