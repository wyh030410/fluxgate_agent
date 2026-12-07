// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { highestEffortOf } from "../contracts/collab";
import { DEFAULT_COLLAB_RUNTIME_CONFIG, clampMaxParallelWorkers } from "../contracts/models";

function singleLine(value, max3) {
  let text9 = (value ?? "").replace(/\s+/g, " ").trim();
  return text9 ? text9.length > max3 ? `${text9.slice(0, max3 - 1)}\u2026` : text9 : null;
}
function collabMemberIdentity(identity2) {
  return singleLine(identity2, 200);
}
function posInt(value, fallback) {
  return typeof value == "number" && Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback;
}
function collabRosterLimits(runtimeConfig, discussionRounds) {
  let rc2 = runtimeConfig ?? {};
  return {
    maxParallelWorkers: clampMaxParallelWorkers(rc2.maxParallelWorkers),
    maxCallsPerTurn: posInt(rc2.maxCallsPerTurn, DEFAULT_COLLAB_RUNTIME_CONFIG.maxCallsPerTurn),
    maxCollaborators: posInt(rc2.maxCollaborators, DEFAULT_COLLAB_RUNTIME_CONFIG.maxCollaborators),
    maxWorkers: posInt(rc2.maxWorkers, DEFAULT_COLLAB_RUNTIME_CONFIG.maxWorkers),
    discussionRounds: posInt(discussionRounds ?? rc2.discussionRounds, DEFAULT_COLLAB_RUNTIME_CONFIG.discussionRounds)
  };
}
function rosterMember(m) {
  let isCollaborator = m.role === "collaborator";
  return {
    id: m.id,
    role: m.role,
    name: singleLine(m.name, 60),
    identity: collabMemberIdentity(m.identity),
    model: m.model,
    label: singleLine(m.label, 80) ?? m.model,
    provider: m.provider,
    effort: isCollaborator ? highestEffortOf(m.efforts) : null,
    effortFixed: isCollaborator,
    permission: m.effectivePermission ?? m.permission,
    available: m.available,
    unavailableReason: m.available ? null : m.unavailableReason ?? "model_unavailable"
  };
}
function buildCollabRoster(view) {
  return {
    members: view.members.map(rosterMember),
    limits: collabRosterLimits(view.runtimeConfig, view.discussionRounds)
  };
}
function configuredMemberRefs(roster) {
  return (roster?.members ?? []).map((m) => ({ id: m.id, role: m.role, model: m.model, label: m.label, available: m.available }));
}
function effortText(m) {
  return m.effortFixed ? m.effort ? `effort highest, fixed (${m.effort})` : "effort not supported by this model" : "effort default (you may set `effort` per call)";
}
function memberLine(m) {
  let who = m.name ? `${m.id} ${JSON.stringify(m.name)}` : m.id, state2 = m.available ? "available" : `UNAVAILABLE (${m.unavailableReason}): do not call it until the user fixes it`, role2 = m.identity ? `; role description ${JSON.stringify(m.identity)}` : "";
  return `- ${who}: ${m.label} (model id ${m.model}, provider ${m.provider}); ${effortText(m)}; permission ${m.permission}; ${state2}${role2}`;
}
function renderRosterLimits(limits) {
  return `Limits: up to ${limits.maxParallelWorkers} workers run in parallel in this session (further tasks queue automatically); up to ${limits.maxCallsPerTurn} collaboration calls per turn before the user must confirm more; up to ${limits.discussionRounds} discussion rounds per topic; at most ${limits.maxCollaborators} collaborators and ${limits.maxWorkers} workers can be configured.`;
}
function renderCollabRoster(roster) {
  let collaborators = roster.members.filter((m) => m.role === "collaborator"), workers = roster.members.filter((m) => m.role === "worker"), lines = ["Team roster of this session (the current configuration; use only these members):"];
  lines.push(collaborators.length > 0 ? "Collaborators:" : "Collaborators: none configured.");
  for (let m of collaborators) lines.push(memberLine(m));
  lines.push(workers.length > 0 ? "Workers:" : "Workers: none configured.");
  for (let m of workers) lines.push(memberLine(m));
  return lines.push(renderRosterLimits(roster.limits)), lines.join(`
`);
}
function renderRoleMembersInline(roster, role2) {
  let members = (roster?.members ?? []).filter((m) => m.role === role2);
  return members.length === 0 ? "none configured" : members.map((m) => {
    let name40 = m.name ? ` ${JSON.stringify(m.name)}` : "", extra = [m.effortFixed && m.effort ? `effort ${m.effort} (fixed)` : null, m.available ? null : "unavailable"].filter(Boolean).join(", ");
    return `${m.id}${name40} = ${m.label} (${m.model}${extra ? `; ${extra}` : ""})`;
  }).join("; ");
}

export { buildCollabRoster, collabMemberIdentity, collabRosterLimits, configuredMemberRefs, effortText, memberLine, posInt, renderCollabRoster, renderRoleMembersInline, renderRosterLimits, rosterMember, singleLine };
