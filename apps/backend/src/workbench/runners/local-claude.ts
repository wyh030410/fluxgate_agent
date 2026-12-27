// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { mcpRuleCovers } from "../always-rules";
import { newUuid } from "../contracts/common";
import { EFFORT_LEVELS, parsePermissionRule } from "../contracts/permissions";
import { ENGINE_ENV_OVERRIDE_KEYS, engineDirectories } from "../contracts/runner";
import { ENGINE_TRANSCRIPT_DAYS, buildEngineEnv, checkProjectLocalSettings, engineEnvPins, sanitizeEngineConfigDir } from "../env";
import { removeEngineSession } from "../engine-files";
import { TOKEN_PATTERNS, WorkbenchError, redactSecrets } from "../errors";
import { NO_FOLDER_SETUP, UNREAD_FOLDER_SETUP, restrictionsOnly } from "../folder-setup/service";
import { repositoryOf, skillDirsAbove } from "../folder-setup/scan";
import { ensureShellPrefix } from "../folder-setup/shell-prefix";
import { FILE_WRITE_TOOLS, assessToolCall, preToolUseDecision } from "../guards";
import { leaseEngineAuth } from "../keyproxy/engine-auth";
import { describeOverrides, managedSettingsInspector } from "../managed-settings";
import { engineOwnedReadable, engineOwnedWritable } from "../read-boundary";
import { AUTOMATION_TOOLS, automationToolAllowed } from "./automation";
import { localAutoModeAvailability, noteEngineModels } from "./capabilities";
import { AsyncChannel } from "./channel";
import { recordMissing } from "./error-map";
import { hostHookCallbacks } from "./host-hooks";
import { postHook } from "./http-hook";
import { killProcessTree2, resolveClaudeExecutable, waitForExit } from "./process-tree";
import { SdkEventMapper, contextReportEvent } from "./sdk-mapping";
import { ToolTreeGuard } from "./tool-tree-guard";
import { toolPolicyDecision } from "../tool-policy";
import { releaseWriteLeases, writeLeaseDecision } from "../write-lease";

