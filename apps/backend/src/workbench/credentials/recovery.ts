// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_HOST } from "../contracts/site-urls";

function buildAuthRecovery(input2, status2) {
  let { mode, code } = input2, hint = input2.hint ?? null, actions, platformDialog = !1;
  return mode === "fluxgate" ? FLUXGATE_SESSION_GONE.has(status2.reason ?? "") || hint === "not_signed_in" ? (platformDialog = !0, actions = ["fluxgate_sign_in", "diagnose", "switch_mode"]) : code === "INSUFFICIENT_BALANCE" ? actions = ["recharge", "switch_mode"] : code === "GATEWAY_FORBIDDEN" ? actions = ["contact_support", "diagnose", "switch_mode"] : code === "NETWORK_ERROR" ? actions = ["diagnose", "retry", "switch_mode"] : actions = ["fluxgate_reconnect", "fluxgate_sign_in", "diagnose"] : mode === "anthropic_key" ? actions = code === "NETWORK_ERROR" ? ["diagnose", "retry", "reenter_key", "switch_mode"] : ["reenter_key", "diagnose", "switch_mode"] : actions = code === "NETWORK_ERROR" ? ["diagnose", "retry", "official_sign_in", "switch_mode"] : ["official_sign_in", "diagnose", "switch_mode"], {
    mode,
    code,
    hint,
    endpoint: MODE_ENDPOINT_LABEL[mode],
    identity: status2.identity ?? null,
    ready: status2.ready,
    reason: status2.reason ?? null,
    platformDialog,
    needsOverseasNetwork: mode !== "fluxgate",
    actions,
    sessionKept: !0
  };
}
let MODE_ENDPOINT_LABEL, FLUXGATE_SESSION_GONE;


    MODE_ENDPOINT_LABEL = {
      fluxgate: FLUXGATE_SITE_HOST,
      official: "claude.ai",
      anthropic_key: "api.anthropic.com"
    }, FLUXGATE_SESSION_GONE = /* @__PURE__ */ new Set(["not_signed_in", "fluxgate_session_invalid"]);

export { FLUXGATE_SESSION_GONE, MODE_ENDPOINT_LABEL, buildAuthRecovery };
