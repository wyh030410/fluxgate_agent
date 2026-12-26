// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PartialWrite } from "./partial-write";
import { engineCommands } from "./engine-commands";
import { EngineMessageIndex, goalFromEngineText, goalFromFeedback, goalFromMessage, isQuiet, messageName, retractedPayload, skillOffNotice, systemNotice, webSearchNotice } from "./engine-notices";
import { isUuid, newUuid } from "../contracts/common";
import { mapEngineError } from "./error-map";
import { toolResultDiff, toolResultImages } from "./tool-result-extras";

function backgroundOutputFile(resultText, taskId) {
  let m = /Output is being written to: (.+?\.output)(?=\.?\s|\.?$)/.exec(resultText);
  if (!m) return null;
  let file4 = m[1].trim(), parts = file4.split(/[\\/]/);
  return parts.length < 3 || parts[parts.length - 1] !== `${taskId}.output` || parts[parts.length - 2] !== "tasks" || !/^(?:[A-Za-z]:[\\/]|\/)/.test(file4) ? null : file4;
}
function ev2(kind, payload) {
  return { kind, payload };
}
function toolResultText(content) {
  return typeof content == "string" ? content : Array.isArray(content) ? content.map((b) => b?.type === "text" ? String(b.text ?? "") : b?.type === "image" ? "[image]" : `[${String(b?.type ?? "block")}]`).join(`
`) : content == null ? "" : JSON.stringify(content);
}
function normalizeTodos(input2) {
  let todos = input2?.todos;
  return Array.isArray(todos) ? todos.map((t2, i) => ({
    id: typeof t2?.id == "string" ? t2.id : String(i),
    content: String(t2?.content ?? t2?.subject ?? ""),
    activeForm: typeof t2?.activeForm == "string" ? t2.activeForm : null,
    status: t2?.status === "completed" ? "completed" : t2?.status === "in_progress" ? "in_progress" : "pending"
  })) : null;
}
function parseCreatedTaskId(text9) {
  let trimmed = text9.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("{"))
    try {
      let obj2 = JSON.parse(trimmed), raw2 = obj2?.id ?? obj2?.taskId ?? obj2?.task?.id;
      if (typeof raw2 == "string" && raw2.trim()) return raw2.trim();
      if (typeof raw2 == "number" && Number.isFinite(raw2)) return String(raw2);
    } catch {
    }
  let m = /\bTask\s+#([A-Za-z0-9_-]+)\s+created\b/i.exec(trimmed) ?? /#([A-Za-z0-9_-]+)/.exec(trimmed);
  return m ? m[1] : null;
}
function stopReasonFrom(raw2) {
  switch (raw2) {
    case "end_turn":
    case "stop_sequence":
    case "tool_use":
    case "pause_turn":
    case null:
    case void 0:
      return "end_turn";
    case "max_tokens":
      return "max_tokens";
    case "refusal":
      return "refusal";
    default:
      return "other";
  }
}
function taskUsage2(raw2) {
  let u2 = raw2;
  return !u2 || typeof u2 != "object" ? null : { totalTokens: Number(u2.total_tokens) || 0, toolUses: Number(u2.tool_uses) || 0, durationMs: Number(u2.duration_ms) || 0 };
}
/** What a row of the context report holds, largest first. MCP tools by server: there can be hundreds. */
function contextGroups(r) {
  let list = (v) => Array.isArray(v) ? v : [], entry = (name, tokens, count) => ({ name: String(name ?? "").slice(0, 500), tokens: Math.max(0, Number(tokens) || 0), ...count ? { count } : {} });
  let servers = (tools) => {
    let by = /* @__PURE__ */ new Map();
    for (let t2 of tools) {
      let at = by.get(t2.serverName) ?? { tokens: 0, count: 0 };
      at.tokens += Number(t2.tokens) || 0, at.count++, by.set(t2.serverName, at);
    }
    return [...by].map(([name, v]) => entry(name, v.tokens, v.count));
  };
  let mcp = list(r.mcpTools), rows = [
    ["mcp_tools", servers(mcp.filter((t2) => t2?.isLoaded !== !1))],
    ["memory_files", list(r.memoryFiles).map((f) => entry(f?.path, f?.tokens))],
    ["skills", list(r.skills?.skillFrontmatter).map((s) => entry(s?.name, s?.tokens))],
    ["custom_agents", list(r.agents).map((a) => entry(a?.agentType, a?.tokens))],
    ["mcp_tools_deferred", servers(mcp.filter((t2) => t2?.isLoaded === !1))]
  ];
  return rows.map(([id, items]: any) => ({ id, count: items.reduce((n, x2) => n + (x2.count ?? 1), 0), items: items.filter((x2) => x2.name).sort((a, b) => b.tokens - a.tokens).slice(0, 100) })).filter((g) => g.items.length);
}
function contextReportEvent(raw2) {
  let r = raw2;
  if (!r || typeof r != "object") return null;
  let positive = (v) => typeof v == "number" && v > 0 ? v : null;
  let categories = Array.isArray(r.categories) ? r.categories.map((cat) => ({ name: String(cat?.name ?? ""), tokens: Number(cat?.tokens) || 0, ...typeof cat?.id == "string" ? { id: cat.id } : {}, ...typeof cat?.kind == "string" ? { kind: cat.kind } : {} })).filter((x2) => x2.name) : [], used = typeof r.totalTokens == "number" ? r.totalTokens : null, window2 = typeof r.maxTokens == "number" ? r.maxTokens : typeof r.rawMaxTokens == "number" ? r.rawMaxTokens : null, percent = typeof r.percentage == "number" ? r.percentage : used !== null && window2 ? Math.round(used / window2 * 1e3) / 10 : null;
  return ev2("context.usage", { usedTokens: used, contextWindow: window2, percent, categories, source: "engine_report", autoCompact: r.isAutoCompactEnabled === !0, compactAt: positive(r.autoCompactThreshold), groups: contextGroups(r) });
}
let TOOL_RESULT_EVENT_LIMIT, SdkEventMapper: any;


    TOOL_RESULT_EVENT_LIMIT = 64 * 1024;
    SdkEventMapper = class {
      /** Engine message uuid -> what it became, so a refused reply can be taken back. */
      produced = new EngineMessageIndex();
      /** Streamed blocks whose finished message has not arrived. */
      openBlocks = /* @__PURE__ */ new Map();
      /** Background tasks the engine last reported as alive. */
      liveTasks = /* @__PURE__ */ new Set();
      goal = null;
      goalCheckFailed = !1;
      unknownSeen = /* @__PURE__ */ new Set();
      authMode;
      newId;
      engineReadySent = !1;
      inTurn = !1;
      pendingTrigger = null;
      interruptRequested = !1;
      manualCompact = !1;
      compacting = !1;
      turnErrorCode = null;
      pendingSteers = [];
      /** This engine names the user messages it is answering, so nothing about them has to be guessed. */
      namesMessages = !1;
      answering = [];
      /** A steer with priority `now` is pending: the engine cuts the current reply and opens a new turn. */
      nowSteerPending = !1;
      toolResultSinceSteer = !1;
      /** Compaction reported success; the boundary message (with token counts) closes it. */
      compactAwaitingBoundary = !1;
      apiMessageIds = /* @__PURE__ */ new Map();
      blockCounts = /* @__PURE__ */ new Map();
      startedTools = /* @__PURE__ */ new Set();
      webSearches = /* @__PURE__ */ new Set();
      webSearchTold = !1;
      inputTools = /* @__PURE__ */ new Set();
      tasks = /* @__PURE__ */ new Map();
      todoOrder = [];
      todoItems = /* @__PURE__ */ new Map();
      pendingTaskCreates = /* @__PURE__ */ new Map();
      /** What a TaskUpdate changed, until its result says that it worked. */
      pendingTaskUpdates = /* @__PURE__ */ new Map();
      nextTaskSeq = 0;
      turnEndedSinceTask = !1;
      turnApiOutputTokens = /* @__PURE__ */ new Map();
      lastMainUsage = null;
      lastModel = null;
      /** Context window from the last result that reported one (a turn without a model call reports none). */
      lastContextWindow = null;
      /** Engine session id reported by the engine (init / any message). */
      engineSessionId = null;
      engineVersion = null;
      /** The engine session of the running conversation (init); /clear, /new and /reset move the engine to another one. */
      conversationSessionId = null;
      pendingReset = null;
      constructor(opts = {}) {
        this.writes = opts.writes ?? null, this.blank = opts.blank, this.authMode = opts.authMode ?? null, this.newId = opts.newId ?? newUuid, this.log = opts.log ?? null, this.conversationSessionId = opts.engineSessionId ?? null, this.goal = opts.goal ?? null;
        for (let item of opts.tasks ?? []) this.todoOrder.push(item.id), this.todoItems.set(item.id, { ...item }), this.nextTaskSeq = Math.max(this.nextTaskSeq, Number(item.id) || 0);
        this.turnEndedSinceTask = this.todoOrder.length > 0;
      }
      get turnActive() {
        return this.inTurn;
      }
      /** A turn is running or a message that should open one was pushed. */
      get busy() {
        return this.inTurn || this.pendingTrigger !== null;
      }
      /**
       * A stop sent before the engine began the turn: the engine takes the message all the same and ends its turn at once.
       * False when that end does not come in time. `again` repeats the stop for a turn that goes on.
       */
      async stopped(again, timeoutMs, gone) {
        let start = Date.now(), began = null;
        for (; this.interruptRequested && !gone(); await new Promise((resolve) => setTimeout(resolve, 20))) {
          if (Date.now() - start > timeoutMs) return !1;
          this.inTurn && (began ??= Date.now()) < Date.now() - 100 && (began = Infinity, Promise.resolve(again()).catch(() => {}));
        }
        return !0;
      }
      /** The runner is about to push a user message that should open a turn. */
      markTurnRequested(trigger, userMessageId) {
        this.pendingTrigger = { trigger, userMessageId };
      }
      /** A steer was pushed while a turn runs; it is delivered later (see map()). */
      markSteerQueued(messageId, priority = "next") {
        this.pendingSteers.push(messageId), this.toolResultSinceSteer = !1, priority === "now" && this.inTurn && (this.nowSteerPending = !0);
      }
      markInterruptRequested() {
        this.busy && (this.interruptRequested = !0);
      }
      markManualCompact() {
        this.manualCompact = !0;
      }
      /** State of an engine task by its task id; null = never seen. */
      task(taskId) {
        let t2 = this.tasks.get(taskId);
        return t2 ? { kind: t2.kind, taskType: t2.taskType, toolUseId: t2.toolUseId, background: t2.background, reported: t2.emitted, ended: t2.final, outputFile: t2.outputFile } : null;
      }
      /** Engine died while a turn was open, or before the one it was asked for began: close the turn so clients do not hang. */
      abortOpenTurn(code) {
        if (!this.busy) return [];
        let out2 = [];
        this.ensureTurn(out2), this.inTurn = !1;
        let interrupted = this.interruptRequested;
        return this.interruptRequested = !1, [...out2, ev2("turn.completed", {
          stopReason: interrupted ? "interrupted" : "error",
          durationMs: null,
          durationApiMs: null,
          numTurns: null,
          usage: null,
          costUsd: null,
          errorCode: interrupted ? null : code
        })];
      }
      /** The engine is gone: whatever it still ran has ended with it. */
      closeOpenTasks() {
        let out2 = [];
        for (let taskId of this.tasks.keys()) this.endTask(taskId, out2);
        return this.liveTasks.clear(), out2;
      }
      /** End a task the engine no longer has. A later report of its real outcome may still correct it. */
      endTask(taskId, out2) {
        let info2 = this.tasks.get(taskId);
        if (!info2 || !info2.emitted || info2.final) return;
        info2.final = !0, info2.assumed = !0, out2.push(info2.kind === "agent" ? ev2("subagent.ended", { taskId, status: "stopped", summary: null, outputFile: info2.outputFile, usage: null }) : ev2("background.task", { taskId, taskType: info2.taskType, status: "stopped", description: info2.description, toolUseId: info2.toolUseId, outputFile: info2.outputFile }));
      }
      /** The engine's list of live background tasks replaces the one before; what left it has ended. */
      reconcileTasks(tasks, out2) {
        if (!Array.isArray(tasks)) return;
        let live = new Set(tasks.map((t2) => String(t2?.task_id ?? "")));
        for (let taskId of this.liveTasks) live.has(taskId) || this.endTask(taskId, out2);
        this.liveTasks = live;
      }
      setGoal(goal, out2) {
        goal === void 0 || goal === null && this.goal === null || (this.goal = goal, out2.push(ev2("goal.updated", { goal })));
      }
      retract(uuids, out2, open = []) {
        let payload = retractedPayload([...this.produced.take(uuids), ...open]);
        (payload.blocks.length > 0 || payload.toolUseIds.length > 0) && out2.push(ev2("message.retracted", payload));
      }
      /** Messages of a declined answer that the user did not hand to another model. */
      retracted(uuids) {
        let out2 = [];
        return this.retract(uuids, out2, [...this.openBlocks.values()]), this.openBlocks.clear(), out2;
      }
      noteUnknown(m) {
        let name40 = messageName(m).slice(0, 80);
        isQuiet(name40) || this.unknownSeen.has(name40) || this.unknownSeen.size >= 50 || (this.unknownSeen.add(name40), this.log?.(`engine message not handled: ${name40.replace(/[^\w/.-]/g, "?")}`));
      }
      /** One engine message -> the events of this app. A message of an unexpected shape is skipped, never fatal. */
      map(message) {
        let before = this.engineSessionId;
        try {
          return message && typeof message == "object" ? this.mapMessage(message) : [];
        } catch (err) {
          return this.engineSessionId = before, this.log?.(`engine message ${messageName(message).slice(0, 80)} could not be read: ${String(err?.message ?? err).slice(0, 200)}`), [];
        }
      }
      mapMessage(message) {
        let m = message, out2 = [];
        if (typeof m.session_id == "string" && m.session_id && (this.engineSessionId = m.session_id), m.isReplay === !0) return out2;
        this.answering = Array.isArray(m.user_message_uuids) ? m.user_message_uuids.map(String) : [], this.answering.length > 0 && (this.namesMessages = !0);
        let mainThread = m.parent_tool_use_id === null || m.parent_tool_use_id === void 0;
        switch (m.type) {
          case "system":
            this.mapSystem(m, out2);
            break;
          case "stream_event":
            mainThread && (this.ensureTurn(out2), this.mapStreamEvent(m, out2));
            break;
          case "assistant":
            mainThread && this.ensureTurn(out2), this.mapAssistant(m, mainThread, out2);
            break;
          case "user":
            this.mapUser(m, mainThread, out2);
            break;
          case "result":
            this.mapResult(m, out2);
            break;
          case "tool_progress":
            out2.push(ev2("tool.progress", { toolUseId: String(m.tool_use_id), elapsedSeconds: Number(m.elapsed_time_seconds) || 0 }));
            break;
          case "prompt_suggestion":
            typeof m.suggestion == "string" && m.suggestion.trim() && out2.push(ev2("prompt.suggestion", { text: m.suggestion }));
            break;
          case "conversation_reset":
            // new_conversation_id is not a session id; the id to resume comes with the next init.
            this.pendingReset = { trigger: typeof m.trigger == "string" ? m.trigger : null, messageId: isUuid(m.user_message_uuid) ? m.user_message_uuid : null };
            break;
          case "auth_status": {
            let text9 = [...Array.isArray(m.output) ? m.output : [], m.error].filter(Boolean).join(`
`);
            text9 && out2.push(ev2("notification", { level: m.error ? "error" : "info", key: "auth_status", text: text9, source: "engine" }));
            break;
          }
          case "rate_limit_event": {
            let info2 = m.rate_limit_info;
            info2 && info2.status !== "allowed" && out2.push(ev2("notification", { level: "warning", key: `rate_limit_${String(info2.status)}`, text: String(info2.rateLimitType ?? "rate limit"), source: "engine" }));
            break;
          }
          case "active_goal":
            this.setGoal(goalFromMessage(m), out2);
            break;
          default:
            this.noteUnknown(m);
            break;
        }
        return out2;
      }
      // ── turn bookkeeping ──────────────────────────────────────────────────────
      ensureTurn(out2) {
        if (this.inTurn) return;
        this.inTurn = !0, this.turnErrorCode = null, this.webSearchTold = !1;
        let trigger = this.pendingTrigger, steer = this.namesMessages ? this.pendingSteers.find((id) => this.answering.includes(id)) : this.pendingSteers[0];
        this.pendingTrigger = null, !trigger && steer && (trigger = { trigger: "steer", userMessageId: steer }), out2.push(ev2("turn.started", { trigger: trigger?.trigger ?? "engine", userMessageId: trigger?.userMessageId ?? null })), this.flushDeliveredSteers(out2);
      }
      flushDeliveredSteers(out2) {
        if (this.namesMessages) this.deliverSteersById(this.answering, out2);
        else for (let id of this.pendingSteers.splice(0)) out2.push(ev2("message.delivered", { messageId: id }));
        this.toolResultSinceSteer = !1;
      }
      /** Steers whose uuid the engine reports in a request it is sending (status `requesting`). */
      deliverSteersById(ids2, out2) {
        if (this.pendingSteers.length === 0 || ids2.length === 0) return;
        let want = new Set(ids2), keep = [];
        for (let id of this.pendingSteers)
          want.has(id) ? out2.push(ev2("message.delivered", { messageId: id })) : keep.push(id);
        this.pendingSteers = keep;
      }
      messageIdFor(apiId) {
        let key = apiId ?? `anon-${this.apiMessageIds.size}`, id = this.apiMessageIds.get(key);
        return id || (id = this.newId(), this.apiMessageIds.set(key, id)), id;
      }
      // ── system messages ───────────────────────────────────────────────────────
      mapSystem(m, out2) {
        switch (m.subtype) {
          case "init":
            typeof m.claude_code_version == "string" && (this.engineVersion = m.claude_code_version), this.mapSessionId(m, out2), this.engineReadySent || (this.engineReadySent = !0, out2.push(ev2("engine.ready", {
              engineSessionId: String(m.session_id ?? ""),
              engineVersion: this.engineVersion,
              model: typeof m.model == "string" ? m.model : null,
              permissionMode: typeof m.permissionMode == "string" ? m.permissionMode : null,
              cwd: String(m.cwd ?? ""),
              tools: Array.isArray(m.tools) ? m.tools.map(String) : [],
              slashCommands: Array.isArray(m.slash_commands) ? m.slash_commands.map(String) : [],
              skills: Array.isArray(m.skills) ? m.skills.map(String) : [],
              agents: Array.isArray(m.agents) ? m.agents.map(String) : [],
              mcpServers: Array.isArray(m.mcp_servers) ? m.mcp_servers.map((s) => ({ name: String(s?.name ?? ""), status: String(s?.status ?? "") })) : [],
              capabilities: Array.isArray(m.capabilities) ? m.capabilities.map(String) : []
            })), this.setGoal(this.goal, out2)), typeof m.model == "string" && (this.lastModel = m.model), this.ensureTurn(out2);
            break;
          case "commands_changed":
            out2.push(ev2("engine.commands", { commands: engineCommands(m.commands) }));
            break;
          case "status":
            typeof m.permissionMode == "string" && m.permissionMode && out2.push(ev2("engine.mode", { mode: m.permissionMode })), m.status === "requesting" && Array.isArray(m.user_message_uuids) && this.inTurn && this.deliverSteersById(m.user_message_uuids.map(String), out2), m.status === "compacting" && !this.compacting ? (!this.inTurn && this.pendingTrigger && this.ensureTurn(out2), this.compacting = !0, out2.push(ev2("context.compaction", { phase: "started", trigger: this.manualCompact ? "manual" : "auto", preTokens: null, postTokens: null, error: null }))) : m.compact_result === "failed" && this.compacting ? (this.compacting = !1, out2.push(ev2("context.compaction", { phase: "failed", trigger: this.manualCompact ? "manual" : "auto", preTokens: null, postTokens: null, error: typeof m.compact_error == "string" ? m.compact_error : null })), this.manualCompact = !1) : m.compact_result === "success" && this.compacting && (this.compacting = !1, this.compactAwaitingBoundary = !0);
            break;
          case "compact_boundary": {
            let meta3 = m.compact_metadata ?? {};
            this.compacting = !1, this.compactAwaitingBoundary = !1, out2.push(ev2("context.compaction", {
              phase: "completed",
              trigger: meta3.trigger === "manual" ? "manual" : "auto",
              preTokens: typeof meta3.pre_tokens == "number" ? meta3.pre_tokens : null,
              postTokens: typeof meta3.post_tokens == "number" ? meta3.post_tokens : null,
              error: null
            })), this.manualCompact = !1, this.lastMainUsage = typeof meta3.post_tokens == "number" ? { input: meta3.post_tokens, cacheRead: 0, cacheWrite: 0, output: 0 } : null;
            break;
          }
          case "api_retry":
            out2.push(ev2("engine.retry", {
              attempt: Number(m.attempt) || 0,
              maxRetries: Number(m.max_retries) || 0,
              delayMs: Number(m.retry_delay_ms) || 0,
              httpStatus: typeof m.error_status == "number" ? m.error_status : null,
              code: mapEngineError({ assistantError: m.error, httpStatus: m.error_status ?? null, authMode: this.authMode }).code,
              ...m.no_response === !0 ? { noResponse: !0 } : {}
            }));
            break;
          case "task_started":
            this.mapTaskStarted(m, out2);
            break;
          case "task_progress": {
            this.tasks.get(String(m.task_id))?.kind === "agent" && out2.push(ev2("subagent.output", {
              taskId: String(m.task_id),
              summary: typeof m.summary == "string" ? m.summary : typeof m.description == "string" ? m.description : null,
              lastToolName: typeof m.last_tool_name == "string" ? m.last_tool_name : null,
              usage: taskUsage2(m.usage)
            }));
            break;
          }
          case "task_updated":
            this.mapTaskUpdated(m, out2);
            break;
          case "task_notification":
            this.mapTaskNotification(m, out2);
            break;
          case "background_tasks_changed":
            this.reconcileTasks(m.tasks, out2);
            break;
          case "informational":
          case "model_fallback":
          case "session_writes_lost":
          case "memory_recall":
          case "model_refusal_no_fallback":
          case "model_refusal_fallback": {
            if (m.subtype === "model_refusal_fallback") {
              // A subagent's fallback (scope `local`) leaves the main reply and the session's model alone.
              this.retract(m.retracted_message_uuids, out2, m.scope === "local" ? [] : [...this.openBlocks.values()]);
              if (m.scope !== "local") {
                this.openBlocks.clear();
                let model = m.direction === "revert" ? m.original_model : m.fallback_model;
                typeof model == "string" && model && out2.push(ev2("engine.model", { model }));
              }
            }
            m.subtype === "informational" && /^Goal cleared\b/.test(String(m.content ?? "")) && this.setGoal(null, out2);
            let payload = systemNotice(m);
            payload && out2.push(ev2("notification", payload));
            break;
          }
          case "notification":
            /stop-hook-error/.test(String(m.key ?? "")) && (this.goalCheckFailed = !0), out2.push(ev2("notification", {
              level: m.priority === "high" || m.priority === "immediate" ? "warning" : "info",
              key: String(m.key ?? "engine"),
              text: String(m.text ?? ""),
              source: "engine"
            }));
            break;
          case "permission_denied":
            out2.push(typeof m.tool_use_id == "string" && m.tool_use_id ? ev2("tool.denied", {
              toolUseId: m.tool_use_id,
              toolName: String(m.tool_name ?? ""),
              reasonType: typeof m.decision_reason_type == "string" ? m.decision_reason_type : null,
              reasonCode: typeof m.decision_reason_code == "string" ? m.decision_reason_code : null,
              reason: typeof m.decision_reason == "string" ? m.decision_reason.slice(0, 2e3) : null,
              message: String(m.message ?? "").slice(0, 4e3),
              agentId: typeof m.agent_id == "string" ? m.agent_id : null
            }) : ev2("notification", { level: "warning", key: "permission_denied", text: `${String(m.tool_name ?? "")}: ${String(m.message ?? "")}`, source: "engine" }));
            break;
          case "session_title_changed":
            typeof m.title == "string" && m.title.trim() && out2.push(ev2("engine.title_changed", { title: m.title.trim() }));
            break;
          case "local_command_output":
            if (typeof m.content == "string" && skillOffNotice(m.content)) {
              out2.push(ev2("notification", skillOffNotice(m.content)));
              break;
            }
            typeof m.content == "string" && out2.push(ev2("assistant.message", { messageId: this.newId(), blockIndex: 0, text: m.content, model: null, parentToolUseId: null, engineRef: typeof m.uuid == "string" ? m.uuid : null })), typeof m.content == "string" && this.setGoal(goalFromEngineText(m.content), out2);
            break;
          default:
            this.noteUnknown(m);
            break;
        }
      }
      /** Runner-internal event, not shown to clients: the service moves the session to the new engine session. */
      mapSessionId(m, out2) {
        let id = typeof m.session_id == "string" && m.session_id ? m.session_id : null, reset = this.pendingReset;
        this.pendingReset = null;
        if (!id || id === this.conversationSessionId) return;
        let known = this.conversationSessionId;
        this.conversationSessionId = id;
        if (known === null) return;
        // Before engine.ready: that one confirms the new session.
        this.ensureTurn(out2), out2.push(ev2("engine.session_changed", { engineSessionId: id, engineVersion: this.engineVersion, reset: reset !== null, trigger: reset?.trigger ?? null, messageId: reset?.messageId ?? null }));
        if (reset) this.lastMainUsage = null, this.todoOrder = [], this.todoItems.clear(), this.setGoal(null, out2);
      }
      mapTaskStarted(m, out2) {
        let taskId = String(m.task_id), isAgent2 = m.task_type === "local_agent" || typeof m.subagent_type == "string", taskType = typeof m.workflow_name == "string" ? "workflow" : m.task_type === "local_bash" ? "shell" : "other", info2 = {
          kind: isAgent2 ? "agent" : "background",
          taskType,
          description: String(m.description ?? ""),
          toolUseId: typeof m.tool_use_id == "string" ? m.tool_use_id : null,
          background: m.is_backgrounded === !0 || taskType === "workflow",
          emitted: !1,
          final: !1,
          outputFile: null,
          ...isAgent2 ? { subagentType: typeof m.subagent_type == "string" ? m.subagent_type : null, parentTaskId: typeof m.parent_task_id == "string" ? m.parent_task_id : null } : {}
        };
        this.tasks.set(taskId, info2), isAgent2 ? (info2.emitted = !0, out2.push(ev2("subagent.started", {
          taskId,
          toolUseId: info2.toolUseId,
          description: info2.description,
          subagentType: typeof m.subagent_type == "string" ? m.subagent_type : null,
          background: m.is_backgrounded === !0,
          parentTaskId: typeof m.parent_task_id == "string" ? m.parent_task_id : null
        }))) : (m.is_backgrounded === !0 || taskType === "workflow") && (info2.emitted = !0, out2.push(ev2("background.task", { taskId, taskType, status: "running", description: info2.description, toolUseId: info2.toolUseId, outputFile: null })));
      }
      mapTaskUpdated(m, out2) {
        let taskId = String(m.task_id), info2 = this.tasks.get(taskId), patch = m.patch ?? {};
        // A running subagent the user moved to the background: told again, now as a background one.
        if (info2?.kind === "agent" && patch.is_backgrounded === !0 && !info2.background && !info2.final) {
          info2.background = !0, out2.push(ev2("subagent.started", { taskId, toolUseId: info2.toolUseId, description: info2.description, subagentType: info2.subagentType, background: !0, parentTaskId: info2.parentTaskId }));
          return;
        }
        if (!info2 || info2.kind !== "background") return;
        patch.is_backgrounded === !0 && !info2.emitted && (info2.emitted = !0, info2.background = !0, out2.push(ev2("background.task", { taskId, taskType: info2.taskType, status: "running", description: info2.description, toolUseId: info2.toolUseId, outputFile: null })));
        let status2 = patch.status;
        info2.emitted && !info2.final && (status2 === "completed" || status2 === "failed" || status2 === "killed") && (info2.final = !0, out2.push(ev2("background.task", {
          taskId,
          taskType: info2.taskType,
          status: status2 === "killed" ? "stopped" : status2,
          description: info2.description,
          toolUseId: info2.toolUseId,
          outputFile: info2.outputFile
        })));
      }
      mapTaskNotification(m, out2) {
        let taskId = String(m.task_id), info2 = this.tasks.get(taskId), status2 = m.status === "failed" ? "failed" : m.status === "stopped" ? "stopped" : "completed", outputFile = typeof m.output_file == "string" && m.output_file ? m.output_file : info2?.outputFile ?? null;
        if (info2 && outputFile && (info2.outputFile = outputFile), info2?.kind === "agent" || !info2 && typeof m.summary == "string" && m.tool_use_id) {
          if (info2?.final && !info2.assumed) return;
          info2 && (info2.final = !0, info2.assumed = !1), out2.push(ev2("subagent.ended", { taskId, status: status2, summary: typeof m.summary == "string" ? m.summary : null, outputFile, usage: taskUsage2(m.usage) }));
          return;
        }
        info2 && info2.emitted && (!info2.final || info2.assumed) && (info2.final = !0, info2.assumed = !1, out2.push(ev2("background.task", { taskId, taskType: info2.taskType, status: status2, description: info2.description, toolUseId: info2.toolUseId, outputFile })));
      }
      // ── streaming ─────────────────────────────────────────────────────────────
      mapStreamEvent(m, out2) {
        let e10 = m.event ?? {};
        switch (e10.type) {
          case "message_start": {
            this.writing.clear();
            let apiId = e10.message?.id;
            this.messageIdFor(apiId), this.currentApiId = apiId ?? null, typeof e10.message?.model == "string" && (this.lastModel = e10.message.model), this.pendingSteers.length > 0 && this.toolResultSinceSteer && this.flushDeliveredSteers(out2);
            break;
          }
          case "content_block_start": {
            let block = e10.content_block ?? {};
            block.type === "tool_use" && typeof block.id == "string" && !this.startedTools.has(block.id) && (this.startedTools.add(block.id), block.name === "WebSearch" && this.webSearches.add(block.id), out2.push(ev2("tool.started", { toolUseId: block.id, name: String(block.name ?? ""), messageId: this.messageIdFor(this.currentApiId ?? void 0), parentToolUseId: null })));
            this.writes && block.type === "tool_use" && block.name === "Write" && this.writing.set(e10.index, new PartialWrite(String(block.id), this.writes, this.blank));
            break;
          }
          case "content_block_stop": {
            let part = this.writing.get(e10.index)?.end();
            this.writing.delete(e10.index), part && out2.push(ev2("tool.writing", part));
            break;
          }
          case "content_block_delta": {
            if (e10.delta?.type === "input_json_delta") {
              let part = this.writing.get(e10.index)?.push(String(e10.delta.partial_json ?? ""));
              part && out2.push(ev2("tool.writing", part));
              break;
            }
            let d = e10.delta ?? {}, messageId = this.messageIdFor(this.currentApiId ?? void 0), blockIndex = typeof e10.index == "number" ? e10.index : 0;
            (d.type === "text_delta" && d.text || d.type === "thinking_delta" && d.thinking) && this.openBlocks.set(`${messageId}:${blockIndex}`, { messageId, blockIndex }), d.type === "text_delta" && typeof d.text == "string" && d.text ? out2.push(ev2("assistant.delta", { messageId, blockIndex, text: d.text })) : d.type === "thinking_delta" && typeof d.thinking == "string" && d.thinking && out2.push(ev2("thinking.delta", { messageId, blockIndex, text: d.thinking }));
            break;
          }
          default:
            break;
        }
      }
      currentApiId = null;
      /** Which files are shown while they are written; null = none. */
      writes;
      blank;
      /** Write calls whose input is still coming, by block. */
      writing = /* @__PURE__ */ new Map();
      mapAssistant(m, mainThread, out2) {
        let msg = m.message ?? {}, apiId = typeof msg.id == "string" ? msg.id : void 0, messageId = this.messageIdFor(apiId), parentToolUseId = mainThread ? null : String(m.parent_tool_use_id), synthetic = msg.model === "<synthetic>", model = typeof msg.model == "string" && !synthetic ? msg.model : this.lastModel;
        if (mainThread && msg.usage && !synthetic) {
          let u2 = msg.usage, outTokens = Number(u2.output_tokens) || 0;
          if (this.lastMainUsage = {
            input: Number(u2.input_tokens) || 0,
            cacheRead: Number(u2.cache_read_input_tokens) || 0,
            cacheWrite: Number(u2.cache_creation_input_tokens) || 0,
            output: outTokens
          }, outTokens > 0) {
            let usageKey = apiId ?? messageId, prev = this.turnApiOutputTokens.get(usageKey) ?? 0;
            outTokens > prev && this.turnApiOutputTokens.set(usageKey, outTokens);
          }
        }
        if (m.error) {
          let text9 = Array.isArray(msg.content) ? msg.content.map((b) => b?.type === "text" ? String(b.text ?? "") : "").join(`
`) : "", body6 = mapEngineError({ assistantError: String(m.error), httpStatus: typeof m.api_error_status == "number" ? m.api_error_status : null, text: text9, authMode: this.authMode });
          mainThread && (this.turnErrorCode = body6.code), out2.push(ev2("error", { ...body6, scope: "turn" }));
          return;
        }
        Array.isArray(m.supersedes) && this.retract(m.supersedes, out2);
        let blocks = Array.isArray(msg.content) ? msg.content : [];
        for (let block of blocks) {
          if (!block || typeof block != "object") continue;
          let key = apiId ?? messageId, blockIndex = this.blockCounts.get(key) ?? 0;
          this.produced.add(m.uuid, block.type === "tool_use" && typeof block.id == "string" ? { toolUseId: block.id } : { messageId, blockIndex }), this.openBlocks.delete(`${messageId}:${blockIndex}`);
          synthetic && mainThread && block.type === "text" && this.setGoal(goalFromEngineText(String(block.text ?? "")), out2);
          // In the words of this app, with the way to the setting, instead of the engine's text.
          let skillOff = synthetic && mainThread && block.type === "text" ? skillOffNotice(String(block.text ?? "")) : null;
          if (this.blockCounts.set(key, blockIndex + 1), skillOff) out2.push(ev2("notification", skillOff));
          else if (block.type === "text")
            out2.push(ev2("assistant.message", { messageId, blockIndex, text: String(block.text ?? ""), model, parentToolUseId, engineRef: typeof m.uuid == "string" ? m.uuid : null }));
          else if (block.type === "thinking") {
            let text9 = String(block.thinking ?? "");
            text9 && out2.push(ev2("thinking.message", { messageId, blockIndex, text: text9, parentToolUseId }));
          } else block.type === "tool_use" && typeof block.id == "string" && (this.startedTools.has(block.id) || (this.startedTools.add(block.id), block.name === "WebSearch" && this.webSearches.add(block.id), out2.push(ev2("tool.started", { toolUseId: block.id, name: String(block.name ?? ""), messageId, parentToolUseId }))), this.inputTools.has(block.id) || (this.inputTools.add(block.id), out2.push(ev2("tool.input", { toolUseId: block.id, name: String(block.name ?? ""), input: block.input ?? {}, parentToolUseId })), mainThread && this.handleTaskToolInput(block.id, String(block.name ?? ""), block.input, out2)));
        }
      }
      mapUser(m, mainThread, out2) {
        let content = m.message?.content;
        if (Array.isArray(content))
          for (let block of content) {
            if (mainThread && m.isSynthetic === !0 && block?.type === "text" && typeof block.text == "string") {
              let goal = goalFromFeedback(this.goal, block.text);
              this.setGoal(goal === void 0 ? goalFromEngineText(block.text) : goal, out2);
              continue;
            }
            if (block?.type !== "tool_result" || typeof block.tool_use_id != "string") continue;
            let text9 = toolResultText(block.content), truncated = !1;
            text9.length > TOOL_RESULT_EVENT_LIMIT && (text9 = text9.slice(0, TOOL_RESULT_EVENT_LIMIT), truncated = !0);
            let images = toolResultImages(block.content), diff = block.is_error === !0 || content.filter((b) => b?.type === "tool_result").length !== 1 ? null : toolResultDiff(m.tool_use_result);
            let result = ev2("tool.result", { toolUseId: block.tool_use_id, isError: block.is_error === !0, content: text9, truncated, parentToolUseId: mainThread ? null : String(m.parent_tool_use_id), ...diff ? { diff } : {} });
            // For service.ts (toolResultPayload), which stores the images and sends their ids. Not enumerable: no copy, log or JSON of the event has them.
            images.length > 0 && Object.defineProperty(result.payload, "imageData", { value: images }), out2.push(result), mainThread && this.reconcileTaskCreateResult(block.tool_use_id, block.is_error === !0, text9, out2), mainThread && this.reconcileTaskUpdateResult(block.tool_use_id, block.is_error === !0 || m.tool_use_result?.success === !1, out2), mainThread && this.pendingSteers.length > 0 && (this.toolResultSinceSteer = !0), this.noteBackgroundOutput(block.tool_use_id, text9, out2);
            // Told once a turn, for the first search that the gateway did not do.
            let searchNotice = this.webSearches.delete(block.tool_use_id) && !this.webSearchTold ? webSearchNotice(block.is_error === !0, text9, m.tool_use_result) : null;
            searchNotice && (this.webSearchTold = !0, out2.push(ev2("notification", searchNotice)));
          }
      }
      /** PANEL-14: the launch result of a background shell command names its output file; tell clients. */
      noteBackgroundOutput(toolUseId, text9, out2) {
        for (let [taskId, info2] of this.tasks) {
          if (info2.toolUseId !== toolUseId || info2.kind !== "background" || info2.taskType !== "shell" || !info2.emitted || info2.final || info2.outputFile) continue;
          let file4 = backgroundOutputFile(text9, taskId);
          file4 && (info2.outputFile = file4, out2.push(ev2("background.task", { taskId, taskType: info2.taskType, status: "running", description: info2.description, toolUseId: info2.toolUseId, outputFile: file4 })));
        }
      }
      mapResult(m, out2) {
        this.inTurn || this.ensureTurn(out2), this.compactAwaitingBoundary && (this.compactAwaitingBoundary = !1, out2.push(ev2("context.compaction", { phase: "completed", trigger: this.manualCompact ? "manual" : "auto", preTokens: null, postTokens: null, error: null })), this.manualCompact = !1, this.lastMainUsage = null);
        let cutByNowSteer = this.nowSteerPending && m.is_error !== !0 && m.stop_reason !== "end_turn";
        this.nowSteerPending = !1;
        let interrupted = this.interruptRequested || cutByNowSteer, stopReason, errorCode = this.turnErrorCode, httpStatus = typeof m.api_error_status == "number" ? m.api_error_status : null;
        if (m.subtype === "success")
          if (m.is_error === !0 && !interrupted) {
            if (stopReason = "error", !errorCode) {
              let body6 = mapEngineError({ httpStatus, text: typeof m.result == "string" ? m.result : null, authMode: this.authMode });
              errorCode = body6.code, out2.push(ev2("error", { ...body6, scope: "turn" }));
            }
          } else
            stopReason = interrupted ? "interrupted" : stopReasonFrom(m.stop_reason);
        else if (m.subtype === "error_max_turns")
          stopReason = "max_turns";
        else if (m.subtype === "error_max_budget_usd")
          stopReason = "max_budget";
        else if (interrupted)
          stopReason = "interrupted";
        else if (stopReason = "error", !errorCode) {
          let text9 = Array.isArray(m.errors) ? m.errors.join(`
`) : typeof m.result == "string" ? m.result : "", body6 = mapEngineError({ httpStatus, text: text9, authMode: this.authMode });
          errorCode = body6.code, out2.push(ev2("error", { ...body6, scope: "turn" }));
        }
        let context2 = this.contextFromResult(m);
        context2 && out2.push(context2);
        let u2 = m.usage ?? null, usage = u2 ? {
          inputTokens: Number(u2.input_tokens) || 0,
          outputTokens: Number(u2.output_tokens) || 0,
          cacheReadTokens: Number(u2.cache_read_input_tokens) || 0,
          cacheWriteTokens: Number(u2.cache_creation_input_tokens) || 0
        } : null;
        out2.push(ev2("turn.completed", {
          stopReason,
          durationMs: typeof m.duration_ms == "number" ? m.duration_ms : null,
          durationApiMs: typeof m.duration_api_ms == "number" ? m.duration_api_ms : null,
          numTurns: typeof m.num_turns == "number" ? m.num_turns : null,
          usage,
          costUsd: typeof m.total_cost_usd == "number" ? m.total_cost_usd : null,
          errorCode: stopReason === "interrupted" ? null : errorCode
        }));
        // A goal keeps the engine going until its check passes, so a turn that ended by itself has met it. The
        // check waits while background work runs, and one that failed says nothing about the goal.
        this.goal && stopReason === "end_turn" && m.num_turns !== 0 && this.liveTasks.size === 0 && !this.goalCheckFailed && this.setGoal(null, out2);
        this.goalCheckFailed = !1, this.openBlocks.clear(), this.inTurn = !1, this.interruptRequested = !1, this.turnErrorCode = null, this.turnEndedSinceTask = !0, this.turnApiOutputTokens.clear();
      }
      currentTurnOutputTokens() {
        let total2 = 0;
        for (let v10 of this.turnApiOutputTokens.values()) total2 += v10;
        return total2 > 0 ? total2 : null;
      }
      emitTasksUpdated(out2, toolUseId, items) {
        let tokens = this.currentTurnOutputTokens();
        out2.push(ev2("tasks.updated", { items, toolUseId, ...tokens !== null ? { tokens } : {} }));
      }
      currentTaskItems() {
        return this.todoOrder.map((id) => this.todoItems.get(id)).filter((t2) => !!t2).map((t2) => ({ ...t2 }));
      }
      handleTaskToolInput(toolUseId, name40, rawInput, out2) {
        if (name40 === "TodoWrite") {
          let items = normalizeTodos(rawInput);
          if (!items) return;
          this.turnEndedSinceTask = !1, this.todoOrder = items.map((t2) => t2.id), this.todoItems.clear();
          for (let item of items) this.todoItems.set(item.id, { ...item });
          this.emitTasksUpdated(out2, toolUseId, items);
          return;
        }
        let input2 = rawInput && typeof rawInput == "object" ? rawInput : {};
        if (name40 === "TaskCreate") {
          let content = String(input2.subject ?? input2.content ?? input2.description ?? "").trim();
          if (!content) return;
          this.turnEndedSinceTask && this.todoOrder.length > 0 && this.todoOrder.every((id) => this.todoItems.get(id)?.status === "completed") && (this.todoOrder = [], this.todoItems.clear()), this.turnEndedSinceTask = !1;
          let provisionalId = String(++this.nextTaskSeq);
          this.pendingTaskCreates.set(toolUseId, provisionalId), this.todoOrder.push(provisionalId);
          let initialStatus = input2.status === "completed" ? "completed" : input2.status === "in_progress" ? "in_progress" : "pending";
          this.todoItems.set(provisionalId, {
            id: provisionalId,
            content,
            activeForm: typeof input2.activeForm == "string" && input2.activeForm ? input2.activeForm : null,
            status: initialStatus
          }), this.emitTasksUpdated(out2, toolUseId, this.currentTaskItems());
          return;
        }
        if (name40 === "TaskUpdate") {
          let rawId = input2.taskId ?? input2.id, id = rawId != null ? String(rawId).replace(/^#/, "").trim() : "";
          if (!id) return;
          this.pendingTaskUpdates.set(toolUseId, { id, before: this.todoItems.has(id) ? { ...this.todoItems.get(id) } : null, index: this.todoOrder.indexOf(id) });
          if (this.turnEndedSinceTask = !1, input2.status === "deleted") {
            let existed = this.todoItems.delete(id);
            this.todoOrder = this.todoOrder.filter((x2) => x2 !== id), existed && this.emitTasksUpdated(out2, toolUseId, this.currentTaskItems());
            return;
          }
          let item = this.todoItems.get(id);
          if (!item) {
            let num2 = Number(id);
            Number.isInteger(num2) && num2 > this.nextTaskSeq && (this.nextTaskSeq = num2), item = {
              id,
              content: typeof input2.subject == "string" && input2.subject.trim() ? input2.subject.trim() : `Task #${id}`,
              activeForm: null,
              status: "pending"
            }, this.todoOrder.push(id), this.todoItems.set(id, item);
          }
          typeof input2.subject == "string" && input2.subject.trim() && (item.content = input2.subject.trim()), input2.activeForm !== void 0 && (item.activeForm = typeof input2.activeForm == "string" && input2.activeForm ? input2.activeForm : null), (input2.status === "pending" || input2.status === "in_progress" || input2.status === "completed") && (item.status = input2.status), this.emitTasksUpdated(out2, toolUseId, this.currentTaskItems());
        }
      }
      /** The engine did not know the task, or could not change it: the list is as it was. */
      reconcileTaskUpdateResult(toolUseId, failed, out2) {
        let change = this.pendingTaskUpdates.get(toolUseId);
        if (!change || !this.pendingTaskUpdates.delete(toolUseId) || !failed) return;
        let { id, before, index } = change;
        before ? (this.todoItems.has(id) || this.todoOrder.splice(index, 0, id), this.todoItems.set(id, before)) : (this.todoItems.delete(id), this.todoOrder = this.todoOrder.filter((x2) => x2 !== id));
        this.emitTasksUpdated(out2, toolUseId, this.currentTaskItems());
      }
      reconcileTaskCreateResult(toolUseId, isError3, text9, out2) {
        let provisionalId = this.pendingTaskCreates.get(toolUseId);
        if (!provisionalId) return;
        if (this.pendingTaskCreates.delete(toolUseId), isError3) {
          this.todoItems.delete(provisionalId) && (this.todoOrder = this.todoOrder.filter((x2) => x2 !== provisionalId), this.emitTasksUpdated(out2, toolUseId, this.currentTaskItems()));
          return;
        }
        let realId = parseCreatedTaskId(text9);
        if (!realId || realId === provisionalId) return;
        let num2 = Number(realId);
        Number.isInteger(num2) && num2 > this.nextTaskSeq && (this.nextTaskSeq = num2);
        let item = this.todoItems.get(provisionalId);
        item && (this.todoItems.delete(provisionalId), item.id = realId, this.todoItems.set(realId, item), this.todoOrder = this.todoOrder.map((x2) => x2 === provisionalId ? realId : x2), this.emitTasksUpdated(out2, toolUseId, this.currentTaskItems()));
      }
      contextFromResult(m) {
        let usageMap = m.model_usage_since_last_result ?? m.modelUsage ?? {}, entry2 = this.lastModel && usageMap[this.lastModel] || Object.values(usageMap)[0], reported = entry2 && typeof entry2.contextWindow == "number" && entry2.contextWindow > 0 ? entry2.contextWindow : null;
        reported !== null && (this.lastContextWindow = reported);
        let contextWindow = reported ?? this.lastContextWindow, used = this.lastMainUsage ? this.lastMainUsage.input + this.lastMainUsage.cacheRead + this.lastMainUsage.cacheWrite + this.lastMainUsage.output : null;
        if (used === null && contextWindow === null) return null;
        let percent = used !== null && contextWindow ? Math.round(used / contextWindow * 1e3) / 10 : null;
        return ev2("context.usage", { usedTokens: used, contextWindow, percent, categories: [], source: "turn" });
      }
    };

export { SdkEventMapper, TOOL_RESULT_EVENT_LIMIT, backgroundOutputFile, contextReportEvent, ev2, normalizeTodos, parseCreatedTaskId, stopReasonFrom, taskUsage2, toolResultText };