import { elicitationInput, elicitationResult } from "./elicitation";
import { ASK_BEFORE_SWITCH, MODEL_SWITCH_DIALOG, modelSwitchInput, modelSwitchResult } from "./model-switch";
import { engineCommands } from "./engine-commands";
import { LiveMcp } from "./live-mcp";
import { hasConversation, transcriptFile } from "../rewind";
import { beyondDontAsk } from "./dont-ask";
import { DONT_ASK_MESSAGE, DONT_ASK_STAYS, OneTimePasses, UNCHECKED_REASON, USER_ALLOWED, USER_DENIED, allowedNote, uncheckedAllowedNote, uncheckedDeniedNote, withoutVerdict } from "./one-time-passes";
import { spawn as spawn5 } from "node:child_process";
import fs32 from "node:fs";
import os37 from "node:os";
import path37 from "node:path";
import { performance as performance3 } from "node:perf_hooks";
/** How long a card may wait for the user when the engine asks through a hook: a week. */
const ASK_USER_TIMEOUT_S = 7 * 24 * 3600;
function ruleText(rule) {
  return rule.ruleContent ? `${rule.toolName}(${rule.ruleContent})` : rule.toolName;
}
function mergeMcpServers(session, host) {
  let servers = { ...session ?? {} }, overridden = [];
  for (let [name40, config2] of Object.entries(host ?? {}))
    Object.prototype.hasOwnProperty.call(servers, name40) && overridden.push(name40), servers[name40] = config2;
  return { servers, overridden };
}
function normalizeMemoryPath(p) {
  let r = path37.resolve(p);
  return process.platform === "win32" ? r.toLowerCase() : r;
}
function expectedStartupMemory(cwd, configDir, claudeMd, localMd) {
  let candidates = [path37.join(configDir, "CLAUDE.md")];
  return claudeMd && candidates.push(path37.join(cwd, "CLAUDE.md"), path37.join(cwd, ".claude", "CLAUDE.md")), localMd && candidates.push(path37.join(cwd, "CLAUDE.local.md")), candidates.filter((f) => {
    try {
      return fs32.statSync(f).isFile();
    } catch {
      return !1;
    }
  });
}
/** The folder and its parents, nearest first; not the main checkout around a worktree (the engine skips it). */
function memoryFolders(cwd) {
  let repo = repositoryOf(cwd), inside = (dir, parent) => { let rel = path37.relative(parent, dir); return rel === "" || !rel.startsWith("..") && !path37.isAbsolute(rel); }, out2 = [];
  for (let dir = path37.resolve(cwd); ; dir = path37.dirname(dir)) {
    if (!repo || repo.main === repo.top || !inside(dir, repo.main) || inside(dir, repo.top)) out2.push(dir);
    if (path37.dirname(dir) === dir) return out2;
  }
}
/** With the `project` source the instruction files of the parent folders are loaded too. */
function parentMemory(cwd, localMd) {
  return memoryFolders(cwd).slice(1).flatMap((dir) => [path37.join(dir, "CLAUDE.md"), path37.join(dir, ".claude", "CLAUDE.md"), ...localMd ? [path37.join(dir, "CLAUDE.local.md")] : []]).filter((f) => fs32.existsSync(f));
}
/** AGENTS.md files the engine reads when there is no CLAUDE.md anywhere; its InstructionsLoaded hook does not name them. */
function agentsMemory(cwd) {
  let folders = memoryFolders(cwd);
  return folders.some((dir) => ["CLAUDE.md", "CLAUDE.local.md", path37.join(".claude", "CLAUDE.md")].some((f) => fs32.existsSync(path37.join(dir, f)))) ? [] : folders.map((dir) => path37.join(dir, "AGENTS.md")).filter((f) => fs32.existsSync(f));
}
function engineDisallowedTools(spec) {
  let extra = Array.isArray(spec.disallowedTools) ? spec.disallowedTools.filter((t2) => typeof t2 == "string" && t2.trim().length > 0).map((t2) => t2.trim()) : [];
  return [.../* @__PURE__ */ new Set([...ENGINE_DISALLOWED_TOOLS, ...extra])];
}
function validAutoMemoryDir(dir, configSanitizedInWsl) {
  if (!dir || configSanitizedInWsl || dir !== dir.trim() || dir.includes("\0") || !path37.isAbsolute(dir) || dir.split(/[\\/]+/).includes("..")) return null;
  let resolved = path37.resolve(dir);
  return /^[A-Za-z]:[\\/]?$/.test(resolved) || resolved === "/" ? null : resolved;
}
let TASK_OUTPUT_TAIL_BYTES, READY_HOLD_MAX_MS, STDERR_TAIL, DEFAULT_MEMORY_POLICY, ENGINE_DISALLOWED_TOOLS, FROZEN_CONFIG_SOURCES, HOOK_SWITCHES, REREADS, LocalClaudeRunner, LocalClaudeSession;



















    TASK_OUTPUT_TAIL_BYTES = 64 * 1024, READY_HOLD_MAX_MS = 2e3, STDERR_TAIL = 4096;
    DEFAULT_MEMORY_POLICY = { claudeMd: !0, localMd: !1 }, ENGINE_DISALLOWED_TOOLS = ["CronCreate", "CronDelete", "CronList", "ScheduleWakeup", "RemoteTrigger"];
    FROZEN_CONFIG_SOURCES = /* @__PURE__ */ new Set(["user_settings", "project_settings", "local_settings"]);
    HOOK_SWITCHES = ["disableAllHooks", "disableSkillShellExecution"];
    // The engine's own commands that make it read the settings files or the skills again (measured, past the ConfigChange hook).
    REREADS = [{ part: "settings", names: ["config", "settings", "output-style"] }, { part: "items", names: ["clear", "new", "reset", "reload-skills", "reload-plugins"] }];
    LocalClaudeRunner = class {
      kind = "local-claude";
      opts;
      sdkPromise = null;
      constructor(opts = {}) {
        this.opts = opts;
      }
      /** A4: non-blocking SDK pre-import so the first session boot skips cold module loading. */
      warmup() {
        return this.sdkPromise ??= (this.opts.loadSdk ?? (() => import("@anthropic-ai/claude-agent-sdk")))();
      }
      capabilities() {
        let autoReasons = localAutoModeAvailability({ model: null, authMode: "fluxgate" }).reasons;
        return {
          kind: this.kind,
          permissionModes: ["default", "acceptEdits", "plan", "auto", "bypassPermissions", "dontAsk"],
          efforts: [...EFFORT_LEVELS],
          steerPriorities: ["next", "now"],
          resume: !0,
          fork: !0,
          rewind: !0,
          setModel: !0,
          setEffort: !0,
          contextReport: !0,
          attachments: { images: !0, pdf: !0 },
          remote: !1,
          ...autoReasons.length > 0 ? { unavailable: { auto: autoReasons } } : {}
        };
      }
      /** PERM-04: per-session `auto` mode availability (Claude model check; diagnostic reasons). */
      autoModeAvailability(opts) {
        return localAutoModeAvailability(opts);
      }
      async start(spec) {
        if (spec.automation && (spec.permissionMode === "auto" || spec.permissionMode === "bypassPermissions"))
          throw new WorkbenchError("FORBIDDEN", "automation permission ceiling");
        if (spec.permissionMode === "auto" && !localAutoModeAvailability({ model: spec.model, authMode: spec.auth.mode }).available)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        let session = new LocalClaudeSession(spec, { ...this.opts, loadSdk: () => this.warmup() });
        return await session.boot(), session;
      }
    }, LocalClaudeSession = class _LocalClaudeSession {
      kind = "local-claude";
      engineSessionId;
      events = new AsyncChannel();
      spec;
      opts;
      engine = null;
      bootMode;
      permissionMode;
      model;
      effort;
      pending = /* @__PURE__ */ new Map();
      stderrTail = "";
      /** The "hooks were not run" notice is shown once per session, not once per hook call. */
      hookNoticeShown = !1;
      closed = !1;
      sdk = null;
      stopGuard;
      /** PreToolUse verdicts that forced an approval card, by tool use id (adds risk to the card). */
      forcedAsks = /* @__PURE__ */ new Map();
      /** Single calls the user allowed after auto mode did not, and the user's words about calls. */
      once = new OneTimePasses();
      /** The mode the user is switching to right now. */
      switchingTo = null;
      /** Tools this engine start allows besides the rules. */
      startTools = [];
      memory = [];
      /** Flag-layer permissions of the running engine (SDK applyFlagSettings replaces `permissions` as a whole). */
      flagPermissions = {};
      folderRestrict = { ask: [], deny: [] };
      /** OB-C1: server-computed autoMemoryDirectory active in flagSettings (preserved across applyFlagSettings). */
      flagAutoMemoryDirectory = null;
      settingSources = ["user"];
      /** The mapper of the last engine: a resumed engine goes on with an open goal, but does not say so. */
      lastMapper = null;
      /** What this engine start takes from the folder's own Claude setup (folder-setup/service.ts). */
      folderSetup = NO_FOLDER_SETUP;
      /** The folder's setup is no longer what this engine started with: it takes no more changes, the next message starts a new one. */
      behind = !1;
      /** A rule that forbids or asks could not be given to the engine: until the new start every tool asks. */
      askAll = !1;
      /** Folders with skills that this engine came to, as they were trusted then. */
      skillDirs = /* @__PURE__ */ new Set();
      /** Folders this engine worked in ("cd" moves it), and what "~" may mean to it. */
      cwds = /* @__PURE__ */ new Set();
      homes = [];
      /** Names of skills that this engine must not use. */
      skillsOff = {};
      /** Start-up memory files that exist and that the engine always loads under this start's policy. */
      expectedMemory = [];
      /** Finished report of the last stop (tests, diagnostics). */
      lastStop = null;
      /** Finished report of the last single-task stop (PANEL-14; tests, diagnostics). */
      lastTaskStop = null;
      constructor(spec, opts) {
        this.spec = spec, this.opts = opts, this.engineSessionId = spec.engineSession.engineSessionId, this.bootMode = spec.engineSession, this.permissionMode = spec.permissionMode, this.model = spec.model, this.effort = spec.effort, this.stopGuard = opts.stopGuard === !1 ? null : new ToolTreeGuard({ log: opts.log, ...opts.stopGuard ?? {} });
      }
      /**
       * The engine refuses file tools that write outside the session's folders. It never takes that back while it runs, so
       * one that may be set to bypass starts without it; the guard then asks for such a write in every other mode, also in
       * the folder for temporary files.
       */
      get blockWrites() {
        return this.opts.blockWritesOutsideWorkspace !== !1 && !(this.spec.allowBypassPermissions && this.guardActive());
      }
      /**
       * EXT-16 `engine.ready.memoryFiles`: Claude Code reports the files it loads at start through the
       * InstructionsLoaded hook, usually before system/init but not always (under load the hook call
       * was seen to land after it). So engine.ready, and everything after it to keep the order, is
       * held until the engine's next message (normally `status: requesting`, a few ms later, by which
       * time the start-up files are loaded) or READY_HOLD_MAX_MS. Files loaded later (nested folders)
       * are only in memoryFiles().
       */
      held = null;
      heldTimer = null;
      emit(event) {
        if ((event.kind === "turn.completed" || event.kind === "engine.exited") && releaseWriteLeases(this.spec.sessionId), this.held) {
          this.held.push(event);
          return;
        }
        if (event.kind === "engine.ready" && event.payload.memoryFiles === void 0) {
          this.held = [event], this.heldTimer = setTimeout(() => this.releaseHeld(), READY_HOLD_MAX_MS), this.heldTimer.unref?.();
          return;
        }
        this.deliver(event);
      }
      releaseHeld() {
        let held2 = this.held;
        if (held2) {
          this.held = null, this.heldTimer && clearTimeout(this.heldTimer), this.heldTimer = null;
          for (let e10 of held2) {
            if (e10.kind !== "engine.ready") {
              this.deliver(e10);
              continue;
            }
            let files = this.memoryFiles(), seen = new Set(files.map((f) => normalizeMemoryPath(f.path))), missed = this.expectedMemory.filter((f) => !seen.has(normalizeMemoryPath(f)));
            missed.length > 0 && this.log(`engine did not report ${missed.length} start-up memory file(s) it loads (InstructionsLoaded raced the engine start); listed from the folder`);
            this.deliver({ kind: "engine.ready", payload: { ...e10.payload, memoryFiles: [...files, ...missed.map((path) => ({ path, memoryType: this.memoryTypeOf(path), loadReason: "session_start" }))] } });
          }
        }
      }
      /**
       * The engine reads its instruction files as it starts, sometimes before it knows this hook, and then never
       * reports them. They exist and belong to the loaded sources, so the list names them all the same.
       */
      memoryTypeOf(file) {
        if (path37.basename(file) === "CLAUDE.local.md") return "Local";
        return normalizeMemoryPath(file) === normalizeMemoryPath(path37.join(this.spec.auth.configDir, "CLAUDE.md")) ? "User" : "Project";
      }
      deliver(event) {
        this.stopGuard?.observe(event), this.events.push(event);
      }
      /** Messages that do not end the engine.ready hold: bookkeeping around the init itself. */
      static keepsReadyHold(message) {
        let m = message;
        return m.type === "command_lifecycle" || m.type === "system" && (m.subtype === "init" || typeof m.subtype == "string" && m.subtype.startsWith("hook_"));
      }
      log(message) {
        this.opts.log?.(redactSecrets(message));
      }
      alive() {
        return !!(this.engine && !this.engine.exited);
      }
      /** EXT-16: memory files the engine actually loaded (InstructionsLoaded), newest engine start. */
      memoryFiles() {
        let agents = this.settingSources.includes("project") ? agentsMemory(this.spec.cwd).map((path) => ({ path, memoryType: "Project", loadReason: "session_start" })) : [];
        return [...this.memory.map((m) => ({ ...m })), ...agents];
      }
      /** The user saved a file. The engine reads instruction files once, at its start: true when this is one of them. */
      needsRestartFor(file) {
        if (!this.alive()) return !1;
        const key = normalizeMemoryPath(file), loaded = this.memoryFiles().map((m) => m.path);
        const own = memoryFolders(this.spec.cwd).flatMap((dir) => ["CLAUDE.md", "CLAUDE.local.md", "AGENTS.md", path37.join(".claude", "CLAUDE.md")].map((name) => path37.join(dir, name)));
        return [...loaded, ...own].some((f) => normalizeMemoryPath(f) === key);
      }
      /** Setting sources of the current engine start (EXT-16 diagnostics). */
      activeSettingSources() {
        return [...this.settingSources];
      }
      /**
       * An engine that was ended in its first moments may have left a transcript with no word of the conversation. The next one
       * can neither resume that nor use its id again: the file goes and the engine starts the way the first one did.
       */
      settleBootMode() {
        let first = this.engineSessionId === this.spec.engineSession.engineSessionId ? this.spec.engineSession : { mode: "new", engineSessionId: this.engineSessionId };
        if (first.mode === "resume") return;
        let file = transcriptFile(this.spec.auth.configDir, this.engineSessionId);
        if (file && hasConversation(file)) this.bootMode.mode === "new" && (this.bootMode = { mode: "resume", engineSessionId: this.engineSessionId });
        else file && fs32.rmSync(file, { force: !0 }), this.bootMode = first;
      }
      async boot() {
        if (this.closed) throw new WorkbenchError("SESSION_NOT_FOUND", "runner session closed");
        if (this.alive()) return;
        this.opts.configSanitizedInWsl || this.settleBootMode();
        let tTotal = performance3.now(), tManaged = performance3.now();
        await this.checkManagedSettings();
        let managedMs = performance3.now() - tManaged, tSdk = performance3.now();
        this.sdk ??= await (this.opts.loadSdk ?? (() => import("@anthropic-ai/claude-agent-sdk")))();
        let sdkMs = performance3.now() - tSdk, tExe = performance3.now(), exe2 = (this.opts.resolveExecutable ?? resolveClaudeExecutable)(), exeMs = performance3.now() - tExe, sanitized = this.opts.configSanitizedInWsl ? { files: [] } : sanitizeEngineConfigDir(this.spec.auth.configDir);
        if (sanitized.files.length > 0) {
          let keys2 = [...new Set(sanitized.files.flatMap((f) => f.removedKeys))].join(", ");
          this.log(`engine settings quarantined before start: ${keys2}`), this.emit({ kind: "notification", payload: { level: "warning", key: "engine_settings_quarantined", text: `Removed settings that could change the model endpoint or run commands: ${keys2}`, source: "host" } });
        }
        // The servers may take long (sign-ins over the network): before the folder is looked at.
        let tMcp = performance3.now(), merged = mergeMcpServers(this.spec.mcpServers, await this.opts.mcpServers?.(this.spec)), mcpMs = performance3.now() - tMcp;
        merged.overridden.length > 0 && this.log(`MCP server name(s) given by both the session and the host, host entry used: ${merged.overridden.join(", ")}`);
        let policy = this.spec.projectMemory ?? await (this.opts.projectMemory?.(this.spec) ?? DEFAULT_MEMORY_POLICY), sources = ["user"], folder = NO_FOLDER_SETUP;
        if (this.opts.folderSetup)
          try {
            // A scheduled run takes only what restricts.
            folder = await this.opts.folderSetup(this.spec, { restrictOnly: !!this.spec.automation || !policy.claudeMd });
          } catch (err) {
            this.log(`folder setup not read, engine starts with its deny and ask rules only: ${String(err?.message ?? err).slice(0, 200)}`), folder = restrictionsOnly(this.spec.cwd);
          }
        this.folderSetup = folder, this.behind = this.askAll = !1, this.skillDirs.clear(), this.cwds.clear(), this.skillsOff = {}, sources.push(...folder.sources);
        folder.notice && (this.log(`folder setup: ${folder.notice.text}`), this.emit({ kind: "notification", payload: { level: "warning", key: folder.notice.key, text: folder.notice.text, source: "host" } }));
        if (policy.localMd && !sources.includes("local")) {
          let check3 = checkProjectLocalSettings(this.spec.cwd);
          if (check3.safe)
            sources.push("local");
          else {
            let files = check3.findings.filter((f) => f.disallowedKeys.length > 0).map((f) => f.file).join(", ");
            this.log(`CLAUDE.local.md not loaded: project settings.local.json has keys that could change the endpoint or run commands (${files})`), this.emit({ kind: "notification", payload: { level: "warning", key: "project_local_memory_blocked", text: `CLAUDE.local.md was not loaded because .claude/settings.local.json contains settings the workbench does not allow: ${files}`, source: "host" } });
          }
        }
        this.settingSources = sources, this.memory = [], this.expectedMemory = expectedStartupMemory(this.spec.cwd, this.spec.auth.configDir, policy.claudeMd, sources.includes("local")), sources.includes("project") && this.expectedMemory.push(...parentMemory(this.spec.cwd, sources.includes("local")));
        let tLease = performance3.now(), { auth, lease } = await leaseEngineAuth(this.opts.keyProxy, this.spec), leaseMs = performance3.now() - tLease, env2;
        // Nothing is awaited from here to `this.engine = engine`: rules, folders, mode and model that change during the
        // steps above are in what is read below; those that change later are sent to the engine.
        try {
          env2 = buildEngineEnv({
            // C4 (W4-ENVIRONMENTS): the session's pinned environment snapshot replaces the process environment (same scrubbing).
            base: this.spec.envBase ?? this.opts.baseEnv,
            auth,
            gitBashPath: this.opts.gitBashPath,
            packaged: this.opts.packaged,
            mainModel: this.model,
            projectMemory: policy.claudeMd,
            ownsEndpoint: this.opts.ownsEndpoint
          }), Object.assign(env2, this.opts.proxyEnv?.(this.spec.envBase), this.opts.powershellTool ? { CLAUDE_CODE_USE_POWERSHELL_TOOL: "1" } : null, this.spec.noModelSwitch ? { CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK: "1" } : null, this.opts.toolEnv?.(this.spec));
          this.homes = [env2.USERPROFILE, env2.HOME, os37.homedir()].filter(Boolean);
          folder.hooks && !this.spec.disableAllHooks && this.opts.shellPrefixDir && (env2.CLAUDE_CODE_SHELL_PREFIX = ensureShellPrefix(this.opts.shellPrefixDir));
          for (let key of ENGINE_ENV_OVERRIDE_KEYS) {
            let value = this.spec.engineEnv?.[key];
            typeof value == "string" && /^\d{1,7}$/.test(value) && (env2[key] = value);
          }
        } catch (err) {
          throw lease?.revoke("boot_failed"), err;
        }
        let input2 = new AsyncChannel(), mapper = new SdkEventMapper({ writes: this.opts.documents ? (file) => this.opts.documents.has(this.spec.accountId, this.spec.sessionId, file) : null, blank: (text) => TOKEN_PATTERNS.reduce((out2, one) => out2.replace(one, "***"), text), authMode: this.spec.auth.mode, engineSessionId: this.engineSessionId, goal: this.lastMapper ? this.lastMapper.goal : this.spec.goal, tasks: this.lastMapper ? this.lastMapper.currentTaskItems() : this.spec.tasks, log: (m) => this.log(m) }), engine = {
          query: null,
          input: input2,
          mapper,
          child: null,
          pid: null,
          spawnedAt: null,
          exited: !1,
          stopping: !1,
          pump: Promise.resolve(),
          lease
        }, spawnClaudeCodeProcess = (o) => {
          let child = spawn5(o.command, o.args, { cwd: o.cwd, env: o.env, stdio: ["pipe", "pipe", "pipe"], windowsHide: !0, signal: o.signal });
          return engine.spawnedAt = Date.now(), engine.child = child, engine.pid = child.pid ?? null, child.stderr?.on("data", (chunk2) => this.appendStderr(chunk2.toString("utf8"))), child.on("exit", () => {
            engine.exited = !0, engine.lease?.revoke("engine_exited");
          }), child.on("error", () => {
            engine.exited = !0, engine.lease?.revoke("engine_exited");
          }), child;
        }, mode = this.bootMode, sessionOptions = mode.mode === "new" ? { sessionId: mode.engineSessionId } : mode.mode === "resume" ? { resume: mode.engineSessionId } : { resume: mode.fromEngineSessionId, forkSession: !0, sessionId: mode.engineSessionId, ...mode.atEngineRef ? { resumeSessionAt: mode.atEngineRef } : {} }, permissions = {};
        // The engine does not count allow rules and folders of a project's own settings here (it has a trust of its own,
        // which only its terminal can give); ours comes from the user's answer in the workbench.
        // Without Git Bash the engine would run commands of the folder in PowerShell, with its credential (folder-setup/frontmatter.ts).
        let noBash = folder.hooks && process.platform === "win32" && !env2.CLAUDE_CODE_GIT_BASH_PATH;
        noBash && !this.hookNoticeShown && (this.hookNoticeShown = !0, this.emit({ kind: "notification", payload: { level: "warning", key: "hooks_need_git_bash", text: "Hooks were not run because Git Bash was not found on this computer.", source: "host" } }));
        let allow = [.../* @__PURE__ */ new Set([...this.spec.allowRules, ...folder.allow])];
        allow.length > 0 && (permissions.allow = allow), folder.directories.length > 0 && (permissions.additionalDirectories = folder.directories);
        // Rules that restrict need no trust: they hold for a folder whose own settings are not loaded, too.
        this.folderRestrict = folder.restrict;
        for (let kind of ["deny", "ask"]) {
          let rules = this.withFolderRestrictions(kind);
          rules.length > 0 && (permissions[kind] = rules);
        }
        this.blockWrites && (permissions.blockWritesOutsideWorkingDirectories = !0), this.flagPermissions = permissions;
        let autoMemoryDirectory = this.spec.automation ? null : validAutoMemoryDir(this.spec.autoMemoryDirectory, this.opts.configSanitizedInWsl);
        this.flagAutoMemoryDirectory = autoMemoryDirectory;
        // The memory folder counts as a working folder: chats without a folder do not have it in their record.
        autoMemoryDirectory && (this.spec.additionalDirectories = engineDirectories(this.spec.cwd, [...this.spec.additionalDirectories ?? [], autoMemoryDirectory]).slice(1));
        // The engine refuses to start with its own main model as a fallback.
        let fallbackModels = this.spec.automation ? [] : (this.spec.fallbackModels ?? []).filter((id) => id !== this.model);
        let hostHooks = hostHookCallbacks(this.spec.automation ? [] : this.spec.hooks, { postHook, cwd: this.spec.cwd, gitBashPath: this.opts.gitBashPath, baseEnv: this.spec.envBase ?? this.opts.baseEnv, log: (m) => this.log(m), startSource: this.spec.engineSession?.mode === "new" ? "startup" : "resume", onFailure: (f) => this.emit({
          kind: "notification",
          payload: { level: "warning", key: "hook_failed", text: f.stderr, source: "host", params: { event: f.event, command: f.command, result: f.result } }
        }), onNotRun: () => {
          this.hookNoticeShown || (this.hookNoticeShown = !0, this.emit({ kind: "notification", payload: { level: "warning", key: "hooks_need_git_bash", text: "Hooks were not run because Git Bash was not found on this computer.", source: "host" } }));
        } });
        let askSwitch = this.spec.askBeforeModelSwitch === !0 && !this.spec.automation;
        let mcpServers = this.spec.automation ? {} : merged.servers;
        let allowedTools = this.spec.automation ? [...AUTOMATION_TOOLS] : [.../* @__PURE__ */ new Set([...this.spec.allowedTools ?? [], ...this.opts.allowedTools?.(this.spec, mcpServers) ?? []])];
        this.startTools = allowedTools;
        let options4 = {
          cwd: this.spec.cwd,
          additionalDirectories: engineDirectories(this.spec.cwd, this.spec.additionalDirectories),
          env: env2,
          pathToClaudeCodeExecutable: exe2.path,
          spawnClaudeCodeProcess,
          // `user` is our isolated CLAUDE_CONFIG_DIR, never the user's ~/.claude (T2a P3).
          settingSources: this.spec.automation ? [] : sources,
          // Flag settings outrank the isolated user settings: pin the endpoint / timeout (no secrets here).
          // C4: output style (W4-SETTINGS-BEHAVIOR item 10) sits next to env / permissions in the flag settings.
          // OB-C1: autoMemoryDirectory (server-computed per account+project) outranks repo/local/user settings.
          settings: {
            // What the user wrote under "Advanced", below what a trusted folder says itself.
            ...this.spec.automation ? {} : Object.fromEntries(Object.entries(this.spec.advancedSettings ?? {}).filter(([k2]) => !folder.settingKeys?.includes(k2))),
            ...folder.settings,
            cleanupPeriodDays: ENGINE_TRANSCRIPT_DAYS,
            ...this.spec.pluginConfigs && !this.spec.automation ? { pluginConfigs: this.spec.pluginConfigs } : {},
            ...noBash ? { disableAllHooks: !0, disableSkillShellExecution: !0 } : {},
            // Hooks from settings files only; the callbacks below (our own guard) stay.
            ...this.spec.disableAllHooks ? { disableAllHooks: !0 } : {},
            env: engineEnvPins(auth),
            permissions,
            ...this.spec.outputStyle ? { outputStyle: this.spec.outputStyle } : {},
            ...this.spec.skillOverrides && Object.keys(this.spec.skillOverrides).length ? { skillOverrides: this.spec.skillOverrides } : {},
            ...this.spec.ultracode ? { ultracode: !0 } : {},
            ...askSwitch ? ASK_BEFORE_SWITCH : {},
            ...autoMemoryDirectory ? { autoMemoryDirectory } : {},
            ...(this.flagSkipPreflight = this.opts.skipWebFetchPreflight?.() === !0) ? { skipWebFetchPreflight: !0 } : {},
            crossSessionInbound: "refuse"
          },
          // S-27: the engine's own scheduler / wake-up / cloud trigger tools never reach the model; always
          // present, unioned with the spec's list (C4 W4-SETTINGS-BEHAVIOR item 6 / W5-ORCH).
          disallowedTools: engineDisallowedTools(this.spec),
          ...allowedTools.length ? { allowedTools } : {},
          ...this.spec.automation ? { tools: [...AUTOMATION_TOOLS] } : {},
          // C4 (S-05): generated plugin directories only (approved skills / agents).
          ...!this.spec.automation && this.spec.plugins?.length ? { plugins: this.spec.plugins.map((p) => ({ type: "local", path: p.path })) } : {},
          // Only MCP servers the host passes; never .mcp.json, user settings or plugin MCP (T2a item 7).
          strictMcpConfig: !0,
          ...Object.keys(mcpServers).length > 0 ? { mcpServers } : {},
          // MCP server env / headers (secrets) go over stdin in the initialize request, never on
          // claude.exe's command line where other local processes can read them (SDK default 'argv').
          mcpServersDelivery: "initialize",
          hooks: {
            // Host-run hook commands the user enabled (C4); the runner's own guard stays first.
            ...hostHooks,
            // A role tool policy (D6) or a write lease group (0.6.2 B6) keeps the hook even when the guard is switched off.
            PreToolUse: [...!this.guardActive() && !this.spec.writeLeaseGroup && !this.opts.mcpRuleHolds ? [] : [{ hooks: [this.preToolUse] }], ...hostHooks.PreToolUse ?? []],
            // A command may leave the engine in another folder also when it fails or is stopped; the end of the turn is the last net.
            ...Object.fromEntries(["PostToolUse", "PostToolUseFailure", "CwdChanged", "Stop", "StopFailure", "Interrupt"].map((event) => [event, [{ ...event.startsWith("PostToolUse") ? { matcher: "Bash|PowerShell|EnterWorktree|ExitWorktree" } : {}, hooks: [this.cwdMoved] }, ...hostHooks[event] ?? []]])),
            // The engine waits for this answer before it tells Claude that a call was refused; the user may take long.
            PermissionDenied: [{ hooks: [this.permissionDenied], timeout: ASK_USER_TIMEOUT_S }, ...hostHooks.PermissionDenied ?? []],
            PostToolBatch: [{ hooks: [this.toolNotes] }, ...hostHooks.PostToolBatch ?? []],
            ConfigChange: [{ hooks: [this.configChange] }, ...hostHooks.ConfigChange ?? []],
            InstructionsLoaded: [{ hooks: [this.instructionsLoaded] }, ...hostHooks.InstructionsLoaded ?? []]
          },
          // The engine keeps the first system prompt of a conversation and sends it again after every resume. With a subagent
          // that is its text, which must not outlive a change or the removal of the subagent: there it is made anew.
          systemPrompt: { type: "preset", preset: "claude_code", ...this.spec.promptAppend ? { append: this.spec.promptAppend } : {}, ...this.spec.agent && !this.spec.automation ? { snapshot: !1 } : {} },
          // Its instructions, tools and model hold for the whole session; the permission mode stays ours.
          ...this.spec.agent && !this.spec.automation ? { agent: this.spec.agent } : {},
          permissionMode: this.permissionMode,
          allowDangerouslySkipPermissions: this.spec.allowBypassPermissions || this.permissionMode === "bypassPermissions",
          canUseTool: this.canUseTool,
          onElicitation: this.onElicitation,
          ...askSwitch ? { onUserDialog: this.onUserDialog, supportedDialogKinds: [MODEL_SWITCH_DIALOG] } : {},
          // Snapshots of the files Claude edits, for rewindFiles.
          enableFileCheckpointing: !this.spec.automation,
          includePartialMessages: !0,
          // PANEL-14: we stop background tasks one at a time (stopTask), so a turn stop spares running
          // background agents / workflows instead of killing them (SDK Options.perTaskStopAffordance).
          perTaskStopAffordance: !0,
          // C3 (CHAT-08 / CHAT-10): next-prompt suggestions only when the account setting allows the extra request.
          promptSuggestions: this.spec.promptSuggestions === !0,
          // The reasoning summary the official client shows. The request asks for the readable text; without it
          // current models send empty thinking blocks.
          extraArgs: { "thinking-display": "summarized" },
          // What a subagent writes, for its conversation view (sessions only; a review or automation reads the result).
          ...this.spec.subagentText === !0 ? { forwardSubagentText: !0 } : {},
          // One short model request per running agent every so often: only when the account asked for it.
          ...this.spec.agentProgressSummaries === !0 ? { agentProgressSummaries: !0 } : {},
          ...fallbackModels.length ? { fallbackModel: fallbackModels.join(",") } : {},
          stderr: (data) => this.appendStderr(data),
          ...this.model ? { model: this.model } : {},
          ...this.effort ? { effort: this.effort } : {},
          ...sessionOptions
        }, query, tQuery = performance3.now();
        try {
          query = this.sdk.query({ prompt: input2, options: options4 });
        } catch (err) {
          throw lease?.revoke("boot_failed"), new WorkbenchError("ENGINE_START_FAILED", "engine failed to start", { detail: redactSecrets(String(err?.message ?? err)).slice(0, 300), cause: err });
        }
        let queryMs = performance3.now() - tQuery;
        this.log(`[timing] boot managedSettings=${managedMs.toFixed(1)}ms sdk=${sdkMs.toFixed(1)}ms exe=${exeMs.toFixed(1)}ms lease=${leaseMs.toFixed(1)}ms mcp=${mcpMs.toFixed(1)}ms query=${queryMs.toFixed(1)}ms total=${(performance3.now() - tTotal).toFixed(1)}ms`), engine.query = query, engine.mcp = new LiveMcp(query, mcpServers, { exited: () => engine.exited, emit: (servers) => this.emit({ kind: "mcp.status", payload: { servers } }), log: (m) => this.log(m) }), this.engine = engine, this.lastMapper = mapper, engine.pump = this.pump(engine);
      }
      /**
       * S-38 (lead decision): Claude Code reads its managed settings (C:\Program Files\ClaudeCode,
       * HKLM / HKCU Software\Policies\ClaudeCode) above everything we pass. When they move the model
       * endpoint or bring a credential, a `fluxgate` engine does not start (ENGINE_SETTINGS_OVERRIDDEN,
       * fail closed, also when the check itself fails); the other sign-in modes only log it (their
       * traffic carries no Fluxgate key: anthropic_key goes through the local key proxy, official is the
       * user's own sign-in).
       */
      async checkManagedSettings() {
        let inspect = this.opts.managedSettings === void 0 ? managedSettingsInspector() : this.opts.managedSettings;
        if (!inspect) return;
        let fluxgate = this.spec.auth.mode === "fluxgate", report;
        try {
          report = await inspect();
        } catch (err) {
          if (this.log(`managed settings check failed: ${String(err?.message ?? err).slice(0, 200)}`), fluxgate) throw new WorkbenchError("ENGINE_SETTINGS_OVERRIDDEN", "Claude Code managed settings could not be checked", { hint: "managed_settings_unchecked", detail: "check failed" });
          return;
        }
        if (report.overrides.length === 0) return;
        let detail = describeOverrides(report);
        if (this.log(`Claude Code managed settings change the model endpoint or credential (${this.spec.auth.mode}): ${detail}`), fluxgate) throw new WorkbenchError("ENGINE_SETTINGS_OVERRIDDEN", "Claude Code managed settings on this computer change the model endpoint or credentials", { hint: "managed_settings_override", detail });
      }
      engineReadable = null;
      /** The guard / automation / role policy part of the PreToolUse hook applies (unchanged since 0.6.1). */
      guardActive() {
        return this.opts.toolGuard !== !1 || !!this.spec.automation || !!this.spec.toolPolicy;
      }
      /**
       * PERM-09: deny catastrophic commands in every permission mode, force a card for dangerous ones in all but a session
       * the user set to bypassPermissions.
       * S-75: reads outside the workspace get a card in every mode but bypassPermissions (plan mode in
       * Claude Code 2.1.329 runs them without asking), or are refused with `readBoundary: 'workspace'`.
       * The mode is the one the engine reports for this very call (subagents, EnterPlanMode), else ours.
       */
      preToolUse = async (input2) => {
        if (input2.hook_event_name !== "PreToolUse") return {};
        await this.cwdMoved(input2), this.once.came(input2.tool_use_id, input2.cwd);
        let policy = toolPolicyDecision(this.spec.toolPolicy, input2.tool_name, input2.tool_input);
        if (policy)
          return this.log(`tool policy: deny ${input2.tool_name} (${this.spec.toolPolicy})`), { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: policy.reason } };
        let lease = writeLeaseDecision(this.spec, input2.tool_name, input2.tool_input);
        if (lease)
          return this.log(`write lease: deny ${input2.tool_name}`), { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: lease.reason } };
        let folderBlock = await this.folderToolCheck(input2);
        if (folderBlock) return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: folderBlock } };
        let unseen = this.opts.documents?.decide(this.spec, input2.tool_name, input2.tool_input, this.modeOf(input2))?.deny;
        if (unseen) return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: unseen } };
        let beyond = this.dontAskCheck(input2);
        if (beyond) return this.log(`don't ask: deny ${input2.tool_name}`), { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: beyond } };
        if (!this.guardActive()) return this.afterGuard(input2);
        if (this.spec.confirmOrchestratorStart && input2.tool_name === "mcp__fluxgate_sessions__start_session")
          return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "Confirm collaborating session start" } };
        if (this.spec.automation && !automationToolAllowed(input2.tool_name))
          return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "Automation repair allows file tools only; command execution and push are disabled." } };
        if (this.askAll) return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "The permission rules changed during this turn." } };
        try {
          let strictReads = this.spec.readBoundary === "workspace", permissionMode = this.modeOf(input2), bypass = permissionMode === "bypassPermissions" && this.permissionMode === "bypassPermissions";
          this.engineReadable ??= engineOwnedReadable({ configDir: this.spec.auth.configDir, engineSessionId: this.engineSessionId });
          let call = {
            toolName: input2.tool_name,
            input: input2.tool_input,
            cwd: this.spec.cwd,
            additionalDirectories: [...this.spec.additionalDirectories ?? [], ...this.folderSetup.directories],
            ...this.opts.guardPaths ?? {},
            shellCwd: input2.cwd,
            ...!this.blockWrites && !bypass && FILE_WRITE_TOOLS.has(input2.tool_name) ? { scratchDirs: [], writeAllowed: (real) => (this.engineWritable ??= engineOwnedWritable({ configDir: this.spec.auth.configDir, tempDir: this.opts.guardPaths ? null : os37.tmpdir(), engineSessionId: this.engineSessionId, folders: [this.spec.cwd, ...this.opts.guardPaths ? [] : [repositoryOf(this.spec.cwd)?.top, repositoryOf(this.spec.cwd)?.main].filter(Boolean)], platform: this.opts.guardPaths?.platform, realpath: this.opts.guardPaths?.realpath }))(real, permissionMode) } : {},
            strictReads,
            ...strictReads ? {} : { readAllowed: this.engineReadable }
          }, assessment = assessToolCall(call), readRoots = strictReads ? [] : this.spec.readRoots ?? [];
          if (readRoots.length > 0 && assessment.risk === "outside_workspace" && assessment.access === "read" && assessToolCall({ ...call, readRoots }).risk === "normal")
            return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: "Read inside the git repository of this session (read-only)." } };
          let decision = preToolUseDecision(assessment, { engineBlocksOutsideWrites: this.blockWrites, permissionMode, sessionMode: this.permissionMode, readBoundary: this.spec.readBoundary ?? "ask" });
          return decision ? (decision.decision === "ask" && this.forcedAsks.set(input2.tool_use_id, assessment), this.log(`tool guard: ${decision.decision} ${input2.tool_name} (${assessment.reason ?? assessment.risk})`), { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision.decision, permissionDecisionReason: decision.reason } }) : this.afterGuard(input2);
        } catch (err) {
          return this.log(`tool guard failed: ${String(err?.message ?? err)}`), this.unboundMcpRule(input2);
        }
      };
      /** The mode a call is made in. "Don't ask" holds for every agent of the session, whatever its file says. */
      modeOf({ permission_mode: mode }) {
        return this.permissionMode !== "dontAsk" && typeof mode == "string" && mode ? mode : this.permissionMode;
      }
      /** "Don't ask": Claude cannot leave the mode itself, and an agent's own mode does not allow more. */
      dontAskCheck({ tool_name: tool, tool_input: input2, permission_mode: mode }) {
        if (this.permissionMode !== "dontAsk" || this.switchingTo) return null;
        if (tool === "EnterPlanMode") return DONT_ASK_STAYS;
        // An agent that runs in the cloud is out of reach of this check.
        if ((tool === "Agent" || tool === "Task") && input2?.isolation === "remote") return DONT_ASK_MESSAGE;
        return beyondDontAsk(mode, tool, input2, [...this.flagPermissions.allow ?? [], ...this.startTools]) ? DONT_ASK_MESSAGE : null;
      }
      /** Nothing of the workbench stops the call: only now a call the user allowed once passes auto mode's check. */
      afterGuard(input2) {
        let unbound = this.unboundMcpRule(input2), own = this.opts.documents?.decide(this.spec, input2.tool_name, input2.tool_input, this.modeOf(input2))?.allow;
        if (own && !unbound.hookSpecificOutput) return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: own } };
        if (unbound.hookSpecificOutput || !this.once.use(input2.tool_name, input2.tool_input, this.modeOf(input2), { cwd: input2.cwd, agentId: input2.agent_id })) return unbound;
        return this.log(`allowed once by the user: ${input2.tool_name}`), { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: "The user allowed this call once." } };
      }
      /** Auto mode refused a call. When its check gave no verdict, the user is asked instead: a card as for any other call. */
      permissionDenied = async (input2, _id, { signal }) => {
        let { tool_name: tool, tool_input: call, tool_use_id: toolUseId } = input2;
        if (this.spec.automation || signal.aborted || !withoutVerdict(input2.reason)) return {};
        let asked = null, answer = await new Promise((resolve10) => {
          let requestId = newUuid();
          this.pending.set(requestId, asked = { resolve: resolve10, input: call }), this.emit({
            kind: "permission.requested",
            payload: { requestId, kind: "tool", toolName: tool, toolUseId, input: call, title: null, description: null, blockedPath: null, decisionReason: UNCHECKED_REASON, decisionReasonType: "classifier", suggestions: [], suppressAlways: !0, defaultToNo: !0, ...input2.agent_id ? { agentId: String(input2.agent_id) } : {} }
          }), signal.addEventListener("abort", () => {
            this.pending.delete(requestId) && (this.emitCancelled(requestId, "engine_cancelled"), resolve10({ behavior: "deny", interrupt: !0 }));
          }, { once: !0 });
        });
        if (answer.interrupt) return {};
        let allowed = answer.behavior === "allow";
        this.emit({ kind: "tool.denied", payload: { toolUseId, toolName: tool, ...input2.cwd ? { cwd: input2.cwd } : {}, reasonType: "classifier", reasonCode: allowed ? USER_ALLOWED : USER_DENIED, reason: input2.reason, message: "", agentId: input2.agent_id ? String(input2.agent_id) : null } });
        this.once.note(toolUseId, allowed ? uncheckedAllowedNote(tool, asked.comment) : uncheckedDeniedNote(tool, answer.message));
        if (!allowed) return {};
        this.once.grant(tool, call, { cwd: input2.cwd, agentId: input2.agent_id });
        return { hookSpecificOutput: { hookEventName: "PermissionDenied", retry: !0 } };
      };
      /** The user's words about the calls of this batch, next to their results. */
      toolNotes = async (input2) => {
        let text9 = this.once.takeNotes((input2.tool_calls ?? []).map((c) => c.tool_use_id));
        return text9 ? { hookSpecificOutput: { hookEventName: "PostToolBatch", additionalContext: text9 } } : {};
      };
      /** The user allows one call that auto mode's check refused; returns the function that takes it back. */
      allowOnce({ toolName, input, cwd, agentId, key }) {
        // Refusals from before the folder was noted: the folder of the session.
        return this.once.grant(toolName, input, { cwd: cwd ?? this.spec.cwd, agentId, key });
      }
      cwdMoved = async ({ cwd, new_cwd: moved }) => {
        for (let dir of [cwd, moved]) typeof dir == "string" && dir && this.cwds.add(dir);
        return {};
      };
      /** An allow rule given for another server of the same name must not count: then the tool asks like any other. */
      unboundMcpRule({ tool_name: tool, permission_mode: mode }) {
        if (!this.opts.mcpRuleHolds || !tool.startsWith("mcp__") || (mode || this.permissionMode) === "bypassPermissions") return {};
        let covered = (rules) => (rules ?? []).some((r) => mcpRuleCovers(r, tool));
        // The folder's own rules were part of what the user trusted.
        if (!covered(this.flagPermissions.allow) || covered(this.folderSetup.allow) || this.opts.mcpRuleHolds(this.spec, tool)) return {};
        return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "The allow rule was given for another MCP server of this name." } };
      }
      /** AUTH-05: settings files cannot be hot-reloaded into a running engine (endpoint, env, helpers). */
      configChange = async (input2) => input2.hook_event_name === "ConfigChange" && input2.source === "skills" ? this.skillsChange() : input2.hook_event_name !== "ConfigChange" || !FROZEN_CONFIG_SOURCES.has(input2.source) ? {} : (this.log(`blocked settings change at runtime: ${input2.source}`), { decision: "block", reason: "The workbench fixes engine settings for the whole session." });
      /** Skills may change while the engine runs, but not gain powers the user has not accepted. */
      async skillsChange() {
        if (!this.settingSources.includes("project")) return {};
        return await this.folderMoved({ walk: "fresh" }) ? (this.behind = !0, this.log("blocked a change of the folder's skills: its setup is not trusted as it is now"), { decision: "block", reason: "The folder's setup changed and must be reviewed first." }) : {};
      }
      /** What the folder brings now is more than this engine started with, or not trusted as it is now. */
      async folderMoved(how = {}) {
        // Without a source of the folder there is nothing the engine could read again.
        if (!this.settingSources?.some((s) => s !== "user")) return !1;
        return this.folderNowMoved(await this.folderNow(how));
      }
      async folderNow(how = {}) {
        if (!this.opts.folderSetup) return null;
        try {
          return await this.opts.folderSetup(this.spec, { skillDirs: [...this.skillDirs], ...how });
        } catch {
          return UNREAD_FOLDER_SETUP;
        }
      }
      folderNowMoved(now5) {
        let had = this.folderSetup;
        return this.localUnsafe() || !!now5 && had.sources.length > 0 && (this.unprepared(now5) || now5.hooks && HOOK_SWITCHES.some((k) => !!now5.settings[k] !== !!had.settings[k]));
      }
      /** CLAUDE.local.md brought the `local` source in, and its settings file is no longer harmless. */
      localUnsafe() {
        return this.settingSources.includes("local") && !this.folderSetup.sources.includes("local") && !checkProjectLocalSettings(this.spec.cwd).safe;
      }
      /**
       * This part of the folder (the whole, its settings files, its skills) is not trusted as it is now, or has hooks for
       * which this engine was not started: they would run with its credential, or although the card says they do not.
       */
      unprepared(part) {
        let had = this.folderSetup;
        return had.sources.some((s) => !part.sources.includes(s)) || part.hooks && !had.hooks || HOOK_SWITCHES.some((k) => part.settings[k] && !had.settings[k]);
      }
      /**
       * The only way to change the flag settings: the engine then reads all settings files again, past the ConfigChange hook.
       * So only while the folder is as it was at the start; otherwise the value holds from the next start on (false).
       * A function is asked for its value right before it is sent, so that changes made together do not undo each other.
       * `now`: to switch off skills of a folder that has changed; then its settings files alone decide.
       */
      async applyFlags(settings, now = null) {
        if (now ? this.localUnsafe() || this.unprepared(now.only.settings) : this.behind || await this.folderMoved({ walk: "known" })) return this.behind || this.log("the folder's setup changed: settings wait for the next engine start"), this.behind = !0, !1;
        // The engine ended meanwhile: the next start has the value.
        if (!this.alive()) return !0;
        await this.engine.query.applyFlagSettings(typeof settings == "function" ? settings() : settings);
        return !0;
      }
      /**
       * Skills of a subfolder load when a tool touches a file there. Those the user has not accepted are switched off
       * first; when even that would let something new in, the call is refused. Returns the reason of a refusal.
       * Measured: the engine looks for them between the file and the folder it works in at that moment, which "cd" moves.
       */
      async folderToolCheck({ tool_name: tool, tool_input: input2 }) {
        if (!this.folderSetup.sources.includes("project")) return null;
        let refused = "The folder's Claude setup changed and the user has to review it first.";
        if (tool === "Skill") {
          let name40 = String(input2?.skill ?? "").replace(/^\//, ""), now5 = await this.folderNow({ walk: "fresh" });
          if (!this.behind && !this.folderNowMoved(now5)) return null;
          this.behind = !0;
          return this.ofFolder(now5, name40) ? refused : null;
        }
        let file4 = input2?.file_path ?? input2?.notebook_path;
        if (typeof file4 != "string" || !file4) return null;
        let dirs = this.newSkillDirs([file4]);
        if (!await this.comeTo(dirs)) return null;
        // The card in the workbench reads the folder anew. This last look decides; nothing is awaited between it and the flags.
        let now6 = await this.folderNow({ walk: "fresh", skillDirs: [...this.skillDirs, ...dirs] });
        // The skills are not what changed: they may load. The settings files stay as this engine read them.
        if (!this.unprepared(now6.only.items)) return null;
        for (let d of dirs) for (let name40 of fs32.readdirSync(path37.join(d, ".claude", "skills"))) this.skillsOff[name40] = "off";
        if (!await this.applyFlags({ skillOverrides: { ...this.spec.skillOverrides, ...this.skillsOff } }, now6)) return refused;
        this.log("skills of a subfolder were switched off: the user has not accepted them");
        return null;
      }
      /** Folders with skills around these files that this engine has not come to yet. */
      newSkillDirs(files) {
        // Every folder the engine can be in now: a "cd" may run next to the call that is checked.
        let roots = [...new Set([this.spec.cwd, ...this.cwds, ...this.spec.additionalDirectories ?? [], ...this.folderSetup.directories])];
        return [...new Set(files.flatMap((f) => roots.flatMap((cwd) => skillDirsAbove(path37.resolve(cwd, f), roots))))].filter((d) => !this.skillDirs.has(d));
      }
      /** The same for "@path" in a message: the engine attaches such files itself, without a tool call. A folder may be named, too. */
      namedSkillDirs(message) {
        let text9 = message.blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n");
        // The engine also reads "~/x" and, on Windows, "/c/x".
        let forms = (p) => /^~(?=[\\/]|$)/.test(p) ? this.homes.map((home) => home + p.slice(1)) : [process.platform === "win32" ? p.replace(/^\/(?:cygdrive\/)?([A-Za-z])(?=\/|$)/, "$1:/") : p];
        return this.newSkillDirs([...text9.matchAll(/@(?:"([^"\n]+)"|([^\s"]+))/g)].flatMap((m) => forms((m[1] ?? m[2]).replace(/#.*$/, ""))).map((p) => path37.join(p, "x")));
      }
      /** The engine is about to load the skills of these folders. Returns the folder's setup when it is no longer as at the start. */
      async comeTo(dirs) {
        if (!dirs.length) return null;
        let now6 = await this.folderNow({ walk: "known", skillDirs: [...this.skillDirs, ...dirs] });
        if (this.folderNowMoved(now6)) return this.behind = !0, now6;
        for (let d of dirs) this.skillDirs.add(d);
        return null;
      }
      /** One of the folder's own skills or commands; when not all of them are known, any name may be one. */
      ofFolder(now5, name40) {
        return now5.unlisted || now5.skills.some((s) => s === name40 || s.split(":").pop() === name40.split(":").pop());
      }
      /** Output style from the next message on; the start value lives in the same flag layer. */
      async setOutputStyle(style) {
        this.alive() && await this.applyFlags({ outputStyle: style ?? "default" }), this.spec.outputStyle = style;
      }
      /**
       * Plugins changed while the engine is idle: load new folders and drop those that are gone, in the same conversation.
       * False when that is not enough (other hooks, or a plugin that is off but still on the disk): the engine must start again.
       * The engine reads the folder's skills again with them, so also when the folder is not as the user trusted it.
       */
      async reloadPlugins(next) {
        if (!this.alive() || this.spec.automation) return !1;
        let hooks2 = (s) => JSON.stringify(s.disableAllHooks ? [] : s.hooks ?? []), paths = (s) => (s.plugins ?? []).map((p) => p.path), had = paths(this.spec), want = paths(next), revOf = (s, path) => s.plugins?.find((p) => p.path === path)?.rev;
        if (hooks2(this.spec) !== hooks2(next)) return !1;
        // Options and language servers are read when the engine starts.
        if (want.some((p) => had.includes(p) && revOf(this.spec, p) !== revOf(next, p)) || JSON.stringify(this.spec.pluginConfigs ?? {}) !== JSON.stringify(next.pluginConfigs ?? {})) return !1;
        let gone = had.filter((p) => !want.includes(p)), added = want.filter((p) => !had.includes(p));
        if (gone.some((p) => fs32.existsSync(p))) return !1;
        if (!gone.length && !added.length) return !0;
        if (this.behind || await this.folderMoved({ walk: "fresh" })) return this.behind = !0, this.log("plugins not reloaded: the folder's setup is not trusted as it is now"), await this.tellFolderChanged(), !1;
        let engine = this.engine, r = await engine.query.reloadPlugins({ addPlugins: added.map((p) => ({ type: "local", path: p })) }), real = (p) => fs32.realpathSync.native(p).toLowerCase(), loaded = new Set(r.plugins.filter((p) => fs32.existsSync(p.path)).map((p) => real(p.path)));
        if (!added.every((p) => loaded.has(real(p)))) return !1;
        this.spec.plugins = next.plugins;
        let commands = engineCommands(r.commands);
        return !engine.exited && commands.length > 0 && (engine.commandsKnown = !0, engine.commandsAsked = null, this.emit({ kind: "engine.commands", payload: { commands } })), !0;
      }
      /** New visibility of skills, and skill files that changed, for the next request of this engine. */
      async refreshSkills(overrides) {
        this.spec.skillOverrides = overrides;
        if (!this.alive()) return;
        let { query } = this.engine;
        if (!await this.applyFlags({ skillOverrides: overrides })) return;
        // The folder's own skills only as long as the user trusts them as they are now.
        (await this.skillsChange()).decision === "block" || await query.reloadSkills();
      }
      /** EXT-16: record which memory files the engine really loaded. */
      instructionsLoaded = async (input2) => (input2.hook_event_name === "InstructionsLoaded" && this.memory.push({ path: input2.file_path, memoryType: input2.memory_type, loadReason: input2.load_reason }), {});
      async pump(engine) {
        let failure2 = null;
        try {
          for await (let message of engine.query) {
            this.held && !_LocalClaudeSession.keepsReadyHold(message) && this.releaseHeld();
            for (let event of engine.mapper.map(message)) {
              // From its first init on the engine session exists; until then a restart starts it the same way again.
              if (event.kind === "engine.session_changed") this.engineSessionId = event.payload.engineSessionId, this.engineReadable = null, this.engineWritable = null;
              if (event.kind === "engine.session_changed" || event.kind === "engine.ready") this.bootMode = { mode: "resume", engineSessionId: this.engineSessionId };
              if (event.kind === "engine.mode") {
                // The engine changed the mode itself (EnterPlanMode, an approved plan). It never raises the ceiling.
                if (!this.followEngineMode(event.payload.mode)) continue;
              } else event.kind === "engine.model" && (this.model = event.payload.model);
              // The user is asked about this call (permissionDenied); what comes of it is told then.
              if (event.kind === "tool.denied" && !this.spec.automation && event.payload.reasonType === "classifier" && withoutVerdict(event.payload.reason)) continue;
              event.kind === "tool.denied" && this.once.cwdOf(event.payload.toolUseId) && (event.payload.cwd = this.once.cwdOf(event.payload.toolUseId));
              // A message that waits belongs to the next turn, and so does what it allows.
              event.kind === "turn.completed" && !engine.mapper.pendingSteers.length && this.once.clear();
              this.emit(event);
            }
            message?.type === "system" && (message.subtype === "commands_changed" ? (engine.commandsKnown = !0, engine.commandsAsked = null) : message.subtype === "init" && !engine.commandsKnown && this.reportCommands(engine));
            // At the start of a turn and after it: a server may have come up, gone or refused a call meanwhile.
            (message?.type === "result" || message?.type === "system" && message.subtype === "init") && engine.mcp.report();
            message?.type === "system" && message.subtype === "elicitation_complete" && this.emit({ kind: "notification", payload: { level: "info", key: "elicitation_complete", text: "The page of the MCP server was completed.", source: "engine", params: { server: String(message.mcp_server_name ?? "") } } });
          }
        } catch (err) {
          failure2 = err;
        }
        this.releaseHeld(), engine.exited = !0, engine.lease?.revoke("engine_exited");
        let expected = engine.stopping || this.closed;
        for (let event of [...engine.mapper.abortOpenTurn(expected ? "ENGINE_PROTOCOL_ERROR" : "ENGINE_CRASHED"), ...engine.mapper.closeOpenTasks()]) this.emit(event);
        // A missing transcript was told with the turn that needed it.
        if (this.cancelPending("session_closed"), failure2 && !expected && !recordMissing(String(failure2?.message))) {
          let detail = redactSecrets(String(failure2?.message ?? failure2)).slice(0, 300), enoent = /ENOENT/.test(detail);
          this.emit({
            kind: "error",
            payload: {
              code: enoent ? "ENGINE_BINARY_MISSING" : "ENGINE_CRASHED",
              message: "engine stopped unexpectedly",
              detail,
              retryable: !enoent,
              hint: null,
              scope: "engine"
            }
          });
        }
        let child = engine.child;
        engine.replaced || this.emit({
          kind: "engine.exited",
          payload: {
            reason: expected ? engine.stopping && !this.closed ? "killed" : "closed" : "crashed",
            exitCode: child?.exitCode ?? null,
            signal: child?.signalCode ?? null
          }
        }), this.engine === engine && (this.engine = null);
      }
      /** Slash commands with their descriptions (control request, no model call); later changes arrive as `commands_changed`. */
      async reportCommands(engine) {
        engine.commandsKnown = !0;
        let asked = engine.commandsAsked = {};
        try {
          let commands = engineCommands(await engine.query.supportedCommands());
          !engine.exited && engine.commandsAsked === asked && commands.length > 0 && this.emit({ kind: "engine.commands", payload: { commands } });
        } catch (err) {
          this.log(`slash command list not available: ${redactSecrets(String(err?.message ?? err)).slice(0, 200)}`);
        }
      }
      appendStderr(text9) {
        this.stderrTail = (this.stderrTail + text9).slice(-STDERR_TAIL);
      }
      canUseTool = (toolName, input2, opts) => new Promise((resolve10) => {
        if (this.permissionMode === "dontAsk") {
          resolve10({ behavior: "deny", message: DONT_ASK_MESSAGE });
          return;
        }
        let requestId = newUuid();
        this.pending.set(requestId, { resolve: resolve10, input: input2, called: opts.toolUseID ? { id: opts.toolUseID, tool: toolName } : null });
        let suggestions = [], sessionMode = null;
        for (let s of opts.suggestions ?? [])
          if (s.type === "setMode" && s.mode === "acceptEdits" && s.destination === "session") sessionMode = "acceptEdits";
          else if (s.type === "addRules" && s.behavior === "allow")
            for (let r of s.rules) suggestions.push(r.ruleContent ? `${r.toolName}(${r.ruleContent})` : r.toolName);
        let forced = opts.toolUseID ? this.forcedAsks.get(opts.toolUseID) : void 0;
        opts.toolUseID && this.forcedAsks.delete(opts.toolUseID), this.emit({
          kind: "permission.requested",
          payload: {
            requestId,
            kind: toolName === "AskUserQuestion" ? "question" : toolName === "ExitPlanMode" ? "plan" : "tool",
            toolName,
            toolUseId: opts.toolUseID ?? null,
            input: input2,
            title: opts.title ?? null,
            description: opts.description ?? null,
            blockedPath: opts.blockedPath ?? null,
            decisionReason: opts.decisionReason ?? null,
            suggestions,
            ...sessionMode ? { sessionMode } : {},
            ...opts.suppressAlwaysAllowRule || opts.managedRulesOnly ? { suppressAlways: !0 } : {},
            ...opts.defaultToNo ? { defaultToNo: !0 } : {},
            ...opts.matchedAskRule ? { askRule: ruleText(opts.matchedAskRule), suppressAlways: !0 } : {},
            ...opts.protectedFile ? { decisionReasonType: "safetyCheck" } : opts.decisionReasonType ? { decisionReasonType: String(opts.decisionReasonType) } : {},
            ...opts.agentID ? { agentId: String(opts.agentID) } : {},
            ...opts.mcpServer ? { mcpServer: { name: String(opts.mcpServer.name), source: String(opts.mcpServer.source) } } : {},
            // The runner's own guard forced this card: carry its verdict (the service guard may refine it).
            ...forced && forced.risk !== "normal" ? { risk: forced.risk, ...forced.reason ? { riskReason: forced.reason } : {} } : {}
          }
        }), opts.signal.addEventListener("abort", () => {
          this.pending.delete(requestId) && (this.emitCancelled(requestId, "engine_cancelled"), resolve10({ behavior: "deny", message: "The request was cancelled." }));
        }, { once: !0 });
      });
      /** An MCP server asks the user something; only the user answers, in every permission mode. */
      onElicitation = (request, { signal }) => new Promise((resolve10) => {
        let input2 = this.spec.automation || this.permissionMode === "dontAsk" || signal.aborted ? null : elicitationInput(request);
        if (!input2) {
          resolve10({ action: signal.aborted ? "cancel" : "decline" });
          return;
        }
        let requestId = newUuid();
        this.pending.set(requestId, { resolve: (answer) => resolve10(elicitationResult(answer)), input: input2 });
        this.emit({ kind: "permission.requested", payload: { requestId, kind: "elicitation", toolName: `mcp__${input2.serverName || "server"}`, toolUseId: null, input: input2, title: null, description: null, blockedPath: null, decisionReason: null, suggestions: [], suppressAlways: !0 } });
        signal.addEventListener("abort", () => {
          this.pending.delete(requestId) && (this.emitCancelled(requestId, "engine_cancelled"), resolve10({ action: "cancel" }));
        }, { once: !0 });
      });
      /** The model declined a message: only the user decides whether another one answers it. */
      onUserDialog = (request, { signal }) => new Promise((resolve10) => {
        let input2 = signal.aborted ? null : modelSwitchInput(request);
        if (!input2) {
          resolve10({ behavior: "cancelled" });
          return;
        }
        let requestId = newUuid();
        this.pending.set(requestId, { resolve: (answer) => {
          let result = modelSwitchResult(answer);
          // What the declined answer had shown so far goes; after a switch the engine says so itself.
          result.result === "edit_prompt" && this.engine && this.engine.mapper.retracted(request.payload.retractedMessageUuids).forEach((event) => this.emit(event)), resolve10(result);
        }, input: input2 });
        this.emit({ kind: "permission.requested", payload: { requestId, kind: "elicitation", toolName: "ModelSwitch", toolUseId: null, input: input2, title: null, description: null, blockedPath: null, decisionReason: null, suggestions: [], agentId: null } });
        signal.addEventListener("abort", () => {
          this.pending.delete(requestId) && (this.emitCancelled(requestId, "engine_cancelled"), resolve10({ behavior: "cancelled" }));
        }, { once: !0 });
      });
      emitCancelled(requestId, reason) {
        this.emit({
          kind: "permission.resolved",
          payload: {
            requestId,
            decision: "cancelled",
            scope: null,
            resolvedBy: { clientId: null, kind: "system" },
            resolvedAt: (/* @__PURE__ */ new Date()).toISOString(),
            reason,
            rules: [],
            message: null
          }
        });
      }
      cancelPending(reason) {
        for (let [requestId, p] of this.pending)
          this.pending.delete(requestId), this.emitCancelled(requestId, reason), p.resolve({ behavior: "deny", message: "The request was cancelled.", interrupt: !0 });
      }
      toSdkUserMessage(msg, priority) {
        return {
          type: "user",
          message: { role: "user", content: msg.blocks.map((b) => b.type === "text" ? { type: "text", text: b.text } : b.type === "image" ? { type: "image", source: { type: "base64", media_type: b.mediaType, data: b.dataBase64 } } : b.mediaType === "application/pdf" ? { type: "document", title: b.name, source: { type: "base64", media_type: "application/pdf", data: b.dataBase64 } } : { type: "document", title: b.name, source: { type: "text", media_type: "text/plain", data: Buffer.from(b.dataBase64, "base64").toString("utf8") } }) },
          parent_tool_use_id: null,
          origin: msg.origin?.kind === "automation" ? { kind: "task-notification" } : msg.origin ? { ...msg.origin } : { kind: "human" },
          uuid: msg.messageId,
          ...priority ? { priority } : {}
        };
      }
      static isCompactCommand(msg) {
        let first2 = msg.blocks.find((b) => b.type === "text");
        return first2?.type === "text" && /^\/compact(\s|$)/.test(first2.text.trim());
      }
      /** The WebFetch setting may change while the engine runs (the user turns it on from the failed call). */
      async refreshWebFetchFlag() {
        let skip = this.opts.skipWebFetchPreflight?.() === !0;
        if (!this.alive() || skip === this.flagSkipPreflight) return;
        await this.applyFlags({ skipWebFetchPreflight: skip }) && (this.flagSkipPreflight = skip);
      }
      async send(message) {
        await this.refreshWebFetchFlag().catch((err) => this.log(`WebFetch setting not applied: ${String(err?.message ?? err)}`));
        await this.leaveOldSetup(message), await this.boot();
        let engine = this.engine;
        _LocalClaudeSession.isCompactCommand(message) && engine.mapper.markManualCompact(), engine.mapper.markTurnRequested("user", message.messageId), engine.input.push(this.toSdkUserMessage(message));
      }
      /** A command of the folder ("/name"), or a file ("@path") next to its skills, that this engine may only take after the user reviewed the setup. */
      async folderCommand(message) {
        let text9 = message.blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n"), name40 = /^\/([^\s]+)/.exec(text9.trim())?.[1];
        if (!this.folderSetup.sources.length) return !1;
        let now6 = this.folderSetup.sources.includes("project") && await this.comeTo(this.namedSkillDirs(message));
        if (now6 && this.unprepared(now6.only.items)) return !0;
        if (!name40) return !1;
        let now5 = await this.folderNow({ walk: "fresh" });
        if (!this.behind && !this.folderNowMoved(now5)) return !1;
        this.behind = !0;
        let rereads = REREADS.find((r) => r.names.includes(name40.toLowerCase()));
        return this.ofFolder(now5, name40) || !!rereads && this.unprepared(now5.only[rereads.part]);
      }
      /** Before a message: an engine whose folder changed under it is replaced, in the same conversation. */
      async leaveOldSetup(message) {
        let engine = this.engine, dirs = this.alive() ? [] : this.namedSkillDirs(message);
        // The engine that starts now must count them.
        if (dirs.length) await this.folderNow({ walk: "known", skillDirs: dirs });
        if (!this.alive() || engine.mapper.busy) return;
        let command2 = await this.folderCommand(message);
        if (!this.behind && !await this.folderMoved({ walk: "known" })) return;
        this.behind = !0;
        // Work in the background would end with the engine. Nothing new is read as long as no settings are applied.
        if (engine.mapper.liveTasks.size && !command2) return;
        this.log("the folder's setup changed: the engine starts again for the next message");
        engine.replaced = !0, await this.hardStop(engine), this.engine === engine && (this.engine = null);
        await this.tellFolderChanged();
      }
      async tellFolderChanged() {
        // Trusted as it is now: the new engine takes it, and there is nothing to review.
        let had = this.folderSetup.sources, now5 = await this.folderNow({ walk: "known" });
        if (now5 && had.length && !this.localUnsafe() && had.every((s) => now5.sources.includes(s))) return;
        this.emit({ kind: "notification", payload: { level: "warning", key: "folder_setup_changed", text: "The folder's Claude setup changed. It is not used until you review it.", source: "host" } });
      }
      async steer(message, priority) {
        if (this.alive() && this.engine.mapper.busy) {
          if (await this.folderCommand(message)) throw new WorkbenchError("CONFIRMATION_REQUIRED", "the folder's setup changed; review it first", { hint: "folder_setup_changed" });
        } else await this.leaveOldSetup(message);
        await this.boot();
        let engine = this.engine;
        if (!engine.mapper.busy) {
          engine.mapper.markTurnRequested("steer", message.messageId), engine.input.push(this.toSdkUserMessage(message));
          return;
        }
        engine.mapper.markSteerQueued(message.messageId, priority), engine.input.push(this.toSdkUserMessage(message, priority === "now" ? "now" : void 0));
      }
      async interrupt() {
        let engine = this.engine;
        if (!engine || engine.exited || !engine.mapper.busy) return;
        let early = !engine.mapper.turnActive;
        if (engine.mapper.markInterruptRequested(), this.once.clear(), this.cancelPending("interrupted"), this.stopGuard) {
          let guard = this.stopGuard.beginStop(engine.pid, engine.spawnedAt);
          this.lastStop = guard.done, await guard.ready;
        }
        // Next-prompt suggestions: the engine sends one more model request right after a turn result,
        // an interrupted one included (about 20 ms after the abort). Claude Code reads the option once
        // when the session starts (its app state); applyFlagSettings does not switch it off. So a session
        // with suggestions on stops by ending the engine instead of a graceful interrupt: no turn result,
        // so no suggestion request, and one still in flight from the previous turn is cut off. The turn
        // still ends as "interrupted" (the interrupt is marked above); the next message resumes the
        // session in a new engine (bootMode resume), as after any engine restart.
        if (this.spec.promptSuggestions === !0) {
          this.log("[suggestions] stop ends the engine (no suggestion request after a stopped turn)");
          await this.hardStop(engine);
          return;
        }
        let timeoutMs = this.opts.interruptTimeoutMs ?? 2e3;
        if (!await Promise.race([
          engine.query.interrupt().then(() => !0, () => !1),
          new Promise((resolve10) => setTimeout(() => resolve10(!1), timeoutMs))
        ]) && !engine.exited) {
          await this.hardStop(engine);
          return;
        }
        early && !await engine.mapper.stopped(() => engine.query.interrupt(), timeoutMs, () => engine.exited) && await this.hardStop(engine);
      }
      followEngineMode(mode) {
        if (mode === "bypassPermissions" && !this.spec.allowBypassPermissions || this.spec.automation && (mode === "auto" || mode === "bypassPermissions")) return !1;
        if (this.permissionMode === "dontAsk" && mode !== "dontAsk" && mode !== this.switchingTo)
          return this.log(`the engine left "don't ask" for ${mode}: set back`), this.alive() && this.engine.query.setPermissionMode("dontAsk").catch((err) => this.log(`setting the mode back failed: ${String(err?.message ?? err)}`)), !1;
        return this.permissionMode = mode, !0;
      }
      async setPermissionMode(mode) {
        if (this.spec.automation && (mode === "auto" || mode === "bypassPermissions")) throw new WorkbenchError("FORBIDDEN", "automation permission ceiling");
        if (mode === "auto" && !localAutoModeAvailability({ model: this.model, authMode: this.spec.auth.mode }).available)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable", { hint: "auto_mode_unavailable" });
        if (mode === "bypassPermissions" && !this.spec.allowBypassPermissions)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "bypassPermissions is not enabled for this account", { hint: "allow_bypass_setting" });
        this.switchingTo = mode;
        try {
          this.alive() && await this.engine.query.setPermissionMode(mode), this.permissionMode = mode;
        } finally {
          this.switchingTo = null;
        }
      }
      async setModel(model) {
        this.alive() && await this.engine.query.setModel(model ?? void 0), this.model = model;
      }
      /**
       * C4 (SESS-06): widen the running engine's working folders. The flag-layer `permissions` object is
       * replaced as a whole by the SDK, so the current one (allow rules, write block) is kept. The guard
       * and the next restart use the new list too.
       */
      async addDirectories(directories) {
        let dirs = engineDirectories(this.spec.cwd, [...directories, ...this.flagAutoMemoryDirectory ? [this.flagAutoMemoryDirectory] : []]).slice(1);
        // Folders of trusted settings are the engine's for as long as it runs, not the session's.
        await this.changePermissions({ additionalDirectories: engineDirectories(this.spec.cwd, [...dirs, ...this.folderSetup.directories]).slice(1) });
        this.spec.additionalDirectories = dirs;
      }
      /**
       * Every change of the running engine's flag permissions. The engine replaces the object as a whole, so all of it is
       * sent, always with the rules that restrict; it is kept before the answer, so that a change made meanwhile builds on it.
       */
      async changePermissions(patch = {}) {
        if (!this.alive()) return !0;
        let before = this.flagPermissions, permissions = { ...before, ...patch };
        for (let kind of ["ask", "deny"]) {
          let rules = this.withFolderRestrictions(kind);
          (rules.length > 0 || before[kind]) && (permissions[kind] = rules);
        }
        this.flagPermissions = permissions;
        try {
          return await this.applyFlags(() => ({
            permissions: this.flagPermissions,
            ...this.flagAutoMemoryDirectory ? { autoMemoryDirectory: this.flagAutoMemoryDirectory } : {}
          }));
        } catch (err) {
          let undone = { ...this.flagPermissions };
          for (let key of Object.keys(patch)) undone[key] === patch[key] && (before[key] === void 0 ? delete undone[key] : undone[key] = before[key]);
          throw this.flagPermissions = undone, err;
        }
      }
      /** The folder's own allow rules are read again at every start; they never become rules of the session. */
      withoutFolderRules(rules) {
        return rules.filter((r) => !this.folderSetup.allow.includes(r) || this.spec.allowRules.includes(r));
      }
      /**
       * OB-D2 (C report §3.2 ⑤): append newly confirmed "Always allow" rules to this running session's
       * flag-layer permissions via `applyFlagSettings`, preserving existing allow rules, write block,
       * additionalDirectories and autoMemoryDirectory. Automation sessions are never widened.
       */
      async addApprovalRules(rules) {
        if (this.spec.automation) return;
        let added = rules.map((r) => r.trim()).filter(Boolean);
        if (added.length === 0) return;
        let current = Array.isArray(this.flagPermissions.allow) ? this.flagPermissions.allow : [...this.spec.allowRules], merged = [.../* @__PURE__ */ new Set([...current, ...added])];
        if (merged.length === current.length && current.every((r, i) => r === merged[i])) {
          this.spec.allowRules = this.withoutFolderRules(merged);
          return;
        }
        await this.changePermissions({ allow: merged });
        this.spec.allowRules = this.withoutFolderRules(merged);
      }
      /** The folder's own ask / deny rules hold next to the user's, whatever the user changes later. */
      withFolderRestrictions(kind) {
        return [.../* @__PURE__ */ new Set([...this.folderRestrict[kind], ...this.spec[`${kind}Rules`] ?? []])];
      }
      /** The ask / deny rules of approvals/restrictions.ts, whole lists: also takes rules away. */
      async setRestrictiveRules({ ask, deny }) {
        this.spec.askRules = [...ask], this.spec.denyRules = [...deny];
        // The running engine cannot take them: until the next start every tool asks.
        await this.changePermissions() || (this.askAll = !0);
      }
      /** The user's MCP servers as the engine sees them; null when it is not running. */
      async mcpStatus() {
        return this.alive() ? await this.engine.mcp.status() : null;
      }
      mcpEngine() {
        if (!this.alive()) throw new WorkbenchError("INVALID_COMMAND", "the engine is not running", { hint: "engine_not_running" });
        return this.engine.mcp;
      }
      async reconnectMcp(name40) {
        await this.mcpEngine().reconnect(name40);
      }
      async toggleMcp(name40, enabled) {
        await this.mcpEngine().toggle(name40, enabled);
      }
      /** Takes the current MCP settings into the running engine; false = nothing changed. */
      async syncMcpServers() {
        if (!this.alive() || this.spec.automation) return !1;
        let engine = this.engine;
        return await engine.mcp.sync(mergeMcpServers(this.spec.mcpServers, await this.opts.mcpServers?.(this.spec)).servers);
      }
      async setEffort(effort) {
        // A new level sent alone would also turn ultracode off.
        this.alive() && await this.applyFlags({ effortLevel: effort, ...this.spec.ultracode ? { ultracode: !0 } : {} }), this.effort = effort;
      }
      /** Dynamic workflows for larger tasks, at the current effort level. */
      async setUltracode(on) {
        this.alive() && await this.applyFlags({ ultracode: on }), this.spec.ultracode = on;
      }
      async respondPermission(requestId, response) {
        let pending = this.pending.get(requestId);
        if (!pending) return !1;
        if (this.pending.delete(requestId), response.decision === "allow") {
          let comment = response.comment?.trim();
          comment && (pending.comment = comment, pending.called && this.once.note(pending.called.id, allowedNote(pending.called.tool, comment)));
          let updates = [];
          if (response.scope === "always") {
            let rules = response.rules.map(parsePermissionRule).filter((r) => r !== null).map((r) => r.ruleContent ? { toolName: r.toolName, ruleContent: r.ruleContent } : { toolName: r.toolName });
            if (rules.length > 0 && updates.push({ type: "addRules", rules, behavior: "allow", destination: "session" }), response.rules.length > 0) {
              let current = Array.isArray(this.flagPermissions.allow) ? this.flagPermissions.allow : [...this.spec.allowRules], merged = [.../* @__PURE__ */ new Set([...current, ...response.rules])];
              this.flagPermissions = { ...this.flagPermissions, allow: merged }, this.spec.allowRules = this.withoutFolderRules(merged);
            }
          }
          pending.resolve({ behavior: "allow", updatedInput: response.updatedInput ?? pending.input, ...updates.length ? { updatedPermissions: updates } : {} });
        } else
          pending.resolve({ behavior: "deny", message: response.message, ...response.interrupt ? { interrupt: !0 } : {} });
        return !0;
      }
      /** Models of this engine's channel (control request, no model call). null when the engine is not up. */
      async supportedModels() {
        if (!this.alive()) return null;
        let models = await this.engine.query.supportedModels();
        return noteEngineModels(models), models.map((m) => ({
          id: m.value,
          label: m.displayName || m.value,
          efforts: m.supportsEffort === !1 ? [] : [...m.supportedEffortLevels ?? []],
          isDefault: m.value === "default"
        }));
      }
      /**
       * PANEL-14 / C2: stop ONE background task (background command, workflow or background subagent)
       * through the engine's own `stop_task` control request. The engine ends that task's process tree
       * and reports it as `background.task` / `subagent.ended` with status `stopped`; the main turn and
       * other tasks continue. For a background shell command the stop guard additionally ends, after
       * its grace period, whatever of THAT task's verified process tree is still alive (same
       * never-over-kill rules as the turn stop). False = engine not running, task unknown, not a
       * background task, already ended, or the engine refused.
       */
      async stopTask(taskId) {
        let engine = this.engine;
        if (!engine || engine.exited || typeof taskId != "string" || !taskId) return !1;
        let task = engine.mapper.task(taskId);
        if (!task || task.ended || !task.reported || !task.background) return !1;
        let guard = this.stopGuard && task.kind === "background" && task.taskType === "shell" ? this.stopGuard.beginTaskStop(task.toolUseId, engine.pid, engine.spawnedAt) : null;
        guard && (this.lastTaskStop = guard.done, await guard.ready);
        let timeoutMs = this.opts.interruptTimeoutMs ?? 2e3, timer, ok3 = await Promise.race([
          engine.query.stopTask(taskId).then(() => !0, (err) => (this.log(`stopTask ${taskId} refused by the engine: ${String(err?.message ?? err).slice(0, 200)}`), !1)),
          new Promise((resolve10) => {
            timer = setTimeout(() => resolve10(!1), timeoutMs);
          })
        ]);
        return clearTimeout(timer), ok3 ? !0 : (guard?.cancel(), !1);
      }
      /**
       * Move ONE running foreground command or subagent to the background, like Ctrl+B in the terminal: its tool call
       * returns at once, the turn goes on and the task keeps running. False = nothing runs under that tool call, or
       * the engine refused.
       */
      async backgroundTool(toolUseId) {
        let engine = this.engine;
        if (typeof toolUseId != "string" || !toolUseId) return !1;
        // A command can be moved only some seconds after its start (longer on a busy computer): ask again until then.
        for (let end = Date.now() + (this.opts.backgroundWaitMs ?? 2e4); engine && !engine.exited; ) {
          try {
            if (await engine.query.backgroundTasks(toolUseId) === !0) return !0;
          } catch (err) {
            return this.log(`backgroundTasks refused by the engine: ${String(err?.message ?? err).slice(0, 200)}`), !1;
          }
          if (Date.now() >= end) return !1;
          await new Promise((resolve10) => setTimeout(resolve10, 250));
        }
        return !1;
      }
      /**
       * PANEL-14: the end (at most `maxBytes`, default 64 KiB) of a background shell task's output,
       * read from the output file the engine announced for that very task (see sdk-mapping
       * backgroundOutputFile). null = unknown task, no file announced, or unreadable. Read-only.
       */
      async readTaskOutput(taskId, maxBytes = TASK_OUTPUT_TAIL_BYTES) {
        let file4 = this.engine?.mapper.task(taskId)?.outputFile;
        if (!file4) return null;
        let limit = Math.max(1, Math.min(Math.floor(maxBytes), 1024 * 1024)), fh2 = null;
        try {
          if (!(await fs32.promises.lstat(file4)).isFile()) return null;
          fh2 = await fs32.promises.open(file4, "r");
          let size2 = (await fh2.stat()).size, start = Math.max(0, size2 - limit), buf = Buffer.alloc(size2 - start), { bytesRead } = await fh2.read(buf, 0, buf.length, start);
          return { text: buf.subarray(0, bytesRead).toString("utf8").replace(start > 0 ? /^\uFFFD+/ : /^$/, ""), totalBytes: size2, truncated: start > 0, file: file4 };
        } catch {
          return null;
        } finally {
          await fh2?.close().catch(() => {
          });
        }
      }
      /** Restore the files Claude changed since a prompt (dryRun: only say what would change). */
      async rewindFiles(messageId, opts = {}) {
        return await this.boot(), await this.engine.query.rewindFiles(messageId, { dryRun: opts.dryRun === !0 });
      }
      async requestContextUsage() {
        if (!this.alive()) return;
        let report = await this.engine.query.getContextUsage(), event = contextReportEvent(report);
        event && this.emit(event);
      }
      async hardStop(engine) {
        engine.stopping = !0, engine.input.close(), engine.pid && !engine.exited && await killProcessTree2(engine.pid, { child: engine.child, log: (m) => this.log(m) }), await waitForExit(engine.child, 2e3), await Promise.race([engine.pump, new Promise((resolve10) => setTimeout(resolve10, 2e3))]);
      }
      async close() {
        if (this.closed) return;
        this.closed = !0;
        let engine = this.engine;
        engine && !engine.exited && (engine.stopping = !0, engine.mapper.busy && (engine.mapper.markInterruptRequested(), await Promise.race([engine.query.interrupt().catch(() => {
        }), new Promise((resolve10) => setTimeout(resolve10, 500))])), engine.input.close(), !await waitForExit(engine.child, this.opts.closeGraceMs ?? 1e3) && engine.pid && await killProcessTree2(engine.pid, { child: engine.child, log: (m) => this.log(m) }), await waitForExit(engine.child, 2e3), await Promise.race([engine.pump, new Promise((resolve10) => setTimeout(resolve10, 2e3))])), engine?.lease?.revoke("session_closed"), releaseWriteLeases(this.spec.sessionId), this.cancelPending("session_closed"), this.releaseHeld(), this.stopGuard?.dispose(), this.events.close();
        // Nobody goes back to the conversation of an automation engine: every run has a new one.
        if (this.spec.automation && !this.opts.configSanitizedInWsl)
          try {
            removeEngineSession(this.spec.auth.configDir, this.engineSessionId);
          } catch (err) {
            this.log(`the transcript of an automation run was not removed: ${err?.code ?? "unknown"}`);
          }
      }
      /**
       * Why this engine should not be ended although no turn runs: work of its own, an answer it waits for, or a goal
       * only it knows. "servers": it could be ended, but local MCP servers would lose their state (idle-engines.ts).
       */
      idleHold() {
        let mapper = this.engine?.mapper;
        if (!mapper) return null;
        if (this.turnAhead() || this.pending.size > 0) return "busy";
        if (mapper.liveTasks.size > 0 || [...mapper.tasks.values()].some((t2) => t2.emitted && !t2.final)) return "tasks";
        return mapper.goal ? "goal" : this.engine.mcp?.hasProcesses() ? "servers" : null;
      }
      /** A turn runs, or messages of the user wait in the engine for the next one: they would end with it. */
      turnAhead() {
        let mapper = this.engine?.mapper;
        return this.alive() && (mapper.busy || mapper.pendingSteers.length > 0);
      }
      /** Commands and agents that go on in the background and end with this engine. */
      backgroundCount() {
        let mapper = this.engine?.mapper;
        return mapper ? (/* @__PURE__ */ new Set([...mapper.liveTasks, ...[...mapper.tasks].filter(([, t2]) => t2.emitted && !t2.final).map(([id]) => id)])).size : 0;
      }
      diagnostics() {
        return { pid: this.engine?.pid ?? null, alive: this.alive(), stderrTail: redactSecrets(this.stderrTail) };
      }
    };

export { DEFAULT_MEMORY_POLICY, ENGINE_DISALLOWED_TOOLS, FROZEN_CONFIG_SOURCES, LocalClaudeRunner, LocalClaudeSession, READY_HOLD_MAX_MS, STDERR_TAIL, TASK_OUTPUT_TAIL_BYTES, engineDisallowedTools, expectedStartupMemory, mergeMcpServers, normalizeMemoryPath, validAutoMemoryDir };
