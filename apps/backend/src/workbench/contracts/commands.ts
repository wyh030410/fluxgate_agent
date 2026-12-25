// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { APPROVAL_TARGET_KINDS, PLAN_EXECUTION_MODES } from "./approvals";
import { ATTACHMENTS_PER_MESSAGE_MAX } from "./attachments";
import { AUTH_MODES } from "./auth";
import { COLLAB_COMMAND_CHECKS, COLLAB_COMMAND_TYPES, SESSION_COLLAB_CONFIG_PATCH_CHECK } from "./collab";
import { c3, isPlainObject5 } from "./common";
import { WORKBENCH_ERRORS } from "./errors";
import { CLIENT_KINDS, DIFF_COMMENTS_MAX, DIFF_COMMENT_CHECK } from "./events";
import { THINKING_SELECTION_CHECK } from "./models";
import { EFFORT_LEVELS, PERMISSION_DECISIONS, PERMISSION_MODES, PERMISSION_SCOPES, RULE_BEHAVIORS, STEER_PRIORITIES } from "./permissions";
import { PLUGIN_COMPONENT_NAME_RE, PLUGIN_SCOPES } from "./plugins";
import { REVIEW_FINDING_INPUT_CHECK } from "./review";
import { SETTING_SCOPES, WORKBENCH_SETTING_KEYS } from "./settings";
import { SKILL_SCOPES } from "./skills";
import { C5_COMMAND_CHECKS } from "./wave5";
import { C6_COMMAND_CHECKS, C6_COMMAND_TYPES } from "./wave6";

