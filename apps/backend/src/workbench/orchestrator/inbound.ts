// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { INBOUND_POLICIES } from "../contracts/orchestrator";
import { cappedMode, lowestMode, modeRank, withinMode } from "../contracts/mode-order";

function permissionClass(mode) {
  return mode === "bypassPermissions" || mode === "auto" ? "bypass" : "prompting";
}
function isInboundPolicy(value) {
  return typeof value == "string" && INBOUND_POLICIES.includes(value);
}
function decideInbound(policy, ctx) {
  return policy === "refuse" ? { action: "refuse", reason: "inbound_refuse" } : policy === "hold" ? { action: "hold", reason: "inbound_hold" } : ctx.sameProject ? !withinMode(ctx.receiverMode, ctx.senderMode) ? { action: "hold", reason: "inbound_rank" } : { action: "accept" } : { action: "hold", reason: "cross_project" };
}

export { cappedMode as clampPermissionMode, decideInbound, isInboundPolicy, lowestMode as minMode, modeRank, permissionClass, withinMode };
