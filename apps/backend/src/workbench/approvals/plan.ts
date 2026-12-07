// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PLAN_EXECUTION_MODES } from "../contracts/approvals";
import { isPlainObject5 } from "../contracts/common";

function extractPlan(input2) {
  if (!isPlainObject5(input2)) return { text: null, filePath: null };
  let text9 = typeof input2.plan == "string" && input2.plan.trim() !== "" ? input2.plan : null, filePath = typeof input2.planFilePath == "string" && input2.planFilePath ? input2.planFilePath : typeof input2.filePath == "string" && input2.filePath ? input2.filePath : null;
  return { text: text9, filePath };
}
function planExecutionModes(opts) {
  let disabled = new Set(opts.disabledModes ?? []), out2 = [];
  for (let mode of PLAN_EXECUTION_MODES)
    !opts.runnerModes.includes(mode) || disabled.has(mode) || mode === "bypassPermissions" && !opts.allowBypass || out2.push({ mode, requiresConfirmation: mode === "bypassPermissions" });
  return out2;
}
function defaultPlanExecutionMode(options4) {
  return options4.some((o) => o.mode === "acceptEdits") ? "acceptEdits" : options4[0]?.mode ?? ENGINE_PLAN_EXIT_MODE;
}
function keepPlanningMessage(feedback) {
  let text9 = (feedback ?? "").trim();
  return text9 ? `${KEEP_PLANNING_MESSAGE}

User feedback: ${text9}` : KEEP_PLANNING_MESSAGE;
}
let ENGINE_PLAN_EXIT_MODE, KEEP_PLANNING_MESSAGE;


    ENGINE_PLAN_EXIT_MODE = "default", KEEP_PLANNING_MESSAGE = "The user chose to keep planning and did not approve this plan yet.";

export { ENGINE_PLAN_EXIT_MODE, KEEP_PLANNING_MESSAGE, defaultPlanExecutionMode, extractPlan, keepPlanningMessage, planExecutionModes };