function isCommandType(value) {
  return typeof value == "string" && COMMAND_TYPES.includes(value);
}
function isAbsoluteLocalPath(value) {
  return typeof value != "string" || value.length === 0 || value.length > 1e3 || value.includes("\0") ? !1 : /^[A-Za-z]:[\\/]/.test(value) ? !0 : value.startsWith("/") && !value.startsWith("//");
}
function parseCommand(raw2) {
  let commandId = isPlainObject5(raw2) && typeof raw2.commandId == "string" ? raw2.commandId : null, baseErr = baseCheck(raw2, "$");
  if (baseErr) return { ok: !1, error: baseErr, commandId };
  let obj2 = raw2;
  if (!isCommandType(obj2.type)) return { ok: !1, error: `$.type: unknown command ${String(obj2.type)}`, commandId };
  let err = COMMAND_PAYLOAD_CHECKS[obj2.type](obj2, "$");
  if (err) return { ok: !1, error: err, commandId };
  if ((obj2.type === "message.send" || obj2.type === "message.steer" || obj2.type === "queue.add") && String(obj2.text).trim() === "" && !(Array.isArray(obj2.attachmentIds) && obj2.attachmentIds.length > 0))
    return { ok: !1, error: "$.text: empty message", commandId };
  if (obj2.type === "diff.comments.submit") {
    let list = obj2.comments, ids2 = obj2.commentIds;
    if (list === void 0 == (ids2 === void 0)) return { ok: !1, error: "$: exactly one of comments or commentIds is required", commandId };
    if (list !== void 0 && list.length === 0) return { ok: !1, error: "$.comments: at least one comment", commandId };
    if (ids2 !== void 0 && ids2.length === 0) return { ok: !1, error: "$.commentIds: at least one comment id", commandId };
    let bad3 = (list ?? []).findIndex((x2) => x2.endLine !== null && x2.endLine < x2.line);
    if (bad3 >= 0) return { ok: !1, error: `$.comments[${bad3}].endLine: before line`, commandId };
  }
  if (obj2.type === "project.create") {
    if (["folderHandle", "rootPath", "sshEnvironmentId", "parentProjectId"].filter((k2) => obj2[k2] !== void 0).length !== 1) return { ok: !1, error: "$: exactly one of folderHandle, rootPath, parentProjectId or sshEnvironmentId is required", commandId };
    if (obj2.parentProjectId !== void 0 && obj2.childDir === void 0) return { ok: !1, error: "$.childDir: required with parentProjectId", commandId };
    if (obj2.childDir !== void 0 && obj2.folderHandle === void 0 && obj2.parentProjectId === void 0)
      return { ok: !1, error: "$.childDir: requires folderHandle or parentProjectId", commandId };
  }
  if (obj2.type === "session.create") {
    if (obj2.noFolder === !0) {
      if (obj2.projectId !== void 0) return { ok: !1, error: "$: projectId cannot be combined with noFolder", commandId };
      if (obj2.sshEnvironmentId !== void 0) return { ok: !1, error: "$: sshEnvironmentId cannot be combined with noFolder", commandId };
      if (obj2.runnerKind === "ssh") return { ok: !1, error: "$: ssh runner cannot be combined with noFolder", commandId };
    } else if (obj2.projectId === void 0)
      return { ok: !1, error: "$.projectId: required", commandId };
  }
  if (obj2.type === "session.relocate" && obj2.folderHandle === void 0 == (obj2.rootPath === void 0))
    return { ok: !1, error: "$: exactly one of folderHandle or rootPath is required", commandId };
  if (obj2.type === "permission.respond" && obj2.decision === "allow" && obj2.scope === void 0)
    return { ok: !1, error: "$.scope: required when decision is allow", commandId };
  if (obj2.type === "approval.revoke") {
    let kind = obj2.kind ?? "rule";
    if (kind === "rule" && (obj2.ruleId === void 0 || obj2.site !== void 0)) return { ok: !1, error: "$: kind rule needs ruleId (and no site)", commandId };
    if (kind === "browser_site" && (obj2.site === void 0 || obj2.ruleId !== void 0 || obj2.projectId !== void 0))
      return { ok: !1, error: "$: kind browser_site needs site (and no ruleId / projectId)", commandId };
  }
  return obj2.type === "side.ask" && String(obj2.text).trim() === "" ? { ok: !1, error: "$.text: empty question", commandId } : obj2.type === "plugin.install" && [obj2.source, obj2.folderHandle, obj2.marketplaceId].filter((v10) => v10 !== void 0).length !== 1 || obj2.type === "plugin.marketplace_add" && obj2.source === void 0 == (obj2.folderHandle === void 0) ? { ok: !1, error: "$: exactly one source is required", commandId } : obj2.type === "plugin.install" && obj2.marketplaceId === void 0 != (obj2.pluginName === void 0) ? { ok: !1, error: "$: marketplaceId and pluginName belong together", commandId } : USER_CLIENT_ONLY_COMMANDS.includes(obj2.type) && obj2.clientKind !== "desktop" && obj2.clientKind !== "web" ? { ok: !1, error: `$.clientKind: ${obj2.type} is a user action (desktop / web clients only)`, commandId } : { ok: !0, command: raw2 };
}
function commandHttpStatus(result2) {
  return result2.ok ? 200 : WORKBENCH_ERRORS[result2.error.code].http;
}
const ruleList = (value, path107) => c3.optional(c3.array(c3.string({ min: 1, max: 500 }), { max: 500 }))(value, path107);
/** Plugins beyond installing one: marketplaces, updates, options, language servers. */
const MARKETPLACE_COMMAND_TYPES = ["plugin.set_lsp_enabled", "plugin.set_options", "plugin.marketplace_set_auto", "plugin.update", "plugin.marketplace_add", "plugin.marketplace_refresh", "plugin.marketplace_remove"];
let COMMAND_TYPES, USER_CLIENT_ONLY_COMMANDS, TEXT_MAX, WORKTREE_MODES, ARCHIVE_DECISIONS, fingerprint, ADDITIONAL_DIRECTORIES_MAX, title, sid3, mentions, attachmentIds, absoluteDir, FOLDER_HANDLE_MAX, folderHandleItem, folderHandle, requiredFolderHandle, extId, pattern, childDirName, COMMAND_PAYLOAD_CHECKS, baseCheck;















    COMMAND_TYPES = [
      ...COLLAB_COMMAND_TYPES,
      ...C6_COMMAND_TYPES,
      ...Object.keys(C5_COMMAND_CHECKS),
      "project.create",
      "project.rename",
      "session.create",
      "message.send",
      "message.steer",
      "queue.add",
      "queue.update",
      "queue.remove",
      "queue.send_now",
      "queue.reorder",
      "turn.interrupt",
      "session.set_permission_mode",
      "session.set_model",
      "session.set_effort",
      "session.set_ultracode",
      "permission.respond",
      "tool.allow_once",
      "session.resume",
      "session.fork",
      "session.rewind_preview",
      "session.rewind",
      "session.summarize",
      "loop.start",
      "loop.stop",
      "conversation.restore",
      "session.export",
      "session.rename",
      "session.archive",
      "session.restore",
      "session.relocate",
      "settings.set",
      "background.stop",
      "task.background",
      "diff.comments.submit",
      "worktree.init_repo",
      "worktree.remove",
      "worktree.recreate",
      "worktree.trust_repo",
      "approval.revoke",
      "approval.add",
      "side.ask",
      "side.close",
      "context.request",
      // C4 (wave 4)
      "session.add_directory",
      "session.restart_engine",
      "session.set_thinking",
      "session.import_cli",
      "session.resume_cli",
      "shell.run",
      "mcp.add",
      "mcp.update",
      "mcp.remove",
      "mcp.set_enabled",
      "mcp.test",
      "mcp.install",
      "mcp.import_desktop",
      "mcp.project_decide",
      "mcp.oauth_start",
      "mcp.oauth_cancel",
      "mcp.oauth_sign_out",
      "session.mcp_reconnect",
      "session.mcp_toggle",
      "skill.import",
      "skill.remove",
      "skill.hook_toggle",
      "plugin.install",
      "plugin.set_enabled",
      "plugin.uninstall",
      "plugin.set_hook_enabled",
      "plugin.adopt_mcp",
      ...MARKETPLACE_COMMAND_TYPES,
      "review.run",
      "review.finding.dismiss",
      "review.finding.reopen",
      "review.finding.fix",
      "review.apply_fixes",
      "folders.pin",
      "folders.remove",
      "auto_archive.run",
      "task.start_offered",
      "task.dismiss_offered"
    ], USER_CLIENT_ONLY_COMMANDS = [...COLLAB_COMMAND_TYPES, ...C6_COMMAND_TYPES, "approval.add", "tool.allow_once", "task.start_offered", "task.dismiss_offered", ...MARKETPLACE_COMMAND_TYPES, ...Object.keys(C5_COMMAND_CHECKS)];
    TEXT_MAX = 2e5, WORKTREE_MODES = ["auto", "project_dir"], ARCHIVE_DECISIONS = ["keep", "discard"], fingerprint = c3.optional(c3.nullable(c3.string({ max: 128 }))), ADDITIONAL_DIRECTORIES_MAX = 16;
    title = c3.string({ min: 1, max: 200 }), sid3 = c3.uuid(), mentions = c3.optional(c3.array(c3.object({ path: c3.string({ min: 1, max: 1e3 }) }), { max: 200 })), attachmentIds = c3.optional(c3.array(c3.uuid(), { max: ATTACHMENTS_PER_MESSAGE_MAX })), absoluteDir = (value, path107) => isAbsoluteLocalPath(value) ? null : `${path107}: expected an absolute local folder path`, FOLDER_HANDLE_MAX = 49152, folderHandleItem = (value, path107) => typeof value == "string" && value.length <= FOLDER_HANDLE_MAX && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value) ? null : `${path107}: expected a folder authorization handle`, folderHandle = c3.optional(folderHandleItem), requiredFolderHandle = (value, path107) => value === void 0 ? `${path107}: required` : folderHandle(value, path107), extId = (value, path107) => typeof value == "string" && /^[A-Za-z0-9_-]{1,100}$/.test(value) ? null : `${path107}: expected an id`, pattern = (re6, what) => (value, path107) => typeof value == "string" && re6.test(value) ? null : `${path107}: expected ${what}`, childDirName = (value, path107) => typeof value != "string" || !value.length || value.length > 255 ? `${path107}: expected folder name` : value === "." || value === ".." || /[\\/\0:\x00-\x1f]/.test(value) ? `${path107}: invalid folder name` : null, COMMAND_PAYLOAD_CHECKS = {
      ...C5_COMMAND_CHECKS,
      ...C6_COMMAND_CHECKS,
      ...COLLAB_COMMAND_CHECKS,
      "project.create": c3.object({
        sshEnvironmentId: c3.optional(c3.uuid()),
        folderHandle,
        rootPath: c3.optional(c3.string({ min: 1, max: 1e3 })),
        parentProjectId: c3.optional(c3.uuid()),
        childDir: c3.optional(childDirName),
        title: c3.optional(title)
      }),
      "project.rename": c3.object({ projectId: sid3, title }),
      "session.create": c3.object({
        runnerKind: c3.optional(c3.literal("local-claude", "fake", "wsl", "ssh")),
        sshEnvironmentId: c3.optional(c3.uuid()),
        startedBySessionId: c3.optional(c3.uuid()),
        projectId: c3.optional(sid3),
        noFolder: c3.optional(c3.boolean()),
        title: c3.optional(title),
        model: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
        effort: c3.optional(c3.nullable(c3.oneOf(EFFORT_LEVELS))),
        permissionMode: c3.optional(c3.oneOf(PERMISSION_MODES)),
        authMode: c3.optional(c3.oneOf(AUTH_MODES)),
        promptAdditions: c3.optional(c3.boolean()),
        additionalDirectories: c3.optional(c3.array(absoluteDir, { max: ADDITIONAL_DIRECTORIES_MAX })),
        additionalFolderHandles: c3.optional(c3.array(folderHandleItem, { max: ADDITIONAL_DIRECTORIES_MAX })),
        worktree: c3.optional(c3.object({ mode: c3.oneOf(WORKTREE_MODES) })),
        environmentId: c3.optional(c3.uuid()),
        thinking: c3.optional(c3.nullable(THINKING_SELECTION_CHECK)),
        agent: c3.optional(c3.nullable(c3.string({ min: 1, max: 200 }))),
        rememberMode: c3.optional(c3.boolean()),
        collabConfig: c3.optional(c3.nullable(SESSION_COLLAB_CONFIG_PATCH_CHECK))
      }),
      "message.send": c3.object({ onBusy: c3.optional(c3.literal("steer", "reject")), sessionId: sid3, text: c3.string({ max: TEXT_MAX }), attachmentIds, mentions }),
      "message.steer": c3.object({ sessionId: sid3, text: c3.string({ max: TEXT_MAX }), priority: c3.oneOf(STEER_PRIORITIES), attachmentIds, mentions }),
      "queue.add": c3.object({ sessionId: sid3, text: c3.string({ max: TEXT_MAX }), attachmentIds, mentions }),
      "queue.update": c3.object({ sessionId: sid3, itemId: c3.uuid(), text: c3.string({ min: 1, max: TEXT_MAX }) }),
      "queue.remove": c3.object({ sessionId: sid3, itemId: c3.uuid() }),
      "queue.send_now": c3.object({ sessionId: sid3, itemId: c3.uuid() }),
      "queue.reorder": c3.object({ sessionId: sid3, itemIds: c3.array(c3.uuid(), { max: 100 }) }),
      "turn.interrupt": c3.object({ sessionId: sid3 }),
      "session.set_permission_mode": c3.object({ sessionId: sid3, mode: c3.oneOf(PERMISSION_MODES) }),
      "session.set_model": c3.object({ sessionId: sid3, model: c3.nullable(c3.string({ min: 1, max: 200 })), effort: c3.optional(c3.nullable(c3.oneOf(EFFORT_LEVELS))) }),
      "session.set_effort": c3.object({ sessionId: sid3, effort: c3.nullable(c3.oneOf(EFFORT_LEVELS)) }),
      "permission.respond": c3.object({
        sessionId: sid3,
        requestId: c3.uuid(),
        decision: c3.oneOf(PERMISSION_DECISIONS),
        scope: c3.optional(c3.oneOf(PERMISSION_SCOPES)),
        message: c3.optional(c3.string({ max: 2e3 })),
        answers: c3.optional(c3.record(c3.string({ max: 1e4 }))),
        response: c3.optional(c3.string({ min: 1, max: 1e4 })),
        mode: c3.optional(c3.oneOf(PLAN_EXECUTION_MODES)),
        bypassConfirmed: c3.optional(c3.boolean()),
        alwaysScope: c3.optional(c3.oneOf(["mcp_tool", "mcp_server"]))
      }),
      // One call that auto mode's check refused, exactly as it was; `text` is what the conversation says about it.
      "tool.allow_once": c3.object({ sessionId: sid3, toolUseId: c3.string({ min: 1, max: 200 }), text: c3.string({ min: 1, max: 4e3 }) }),
      "session.resume": c3.object({ sessionId: sid3 }),
      "session.fork": c3.object({ sessionId: sid3, fromMessageId: c3.uuid(), title: c3.optional(title) }),
      "session.rewind_preview": c3.object({ sessionId: sid3, messageId: c3.uuid() }),
      "session.rewind": c3.object({ sessionId: sid3, messageId: c3.uuid(), scope: c3.literal("both", "conversation", "code") }),
      "loop.start": c3.object({ sessionId: sid3, prompt: c3.string({ min: 1, max: 32e3 }), everyMinutes: c3.nullable(c3.number({ int: !0, min: 1, max: 1440 })) }),
      "loop.stop": c3.object({ sessionId: sid3 }),
      "session.summarize": c3.object({ sessionId: sid3, messageId: c3.uuid(), direction: c3.literal("from", "up_to"), focus: c3.optional(c3.string({ max: 2000 })) }),
      "conversation.restore": c3.object({ sessionId: sid3, resetId: c3.uuid() }),
      "session.export": c3.object({ sessionId: sid3, fileName: c3.optional(c3.string({ min: 1, max: 1e3 })) }),
      "session.rename": c3.object({ sessionId: sid3, title }),
      "session.archive": c3.object({ sessionId: sid3, worktree: c3.optional(c3.object({ decision: c3.oneOf(ARCHIVE_DECISIONS), fingerprint })), confirmDeleteFiles: c3.optional(c3.boolean()) }),
      "session.restore": c3.object({ sessionId: sid3 }),
      "session.relocate": c3.object({ sessionId: sid3, folderHandle, rootPath: c3.optional(c3.string({ min: 1, max: 1e3 })) }),
      "settings.set": c3.object({ scope: c3.oneOf(SETTING_SCOPES), key: c3.oneOf(WORKBENCH_SETTING_KEYS), value: c3.json(), projectId: c3.optional(c3.uuid()) }),
      "background.stop": c3.object({ sessionId: sid3, taskId: c3.string({ min: 1, max: 200 }) }),
      "task.background": c3.object({ sessionId: sid3, toolUseId: c3.string({ min: 1, max: 200 }) }),
      "session.set_ultracode": c3.object({ sessionId: sid3, on: c3.boolean() }),
      "diff.comments.submit": c3.object({
        sessionId: sid3,
        comments: c3.optional(c3.array(DIFF_COMMENT_CHECK, { max: DIFF_COMMENTS_MAX })),
        commentIds: c3.optional(c3.array(c3.uuid(), { max: DIFF_COMMENTS_MAX })),
        text: c3.optional(c3.string({ max: TEXT_MAX }))
      }),
      "worktree.init_repo": c3.object({ projectId: sid3, confirm: c3.boolean() }),
      "worktree.remove": c3.object({ sessionId: sid3, fingerprint }),
      "worktree.recreate": c3.object({ sessionId: sid3 }),
      "worktree.trust_repo": c3.object({ projectId: sid3, confirm: c3.boolean(), fingerprint: c3.optional(c3.string({ min: 1, max: 128 })) }),
      "approval.add": c3.object({
        rule: c3.string({ min: 1, max: 500 }),
        behavior: c3.oneOf(RULE_BEHAVIORS),
        projectId: c3.nullable(c3.uuid())
      }),
      "approval.revoke": c3.object({
        kind: c3.optional(c3.oneOf(APPROVAL_TARGET_KINDS)),
        ruleId: c3.optional(c3.uuid()),
        projectId: c3.optional(c3.uuid()),
        site: c3.optional(c3.string({ min: 1, max: 255 }))
      }),
      "side.ask": c3.object({
        sessionId: sid3,
        text: c3.string({ min: 1, max: TEXT_MAX }),
        atMessageId: c3.optional(c3.uuid()),
        sideId: c3.optional(c3.uuid()),
        title: c3.optional(title)
      }),
      "side.close": c3.object({ sessionId: sid3, sideId: c3.uuid() }),
      "context.request": c3.object({ sessionId: sid3, start: c3.optional(c3.boolean()) }),
      "session.add_directory": c3.object({ sessionId: sid3, folderHandle: requiredFolderHandle }),
      "session.restart_engine": c3.object({ sessionId: sid3 }),
      "session.set_thinking": c3.object({ sessionId: sid3, thinking: THINKING_SELECTION_CHECK }),
      "session.import_cli": c3.object({
        sessionId: sid3,
        cliSessionId: pattern(/^[A-Za-z0-9_-]{8,200}$/, "a CLI session id"),
        projectHash: (value, path107) => typeof value == "string" && /^[A-Za-z0-9_.-]{1,200}$/.test(value) && !/^\.+$/.test(value) ? null : `${path107}: expected a CLI project folder name`
      }),
      "session.resume_cli": c3.object({
        cliSessionId: pattern(/^[A-Za-z0-9_-]{8,200}$/, "a CLI session id"),
        projectHash: (value, path107) => typeof value == "string" && /^[A-Za-z0-9_.-]{1,200}$/.test(value) && !/^\.+$/.test(value) ? null : `${path107}: expected a CLI project folder name`
      }),
      "shell.run": c3.object({ sessionId: sid3, command: (value, path107) => typeof value == "string" && value.trim().length > 0 && value.length <= 8e3 && !value.includes("\0") ? null : `${path107}: expected a command (1-8000 characters)` }),
      "mcp.add": c3.object({ server: c3.object({ name: c3.string({ min: 1, max: 200 }), transport: c3.string({ min: 1, max: 20 }) }) }),
      "mcp.update": c3.object({ serverId: extId, server: c3.object({ name: c3.string({ min: 1, max: 200 }), transport: c3.string({ min: 1, max: 20 }) }) }),
      "mcp.remove": c3.object({ serverId: extId }),
      "mcp.set_enabled": c3.object({ serverId: extId, enabled: c3.boolean() }),
      "mcp.test": c3.object({ serverId: extId }),
      "mcp.install": c3.object({ serverId: extId, registry: c3.optional(c3.string({ min: 1, max: 50 })), allowScripts: c3.optional(c3.boolean()) }),
      "mcp.import_desktop": c3.object({
        source: c3.oneOf(["text", "default"]),
        text: c3.optional(c3.string({ max: 1e6 })),
        servers: c3.array(c3.object({ name: c3.string({ min: 1, max: 200 }), as: c3.optional(c3.string({ min: 1, max: 200 })), enabled: c3.optional(c3.boolean()) }), { max: 200 })
      }),
      "mcp.project_decide": c3.object({
        projectId: sid3,
        name: c3.string({ min: 1, max: 200 }),
        fingerprint: c3.string({ min: 1, max: 200 }),
        decision: c3.oneOf(["approve", "reject"]),
        allowVariables: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 100 }))
      }),
      "mcp.oauth_start": c3.object({
        serverId: extId,
        oauthClientId: c3.optional(c3.nullable(c3.string({ min: 1, max: 1e3 }))),
        oauthClientSecret: c3.optional(c3.nullable(c3.string({ min: 1, max: 4e3 }))),
        callbackPort: c3.optional(c3.nullable(c3.number({ int: !0, min: 1024, max: 65535 }))),
        lang: c3.optional(c3.oneOf(["zh", "en"]))
      }),
      "mcp.oauth_cancel": c3.object({ serverId: extId }),
      "mcp.oauth_sign_out": c3.object({ serverId: extId }),
      "session.mcp_reconnect": c3.object({ sessionId: sid3, name: c3.string({ min: 1, max: 200 }) }),
      "session.mcp_toggle": c3.object({ sessionId: sid3, name: c3.string({ min: 1, max: 200 }), enabled: c3.boolean() }),
      "skill.import": c3.object({
        request: c3.object({
          // Exactly one source; checked where the folder is resolved (integration-w4.ts importSource).
          folderHandle,
          recordId: c3.optional(extId),
          home: c3.optional(c3.boolean()),
          replaceRecordId: c3.optional(extId),
          scope: c3.oneOf(SKILL_SCOPES),
          projectId: c3.optional(c3.nullable(c3.uuid())),
          skills: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 500 })),
          agents: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 500 })),
          includeMemory: c3.optional(c3.boolean()),
          commands: c3.optional(c3.array(c3.string({ min: 1, max: 400 }), { max: 500 })),
          outputStyles: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 500 })),
          rules: c3.optional(c3.array(c3.string({ min: 1, max: 400 }), { max: 500 })),
          permissions: c3.optional(c3.object({ allow: ruleList, deny: ruleList, ask: ruleList })),
          confirmedHookIds: c3.optional(c3.array(c3.string({ min: 1, max: 200 }), { max: 500 }))
        })
      }),
      "skill.remove": c3.object({ recordId: extId }),
      "skill.hook_toggle": c3.object({ recordId: extId, hookId: c3.string({ min: 1, max: 200 }), enabled: c3.boolean() }),
      "plugin.install": c3.object({
        source: c3.optional(pattern(/^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/, "an npm package name")),
        folderHandle,
        marketplaceId: c3.optional(c3.uuid()),
        pluginName: c3.optional(pattern(PLUGIN_COMPONENT_NAME_RE, "a plugin name")),
        along: c3.optional(c3.array(c3.object({ key: c3.string({ min: 1, max: 300 }), expectedContentHash: c3.string({ min: 64, max: 64 }) }), { max: 20 })),
        version: c3.optional(c3.string({ min: 1, max: 100 })),
        scope: c3.oneOf(PLUGIN_SCOPES),
        projectId: c3.optional(c3.nullable(c3.uuid())),
        expectedContentHash: c3.string({ min: 8, max: 128 })
      }),
      "plugin.set_enabled": c3.object({ pluginId: extId, enabled: c3.boolean() }),
      "plugin.uninstall": c3.object({ pluginId: extId }),
      "plugin.set_hook_enabled": c3.object({ pluginId: extId, hookId: c3.string({ min: 1, max: 200 }), enabled: c3.boolean() }),
      "plugin.set_lsp_enabled": c3.object({ pluginId: extId, lspId: c3.string({ min: 64, max: 64 }), enabled: c3.boolean() }),
      // Each value is checked against the option it is for (extensions/plugins/options.ts).
      "plugin.set_options": c3.object({ pluginId: extId, values: (value, path107) => isPlainObject5(value) && Object.keys(value).length <= 50 ? null : `${path107}: expected an object` }),
      "plugin.marketplace_set_auto": c3.object({ marketplaceId: c3.uuid(), enabled: c3.boolean() }),
      "plugin.update": c3.object({ pluginId: extId, expectedContentHash: c3.string({ min: 64, max: 64 }) }),
      "plugin.marketplace_add": c3.object({ source: c3.optional(c3.string({ min: 1, max: 1e3 })), folderHandle }),
      "plugin.marketplace_refresh": c3.object({ marketplaceId: c3.uuid() }),
      "plugin.marketplace_remove": c3.object({ marketplaceId: c3.uuid() }),
      "plugin.adopt_mcp": c3.object({ pluginId: extId, serverName: c3.string({ min: 1, max: 200 }), name: c3.optional(c3.string({ min: 1, max: 64 })) }),
      "review.run": c3.object({
        sessionId: sid3,
        args: c3.optional(c3.string({ max: 2e3 })),
        findings: c3.optional(c3.array(REVIEW_FINDING_INPUT_CHECK, { max: 200 })),
        assistantText: c3.optional(c3.string({ max: 2e5 }))
      }),
      "review.finding.dismiss": c3.object({ sessionId: sid3, reviewId: c3.uuid(), findingId: c3.uuid() }),
      "review.finding.reopen": c3.object({ sessionId: sid3, reviewId: c3.uuid(), findingId: c3.uuid() }),
      "review.finding.fix": c3.object({ sessionId: sid3, reviewId: c3.uuid(), findingId: c3.uuid() }),
      "review.apply_fixes": c3.object({ sessionId: sid3, reviewId: c3.uuid() }),
      "folders.pin": c3.object({ path: absoluteDir, pinned: c3.boolean() }),
      "folders.remove": c3.object({ path: absoluteDir }),
      "auto_archive.run": c3.object({}),
      "task.start_offered": c3.object({ sessionId: sid3, taskId: c3.uuid() }),
      "task.dismiss_offered": c3.object({ sessionId: sid3, taskId: c3.uuid() })
    }, baseCheck = c3.object({
      v: c3.literal(1),
      commandId: c3.uuid(),
      clientId: c3.string({ min: 1, max: 200 }),
      clientKind: c3.oneOf(CLIENT_KINDS),
      type: c3.string({ min: 1 })
    });

export { MARKETPLACE_COMMAND_TYPES, ADDITIONAL_DIRECTORIES_MAX, ARCHIVE_DECISIONS, COMMAND_PAYLOAD_CHECKS, COMMAND_TYPES, FOLDER_HANDLE_MAX, TEXT_MAX, USER_CLIENT_ONLY_COMMANDS, WORKTREE_MODES, absoluteDir, attachmentIds, baseCheck, childDirName, commandHttpStatus, extId, fingerprint, folderHandle, folderHandleItem, isAbsoluteLocalPath, isCommandType, mentions, parseCommand, pattern, requiredFolderHandle, sid3, title };
