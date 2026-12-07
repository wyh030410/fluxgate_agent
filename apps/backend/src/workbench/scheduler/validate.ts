// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { UUID_RE } from "../contracts/common";
import { EFFORT_LEVELS, PERMISSION_MODES } from "../contracts/permissions";

import path49 from "node:path";
function hasControlChars(s) {
  for (let i = 0; i < s.length; i++) {
    let c10 = s.charCodeAt(i);
    if (c10 < 32 || c10 === 127) return !0;
  }
  return !1;
}
function directoryProblem(dir) {
  return typeof dir != "string" || !dir ? "directory_not_string" : dir.length > MAX_DIRECTORY_CHARS ? "directory_too_long" : hasControlChars(dir) ? "directory_control_chars" : /^[\\/]{2}/.test(dir) ? "directory_unc_or_device" : !path49.isAbsolute(dir) || process.platform === "win32" && !/^[A-Za-z]:[\\/]/.test(dir) ? "directory_not_absolute" : null;
}
function checkConfigShape(cfg) {
  let permissionMode = cfg.permissionMode ?? "default";
  if (typeof permissionMode != "string" || !PERMISSION_MODES.includes(permissionMode))
    throw new ScheduleConfigError("invalid_permission_mode", `invalid permissionMode: ${String(permissionMode).slice(0, 40)}`);
  let effort = cfg.effort ?? null;
  if (effort !== null && (typeof effort != "string" || !EFFORT_LEVELS.includes(effort)))
    throw new ScheduleConfigError("invalid_effort");
  let model = cfg.model ?? null;
  if (model !== null && (typeof model != "string" || !MODEL_RE.test(model)))
    throw new ScheduleConfigError("invalid_model");
  let projectId = cfg.projectId ?? null;
  if (projectId !== null && (typeof projectId != "string" || !UUID_RE.test(projectId)))
    throw new ScheduleConfigError("invalid_project_id");
  let dirsRaw = cfg.additionalDirectories ?? [];
  if (!Array.isArray(dirsRaw)) throw new ScheduleConfigError("invalid_additional_directories");
  if (dirsRaw.length > MAX_ADDITIONAL_DIRECTORIES) throw new ScheduleConfigError("too_many_additional_directories");
  let additionalDirectories = [];
  for (let dir of dirsRaw) {
    let problem = directoryProblem(dir);
    if (problem) throw new ScheduleConfigError(problem);
    additionalDirectories.some((d) => d.toLowerCase() === dir.toLowerCase()) || additionalDirectories.push(dir);
  }
  return {
    projectId,
    permissionMode,
    model,
    effort,
    additionalDirectories
  };
}
function baselineProblem(cfg) {
  return BASELINE_PERMISSION_MODES.includes(cfg.permissionMode) ? cfg.projectId !== null ? { code: "validator_missing", message: "project ownership cannot be checked" } : cfg.additionalDirectories.length > 0 ? { code: "validator_missing", message: "additional directories cannot be checked" } : cfg.model !== null ? { code: "validator_missing", message: "model cannot be checked" } : null : { code: "validator_missing", message: `permission mode ${cfg.permissionMode} needs the session checks` };
}
async function configProblem(validator7, accountId, cfg, phase) {
  if (!validator7) return baselineProblem(cfg);
  try {
    let problem = await validator7(accountId, { ...cfg, additionalDirectories: [...cfg.additionalDirectories] }, phase);
    return problem ? { code: String(problem.code || "rejected").slice(0, 80), message: problem.message ? String(problem.message).slice(0, 300) : void 0 } : null;
  } catch (err) {
    return { code: "validator_error", message: err instanceof Error ? err.message.slice(0, 300) : String(err).slice(0, 300) };
  }
}
let ScheduleConfigError, MAX_ADDITIONAL_DIRECTORIES, MAX_DIRECTORY_CHARS, MAX_NAME_CHARS, MAX_TASK_CHARS, MODEL_RE, BASELINE_PERMISSION_MODES;


    ScheduleConfigError = class extends Error {
      code;
      constructor(code, message) {
        super(`schedule config rejected: ${code}${message ? ` (${message})` : ""}`), this.name = "ScheduleConfigError", this.code = code;
      }
    }, MAX_ADDITIONAL_DIRECTORIES = 20, MAX_DIRECTORY_CHARS = 1024, MAX_NAME_CHARS = 200, MAX_TASK_CHARS = 32e3, MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:@/[\]-]{0,127}$/, BASELINE_PERMISSION_MODES = ["default", "plan"];

export { BASELINE_PERMISSION_MODES, MAX_ADDITIONAL_DIRECTORIES, MAX_DIRECTORY_CHARS, MAX_NAME_CHARS, MAX_TASK_CHARS, MODEL_RE, ScheduleConfigError, baselineProblem, checkConfigShape, configProblem, directoryProblem, hasControlChars };
