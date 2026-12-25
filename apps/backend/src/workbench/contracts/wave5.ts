// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { c3, isPlainObject5 } from "./common";
import { CU_CATEGORIES, CU_LEVELS, CU_STOP_SOURCES } from "./computer-use";
import { EFFORT_LEVELS, PERMISSION_MODES } from "./permissions";
import { RUN_STATUSES, SCHEDULE_KINDS } from "./scheduler";

function parseDomainEvent(value) {
  let problem = c3.object({ v: c3.literal(1), cursor: c3.number({ int: !0, min: 1 }), id: c3.uuid(), accountId: c3.account(), ts: c3.iso(), kind: c3.oneOf(Object.keys(C5_EVENT_CHECKS)) })(value, "$");
  if (problem) return { ok: !1, error: problem };
  let event = value, payloadProblem = C5_EVENT_CHECKS[event.kind](event.payload, "$.payload");
  if (payloadProblem) return { ok: !1, error: payloadProblem };
  for (let nested of Object.values(event.payload))
    if (isPlainObject5(nested) && "accountId" in nested && nested.accountId !== event.accountId) return { ok: !1, error: "$.payload: account mismatch" };
  return { ok: !0, value: event };
}
let sid, text6, optText2, choice2, defaults, options2, scheduleFields, file2, C5_COMMAND_CHECKS, record2, check2, role, entry, C5_EVENT_CHECKS, C5_EVENT_META;




    sid = c3.uuid(), text6 = c3.string(), optText2 = c3.optional(c3.string({ min: 1, max: 200 })), choice2 = c3.object({ model: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))), effort: c3.optional(c3.nullable(c3.oneOf(EFFORT_LEVELS))) }), defaults = c3.object({ lead: c3.optional(choice2), side: c3.optional(choice2), permissionMode: c3.optional(c3.nullable(c3.literal("default", "acceptEdits", "plan"))), reportToLead: c3.optional(c3.boolean()) }), options2 = c3.optional(c3.object({ model: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))), effort: c3.optional(c3.nullable(c3.oneOf(EFFORT_LEVELS))), permissionMode: c3.optional(c3.oneOf(PERMISSION_MODES)), worktree: c3.optional(c3.literal("auto", "project_dir")) })), scheduleFields = {
      name: c3.string({ min: 1, max: 200 }),
      task: c3.string({ min: 1, max: 32e3 }),
      kind: c3.oneOf(SCHEDULE_KINDS),
      scheduleSpec: c3.string({ min: 1, max: 200 }),
      timezone: c3.string({ min: 1, max: 100 }),
      permissionMode: c3.optional(c3.oneOf(PERMISSION_MODES)),
      model: c3.optional(c3.nullable(c3.string({ min: 1, max: 128 }))),
      effort: c3.optional(c3.nullable(c3.oneOf(EFFORT_LEVELS))),
      projectId: c3.optional(c3.nullable(sid)),
      additionalDirectories: c3.optional(c3.array(c3.string({ min: 1, max: 2e3 }), { max: 16 })),
      catchUp: c3.optional(c3.nullable(c3.boolean())),
      description: c3.optional(c3.string({ max: 500 })),
      worktree: c3.optional(c3.boolean())
    }, file2 = { projectId: sid, name: c3.string({ min: 1, max: 200 }) }, C5_COMMAND_CHECKS = {
      "session.delete": c3.object({ sessionId: sid, confirmDeleteFiles: c3.optional(c3.boolean()) }),
      "task.start": c3.object({ proposalId: sid, options: options2 }),
      "task.start_all": c3.object({ groupId: sid, options: options2 }),
      "task.do_here": c3.object({ proposalId: sid }),
      "task.dismiss": c3.object({ proposalId: sid }),
      "crossSession.release": c3.object({ messageId: sid }),
      "crossSession.discard": c3.object({ messageId: sid }),
      "session.set_inbound": c3.object({ sessionId: sid, policy: c3.nullable(c3.literal("parity", "hold", "refuse")) }),
      "session.set_role": c3.object({ sessionId: sid, role: c3.literal("lead", "normal") }),
      "session.mark_resolved": c3.object({ sessionId: sid, summary: c3.optional(c3.string({ max: 2e3 })) }),
      "session.reopen": c3.object({ sessionId: sid }),
      "project.update_defaults": c3.object({ projectId: sid, defaults }),
      "project.initialize": c3.object({ projectId: sid, goal: c3.string({ max: 8e3 }), defaults }),
      "project.update": c3.object({ projectId: sid, patch: c3.object({ title: optText2, icon: c3.optional(c3.literal("folder", "book", "code", "layers", "star")), goal: c3.optional(c3.string({ max: 8e3 })), instructions: c3.optional(c3.string({ max: 16e3 })), lifecycleDays: c3.optional(c3.literal(0, 3, 7, 14)), autoContinue: c3.optional(c3.boolean()), environmentId: c3.optional(c3.nullable(sid)), useWorktree: c3.optional(c3.nullable(c3.boolean())), pluginIds: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 64 })) }) }),
      "project.pause": c3.object({ projectId: sid }),
      "project.resume": c3.object({ projectId: sid }),
      "project.archive": c3.object({ projectId: sid }),
      "project.unarchive": c3.object({ projectId: sid }),
      "project.delete": c3.object({ projectId: sid, confirm: c3.literal(!0) }),
      "session.lead.restart": c3.object({ projectId: sid }),
      "project.folder.add": c3.object({ projectId: sid, folderHandle: c3.string({ min: 1, max: 8192 }) }),
      "project.folder.remove": c3.object({ projectId: sid, path: c3.string({ min: 1, max: 2e3 }) }),
      "project.folder.reveal": c3.object({ projectId: sid }),
      "project.memory.write": c3.object({ ...file2, text: c3.string({ max: 1048576 }) }),
      "project.memory.delete": c3.object(file2),
      "project.library.upload": c3.object({ ...file2, base64: c3.string({ max: 22369624 }) }),
      "schedule.create": c3.object({ input: c3.object(scheduleFields) }),
      "schedule.update": c3.object({ scheduleId: sid, patch: c3.object(Object.fromEntries(Object.entries(scheduleFields).map(([k2, v10]) => [k2, c3.optional(v10)]))) }),
      "schedule.pause": c3.object({ scheduleId: sid }),
      "schedule.resume": c3.object({ scheduleId: sid }),
      "schedule.delete": c3.object({ scheduleId: sid }),
      "schedule.run_now": c3.object({ scheduleId: sid }),
      "schedule.revoke_rule": c3.object({ scheduleId: sid, ruleId: sid })
    }, record2 = (fields) => c3.object(fields), check2 = c3.object({ name: text6, runId: text6, status: c3.literal("pending", "failed", "success", "cancelled", "skipped"), conclusion: c3.nullable(text6), detailsUrl: c3.nullable(text6) }), role = c3.object({ sessionId: sid, accountId: c3.account(), projectId: sid, role: c3.literal("lead", "side", "normal"), leadSessionId: c3.nullable(sid), resolved: c3.nullable(c3.object({ at: c3.iso(), by: c3.literal("lead", "user", "host"), summary: text6 })), updatedAt: c3.iso() }), entry = c3.object({ id: sid, accountId: c3.account(), sessionId: sid, kind: c3.literal("role_changed", "resolved", "reopened"), by: c3.literal("lead", "user", "host"), detail: c3.record(c3.json()), createdAt: c3.iso() }), C5_EVENT_CHECKS = {
      "crossSession.message": record2({ message: c3.object({ id: sid, accountId: c3.account(), fromSessionId: sid, toSessionId: sid, kind: c3.literal("message", "reply", "report"), body: text6, status: c3.literal("held", "queued", "delivered", "refused", "failed", "discarded"), hop: c3.number({ int: !0, min: 0 }), releasedByUser: c3.boolean() }) }),
      "task.proposal": record2({ proposal: c3.object({ id: sid, accountId: c3.account(), originSessionId: sid, groupId: sid, title: text6, prompt: text6, status: c3.literal("proposed", "queued", "starting", "started", "done_here", "dismissed", "failed") }) }),
      "session.link": record2({ link: c3.object({ childSessionId: sid, parentSessionId: sid, proposalId: c3.nullable(sid), createdAt: c3.iso() }) }),
      "session.role_changed": record2({ role }),
      "session.resolved": record2({ entry }),
      "session.reopened": record2({ entry }),
      "session.deleted": record2({ sessionId: sid }),
      "project.changed": record2({ projectId: sid, action: text6, sessionIds: c3.array(sid) }),
      "schedule.created": record2({ schedule: c3.object({ id: sid, accountId: c3.account(), name: text6, task: text6, kind: c3.oneOf(SCHEDULE_KINDS), status: c3.literal("active", "paused", "deleted") }) }),
      "schedule.updated": record2({ scheduleId: sid, patch: c3.record(c3.json()) }),
      "schedule.deleted": record2({ scheduleId: sid }),
      "schedule.run.triggered": record2({ runId: sid, scheduleId: sid, triggerKey: text6, triggeredAt: c3.iso(), kind: c3.literal("manual", "auto", "catchup") }),
      "schedule.run.started": record2({ runId: sid, sessionId: sid, catchUp: c3.optional(c3.boolean()) }),
      "schedule.run.completed": record2({ runId: sid, status: c3.oneOf(RUN_STATUSES), endedAt: c3.iso(), note: c3.nullable(text6) }),
      "schedule.run.skipped": record2({ runId: sid, reason: text6 }),
      "pr.created": record2({ kind: c3.literal("pr.created"), sessionId: sid, prUrl: text6, prNumber: c3.number({ int: !0, min: 1 }), title: text6, headBranch: text6, baseBranch: text6 }),
      "pr.ci_status": record2({ kind: c3.literal("pr.ci_status"), sessionId: sid, prUrl: text6, overallStatus: c3.literal("pending", "failed", "success", "unknown"), checks: c3.array(check2), lastCheckedAt: c3.iso(), isOffline: c3.boolean() }),
      "pr.review_comment": record2({ kind: c3.literal("pr.review_comment"), sessionId: sid, prUrl: text6, commentId: text6, body: text6, author: text6, authorAssociation: text6, isBot: c3.boolean() }),
      "pr.closed": record2({ kind: c3.literal("pr.closed"), sessionId: sid, prUrl: text6, state: c3.literal("merged", "closed") }),
      "computer_use.access": record2({ request: c3.object({ requestId: sid, accountId: c3.account(), sessionId: sid, appId: text6, appName: text6, exePath: c3.nullable(text6), signer: c3.nullable(text6), category: c3.oneOf(CU_CATEGORIES), level: c3.oneOf(CU_LEVELS), broadReach: c3.boolean(), createdAt: c3.iso(), expiresAt: c3.iso() }), phase: c3.literal("requested", "allowed", "denied", "expired", "cancelled"), resolvedBy: c3.nullable(text6) }),
      "computer_use.activity": record2({ activity: c3.nullable(c3.object({ key: text6, accountId: c3.account(), sessionId: sid, appId: text6, appName: text6, exePath: c3.nullable(text6), windowTitle: text6, action: text6, since: c3.iso() })), phase: c3.literal("acting", "idle", "stopped"), stopSource: c3.nullable(c3.oneOf(CU_STOP_SOURCES)) })
    }, C5_EVENT_META = Object.fromEntries(Object.keys(C5_EVENT_CHECKS).map((kind) => [kind, { durable: kind !== "computer_use.activity", fromRunner: !1 }]));

export { C5_COMMAND_CHECKS, C5_EVENT_CHECKS, C5_EVENT_META, check2, choice2, defaults, entry, file2, optText2, options2, parseDomainEvent, record2, role, scheduleFields, sid, text6 };
