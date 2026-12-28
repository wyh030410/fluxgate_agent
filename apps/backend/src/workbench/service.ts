// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SessionDocuments } from "./files/documents";
import { collectEvidence, matchesAll, terms } from "./orchestrator/transcript";
import { alwaysRulesFor, previewAlwaysRules } from "./always-rules";
import { answeredByMode, askRuleFor, sessionGrantOf } from "./approvals/edit-grants";
import { coveredBy, folderGrantOf } from "./approvals/folder-grant";
import { bypassNeedsHostConfirmation } from "./approvals/host-policy";
import { keepPlanningMessage } from "./approvals/plan";
import { elicitationContent } from "./runners/elicitation";
import { QUESTION_DECLINED_MESSAGE, checkAnswers, parseQuestions } from "./approvals/questions";
import { copyEngineTranscript, relocateEngineTranscript } from "./auth";
import { AUTH_MODES } from "./contracts/auth";
import { COLLAB_COMMAND_TYPES, COLLAB_EVENT_META, DEFAULT_AUTO_GRANT_CEILING, validateCollabMembers } from "./contracts/collab";
import { DONT_ASK } from "./contracts/mode-order";
import { ADDITIONAL_DIRECTORIES_MAX, MARKETPLACE_COMMAND_TYPES, commandHttpStatus, parseCommand } from "./contracts/commands";
import { isAccountId, isIsoTime, newUuid, nowIso } from "./contracts/common";
import { makeErrorBody } from "./contracts/errors";
import { conversationText, exportConversation } from "./export";
import { SAID_KINDS, isCopiedSummary, newestOf, visibleHistory } from "./history";
import { engineSessionChanged, engineSessionIds, engineSourceOf, forkOrigin, openGoal, previewRewind, restoreConversation, rewindSession, storedEvents } from "./rewind";
import { LOOP_PACE_TOOL, SessionLoops } from "./loop";
import { SCHED_MCP_SERVER } from "./scheduler/mcp";
import { sessionLeftovers } from "./session-leftovers";
import { lastEntry, summarizeConversation } from "./summarize";
import { carryTasks, currentTasks } from "./engine-tasks";
import { EVENT_KINDS, WORKTREE_NOTICES, checkEventPayload } from "./contracts/events";
import { MODEL_PROVIDERS, modelProviderOf, thinkingValue } from "./contracts/models";
import { EFFORT_LEVELS, PERMISSION_MODES, PERMISSION_RISKS } from "./contracts/permissions";
import { engineDirectories } from "./contracts/runner";
import { SIDEBAR_ORGANIZATION_CHECK, WORKBENCH_SETTINGS, WORKBENCH_SETTING_KEYS, accountSyncPayload, checkSettingValue, isWorkbenchSettingKey, pruneSidebarOrganizationSession, settingScope, sidebarOrganizationSessionIds } from "./contracts/settings";
import { C5_COMMAND_CHECKS, C5_EVENT_CHECKS, entry } from "./contracts/wave5";
import { C6_COMMAND_TYPES, C6_EVENT_META } from "./contracts/wave6";
import { normalizeWorkspacePath } from "./contracts/workspace";
import { TOKEN_PATTERNS, WorkbenchError, toErrorBody } from "./errors";
import { buildPromptAppend } from "./prompt-additions";
import { modelSupportsAutoMode } from "./runners/capabilities";
import { DONT_ASK_MESSAGE, USER_ALLOWED, allowedInFolderNote, callKey } from "./runners/one-time-passes";
import { inspectScratchDir, removeScratchDir, resolveScratchDir, resolveScratchProjectRoot } from "./scratch";
import { shellDeliveryText } from "./shell-delivery";
import { GitClient, gitLfsAvailable } from "./worktree/git";

