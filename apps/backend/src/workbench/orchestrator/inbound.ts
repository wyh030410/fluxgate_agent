// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { INBOUND_POLICIES } from "../contracts/orchestrator";

function permissionClass(mode) {
  return mode === "bypassPermissions" || mode === "auto" ? "bypass" : "prompting";
}
function isInboundPolicy(value) {
  return typeof value == "string" && INBOUND_POLICIES.includes(value);
}
function decideInbound(policy, ctx) {
  return policy === "refuse" ? { action: "refuse", reason: "inbound_refuse" } : policy === "hold" ? { action: "hold", reason: "inbound_hold" } : ctx.sameProject ? modeRank(ctx.receiverMode) > modeRank(ctx.senderMode) ? { action: "hold", reason: "inbound_rank" } : { action: "accept" } : { action: "hold", reason: "cross_project" };
}
function modeRank(mode) {
  return MODE_RANK[mode] ?? MODE_RANK.bypassPermissions;
}
function minMode(a, b) {
  return modeRank(a) <= modeRank(b) ? a : b;
}
function clampPermissionMode(requested, ceiling) {
  return requested && modeRank(requested) <= modeRank(ceiling) ? requested : ceiling;
}
let MODE_RANK;

    MODE_RANK = { plan: 0, dontAsk: 0.5, default: 1, acceptEdits: 2, auto: 3, bypassPermissions: 4 };

export { MODE_RANK, clampPermissionMode, decideInbound, isInboundPolicy, minMode, modeRank, permissionClass };
