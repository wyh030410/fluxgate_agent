// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isAccountId, nowIso } from "../contracts/common";
import { EFFORT_LEVELS, PERMISSION_MODES } from "../contracts/permissions";
import { WORKBENCH_SETTINGS } from "../contracts/settings";
import { WorkbenchError } from "../errors";

function emptyDefaults(projectId) {
  return { projectId, lead: { model: null, effort: null }, side: { model: null, effort: null }, permissionMode: null, reportToLead: !0, updatedAt: null };
}
function isEffort2(v10) {
  return typeof v10 == "string" && EFFORT_LEVELS.includes(v10);
}
function isMode(v10) {
  return typeof v10 == "string" && PERMISSION_MODES.includes(v10);
}
function modelValue(v10, path107) {
  if (v10 === null) return null;
  if (typeof v10 != "string" || v10.trim().length === 0 || v10.length > 200) throw new WorkbenchError("INVALID_COMMAND", `${path107}: expected a model id (1..200 characters) or null`);
  return v10.trim();
}
function effortValue(v10, path107) {
  if (v10 === null) return null;
  if (!isEffort2(v10)) throw new WorkbenchError("INVALID_COMMAND", `${path107}: expected one of ${EFFORT_LEVELS.join(", ")} or null`);
  return v10;
}
function checkPatch(raw2) {
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2)) throw new WorkbenchError("INVALID_COMMAND", "defaults must be an object");
  let r = raw2, out2 = {};
  for (let key of Object.keys(r))
    if (!["lead", "side", "permissionMode", "reportToLead"].includes(key)) throw new WorkbenchError("INVALID_COMMAND", `unknown project default ${key}`);
  for (let role2 of ["lead", "side"]) {
    let v10 = r[role2];
    if (v10 === void 0) continue;
    if (!v10 || typeof v10 != "object" || Array.isArray(v10)) throw new WorkbenchError("INVALID_COMMAND", `${role2} must be an object`);
    let choice3 = {}, c10 = v10;
    for (let key of Object.keys(c10)) if (key !== "model" && key !== "effort") throw new WorkbenchError("INVALID_COMMAND", `unknown field ${role2}.${key}`);
    c10.model !== void 0 && (choice3.model = modelValue(c10.model, `${role2}.model`)), c10.effort !== void 0 && (choice3.effort = effortValue(c10.effort, `${role2}.effort`)), out2[role2] = choice3;
  }
  if (r.permissionMode !== void 0) {
    if (r.permissionMode !== null && !isMode(r.permissionMode)) throw new WorkbenchError("INVALID_COMMAND", "permissionMode: unknown mode");
    if (r.permissionMode !== null && !PROJECT_DEFAULT_MODES.includes(r.permissionMode))
      throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "a project cannot default to a mode without permission prompts", { hint: "mode_not_default" });
    out2.permissionMode = r.permissionMode;
  }
  if (r.reportToLead !== void 0) {
    if (typeof r.reportToLead != "boolean") throw new WorkbenchError("INVALID_COMMAND", "reportToLead must be a boolean");
    out2.reportToLead = r.reportToLead;
  }
  return out2;
}
function parseValues(projectId, json3) {
  let base7 = emptyDefaults(projectId);
  if (typeof json3 != "string") return base7;
  let v10;
  try {
    v10 = JSON.parse(json3);
  } catch {
    return base7;
  }
  let choice3 = (x2) => ({
    model: typeof x2?.model == "string" && x2.model ? x2.model : null,
    effort: isEffort2(x2?.effort) ? x2.effort : null
  });
  return {
    projectId,
    lead: choice3(v10.lead),
    side: choice3(v10.side),
    permissionMode: isMode(v10.permissionMode) && PROJECT_DEFAULT_MODES.includes(v10.permissionMode) ? v10.permissionMode : null,
    reportToLead: typeof v10.reportToLead == "boolean" ? v10.reportToLead : !0,
    updatedAt: null
  };
}
function effortsOf(catalog, model) {
  if (!catalog.models) return [...catalog.runnerEfforts];
  let entry2 = model === null ? catalog.models.find((m) => m.isDefault) : catalog.models.find((m) => m.id === model);
  return entry2 ? entry2.efforts.filter((e10) => catalog.runnerEfforts.length === 0 || catalog.runnerEfforts.includes(e10)) : model === null ? [...catalog.runnerEfforts] : [];
}
function choiceProblem(catalog, choice3) {
  if (choice3.model !== null && catalog.models) {
    let entry2 = catalog.models.find((m) => m.id === choice3.model);
    if (!entry2) return { field: "model", problem: "model_unknown", detail: choice3.model };
    if (!entry2.available) return { field: "model", problem: "model_unavailable", detail: entry2.reason ?? null };
  }
  return choice3.effort !== null && !effortsOf(catalog, choice3.model).includes(choice3.effort) ? { field: "effort", problem: "effort_unsupported", detail: choice3.effort } : null;
}
function checkPatchAgainstCatalog(catalog, current, patch) {
  for (let role2 of ["lead", "side"]) {
    let p = patch[role2];
    if (!p) continue;
    let merged = { ...current[role2], ...p }, problem = choiceProblem(catalog, merged);
    if (problem)
      throw problem.field === "model" ? new WorkbenchError("MODEL_NOT_AVAILABLE", `${role2}.model is not offered by the current channel`, { detail: merged.model, hint: problem.problem }) : new WorkbenchError("CAPABILITY_UNAVAILABLE", `${role2}.effort is not available for this model`, { detail: merged.model, hint: "effort_unsupported" });
  }
}
function formatAvailableModelsSummary(catalog) {
  if (!catalog.models) return "";
  let available = catalog.models.filter((m) => m.available);
  return available.length === 0 ? "none" : available.map((m) => `${m.id} (${m.label || m.id}, ${m.provider})`).join(", ");
}
function resolveStartChoice(catalog, requested, fallback) {
  let notes = [], usable = (model2) => choiceProblem(catalog, { model: model2, effort: null }) === null, model;
  if (requested.model !== void 0 && requested.model !== null)
    if (usable(requested.model))
      model = requested.model;
    else {
      let p = choiceProblem(catalog, { model: requested.model, effort: null }), availableList = formatAvailableModelsSummary(catalog);
      throw new WorkbenchError(
        "MODEL_NOT_AVAILABLE",
        `Model "${requested.model}" is not available (${p.problem}). Available models: ${availableList}`,
        { detail: requested.model, hint: p.problem }
      );
    }
  else requested.model === null ? model = null : model = usable(fallback.model) ? fallback.model : null;
  let efforts2 = effortsOf(catalog, model), effort;
  return requested.effort !== void 0 && requested.effort !== null ? efforts2.includes(requested.effort) ? effort = requested.effort : (effort = fallback.effort && efforts2.includes(fallback.effort) ? fallback.effort : null, notes.push({ field: "effort", requested: requested.effort, problem: "effort_unsupported", used: effort })) : requested.effort === null ? effort = null : effort = fallback.effort && efforts2.includes(fallback.effort) ? fallback.effort : null, { model, effort, notes };
}
function sideSessionMode(leadMode, projectDefault) {
  return [leadMode, "acceptEdits", ...projectDefault ? [projectDefault] : []].reduce((low, m) => (RANK[m] ?? 4) < (RANK[low] ?? 4) ? m : low);
}
let PROJECT_DEFAULT_SETTING_KEYS, PROJECT_DEFAULT_SETTINGS_DOC, PROJECT_DEFAULT_MODES, PROJECT_DEFAULTS_TABLES, ProjectDefaultsStore, RANK;




    PROJECT_DEFAULT_SETTING_KEYS = {
      leadModel: "project.defaults.lead.model",
      leadEffort: "project.defaults.lead.effort",
      sideModel: "project.defaults.side.model",
      sideEffort: "project.defaults.side.effort",
      permissionMode: "project.defaults.permissionMode",
      reportToLead: "project.sides.reportToLead",
      icon: "project.icon",
      goal: "project.goal",
      instructions: "project.instructions",
      lifecycleDays: "project.lifecycleDays",
      autoContinue: "project.sides.autoContinue",
      additionalDirectories: "project.defaults.additionalDirectories",
      environmentId: "project.defaults.environmentId",
      useWorktree: "project.defaults.useWorktree",
      pluginIds: "project.defaults.pluginIds"
    }, PROJECT_DEFAULT_SETTINGS_DOC = [
      { key: PROJECT_DEFAULT_SETTING_KEYS.icon, scope: "project", default: "folder", type: "icon enum", doc: "Project icon" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.goal, scope: "project", default: "", type: "string(0..8000)", doc: "Goal from the project wizard" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.instructions, scope: "project", default: "", type: "string(0..16000)", doc: "User instructions for new sessions" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.lifecycleDays, scope: "project", default: 7, type: "0 | 3 | 7 | 14", doc: "Resolve after inactivity, zero disables" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.autoContinue, scope: "project", default: !0, type: "boolean", doc: "Continue after quota recovery" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.additionalDirectories, scope: "project", default: [], type: "string[]", doc: "Desktop-approved directories" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.environmentId, scope: "project", default: null, type: "string | null", doc: "Saved local environment" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.useWorktree, scope: "project", default: null, type: "boolean | null", doc: "Null follows account worktree settings" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.pluginIds, scope: "project", default: [], type: "string[]", doc: "Installed plugins or skills for new side sessions" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.leadModel, scope: "project", default: null, type: "string(1..200) | null", doc: "Lead session default model (null = account default / engine default)" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.leadEffort, scope: "project", default: null, type: "EffortLevel | null", doc: "Lead session default effort" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.sideModel, scope: "project", default: null, type: "string(1..200) | null", doc: "Side session default model (start_session without a model)" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.sideEffort, scope: "project", default: null, type: "EffortLevel | null", doc: "Side session default effort" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.permissionMode, scope: "project", default: null, type: "'default' | 'acceptEdits' | 'plan' | null", doc: "Default permission mode of new sessions in the project; also caps side sessions" },
      { key: PROJECT_DEFAULT_SETTING_KEYS.reportToLead, scope: "project", default: !0, type: "boolean", doc: "Side sessions report finished turns, waits for the user and errors to the lead" }
    ], PROJECT_DEFAULT_MODES = ["default", "acceptEdits", "plan"];
    PROJECT_DEFAULTS_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_projects_defaults (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    values_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_projects_defaults_project ON workbench_projects_defaults (account_id, project_id)"
    ];
    ProjectDefaultsStore = class {
      db;
      constructor(db3) {
        this.db = db3;
        for (let statement of PROJECT_DEFAULTS_TABLES) db3.exec(statement);
        db3.exec(`CREATE TABLE IF NOT EXISTS workbench_settings (scope TEXT NOT NULL, owner TEXT NOT NULL,
      key TEXT NOT NULL, value_json TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY(scope, owner, key))`), db3.transaction(() => {
          let rows = db3.prepare("SELECT account_id, project_id, values_json, updated_at FROM workbench_projects_defaults").all(), insert = db3.prepare("INSERT OR IGNORE INTO workbench_settings VALUES ('project', ?, ?, ?, ?)");
          for (let row of rows)
            if (isAccountId(row.account_id))
              for (let [key, value] of Object.entries(this.values(parseValues(row.project_id, row.values_json))))
                insert.run(row.account_id, `${row.project_id}:${key}`, JSON.stringify(value), row.updated_at);
          db3.prepare("DELETE FROM workbench_projects_defaults").run();
        })();
      }
      values(d) {
        return {
          "project.defaults.lead.model": d.lead.model,
          "project.defaults.lead.effort": d.lead.effort,
          "project.defaults.side.model": d.side.model,
          "project.defaults.side.effort": d.side.effort,
          "project.defaults.permissionMode": d.permissionMode,
          "project.sides.reportToLead": d.reportToLead
        };
      }
      /** The project's defaults; a project that never saved any gets emptyDefaults (reportToLead on). */
      get(accountId, projectId) {
        if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account");
        let out2 = emptyDefaults(projectId), read = (key) => {
          let row = this.db.prepare("SELECT value_json, updated_at FROM workbench_settings WHERE scope='project' AND owner=? AND key=?").get(accountId, `${projectId}:${key}`);
          if (!row) return WORKBENCH_SETTINGS[key].default;
          try {
            let value = JSON.parse(row.value_json);
            return WORKBENCH_SETTINGS[key].check(value, "$") ? WORKBENCH_SETTINGS[key].default : ((!out2.updatedAt || row.updated_at > out2.updatedAt) && (out2.updatedAt = row.updated_at), value);
          } catch {
            return WORKBENCH_SETTINGS[key].default;
          }
        };
        return out2.lead = { model: read("project.defaults.lead.model"), effort: read("project.defaults.lead.effort") }, out2.side = { model: read("project.defaults.side.model"), effort: read("project.defaults.side.effort") }, out2.permissionMode = read("project.defaults.permissionMode"), out2.reportToLead = read("project.sides.reportToLead"), out2;
      }
      /** Merge a checked patch into the stored values. */
      set(accountId, projectId, patch) {
        if (!isAccountId(accountId)) throw new WorkbenchError("FORBIDDEN", "no valid account");
        patch = checkPatch(patch);
        let current = this.get(accountId, projectId), next = {
          projectId,
          lead: { ...current.lead, ...patch.lead ?? {} },
          side: { ...current.side, ...patch.side ?? {} },
          permissionMode: patch.permissionMode !== void 0 ? patch.permissionMode : current.permissionMode,
          reportToLead: patch.reportToLead ?? current.reportToLead,
          updatedAt: nowIso()
        };
        return this.db.transaction(() => {
          let insert = this.db.prepare(`INSERT INTO workbench_settings VALUES ('project', ?, ?, ?, ?)
        ON CONFLICT(scope,owner,key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`);
          for (let [key, value] of Object.entries(this.values(next))) insert.run(accountId, `${projectId}:${key}`, JSON.stringify(value), next.updatedAt);
        })(), next;
      }
    };
    RANK = { plan: 0, dontAsk: 0.5, default: 1, acceptEdits: 2, auto: 3, bypassPermissions: 4 };

export { PROJECT_DEFAULTS_TABLES, PROJECT_DEFAULT_MODES, PROJECT_DEFAULT_SETTINGS_DOC, PROJECT_DEFAULT_SETTING_KEYS, ProjectDefaultsStore, RANK, checkPatch, checkPatchAgainstCatalog, choiceProblem, effortValue, effortsOf, emptyDefaults, formatAvailableModelsSummary, isEffort2, isMode, modelValue, parseValues, resolveStartChoice, sideSessionMode };
