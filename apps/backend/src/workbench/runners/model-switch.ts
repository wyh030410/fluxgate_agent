// The model declined a message and the account wants to be asked before another model answers it (setting
// "models.askBeforeSwitch"). The engine asks with its dialog `refusal_fallback_prompt`; in the window it is a card like
// the question of an MCP server (kind "elicitation", mode "model_switch"), so it waits for the user in every mode.
export const MODEL_SWITCH_DIALOG = "refusal_fallback_prompt";
/** The engine asks instead of switching, and waits for the answer as long as an approval does. */
export const ASK_BEFORE_SWITCH = { switchModelsOnFlag: false, dialogExpiry: "never" } as const;

export interface ModelSwitchInput {
  mode: "model_switch";
  serverName: "";
  message: "";
  url: null;
  elicitationId: null;
  fields: [];
  from: string;
  to: string;
}

/** What the card shows, or null for a dialog it cannot show. */
export function modelSwitchInput(request: { dialogKind?: string; payload?: Record<string, unknown> }): ModelSwitchInput | null {
  const { originalModel: from, fallbackModel: to } = request.payload ?? {};
  if (request.dialogKind !== MODEL_SWITCH_DIALOG || typeof from !== "string" || typeof to !== "string" || !from || !to) return null;
  return { mode: "model_switch", serverName: "", message: "", url: null, elicitationId: null, fields: [], from: from.slice(0, 200), to: to.slice(0, 200) };
}

export function modelSwitchResult(answer: { behavior: string; interrupt?: boolean }) {
  return answer.interrupt ? { behavior: "cancelled" as const } : { behavior: "completed" as const, result: answer.behavior === "allow" ? "retry_fallback" : "edit_prompt" };
}
