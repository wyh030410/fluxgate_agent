// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { CU_MACHINE_OWNER, initComputerUseSchema } from "./schema";
import { newUuid, nowIso } from "../contracts/common";
import { CU_ACCESS, CU_DEFAULT_SETTINGS, CU_INPUT_MODES, CU_LEVELS } from "../contracts/computer-use";

function sanitizeSettings(raw2) {
  let out2 = { ...CU_DEFAULT_SETTINGS };
  if (!raw2 || typeof raw2 != "object") return out2;
  let r = raw2;
  return typeof r.enabled == "boolean" && (out2.enabled = r.enabled), typeof r.unhideWhenDone == "boolean" && (out2.unhideWhenDone = r.unhideWhenDone), typeof r.hideOtherWindows == "boolean" && (out2.hideOtherWindows = r.hideOtherWindows), typeof r.inputMode == "string" && CU_INPUT_MODES.includes(r.inputMode) && (out2.inputMode = r.inputMode), out2;
}
function isAccess(v10) {
  return typeof v10 == "string" && CU_ACCESS.includes(v10);
}
function isLevel(v10) {
  return typeof v10 == "string" && CU_LEVELS.includes(v10);
}
let MemoryComputerUseStore, SqliteComputerUseStore;



    MemoryComputerUseStore = class {
      settings = { ...CU_DEFAULT_SETTINGS };
      rules = /* @__PURE__ */ new Map();
      hidden = [];
      constructor(init = {}) {
        init.settings && (this.settings = sanitizeSettings({ ...this.settings, ...init.settings }));
        for (let r of init.rules ?? []) this.setRule(r);
      }
      getSettings() {
        return { ...this.settings };
      }
      setSettings(patch) {
        return this.settings = sanitizeSettings({ ...this.settings, ...patch }), this.getSettings();
      }
      listRules() {
        return [...this.rules.values()].map((r) => ({ ...r })).sort((a, b) => a.appId.localeCompare(b.appId));
      }
      getRule(appId) {
        let r = this.rules.get(appId);
        return r ? { ...r } : null;
      }
      setRule(rule) {
        let stored = { ...rule, signer: rule.signer ?? null, originalName: rule.originalName ?? null, updatedAt: nowIso() };
        return this.rules.set(rule.appId, stored), { ...stored };
      }
      deleteRule(appId) {
        return this.rules.delete(appId);
      }
      getHidden() {
        return this.hidden.map((h) => ({ ...h }));
      }
      setHidden(list) {
        this.hidden = list.map((h) => ({ ...h }));
      }
    }, SqliteComputerUseStore = class {
      db;
      constructor(db3, opts = {}) {
        this.db = db3, opts.ensureSchema !== !1 && initComputerUseSchema(db3);
      }
      getState(key) {
        let row = this.db.prepare("SELECT value_json FROM workbench_computer_use_state WHERE account_id = ? AND key = ?").get(CU_MACHINE_OWNER, key);
        if (row)
          try {
            return JSON.parse(String(row.value_json));
          } catch {
            return;
          }
      }
      putState(key, value) {
        this.db.prepare(`INSERT INTO workbench_computer_use_state (id, account_id, key, value_json, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (account_id, key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`).run(newUuid(), CU_MACHINE_OWNER, key, JSON.stringify(value), nowIso());
      }
      getSettings() {
        return sanitizeSettings(this.getState("settings"));
      }
      setSettings(patch) {
        let next = sanitizeSettings({ ...this.getSettings(), ...patch });
        return this.putState("settings", next), next;
      }
      toRule(row) {
        return isAccess(row.access) ? {
          appId: String(row.app_id),
          displayName: String(row.display_name),
          exePath: row.exe_path == null ? null : String(row.exe_path),
          signer: row.signer == null ? null : String(row.signer),
          originalName: row.original_name == null ? null : String(row.original_name),
          access: row.access,
          levelOverride: isLevel(row.level_override) ? row.level_override : null,
          updatedAt: String(row.updated_at)
        } : null;
      }
      listRules() {
        return this.db.prepare("SELECT * FROM workbench_computer_use_apps WHERE account_id = ? ORDER BY app_id").all(CU_MACHINE_OWNER).map((r) => this.toRule(r)).filter((r) => r !== null);
      }
      getRule(appId) {
        let row = this.db.prepare("SELECT * FROM workbench_computer_use_apps WHERE account_id = ? AND app_id = ?").get(CU_MACHINE_OWNER, appId);
        return row ? this.toRule(row) : null;
      }
      setRule(rule) {
        let ts2 = nowIso();
        return this.db.prepare(`INSERT INTO workbench_computer_use_apps (id, account_id, app_id, display_name, exe_path, signer, original_name, access, level_override, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (account_id, app_id) DO UPDATE SET display_name = excluded.display_name, exe_path = excluded.exe_path,
        signer = excluded.signer, original_name = excluded.original_name,
        access = excluded.access, level_override = excluded.level_override, updated_at = excluded.updated_at`).run(newUuid(), CU_MACHINE_OWNER, rule.appId, rule.displayName, rule.exePath, rule.signer ?? null, rule.originalName ?? null, rule.access, rule.levelOverride, ts2), { ...rule, signer: rule.signer ?? null, originalName: rule.originalName ?? null, updatedAt: ts2 };
      }
      deleteRule(appId) {
        return this.db.prepare("DELETE FROM workbench_computer_use_apps WHERE account_id = ? AND app_id = ?").run(CU_MACHINE_OWNER, appId).changes > 0;
      }
      getHidden() {
        let raw2 = this.getState("hiddenWindows");
        return Array.isArray(raw2) ? raw2.filter((h) => !!h && typeof h == "object" && typeof h.windowId == "string").map((h) => ({ windowId: h.windowId, appId: String(h.appId ?? ""), appName: String(h.appName ?? ""), maximized: h.maximized === !0, hiddenAt: String(h.hiddenAt ?? "") })) : [];
      }
      setHidden(list) {
        this.putState("hiddenWindows", list);
      }
    };

export { MemoryComputerUseStore, SqliteComputerUseStore, isAccess, isLevel, sanitizeSettings };
