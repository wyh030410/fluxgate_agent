// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkBehaviorEvent, parseTaskBlock } from "../contracts/behaviors";
import { newUuid } from "../contracts/common";
import { WorkbenchError } from "../errors";
import { sessionId } from "../orchestrator/mcp";
import { ActivityTracker, KeepAwakeMonitor } from "./activity";
import { AutoArchiver } from "./auto-archive";
import { clampSpawnPermissionMode, gitChangesProbe, lowerPermissionMode, sessionDirectoryFromService, spawnerFromDirectory } from "./directory";
import { DYNAMIC_WORKFLOW_TOOLS, engineOptionsFor } from "./engine-options";
import { FrequentFolders } from "./folders";
import { buildPromptAppendWithBehaviors } from "./prompt-entries";
import { wrapRunner } from "./runner";
import { BehaviorSettings } from "./settings";
import { RUNNING_STATUS, applyJudgeVerdict, statusAtTurnEnd, statusForApproval } from "./status";
import { SettingsBehaviorsStore } from "./store";
import { TurnFactsCollector, buildTurnSummary } from "./summary";
import { WellbeingTracker } from "./wellbeing";

let NORMAL_END, SessionObserver, SettingsBehaviors;
















    NORMAL_END = /* @__PURE__ */ new Set(["end_turn", "other"]), SessionObserver = class {
      constructor(core, spec) {
        this.core = core;
        this.spec = spec;
        this.currentMode = spec.permissionMode;
      }
      core;
      spec;
      turn = null;
      turnSeq = 0;
      pending = /* @__PURE__ */ new Map();
      lastUserText = "";
      lastStatusKey = null;
      /** The engine's current permission mode (start spec, then every accepted switch). */
      currentMode;
      onPermissionMode(mode) {
        this.currentMode = mode;
      }
      get accountId() {
        return this.spec.accountId;
      }
      get sessionId() {
        return this.spec.sessionId;
      }
      statusOn() {
        return this.turn ? this.turn.statusEnabled : this.core.settings.view(this.accountId).sessionStatus.enabled;
      }
      status(payload) {
        let key = `${payload.status}|${payload.reason}|${payload.source}|${payload.changedFiles}`;
        key !== this.lastStatusKey && (this.lastStatusKey = key, this.core.emit(this.accountId, this.sessionId, "session.status", payload));
      }
      onUserMessage(message) {
        this.core.wellbeing.activity(this.accountId), this.core.activity.touch(this.accountId, this.sessionId);
        let text9 = message.blocks.filter((b) => b.type === "text").map((b) => b.text ?? "").join(`
`);
        text9 && (this.lastUserText = text9);
      }
      onPermissionAnswer(requestId, response) {
        this.pending.delete(requestId) && (response.decision === "deny" && this.turn?.collector.denied(), this.pending.size === 0 && this.turn && this.statusOn() && this.status(RUNNING_STATUS));
      }
      onEnd() {
        this.core.activity.endSession(this.sessionId), this.pending.clear();
      }
      onEvent(event) {
        let a = this.core.activity;
        switch (event.kind) {
          case "turn.started": {
            let view = this.core.settings.view(this.accountId);
            this.turnSeq++, this.turn = {
              seq: this.turnSeq,
              collector: new TurnFactsCollector({ cwd: this.spec.cwd, userMessageId: event.payload.userMessageId, startedAt: this.core.now() }),
              statusEnabled: view.sessionStatus.enabled,
              modelAssist: view.sessionStatus.modelAssist,
              summaries: view.summaries
            }, a.setTurn(this.accountId, this.sessionId, !0), this.turn.statusEnabled && this.status(RUNNING_STATUS);
            break;
          }
          case "tool.started":
            event.payload.parentToolUseId === null && this.turn?.collector.mainToolUse(), a.touch(this.accountId, this.sessionId);
            break;
          case "tool.input":
            event.payload.parentToolUseId === null && this.turn?.collector.mainToolUse(), this.turn?.collector.toolInput(event.payload.toolUseId, event.payload.name, event.payload.input);
            break;
          case "tool.result":
            this.turn?.collector.toolResult(event.payload.toolUseId, event.payload.isError);
            break;
          case "assistant.message":
            event.payload.parentToolUseId === null && this.turn?.collector.mainText(event.payload.messageId, event.payload.text);
            break;
          case "permission.requested":
            this.pending.set(event.payload.requestId, event.payload.kind), this.statusOn() && this.status(statusForApproval(event.payload.kind));
            break;
          case "permission.resolved":
            this.pending.delete(event.payload.requestId) && this.pending.size === 0 && this.turn && this.statusOn() && this.status(RUNNING_STATUS);
            break;
          case "background.task":
            a.setBackground(this.accountId, this.sessionId, event.payload.taskId, event.payload.status === "running");
            break;
          case "subagent.started":
            event.payload.background && a.setBackground(this.accountId, this.sessionId, event.payload.taskId, !0);
            break;
          case "subagent.ended":
            a.setBackground(this.accountId, this.sessionId, event.payload.taskId, !1);
            break;
          case "turn.completed":
            this.turnEnded(event.payload.stopReason, event.payload.durationMs);
            break;
          case "engine.exited":
            a.endSession(this.sessionId);
            break;
          default:
            a.touch(this.accountId, this.sessionId);
        }
      }
      turnEnded(stopReason, durationMs) {
        let turn = this.turn ?? {
          seq: ++this.turnSeq,
          collector: new TurnFactsCollector({ cwd: this.spec.cwd, userMessageId: null, startedAt: this.core.now() }),
          ...(() => {
            let v10 = this.core.settings.view(this.accountId);
            return { statusEnabled: v10.sessionStatus.enabled, modelAssist: v10.sessionStatus.modelAssist, summaries: v10.summaries };
          })()
        };
        this.turn = null, this.pending.clear(), this.core.activity.setTurn(this.accountId, this.sessionId, !1);
        let finalText = turn.collector.lastMainText;
        if (turn.summaries && stopReason !== "interrupted") {
          let summary = buildTurnSummary(turn.collector, stopReason, durationMs), f = summary.facts;
          (summary.source === "model" || summary.suggestions.length > 0 || f.filesChangedCount > 0 || f.commandsRun > 0 || f.toolErrors > 0) && this.core.emit(this.accountId, this.sessionId, "turn.summary", summary);
        }
        if (NORMAL_END.has(stopReason)) {
          let task = parseTaskBlock(turn.collector.finalMainText), firstTurnOfNewSession = this.spec.engineSession.mode === "new" && turn.seq === 1;
          task && firstTurnOfNewSession ? this.core.log?.("unrelated-task block ignored in the first turn of a new session") : task && this.core.handleTask(this.accountId, this.sessionId, task, { parentMode: this.currentMode });
        }
        turn.statusEnabled && this.finishStatus(turn, stopReason, finalText);
      }
      async finishStatus(turn, stopReason, finalText) {
        try {
          let normal = NORMAL_END.has(stopReason), changedFiles = normal && this.core.changes ? await this.core.changes.changedFiles(this.spec.cwd, this.accountId) : null, prOpen = normal && this.core.prProbe ? await this.core.prProbe.isOpen(this.accountId, this.sessionId).catch(() => null) : null, result2 = statusAtTurnEnd({ stopReason, finalText, changedFiles, prOpen });
          if (normal && turn.modelAssist && this.core.judge) {
            let verdict = await this.core.judge({ auth: this.spec.auth, userText: this.lastUserText, finalText, changedFiles }).catch(() => null);
            result2 = applyJudgeVerdict(result2, verdict);
          }
          if (this.turnSeq !== turn.seq || this.turn) return;
          this.status(result2);
        } catch (err) {
          this.core.log?.(`status label failed: ${String(err?.message ?? err)}`);
        }
      }
    }, SettingsBehaviors = class {
      store;
      settings;
      activity;
      keepAwake;
      wellbeing;
      directory;
      folders;
      autoArchive;
      changes;
      prProbe;
      judge;
      spawner;
      now;
      log;
      emitHost;
      hostFailures = /* @__PURE__ */ new Set();
      constructor(opts) {
        this.now = opts.now ?? Date.now, this.log = opts.log, this.store = new SettingsBehaviorsStore(opts.db), this.settings = new BehaviorSettings(opts.settingsStore), this.activity = new ActivityTracker({ now: this.now }), this.keepAwake = new KeepAwakeMonitor({ activity: this.activity, enabled: () => this.settings.get("local:machine", "keepAwake.enabled") === !0, schedules: () => this.settings.get("local:machine", "keepAwake.schedules") === !0 ? opts.activeSchedules?.() ?? 0 : 0 }), this.wellbeing = new WellbeingTracker({ now: this.now, settings: (accountId) => this.settings.view(accountId).wellbeing }), this.directory = opts.directory ?? (opts.service ? sessionDirectoryFromService(opts.service) : null), this.changes = opts.changes === void 0 ? gitChangesProbe() : opts.changes, this.prProbe = opts.prProbe ?? null, this.judge = opts.judge ?? null, this.spawner = opts.spawner === void 0 ? this.directory ? spawnerFromDirectory(this.directory) : null : opts.spawner, this.emitHost = opts.emitHostEvent ?? null, this.folders = this.directory ? new FrequentFolders({ store: this.store, directory: this.directory, now: this.now, opener: opts.folderOpener }) : null, this.autoArchive = this.directory ? new AutoArchiver({
          directory: this.directory,
          activity: this.activity,
          accounts: opts.accounts ?? (() => []),
          afterDays: (accountId) => this.settings.view(accountId).autoArchiveDays,
          prepareArchive: opts.prepareArchive,
          now: this.now,
          log: opts.log
        }) : null;
      }
      /** Decorate a runner (see runner.ts). */
      wrapRunner(runner) {
        return wrapRunner(runner, {
          engineOptions: (spec) => this.engineOptionsForStart(spec),
          observe: (spec) => new SessionObserver(this, spec),
          log: this.log
        });
      }
      /** Items 6 + 10 for one engine start: dynamic workflows live, output style from the session snapshot. */
      engineOptionsForStart(spec) {
        let view = this.settings.view(spec.accountId), style;
        if (spec.engineSession.mode === "resume")
          style = this.store.getOutputStyle(spec.accountId, spec.sessionId) ?? { choice: "default", customText: null };
        else {
          let current = { choice: view.outputStyle.choice, customText: view.outputStyle.choice === "custom" ? view.outputStyle.customText : null };
          style = this.store.snapshotOutputStyle(spec.accountId, spec.sessionId, current);
        }
        try {
          return engineOptionsFor({ dynamicWorkflows: view.dynamicWorkflows, outputStyle: style, configDir: spec.auth.configDir });
        } catch (err) {
          return this.log?.(`output style not applied: ${String(err?.message ?? err)}`), { disallowedTools: view.dynamicWorkflows ? [] : [...DYNAMIC_WORKFLOW_TOOLS], outputStyle: null };
        }
      }
      /** Another output style for this session, from its next message on; also the one new sessions start with. */
      async setOutputStyle(accountId, sessionId2, choice3, applyLive) {
        let problem = this.settings.set(accountId, "outputStyle", choice3);
        if (problem) throw new WorkbenchError("INVALID_COMMAND", "unknown output style", { detail: problem });
        let view = this.settings.view(accountId), style = { choice: choice3, customText: choice3 === "custom" ? view.outputStyle.customText : null };
        this.store.setOutputStyle(accountId, sessionId2, style), await applyLive((configDir) => engineOptionsFor({ dynamicWorkflows: !0, outputStyle: style, configDir }).outputStyle);
      }
      /** Items 8 + 9: what the session's prompt snapshot should include (for prompt-additions.ts / service). */
      promptChoices(accountId) {
        let v10 = this.settings.view(accountId);
        return { summaries: v10.summaries, unrelatedTask: v10.unrelatedTask };
      }
      promptAppendFor(accountId, input2) {
        return buildPromptAppendWithBehaviors({ ...input2, behaviors: this.promptChoices(accountId) });
      }
      /** The sink: validate, store, forward as a host event (after the contract increment). */
      emit(accountId, sessionId2, kind, payload) {
        let err = checkBehaviorEvent(kind, payload);
        if (err) {
          this.log?.(`dropped invalid ${kind}: ${err}`);
          return;
        }
        try {
          kind === "session.status" ? this.store.setStatus(accountId, sessionId2, payload) : kind === "turn.summary" ? this.store.addSummary(accountId, sessionId2, payload) : this.store.upsertSpawn(accountId, sessionId2, payload);
        } catch (e10) {
          this.log?.(`storing ${kind} failed: ${String(e10?.message ?? e10)}`);
        }
        if (this.emitHost)
          try {
            this.emitHost(accountId, sessionId2, kind, payload);
          } catch (e10) {
            this.hostFailures.has(kind) || (this.hostFailures.add(kind), this.log?.(`host event ${kind} not accepted: ${String(e10?.message ?? e10)}`));
          }
      }
      /**
       * Item 9: a reply ended with a task block. Security review S-03: the block is model output (it
       * can be planted by anything the model read), so in every mode it only offers a card with the
       * task text; nothing is created or sent until the user clicks Start (`startOfferedTask`).
       * `parentMode` = the engine's current mode, used for the new session's mode (min with acceptEdits).
       */
      async handleTask(accountId, sessionId2, task, opts = {}) {
        let mode = this.settings.view(accountId).unrelatedTask, parentMode = lowerPermissionMode(opts.parentMode, this.directory?.getSession(accountId, sessionId2)?.permissionMode), payload = {
          taskId: newUuid(),
          title: task.title,
          prompt: task.prompt,
          status: "offered",
          newSessionId: null,
          mode,
          permissionMode: clampSpawnPermissionMode(parentMode),
          error: this.spawner ? null : "spawner_unavailable"
        };
        return this.emit(accountId, sessionId2, "task.spawned", payload), payload;
      }
      starting = /* @__PURE__ */ new Map();
      /**
       * The user clicked Start on a task card (route / later command; never the model). Creates the
       * session once: a second click returns the first result. The new session's mode is
       * min(parent mode at offer time, parent mode now, acceptEdits).
       */
      async startOfferedTask(accountId, sessionId2, taskId) {
        let key = `${accountId}\0${sessionId2}\0${taskId}`, inflight = this.starting.get(key);
        if (inflight) return { ...await inflight, duplicate: !0 };
        let offer = this.store.getSpawn(accountId, sessionId2, taskId);
        if (!offer) throw new WorkbenchError("SESSION_NOT_FOUND", "task card not found", { hint: "task_offer_not_found" });
        if (offer.status === "started" && offer.newSessionId)
          return { taskId, status: "started", newSessionId: offer.newSessionId, permissionMode: offer.permissionMode, duplicate: !0 };
        if (offer.status === "dismissed") throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "task card was dismissed", { hint: "task_offer_dismissed" });
        let spawner = this.spawner;
        if (!spawner) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "opening a new session is not available", { hint: "spawner_unavailable" });
        let run3 = (async () => {
          let parentNow = null;
          if (this.directory) {
            let parent = this.directory.getSession(accountId, sessionId2);
            if (!parent) throw new WorkbenchError("SESSION_NOT_FOUND", "session not found");
            parentNow = parent.permissionMode ?? null;
          }
          let permissionMode = clampSpawnPermissionMode(lowerPermissionMode(offer.permissionMode ?? "default", parentNow)), base7 = {
            taskId,
            title: offer.title,
            prompt: offer.prompt,
            mode: offer.mode,
            status: "offered",
            newSessionId: null,
            permissionMode,
            error: null
          };
          try {
            let { sessionId: newSessionId } = await spawner({
              accountId,
              fromSessionId: sessionId2,
              taskId,
              title: offer.title,
              prompt: offer.prompt,
              permissionMode,
              initiation: "user_click"
            });
            return this.emit(accountId, sessionId2, "task.spawned", { ...base7, status: "started", newSessionId }), { taskId, status: "started", newSessionId, permissionMode, duplicate: !1 };
          } catch (err) {
            throw this.emit(accountId, sessionId2, "task.spawned", { ...base7, status: "failed", error: String(err?.message ?? err).slice(0, 300) }), err instanceof WorkbenchError ? err : new WorkbenchError("INTERNAL", "opening the new session failed", { detail: String(err?.message ?? err).slice(0, 300) });
          }
        })();
        this.starting.set(key, run3);
        try {
          return await run3;
        } finally {
          this.starting.delete(key);
        }
      }
      /** The user closed a task card without starting it. A started card stays started. */
      dismissOfferedTask(accountId, sessionId2, taskId) {
        let offer = this.store.getSpawn(accountId, sessionId2, taskId);
        if (!offer) throw new WorkbenchError("SESSION_NOT_FOUND", "task card not found", { hint: "task_offer_not_found" });
        if (this.starting.has(`${accountId}\0${sessionId2}\0${taskId}`)) throw new WorkbenchError("SESSION_BUSY", "the task is being started", { hint: "task_offer_starting" });
        if (offer.status === "started") throw new WorkbenchError("PERMISSION_ALREADY_RESOLVED", "task already started", { hint: "task_offer_started" });
        let { id: _id, sessionId: _s, createdAt: _c2, ...payload } = offer;
        if (offer.status === "dismissed") return payload;
        let next = { ...payload, status: "dismissed" };
        return this.emit(accountId, sessionId2, "task.spawned", next), next;
      }
      dispose() {
        this.autoArchive?.stop();
      }
    };

export { NORMAL_END, SessionObserver, SettingsBehaviors };