import { performance as performance2 } from "node:perf_hooks";
import fs22 from "node:fs";
import os4 from "node:os";
import path25 from "node:path";
function domainOf(type) {
  return type === "shell.run" ? "shell" : type === "auto_archive.run" || type.startsWith("folders.") || type.startsWith("task.") ? "behaviors" : type.split(".")[0];
}
function requiresGitLfs(cwd, probe) {
  let dir = cwd;
  for (let depth = 0; depth < 64; depth++) {
    if (probe.readText(path25.join(dir, ".lfsconfig")) !== null) return !0;
    let attrs = probe.readText(path25.join(dir, ".gitattributes"));
    if (attrs && attrs.split(/\r?\n/).some((line) => !line.trimStart().startsWith("#") && /(^|\s)filter=lfs(\s|$)/.test(line))) return !0;
    if (probe.exists(path25.join(dir, ".git"))) return !1;
    let parent = path25.dirname(dir);
    if (parent === dir) return !1;
    dir = parent;
  }
  return !1;
}
async function checkSessionFolder(cwd, probe = defaultFolderProbe, opts = {}) {
  let removedTree = (hint) => hint === "cwd_missing" && opts.worktree === !0, fail12 = (hint, message) => new WorkbenchError(
    "SESSION_LOAD_FAILED",
    removedTree(hint) ? "the session worktree was removed" : message,
    { detail: cwd, hint: removedTree(hint) ? "worktree_removed" : hint }
  ), denied = (err) => ["EACCES", "EPERM"].includes(String(err?.code));
  try {
    if (!probe.stat(cwd).isDirectory()) return fail12("cwd_missing", "working folder is not a folder any more");
  } catch (err) {
    return denied(err) ? fail12("cwd_unreadable", "working folder cannot be read") : fail12("cwd_missing", "working folder is missing");
  }
  try {
    probe.readDir(cwd);
  } catch (err) {
    let code = String(err?.code);
    return code === "ENOENT" || code === "ENOTDIR" ? fail12("cwd_missing", "working folder is missing") : fail12("cwd_unreadable", "working folder cannot be read");
  }
  return requiresGitLfs(cwd, probe) && !await probe.lfsAvailable() ? fail12("git_lfs_missing", "this repository needs Git LFS, which is not installed") : null;
}
function folderKey(dir, platform2 = process.platform) {
  let win = platform2 === "win32", k2 = win ? dir.replace(/\//g, "\\") : dir;
  for (; k2.length > 1 && /[\\/]$/.test(k2) && !/^[A-Za-z]:\\$/.test(k2); ) k2 = k2.slice(0, -1);
  return win ? k2.toLowerCase() : k2;
}
function normalizeModelEntry(m) {
  let efforts2 = Array.isArray(m.efforts) ? m.efforts.filter(isEffort) : [], available = m.available !== !1;
  return {
    id: m.id,
    label: optString(m.label) ?? optString(m.displayName) ?? m.id,
    provider: m.provider && MODEL_PROVIDERS.includes(m.provider) ? m.provider : modelProviderOf(m.id),
    efforts: efforts2,
    defaultEffort: m.defaultEffort && efforts2.includes(m.defaultEffort) ? m.defaultEffort : null,
    available,
    reason: available ? null : optString(m.reason) ?? "model_unavailable",
    isDefault: m.isDefault === !0,
    smallModel: optString(m.smallModel),
    ...m.baseModel !== void 0 ? { baseModel: optString(m.baseModel) } : {},
    ...m.channelId !== void 0 ? { channelId: optString(m.channelId) } : {},
    ...m.icon !== void 0 ? { icon: optString(m.icon) } : {},
    ...m.sort !== void 0 ? { sort: typeof m.sort == "number" && Number.isFinite(m.sort) ? m.sort : null } : {}
  };
}
function renderDiffComments(text9, comments) {
  let lines = comments.map((x2, i) => {
    let where2 = x2.endLine !== null && x2.endLine !== x2.line ? `lines ${x2.line}-${x2.endLine}` : `line ${x2.line}`, side2 = x2.side === "old" ? "old version" : "new version";
    return `${i + 1}. ${x2.path} ${where2} (${side2}): ${x2.text}`;
  }), head2 = text9.trim();
  return `${head2 ? `${head2}

` : ""}Comments on the diff:
${lines.join(`
`)}`;
}
function childPlacementKey(accountId, commandId) {
  return `${accountId}\0${commandId}`;
}
function deriveTitle(text9) {
  let line = text9.split(/\r?\n/).map((s) => s.trim()).find(Boolean) ?? "", chars = Array.from(line.replace(/\s+/g, " "));
  return chars.length > 40 ? `${chars.slice(0, 40).join("")}\u2026` : chars.join("");
}
function redactEventSecrets(payload) {
  let json3 = JSON.stringify(payload);
  if (json3 === void 0 || !EVENT_SECRET_PATTERNS.some((re6) => (re6.lastIndex = 0, re6.test(json3)))) return payload;
  let scrub = (v10) => typeof v10 == "string" ? EVENT_SECRET_PATTERNS.reduce((acc, re6) => acc.replace(re6, "***"), v10) : Array.isArray(v10) ? v10.map(scrub) : v10 && typeof v10 == "object" ? Object.fromEntries(Object.entries(v10).map(([k2, x2]) => [k2, scrub(x2)])) : v10;
  return scrub(payload);
}
function thinkingError(reason) {
  return new WorkbenchError(reason === "model_unavailable" ? "MODEL_NOT_AVAILABLE" : "CAPABILITY_UNAVAILABLE", `thinking choice not available: ${reason}`, { hint: `thinking_${reason}` });
}
const QUIT_MARK = "interrupted_by_quit", RESUMED_MARK = "resumed_after_restart";
const RESUME_PROMPT = "[Fluxgate automation] The app was closed while you were working and is open again. Fluxgate wrote this message; the user did not type it. Continue the unfinished work from where it stopped. A tool call without a result did not finish: look at the current state first and do not simply run it again.";
let SEQ_RESTART_GAP, TITLE_MAX, RING_SIZE, RESOLVED_MEMORY, BUSY_STATES, SUGGESTION_KEYS, ENGINE_START_KEYS, DOMAIN_COMMAND_TYPES, SIDE_EVENT_KINDS, EVENT_SECRET_PATTERNS, probeGit, defaultFolderProbe, isPermissionMode, isRememberableMode, isAuthModeValue, isEffort, optString, HOST_EVENT_KINDS, SessionService;























    SEQ_RESTART_GAP = 1e6, TITLE_MAX = 200, RING_SIZE = 2e3, RESOLVED_MEMORY = 500, BUSY_STATES = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]), SUGGESTION_KEYS = ["suggestions.enabled", "summaries.enabled"], ENGINE_START_KEYS = ["models.askBeforeSwitch", "engine.advanced", "agents.progressSummaries", "defaults.fallbackModels"], DOMAIN_COMMAND_TYPES = [
      ...C6_COMMAND_TYPES,
      ...Object.keys(C5_COMMAND_CHECKS).filter((k2) => k2 !== "session.delete"),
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
    ];
    SIDE_EVENT_KINDS = ["side.created", "side.state", "side.message", "side.output", "side.closed"], EVENT_SECRET_PATTERNS = TOKEN_PATTERNS, probeGit = null, defaultFolderProbe = {
      stat: (p) => fs22.statSync(p),
      readDir: (p) => {
        fs22.readdirSync(p);
      },
      readText: (p) => {
        try {
          return fs22.readFileSync(p, "utf8");
        } catch {
          return null;
        }
      },
      exists: (p) => fs22.existsSync(p),
      lfsAvailable: () => gitLfsAvailable(probeGit ??= new GitClient())
    };
    isPermissionMode = (v10) => typeof v10 == "string" && PERMISSION_MODES.includes(v10), isRememberableMode = (v10) => isPermissionMode(v10) && v10 !== "plan" && v10 !== "bypassPermissions" && v10 !== "dontAsk", isAuthModeValue = (v10) => typeof v10 == "string" && AUTH_MODES.includes(v10), isEffort = (v10) => typeof v10 == "string" && EFFORT_LEVELS.includes(v10), optString = (v10) => typeof v10 == "string" && v10.trim() ? v10.trim() : null;
    HOST_EVENT_KINDS = [
      ...Object.keys(COLLAB_EVENT_META),
      ...Object.keys(C6_EVENT_META),
      ...Object.keys(C5_EVENT_CHECKS),
      "workspace.changed",
      "diff.stats",
      "preview.server",
      "page.opened",
      "file.shown",
      "file.edited",
      "notification",
      // C4 (wave 4): ! commands, local review, status labels, turn summaries, unrelated-task cards
      "shell.command",
      "review.updated",
      "session.status",
      "turn.summary",
      "task.spawned"
    ];
    SessionService = class {
      automation = /* @__PURE__ */ new Map();
      documents = new SessionDocuments(this);
      scheduleTriggers = /* @__PURE__ */ new Map();
      /** 0.6.2 (review L6): keyed by `${accountId}\0${commandId}` (childPlacementKey). */
      childPlacements = /* @__PURE__ */ new Map();
      /**
       * 0.6.1 (D7): host-only placement of a collaboration child session (collab/index.ts). Clients
       * cannot pick another session's folder: `share_cwd` works in the CURRENT folder of the session
       * named in `startedBySessionId` (same account and project, checked by session.create) without
       * owning its worktree; `own_worktree` gets its own worktree (cmd.worktree auto) and may write up
       * to that worktree's root while its cwd stays the matching subfolder.
       */
      async dispatchChildSession(accountId, cmd, placement) {
        let key = childPlacementKey(accountId, cmd.commandId);
        this.childPlacements.set(key, placement);
        try {
          return await this.dispatch(accountId, cmd);
        } finally {
          this.childPlacements.delete(key);
        }
      }
      /** Host-only metadata; clients cannot label arbitrary sessions as scheduled runs. */
      async dispatchScheduledSession(accountId, cmd, trigger) {
        this.scheduleTriggers.set(cmd.commandId, trigger);
        try {
          return await this.dispatch(accountId, cmd);
        } finally {
          this.scheduleTriggers.delete(cmd.commandId);
        }
      }
      /** Host-only PR repair: reserve before the first await and isolate the engine and permissions. */
      async triggerAutomation(accountId, sessionId2, text9) {
        let live = this.liveFor(accountId, sessionId2);
        if (this.assertNotArchived(live), live.busy || live.starting || live.closing || BUSY_STATES.has(live.state) || live.queue.length || this.automation.has(sessionId2))
          throw new WorkbenchError("SESSION_BUSY", "session is busy");
        if (live.record.runnerKind !== "local-claude" && live.record.runnerKind !== "fake")
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "automation requires an isolated local runner");
        let reservation = { ready: !1 };
        this.automation.set(sessionId2, reservation);
        try {
          await live.configChain, await this.closeProjectEngine(accountId, sessionId2), reservation.ready = !0, await this.sendMessage(accountId, sessionId2, text9, [], [], { clientId: null, kind: "desktop" }, null, null, {}, "reject", reservation);
        } catch (error48) {
          throw await this.closeRunner(live), this.automation.delete(sessionId2), error48;
        }
      }
      store;
      runners;
      /** Runners for an engine that is no session of its own (a summary, workbench/summarize.ts). */
      helperRunners;
      defaultRunnerKind;
      auth;
      platform;
      attachments;
      hooks;
      /** 0.6.2 (C2): roster section + configuration-update notes of collaboration leaders. */
      collabPrompt = null;
      permissionGuardTimeoutMs;
      folderProbe;
      projectFolders;
      scratchRoot;
      strictEvents;
      logger;
      live = /* @__PURE__ */ new Map();
      /** Commands being executed: `<account>\0<commandId>` -> result, so a concurrent duplicate waits instead of running twice. */
      inflight = /* @__PURE__ */ new Map();
      /** Process-wide observers of every emitted event (W2: runtime diff refresh, account-wide stream). */
      globalListeners = /* @__PURE__ */ new Set();
      shuttingDown = !1;
      constructor(opts) {
        if (this.store = opts.store, this.runners = opts.runners, this.helperRunners = opts.helperRunners ?? opts.runners, this.defaultRunnerKind = opts.defaultRunnerKind, this.auth = opts.auth, this.platform = opts.platform ?? process.platform, this.attachments = opts.attachments ?? null, this.hooks = opts.hooks ?? {}, this.permissionGuardTimeoutMs = opts.permissionGuardTimeoutMs ?? 5e3, this.folderProbe = { ...defaultFolderProbe, ...opts.folderProbe }, this.projectFolders = opts.projectFolders ?? { resolveHandle: null, allowRawPaths: !0 }, this.scratchRoot = opts.scratchRoot ? path25.resolve(opts.scratchRoot) : null, this.strictEvents = opts.strictEvents ?? !1, this.logger = opts.logger ?? console, !this.runners[this.defaultRunnerKind]) throw new Error(`default runner ${this.defaultRunnerKind} not registered`);
        this.loops = new SessionLoops(this, { toolName: `mcp__${SCHED_MCP_SERVER}__${LOOP_PACE_TOOL}`, ...opts.loopTimes });
      }
      // ── queries ───────────────────────────────────────────────────────────────
      capabilities(kind = this.defaultRunnerKind) {
        let runner = this.runners[kind];
        if (!runner) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `runner ${kind} not available`);
        return runner.capabilities();
      }
      /** Permission modes by kind of session: WSL and SSH sessions take fewer than this computer. */
      runnerModes(policy = null) {
        return Object.fromEntries(Object.entries(this.runners).map(([kind, runner]) => [kind, this.offeredModes(runner.capabilities().permissionModes, policy)]));
      }
      /** "Don't ask" refuses whatever was not allowed beforehand: nobody picks it, a computer's policy sets it as the default. */
      offeredModes(modes, policy) {
        return modes.filter((mode) => mode !== "dontAsk" || policy?.defaultMode === "dontAsk");
      }
      listProjects(accountId) {
        return this.store.listProjects(accountId);
      }
      getProject(accountId, id) {
        let p = this.store.getProject(accountId, id);
        if (!p) throw new WorkbenchError("PROJECT_NOT_FOUND", "project not found");
        return p;
      }
      /** Active sessions unless `archived` is given (SESS-08 / SESS-09). */
      listSessions(accountId, filter9 = {}) {
        return this.store.listSessions(accountId, { archived: !1, ...filter9 }).map((r) => this.view(r));
      }
      /**
       * The user's own search over what was said, in every session of the account, archived ones too: one hit per
       * session with its newest matching message. The same matching as the model's search_sessions tool.
       */
      searchMessages(accountId, query, limit = 20) {
        let ts2 = terms(query);
        if (!ts2.length || Array.from(query.trim()).length < 2) return [];
        let bySession = /* @__PURE__ */ new Map();
        for (let e10 of this.store.searchMessageEvents(accountId, ts2)) bySession.set(e10.sessionId, [...bySession.get(e10.sessionId) ?? [], e10]);
        let hit = (s, found, event) => ({ sessionId: s.id, title: s.title, archived: s.archivedAt !== null, projectId: s.projectId, ts: event?.ts ?? s.updatedAt, messageId: event?.payload.messageId ?? null, blockIndex: event?.payload.blockIndex ?? null, snippet: found?.snippet ?? "" }), hits = [];
        for (let [id, events] of bySession) {
          events = this.stillSaid(accountId, id, events);
          let s = this.store.getSession(accountId, id), found = s && collectEvidence("", events, query).evidence[0];
          found && hits.push(hit(s, found, events.find((e10) => e10.seq === found.seq)));
        }
        // Titles of open sessions are found by the client; the archive is not in its list.
        for (let s of this.store.listSessions(accountId, { archived: !0, limit: 2e3 })) bySession.has(s.id) || !matchesAll(s.title, ts2) || hits.push(hit(s, null, null));
        return hits.sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, limit);
      }
      /** First user message excerpt per session for sidebar search matching (OB3-B). */
      firstAfterReset = /* @__PURE__ */ new Map();
      firstUserMessages(accountId) {
        let first = this.store.listFirstUserMessages?.(accountId) ?? /* @__PURE__ */ new Map();
        for (let { id, seq } of first.size > 0 ? this.store.listResetSessions?.(accountId) ?? [] : []) {
          // The first message there is stays the first one until the next reset.
          let known = this.firstAfterReset.get(id);
          if (known?.seq !== seq) {
            let text9 = this.saidNow(accountId, id).find((e10) => e10.kind === "message.user" && e10.payload.text?.trim())?.payload.text.trim().slice(0, 300);
            known = { seq, text: text9 }, text9 && this.firstAfterReset.set(id, known);
          }
          known.text ? first.set(id, known.text) : first.delete(id);
        }
        return first;
      }
      /** The messages of the conversation as the user sees it: without what was rewound or cleared. */
      saidNow(accountId, sessionId2) {
        return visibleHistory(storedEvents(this.store, accountId, sessionId2, SAID_KINDS));
      }
      stillSaid(accountId, sessionId2, events) {
        if (!this.store.lastEvent(accountId, sessionId2, ["conversation.reset", "message.retracted"])) return events;
        let seen = new Set(this.saidNow(accountId, sessionId2).map((e10) => e10.id));
        return events.filter((e10) => seen.has(e10.id));
      }
      getSession(accountId, id) {
        let r = this.store.getSession(accountId, id);
        if (!r) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        return this.view(r);
      }
      view(record4) {
        let live = this.live.get(record4.id), rec = live?.record ?? record4, noFolder = this.isNoFolderSession(rec.accountId, rec);
        return {
          ...rec,
          // The collaboration writes its settings to the store itself: a session that is open does not hear of it.
          ...record4.collabConfig ? { collabConfig: record4.collabConfig } : {},
          ...noFolder ? { noFolder: !0 } : {},
          live: {
            state: live?.state ?? rec.state,
            turnId: live?.turnId ?? null,
            pendingApprovals: live ? [...live.pending.keys()] : [],
            engineAlive: !!live?.runner?.diagnostics().alive
          }
        };
      }
      isNoFolderProject(project2) {
        return !!(project2 && project2.settings && project2.settings.noFolder === !0);
      }
      isNoFolderSession(accountId, record4) {
        return this.isNoFolderProject(this.store.getProject(accountId, record4.projectId));
      }
      ensureNoFolderProject(accountId) {
        let existing = this.store.listProjects(accountId, { includeArchived: !0 }).find((p) => this.isNoFolderProject(p));
        if (existing)
          return existing.archivedAt && this.store.updateProject(accountId, existing.id, { archivedAt: null }), existing;
        let rootPath = resolveScratchProjectRoot(this.scratchRoot), created3 = this.store.createProject({ accountId, title: "No folder", rootPath });
        return this.store.updateProject(accountId, created3.id, { settings: { ...created3.settings, noFolder: !0, appManaged: !0 } }) ?? created3;
      }
      logTiming(label) {
        this.logger.info ? this.logger.info(label) : console.info(label);
      }
      /** Events after a cursor: in-memory window when it covers the range, else storage (durable kinds only). */
      listEvents(accountId, sessionId2, afterSeq = 0, limit = 5e3) {
        if (!this.store.getSession(accountId, sessionId2)) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let live = this.live.get(sessionId2);
        return this.eventsAfter(live ?? null, accountId, sessionId2, afterSeq).slice(0, limit);
      }
      eventsAfter(live, accountId, sessionId2, afterSeq) {
        if (live && live.ring.length > 0 && live.ring[0].seq <= afterSeq + 1) return live.ring.filter((e10) => e10.seq > afterSeq);
        let stored = this.store.listEvents(accountId, sessionId2, { afterSeq, limit: 2e4 });
        if (!live) return stored;
        let maxStored = stored.length > 0 ? stored[stored.length - 1].seq : afterSeq;
        return [...stored, ...live.ring.filter((e10) => e10.seq > maxStored)];
      }
      /**
       * Replay events after `afterSeq`, then stream new ones. Synchronous replay + attach, so no
       * event can fall between them. Returns the unsubscribe function.
       */
      subscribe(accountId, sessionId2, afterSeq, listener) {
        let record4 = this.store.getSession(accountId, sessionId2);
        if (!record4) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let live = this.ensureLive(record4);
        for (let e10 of this.eventsAfter(live, accountId, sessionId2, afterSeq)) listener(e10);
        return live.listeners.add(listener), () => {
          live.listeners.delete(listener);
        };
      }
      /**
       * W2: observe every event of every session and account as it is emitted (live only, no
       * replay). For host wiring (diff refresh after tool results, the account-wide event stream of
       * the desktop main process); listeners must filter by account themselves and must be quick.
       */
      subscribeAll(listener) {
        return this.globalListeners.add(listener), () => {
          this.globalListeners.delete(listener);
        };
      }
      /**
       * W2 (WT-09): a client opened the session (event stream subscribed); stored as `last_opened_at`
       * so worktree retention counts from the later of archive and last open. Archived sessions count too.
       */
      markOpened(accountId, sessionId2) {
        if (!this.store.getSession(accountId, sessionId2)) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let at2 = nowIso();
        this.store.markSessionOpened(accountId, sessionId2, at2);
        let live = this.live.get(sessionId2);
        live && (live.record = { ...live.record, lastOpenedAt: at2 });
        this.resumeAfterQuit(accountId, sessionId2).catch((err) => this.logger.warn("[workbench] the turn cut off by quitting could not go on", err));
      }
      /**
       * PANEL-14 (W2): the end of a background task's output from the running engine. null = engine
       * not running, unknown task or no output file. The engine's file path is not returned.
       */
      async readTaskOutput(accountId, sessionId2, taskId) {
        if (!this.store.getSession(accountId, sessionId2)) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        let rs = this.live.get(sessionId2)?.runner;
        if (!rs?.readTaskOutput) return null;
        let out2 = await rs.readTaskOutput(taskId);
        return out2 ? { text: out2.text, totalBytes: out2.totalBytes, truncated: out2.truncated } : null;
      }
      /**
       * Machine + account settings with defaults; C4: `project` = the project-scoped keys of `projectId`
       * (defaults when no projectId is given or nothing is stored).
       */
      getSettings(accountId, projectId) {
        let machine = this.store.listSettings("machine", "machine"), account2 = this.store.listSettings("account", accountId), prefix = projectId ? `${projectId}:` : null, project2 = {};
        if (prefix)
          for (let [k2, v10] of Object.entries(this.store.listSettings("project", accountId))) k2.startsWith(prefix) && (project2[k2.slice(prefix.length)] = v10);
        let out2 = { machine: {}, account: {}, project: {} };
        for (let key of WORKBENCH_SETTING_KEYS) {
          let def = WORKBENCH_SETTINGS[key], source = def.scope === "machine" ? machine : def.scope === "project" ? project2 : account2;
          out2[def.scope][key] = Object.hasOwn(source, key) ? source[key] : def.default;
        }
        return out2;
      }
      /** C4: one project-scoped setting of a project (default when unset). */
      projectSetting(accountId, projectId, key) {
        let v10 = this.store.getSetting("project", accountId, `${projectId}:${key}`);
        return v10 === void 0 ? WORKBENCH_SETTINGS[key].default : v10;
      }
      setting(accountId, key) {
        let scope = settingScope(key), v10 = this.store.getSetting(scope, scope === "machine" ? "machine" : accountId, key);
        return v10 === void 0 ? WORKBENCH_SETTINGS[key].default : v10;
      }
      /**
       * ARCH-CLOUD-07: the account settings a sync service may carry to another device. Only
       * account-scoped keys (accountSyncPayload); machine keys (paths, proxy, sign-in mode) never leave.
       */
      accountSettingsSnapshot(accountId) {
        let rows = this.store.listSettingRows("account", accountId), values2 = accountSyncPayload(Object.fromEntries(rows.map((r) => [r.key, r.value]))), updatedAt = {};
        for (let r of rows) Object.hasOwn(values2, r.key) && (updatedAt[r.key] = r.updatedAt);
        return { values: values2, updatedAt };
      }
      /**
       * Apply a snapshot from another device: account keys only (machine / unknown keys are dropped
       * again, never trusted), valid values only, last writer wins by change time.
       */
      applyAccountSettings(accountId, snapshot) {
        let local = new Map(this.store.listSettingRows("account", accountId).map((r) => [r.key, r])), applied = [], skipped = [], incoming = snapshot && typeof snapshot.values == "object" && snapshot.values ? snapshot.values : {}, allowed = accountSyncPayload(incoming);
        for (let key of Object.keys(incoming)) Object.hasOwn(allowed, key) || skipped.push(key);
        for (let [key, value] of Object.entries(allowed)) {
          let stamp = snapshot.updatedAt?.[key];
          if (!isWorkbenchSettingKey(key) || checkSettingValue(key, value) || !isIsoTime(stamp)) {
            skipped.push(key);
            continue;
          }
          let mine = local.get(key);
          if (mine && Date.parse(mine.updatedAt) >= Date.parse(stamp)) {
            skipped.push(key);
            continue;
          }
          this.store.setSetting("account", accountId, key, value, stamp), applied.push(key);
        }
        return applied.some((k) => SUGGESTION_KEYS.includes(k)) && this.applySuggestionSetting(accountId), applied.some((k) => ENGINE_START_KEYS.includes(k)) && this.refreshEngines(accountId), { applied, skipped };
      }
      async policy(accountId) {
        let provider2 = this.hooks.managedPolicy;
        if (!provider2) return null;
        try {
          let p = await provider2(accountId);
          return p && typeof p == "object" ? p : null;
        } catch (err) {
          return this.logger.warn("[workbench] managed policy provider failed; ignoring it", err), null;
        }
      }
      /**
       * Models of the session's channel, with the managed `availableModels` applied. null = no
       * catalog (validation falls back to the runner capabilities). A failing catalog = null.
       */
      async listModels(accountId, authMode, runnerKind = this.defaultRunnerKind, opts) {
        return (await this.modelsAndPolicy(accountId, authMode, runnerKind, opts)).catalog;
      }
      /**
       * The model for a session the app starts by itself: the wanted one when it is offered, else the first of the
       * catalog, because the engine's own default may not be offered here. undefined: the account's choice applies.
       */
      async startModel(accountId, wanted = null) {
        let offered = ((await this.listModels(accountId)) ?? []).filter((m) => m.available);
        if (wanted && offered.some((m) => m.id === wanted)) return wanted;
        return this.setting(accountId, "defaults.model") ? void 0 : (offered.find((m) => m.isDefault) ?? offered[0])?.id;
      }
      /** Catalog (policy applied) and the policy itself, with one call to each provider. */
      async modelsAndPolicy(accountId, authMode, runnerKind, opts) {
        let mode = authMode ?? this.setting(accountId, "auth.mode"), list = null;
        if (this.hooks.modelCatalog)
          try {
            let raw2 = await this.hooks.modelCatalog({
              accountId,
              authMode: mode,
              runnerKind,
              ...opts?.refresh ? { refresh: !0 } : {}
            });
            Array.isArray(raw2) && (list = raw2.filter((m) => m && typeof m.id == "string" && m.id.length > 0).map(normalizeModelEntry));
          } catch (err) {
            this.logger.warn("[workbench] model catalog failed; using runner capabilities only", err);
          }
        let policy = await this.policy(accountId);
        if (list && Array.isArray(policy?.availableModels)) {
          let allowed = new Set(policy.availableModels);
          list = list.map((m) => allowed.has(m.id) ? m : { ...m, available: !1, reason: "policy" });
        }
        try {
          this.hooks.onCatalogUpdated?.(accountId, list);
        } catch {
        }
        return { catalog: list, policy };
      }
      /** 0.6.0 (CONTRACT-CATALOG.md): parsed catalog metadata (`channels`, `collabDefaults`, `workbenchConfig`) for the current channel. */
      catalogMetadata(accountId, authMode) {
        let mode = authMode ?? this.setting(accountId, "auth.mode");
        return this.hooks.modelCatalog?.metadata?.({ accountId, authMode: mode }) ?? null;
      }
      /**
       * MODEL-01: check a model choice. Explicit choices that are unknown / unavailable / outside the
       * managed list fail with MODEL_NOT_AVAILABLE (hint = reason); a non-explicit default that no
       * longer works falls back to the engine default (null). Returns the catalog entry when known.
       */
      async checkModel(accountId, authMode, runnerKind, model, explicit) {
        let { catalog, policy } = await this.modelsAndPolicy(accountId, authMode, runnerKind);
        if (Array.isArray(policy?.availableModels)) {
          if (!policy.availableModels.length) throw new WorkbenchError("MODEL_NOT_AVAILABLE", "all models are disabled by policy", { hint: "policy" });
          if (model === null || !explicit && !policy.availableModels.includes(model)) {
            let fallback = catalog?.find((m) => m.available && policy.availableModels.includes(m.id));
            if (!fallback) throw new WorkbenchError("MODEL_NOT_AVAILABLE", "no allowed default model is available", { hint: "policy" });
            return { model: fallback.id, entry: fallback };
          }
        }
        if (model === null) return { model: null, entry: catalog?.find((m) => m.isDefault) ?? null };
        let problem = null, entry2 = catalog?.find((m) => m.id === model) ?? null;
        if (Array.isArray(policy?.availableModels) && !policy.availableModels.includes(model) ? problem = { hint: "policy", message: "model is not allowed by policy" } : catalog && !entry2 ? problem = { hint: "model_unknown", message: "model is not offered by the current channel" } : entry2 && !entry2.available && (problem = { hint: entry2.reason || "model_unavailable", message: "model is not available" }), !problem) return { model, entry: entry2 };
        if (explicit) throw new WorkbenchError("MODEL_NOT_AVAILABLE", problem.message, { detail: model, hint: problem.hint });
        return { model: null, entry: catalog?.find((m) => m.isDefault) ?? null };
      }
      /** Effort levels a model accepts: its catalog entry (within runner capabilities), else the runner capabilities. */
      allowedEfforts(caps, entry2) {
        return entry2 ? entry2.efforts.filter((e10) => caps.efforts.includes(e10)) : [...caps.efforts];
      }
      /** Whether a permission mode can be chosen now (runner, bypass setting, managed policy); null = yes. */
      permissionModeProblem(accountId, caps, mode, policy, model = null) {
        if (mode === "dontAsk" && !this.offeredModes([mode], policy).length) return new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode dontAsk is only available when the computer's policy makes it the default", { hint: "mode_dontAsk_unavailable" });
        if (mode === "auto" && caps.permissionModes.includes(mode) && !modelSupportsAutoMode(model)) return new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is not available for this model", { hint: "auto_mode_unavailable", detail: model });
        return caps.permissionModes.includes(mode) ? Array.isArray(policy?.disabledModes) && policy.disabledModes.includes(mode) ? new WorkbenchError("CAPABILITY_UNAVAILABLE", `permission mode ${mode} is disabled by policy`, { hint: "policy_disabled" }) : mode === "bypassPermissions" && this.setting(accountId, "permissions.allowBypass") !== !0 ? new WorkbenchError("CAPABILITY_UNAVAILABLE", "bypassPermissions must be enabled in settings first", { hint: "allow_bypass_setting" }) : null : new WorkbenchError("CAPABILITY_UNAVAILABLE", `permission mode ${mode} is not available`, { hint: `mode_${mode}_unavailable` });
      }
      /** PERM-10: the mode remembered for this project's folder (any project of the account with the same folder). */
      rememberedPermissionMode(accountId, project2) {
        if (isRememberableMode(project2.settings.permissionMode)) return project2.settings.permissionMode;
        let key = folderKey(project2.rootPath, this.platform);
        for (let p of this.store.listProjects(accountId, { includeArchived: !0 }))
          if (p.id !== project2.id && folderKey(p.rootPath, this.platform) === key && isRememberableMode(p.settings.permissionMode)) return p.settings.permissionMode;
        return null;
      }
      /**
       * PERM-10: remember a picked mode for the folder. Plan (session-only) and bypassPermissions
       * (lead decision 2026-11-20: a session never starts in bypass from memory) are never
       * remembered; picking them leaves the folder's earlier memory as it was.
       */
      rememberPermissionMode(accountId, rootPath, mode) {
        if (!isRememberableMode(mode)) return;
        let key = folderKey(rootPath, this.platform);
        for (let p of this.store.listProjects(accountId, { includeArchived: !0 }))
          folderKey(p.rootPath, this.platform) !== key || p.settings.permissionMode === mode || this.store.updateProject(accountId, p.id, { settings: { ...p.settings, permissionMode: mode } });
      }
      /**
       * Start mode of a new session without an explicit choice: managed policy default, then the
       * folder's remembered mode, then the account default, then manual (`default`). A candidate
       * that cannot be used right now (capabilities, bypass setting, policy) is skipped.
       */
      defaultPermissionMode(accountId, project2, caps, policy, model = null) {
        let candidates = [
          [policy?.defaultMode, "policy"],
          [this.rememberedPermissionMode(accountId, project2), "folder"],
          [this.setting(accountId, "defaults.permissionMode"), "account"]
        ];
        for (let [mode, source] of candidates)
          if (isPermissionMode(mode) && !this.permissionModeProblem(accountId, caps, mode, policy, model)) return { permissionMode: mode, permissionModeSource: source };
        return { permissionMode: "default", permissionModeSource: "builtin" };
      }
      /** What `session.create` would pick for this project when the command leaves the fields out. */
      async sessionDefaults(accountId, projectId) {
        let project2 = this.getProject(accountId, projectId), caps = this.capabilities(), policy = await this.policy(accountId), authMode = this.setting(accountId, "auth.mode"), { model, entry: entry2 } = await this.checkModel(accountId, authMode, this.defaultRunnerKind, this.setting(accountId, "defaults.model"), !1), effort = this.setting(accountId, "defaults.effort");
        return {
          ...this.defaultPermissionMode(accountId, project2, caps, policy, model ?? entry2?.id),
          model,
          effort: effort && this.allowedEfforts(caps, entry2).includes(effort) ? effort : null
        };
      }
      // ── commands ──────────────────────────────────────────────────────────────
      /** S-61: same model, permission and directory checks as a session start, without writes. */
      async validateSessionConfiguration(accountId, cfg) {
        let policy = await this.policy(accountId);
        if (policy?.disableDesktopLocalSessions || policy?.disableDesktopCodeMode) throw new WorkbenchError("FORBIDDEN", "sessions disabled by policy");
        let caps = this.capabilities(), problem = this.permissionModeProblem(accountId, caps, cfg.permissionMode, policy, cfg.model);
        if (problem) throw problem;
        let authMode = this.setting(accountId, "auth.mode"), { entry: entry2 } = await this.checkModel(accountId, authMode, this.defaultRunnerKind, cfg.model, !0);
        if (cfg.effort && !this.allowedEfforts(caps, entry2).includes(cfg.effort)) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "effort unsupported");
        this.checkAdditionalDirectories(cfg.additionalDirectories);
      }
      /** Validate and execute one command. Never throws; failures come back as `ok: false`. */
      async dispatch(accountId, raw2) {
        let parsed = parseCommand(raw2);
        if (!parsed.ok)
          return { ok: !1, commandId: parsed.commandId, type: null, error: makeErrorBody("INVALID_COMMAND", "invalid command", { detail: parsed.error }) };
        let cmd = parsed.command;
        if (!isAccountId(accountId))
          return { ok: !1, commandId: cmd.commandId, type: cmd.type, error: makeErrorBody("FORBIDDEN", "no valid account for this request") };
        let reuse = (type) => ({
          ok: !1,
          commandId: cmd.commandId,
          type: cmd.type,
          error: makeErrorBody("INVALID_COMMAND", "commandId was already used for another command", { detail: `first used for ${type}`, hint: "command_id_reused" })
        }), key = `${accountId}\0${cmd.commandId}`, running = this.inflight.get(key);
        if (running) {
          let first2 = await running;
          return first2.type !== null && first2.type !== cmd.type ? reuse(first2.type) : first2.ok ? { ...first2, duplicate: !0 } : first2;
        }
        let previous = this.store.getCommandResult(accountId, cmd.commandId);
        if (previous && previous.ok) return previous.type === cmd.type ? { ...previous, duplicate: !0 } : reuse(previous.type);
        let owner = this.store.getCommandType(cmd.commandId);
        if (owner && owner.accountId !== accountId) return reuse("another account");
        let run3 = this.run(accountId, cmd);
        this.inflight.set(key, run3);
        try {
          return await run3;
        } finally {
          this.inflight.delete(key);
        }
      }
      async run(accountId, cmd) {
        try {
          let data = await this.execute(accountId, cmd), result2 = { ok: !0, commandId: cmd.commandId, type: cmd.type, duplicate: !1, data };
          return this.store.saveCommandResult(accountId, cmd.commandId, cmd.type, result2), result2;
        } catch (err) {
          return err instanceof WorkbenchError || this.logger.error("[workbench] command failed", cmd.type, err), { ok: !1, commandId: cmd.commandId, type: cmd.type, error: toErrorBody(err) };
        }
      }
      /** HTTP status helper for transports. */
      static httpStatus(result2) {
        return commandHttpStatus(result2);
      }
      async execute(accountId, cmd) {
        let client = { clientId: cmd.clientId, kind: cmd.clientKind };
        if ("sessionId" in cmd && this.automation.has(cmd.sessionId) && cmd.type !== "turn.interrupt")
          throw new WorkbenchError("SESSION_BUSY", "an isolated automation turn is running");
        if (COLLAB_COMMAND_TYPES.includes(cmd.type)) {
          if ("sessionId" in cmd && typeof cmd.sessionId == "string") {
            let live = this.liveFor(accountId, cmd.sessionId);
            this.assertNotArchived(live);
          }
          if (this.hooks.collab) return this.hooks.collab.runCommand(accountId, cmd);
          if (this.hooks.domainCommands) return this.domainCommand(accountId, cmd, client);
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `${cmd.type} is not available`, { hint: "collab_unavailable" });
        }
        if (DOMAIN_COMMAND_TYPES.includes(cmd.type)) return this.domainCommand(accountId, cmd, client);
        switch (cmd.type) {
          case "project.create":
            return this.createProject(accountId, cmd);
          case "project.rename": {
            let p = this.getProject(accountId, cmd.projectId);
            return this.store.updateProject(accountId, p.id, { title: cmd.title.trim() }), {};
          }
          case "session.create":
            return this.createSession(accountId, cmd);
          case "session.delete": {
            let live = this.liveFor(accountId, cmd.sessionId);
            this.loops.stop(live.id, "session_closed"), await live.summarizing?.cancel();
            if (live.closing) throw new WorkbenchError("SESSION_BUSY", "session is already closing");
            if (!this.store.deleteSession) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "session deletion unavailable");
            let noFolder = this.isNoFolderSession(accountId, live.record), hasScratch = !1;
            if (noFolder && this.scratchRoot) {
              let inspection = inspectScratchDir(this.scratchRoot, live.record.cwd, live.id, this.platform);
              if (hasScratch = inspection.exists, inspection.hasFiles && cmd.confirmDeleteFiles !== !0)
                throw new WorkbenchError("CONFIRMATION_REQUIRED", "no-folder session workspace contains user files", { hint: "confirm_delete_files", detail: String(inspection.fileCount) });
            }
            live.closing = !0;
            try {
              live.starting && await live.starting.catch(() => {
              }), live.runner && (live.busy || BUSY_STATES.has(live.state)) && await live.runner.interrupt().catch(() => {
              }), this.cancelHostRequests(live, "session_closed"), await live.configChain.catch(() => {
              }), await this.closeRunner(live), await live.pump?.catch(() => {
              }), await this.hooks.beforeDelete?.(live.record);
              let scratchCwd = live.record.cwd;
              this.emit(live, "session.deleted", { sessionId: live.id });
              let removeLeftovers = this.leftoversOf(accountId, [live.id]), deleted = this.store.deleteSession(accountId, live.id);
              deleted && removeLeftovers();
              return deleted && noFolder && this.scratchRoot && hasScratch && removeScratchDir(this.scratchRoot, scratchCwd, live.id, this.platform), this.cleanupSidebarOrganization(accountId, live.id), this.hooks.environments?.forget(accountId, live.id), live.listeners.clear(), this.live.delete(live.id), { deleted };
            } finally {
              live.closing = !1;
            }
          }
          case "message.send":
            return this.sendMessage(accountId, cmd.sessionId, cmd.text, cmd.attachmentIds ?? [], cmd.mentions ?? [], client, null, null, {}, cmd.onBusy);
          case "message.steer":
            return this.sendMessage(accountId, cmd.sessionId, cmd.text, cmd.attachmentIds ?? [], cmd.mentions ?? [], client, cmd.priority);
          case "queue.add":
            return this.queueAdd(accountId, cmd, client);
          case "queue.update": {
            let live = this.liveFor(accountId, cmd.sessionId), item = live.queue.find((q10) => q10.itemId === cmd.itemId);
            if (!item) throw new WorkbenchError("INVALID_COMMAND", "queued message not found", { hint: "queue_item_missing" });
            return item.text = cmd.text, this.emit(live, "queue.updated", { items: [...live.queue], reason: "updated" }), {};
          }
          case "queue.remove": {
            let live = this.liveFor(accountId, cmd.sessionId), before2 = live.queue.length;
            return live.queue = live.queue.filter((q10) => q10.itemId !== cmd.itemId), live.queue.length !== before2 && this.emit(live, "queue.updated", { items: [...live.queue], reason: "removed" }), {};
          }
          case "queue.send_now":
            return this.queueSendNow(accountId, cmd);
          case "queue.reorder": {
            let live = this.liveFor(accountId, cmd.sessionId), order = new Map(cmd.itemIds.map((id, i) => [id, i]));
            return live.queue = [...live.queue].sort((a, b) => (order.get(a.itemId) ?? order.size) - (order.get(b.itemId) ?? order.size)), this.emit(live, "queue.updated", { items: [...live.queue], reason: "updated" }), {};
          }
          case "turn.interrupt":
            return this.interrupt(accountId, cmd.sessionId);
          case "session.set_permission_mode":
            return this.setPermissionMode(accountId, cmd);
          case "session.set_model":
            return this.setModel(accountId, cmd);
          case "session.set_effort":
            return this.setEffort(accountId, cmd);
          case "permission.respond":
            return this.respondPermission(accountId, cmd, client);
          case "tool.allow_once":
            return this.allowDeniedOnce(accountId, cmd, client);
          case "session.resume": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return this.assertNotArchived(live), await this.ensureRunner(live, live.busy ? void 0 : "idle"), {};
          }
          case "session.fork":
            return this.fork(accountId, cmd);
          case "session.rewind_preview":
            return previewRewind(this, accountId, cmd);
          case "session.rewind":
            return rewindSession(this, accountId, cmd);
          case "loop.start":
            return this.loops.start(accountId, cmd.sessionId, cmd.prompt.trim(), cmd.everyMinutes);
          case "loop.stop":
            return this.liveFor(accountId, cmd.sessionId), { stopped: this.loops.stop(cmd.sessionId) };
          case "session.summarize":
            return summarizeConversation(this, accountId, cmd);
          case "conversation.restore":
            return restoreConversation(this, accountId, cmd);
          case "session.export":
            return exportConversation(this, accountId, cmd);
          case "session.rename": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return this.rename(live, cmd.title.trim(), "user"), {};
          }
          case "session.archive":
            return this.archive(accountId, cmd.sessionId, cmd.worktree, cmd.confirmDeleteFiles);
          case "session.restore": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return live.state !== "archived" ? {} : (this.isNoFolderSession(accountId, live.record) && this.scratchRoot && resolveScratchDir(this.scratchRoot, live.id, this.platform), this.updateRecord(live, { archivedAt: null }), this.setState(live, "idle", "restored"), {});
          }
          case "task.background":
            return this.backgroundTool(accountId, cmd.sessionId, cmd.toolUseId);
          case "session.set_ultracode":
            return this.setUltracode(accountId, cmd);
          case "background.stop":
            return this.stopBackgroundTask(accountId, cmd.sessionId, cmd.taskId);
          case "diff.comments.submit":
            return this.submitDiffComments(accountId, cmd, client);
          case "worktree.init_repo": {
            let project2 = this.getProject(accountId, cmd.projectId);
            return this.worktreeCommands().initRepo(accountId, project2, cmd.confirm);
          }
          case "worktree.remove": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return this.worktreeCommands().remove(accountId, live.record, cmd.fingerprint ?? null);
          }
          case "worktree.recreate": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return this.worktreeCommands().recreate(accountId, live.record);
          }
          case "worktree.trust_repo": {
            let project2 = this.getProject(accountId, cmd.projectId), handlers = this.worktreeCommands();
            if (!handlers.trustRepo) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "repository trust is not available", { hint: "worktree_unavailable" });
            return handlers.trustRepo(accountId, project2, { confirm: cmd.confirm, ...cmd.fingerprint !== void 0 ? { fingerprint: cmd.fingerprint } : {} });
          }
          case "session.relocate":
            return this.relocateSession(accountId, cmd);
          case "approval.revoke": {
            let handler = this.hooks.approvals;
            if (!handler) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "approval management is not available", { hint: "approvals_unavailable" });
            return handler.revoke(accountId, cmd);
          }
          case "approval.add": {
            let handler = this.hooks.approvals;
            if (!handler?.add) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "approval management is not available", { hint: "approvals_unavailable" });
            return handler.add(accountId, cmd);
          }
          case "side.ask": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return this.assertNotArchived(live), this.sideQuestions().ask(accountId, live.record, cmd);
          }
          case "side.close": {
            let live = this.liveFor(accountId, cmd.sessionId);
            return { closed: await this.sideQuestions().close(accountId, live.record, cmd.sideId) };
          }
          case "context.request":
            return this.requestContext(accountId, cmd.sessionId, cmd.start === !0);
          case "settings.set": {
            if (settingScope(cmd.key) !== cmd.scope) throw new WorkbenchError("INVALID_COMMAND", `setting ${cmd.key} is ${settingScope(cmd.key)}-scoped`);
            let err = checkSettingValue(cmd.key, cmd.value);
            if (err) throw new WorkbenchError("INVALID_COMMAND", "invalid setting value", { detail: err });
            if (cmd.scope === "project") {
              if (!cmd.projectId) throw new WorkbenchError("INVALID_COMMAND", "projectId is required for project settings", { hint: "project_required" });
              let project2 = this.getProject(accountId, cmd.projectId);
              return this.store.setSetting("project", accountId, `${project2.id}:${cmd.key}`, cmd.value), {};
            }
            if (cmd.projectId !== void 0) throw new WorkbenchError("INVALID_COMMAND", "projectId is only for project settings", { hint: "project_not_allowed" });
            return cmd.key === "sidebar.organization" && this.assertSidebarOrganizationOwnership(accountId, cmd.value), this.store.setSetting(cmd.scope, cmd.scope === "machine" ? "machine" : accountId, cmd.key, cmd.value), SUGGESTION_KEYS.includes(cmd.key) && this.applySuggestionSetting(accountId), ENGINE_START_KEYS.includes(cmd.key) && this.refreshEngines(accountId), await this.hooks.settingChanged?.(cmd.key), {};
          }
          case "session.add_directory":
            return this.addDirectory(accountId, cmd);
          case "session.restart_engine":
            return this.restartEngine(accountId, cmd.sessionId);
          case "session.mcp_reconnect":
            return this.controlMcp(accountId, cmd.sessionId, (rs) => rs.reconnectMcp(cmd.name));
          case "session.mcp_toggle":
            return this.controlMcp(accountId, cmd.sessionId, (rs) => rs.toggleMcp(cmd.name, cmd.enabled));
          case "session.set_thinking":
            return this.setThinking(accountId, cmd);
          case "session.import_cli":
            return this.importCli(accountId, cmd);
          case "session.resume_cli":
            return this.resumeCli(accountId, cmd);
        }
        throw new WorkbenchError("INVALID_COMMAND", `unhandled command ${cmd.type}`);
      }
      // ── C4 (wave 4) ─────────────────────────────────────────────────────────────
      /** Domain commands: ownership / archive checks for session-scoped ones, then the wired domain service. */
      async domainCommand(accountId, cmd, client) {
        let handler = this.hooks.domainCommands, sessionId2 = cmd.sessionId, session = null;
        if (typeof sessionId2 == "string") {
          let live = this.liveFor(accountId, sessionId2);
          cmd.type !== "review.finding.dismiss" && cmd.type !== "review.finding.reopen" && cmd.type !== "task.dismiss_offered" && cmd.type !== "deep_review.finding.dismiss" && this.assertNotArchived(live), session = live.record;
        }
        if (!handler) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `${cmd.type} is not available`, { hint: `${domainOf(cmd.type)}_unavailable` });
        return handler.run(accountId, cmd, { session, client });
      }
      /**
       * C4 (SESS-06, review E-02): add a folder under the session's config lock. The folder comes from a
       * desktop-issued handle. Inside the lock the latest list is re-read; a running engine gets the new
       * list first, then the record is stored and `session.config` (additionalDirectories) is emitted. A
       * failed apply or store closes the engine, so it resumes from the stored (committed) list.
       */
      async addDirectory(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let resolve10 = this.projectFolders.resolveHandle;
        if (!resolve10) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
        let folder = await resolve10(accountId, cmd.folderHandle);
        if (this.isProtectedFolder(folder)) throw new WorkbenchError("FORBIDDEN", "this folder cannot be added to a session", { detail: folder, hint: "folder_not_allowed" });
        return this.includeFolder(live, folder, cmd.commandId);
      }
      /** Second half of `addDirectory`: `folder` was authorized by the picker or by the user's answer to a card. */
      includeFolder(live, folder, commandId) {
        let accountId = live.accountId, cmd = { commandId };
        return this.serialConfig(live, async () => {
          this.assertNotArchived(live);
          let record4 = this.store.getSession(accountId, live.id) ?? live.record, before2 = engineDirectories(record4.cwd, record4.additionalDirectories, this.platform).slice(1), next = engineDirectories(record4.cwd, [...before2, folder], this.platform).slice(1);
          if (next.length === before2.length) return { additionalDirectories: before2, applied: "unchanged" };
          if (next.length > ADDITIONAL_DIRECTORIES_MAX) throw new WorkbenchError("INVALID_COMMAND", "too many folders", { hint: "too_many_directories" });
          let previous = JSON.stringify(before2), value = JSON.stringify(next);
          this.emit(live, "session.config", { field: "additionalDirectories", value, previous, phase: "requested", commandId: cmd.commandId, error: null });
          let rs = live.runner, applied = "next_start";
          try {
            rs && (rs.addDirectories ? (await rs.addDirectories(next), applied = "live") : live.busy || await this.closeRunner(live)), this.updateRecord(live, { additionalDirectories: next });
          } catch (err) {
            await this.closeRunner(live).catch(() => {
            });
            let body6 = toErrorBody(err);
            throw this.emit(live, "session.config", { field: "additionalDirectories", value, previous, phase: "rejected", commandId: cmd.commandId, error: body6 }), err instanceof WorkbenchError ? err : new WorkbenchError("ENGINE_PROTOCOL_ERROR", "the engine did not confirm the folder change", { hint: "add_directory_failed" });
          }
          return this.emit(live, "session.config", { field: "additionalDirectories", value, previous, phase: "applied", commandId: cmd.commandId, error: null }), { additionalDirectories: next, applied };
        });
      }
      /** C4 (W4-MCP R3): close an idle engine so the next message starts it with the current settings. */
      async restartEngine(accountId, sessionId2) {
        let live = this.liveFor(accountId, sessionId2);
        if (this.assertNotArchived(live), live.busy || live.state === "running" || live.state === "waiting_approval" || live.state === "stopping" || live.state === "starting")
          throw new WorkbenchError("SESSION_BUSY", "a turn is running; stop it first", { hint: "turn_running" });
        return live.runner ? (await this.closeRunner(live), { restarted: !0 }) : { restarted: !1 };
      }
      /** Reconnects one MCP server of the running engine, or switches it off or on, whatever the turn is doing. */
      async controlMcp(accountId, sessionId2, run3) {
        let live = this.liveFor(accountId, sessionId2);
        if (this.assertNotArchived(live), !live.runner) throw new WorkbenchError("INVALID_COMMAND", "the engine is not running", { hint: "engine_not_running" });
        if (!live.runner.reconnectMcp) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "MCP servers of this session cannot be changed while it runs", { hint: "mcp_not_live" });
        return await run3(live.runner), {};
      }
      /**
       * Changed MCP settings reach the running engines: an idle one takes them now, a busy one after its turn. New
       * tokens for a server it already has do not wait that long, only until no tool runs. Other runners keep the
       * offer to restart.
       */
      syncMcpServers(accountId, reason = "config") {
        for (let live of [...this.live.values()])
          live.accountId === accountId && (live.runner?.syncMcpServers || live.starting) && !this.automation.has(live.id) && (live.mcpSync = live.mcpSync === "config" ? "config" : reason, this.applyMcpSync(live));
      }
      applyMcpSync(live) {
        if (!live.mcpSync || !live.runner?.syncMcpServers || (live.busy || BUSY_STATES.has(live.state)) && (live.mcpSync === "config" || live.openTools.size > 0)) return;
        live.mcpSync = null, live.runner.syncMcpServers().catch((err) => {
          this.logger.warn("[workbench] MCP servers not updated in a running session", err?.code ?? err?.name ?? "failed");
        });
      }
      /** C4 (ENV-13 / ENV-14, MU-01): thinking choice, checked against the reviewed model; no hot change of env-based choices. */
      async setThinking(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        return this.assertNotArchived(live), this.serialConfig(live, async () => {
          let current = live.record.thinking, previous = thinkingValue(current), value = thinkingValue(cmd.thinking);
          this.emit(live, "session.config", { field: "thinking", value, previous, phase: "requested", commandId: cmd.commandId, error: null });
          let verdict = await this.checkThinking(live.accountId, live.record.authMode, live.record.runnerKind, live.record.model, cmd.thinking, live.runner !== null, current);
          if (!verdict.ok) {
            let err = thinkingError(verdict.reason);
            throw this.emit(live, "session.config", { field: "thinking", value, previous, phase: "rejected", commandId: cmd.commandId, error: err.toBody() }), err;
          }
          this.updateRecord(live, { thinking: cmd.thinking.mode === "default" ? null : cmd.thinking });
          // The engine reads it when it starts: an idle one starts again with the next message, a busy one after its turn.
          value !== previous && (live.busy || BUSY_STATES.has(live.state) || live.starting ? live.refreshAfterTurn = !0 : live.runner && await this.closeRunner(live));
          return this.emit(live, "session.config", { field: "thinking", value, previous, phase: "applied", commandId: cmd.commandId, error: null }), {};
        });
      }
      async checkThinking(accountId, authMode, runnerKind, model, selection, engineStarted, current) {
        if (selection.mode === "default" && !(engineStarted && current && current.mode !== "default")) return { ok: !0, env: {} };
        let check3 = this.hooks.thinking;
        if (!check3) return { ok: !1, reason: "capability_unknown" };
        try {
          return await check3.check({ accountId, authMode, runnerKind, model, selection, engineStarted, current });
        } catch (err) {
          return this.logger.warn("[workbench] thinking check failed", err), { ok: !1, reason: "capability_unknown" };
        }
      }
      /**
       * C4 (CLI-02, S-18): continue a local CLI session here. Only for a session that never ran (no
       * engine start recorded, no turn); the domain copies the transcript from the server-known CLI dir
       * into this session's managed engine dir, then the session resumes that engine session id.
       */
      async importCli(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let handler = this.hooks.domainCommands;
        if (!handler?.cliImport) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "CLI import is not available", { hint: "cli_import_unavailable" });
        if (live.runner || live.busy || live.record.engineVersion || this.store.listEvents(accountId, live.id, { kinds: ["message.user"], limit: 1 }).length > 0)
          throw new WorkbenchError("INVALID_COMMAND", "only a session that has not started can continue a CLI session", { hint: "session_already_started" });
        let { engineSessionId } = await handler.cliImport(accountId, cmd, live.record);
        try {
          this.updateRecord(live, { engineSessionId, engineVersion: "cli-import" });
        } catch (err) {
          throw new WorkbenchError("INVALID_COMMAND", "this CLI session is already continued in another workbench session", { hint: "cli_session_already_imported", cause: err });
        }
        return { sessionId: live.id, cliSessionId: cmd.cliSessionId, engineSessionId };
      }
      /** The session that is, or before a /clear or a rewind was, this engine session. */
      sessionOfEngine(accountId, engineSessionId) {
        let sessions = this.store.listSessions(accountId, { limit: 2e3 }), now2 = sessions.find((s) => s.engineSessionId === engineSessionId);
        if (now2) return now2;
        let moved = new Set((this.store.listResetSessions?.(accountId) ?? []).map((r) => r.id));
        return sessions.find((s) => moved.has(s.id) && storedEvents(this.store, accountId, s.id, ["conversation.reset"]).some((e10) => e10.payload.previous.engineSessionId === engineSessionId));
      }
      /**
       * `/resume`: continue a session of the terminal here. The client names only the session; its folder is read
       * from the file by the server and gets the checks of a picked folder. Chosen again, it opens the session it
       * became. The earlier messages are written as events, so the conversation is there before the engine starts.
       */
      async resumeCli(accountId, cmd) {
        let known = this.sessionOfEngine(accountId, cmd.cliSessionId);
        if (known) return { sessionId: known.id, existing: !0 };
        let handler = this.hooks.domainCommands;
        if (!handler?.cliDescribe) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "CLI import is not available", { hint: "cli_import_unavailable" });
        let info2 = handler.cliDescribe(cmd.projectHash, cmd.cliSessionId), missing = () => new WorkbenchError("PROJECT_DIR_INVALID", "the folder of this session does not exist any more", { detail: info2?.cwd ?? null, hint: "cli_folder_missing" }), root2;
        try {
          root2 = info2?.cwd && !/^[\\/]{2}/.test(info2.cwd) ? fs22.realpathSync.native(info2.cwd) : null;
        } catch {
        }
        if (!root2 || !fs22.statSync(root2).isDirectory()) throw missing();
        if (this.isProtectedFolder(root2)) throw new WorkbenchError("FORBIDDEN", "this folder cannot be used for a session", { detail: root2, hint: "folder_not_allowed" });
        let same2 = (a, b) => this.platform === "win32" ? path25.resolve(a).toLowerCase() === path25.resolve(b).toLowerCase() : path25.resolve(a) === path25.resolve(b), project2 = this.store.listProjects(accountId).find((p) => !p.archivedAt && p.workspaceKind === "local" && same2(p.rootPath, root2)) ?? this.store.createProject({ accountId, title: path25.basename(root2) || root2, rootPath: root2 }), { sessionId: sessionId2 } = await this.createSession(accountId, { type: "session.create", commandId: newUuid(), projectId: project2.id, model: await this.startModel(accountId, info2.model), worktree: { mode: "project_dir" }, title: info2.title?.slice(0, TITLE_MAX) ?? "" }), live = this.liveFor(accountId, sessionId2);
        try {
          let { engineSessionId } = await handler.cliImport(accountId, { ...cmd, commandId: newUuid(), sessionId: sessionId2 }, live.record, !0);
          this.updateRecord(live, { engineSessionId, engineVersion: "cli-import", titleSource: "auto" });
          let { events, partial: partial2 } = handler.cliHistory(accountId, live.record.authMode, cmd);
          await this.appendImported(live, events);
          this.emit(live, "notification", { level: "info", key: partial2 ? "cli_imported_partial" : "cli_imported", text: "Continued from the terminal.", source: "host" });
        } catch (err) {
          this.live.delete(sessionId2), this.store.deleteSession?.(accountId, sessionId2);
          throw err;
        }
        return { sessionId: sessionId2, existing: !1 };
      }
      /** Old messages, with their own times, straight to the store: nothing about them is news to a listener. */
      async appendImported(live, events) {
        for (let from = 0; from < events.length; from += 500) {
          let batch = events.slice(from, from + 500).map((e10) => ({ ...e10, payload: redactEventSecrets(e10.payload) })).filter((e10) => {
            let err = checkEventPayload(e10.kind, e10.payload);
            return err && this.logger.warn("[workbench] dropped an imported event", err), !err;
          }).map(({ kind, payload, ts: ts2, turnId }) => ({ v: 1, id: newUuid(), sessionId: live.id, accountId: live.accountId, seq: live.seq += 1, ts: ts2, turnId, kind, payload }));
          this.store.insertEvents(batch), live.ring.push(...batch), live.ring.length > RING_SIZE && live.ring.splice(0, live.ring.length - RING_SIZE);
          await new Promise((resolve10) => setImmediate(resolve10));
        }
        this.updateRecord(live, { lastSeq: live.seq });
      }
      async createProject(accountId, cmd) {
        if (cmd.sshEnvironmentId) {
          let remote2 = this.hooks.remoteProject?.(accountId, cmd.sshEnvironmentId);
          if (!remote2) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "SSH projects unavailable", { hint: "ssh_environment_not_found" });
          let project3 = this.store.createProject({ accountId, title: cmd.title?.trim() || remote2.rootPath.split("/").filter(Boolean).pop() || "SSH", rootPath: remote2.rootPath, workspaceKind: "remote" });
          return this.store.updateProject(accountId, project3.id, { settings: { ...project3.settings, sshEnvironmentId: cmd.sshEnvironmentId } }), { projectId: project3.id };
        }
        let root2 = await this.authorizedFolder(accountId, cmd), stat3;
        try {
          stat3 = fs22.statSync(root2);
        } catch {
          throw new WorkbenchError("PROJECT_DIR_INVALID", "project folder does not exist", { detail: root2 });
        }
        if (!stat3.isDirectory()) throw new WorkbenchError("PROJECT_DIR_INVALID", "project path is not a folder", { detail: root2 });
        let title2 = cmd.title?.trim() || path25.basename(root2) || root2;
        return { projectId: this.store.createProject({ accountId, title: title2, rootPath: root2 }).id };
      }
      /**
       * UI-03: the folder of `project.create` comes from a desktop-issued folderHandle (verified and
       * resolved to the canonical path); a raw `rootPath` only when the development backdoor is on.
       * Idempotency is handled by dispatch(): a retry with the same commandId returns the stored
       * result even after the handle expired.
       */
      async authorizedFolder(accountId, cmd) {
        let base7;
        if (cmd.parentProjectId !== void 0)
          base7 = this.getProject(accountId, cmd.parentProjectId).rootPath;
        else if (cmd.folderHandle !== void 0) {
          let resolve10 = this.projectFolders.resolveHandle;
          if (!resolve10) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
          base7 = await resolve10(accountId, cmd.folderHandle);
        } else {
          if (!this.projectFolders.allowRawPaths)
            throw new WorkbenchError("FORBIDDEN", "project folders must be chosen with the folder picker", { hint: "raw_path_disabled" });
          let raw2 = cmd.rootPath ?? "";
          if (!path25.isAbsolute(raw2)) throw new WorkbenchError("PROJECT_DIR_INVALID", "project folder must be an absolute path");
          base7 = path25.resolve(raw2);
        }
        if (cmd.childDir === void 0) return base7;
        let child = cmd.childDir;
        if (!child || child === "." || child === ".." || /[\\/\0:\x00-\x1f]/.test(child))
          throw new WorkbenchError("INVALID_COMMAND", "invalid child directory name");
        let candidate = path25.join(base7, child), st2;
        try {
          st2 = fs22.lstatSync(candidate);
        } catch {
          throw new WorkbenchError("PROJECT_DIR_INVALID", "project folder does not exist", { detail: candidate });
        }
        if (st2.isSymbolicLink() || !st2.isDirectory()) throw new WorkbenchError("PROJECT_DIR_INVALID", "project path is not a folder", { detail: candidate });
        let parentReal = fs22.realpathSync.native(base7), childReal = fs22.realpathSync.native(candidate), expectedParent = path25.dirname(childReal);
        if (!(process.platform === "win32" ? expectedParent.toLowerCase() === parentReal.toLowerCase() : expectedParent === parentReal)) throw new WorkbenchError("FORBIDDEN", "child folder must reside directly inside the authorized parent folder");
        return childReal;
      }
      async createSession(accountId, cmd) {
        let tStart = performance2.now(), noFolder = cmd.noFolder === !0;
        if (noFolder) {
          if (!this.scratchRoot) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "no-folder sessions are not available", { hint: "scratch_unavailable" });
          if (cmd.environmentId !== void 0) throw new WorkbenchError("INVALID_COMMAND", "no-folder sessions cannot use a saved environment", { hint: "no_folder_no_environment" });
          if (cmd.worktree?.mode === "auto") throw new WorkbenchError("INVALID_COMMAND", "no-folder sessions do not support git worktrees", { hint: "no_folder_no_worktree" });
        }
        let project2 = noFolder ? this.ensureNoFolderProject(accountId) : this.getProject(accountId, cmd.projectId), environment = null;
        if (cmd.environmentId !== void 0) {
          let envHook = this.hooks.environments;
          if (!envHook) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "saved environments are not available", { hint: "environments_unavailable" });
          if (environment = envHook.resolve(accountId, cmd.environmentId), environment.projectId !== null && environment.projectId !== project2.id)
            throw new WorkbenchError("INVALID_COMMAND", "the environment starts in another project folder", { hint: "environment_project_mismatch" });
        }
        let sshEnvironmentId = cmd.sshEnvironmentId ?? (typeof project2.settings.sshEnvironmentId == "string" ? project2.settings.sshEnvironmentId : null), runnerKind = cmd.runnerKind ?? (project2.workspaceKind === "remote" ? "ssh" : this.defaultRunnerKind);
        if (project2.workspaceKind === "remote" && (runnerKind !== "ssh" || !sshEnvironmentId || sshEnvironmentId !== project2.settings.sshEnvironmentId))
          throw new WorkbenchError("INVALID_COMMAND", "remote project requires its saved SSH environment");
        if (runnerKind === "ssh" && project2.workspaceKind !== "remote") throw new WorkbenchError("INVALID_COMMAND", "SSH runner requires a remote project");
        if (cmd.startedBySessionId && this.getSession(accountId, cmd.startedBySessionId).projectId !== project2.id)
          throw new WorkbenchError("FORBIDDEN", "source session must belong to this project");
        let caps = this.capabilities(runnerKind), policy = await this.policy(accountId);
        if (!caps.remote && policy?.disableDesktopLocalSessions || policy?.disableDesktopCodeMode)
          throw new WorkbenchError("FORBIDDEN", "sessions disabled by managed policy", { hint: "policy_disabled" });
        let authMode = cmd.authMode ?? this.setting(accountId, "auth.mode"), { model, entry: entry2 } = await this.checkModel(
          accountId,
          authMode,
          runnerKind,
          cmd.model !== void 0 ? cmd.model : this.setting(accountId, "defaults.model"),
          cmd.model !== void 0
        ), efforts2 = this.allowedEfforts(caps, entry2), effort, permissionMode;
        if (cmd.permissionMode !== void 0) {
          let problem = this.permissionModeProblem(accountId, caps, cmd.permissionMode, policy, model ?? entry2?.id);
          // What a "Don't ask" session starts stays in it, also when nobody can pick the mode any more.
          let stays = problem?.hint === "mode_dontAsk_unavailable" && caps.permissionModes.includes(DONT_ASK) && cmd.startedBySessionId && this.getSession(accountId, cmd.startedBySessionId).permissionMode === DONT_ASK;
          if (problem && !stays) throw problem;
          permissionMode = cmd.permissionMode;
        } else
          permissionMode = this.defaultPermissionMode(accountId, project2, caps, policy, model ?? entry2?.id).permissionMode;
        if (cmd.effort !== void 0) {
          if (cmd.effort !== null && !efforts2.includes(cmd.effort))
            throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `effort ${cmd.effort} is not available for this model`, { detail: model, hint: "effort_unsupported" });
          effort = cmd.effort;
        } else {
          let fallback = this.setting(accountId, "defaults.effort");
          effort = fallback && efforts2.includes(fallback) ? fallback : null;
        }
        let collabConfig = null;
        if (this.hooks.collab)
          collabConfig = await this.hooks.collab.resolveInitialSessionConfig(accountId, model, effort, cmd.collabConfig ?? null);
        else if (cmd.collabConfig) {
          let members = cmd.collabConfig.members ?? [], issues = validateCollabMembers(members, { discussionRounds: cmd.collabConfig.discussionRounds });
          if (issues.length > 0) throw new WorkbenchError("INVALID_COMMAND", "invalid collaboration configuration", { detail: issues[0].message });
          collabConfig = {
            enabled: cmd.collabConfig.enabled === !0,
            leader: {
              model,
              channelId: entry2?.channelId ?? cmd.collabConfig.leader?.channelId ?? null,
              effort,
              name: cmd.collabConfig.leader?.name ?? null,
              identity: cmd.collabConfig.leader?.identity ?? null
            },
            members,
            autoGrantCeiling: cmd.collabConfig.autoGrantCeiling ?? DEFAULT_AUTO_GRANT_CEILING,
            discussionRounds: cmd.collabConfig.discussionRounds ?? null
          };
        } else {
          let rawDefaults = this.setting(accountId, "defaults.collab");
          rawDefaults && (rawDefaults.enabled || rawDefaults.customized) && (collabConfig = {
            enabled: rawDefaults.enabled === !0,
            leader: { model, channelId: entry2?.channelId ?? null, effort, name: null, identity: null },
            members: Array.isArray(rawDefaults.members) ? [...rawDefaults.members] : [],
            autoGrantCeiling: rawDefaults.autoGrantCeiling ?? DEFAULT_AUTO_GRANT_CEILING,
            discussionRounds: rawDefaults.discussionRounds ?? null
          });
        }
        let additionsEnabled = cmd.promptAdditions ?? this.setting(accountId, "promptAdditions.enabled"), append = buildPromptAppend({
          enabled: additionsEnabled,
          platform: this.platform,
          ...runnerKind === "local-claude" ? {} : { powershellOnly: !1 },
          model,
          customInstructions: this.setting(accountId, "customInstructions"),
          // 0.6.2 (follow-up 2): a collaboration child gets its member's role description.
          memberRole: cmd.startedBySessionId ? this.collabPrompt?.takeChildRole?.(accountId, cmd.commandId) ?? null : null,
          // C4 (prompt additions v2) + 0.6.0 C6 (collab-mode when Collaboration Mode is enabled):
          behaviors: {
            summaries: this.setting(accountId, "summaries.enabled") !== !1,
            unrelatedTask: this.setting(accountId, "unrelatedTask.mode"),
            ...collabConfig?.enabled ? { collab: !0, collabRoster: this.collabPrompt?.rosterPrompt(accountId, null, collabConfig) ?? null } : {}
          }
        }), extraDirs = await this.authorizedAdditionalFolders(accountId, cmd, environment?.additionalDirectories ?? []), thinking2 = null, wantedThinking = cmd.thinking !== void 0 ? cmd.thinking : this.setting(accountId, "defaults.thinking");
        if (wantedThinking && wantedThinking.mode !== "default") {
          let verdict = await this.checkThinking(accountId, authMode, runnerKind, model, wantedThinking, !1, null);
          if (verdict.ok) thinking2 = wantedThinking;
          else if (cmd.thinking !== void 0) throw thinkingError(verdict.reason);
        }
        let id = newUuid(), title2 = cmd.title?.trim() ?? "", worktreeDefault = environment?.worktree ?? this.setting(accountId, "worktree.enabledByDefault") === !0, worktreeMode = cmd.worktree?.mode ?? (worktreeDefault ? "auto" : "project_dir"), explicitMode = cmd.worktree !== void 0 || environment?.worktree === !1;
        if (caps.remote && (cmd.environmentId || cmd.additionalDirectories?.length || cmd.worktree?.mode === "auto"))
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "remote directories and worktrees require the remote transport");
        // Only the engine on this computer has the subagents of the workbench.
        if (cmd.agent && (caps.remote || runnerKind === "wsl")) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "a subagent cannot run this session", { hint: "subagent_needs_this_computer" });
        let tPlace = performance2.now(), childPlacement = this.childPlacements.get(childPlacementKey(accountId, cmd.commandId)) ?? null, shared3 = childPlacement?.kind === "share_cwd" ? this.sharedChildFolder(accountId, cmd, childPlacement.fromSessionId, project2.id, caps.remote) : null, placed = shared3 || (noFolder ? { cwd: resolveScratchDir(this.scratchRoot, id, this.platform), worktreePath: null, branch: null, baseRef: null, notice: null } : caps.remote ? { cwd: project2.rootPath, worktreePath: null, branch: null, baseRef: null, notice: null } : await this.placeSession({ accountId, sessionId: id, project: project2, worktreeMode, worktreeModeExplicit: explicitMode, title: title2 })), placeMs = performance2.now() - tPlace, worktreeRoot = childPlacement?.kind === "own_worktree" && placed.worktreePath ? [placed.worktreePath] : [], additionalDirectories = engineDirectories(placed.cwd, [...worktreeRoot, ...extraDirs], this.platform).slice(1);
        this.hooks.environments?.pin(accountId, id, cmd.environmentId ?? null);
        let record4;
        try {
          record4 = this.store.createSession({
            id,
            accountId,
            projectId: project2.id,
            title: title2,
            titleSource: title2 ? "user" : "auto",
            runnerKind,
            engineSessionId: newUuid(),
            engineVersion: null,
            cwd: placed.cwd,
            additionalDirectories,
            model,
            effort,
            permissionMode,
            authMode,
            promptAdditionsEnabled: additionsEnabled,
            promptAdditionsVersion: append.version,
            promptAppend: append.text,
            worktreePath: placed.worktreePath,
            branch: placed.branch,
            baseRef: placed.baseRef ?? null,
            parentSessionId: null,
            forkFromMessageId: null,
            thinking: thinking2,
            agent: cmd.agent ?? null,
            environmentId: cmd.environmentId ?? null,
            sshEnvironmentId,
            startedBySessionId: cmd.startedBySessionId ?? null,
            scheduleTrigger: this.scheduleTriggers.get(cmd.commandId) ?? null,
            collabConfig
          });
        } catch (err) {
          try {
            this.hooks.environments?.forget(accountId, id);
          } catch {
          }
          throw err;
        }
        let live = this.ensureLive(record4);
        return this.emit(live, "session.created", {
          projectId: project2.id,
          title: title2,
          cwd: record4.cwd,
          model,
          effort,
          permissionMode,
          authMode,
          runnerKind,
          promptAdditions: { enabled: additionsEnabled, version: append.version },
          forkedFrom: null,
          sshEnvironmentId: record4.sshEnvironmentId,
          startedBySessionId: record4.startedBySessionId,
          ...record4.startedBySessionId ? { parentSessionId: record4.startedBySessionId } : {},
          scheduleTrigger: record4.scheduleTrigger,
          additionalDirectories: [...record4.additionalDirectories],
          worktreePath: record4.worktreePath,
          branch: record4.branch,
          baseRef: record4.baseRef,
          worktreeNotice: placed.notice ?? null,
          agent: record4.agent,
          ...noFolder ? { noFolder: !0 } : {}
        }), this.emit(live, "session.state", { state: "idle", previous: null, reason: "created" }), !noFolder && cmd.permissionMode !== void 0 && cmd.rememberMode !== !1 && this.rememberPermissionMode(accountId, project2.rootPath, permissionMode), this.logTiming(`[workbench-timing] createSession placeSession=${placeMs.toFixed(1)}ms total=${(performance2.now() - tStart).toFixed(1)}ms worktree=${!!placed.worktreePath} noFolder=${noFolder}`), { sessionId: id };
      }
      /**
       * `session.create` additionalDirectories: each must be an existing folder (absolute; the
       * contract already refused relative / UNC paths). Returned resolved, de-duplicated, without cwd.
       */
      checkAdditionalDirectories(dirs) {
        let resolved = [];
        for (let dir of dirs) {
          if (!path25.isAbsolute(dir)) throw new WorkbenchError("PROJECT_DIR_INVALID", "additional folder must be an absolute path", { detail: dir, hint: "additional_directory" });
          let abs = path25.resolve(dir);
          try {
            abs = fs22.realpathSync.native(abs);
          } catch {
          }
          let stat3;
          try {
            stat3 = fs22.statSync(abs);
          } catch {
            throw new WorkbenchError("PROJECT_DIR_INVALID", "additional folder does not exist", { detail: abs, hint: "additional_directory" });
          }
          if (!stat3.isDirectory()) throw new WorkbenchError("PROJECT_DIR_INVALID", "additional folder is not a folder", { detail: abs, hint: "additional_directory" });
          resolved.push(abs);
        }
        return resolved;
      }
      /**
       * S-15: extra folders of `session.create` come from desktop-issued folder handles (verified like
       * `project.create`, canonical path); raw paths only behind the development backdoor. Volume
       * roots, the Windows / Program Files folders, the home folder itself and protected roots
       * (DATA_ROOT) are refused even when picked.
       *
       * C4 (W4-ENVIRONMENTS) `hostFolders`: the extra folders of a saved environment. They are not
       * renderer input: the environment service stores project ids of this account and resolves them
       * to the projects' root folders (registered earlier through project.create or an environment
       * folder handle), so they skip the handle / raw-path gate. They still get the same treatment as
       * every other extra folder: real path, must exist, protected-folder check, de-duplication, and
       * they count towards ADDITIONAL_DIRECTORIES_MAX together with the command's folders.
       */
      async authorizedAdditionalFolders(accountId, cmd, hostFolders = []) {
        let raw2 = cmd.additionalDirectories ?? [], handles = cmd.additionalFolderHandles ?? [];
        if (raw2.length + handles.length > ADDITIONAL_DIRECTORIES_MAX)
          throw new WorkbenchError("INVALID_COMMAND", `at most ${ADDITIONAL_DIRECTORIES_MAX} additional folders`, { hint: "additional_directory" });
        if (raw2.length > 0 && !this.projectFolders.allowRawPaths)
          throw new WorkbenchError("FORBIDDEN", "additional folders must be chosen with the folder picker", { hint: "raw_path_disabled" });
        let dirs = [...this.checkAdditionalDirectories([...hostFolders])];
        for (let handle of handles) {
          let resolve10 = this.projectFolders.resolveHandle;
          if (!resolve10) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
          dirs.push(await resolve10(accountId, handle));
        }
        dirs.push(...this.checkAdditionalDirectories(raw2));
        for (let dir of dirs)
          if (this.isProtectedFolder(dir)) throw new WorkbenchError("FORBIDDEN", "this folder cannot be added to a session", { detail: dir, hint: "folder_not_allowed" });
        let seen = /* @__PURE__ */ new Set(), unique = dirs.filter((d) => {
          let k2 = this.platform === "win32" ? d.toLowerCase() : d;
          return seen.has(k2) ? !1 : (seen.add(k2), !0);
        });
        if (unique.length > ADDITIONAL_DIRECTORIES_MAX)
          throw new WorkbenchError("INVALID_COMMAND", `at most ${ADDITIONAL_DIRECTORIES_MAX} additional folders`, { hint: "additional_directory" });
        return unique;
      }
      isProtectedFolder(dir) {
        let win = this.platform === "win32", P2 = win ? path25.win32 : path25.posix, norm3 = (p) => {
          let r = P2.resolve(p);
          try {
            r = fs22.realpathSync.native(r);
          } catch {
          }
          return r = r.replace(/[\\/]+$/, "") || r, win ? r.toLowerCase() : r;
        }, target = norm3(dir);
        if (win ? /^[a-z]:$/.test(target) : target === "" || target === "/") return !0;
        let exact = [os4.homedir()], within2 = [...this.projectFolders.protectedRoots ?? []];
        return win ? within2.push(
          process.env.SystemRoot ?? "",
          process.env.windir ?? "",
          process.env.ProgramFiles ?? "",
          process.env["ProgramFiles(x86)"] ?? "",
          "C:\\Windows",
          "C:\\Program Files",
          "C:\\Program Files (x86)"
        ) : within2.push("/etc", "/usr", "/bin", "/sbin", "/System", "/Library"), exact.some((e10) => e10 && norm3(e10) === target) ? !0 : within2.some((root2) => {
          if (!root2) return !1;
          let r = norm3(root2);
          return target === r || target.startsWith(r + (win ? "\\" : "/"));
        });
      }
      /**
       * C2: where a new session works. Without a prepareSession hook (or when it returns null) = the
       * project folder. A hook result must name an existing absolute folder; anything else refuses
       * the command (WORKSPACE_IO_ERROR hint `worktree_invalid`) rather than starting an engine in an
       * unexpected place.
       */
      /**
       * 0.6.1 (D7) `share_cwd`: the starting session's current folder, without its worktree (the child
       * owns no tree: archiving it never touches the leader's worktree; the worktree service counts it
       * as a session sharing the tree). Only for the session named in `startedBySessionId`.
       */
      sharedChildFolder(accountId, cmd, fromSessionId, projectId, remote2) {
        if (cmd.startedBySessionId !== fromSessionId) throw new WorkbenchError("FORBIDDEN", "a child session can only share the folder of the session that started it");
        let source = this.getSession(accountId, fromSessionId);
        if (source.projectId !== projectId) throw new WorkbenchError("FORBIDDEN", "source session must belong to this project");
        if (!remote2) {
          let stat3 = null;
          try {
            stat3 = fs22.statSync(source.cwd);
          } catch {
            stat3 = null;
          }
          if (!stat3?.isDirectory()) throw new WorkbenchError("WORKSPACE_IO_ERROR", "the leader session folder is missing", { detail: source.cwd, hint: "worktree_invalid" });
        }
        return { cwd: source.cwd, worktreePath: null, branch: null, baseRef: null, notice: null };
      }
      async placeSession(req2) {
        let fallback = { cwd: req2.project.rootPath, worktreePath: null, branch: null }, hook = this.hooks.prepareSession;
        if (!hook) return fallback;
        let result2 = await hook(req2);
        if (result2 == null) return fallback;
        let invalid8 = (why) => new WorkbenchError("WORKSPACE_IO_ERROR", `worktree preparation returned ${why}`, { hint: "worktree_invalid" });
        if (typeof result2.cwd != "string" || !path25.isAbsolute(result2.cwd)) throw invalid8("no absolute working folder");
        let stat3;
        try {
          stat3 = fs22.statSync(result2.cwd);
        } catch {
          throw invalid8("a missing working folder");
        }
        if (!stat3.isDirectory()) throw invalid8("a working folder that is not a folder");
        if (result2.worktreePath !== null && (typeof result2.worktreePath != "string" || !path25.isAbsolute(result2.worktreePath))) throw invalid8("a bad worktree path");
        if (result2.branch !== null && (typeof result2.branch != "string" || result2.branch.length === 0 || result2.branch.length > 250)) throw invalid8("a bad branch name");
        let baseRef = result2.baseRef ?? null;
        if (baseRef !== null && (typeof baseRef != "string" || baseRef.length === 0 || baseRef.length > 250)) throw invalid8("a bad base ref");
        let notice = result2.notice ?? null;
        if (notice !== null && !WORKTREE_NOTICES.includes(notice)) throw invalid8("an unknown notice");
        return { cwd: path25.resolve(result2.cwd), worktreePath: result2.worktreePath === null ? null : path25.resolve(result2.worktreePath), branch: result2.branch, baseRef, notice };
      }
      /** Auto title from the first message: the injected provider when it gives a non-empty string, else deriveTitle. */
      autoTitle(text9) {
        let provider2 = this.hooks.titleProvider;
        if (provider2)
          try {
            let title2 = provider2(text9), trimmed = typeof title2 == "string" ? title2.trim() : "";
            if (trimmed) return Array.from(trimmed).slice(0, TITLE_MAX).join("").trim();
          } catch (err) {
            this.logger.warn("[workbench] title provider failed; using the default title", err);
          }
        return deriveTitle(text9);
      }
      async sendMessage(accountId, sessionId2, text9, attachmentIds2, mentions2, client, steerPriority, queueItemId = null, extra = {}, onBusy = "steer", automationToken, note = null) {
        let live = this.liveFor(accountId, sessionId2);
        // An engine that starts for a context report is not a turn to add something to: the message starts its own.
        await live.quietStart?.catch(() => {});
        this.assertNotArchived(live);
        let cleanMentions = mentions2.map((m) => ({ path: normalizeWorkspacePath(m.path) })), refs = [], blocks = [];
        if (attachmentIds2.length > 0) {
          if (!this.attachments) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "attachments are not available yet", { hint: "attachments_service_missing" });
          ({ refs, blocks } = await this.attachments.resolve(accountId, sessionId2, attachmentIds2));
        }
        // `@server:uri` in what the user writes: the engine leaves it as text here, so the resource comes along.
        this.hooks.mcpResources && text9.includes("@") && !this.automation.has(sessionId2) && !this.hooks.runnerOriginForClient?.(accountId, client) && blocks.push(...await this.hooks.mcpResources(live.record, text9).catch((err) => (this.logger.warn("[workbench] MCP resources of a message not read", err?.code ?? err?.name ?? "failed"), [])));
        let messageId = newUuid();
        if (live.closing || this.automation.has(sessionId2) && this.automation.get(sessionId2) !== automationToken) throw new WorkbenchError("SESSION_BUSY", "session is reserved");
        let origin = this.automation.get(sessionId2)?.ready ? { kind: "automation" } : this.hooks.runnerOriginForClient?.(accountId, client) ?? void 0, leaderNote = this.collabPrompt?.takeLeaderNote(accountId, sessionId2) ?? null, edits = origin || text9.startsWith("/") ? null : this.documents.note(accountId, sessionId2), runnerMessage = { messageId, blocks: [...leaderNote ? [{ type: "text", text: leaderNote }] : [], ...note ? [{ type: "text", text: note }] : [], ...edits ? [{ type: "text", text: edits.text }] : [], ...text9 ? [{ type: "text", text: text9 }] : [], ...blocks], ...origin ? { origin } : {} }, steer = live.busy || BUSY_STATES.has(live.state), priority = steerPriority ?? "next";
        if (steer) {
          if (onBusy === "reject") throw new WorkbenchError("SESSION_BUSY", "target session is busy", { hint: "session_busy" });
          return this.emit(live, "message.user", { messageId, text: text9, attachments: refs, mentions: cleanMentions, delivery: "steer", priority, status: "queued", client, queueItemId, ...extra }), await (await this.ensureRunner(live)).steer(runnerMessage, priority), edits?.sent(), { messageId, delivery: "steer" };
        }
        if (live.busy = !0, this.emit(live, "message.user", { messageId, text: text9, attachments: refs, mentions: cleanMentions, delivery: "turn", priority: null, status: "sent", client, queueItemId, ...extra }), live.record.titleSource === "auto" && !live.record.title && text9.trim()) {
          let title2 = this.autoTitle(text9);
          title2 && this.rename(live, title2, "auto");
        }
        await this.openTurn(live, runnerMessage);
        edits?.sent();
        return { messageId, delivery: "turn" };
      }
      /** Give a message to the engine as a new turn (`live.busy` is set). A stop pressed on the way there is carried out as soon as the engine has it. */
      async openTurn(live, message) {
        let opening = live.opening = { stop: !1 }, rs;
        try {
          rs = await this.ensureRunner(live, "running");
          live.state !== "running" && live.state !== "stopping" && this.setState(live, "running", "message"), await rs.send(message);
        } catch (err) {
          throw live.busy = !1, live.state !== "error" && this.setState(live, "error", err instanceof WorkbenchError ? err.code : "INTERNAL"), err;
        } finally {
          live.opening = null;
        }
        opening.stop && await rs.interrupt().catch((err) => this.logger.warn("[workbench] a stop during the start of a turn failed", err));
      }
      async queueAdd(accountId, cmd, client) {
        let live = this.liveFor(accountId, cmd.sessionId);
        await live.quietStart?.catch(() => {});
        this.assertNotArchived(live);
        let itemId = newUuid(), idle = !live.busy && !BUSY_STATES.has(live.state);
        if (idle && live.queue.length === 0) {
          let sent = await this.sendMessage(accountId, cmd.sessionId, cmd.text, cmd.attachmentIds ?? [], cmd.mentions ?? [], client, null, itemId);
          return { itemId, sentNow: !0, messageId: sent.messageId };
        }
        if (live.queue.length >= 100) throw new WorkbenchError("SESSION_BUSY", "queue is full", { hint: "queue_full" });
        let refs = [];
        if ((cmd.attachmentIds ?? []).length > 0) {
          if (!this.attachments) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "attachments are not available yet", { hint: "attachments_service_missing" });
          refs = (await this.attachments.resolve(accountId, live.id, cmd.attachmentIds ?? [])).refs;
        }
        return live.queue.push({
          itemId,
          text: cmd.text,
          attachments: refs,
          mentions: (cmd.mentions ?? []).map((m) => ({ path: normalizeWorkspacePath(m.path) })),
          createdAt: nowIso(),
          client
        }), this.emit(live, "queue.updated", { items: [...live.queue], reason: "added" }), idle && await this.drainQueue(live), { itemId, sentNow: !1, messageId: null };
      }
      /** After a normal turn end, send the first queued message as a new turn (one per turn). */
      async drainQueue(live) {
        if (live.busy || BUSY_STATES.has(live.state) || live.state === "archived" || live.queue.length === 0) return;
        let item = live.queue[0];
        try {
          await this.deliverQueued(live, item);
        } catch (err) {
          this.logger.warn("[workbench] queued message failed to send", err);
          let code = err instanceof WorkbenchError ? err.code : "INTERNAL";
          live.queue.includes(item) && this.emit(live, "notification", { level: "warning", key: "queue_send_failed", text: `The queued message was not sent (${code}). It stays in the queue until you send it.`, source: "host" });
        }
      }
      /**
       * Send one queued message with its files and mentions. When it fails before it became a message of
       * the conversation it goes back to its place, so nothing typed is ever lost; the queue is then held
       * until the user acts (no automatic retry).
       */
      async deliverQueued(live, item, priority = null) {
        let index = live.queue.indexOf(item);
        live.queue.splice(index, 1), this.emit(live, "queue.updated", { items: [...live.queue], reason: "sent" });
        try {
          return await this.sendMessage(live.accountId, live.id, item.text, item.attachments.map((a) => a.attachmentId), item.mentions, item.client, priority, item.itemId);
        } catch (err) {
          throw live.ring.some((e10) => e10.kind === "message.user" && e10.payload.queueItemId === item.itemId) || (live.queue.splice(Math.min(index, live.queue.length), 0, item), this.emit(live, "queue.updated", { items: [...live.queue], reason: "added" })), err;
        }
      }
      /** "Send now" of one queued message: a new turn when idle, otherwise into the running turn. */
      async queueSendNow(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let item = live.queue.find((q10) => q10.itemId === cmd.itemId);
        if (!item) throw new WorkbenchError("INVALID_COMMAND", "the message is no longer in the queue", { hint: "queue_item_not_found" });
        return this.deliverQueued(live, item, "next");
      }
      /** The result of a `!` command, for the engine only: the window already shows it as a card. */
      async deliverShellResult(accountId, event) {
        let live = this.liveFor(accountId, event.sessionId);
        await live.quietStart?.catch(() => {});
        if (live.state === "archived" || live.closing || this.automation.has(live.id)) return !1;
        let message = { messageId: newUuid(), blocks: [{ type: "text", text: shellDeliveryText(event) }] };
        if (live.busy || BUSY_STATES.has(live.state)) return await (await this.ensureRunner(live)).steer(message, "next"), !0;
        live.busy = !0, await this.openTurn(live, message);
        return !0;
      }
      /** C2 / PANEL-14: stop one background task; the main turn and other tasks continue. */
      async stopBackgroundTask(accountId, sessionId2, taskId) {
        let rs = this.liveFor(accountId, sessionId2).runner;
        if (!rs) return { stopped: !1 };
        if (!rs.stopTask) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "this engine cannot stop single background tasks", { hint: "stop_task_unsupported" });
        return { stopped: await rs.stopTask(taskId) };
      }
      /** Move a running foreground command or subagent to the background; the turn goes on. */
      async backgroundTool(accountId, sessionId2, toolUseId) {
        let rs = this.liveFor(accountId, sessionId2).runner;
        if (!rs) return { moved: !1 };
        if (!rs.backgroundTool) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "this engine cannot move a running task to the background", { hint: "background_tool_unsupported" });
        return { moved: await rs.backgroundTool(toolUseId) };
      }
      /** Ultracode of one session: kept with it, and part of every later engine start. Needs a model with the level xhigh. */
      async setUltracode(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        if (cmd.on) {
          if (live.record.runnerKind !== "local-claude") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "ultracode is available for sessions on this computer only", { hint: "ultracode_unsupported" });
          let caps = this.capabilities(live.record.runnerKind), catalog = await this.listModels(accountId, live.record.authMode, live.record.runnerKind), model = live.record.model, entry2 = catalog?.find((m) => model === null ? m.isDefault : m.id === model) ?? null;
          if (!this.allowedEfforts(caps, entry2).includes("xhigh")) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "ultracode is not available for this model", { detail: model, hint: "ultracode_unsupported" });
        }
        return await this.serialConfig(live, () => this.applyUltracode(live, cmd.on, cmd.commandId)), {};
      }
      async applyUltracode(live, on, commandId) {
        if (live.record.ultracode === on) return;
        await this.applyConfig(live, "ultracode", on ? "on" : "off", commandId, (rs) => {
          if (rs.setUltracode) return rs.setUltracode(on);
          if (on) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "this engine has no ultracode", { hint: "ultracode_unsupported" });
        }, () => this.updateRecord(live, { ultracode: on ? 1 : 0 }));
      }
      worktreeCommands() {
        let handlers = this.hooks.worktreeCommands;
        if (!handlers) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "worktree management is not available", { hint: "worktree_unavailable" });
        return handlers;
      }
      /**
       * C2 + W2: diff line comments as one user message. `commentIds` are the diff panel's saved
       * drafts (hooks.diffComments resolves and checks them; marked submitted after delivery).
       */
      async submitDiffComments(accountId, cmd, client) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let raw2;
        if (cmd.commentIds) {
          let source = this.hooks.diffComments;
          if (!source) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "saved diff comments are not available", { hint: "diff_comments_unavailable" });
          if (raw2 = await source.resolve(accountId, cmd.sessionId, cmd.commentIds), !Array.isArray(raw2) || raw2.length === 0) throw new WorkbenchError("INVALID_COMMAND", "no diff comments to submit", { hint: "empty_comments" });
        } else
          raw2 = cmd.comments ?? [];
        let comments = raw2.map((x2) => ({ ...x2, path: normalizeWorkspacePath(x2.path) })), text9 = renderDiffComments(cmd.text ?? "", comments), result2 = await this.sendMessage(accountId, cmd.sessionId, text9, [], [], client, null, null, { diffComments: comments });
        if (cmd.commentIds && this.hooks.diffComments?.submitted)
          try {
            await this.hooks.diffComments.submitted(accountId, cmd.sessionId, cmd.commentIds, result2.messageId);
          } catch (err) {
            this.logger.warn("[workbench] marking diff comments submitted failed", err);
          }
        return result2;
      }
      /**
       * C2: host-side domain packages (workspace watcher / git: W2-WORKTREE, W2-DIFF, W2-FILES; dev
       * servers: W2-PREVIEW, W2-BROWSER) publish their session events through here so they get the
       * normal envelope, persistence (durable kinds) and fan-out. Only HOST_EVENT_KINDS; the payload is
       * validated like every event (invalid = dropped and logged, thrown in strict test mode). Returns
       * the event, or null when it was dropped.
       */
      emitHostEvent(accountId, sessionId2, kind, payload) {
        if (!HOST_EVENT_KINDS.includes(kind)) throw new WorkbenchError("INVALID_COMMAND", `${String(kind)} is not a host event`);
        let live = this.liveFor(accountId, sessionId2);
        return this.emit(live, kind, payload);
      }
      async interrupt(accountId, sessionId2) {
        let live = this.liveFor(accountId, sessionId2);
        if (live.summarizing) return live.summarizing.cancel(), { wasRunning: !0 };
        if (live.opening) return live.opening.stop = !0, live.state !== "stopping" && this.setState(live, "stopping", "interrupt"), { wasRunning: !0 };
        return !(live.busy || BUSY_STATES.has(live.state)) || !live.runner ? { wasRunning: !1 } : (live.state !== "stopping" && this.setState(live, "stopping", "interrupt"), this.cancelHostRequests(live, "interrupted"), await live.runner.interrupt(), { wasRunning: !0 });
      }
      /** Run config changes of one session one at a time (a failure does not block the next one). */
      serialConfig(live, fn) {
        let run3 = live.configChain.then(fn, fn);
        return live.configChain = run3.catch(() => {
        }), run3;
      }
      /**
       * PERM-06 / MODEL-01: `requested` first; the engine must confirm before the value is stored and
       * `applied` goes out; on failure `rejected` and the old value stays. An engine that is still
       * booting is waited for, so it never keeps the old value while the record says the new one.
       */
      async applyConfig(live, field, value, commandId, apply, persist) {
        let previous = (field === "model" ? live.record.model : field === "effort" ? live.record.effort : field === "ultracode" ? live.record.ultracode ? "on" : "off" : live.record.permissionMode) ?? null;
        this.emit(live, "session.config", { field, value, previous, phase: "requested", commandId, error: null });
        field === "permissionMode" && (live.modeChanges = (live.modeChanges ?? 0) + 1);
        try {
          let rs = live.runner ?? (live.starting ? await live.starting.catch(() => null) : null);
          rs && await apply(rs), persist(), this.emit(live, "session.config", { field, value, previous, phase: "applied", commandId, error: null });
        } catch (err) {
          throw this.emit(live, "session.config", { field, value, previous, phase: "rejected", commandId, error: toErrorBody(err) }), err;
        } finally {
          field === "permissionMode" && live.modeChanges--;
        }
      }
      /** A runner that cannot change this at run time refuses while its engine is up (the next start would use the new value anyway). */
      assertRuntimeChange(live, caps, what) {
        if (!caps[what] && (live.runner || live.starting))
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `this engine cannot ${what === "setModel" ? "switch models" : "change effort"} while it runs`, { hint: `${what}_unsupported` });
      }
      /**
       * An engine takes bypassPermissions only when it was started with it allowed. One from before the user
       * turned the setting on ends here, and the next message resumes the conversation in the new mode; a running
       * turn is not cut off: it goes on accepting edits (still asking for the rest) and the engine ends after it.
       */
      async restartForBypass(live, rs) {
        if (live.busy || BUSY_STATES.has(live.state)) {
          await rs.setPermissionMode("acceptEdits");
          live.refreshAfterTurn = !0;
        } else await this.closeRunner(live);
      }
      async setPermissionMode(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let problem = this.permissionModeProblem(accountId, this.capabilities(live.record.runnerKind), cmd.mode, await this.policy(accountId), live.record.model);
        if (problem) throw problem;
        await this.serialConfig(live, () => this.applyConfig(live, "permissionMode", cmd.mode, cmd.commandId, (rs) => cmd.mode === "bypassPermissions" && live.engineBypass === !1 ? this.restartForBypass(live, rs) : rs.setPermissionMode(cmd.mode), () => {
          this.updateRecord(live, { permissionMode: cmd.mode });
          let project2 = this.store.getProject(accountId, live.record.projectId);
          project2 && this.rememberPermissionMode(accountId, project2.rootPath, cmd.mode);
        }));
        await this.answerEditsByMode(live);
        return {};
      }
      /**
       * MODEL-01 / MODEL-02: the new model must be offered; an effort sent along must fit it. When it
       * comes without an effort and the current effort does not fit the new model, the effort is reset
       * to the engine default (null) after the model switch and a `notification` (effort_reset) says so.
       * History and the engine session stay as they are.
       */
      async setModel(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let caps = this.capabilities(live.record.runnerKind);
        this.assertRuntimeChange(live, caps, "setModel");
        let previousModel = live.record.model, { model, entry: entry2 } = await this.checkModel(accountId, live.record.authMode, live.record.runnerKind, cmd.model, !0), efforts2 = this.allowedEfforts(caps, entry2);
        if (cmd.effort !== void 0 && cmd.effort !== null) {
          if (!efforts2.includes(cmd.effort)) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `effort ${cmd.effort} is not available for this model`, { detail: model, hint: "effort_unsupported" });
          this.assertRuntimeChange(live, caps, "setEffort");
        }
        let switchedChannelName = null;
        if (previousModel !== null && previousModel !== model && entry2?.channelId) {
          let providerChannels = this.catalogMetadata(accountId, live.record.authMode)?.channels.filter((c10) => c10.provider === entry2.provider) ?? [];
          if (providerChannels.length > 1) {
            let nextChannel = providerChannels.find((c10) => c10.id === entry2.channelId) ?? null;
            if (nextChannel) {
              let previousEntry = (await this.listModels(accountId, live.record.authMode, live.record.runnerKind))?.find((m) => m.id === previousModel) ?? null;
              (!previousEntry || previousEntry.channelId !== entry2.channelId) && (switchedChannelName = nextChannel.name);
            }
          }
        }
        return await this.serialConfig(live, async () => {
          await this.leaveAutoMode(live, model ?? entry2?.id, cmd.commandId);
          await this.applyConfig(live, "model", model, cmd.commandId, (rs) => rs.setModel(model), () => this.updateRecord(live, { model })), switchedChannelName && this.emit(live, "notification", {
            level: "info",
            key: "channel_switched",
            source: "host",
            text: switchedChannelName
          });
          let current = live.record.effort;
          if (cmd.effort !== void 0) {
            let effort = cmd.effort;
            effort !== current && await this.applyConfig(live, "effort", effort, cmd.commandId, (rs) => rs.setEffort(effort), () => this.updateRecord(live, { effort }));
          } else current !== null && !efforts2.includes(current) && (await this.applyConfig(live, "effort", null, cmd.commandId, (rs) => rs.setEffort(null), () => this.updateRecord(live, { effort: null })), this.emit(live, "notification", {
            level: "info",
            key: "effort_reset",
            source: "host",
            text: `Thinking effort "${current}" is not supported by ${model ?? "the default model"}; it was reset to the model default.`
          }));
          efforts2.includes("xhigh") || await this.applyUltracode(live, !1, cmd.commandId);
          await this.restartForThinking(live);
        }), {};
      }
      /** What the engine is started with for the session's thinking choice; the choice may not fit its model. */
      async thinkingEnv(live) {
        let { authMode, runnerKind, model, thinking: thinking2 } = live.record, verdict = thinking2 ? await this.checkThinking(live.accountId, authMode, runnerKind, model, thinking2, !1, null) : null;
        return JSON.stringify(verdict?.ok ? verdict.env : {});
      }
      /**
       * The engine reads the thinking choice when it starts: when the choice means something else for the new model, it starts
       * again, but not while a turn or work in the background would end with it. Then the end of a later turn looks again.
       */
      async restartForThinking(live) {
        live.thinkingBehind = !1;
        if (!live.record.thinking || !live.runner || await this.thinkingEnv(live) === live.engineThinking || !live.runner) return;
        live.busy || BUSY_STATES.has(live.state) || live.starting || live.runner.turnAhead?.() || live.runner.backgroundCount?.() > 0 ? live.thinkingBehind = !0 : await this.closeRunner(live);
      }
      /** An engine that was marked during a turn ends now; messages that wait in it for the next turn are answered first. */
      refreshEngine(live) {
        if (!live.refreshAfterTurn || live.busy || live.starting || live.runner?.turnAhead?.()) return;
        live.refreshAfterTurn = !1, this.closeRunner(live).catch((err) => this.logger.warn("[workbench] engine refresh failed", err));
      }
      /** Auto mode ends when the model has none: back to Manual, and the session says so. */
      async leaveAutoMode(live, model, commandId) {
        if (live.record.permissionMode !== "auto" || modelSupportsAutoMode(model)) return;
        await this.applyConfig(live, "permissionMode", "default", commandId, (rs) => rs.setPermissionMode("default"), () => this.updateRecord(live, { permissionMode: "default" }));
        this.emit(live, "notification", { level: "info", key: "auto_mode_reset", source: "host", text: `Auto mode is not available for ${model ?? "the default model"}; permissions are back to Manual.` });
      }
      async setEffort(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        let caps = this.capabilities(live.record.runnerKind);
        if (this.assertRuntimeChange(live, caps, "setEffort"), cmd.effort !== null) {
          let catalog = await this.listModels(accountId, live.record.authMode, live.record.runnerKind), model = live.record.model, entry2 = catalog?.find((m) => model === null ? m.isDefault : m.id === model) ?? null;
          if (!this.allowedEfforts(caps, entry2).includes(cmd.effort))
            throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `effort ${cmd.effort} is not available for this model`, { detail: live.record.model, hint: "effort_unsupported" });
        }
        return await this.serialConfig(live, () => this.applyConfig(live, "effort", cmd.effort, cmd.commandId, (rs) => rs.setEffort(cmd.effort), () => this.updateRecord(live, { effort: cmd.effort }))), {};
      }
      async respondPermission(accountId, cmd, client) {
        let live = this.liveFor(accountId, cmd.sessionId), pending = live.pending.get(cmd.requestId);
        if (!pending)
          throw live.resolved.has(cmd.requestId) ? new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "permission request already answered") : new WorkbenchError("PERMISSION_REQUEST_NOT_FOUND", "permission request not found");
        if (pending.claimed) throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "this request is being answered by another client");
        if (cmd.mode !== void 0 && pending.kind !== "plan")
          throw new WorkbenchError("INVALID_COMMAND", "an execution mode can only be chosen when approving a plan", { hint: "mode_only_for_plan" });
        let allow = cmd.decision === "allow", message = cmd.message, answers = cmd.answers, response = allow && cmd.response?.trim() ? cmd.response.trim() : null;
        let content = null;
        if (pending.kind === "elicitation") {
          if (cmd.scope && cmd.scope !== "once") throw new WorkbenchError("INVALID_COMMAND", "a form is answered once", { hint: "scope_once_only" });
          if (allow) {
            let check3 = elicitationContent(pending.input, cmd.answers);
            if (!check3.ok) throw new WorkbenchError("INVALID_COMMAND", "the answers do not fit the form", { hint: "elicitation_invalid", detail: check3.field });
            content = check3.content;
          } else answers = void 0;
        }
        if (response && pending.kind !== "question") throw new WorkbenchError("INVALID_COMMAND", "only a question can be answered in the user's own words", { hint: "response_only_for_question" });
        if (allow && cmd.scope === "session" && !pending.sessionGrant && !pending.folderGrant && !pending.host?.siteScopes?.includes("session")) throw new WorkbenchError("INVALID_COMMAND", "this request can only be allowed once", { hint: "session_not_offered" });
        if (pending.kind === "question")
          if (allow) {
            if (cmd.scope === "always") throw new WorkbenchError("INVALID_COMMAND", "question cards are answered once", { hint: "scope_once_only" });
            let check3 = response ? { ok: !0 } : checkAnswers(parseQuestions(pending.input), cmd.answers);
            if (response && (answers = {}), !check3.ok) throw new WorkbenchError("INVALID_COMMAND", "answers do not match the questions", { hint: check3.hint, detail: check3.detail });
          } else
            message = cmd.message?.trim() ? cmd.message : QUESTION_DECLINED_MESSAGE, answers = void 0;
        let switchedFrom = null;
        if (pending.kind === "plan")
          if (!allow)
            message = keepPlanningMessage(cmd.message);
          else {
            if (cmd.scope === "always") throw new WorkbenchError("INVALID_COMMAND", "a plan is approved once", { hint: "scope_once_only" });
            let current = live.record.permissionMode, mode = cmd.mode ?? "default";
            pending.claimed = !0;
            try {
              if (mode !== current) {
                let problem = this.permissionModeProblem(accountId, this.capabilities(live.record.runnerKind), mode, await this.policy(accountId), live.record.model);
                if (problem) throw problem;
                if (mode === "bypassPermissions" && bypassNeedsHostConfirmation() && cmd.bypassConfirmed !== !0)
                  throw new WorkbenchError("INVALID_COMMAND", "switching to bypass permissions needs the confirmation on the plan card", { hint: "bypass_confirmation_required" });
                await this.setPermissionMode(accountId, { ...cmd, type: "session.set_permission_mode", sessionId: cmd.sessionId, mode }), switchedFrom = current;
              }
              if (!live.pending.has(cmd.requestId))
                throw switchedFrom !== null && await this.restoreMode(live, switchedFrom, cmd.commandId), new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "the plan request ended before it was approved");
            } finally {
              pending.claimed = !1;
            }
          }
        let alwaysRules = null;
        if (allow && cmd.scope === "always" && pending.kind === "tool" && !pending.host && !pending.site) {
          let always = alwaysRulesFor({ toolName: pending.toolName, input: pending.input, suggestions: pending.suggestions, risk: pending.risk, suppressAlways: pending.suppressAlways, alwaysScope: cmd.alwaysScope });
          if (!always.ok) throw new WorkbenchError("INVALID_COMMAND", "this request cannot be allowed permanently; allow it once", { hint: always.hint });
          alwaysRules = always.rules;
        }
        if (allow && cmd.scope === "session" && pending.folderGrant) {
          pending.claimed = !0;
          try {
            await this.includeFolder(live, pending.folderGrant, cmd.commandId);
            if (!live.pending.has(cmd.requestId)) throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "the request ended before it was answered");
          } finally {
            pending.claimed = !1;
          }
        } else if (allow && cmd.scope === "session" && !pending.host) {
          let current = live.record.permissionMode;
          pending.claimed = !0;
          try {
            let problem = this.permissionModeProblem(accountId, this.capabilities(live.record.runnerKind), pending.sessionGrant, await this.policy(accountId));
            if (problem) throw problem;
            // This session only: unlike the mode menu it is not remembered for the folder.
            await this.changeMode(live, pending.sessionGrant, cmd.commandId);
            if (!live.pending.has(cmd.requestId))
              throw await this.restoreMode(live, current, cmd.commandId), new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "the request ended before it was answered");
          } finally {
            pending.claimed = !1;
          }
        }
        // Words that come with an allowance: next to the result of the call. The host's own calls and remote engines have no
        // such place; there they wait as a message that Claude reads right after it.
        let comment = allow && pending.kind === "tool" && cmd.message?.trim() || null;
        if (comment && (pending.host || this.capabilities(live.record.runnerKind)?.remote)) {
          pending.claimed = !0;
          try {
            await this.sendMessage(accountId, live.id, comment, [], [], client, "next");
            if (!live.pending.has(cmd.requestId)) throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "the request ended before it was answered");
          } finally {
            pending.claimed = !1;
          }
          comment = null;
        }
        this.markResolved(live, cmd.requestId);
        let scope = allow ? cmd.scope ?? "once" : null;
        (pending.kind !== "tool" || pending.host && !pending.host.allowAlways) && (scope = allow ? "once" : null);
        // "For this session" exists only on a site card or an edit card that offers it.
        scope === "session" && !(pending.host ? pending.host.siteScopes?.includes("session") : pending.sessionGrant || pending.folderGrant) && (scope = "once");
        let rules = [];
        if (allow && scope === "always" && !pending.host && !pending.site) {
          rules = alwaysRules ?? [];
          let scheduleId = live.record.projectId && live.record.scheduleTrigger?.scheduleId;
          for (let rule of rules)
            // Given in a scheduled task's session: for this task only, where its settings can take it back.
            if (scheduleId) this.store.scheduleRules.add({ accountId, scheduleId, projectId: live.record.projectId, rule, sessionId: live.id });
            else this.store.addApprovalRule({ accountId, projectId: live.record.projectId, rule, toolName: rule.split("(")[0], createdBySessionId: live.id });
        } else allow && scope === "always" && pending.site && (rules = [`site:${pending.site}`]);
        if (this.emit(live, "permission.resolved", {
          requestId: cmd.requestId,
          decision: cmd.decision,
          scope,
          resolvedBy: client,
          resolvedAt: nowIso(),
          reason: "answered",
          rules,
          message: message ?? null,
          // C4 (W3-INTEG-FE): a reloaded page shows the question card's answers.
          ...answers && allow ? { answers } : {},
          ...response ? { response } : {}
        }), live.state === "waiting_approval" && live.pending.size === 0 && this.setState(live, "running", "approval_answered"), pending.host)
          return pending.host.resolve(allow ? { decision: "allow", scope: scope === "always" || scope === "session" ? scope : "once" } : { decision: "deny", message: message ?? null }), {};
        let updatedInput = content ? { content } : answers && pending.input && typeof pending.input == "object" ? { ...pending.input, answers, ...response ? { response } : {} } : void 0;
        if (allow && scope === "always" && !pending.host && !pending.site && rules.length > 0 && live.record.projectId) {
          let syncPromise2 = this.syncAddedApprovalRules({ accountId, projectId: live.record.projectId, sourceSessionId: live.id, rules, scheduleId: live.record.scheduleTrigger?.scheduleId ?? null });
          syncPromise2 && await syncPromise2;
        }
        allow && cmd.scope === "session" && (pending.folderGrant ? await this.answerReadsIn(live, pending.folderGrant) : await this.answerEditsByMode(live));
        return live.runner && await live.runner.respondPermission(cmd.requestId, allow ? { decision: "allow", scope: scope === "always" ? "always" : "once", rules, ...updatedInput ? { updatedInput } : {}, ...comment ? { comment } : {} } : { decision: "deny", message: message ?? "The user denied this action." }) || (switchedFrom !== null && await this.restoreMode(live, switchedFrom, cmd.commandId), this.emit(live, "notification", { level: "warning", key: "approval_not_delivered", text: "The engine no longer waits for this request.", source: "host" })), {};
      }
      /**
       * The user allows one call that auto mode's check refused: exactly this one, once (runners/one-time-passes.ts), and a
       * message of the user asks Claude to make it again. Anything else, and the same call later, is checked as before.
       */
      async allowDeniedOnce(accountId, cmd, client) {
        let live = this.liveFor(accountId, cmd.sessionId);
        this.assertNotArchived(live);
        if (live.record.permissionMode !== "auto") throw new WorkbenchError("INVALID_COMMAND", "only a refusal of auto mode can be allowed once", { hint: "not_in_auto_mode" });
        let eventsOf = (kind, afterSeq) => this.store.listEvents(accountId, live.id, { kinds: [kind], afterSeq, limit: 2e4 }).filter((e10) => e10.payload.toolUseId === cmd.toolUseId), refused = eventsOf("tool.denied", 0), denied = refused.at(-1)?.payload, call = denied && eventsOf("tool.input", Math.max(0, refused[0].seq - 1e4)).at(-1)?.payload;
        if (denied?.reasonType !== "classifier" || !call) throw new WorkbenchError("INVALID_COMMAND", "auto mode did not refuse this call", { hint: "denied_call_not_found" });
        if (denied.reasonCode === USER_ALLOWED || live.allowingOnce?.has(cmd.toolUseId)) throw new WorkbenchError("INVALID_COMMAND", "this call was already allowed once", { hint: "denied_call_allowed" });
        // The log has "***" where a secret was; the pass has to be for the call as it was made.
        let key = live.redactedCalls?.get(cmd.toolUseId);
        if (!key && JSON.stringify(call.input).includes("***")) throw new WorkbenchError("INVALID_COMMAND", "the original of this call is gone", { hint: "denied_call_redacted" });
        // The worktree of a subagent goes with it; the allowance would hold nowhere. Folders of WSL and SSH cannot be looked up here.
        if (live.record.runnerKind === "local-claude" && denied.cwd && !fs22.existsSync(denied.cwd)) throw new WorkbenchError("INVALID_COMMAND", "the folder of this call is gone", { hint: "denied_call_folder_gone" });
        (live.allowingOnce ??= /* @__PURE__ */ new Set()).add(cmd.toolUseId);
        let takeBack = null;
        try {
          let rs = await this.ensureRunner(live);
          if (!rs.allowOnce) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "this engine cannot take a single allowance", { hint: "allow_once_unsupported" });
          takeBack = rs.allowOnce({ toolName: call.name, input: call.input, cwd: denied.cwd, agentId: denied.agentId, ...key ? { key } : {} });
          // The allowance holds in the folder of the refused call, and the engine may be in another one by then: a new one starts in the folder of the session.
          let sent = await this.sendMessage(accountId, live.id, cmd.text, [], [], client, "next", null, {}, "steer", void 0, allowedInFolderNote(call.name, denied.cwd));
          return this.emit(live, "tool.denied", { ...denied, reasonCode: USER_ALLOWED, allowedBy: sent.messageId }), sent;
        } catch (err) {
          throw takeBack?.(), err;
        } finally {
          live.allowingOnce.delete(cmd.toolUseId);
        }
      }
      /** Change this session's mode without remembering it for the folder. */
      changeMode(live, mode, commandId) {
        return this.serialConfig(live, () => this.applyConfig(live, "permissionMode", mode, commandId, (rs) => rs.setPermissionMode(mode), () => this.updateRecord(live, { permissionMode: mode })));
      }
      /** Put the permission mode back after a plan approval that did not reach the engine (best effort). */
      async restoreMode(live, mode, commandId) {
        try {
          await this.changeMode(live, mode, commandId);
        } catch (err) {
          this.logger.warn("[workbench] could not restore the permission mode after a plan approval failed", err);
        }
      }
      /**
       * C3 host approvals (host-approvals.ts): show a card for host code running inside a tool call
       * (preview / browser tools) and wait for the first answer. Works in every permission mode; the
       * answer goes back to the caller (never to the engine) and nothing is stored as an engine rule.
       * Ends `cancelled` on abort, interrupt, turn end, archive or shutdown.
       */
      requestHostApproval(ctx, req2, signal) {
        let live;
        try {
          live = this.liveFor(ctx.accountId, ctx.sessionId);
        } catch {
          return Promise.resolve({ decision: "cancelled" });
        }
        if (live.state === "archived" || this.shuttingDown || signal?.aborted) return Promise.resolve({ decision: "cancelled" });
        if (live.record.permissionMode === "dontAsk") return Promise.resolve({ decision: "deny", message: DONT_ASK_MESSAGE });
        let requestId = newUuid();
        return new Promise((resolve10) => {
          let done = !1, finish = (d) => {
            done || (done = !0, signal?.removeEventListener("abort", onAbort), resolve10(d));
          }, onAbort = () => this.cancelPendingRequest(live, requestId, "interrupted");
          signal?.addEventListener("abort", onAbort, { once: !0 });
          let suggestions = req2.allowAlways && req2.alwaysLabel ? [req2.alwaysLabel] : [];
          live.pending.set(requestId, { toolName: req2.toolName, input: req2.input, suggestions, kind: "tool", site: req2.site, host: { resolve: finish, allowAlways: req2.allowAlways, siteScopes: req2.siteScopes } });
          let payload = {
            requestId,
            kind: "tool",
            toolName: req2.toolName,
            toolUseId: req2.toolUseId ?? null,
            input: req2.input,
            title: req2.title,
            description: req2.description,
            blockedPath: null,
            decisionReason: null,
            suggestions,
            ...req2.site ? { site: req2.site, siteReason: req2.siteReason ?? "unapproved_site", ...req2.siteScopes ? { siteScopes: req2.siteScopes } : {} } : {}
          };
          if (!this.emit(live, "permission.requested", payload)) {
            live.pending.delete(requestId), finish({ decision: "cancelled" });
            return;
          }
          live.state === "running" && this.setState(live, "waiting_approval", "permission_requested");
        });
      }
      /** Live permission mode of a session (host approvals; changes during a turn are seen at once). */
      permissionModeOf(ctx) {
        return this.liveFor(ctx.accountId, ctx.sessionId).record.permissionMode;
      }
      /** End one waiting request as `cancelled` (host requests get `cancelled` back; engine ones are cancelled by the runner itself). */
      cancelPendingRequest(live, requestId, reason) {
        let pending = live.pending.get(requestId);
        pending && (this.markResolved(live, requestId), this.emit(live, "permission.resolved", {
          requestId,
          decision: "cancelled",
          scope: null,
          resolvedBy: { clientId: null, kind: "system" },
          resolvedAt: nowIso(),
          reason,
          rules: [],
          message: null
        }), pending.host?.resolve({ decision: "cancelled" }), live.state === "waiting_approval" && live.pending.size === 0 && this.setState(live, "running", "approval_cancelled"));
      }
      /** Host requests still waiting (interrupt / turn end / archive / shutdown): all end `cancelled`. */
      cancelHostRequests(live, reason) {
        for (let [requestId, p] of [...live.pending]) p.host && this.cancelPendingRequest(live, requestId, reason);
      }
      /**
       * C3 (PERM-11): after a saved rule was revoked, engines that hold it drop it: an idle engine of
       * the affected sessions (that project, or every project of the account for `projectId` null)
       * closes now (the next message resumes it with the current rules), a busy one after its turn.
       * Returns how many engines were closed or scheduled.
       */
      /** Output style of a running engine; one that is not running, or cannot change it, reads it at its next start. */
      async applyOutputStyle(accountId, sessionId2, styleFor) {
        let live = this.live.get(sessionId2);
        if (!live || live.accountId !== accountId || !(live.runner || live.starting)) return;
        let configDir = live.runner?.spec?.auth?.configDir ?? this.auth?.configDirFor?.(accountId, live.record.authMode);
        if (live.runner?.setOutputStyle && configDir) await live.runner.setOutputStyle(styleFor(configDir));
        else if (live.busy || BUSY_STATES.has(live.state) || live.starting) live.refreshAfterTurn = !0;
        else await this.closeRunner(live);
      }
      /** Skills changed (files, or which of them count): running engines take it over without a restart. */
      async refreshSkills(accountId, overrides, prepare) {
        for (let live of [...this.live.values()]) {
          if (live.accountId !== accountId || !(live.runner || live.starting)) continue;
          if (!live.runner) {
            live.refreshAfterTurn = !0;
            continue;
          }
          if (!live.runner.refreshSkills) continue;
          try {
            let configDir = this.auth?.configDirFor?.(accountId, live.record.authMode);
            configDir && prepare?.(configDir), await live.runner.refreshSkills(overrides);
          } catch (err) {
            this.logger.warn("[workbench] skills not refreshed in a running engine", err), live.refreshAfterTurn = !0;
          }
        }
      }
      /**
       * A file saved in the files panel: sessions that read it as instructions get the new text with the next message, or,
       * when the engine still has work of its own or a goal, after the turn that ends it.
       */
      async instructionsSaved(accountId, file, sessionId2) {
        this.documents.saved(accountId, file, sessionId2);
        for (let live of [...this.live.values()])
          live.accountId === accountId && live.runner?.needsRestartFor?.(file) && (live.oldInstructions = live.runner, await this.applyInstructions(live));
      }
      /** Ends the engine that has old instructions, unless something would end with it. */
      async applyInstructions(live) {
        let rs = live.runner;
        if (!rs || live.oldInstructions !== rs || live.busy || BUSY_STATES.has(live.state) || live.starting) return;
        let hold = rs.idleHold?.();
        if (hold && hold !== "servers") return;
        live.oldInstructions = null, await this.closeRunner(live).catch((err) => this.logger.warn("[workbench] engine not ended after a change of its instructions", err));
      }
      async refreshApprovalRules(ctx) {
        let targets = [...this.live.values()].filter((l2) => l2.accountId === ctx.accountId && (ctx.projectId === null || l2.record.projectId === ctx.projectId) && (!ctx.scheduleId || l2.record.scheduleTrigger?.scheduleId === ctx.scheduleId) && (l2.runner || l2.starting)), count4 = 0;
        for (let live of targets)
          count4++, live.busy || BUSY_STATES.has(live.state) || live.starting ? (live.refreshAfterTurn = !0, await this.pushRestrictions(live).catch((err) => this.logger.warn("[workbench] rules not changed in a running engine, it starts again after its turn", err))) : await this.closeRunner(live).catch((err) => this.logger.warn("[workbench] engine refresh after a revoked rule failed", err));
        return await this.hooks.restrictions?.apply(ctx.accountId, (id) => this.live.has(id)), count4;
      }
      /**
       * Plugins were installed, updated, switched or removed: idle engines load the change at once where they can, so that the
       * open session has the new commands; the others start again with their next message. `retiredDir` is the copy an update
       * replaced: nobody needs it unless an engine is at work.
       */
      async refreshPlugins(accountId, { retiredDir = null, removeDir } = {}) {
        let targets = [...this.live.values()].filter((l2) => l2.accountId === accountId && (l2.runner || l2.starting)), busy = (l2) => l2.busy || BUSY_STATES.has(l2.state) || l2.starting;
        retiredDir && !targets.some(busy) && removeDir?.(retiredDir);
        for (let live of targets) {
          if (busy(live)) {
            live.refreshAfterTurn = !0;
            continue;
          }
          let rs = live.runner, applied = !1;
          try {
            applied = await rs.reloadPlugins?.() === !0;
          } catch (err) {
            this.logger.warn("[workbench] plugins not reloaded, the engine starts again instead", err);
          }
          applied || live.runner !== rs || (busy(live) ? live.refreshAfterTurn = !0 : await this.closeRunner(live).catch((err) => this.logger.warn("[workbench] engine refresh after a plugin change failed", err)));
        }
      }
      /**
       * OB-D2 (C report §3.2 ⑤): propagate newly confirmed "Always allow" rules to other active
       * sessions in the same account and project. Local sessions supporting `addApprovalRules` apply
       * only the just-confirmed rules live via `applyFlagSettings`; runners without live rule sync
       * (SSH / WSL, or sessions still starting) follow the same capability path as `refreshApprovalRules`.
       * Single-session failures are logged and never fail the user's approval click.
       */
      syncAddedApprovalRules(ctx) {
        if (!ctx.projectId || ctx.rules.length === 0) return null;
        let targets = [...this.live.values()].filter((l2) => l2.id !== ctx.sourceSessionId && l2.accountId === ctx.accountId && l2.record.projectId === ctx.projectId && (!ctx.scheduleId || l2.record.scheduleTrigger?.scheduleId === ctx.scheduleId) && l2.state !== "archived" && !this.automation.has(l2.id) && (l2.runner || l2.starting));
        return targets.length === 0 ? null : (async () => {
          for (let peer of targets)
            try {
              peer.runner?.addApprovalRules ? await peer.runner.addApprovalRules(ctx.rules) : peer.busy || BUSY_STATES.has(peer.state) || peer.starting ? peer.refreshAfterTurn = !0 : await this.closeRunner(peer);
            } catch (err) {
              this.logger.warn("[workbench] failed to sync new approval rule to sibling session", { sessionId: peer.id, err });
            }
        })();
      }
      /** The ask / deny rules a project's engines work under, whatever their source (approvals/restrictions.ts). */
      restrictiveRulesFor(accountId, projectId) {
        return this.hooks.restrictions?.rulesFor(accountId, projectId) ?? this.store.restrictiveRules.rulesFor(accountId, projectId);
      }
      /** The current rules for a running engine; false when it cannot take them without a restart. */
      async pushRestrictions(live) {
        let rs = live.runner;
        if (!rs?.setRestrictiveRules) return !1;
        let { askRules, denyRules } = this.restrictiveRulesFor(live.accountId, live.record.projectId);
        return await rs.setRestrictiveRules({ ask: askRules, deny: denyRules }), !0;
      }
      /** A rule added in Settings reaches the running engines at once; a runner without live rules restarts after its turn. */
      async applyUserRule(ctx) {
        let failed = null;
        for (let live of [...this.live.values()]) {
          if (live.accountId !== ctx.accountId || ctx.projectId !== null && live.record.projectId !== ctx.projectId || live.state === "archived" || !(live.runner || live.starting)) continue;
          // An automation engine never takes a new allowance; a restriction applies to it too.
          if (ctx.behavior === "allow" && this.automation.has(live.id)) continue;
          try {
            let rs = live.runner;
            if (ctx.behavior === "allow" && rs?.addApprovalRules) await rs.addApprovalRules([ctx.rule]);
            else if (ctx.behavior !== "allow" && await this.pushRestrictions(live)) continue;
            else live.busy || BUSY_STATES.has(live.state) || live.starting ? live.refreshAfterTurn = !0 : await this.closeRunner(live);
          } catch (err) {
            // An idle engine that cannot take a restriction must not get another message.
            if (ctx.behavior !== "allow" && live.runner && !(live.busy || BUSY_STATES.has(live.state) || live.starting)) await this.closeRunner(live).catch((e10) => this.logger.warn("[workbench] engine not ended after a rule it cannot take", e10));
            else failed = err, live.refreshAfterTurn = !0;
          }
        }
        // Side questions and reviews.
        ctx.behavior !== "allow" && await this.hooks.restrictions?.apply(ctx.accountId, (id) => this.live.has(id));
        if (failed) throw failed;
      }
      /** Sessions of the account whose engine is running (for approval refresh reports). */
      liveEngineSessions(accountId, projectId) {
        return [...this.live.values()].filter((l2) => l2.accountId === accountId && (projectId === null || l2.record.projectId === projectId) && (l2.runner || l2.starting)).map((l2) => l2.id);
      }
      sideQuestions() {
        let h = this.hooks.sideQuestions;
        if (!h) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "side questions are not available", { hint: "side_unavailable" });
        return h;
      }
      /**
       * C3: the side question service publishes its (never stored) events on the main session's
       * stream through here. Only SIDE_EVENT_KINDS; payloads are validated like every event.
       */
      emitSideEvent(accountId, sessionId2, kind, payload) {
        if (!SIDE_EVENT_KINDS.includes(kind)) throw new WorkbenchError("INVALID_COMMAND", `${String(kind)} is not a side event`);
        let live = this.liveFor(accountId, sessionId2);
        return this.emit(live, kind, payload);
      }
      /**
       * C3 `context.request`: one categorized context report from the engine; resolves with its event seq. `start`: a
       * conversation whose engine has ended (after a restart of the app, say) gets it back first, as with the next message.
       */
      async requestContext(accountId, sessionId2, start = !1) {
        let live = this.liveFor(accountId, sessionId2);
        // What held back a new threshold is over: the report comes from an engine that has it.
        if (live.runner && live.compactBehind && this.canReportAfterStart(live)) await this.restartForCompact(live), start ||= !live.runner;
        let rs = live.runner;
        if (!rs && start && this.canReportAfterStart(live))
          try {
            rs = await (live.quietStart ??= this.ensureRunner(live, live.busy ? void 0 : "idle", { quiet: !0 }).finally(() => { live.quietStart = null; }));
            // A setting changed meanwhile: this engine still has the old one, so it is not kept for the next message.
            if ((live.refreshAfterTurn || live.compactBehind) && !live.busy && live.runner === rs) live.refreshAfterTurn = live.compactBehind = !1, await this.closeRunner(live), rs = null;
          } catch (err) {
            rs = null, this.logger.warn("[workbench] engine not started for a context report", err);
          }
        return rs ? new Promise((resolve10) => {
          let done = (seq) => {
            clearTimeout(timer), live.listeners.delete(listener), resolve10({ seq });
          }, listener = (e10) => {
            e10.kind === "context.usage" && done(e10.seq);
          }, timer = setTimeout(() => done(null), 15e3);
          live.listeners.add(listener), rs.requestContextUsage().catch((err) => {
            this.logger.warn("[workbench] context request failed", err), done(null);
          });
        }) : { seq: null };
      }
      /** Only an engine on this computer, and only one that knows the conversation already. */
      canReportAfterStart(live) {
        let caps = this.capabilities(live.record.runnerKind);
        return live.state !== "archived" && !!live.record.engineVersion && caps.contextReport === !0 && !caps.remote && !this.automation.has(live.id);
      }
      async fork(accountId, cmd) {
        let parent = this.liveFor(accountId, cmd.sessionId);
        if (!this.capabilities(parent.record.runnerKind).fork) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "fork is not supported by this runner");
        let from = forkOrigin(this.store, parent.record);
        if (!from)
          throw new WorkbenchError("INVALID_COMMAND", "nothing to fork yet", { hint: "empty_session" });
        let history = visibleHistory(storedEvents(this.store, accountId, parent.id)), cutIndex = history.findIndex((e10) => (e10.kind === "message.user" || e10.kind === "assistant.message") && e10.payload.messageId === cmd.fromMessageId);
        if (cutIndex < 0) throw new WorkbenchError("INVALID_COMMAND", "message not found in this session", { hint: "message_not_found" });
        let newest = newestOf(history), afterSummary = newest.summary !== null && newest.messageId === cmd.fromMessageId, cut3 = history[cutIndex], engineRef = afterSummary ? lastEntry(this, parent) : cut3.kind === "assistant.message" ? cut3.payload.engineRef : cut3.payload.messageId, id = newUuid(), title2 = cmd.title?.trim() || (parent.record.title ? `${parent.record.title} (fork)` : ""), noFolder = this.isNoFolderSession(accountId, parent.record), cwd = noFolder && this.scratchRoot ? resolveScratchDir(this.scratchRoot, id, this.platform) : parent.record.cwd, record4 = this.store.createSession({
          ...parent.record,
          id,
          cwd,
          title: title2,
          titleSource: title2 ? "user" : "auto",
          engineSessionId: newUuid(),
          engineVersion: null,
          parentSessionId: parent.id,
          forkFromMessageId: cmd.fromMessageId,
          startedBySessionId: null,
          // A copy the user goes on with is no run of the scheduled task, and has none of its standing permissions.
          scheduleTrigger: null,
          state: "idle"
        }), live = this.ensureLive(record4);
        this.emit(live, "session.created", {
          projectId: record4.projectId,
          title: title2,
          cwd: record4.cwd,
          model: record4.model,
          effort: record4.effort,
          permissionMode: record4.permissionMode,
          authMode: record4.authMode,
          runnerKind: record4.runnerKind,
          promptAdditions: { enabled: record4.promptAdditionsEnabled, version: record4.promptAdditionsVersion },
          forkedFrom: { sessionId: parent.id, messageId: cmd.fromMessageId },
          engineSource: { engineSessionId: from, atEngineRef: engineRef ?? null },
          additionalDirectories: [...record4.additionalDirectories],
          worktreePath: record4.worktreePath,
          branch: record4.branch,
          baseRef: record4.baseRef,
          agent: record4.agent,
          ...noFolder ? { noFolder: !0 } : {}
        });
        let COPY = /* @__PURE__ */ new Set(["turn.started", "turn.completed", "message.user", "assistant.message", "thinking.message", "tool.denied", "tool.started", "tool.input", "tool.result", "tasks.updated", "subagent.started", "subagent.ended", "background.task", "context.usage", "context.compaction", "error", "notification", "message.retracted", "page.opened", "file.shown", "file.edited"]), copied = [];
        // A summary comes along as a line of the conversation, without the way back: that belongs to the parent.
        let position = { engineSessionId: record4.engineSessionId, engineVersion: null, source: { engineSessionId: from, atEngineRef: engineRef ?? null } }, isSummary = (e10) => e10.kind === "conversation.reset" && e10.payload.action === "summarize";
        let picture = (image) => this.attachments?.copyPicture?.(accountId, image, id) ?? image;
        let withPictures = (e10) => e10.kind === "page.opened" && e10.payload.image ? { payload: { ...e10.payload, image: picture(e10.payload.image) } } : e10.kind === "file.shown" ? { payload: { ...e10.payload, files: e10.payload.files.map((file4) => ({ ...file4, image: picture(file4.image) })) } } : {};
        // What the user changed in a document later counts too: the file is the same one, and this Claude has not read it.
        // The card of a website comes a moment after its tool call, so it may stand behind the chosen message.
        let upTo = afterSummary ? history.length : cutIndex + 1, calls = new Set(history.slice(0, upTo).filter((e10) => e10.kind.startsWith("tool.")).map((e10) => e10.payload.toolUseId));
        for (let e10 of history.filter((e11, i) => i < upTo || (e11.kind === "page.opened" || e11.kind === "file.shown") && calls.has(e11.payload.toolUseId) || e11.kind === "file.edited" && !(e11.payload.seen && e11.payload.toolUseId && !calls.has(e11.payload.toolUseId))))
          (COPY.has(e10.kind) || isSummary(e10)) && (live.seq += 1, copied.push({ ...e10, id: newUuid(), sessionId: id, seq: live.seq, ...withPictures(e10), ...isSummary(e10) ? { payload: { ...e10.payload, messageId: null, engine: position, previous: position, previousTitle: null } } : {} }));
        return copied.length > 0 && (this.store.insertEvents(copied), this.updateRecord(live, { lastSeq: live.seq }), live.ring.push(...copied)), this.engineChoseModel(parent.record) && this.emit(live, "session.config", { field: "model", value: record4.model, previous: null, phase: "applied", commandId: null, error: null }), afterSummary && this.emit(live, "goal.updated", { goal: null }), this.emit(live, "session.state", { state: "idle", previous: null, reason: "forked" }), { sessionId: id };
      }
      conversationText(accountId, sessionId2) {
        return conversationText(this, accountId, sessionId2);
      }
      isBusyState(state2) {
        return BUSY_STATES.has(state2);
      }
      async archive(accountId, sessionId2, worktree, confirmDeleteFiles) {
        let live = this.liveFor(accountId, sessionId2);
        if (live.state === "archived") return {};
        let noFolder = this.isNoFolderSession(accountId, live.record), scratchInspection = null;
        if (noFolder && this.scratchRoot && (scratchInspection = inspectScratchDir(this.scratchRoot, live.record.cwd, live.id, this.platform), scratchInspection.hasFiles && confirmDeleteFiles !== !0 && confirmDeleteFiles !== !1))
          throw new WorkbenchError("CONFIRMATION_REQUIRED", "no-folder session workspace contains user files", { hint: "confirm_delete_files", detail: String(scratchInspection.fileCount) });
        this.loops.stop(live.id, "session_closed"), await live.summarizing?.cancel();
        live.runner && (live.busy || BUSY_STATES.has(live.state)) && await live.runner.interrupt(), await this.hooks.beforeArchive?.(live.record, { worktree: worktree ? { decision: worktree.decision, fingerprint: worktree.fingerprint ?? null } : null }), this.cancelHostRequests(live, "session_closed");
        try {
          await this.hooks.sideQuestions?.closeForSession?.(accountId, sessionId2);
        } catch (err) {
          this.logger.warn("[workbench] closing side questions failed", err);
        }
        return await this.closeRunner(live), noFolder && this.scratchRoot && scratchInspection?.exists && (!scratchInspection.hasFiles || confirmDeleteFiles === !0) && removeScratchDir(this.scratchRoot, live.record.cwd, live.id, this.platform), this.updateRecord(live, { archivedAt: nowIso() }), this.setState(live, "archived", "archived"), this.cleanupSidebarOrganization(accountId, live.id), {};
      }
      /**
       * A13 / ERR-04: move a session (including a no-folder session) into a user-selected folder,
       * copying any engine transcript to the new folder's engine project directory.
       */
      async relocateSession(accountId, cmd) {
        let live = this.liveFor(accountId, cmd.sessionId);
        if (this.assertNotArchived(live), live.busy || live.starting || live.closing || BUSY_STATES.has(live.state))
          throw new WorkbenchError("SESSION_BUSY", "cannot move a session while a turn is running", { hint: "relocate_busy" });
        if (this.capabilities(live.record.runnerKind).remote)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "cannot move a remote session to a local folder", { hint: "relocate_remote" });
        let resolved = await this.authorizedFolder(accountId, { folderHandle: cmd.folderHandle, rootPath: cmd.rootPath }), stat3;
        try {
          stat3 = fs22.statSync(resolved);
        } catch {
          throw new WorkbenchError("PROJECT_DIR_INVALID", "project folder does not exist", { detail: resolved });
        }
        if (!stat3.isDirectory()) throw new WorkbenchError("PROJECT_DIR_INVALID", "project path is not a folder", { detail: resolved });
        let targetDir = path25.resolve(resolved);
        try {
          targetDir = fs22.realpathSync.native(targetDir);
        } catch {
        }
        if (this.isProtectedFolder(targetDir))
          throw new WorkbenchError("FORBIDDEN", "this folder cannot be used for a session", { detail: targetDir, hint: "folder_not_allowed" });
        if (live.runner && await this.closeRunner(live), live.record.engineSessionId)
          try {
            for (let id of engineSessionIds(this.store, live.record)) relocateEngineTranscript(this.auth.configDirFor(accountId, live.record.authMode), targetDir, id);
          } catch (err) {
            throw new WorkbenchError("WORKSPACE_IO_ERROR", "engine transcript could not be copied", { hint: "transcript_copy_failed", cause: err });
          }
        let targetKey2 = folderKey(targetDir, this.platform), targetProject = this.store.listProjects(accountId, { includeArchived: !0 }).find(
          (p) => p.workspaceKind === "local" && !this.isNoFolderProject(p) && folderKey(p.rootPath, this.platform) === targetKey2
        );
        targetProject ? targetProject.archivedAt && (targetProject = this.store.updateProject(accountId, targetProject.id, { archivedAt: null }) ?? targetProject) : targetProject = this.store.createProject({ accountId, title: path25.basename(targetDir) || targetDir, rootPath: targetDir });
        let wasNoFolder = this.isNoFolderSession(accountId, live.record), oldScratchCwd = live.record.cwd, additionalDirectories = engineDirectories(targetDir, live.record.additionalDirectories, this.platform).slice(1);
        if (this.updateRecord(live, {
          projectId: targetProject.id,
          cwd: targetDir,
          worktreePath: null,
          branch: null,
          baseRef: null,
          additionalDirectories
        }), wasNoFolder && this.scratchRoot)
          try {
            let inspection = inspectScratchDir(this.scratchRoot, oldScratchCwd, live.id, this.platform);
            inspection.exists && !inspection.hasFiles && removeScratchDir(this.scratchRoot, oldScratchCwd, live.id, this.platform);
          } catch {
          }
        return {};
      }
      /** Verify every session id referenced in account sidebar organization belongs to this account and has no parent cycles. */
      assertSidebarOrganizationOwnership(accountId, org) {
        for (let sid4 of sidebarOrganizationSessionIds(org))
          if (!this.store.getSession(accountId, sid4))
            throw new WorkbenchError("SESSION_NOT_FOUND", "sidebar organization references a session not belonging to this account");
        for (let childId of Object.keys(org.manualParents)) {
          let seen = /* @__PURE__ */ new Set([childId]), cur = org.manualParents[childId];
          for (; cur; ) {
            if (seen.has(cur)) throw new WorkbenchError("INVALID_COMMAND", "manual parent nesting cannot contain a cycle");
            seen.add(cur), cur = org.manualParents[cur];
          }
        }
      }
      /** Remove deleted/archived session references from account sidebar organization so no orphans remain. */
      cleanupSidebarOrganization(accountId, sessionId2) {
        let raw2 = this.store.getSetting("account", accountId, "sidebar.organization");
        if (!raw2 || SIDEBAR_ORGANIZATION_CHECK(raw2, "sidebar.organization") !== null) return;
        let { next, changed } = pruneSidebarOrganizationSession(raw2, sessionId2);
        changed && this.store.setSetting("account", accountId, "sidebar.organization", next);
      }
      /** Text of the first message of the conversation as it is now (automatic titles). */
      firstUserText(accountId, sessionId2) {
        if (this.store.lastEvent(accountId, sessionId2, ["conversation.reset"])) return this.saidNow(accountId, sessionId2).find((e10) => e10.kind === "message.user")?.payload.text ?? "";
        return this.store.listEvents(accountId, sessionId2, { kinds: ["message.user"], limit: 1 })[0]?.payload.text ?? "";
      }
      setAutoTitle(accountId, sessionId2, title2) {
        this.rename(this.liveFor(accountId, sessionId2), title2, "auto");
      }
      rename(live, title2, source) {
        if (!title2) throw new WorkbenchError("INVALID_COMMAND", "title must not be empty");
        this.updateRecord(live, { title: title2, titleSource: source }), this.emit(live, "session.renamed", { title: title2, source });
      }
      // ── live sessions ─────────────────────────────────────────────────────────
      liveFor(accountId, sessionId2) {
        let existing = this.live.get(sessionId2);
        if (existing) {
          if (existing.accountId !== accountId) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
          return existing;
        }
        let record4 = this.store.getSession(accountId, sessionId2);
        if (!record4) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
        return this.ensureLive(record4);
      }
      ensureLive(record4) {
        let existing = this.live.get(record4.id);
        if (existing) return existing;
        let live = {
          accountId: record4.accountId,
          id: record4.id,
          record: record4,
          // Transient events are not stored: jump past any seq a client may have seen before a restart.
          seq: record4.lastSeq > 0 ? record4.lastSeq + SEQ_RESTART_GAP : 0,
          state: record4.archivedAt ? "archived" : record4.state,
          turnId: null,
          busy: !1,
          runner: null,
          starting: null,
          pending: /* @__PURE__ */ new Map(),
          resolved: /* @__PURE__ */ new Set(),
          ring: [],
          listeners: /* @__PURE__ */ new Set(),
          queue: [],
          openTools: /* @__PURE__ */ new Map(),
          configChain: Promise.resolve(),
          pump: null,
          closing: !1
        }, lastQueue = this.store.listEvents(record4.accountId, record4.id, { afterSeq: 0, kinds: ["queue.updated"], limit: 2e4 }).at(-1);
        return lastQueue && (live.queue = [...lastQueue.payload.items]), this.live.set(record4.id, live), this.loops.recover(live), live;
      }
      assertNotArchived(live) {
        if (live.state === "archived" || live.record.archivedAt) throw new WorkbenchError("SESSION_ARCHIVED", "session is archived");
      }
      updateRecord(live, patch) {
        let updated = this.store.updateSession(live.accountId, live.id, patch);
        updated && (live.record = updated);
      }
      setState(live, state2, reason) {
        if (live.state === state2) return;
        let previous = live.state;
        live.state = state2, this.updateRecord(live, { state: state2 }), this.emit(live, "session.state", { state: state2, previous, reason }), live.suggestionRestart && !BUSY_STATES.has(state2) && !live.busy && this.endEngineForSuggestions(live);
      }
      /**
       * Next-prompt suggestions are sent by the engine after each turn when it was started with
       * promptSuggestions; the SDK reads that once at start and cannot change it or cancel a single
       * suggestion request. Same condition as the window (QA 0.6.4 D-8): the account turned them on and
       * "摘要和后续步骤" is off, otherwise the window would not show them.
       */
      effectivePromptSuggestions(accountId) {
        return this.setting(accountId, "suggestions.enabled") === !0 && this.setting(accountId, "summaries.enabled") === !1;
      }
      /**
       * QA 0.6.4 D-9: the suggestion setting changed. Engines started with the other value end (idle: now,
       * busy: when the turn is over), so a session that is already running stops sending suggestion
       * requests after "off" and starts after "on". Sessions and history stay; the next message starts
       * the engine again and resumes the conversation.
       */
      applySuggestionSetting(accountId) {
        let want = this.effectivePromptSuggestions(accountId);
        for (let live of this.live.values())
          live.accountId !== accountId || !live.runner || typeof live.engineSuggestions != "boolean" || live.engineSuggestions === want ? live.accountId === accountId && live.engineSuggestions === want && (live.suggestionRestart = !1) : live.busy || BUSY_STATES.has(live.state) || live.starting ? live.suggestionRestart = !0 : this.endEngineForSuggestions(live);
      }
      /** A setting the engine reads only at its start changed: idle engines end now, busy ones after their turn. */
      setAdvancedSettings(accountId, value) {
        this.store.setSetting("account", accountId, "engine.advanced", value), this.refreshEngines(accountId);
      }
      /** The threshold of automatic compaction: read at the start of an engine, but no reason to end what runs in the background. */
      setAutoCompact(accountId, value) {
        this.store.setSetting("account", accountId, "engine.advanced", value), this.renewEngines(accountId);
      }
      /** New engines for what is only read at their start; one with work in the background keeps running until that is done. */
      renewEngines(accountId) {
        for (let live of this.live.values()) live.accountId === accountId && (live.runner || live.starting) && this.restartForCompact(live);
      }
      async restartForCompact(live) {
        live.compactBehind = !1;
        if (live.busy || BUSY_STATES.has(live.state) || live.starting || live.runner?.turnAhead?.() || live.runner?.backgroundCount?.() > 0) live.compactBehind = !0;
        else if (live.runner) await this.closeRunner(live).catch((err) => this.logger.warn("[workbench] ending the engine after a new threshold failed", err));
      }
      refreshEngines(accountId) {
        for (let live of this.live.values())
          live.accountId !== accountId || !live.runner && !live.starting || (live.busy || BUSY_STATES.has(live.state) || live.starting ? live.refreshAfterTurn = !0 : this.closeRunner(live).catch((err) => this.logger.warn("[workbench] ending the engine after a setting change failed", err)));
      }
      /** Models to try when the session's own is unavailable: the account's choice, limited to what it may use now. */
      async fallbackModels(live) {
        let chosen = this.setting(live.accountId, "defaults.fallbackModels"), out2 = [];
        for (let id of Array.isArray(chosen) ? chosen : [])
          if (id !== live.record.model && !out2.includes(id))
            try {
              await this.checkModel(live.accountId, live.record.authMode, live.record.runnerKind, id, !0), out2.push(id);
            } catch {
            }
        return out2.slice(0, 3);
      }
      /**
       * The engine changed the permission mode itself (EnterPlanMode, the end of a plan): the session shows and
       * keeps the mode that is really in force. Not remembered for new sessions, that is the user's choice. While
       * a change of the user is on its way, the engine's report is its echo.
       */
      followEngineMode(live, mode) {
        let previous = live.record.permissionMode;
        if (!isPermissionMode(mode) || mode === previous || live.modeChanges > 0 || live.refreshAfterTurn && previous === "bypassPermissions" || this.automation.has(live.id)) return;
        // Nobody but the user takes a session out of "don't ask".
        if (previous === "dontAsk") return;
        this.updateRecord(live, { permissionMode: mode }), this.emit(live, "session.config", { field: "permissionMode", value: mode, previous, phase: "applied", commandId: null, error: null });
      }
      /** The engine moved the whole session to another model after a refusal; the next start uses it too, also when the
       *  gateway's list does not name it (engineChoseModel). A model the policy forbids is refused then, by name. */
      followEngineModel(live, model) {
        let previous = live.record.model;
        if (model === previous || this.automation.has(live.id)) return;
        this.updateRecord(live, { model }), this.emit(live, "session.config", { field: "model", value: model, previous, phase: "applied", commandId: null, error: null });
        // A failed check changes nothing, the next start reads the choice again.
        this.restartForThinking(live).catch((err) => this.logger.warn("[workbench] following the engine's model failed", err));
      }
      /** Whether the engine, not the user, put this conversation on its model; a fork goes on with it. */
      engineChoseModel(record4) {
        let last2 = storedEvents(this.store, record4.accountId, record4.id, ["session.config"]).filter((e10) => e10.payload.field === "model" && e10.payload.phase === "applied").at(-1);
        if (last2) return last2.payload.commandId === null && last2.payload.value === record4.model;
        let parent2 = record4.parentSessionId ? this.store.getSession(record4.accountId, record4.parentSessionId) : null;
        return parent2?.model === record4.model && this.engineChoseModel(parent2);
      }
      endEngineForSuggestions(live) {
        // Messages that wait in the engine for the next turn are answered first.
        if (live.runner?.turnAhead?.()) return void (live.suggestionRestart = !0);
        live.suggestionRestart = !1, live.runner && this.closeRunner(live).catch((err) => this.logger.warn("[workbench] ending the engine after a suggestion setting change failed", err));
      }
      markResolved(live, requestId) {
        live.pending.delete(requestId), live.resolved.add(requestId), live.resolved.size > RESOLVED_MEMORY && live.resolved.delete(live.resolved.values().next().value);
      }
      /** A hash of a call that is not stored word for word, in memory only, for allowDeniedOnce. */
      rememberCall(live, { toolUseId, name: name40, input }) {
        let calls = live.redactedCalls ??= /* @__PURE__ */ new Map();
        calls.set(toolUseId, callKey(name40, input)), calls.size > RESOLVED_MEMORY && calls.delete(calls.keys().next().value);
      }
      emit(live, kind, payload) {
        let whole = payload;
        payload = redactEventSecrets(payload);
        kind === "tool.input" && JSON.stringify(payload.input)?.includes("***") && this.rememberCall(live, whole);
        let err = checkEventPayload(kind, payload);
        if (err) {
          if (this.strictEvents) throw new Error(`invalid event payload: ${err}`);
          return this.logger.warn("[workbench] dropped invalid event", err), null;
        }
        live.seq += 1;
        let event = {
          v: 1,
          id: newUuid(),
          sessionId: live.id,
          accountId: live.accountId,
          seq: live.seq,
          ts: nowIso(),
          turnId: live.turnId,
          kind,
          payload
        };
        EVENT_KINDS[kind].durable && this.store.appendEvent(event, live.seq), live.ring.push(event), live.ring.length > RING_SIZE && live.ring.splice(0, live.ring.length - RING_SIZE);
        for (let listener of [...live.listeners])
          try {
            listener(event);
          } catch (e10) {
            this.logger.warn("[workbench] listener failed", e10);
          }
        for (let listener of [...this.globalListeners])
          try {
            listener(event);
          } catch (e10) {
            this.logger.warn("[workbench] global listener failed", e10);
          }
        this.loops.observe(event);
        return event;
      }
      // ── runner lifecycle ──────────────────────────────────────────────────────
      /**
       * Start the engine if needed. `after`: state to enter once started (default: the state before starting).
       * `quiet`: nobody asked Claude anything, so a start that fails leaves no error in the conversation.
       */
      async ensureRunner(live, after2, { quiet = !1 } = {}) {
        if (live.runner) return live.runner;
        if (live.starting) return live.starting;
        if (this.shuttingDown) throw new WorkbenchError("SESSION_BUSY", "workbench is shutting down");
        if (live.closing) throw new WorkbenchError("SESSION_BUSY", "the sign-in method of this session is being closed", { hint: "channel_closing" });
        let previousState = live.state;
        this.setState(live, "starting", "engine_start"), live.starting = this.startRunner(live);
        try {
          let rs = await live.starting;
          live.runner = rs, live.pump = this.pumpRunner(live, rs);
          let next = after2 ?? (previousState === "error" || previousState === "starting" ? "idle" : previousState);
          return live.state === "starting" && this.setState(live, next, "engine_started"), rs;
        } catch (err) {
          if (quiet) throw live.state === "starting" && this.setState(live, previousState === "starting" ? "idle" : previousState, "engine_not_started"), err;
          let body6 = toErrorBody(err);
          throw this.emit(live, "error", { ...body6, scope: body6.code === "SESSION_LOAD_FAILED" ? "session" : "engine" }), this.updateRecord(live, { lastErrorCode: body6.code }), this.setState(live, "error", body6.code), err;
        } finally {
          live.starting = null;
        }
      }
      async startRunner(live) {
        let tTotal = performance2.now(), record4 = live.record, runner = this.runners[record4.runnerKind];
        if (!runner) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `runner ${record4.runnerKind} not available`);
        let tFolder = performance2.now();
        if (!runner.capabilities().remote) {
          let problem = await checkSessionFolder(record4.cwd, this.folderProbe, { worktree: record4.worktreePath !== null });
          if (problem) throw problem;
        }
        let folderMs = performance2.now() - tFolder;
        await this.followAuthModeSwitch(live);
        let tAuth = performance2.now(), auth = await this.auth.resolve(live.record.authMode, { accountId: live.accountId, model: record4.model }), authMs = performance2.now() - tAuth, engineSessionId = record4.engineSessionId ?? newUuid();
        record4.engineSessionId || this.updateRecord(live, { engineSessionId });
        let fork = engineSourceOf(this.store, record4), engineSession = record4.engineVersion ? { mode: "resume", engineSessionId } : fork ? { mode: "fork", engineSessionId, fromEngineSessionId: fork.engineSessionId, atEngineRef: fork.atEngineRef } : { mode: "new", engineSessionId }, spec = {
          sessionId: live.id,
          accountId: live.accountId,
          cwd: record4.cwd,
          additionalDirectories: engineDirectories(record4.cwd, record4.additionalDirectories, this.platform).slice(1),
          model: record4.model,
          effort: record4.effort,
          ultracode: record4.ultracode === !0,
          ...record4.agent ? { agent: record4.agent } : {},
          permissionMode: record4.permissionMode,
          allowBypassPermissions: this.setting(live.accountId, "permissions.allowBypass") === !0,
          auth,
          promptAppend: record4.promptAppend,
          allowRules: [...this.store.listApprovalRules(live.accountId, record4.projectId), ...this.store.scheduleRules.of(record4)].map((r) => r.rule),
          projectId: record4.projectId ?? null,
          engineSession,
          goal: openGoal(this.store, record4),
          tasks: currentTasks(this.store, record4),
          // C3 (CHAT-10): next-prompt suggestions only when the account explicitly turned them on (0.6.4: default off)
          // and the window would show them (QA 0.6.4 D-8: not while "摘要和后续步骤" is on).
          promptSuggestions: this.effectivePromptSuggestions(live.accountId),
          subagentText: !0,
          askBeforeModelSwitch: this.setting(live.accountId, "models.askBeforeSwitch") === !0,
          agentProgressSummaries: this.setting(live.accountId, "agents.progressSummaries") === !0,
          fallbackModels: await this.fallbackModels(live)
        };
        if (live.engineSuggestions = spec.promptSuggestions, live.suggestionRestart = !1, spec.sshEnvironmentId = record4.sshEnvironmentId, this.hooks.sessionReadRoots && !runner.capabilities().remote && record4.runnerKind !== "wsl")
          try {
            let roots = await this.hooks.sessionReadRoots(record4);
            roots.length > 0 && (spec.readRoots = [...roots]);
          } catch (err) {
            this.logger.warn("[workbench] repository read root unavailable", err);
          }
        let toolPolicy = this.hooks.collab?.childToolPolicy?.(live.accountId, live.id) ?? null;
        toolPolicy && (spec.toolPolicy = toolPolicy);
        let leaseGroup = this.hooks.collab?.writeLeaseGroup?.(live.accountId, live.id) ?? null;
        leaseGroup && (spec.writeLeaseGroup = leaseGroup);
        let policy = await this.policy(live.accountId);
        if (!runner.capabilities().remote && policy?.disableDesktopLocalSessions || policy?.disableDesktopCodeMode)
          throw new WorkbenchError("FORBIDDEN", "sessions disabled by managed policy", { hint: "policy_disabled" });
        // A session saved in auto mode on a model without it goes on in Manual instead of failing to start.
        record4.permissionMode === "auto" && !modelSupportsAutoMode(record4.model) && (spec.permissionMode = "default", this.updateRecord(live, { permissionMode: "default" }), this.emit(live, "session.config", { field: "permissionMode", value: "default", previous: "auto", phase: "applied", commandId: null, error: null }), this.emit(live, "notification", { level: "info", key: "auto_mode_reset", source: "host", text: `Auto mode is not available for ${record4.model}; permissions are back to Manual.` }));
        let modeProblem = this.permissionModeProblem(live.accountId, runner.capabilities(), spec.permissionMode, policy, record4.model);
        // A session that is in it stays in it when the policy goes: the other modes allow more.
        if (modeProblem && spec.permissionMode !== "dontAsk") throw modeProblem;
        let tModel = performance2.now();
        await this.checkModel(live.accountId, record4.authMode, record4.runnerKind, record4.model, !0).catch((err) => {
          if (err.hint !== "model_unknown" || !this.engineChoseModel(record4)) throw err;
        });
        let modelMs = performance2.now() - tModel;
        policy?.allowManagedPermissionRulesOnly && (spec.allowRules = []), this.automation.get(live.id)?.ready && (spec.automation = { maxPermissionMode: "acceptEdits", allowPush: !1 }, spec.permissionMode = ["plan", "default", DONT_ASK].includes(record4.permissionMode) ? record4.permissionMode : "acceptEdits", spec.allowBypassPermissions = !1, spec.allowRules = [], spec.engineSession = { mode: "new", engineSessionId: newUuid() }, spec.goal = null, spec.tasks = [], spec.promptAppend = null);
        // null: an automation engine, which refuses the mode itself.
        live.engineBypass = spec.automation ? null : spec.allowBypassPermissions || spec.permissionMode === "bypassPermissions";
        // The copy of a conversation has no task list of its own yet. Where the files are out of reach the panel is empty too.
        if (spec.engineSession.mode === "fork" && spec.tasks.length)
          try {
            if (record4.runnerKind === "wsl" || runner.capabilities().remote) throw new Error("not on this computer");
            carryTasks(auth.configDir, spec.engineSession.fromEngineSessionId, engineSessionId, spec.tasks);
          } catch (err) {
            this.logger.warn("[workbench] the task list did not come along", err?.code ?? "unknown"), spec.tasks = [], this.emit(live, "tasks.updated", { items: [], toolUseId: null });
          }
        live.engineThinking = await this.thinkingEnv(live);
        let tRunner = performance2.now(), started = await runner.start(spec), runnerMs = performance2.now() - tRunner;
        return this.logTiming(`[workbench-timing] startRunner kind=${record4.runnerKind} checkFolder=${folderMs.toFixed(1)}ms auth=${authMs.toFixed(1)}ms model=${modelMs.toFixed(1)}ms runnerStart=${runnerMs.toFixed(1)}ms total=${(performance2.now() - tTotal).toFixed(1)}ms`), started;
      }
      /**
       * DECISIONS 18: when the sign-in method was switched (machine setting `auth.mode` changed)
       * after this session's method was chosen, the session continues on the current method: its
       * engine transcript (and a fork source's) is copied into the new method's config dir, the
       * record takes the new mode and clients get `session.config` field `authMode` ("已切换接入").
       * A session created with an explicit method after the last switch keeps it. A failed copy
       * leaves the session on its old method (`rejected`) and fails this start.
       */
      async followAuthModeSwitch(live) {
        let row = this.store.listSettingRows("machine", "machine").find((r) => r.key === "auth.mode"), target = row?.value;
        if (!row || !isAuthModeValue(target) || target === live.record.authMode || !(Date.parse(row.updatedAt) > Date.parse(live.record.createdAt))) return;
        if (live.record.runnerKind === "wsl") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Start a new WSL session to change sign-in", { hint: "wsl_auth_switch_unsupported" });
        let previous = live.record.authMode;
        this.emit(live, "session.config", { field: "authMode", value: target, previous, phase: "requested", commandId: null, error: null });
        try {
          let from = this.auth.configDirFor(live.accountId, previous), to2 = this.auth.configDirFor(live.accountId, target);
          for (let id of engineSessionIds(this.store, live.record)) copyEngineTranscript(from, to2, id);
          this.updateRecord(live, { authMode: target }), this.emit(live, "session.config", { field: "authMode", value: target, previous, phase: "applied", commandId: null, error: null });
        } catch (err) {
          let body6 = err instanceof WorkbenchError ? err.toBody() : makeErrorBody("WORKSPACE_IO_ERROR", "engine transcript could not be copied", { hint: "transcript_copy_failed" });
          throw this.emit(live, "session.config", { field: "authMode", value: target, previous, phase: "rejected", commandId: null, error: body6 }), err instanceof WorkbenchError ? err : new WorkbenchError("WORKSPACE_IO_ERROR", body6.message, { hint: "transcript_copy_failed" });
        }
      }
      /** The images of a tool result go to the attachment store; the event names them and never holds their bytes. */
      toolResultPayload(live, payload) {
        let { imageData } = payload;
        if (!imageData?.length || !this.attachments?.storeToolImage) return payload;
        let images = [];
        for (let dataBase64 of imageData)
          try {
            images.push(this.attachments.storeToolImage(live.accountId, live.id, Buffer.from(dataBase64, "base64")));
          } catch (err) {
            this.logger.warn("[workbench] an image of a tool result was not kept", err?.code ?? "unknown");
          }
        return images.length > 0 ? { ...payload, images } : payload;
      }
      async pumpRunner(live, rs) {
        try {
          for await (let event of rs.events) {
            let pending = this.onRunnerEvent(live, event, rs);
            pending && await pending;
          }
        } catch (err) {
          this.logger.error("[workbench] runner stream failed", err);
        }
        let ownsTurn = live.runner === rs || live.runner === null && !live.starting;
        live.runner === rs && (live.runner = null), ownsTurn && this.automation.get(live.id)?.ready && (this.automation.delete(live.id), this.cancelHostRequests(live, "session_closed"), this.closeOpenTools(live, "The automation engine stopped before this tool completed.")), ownsTurn && live.busy && (live.busy = !1, live.state !== "archived" && this.setState(live, "error", "engine_stream_ended"));
      }
      onRunnerEvent(live, event, rs) {
        (event.kind === "tool.input" || event.kind === "tool.result") && this.automation.has(live.id) === !1 && this.documents.observe(live, event);
        switch (event.kind) {
          case "turn.started":
            live.turnId = newUuid(), live.busy = !0, live.openTools.clear(), this.emit(live, "turn.started", event.payload), live.state !== "running" && live.state !== "stopping" && this.setState(live, "running", "turn_started");
            return;
          case "tool.started":
            live.openTools.set(event.payload.toolUseId, event.payload.parentToolUseId), this.emit(live, "tool.started", event.payload);
            return;
          case "tool.result":
            live.openTools.delete(event.payload.toolUseId), this.emit(live, "tool.result", this.toolResultPayload(live, event.payload)), this.applyMcpSync(live);
            return;
          case "turn.completed": {
            if (event.payload.errorCode === "ENGINE_CRASHED" && this.closeOpenTools(live, "The engine stopped while this tool was running. It was not run again."), this.emit(live, "turn.completed", event.payload), live.turnId = null, this.automation.get(live.id)?.ready)
              return (async () => {
                await this.closeRunner(live), this.automation.delete(live.id), live.busy = !1, this.cancelHostRequests(live, "interrupted");
                for (let requestId of [...live.pending.keys()]) this.markResolved(live, requestId);
                this.setState(live, event.payload.stopReason === "error" ? "error" : "idle", "automation_finished");
              })();
            live.busy = !1, this.cancelHostRequests(live, "interrupted");
            for (let requestId of [...live.pending.keys()]) this.markResolved(live, requestId);
            live.refreshAfterTurn && setTimeout(() => this.refreshEngine(live), 0), live.compactBehind && setTimeout(() => this.restartForCompact(live), 0), live.oldInstructions && setTimeout(() => this.applyInstructions(live), 0), live.mcpSync && setTimeout(() => this.applyMcpSync(live), 0);
            let failed = event.payload.stopReason === "error";
            this.updateRecord(live, { lastErrorCode: failed ? event.payload.errorCode ?? "TURN_FAILED" : null }), live.state !== "archived" && this.setState(live, failed ? "error" : "idle", event.payload.stopReason), !failed && event.payload.stopReason !== "interrupted" && live.queue.length > 0 && !live.thinkingBehind && setTimeout(() => {
              this.drainQueue(live);
            }, 0);
            live.thinkingBehind && setTimeout(async () => {
              await this.restartForThinking(live).catch((err) => this.logger.warn("[workbench] starting the engine again for the thinking choice failed", err)), !failed && event.payload.stopReason !== "interrupted" && await this.drainQueue(live);
            }, 0);
            return;
          }
          case "engine.ready":
            this.emit(live, "engine.ready", event.payload), this.automation.has(live.id) || this.updateRecord(live, { engineVersion: event.payload.engineVersion ?? "unknown" });
            // The engine says nothing when it does not know the subagent: it goes on as Claude itself.
            if (live.record.agent) {
              let missing = !event.payload.agents.includes(live.record.agent);
              missing && !live.agentMissing && this.emit(live, "notification", { level: "warning", key: "agent_missing", text: `The subagent ${live.record.agent} was not found; Claude answers without it.`, source: "host", params: { name: live.record.agent } }), live.agentMissing = missing;
            }
            return;
          case "engine.session_changed":
            this.automation.has(live.id) || engineSessionChanged(this, live, event.payload);
            return;
          case "engine.title_changed": {
            // Only the name the user typed (/rename): the engine names conversations by itself too.
            let title2 = Array.from(event.payload.title).slice(0, TITLE_MAX).join(""), typed = this.store.lastEvent(live.accountId, live.id, ["message.user"])?.payload.text;
            this.automation.has(live.id) || !/^\s*\/rename\s/.test(typed ?? "") || title2 === live.record.title || this.rename(live, title2, "user");
            return;
          }
          case "engine.commands": {
            // One stored copy per change, not one per engine start.
            let last2 = this.store.lastEvent(live.accountId, live.id, ["engine.commands"]);
            last2 && JSON.stringify(last2.payload.commands) === JSON.stringify(event.payload.commands) || this.emit(live, "engine.commands", event.payload);
            return;
          }
          case "mcp.status":
            this.emit(live, "mcp.status", event.payload), this.hooks.mcpStatus?.(live.record, event.payload.servers);
            return;
          case "permission.requested":
            if (event.payload.kind !== "elicitation" && this.hooks.permissionGuard) return this.guardPermission(live, rs, event.payload);
            this.surfacePermission(live, event.payload);
            return;
          case "permission.resolved":
            if (!live.pending.has(event.payload.requestId)) return;
            this.markResolved(live, event.payload.requestId), this.emit(live, "permission.resolved", event.payload), live.state === "waiting_approval" && live.pending.size === 0 && this.setState(live, "running", "approval_cancelled");
            return;
          case "engine.exited":
            this.emit(live, "engine.exited", event.payload), event.payload.reason === "crashed" && live.state !== "archived" && live.state !== "error" && this.setState(live, "error", "engine_crashed");
            return;
          case "engine.mode":
            this.followEngineMode(live, event.payload.mode);
            return;
          case "engine.model":
            this.followEngineModel(live, event.payload.model);
            return;
          default:
            // An event this version does not know (a newer remote host) is not worth the session.
            if (!Object.hasOwn(EVENT_KINDS, event.kind)) return;
            this.emit(live, event.kind, event.payload);
        }
      }
      /** Show a permission request to clients and wait for the first answer (permission.respond). */
      surfacePermission(live, payload, disabledModes = null) {
        if (payload.kind === "tool" && !payload.site && !payload.askRule) {
          let askRule = askRuleFor(this.restrictiveRulesFor(live.accountId, live.record.projectId).askRules, payload.toolName, payload.input);
          askRule && (payload = { ...payload, askRule, suppressAlways: !0 });
        }
        let sessionGrant = sessionGrantOf(payload, { permissionMode: live.record.permissionMode, disabledModes, automation: this.automation.has(live.id) });
        sessionGrant && (payload = { ...payload, sessionGrant });
        let folderGrant = this.capabilities(live.record.runnerKind)?.remote ? null : folderGrantOf(payload, { automation: this.automation.has(live.id), isProtected: (dir) => this.isProtectedFolder(dir) });
        folderGrant && (payload = { ...payload, folderGrant });
        let { toolName, input, suggestions, kind, site, risk, sessionMode, decisionReasonType, askRule, suppressAlways, defaultToNo } = payload;
        live.pending.set(payload.requestId, { toolName, input, suggestions, kind, site, risk, sessionMode, decisionReasonType, askRule, suppressAlways, defaultToNo, sessionGrant, folderGrant });
        let preview2 = kind === "tool" && !site && payload.alwaysRules === void 0 ? { ...payload, alwaysRules: previewAlwaysRules({ toolName, input, suggestions, risk, suppressAlways }) } : payload;
        this.emit(live, "permission.requested", preview2), live.state === "running" && this.setState(live, "waiting_approval", "permission_requested");
        // The mode was loosened while this request was on its way here.
        this.answerEditsByMode(live).catch((err) => this.logger.warn("[workbench] could not answer an edit the mode allows", err));
      }
      /** Edits still waiting that the session's mode now accepts are answered for the user; every other card stays. */
      async answerEditsByMode(live) {
        if (!this.automation.has(live.id)) await this.answerWaiting(live, "mode", (pending) => answeredByMode(pending, live.record.permissionMode));
      }
      /** Reads still waiting in a folder the user just added to the session. */
      answerReadsIn(live, folder) {
        return this.answerWaiting(live, "rule", (pending) => !!pending.folderGrant && coveredBy(pending.folderGrant, folder));
      }
      async answerWaiting(live, reason, covers) {
        for (let [requestId, pending] of [...live.pending]) {
          if (pending.claimed || !live.runner || !covers(pending)) continue;
          this.markResolved(live, requestId), this.emit(live, "permission.resolved", {
            requestId,
            decision: "allow",
            scope: "once",
            resolvedBy: { clientId: null, kind: "system" },
            resolvedAt: nowIso(),
            reason,
            rules: [],
            message: null
          }), live.state === "waiting_approval" && live.pending.size === 0 && this.setState(live, "running", "approval_answered");
          await live.runner.respondPermission(requestId, { decision: "allow", scope: "once", rules: [] });
        }
      }
      /**
       * PERM-09: ask the injected guard first. A verdict adds `risk` / `riskReason` to the card;
       * `autoDeny` records the request and its denial (resolvedBy system, reason `rule`) without
       * waiting for a client and tells the engine why. No verdict / a failing guard = normal card.
       */
      async guardPermission(live, rs, payload) {
        let verdict = null, timer, disabledModes = payload.sessionMode ? (await this.policy(live.accountId))?.disabledModes : null;
        try {
          let timeout = new Promise((resolve10) => {
            timer = setTimeout(() => resolve10("timeout"), this.permissionGuardTimeoutMs);
          }), result2 = await Promise.race([
            this.hooks.permissionGuard({
              accountId: live.accountId,
              sessionId: live.id,
              projectId: live.record.projectId,
              cwd: live.record.cwd,
              additionalDirectories: engineDirectories(live.record.cwd, live.record.additionalDirectories, this.platform).slice(1),
              permissionMode: live.record.permissionMode,
              request: payload
            }),
            timeout
          ]);
          result2 === "timeout" ? this.logger.warn("[workbench] permission guard timed out; showing the request without a risk") : verdict = result2;
        } catch (err) {
          this.logger.warn("[workbench] permission guard failed; showing the request without a risk", err);
        } finally {
          clearTimeout(timer);
        }
        if (verdict && !PERMISSION_RISKS.includes(verdict.risk) && (this.logger.warn("[workbench] permission guard returned an unknown risk; ignored", verdict.risk), verdict = null), !verdict) {
          this.surfacePermission(live, payload, disabledModes);
          return;
        }
        let reason = typeof verdict.reason == "string" && verdict.reason.trim() ? verdict.reason.trim().slice(0, 2e3) : null, guarded = { ...payload, risk: verdict.risk, ...reason ? { riskReason: reason } : {} };
        if (!verdict.autoDeny) {
          this.surfacePermission(live, guarded, disabledModes);
          return;
        }
        let message = reason ?? "Blocked by the workbench safety check.";
        this.emit(live, "permission.requested", guarded), this.markResolved(live, payload.requestId), this.emit(live, "permission.resolved", {
          requestId: payload.requestId,
          decision: "deny",
          scope: null,
          resolvedBy: { clientId: null, kind: "system" },
          resolvedAt: nowIso(),
          reason: "rule",
          rules: [],
          message
        });
        try {
          await rs.respondPermission(payload.requestId, { decision: "deny", message });
        } catch (err) {
          this.logger.warn("[workbench] auto-deny could not be delivered to the engine", err);
        }
      }
      /** Before the records of sessions go: what removes their files afterwards. */
      leftoversOf(accountId, sessionIds) {
        return sessionLeftovers(this, accountId, sessionIds);
      }
      async closeRunner(live) {
        let rs = live.runner;
        live.runner = null, rs && await rs.close();
      }
      /** Close one project's engine and drain its events before a replacement may start. */
      async closeProjectEngine(accountId, sessionId2) {
        let live = this.liveFor(accountId, sessionId2);
        live.closing = !0;
        try {
          live.starting && await live.starting.catch(() => null);
          let pump = live.pump;
          live.runner && live.busy && await live.runner.interrupt(), await this.closeRunner(live), await pump;
        } finally {
          live.closing = !1;
        }
      }
      /** Synthetic error results for tool calls of the current turn that never got one. */
      closeOpenTools(live, content) {
        for (let [toolUseId, parentToolUseId] of [...live.openTools])
          this.emit(live, "tool.result", { toolUseId, isError: !0, content, truncated: !1, parentToolUseId });
        live.openTools.clear();
      }
      /**
       * Startup recovery (SESS-13): sessions stored as busy lost their engine with the previous
       * process. Their open turn is closed: tool calls still running get an error result (they are
       * NOT run again; the next message only resumes the engine session), approvals still waiting are
       * cancelled, then `turn.completed(error, ENGINE_CRASHED)` and state `error`. The client-side
       * queue is kept and not sent automatically (DECISIONS 21).
       */
      recover() {
        let stale = this.store.listSessionsInState(["starting", "running", "waiting_approval", "stopping"]);
        for (let record4 of stale) {
          let quit = this.cutOffByQuit(record4.accountId, record4.id), live = this.ensureLive(record4), last2 = this.store.lastEvent(record4.accountId, record4.id, ["turn.started", "turn.completed"]);
          if (this.hooks.recoverSession?.(record4) === "keep_open") {
            live.turnId = last2?.kind === "turn.started" ? last2.turnId : null, live.busy = !!live.turnId;
            continue;
          }
          if (last2 && last2.kind === "turn.started") {
            live.turnId = last2.turnId;
            let inTurn = this.store.listEvents(record4.accountId, record4.id, {
              afterSeq: last2.seq - 1,
              kinds: ["tool.started", "tool.result", "permission.requested", "permission.resolved"],
              limit: 2e4
            }), openPermissions = /* @__PURE__ */ new Set();
            for (let e10 of inTurn)
              e10.kind === "tool.started" ? live.openTools.set(e10.payload.toolUseId, e10.payload.parentToolUseId) : e10.kind === "tool.result" ? live.openTools.delete(e10.payload.toolUseId) : e10.kind === "permission.requested" ? openPermissions.add(e10.payload.requestId) : e10.kind === "permission.resolved" && openPermissions.delete(e10.payload.requestId);
            for (let requestId of openPermissions)
              this.markResolved(live, requestId), this.emit(live, "permission.resolved", {
                requestId,
                decision: "cancelled",
                scope: null,
                resolvedBy: { clientId: null, kind: "system" },
                resolvedAt: nowIso(),
                reason: "session_closed",
                rules: [],
                message: null
              });
            this.closeOpenTools(live, "The app closed while this tool was running. It was not run again."), this.emit(live, "turn.completed", { stopReason: quit ? "interrupted" : "error", durationMs: null, durationApiMs: null, numTurns: null, usage: null, costUsd: null, errorCode: quit ? null : "ENGINE_CRASHED" }), live.turnId = null;
          }
          this.updateRecord(live, { lastErrorCode: quit ? null : "ENGINE_CRASHED" }), this.setState(live, quit ? "idle" : "error", "host_restarted");
        }
        return stale.length;
      }
      /** The last turn was cut off by quitting the app, and nothing was sent or resumed since. */
      cutOffByQuit(accountId, sessionId2) {
        let since = this.store.lastEvent(accountId, sessionId2, ["message.user"])?.seq ?? 0;
        return this.store.listEvents(accountId, sessionId2, { afterSeq: since, kinds: ["notification"], limit: 2e4 }).filter((e10) => e10.payload.key === QUIT_MARK || e10.payload.key === RESUMED_MARK).at(-1)?.payload.key === QUIT_MARK;
      }
      /**
       * The session was opened: a turn cut off by quitting goes on, once. The mark is used up before the engine
       * gets the request, so whatever happens next cannot repeat it. After a crash there is no mark (the window
       * offers "Continue"). The request is not a message of the user and is not shown as one.
       */
      async resumeAfterQuit(accountId, sessionId2) {
        let live = this.liveFor(accountId, sessionId2);
        if (this.shuttingDown || live.busy || live.starting || live.closing || BUSY_STATES.has(live.state) || live.state === "archived" || !live.record.engineVersion || !this.cutOffByQuit(accountId, sessionId2)) return !1;
        live.busy = !0;
        try {
          this.emit(live, "notification", { level: "info", key: RESUMED_MARK, text: "Resumed after restart.", source: "host" });
          let rs = await this.ensureRunner(live, "running");
          live.state !== "running" && this.setState(live, "running", "resumed_after_quit"), await rs.send({ messageId: newUuid(), blocks: [{ type: "text", text: RESUME_PROMPT }], origin: { kind: "automation" } });
        } catch (err) {
          throw live.busy = !1, live.state !== "error" && this.setState(live, "error", err instanceof WorkbenchError ? err.code : "INTERNAL"), err;
        }
        return !0;
      }
      /** Resolve a folder from projectId, desktop folderHandle, or (dev-only) raw rootPath. */
      async authorizeFolder(accountId, input2) {
        return input2.projectId ? this.getProject(accountId, input2.projectId).rootPath : this.authorizedFolder(accountId, input2);
      }
      hasSessionMessagesOrTurns(accountId, sessionId2) {
        return this.store.listEvents(accountId, sessionId2, {
          kinds: ["message.user", "message.delivered", "assistant.delta", "assistant.message", "turn.started", "turn.completed"],
          limit: 1
        }).length > 0;
      }
      hasQueuedMessages(accountId, sessionId2) {
        let live = this.live.get(sessionId2);
        if (live && live.queue.length > 0) return !0;
        let last2 = this.store.lastEvent(accountId, sessionId2, ["queue.updated"]);
        return !!(last2 && last2.kind === "queue.updated" && Array.isArray(last2.payload.items) && last2.payload.items.length > 0);
      }
      /** B4: Hide unarchived empty sessions that already have a worktree instead of deleting any worktree/folder. */
      isHiddenEmptyWorktreeSession(accountId, session) {
        if (!session.worktreePath || session.archivedAt || session.startedBySessionId) return !1;
        let live = this.live.get(session.id);
        return !(BUSY_STATES.has(live?.state ?? session.state) || live?.busy || live?.starting || this.hasSessionMessagesOrTurns(accountId, session.id) || this.hasQueuedMessages(accountId, session.id));
      }
      /**
       * B4 startup cleanup: delete DB records ONLY for genuinely abandoned empty sessions (>10 min old,
       * 0 message/turn events, not running, not collab/side, not scheduled, not CLI-imported, not
       * forked, no worktree, no queued messages, no attachments). Never deletes any folder or worktree.
       */
      cleanupEmptySessions(opts = {}) {
        if (!this.store.deleteSession) return 0;
        let nowMs = opts.nowMs ? opts.nowMs() : Date.now(), maxAgeMs = opts.maxAgeMs ?? 10 * 6e4, accounts = this.store.listSessionAccounts?.() ?? [], cleaned = 0;
        for (let accountId of accounts) {
          let sideIds = this.store.listSideSessionIds?.(accountId) ?? /* @__PURE__ */ new Set(), attachmentSessions = this.attachments?.sessionIdsWithAttachments?.(accountId) ?? /* @__PURE__ */ new Set(), candidates = [
            ...this.store.listSessions(accountId, { archived: !1, limit: 2e3 }),
            ...this.store.listSessions(accountId, { archived: !0, limit: 2e3 })
          ];
          for (let session of candidates) {
            let live = this.live.get(session.id);
            if (BUSY_STATES.has(live?.state ?? session.state) || live?.busy || live?.starting || sideIds.has(session.id) || session.startedBySessionId || opts.isSideSession?.(accountId, session.id) || session.scheduleTrigger || session.engineVersion || session.parentSessionId || session.forkFromMessageId || session.worktreePath || this.hasQueuedMessages(accountId, session.id) || attachmentSessions.has(session.id) || opts.hasAttachments?.(accountId, session.id) || this.hasSessionMessagesOrTurns(accountId, session.id)) continue;
            let createdMs = Date.parse(session.createdAt);
            !Number.isFinite(createdMs) || nowMs - createdMs <= maxAgeMs || this.store.deleteSession(accountId, session.id) && (this.hooks.environments?.forget(accountId, session.id), this.live.delete(session.id), cleaned += 1);
          }
        }
        let logInfo = this.logger.info;
        return logInfo ? logInfo(`[workbench] empty session cleanup: removed ${cleaned} session(s)`) : console.info(`[workbench] empty session cleanup: removed ${cleaned} session(s)`), cleaned;
      }
      /** Reattach saved SSH engines of the active account, including idle engines left by a clean quit. */
      async resumeRecoveredRemote(accountId, sessionId2) {
        let record4 = this.store.getSession(accountId, sessionId2);
        if (!record4 || record4.runnerKind !== "ssh" || record4.archivedAt || record4.authMode === "official") return;
        let live = this.ensureLive(record4);
        if (!live.runner && !live.starting && !live.busy) {
          let last2 = this.store.lastEvent(accountId, sessionId2, ["turn.started", "turn.completed"]);
          last2?.kind === "turn.started" && (live.turnId = last2.turnId, live.busy = !0);
        }
        await this.ensureRunner(live, live.busy ? live.state === "waiting_approval" ? live.state : "running" : "idle");
      }
      /**
       * Explicit move of a local account's workbench data to a Fluxgate account (ARCH-CLOUD-04,
       * DECISIONS 19: only after the user confirms; never automatic). Refused while one of the local
       * account's sessions is busy; idle engines of that account are closed first. Engine transcripts
       * stay in the old account's config dirs: the caller (W1-AUTH) copies them using the returned list.
       */
      async migrateAccount(from, to2) {
        if (!isAccountId(from) || !isAccountId(to2) || !from.startsWith("local:") || !to2.startsWith("fluxgate:"))
          throw new WorkbenchError("FORBIDDEN", "only a local account can be moved to a Fluxgate account", { hint: "migration_direction" });
        let sessions = this.store.listSessions(from, { limit: 2e3 }).map((s) => ({ sessionId: s.id, authMode: s.authMode, engineSessionId: s.engineSessionId }));
        return await this.releaseAccount(from), { counts: this.store.reassignAccount(from, to2), sessions };
      }
      /**
       * Before an account's rows move to another account (the explicit local -> Fluxgate migration;
       * W1-AUTH LocalAccountMigrator `beforeMigrate`): refused while one of its sessions is busy
       * (SESSION_BUSY hint `migration_busy`); otherwise its idle engines are closed, their last events
       * written, and its in-memory sessions forgotten so the next read loads them under the new owner.
       */
      async releaseAccount(accountId) {
        let lives = [...this.live.values()].filter((l2) => l2.accountId === accountId);
        if (lives.some((l2) => l2.busy || l2.starting || BUSY_STATES.has(l2.state)))
          throw new WorkbenchError("SESSION_BUSY", "stop running sessions before moving them", { hint: "migration_busy" });
        await Promise.allSettled(lives.map((l2) => this.closeRunner(l2))), await Promise.race([Promise.allSettled(lives.map((l2) => l2.pump)), new Promise((resolve10) => setTimeout(resolve10, 3e3))]);
        for (let l2 of lives)
          l2.listeners.clear(), this.live.delete(l2.id);
      }
      /**
       * AUTH-04: stop the engines of sessions on one sign-in method (sign-out, revoked / replaced
       * credential, method switch; wired to WorkbenchAuthManager.onChannelClosed). A running turn is
       * interrupted first (it ends as `interrupted`), then the engine closes; while that happens no
       * engine of those sessions can start (SESSION_BUSY hint `channel_closing`). Sessions and
       * history stay; the next message resolves credentials again. accountId null / absent = every
       * account. Returns the number of engines closed.
       */
      async closeEngines(opts) {
        this.loops.stopAll((loop) => (!opts.accountId || loop.accountId === opts.accountId) && this.live.get(loop.sessionId)?.record.authMode === opts.authMode, "signed_out");
        await Promise.all([...this.live.values()].filter((l2) => l2.summarizing && (!opts.accountId || l2.accountId === opts.accountId) && l2.record.authMode === opts.authMode).map((l2) => l2.summarizing.cancel()));
        let targets = [...this.live.values()].filter((l2) => (!opts.accountId || l2.accountId === opts.accountId) && l2.record.authMode === opts.authMode && (l2.runner || l2.starting)), closed = 0;
        return await Promise.allSettled(targets.map(async (live) => {
          live.closing = !0;
          try {
            live.starting && await live.starting.catch(() => null);
            let rs = live.runner;
            if (!rs) return;
            (live.busy || BUSY_STATES.has(live.state)) && (live.state !== "stopping" && this.setState(live, "stopping", "channel_closed"), await rs.interrupt().catch((err) => this.logger.warn("[workbench] interrupt before channel close failed", err))), await this.closeRunner(live), closed++, await Promise.race([live.pump, new Promise((resolve10) => setTimeout(resolve10, 3e3))]);
          } finally {
            live.closing = !1;
          }
        })), closed;
      }
      /** App exit: end every engine (interrupt -> end input -> tree kill, see runners). */
      async shutdown() {
        this.shuttingDown = !0, this.loops.stopAll();
        // Before the engines end: what they still say about the turn comes after the mark. SSH engines live on.
        for (let live of this.live.values())
          if (live.busy && live.turnId && !this.automation.has(live.id) && live.record.runnerKind !== "ssh")
            try {
              this.emit(live, "notification", { level: "info", key: QUIT_MARK, text: "The app was closed during this turn.", source: "host" });
            } catch (err) {
              this.logger.warn("[workbench] quit mark not written", err);
            }
        for (let live of this.live.values()) this.cancelHostRequests(live, "session_closed");
        await Promise.allSettled([...this.live.values()].map(async (live) => {
          await live.summarizing?.cancel(), live.starting && await live.starting.catch(() => null), await this.closeRunner(live);
        }));
      }
      /**
       * Models a running engine of this account and sign-in method reports (RunnerSession
       * supportedModels; feeds the catalog of the official / Anthropic-key methods in runtime.ts).
       * null when no such engine is up or it cannot tell. Bounded to 3 s; never starts an engine.
       */
      async engineModels(accountId, authMode) {
        for (let live of this.live.values()) {
          let rs = live.runner;
          if (!(live.accountId !== accountId || live.record.authMode !== authMode || !rs?.supportedModels))
            try {
              let list = await Promise.race([rs.supportedModels(), new Promise((resolve10) => setTimeout(() => resolve10(null), 3e3))]);
              if (Array.isArray(list) && list.length > 0) return list;
            } catch (err) {
              this.logger.warn("[workbench] engine model list failed", err);
            }
        }
        return null;
      }
      /** Test / diagnostics: the runner session attached to a session, if any. */
      runnerFor(sessionId2) {
        return this.live.get(sessionId2)?.runner ?? null;
      }
      /** 0.6.0: attach Collaboration Mode hook after construction (for circular service wiring). */
      attachCollab(collab) {
        this.hooks.collab = collab;
      }
      /** 0.6.2 (C2): the collab package's roster / note source (createCollab). */
      setCollabPromptSource(source) {
        this.collabPrompt = source;
      }
      /**
       * 0.6.0 (C6): update a session's promptAppend when Collaboration Mode is toggled on or off.
       * 0.6.2 (C2): the collab-mode entry carries the current team roster; `restartEngine: false`
       * (roster change while collab stays on) only stores the new text for the next engine start,
       * the running engine learns the change from the `[协作配置已更新]` note.
       */
      async applyCollabPromptAddition(accountId, sessionId2, enabled, opts = {}) {
        let live = this.liveFor(accountId, sessionId2), collabConfig = this.store.getSession(accountId, sessionId2)?.collabConfig ?? null, append = buildPromptAppend({
          enabled: live.record.promptAdditionsEnabled,
          platform: this.platform,
          ...live.record.runnerKind === "local-claude" ? {} : { powershellOnly: !1 },
          model: live.record.model,
          customInstructions: this.setting(accountId, "customInstructions"),
          behaviors: {
            summaries: this.setting(accountId, "summaries.enabled") !== !1,
            unrelatedTask: this.setting(accountId, "unrelatedTask.mode"),
            ...enabled ? { collab: !0, collabRoster: collabConfig ? this.collabPrompt?.rosterPrompt(accountId, sessionId2, collabConfig) ?? null : null } : {}
          }
        });
        this.updateRecord(live, {
          promptAdditionsVersion: append.version,
          promptAppend: append.text
        }), opts.restartEngine !== !1 && (live.runner || live.starting) && (live.busy || BUSY_STATES.has(live.state) || live.starting ? live.refreshAfterTurn = !0 : await this.closeRunner(live));
      }
    };

export { QUIT_MARK, RESUMED_MARK, RESUME_PROMPT, BUSY_STATES, DOMAIN_COMMAND_TYPES, EVENT_SECRET_PATTERNS, HOST_EVENT_KINDS, RESOLVED_MEMORY, RING_SIZE, SEQ_RESTART_GAP, SIDE_EVENT_KINDS, SessionService, TITLE_MAX, checkSessionFolder, childPlacementKey, defaultFolderProbe, deriveTitle, domainOf, folderKey, isAuthModeValue, isEffort, isPermissionMode, isRememberableMode, normalizeModelEntry, optString, probeGit, redactEventSecrets, renderDiffComments, requiresGitLfs, thinkingError };
