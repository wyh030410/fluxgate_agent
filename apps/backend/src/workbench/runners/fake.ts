// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid } from "../contracts/common";
import { makeErrorBody } from "../contracts/errors";
import { EFFORT_LEVELS, ruleMatches2 } from "../contracts/permissions";
import { WorkbenchError } from "../errors";
import { AsyncChannel } from "./channel";
import { toolPolicyDecision } from "../tool-policy";
import { releaseWriteLeases, writeLeaseDecision } from "../write-lease";

import fs47 from "node:fs";
import path62 from "node:path";
function primaryInput(name40, input2) {
  let v10 = name40 === "Bash" ? input2.command : input2.file_path ?? input2.path ?? input2.url;
  return typeof v10 == "string" ? v10 : null;
}
let READ_TOOLS2, EDIT_TOOLS5, FAKE_PLAN_TEXT, ALWAYS_ASK_TOOLS, demoScript, FakeRunner, FakeSession;







    READ_TOOLS2 = /* @__PURE__ */ new Set(["Read", "Glob", "Grep", "LS", "TodoWrite", "TaskCreate", "TaskUpdate", "TaskGet", "TaskList", "Task", "Agent"]), EDIT_TOOLS5 = /* @__PURE__ */ new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);
    FAKE_PLAN_TEXT = "# \u4FEE\u590D\u64AD\u653E\u5668\u7A7A\u6307\u9488\n\n1. \u8BFB\u53D6 `src/player.ts`\uFF0C\u627E\u5230 `track` \u4E3A\u7A7A\u7684\u5206\u652F\n2. \u52A0\u4E0A\u7A7A\u503C\u4FDD\u62A4\u5E76\u8865\u4E00\u4E2A\u5355\u5143\u6D4B\u8BD5\n3. \u8FD0\u884C `npm test`\n\n```ts\nif (!track) return null\n```", ALWAYS_ASK_TOOLS = /* @__PURE__ */ new Set(["AskUserQuestion", "ExitPlanMode"]), demoScript = (ctx) => {
      let t2 = ctx.text;
      return ctx.isSteer ? [{ type: "text", text: `\u6536\u5230\u63D2\u8BDD\uFF1A${t2}` }] : /续聊|continue/i.test(t2) ? [{ type: "text", text: ctx.history.length > 0 ? `CONTINUED\uFF08\u4E4B\u524D ${ctx.history.length} \u8F6E\uFF09` : "\u8FD9\u662F\u7B2C\u4E00\u8F6E\u3002" }] : /写文件|write file/i.test(t2) ? [
        { type: "text", text: "\u6211\u6765\u521B\u5EFA\u6587\u4EF6\u3002" },
        { type: "tool", name: "Write", input: { file_path: path62.join(ctx.cwd, "hello.txt"), content: `\u4F60\u597D\uFF0C\u5DE5\u4F5C\u53F0
` } },
        { type: "text", text: "\u5DF2\u5199\u5165 hello.txt\u3002" }
      ] : /命令|bash|run/i.test(t2) ? [
        { type: "tool", name: "Bash", input: { command: "npm test", description: "run tests" }, result: "all tests passed", durationMs: 1500 },
        { type: "text", text: "\u547D\u4EE4\u5DF2\u5B8C\u6210\u3002" }
      ] : /慢|slow/i.test(t2) ? [{ type: "text", text: "\u8FD9\u662F\u4E00\u6BB5\u5F88\u6162\u7684\u56DE\u590D\u3002".repeat(30), chunks: 60, delayMs: 100 }] : /子代理|subagent/i.test(t2) ? [
        { type: "tasks", items: [{ id: "1", content: "\u8C03\u67E5", activeForm: "\u6B63\u5728\u8C03\u67E5", status: "in_progress" }, { id: "2", content: "\u603B\u7ED3", activeForm: null, status: "pending" }] },
        { type: "subagent", description: "\u5B50\u4EFB\u52A1", summary: "\u5B50\u4EE3\u7406\u5B8C\u6210\u3002", durationMs: 800 },
        { type: "tasks", items: [{ id: "1", content: "\u8C03\u67E5", activeForm: null, status: "completed" }, { id: "2", content: "\u603B\u7ED3", activeForm: null, status: "completed" }] },
        { type: "text", text: "\u5168\u90E8\u5B8C\u6210\u3002" }
      ] : /思考|think/i.test(t2) ? [{ type: "thinking", text: "\u5148\u60F3\u4E00\u60F3\u2026\u2026", chunks: 3 }, { type: "text", text: "\u60F3\u597D\u4E86\u3002" }] : /错误|error/i.test(t2) ? [{ type: "error", code: "INSUFFICIENT_BALANCE", detail: "HTTP 402" }] : /压缩|compact/i.test(t2) ? [{ type: "compact", trigger: "manual", preTokens: 12e4, postTokens: 2e4 }, { type: "text", text: "\u5DF2\u538B\u7F29\u3002" }] : /提问|ask a question/i.test(t2) ? [
        { type: "text", text: "\u5F00\u59CB\u524D\u5148\u786E\u8BA4\u4E00\u4E2A\u9009\u62E9\u3002" },
        { type: "tool", name: "AskUserQuestion", input: { questions: [{ question: "\u7528\u54EA\u4E2A\u6D4B\u8BD5\u6846\u67B6\uFF1F", header: "\u6D4B\u8BD5\u6846\u67B6", multiSelect: !1, options: [{ label: "Vitest", description: "\u542F\u52A8\u5FEB\uFF0C\u548C Vite \u914D\u5408\u597D" }, { label: "Jest", description: "\u751F\u6001\u6210\u719F" }] }] } },
        { type: "text", text: "\u597D\u7684\uFF0C\u6309\u9009\u5B9A\u7684\u6846\u67B6\u6765\u5199\u6D4B\u8BD5\u3002" }
      ] : /计划|make a plan/i.test(t2) ? [
        { type: "text", text: "\u6211\u5148\u6574\u7406\u4E86\u4E00\u4E2A\u8BA1\u5212\uFF0C\u6279\u51C6\u540E\u518D\u52A8\u624B\u3002" },
        { type: "tool", name: "ExitPlanMode", input: { plan: FAKE_PLAN_TEXT, planFilePath: path62.join(ctx.cwd, ".fake-plans", "plan.md") }, result: "User has approved your plan." },
        { type: "text", text: "\u8BA1\u5212\u5DF2\u6279\u51C6\uFF0C\u5F00\u59CB\u6267\u884C\u3002" }
      ] : [{ type: "text", text: `\u6536\u5230\uFF1A${t2}`, chunks: 3 }];
    }, FakeRunner = class {
      kind = "fake";
      opts;
      /** engineSessionId -> transcript of user texts (resume / fork source). */
      transcripts = /* @__PURE__ */ new Map();
      /** Sessions started by this runner (tests inspect them). */
      sessions = [];
      /** C4: every spec this runner was started with (tests read envBase / engineEnv / plugins / hooks ...). */
      specs = [];
      /** C4 (SESS-06): folder changes applied to running fake engines. */
      directoryUpdates = [];
      /** C4 (tests): make addDirectories fail like an engine that did not confirm. */
      failAddDirectories = !1;
      /** OB-D2: approval rule additions synced to running fake engines. */
      approvalRuleUpdates = [];
      /** OB-D2 (tests): make addApprovalRules fail for all or selected sessions. */
      failAddApprovalRules = !1;
      constructor(opts = {}) {
        this.opts = opts;
      }
      capabilities() {
        return {
          kind: this.kind,
          permissionModes: ["default", "acceptEdits", "plan", "bypassPermissions"],
          efforts: [...EFFORT_LEVELS],
          steerPriorities: ["next", "now"],
          resume: !0,
          fork: !0,
          setModel: !0,
          setEffort: !0,
          contextReport: !0,
          attachments: { images: !0, pdf: !0 },
          remote: !1
        };
      }
      async start(spec) {
        if (spec.permissionMode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable");
        let es2 = spec.engineSession;
        if (es2.mode === "new") this.transcripts.set(es2.engineSessionId, []);
        else if (es2.mode === "resume")
          this.transcripts.has(es2.engineSessionId) || this.transcripts.set(es2.engineSessionId, []);
        else {
          let source = this.transcripts.get(es2.fromEngineSessionId) ?? [], cut3 = es2.atEngineRef ? Number(es2.atEngineRef.split(":").pop()) : source.length - 1;
          this.transcripts.set(es2.engineSessionId, source.slice(0, Number.isFinite(cut3) ? cut3 + 1 : source.length));
        }
        this.specs.push(spec);
        let session = new FakeSession(spec, this);
        return this.sessions.push(session), session;
      }
    }, FakeSession = class {
      kind = "fake";
      engineSessionId;
      events = new AsyncChannel();
      spec;
      runner;
      permissionMode;
      model;
      effort;
      allowRules;
      alive = !1;
      closed = !1;
      turnActive = !1;
      turnAbort = null;
      nowRequested = !1;
      steers = [];
      pending = /* @__PURE__ */ new Map();
      loop = Promise.resolve();
      usedTokens = 0;
      todoOrder = [];
      todoItems = /* @__PURE__ */ new Map();
      nextTaskSeq = 0;
      turnEndedSinceTask = !1;
      /** Running background tasks and background subagents (PANEL-14 stopTask). */
      bgTasks = /* @__PURE__ */ new Map();
      bgAgents = /* @__PURE__ */ new Map();
      /** Absent only when the runner was created with `stopTask: false` (see FakeRunnerOptions). */
      stopTask;
      /** Tests set what a real engine would still be doing. */
      hold = null;
      idleHold() {
        return this.hold ?? (this.turnActive || this.pending.size > 0 ? "busy" : this.bgTasks.size > 0 || this.bgAgents.size > 0 ? "tasks" : null);
      }
      constructor(spec, runner) {
        this.spec = spec, this.runner = runner, this.engineSessionId = spec.engineSession.engineSessionId, this.permissionMode = spec.permissionMode, this.model = spec.model, this.effort = spec.effort, this.allowRules = [...spec.allowRules], runner.opts.stopTask !== !1 && (this.stopTask = (taskId) => this.stopOneTask(taskId));
      }
      get history() {
        return this.runner.transcripts.get(this.engineSessionId) ?? [];
      }
      emit(event) {
        (event.kind === "turn.completed" || event.kind === "engine.exited") && releaseWriteLeases(this.spec.sessionId), this.events.push(event);
      }
      ensureEngine() {
        if (this.closed) throw new WorkbenchError("SESSION_NOT_FOUND", "runner session closed");
        this.alive || (this.alive = !0, this.emit({
          kind: "engine.ready",
          payload: {
            engineSessionId: this.engineSessionId,
            engineVersion: "fake-1",
            model: this.model ?? this.runner.opts.defaultModel ?? "fake-model",
            permissionMode: this.permissionMode,
            cwd: this.spec.cwd,
            tools: ["Bash", "Edit", "Read", "Write", "Task"],
            slashCommands: ["compact", "context"],
            skills: [],
            agents: ["general-purpose"],
            mcpServers: [],
            capabilities: []
          }
        }));
      }
      textOf(message) {
        return message.blocks.map((b) => b.type === "text" ? b.text : `[${b.type}]`).join(`
`);
      }
      async send(message) {
        if (this.ensureEngine(), this.turnActive) return this.steer(message, "next");
        this.startTurn(message, "user");
      }
      async steer(message, priority) {
        if (this.ensureEngine(), !this.turnActive) {
          this.startTurn(message, "steer");
          return;
        }
        this.steers.push({ message, priority }), priority === "now" && (this.nowRequested = !0);
      }
      startTurn(message, trigger, extraDelivered = []) {
        this.turnActive = !0, this.turnAbort = new AbortController();
        let abort = this.turnAbort;
        this.loop = this.runTurn(message, trigger, extraDelivered, abort.signal).catch((err) => {
          this.emit({ kind: "error", payload: { ...makeErrorBody("ENGINE_PROTOCOL_ERROR", "fake runner failed", { detail: String(err?.message ?? err) }), scope: "engine" } });
        });
      }
      async runTurn(message, trigger, extraDelivered, signal) {
        let started = Date.now();
        this.emit({ kind: "turn.started", payload: { trigger, userMessageId: message.messageId } });
        for (let m of extraDelivered) this.emit({ kind: "message.delivered", payload: { messageId: m.messageId } });
        trigger === "steer" && this.emit({ kind: "message.delivered", payload: { messageId: message.messageId } });
        let text9 = this.textOf(message), script = this.runner.opts.script ?? demoScript, steps = script({ text: text9, history: this.history, permissionMode: this.permissionMode, model: this.model, isSteer: trigger === "steer", cwd: this.spec.cwd });
        this.history.push(text9);
        let stopReason = "end_turn", errorCode = null, messageId = newUuid(), blockIndex = 0, crashed = !1, cutByNowSteer = !1;
        for (let i = 0; i < steps.length && !signal.aborted; i++) {
          let step = steps[i];
          if (step.type === "error") {
            let body6 = makeErrorBody(step.code, `engine request failed (${step.code})`, { detail: step.detail ?? null });
            this.emit({ kind: "error", payload: { ...body6, scope: "turn" } }), stopReason = "error", errorCode = step.code;
            break;
          }
          if (step.type === "crash") {
            crashed = !0;
            break;
          }
          let outcome = await this.runStep(step, messageId, blockIndex, signal);
          if ((step.type === "text" || step.type === "thinking" || step.type === "tool") && blockIndex++, outcome === "truncated") {
            cutByNowSteer = !0;
            break;
          }
          if (step.type === "tool" && !signal.aborted) {
            if (this.nowRequested) {
              cutByNowSteer = !0;
              break;
            }
            let queued = this.steers.splice(0);
            for (let s of queued) {
              this.emit({ kind: "message.delivered", payload: { messageId: s.message.messageId } });
              let steerText = this.textOf(s.message);
              this.history.push(steerText), steps.splice(i + 1, 0, ...script({ text: steerText, history: this.history, permissionMode: this.permissionMode, model: this.model, isSteer: !0, cwd: this.spec.cwd }));
            }
          }
        }
        if (crashed) {
          this.emit({ kind: "error", payload: { ...makeErrorBody("ENGINE_CRASHED", "engine stopped unexpectedly"), scope: "engine" } }), this.emit({ kind: "turn.completed", payload: { stopReason: "error", durationMs: Date.now() - started, durationApiMs: null, numTurns: null, usage: null, costUsd: null, errorCode: "ENGINE_CRASHED" } }), this.cancelPending("session_closed"), this.alive = !1, this.turnActive = !1, this.emit({ kind: "engine.exited", payload: { reason: "crashed", exitCode: 1, signal: null } });
          return;
        }
        (signal.aborted || cutByNowSteer) && (stopReason = "interrupted"), this.usedTokens += 1e3 + text9.length;
        let window2 = this.runner.opts.contextWindow ?? 2e5;
        this.emit({ kind: "context.usage", payload: { usedTokens: this.usedTokens, contextWindow: window2, percent: Math.round(this.usedTokens / window2 * 1e3) / 10, categories: [], source: "turn" } }), this.emit({
          kind: "turn.completed",
          payload: {
            stopReason,
            durationMs: Date.now() - started,
            durationApiMs: null,
            numTurns: 1,
            usage: { inputTokens: 1e3 + text9.length, outputTokens: 100, cacheReadTokens: 0, cacheWriteTokens: 0 },
            costUsd: null,
            errorCode
          }
        }), this.turnActive = !1, this.turnAbort = null, this.nowRequested = !1, this.turnEndedSinceTask = !0;
        let next = this.steers.splice(0);
        if (next.length > 0 && !this.closed) {
          let combined = { messageId: next[0].message.messageId, blocks: next.flatMap((s) => s.message.blocks) };
          this.startTurn(combined, "steer", next.slice(1).map((s) => s.message));
        }
      }
      async sleep(ms2, signal) {
        ms2 <= 0 || signal.aborted || await new Promise((resolve10) => {
          let timer = setTimeout(done, ms2);
          function done() {
            signal.removeEventListener("abort", done), clearTimeout(timer), resolve10();
          }
          signal.addEventListener("abort", done, { once: !0 });
        });
      }
      /** Returns 'truncated' when a priority-now steer cut a text step. */
      async runStep(step, messageId, blockIndex, signal) {
        let chunkDelay = this.runner.opts.chunkDelayMs ?? 5;
        switch (step.type) {
          case "text":
          case "thinking": {
            let chunks = Math.max(1, step.chunks ?? 1), size2 = Math.ceil(step.text.length / chunks), sent = "";
            for (let i = 0; i < chunks && !signal.aborted && !(step.type === "text" && this.nowRequested); i++) {
              let piece = step.text.slice(i * size2, (i + 1) * size2);
              piece && (sent += piece, this.emit({ kind: step.type === "text" ? "assistant.delta" : "thinking.delta", payload: { messageId, blockIndex, text: piece } }), await this.sleep(step.delayMs ?? chunkDelay, signal));
            }
            return sent && (step.type === "text" ? this.emit({ kind: "assistant.message", payload: { messageId, blockIndex, text: sent, model: this.model ?? this.runner.opts.defaultModel ?? "fake-model", parentToolUseId: null, engineRef: `${this.engineSessionId}:${this.history.length - 1}` } }) : this.emit({ kind: "thinking.message", payload: { messageId, blockIndex, text: sent, parentToolUseId: null } })), step.type === "text" && this.nowRequested ? "truncated" : "done";
          }
          case "tool":
            return await this.runTool(step, messageId, signal), "done";
          case "tasks":
            return this.emit({ kind: "tasks.updated", payload: { items: step.items, ...typeof step.tokens == "number" ? { tokens: step.tokens } : {} } }), "done";
          case "subagent": {
            let taskId = `fake-agent-${newUuid().slice(0, 8)}`, toolUseId = `toolu_fake_${newUuid().slice(0, 12)}`;
            this.emit({ kind: "tool.started", payload: { toolUseId, name: "Task", messageId, parentToolUseId: null } }), this.emit({ kind: "tool.input", payload: { toolUseId, name: "Task", input: { description: step.description }, parentToolUseId: null } }), this.emit({ kind: "subagent.started", payload: { taskId, toolUseId, description: step.description, subagentType: "general-purpose", background: step.background ?? !1, parentTaskId: null } }), this.emit({ kind: "subagent.output", payload: { taskId, summary: step.description, lastToolName: null, usage: { totalTokens: 10, toolUses: 0, durationMs: 0 } } });
            let agentAbort = new AbortController();
            step.background && this.bgAgents.set(taskId, agentAbort), await this.sleep(step.durationMs ?? 50, AbortSignal.any([signal, agentAbort.signal])), this.bgAgents.delete(taskId);
            let status2 = signal.aborted || agentAbort.signal.aborted ? "stopped" : step.status ?? "completed";
            return this.emit({ kind: "subagent.ended", payload: { taskId, status: status2, summary: step.summary ?? null, outputFile: null, usage: { totalTokens: 100, toolUses: 1, durationMs: step.durationMs ?? 50 } } }), this.emit({ kind: "tool.result", payload: { toolUseId, isError: status2 !== "completed", content: step.summary ?? "", truncated: !1, parentToolUseId: null } }), "done";
          }
          case "background": {
            let taskId = `fake-bg-${newUuid().slice(0, 8)}`, taskType = step.taskType ?? "shell";
            this.emit({ kind: "background.task", payload: { taskId, taskType, status: "running", description: step.description, toolUseId: null, outputFile: null } });
            let duration3 = step.durationMs ?? 50, timer = setTimeout(() => {
              this.bgTasks.delete(taskId), this.closed || this.emit({ kind: "background.task", payload: { taskId, taskType, status: step.status ?? "completed", description: step.description, toolUseId: null, outputFile: null } });
            }, duration3);
            return this.bgTasks.set(taskId, { timer, taskType, description: step.description }), "done";
          }
          case "compact":
            return this.emit({ kind: "context.compaction", payload: { phase: "started", trigger: step.trigger ?? "auto", preTokens: null, postTokens: null, error: null } }), await this.sleep(20, signal), this.emit({ kind: "context.compaction", payload: { phase: "completed", trigger: step.trigger ?? "auto", preTokens: step.preTokens ?? null, postTokens: step.postTokens ?? null, error: null } }), step.postTokens !== void 0 && (this.usedTokens = step.postTokens), "done";
          case "context":
            return this.usedTokens = step.usedTokens, this.emit({ kind: "context.usage", payload: { usedTokens: step.usedTokens, contextWindow: step.contextWindow, percent: Math.round(step.usedTokens / step.contextWindow * 1e3) / 10, categories: [], source: "engine_report" } }), "done";
          case "notification":
            return this.emit({ kind: "notification", payload: { level: step.level ?? "info", key: "fake", text: step.text, source: "engine" } }), "done";
          case "suggestion":
            return this.spec.promptSuggestions !== !1 && this.emit({ kind: "prompt.suggestion", payload: { text: step.text } }), "done";
          case "wait":
            return await this.sleep(step.ms, signal), "done";
        }
      }
      needsPermission(name40, input2) {
        if (ALWAYS_ASK_TOOLS.has(name40)) return "ask";
        if (name40.startsWith("mcp__fluxgate_collab__") || this.allowRules.some((rule) => ruleMatches2(rule, name40, primaryInput(name40, input2)))) return "allow";
        switch (this.permissionMode) {
          case "bypassPermissions":
            return "allow";
          case "plan":
            return READ_TOOLS2.has(name40) ? "allow" : "deny_plan";
          case "acceptEdits":
            return READ_TOOLS2.has(name40) || EDIT_TOOLS5.has(name40) ? "allow" : "ask";
          default:
            return READ_TOOLS2.has(name40) ? "allow" : "ask";
        }
      }
      async runTool(step, messageId, signal) {
        let toolUseId = `toolu_fake_${newUuid().replace(/-/g, "").slice(0, 16)}`;
        this.emit({ kind: "tool.started", payload: { toolUseId, name: step.name, messageId, parentToolUseId: null } }), this.emit({ kind: "tool.input", payload: { toolUseId, name: step.name, input: step.input, parentToolUseId: null } });
        let input2 = step.input, policy = toolPolicyDecision(this.spec.toolPolicy, step.name, step.input) ?? writeLeaseDecision(this.spec, step.name, step.input);
        if (policy) {
          this.emit({ kind: "tool.result", payload: { toolUseId, isError: !0, content: policy.reason, truncated: !1, parentToolUseId: null } });
          return;
        }
        let decision = this.needsPermission(step.name, step.input);
        if (decision === "deny_plan") {
          this.emit({ kind: "tool.result", payload: { toolUseId, isError: !0, content: "Plan mode is active: this tool was not run.", truncated: !1, parentToolUseId: null } });
          return;
        }
        if (decision === "ask") {
          let requestId = newUuid(), primary = primaryInput(step.name, step.input), suggestion = step.name === "Bash" && primary ? `Bash(${primary.split(/\s+/)[0]}:*)` : step.name, suggestions = this.runner.opts.suggestionsFor ? this.runner.opts.suggestionsFor(step.name, step.input) : [suggestion], modeWhenAsked = this.permissionMode, answer = await new Promise((resolve10) => {
            this.pending.set(requestId, { resolve: resolve10 }), this.emit({
              kind: "permission.requested",
              payload: {
                requestId,
                kind: step.name === "AskUserQuestion" ? "question" : step.name === "ExitPlanMode" ? "plan" : "tool",
                toolName: step.name,
                toolUseId,
                input: step.input,
                title: null,
                description: null,
                blockedPath: null,
                decisionReason: null,
                suggestions
              }
            });
          });
          if (!answer) {
            this.emit({ kind: "tool.result", payload: { toolUseId, isError: !0, content: "The request was cancelled.", truncated: !1, parentToolUseId: null } });
            return;
          }
          if (answer.decision === "deny") {
            this.emit({ kind: "tool.result", payload: { toolUseId, isError: !0, content: `The user denied this tool use. ${answer.message}`.trim(), truncated: !1, parentToolUseId: null } });
            return;
          }
          answer.scope === "always" && this.allowRules.push(...answer.rules), answer.updatedInput && (input2 = answer.updatedInput), step.name === "ExitPlanMode" && modeWhenAsked === "plan" && this.permissionMode === "plan" && (this.permissionMode = "default");
        }
        if (signal.aborted) return;
        if (step.durationMs && await this.sleep(step.durationMs, signal), signal.aborted) {
          this.emit({ kind: "tool.result", payload: { toolUseId, isError: !0, content: "Interrupted by user.", truncated: !1, parentToolUseId: null } });
          return;
        }
        let customHandler = this.runner.opts.toolHandler;
        if (customHandler) {
          let handled = await customHandler({ spec: this.spec, toolUseId, name: step.name, input: input2 });
          if (handled) {
            this.emit({ kind: "tool.result", payload: { toolUseId, isError: handled.isError ?? !1, content: handled.content, truncated: !1, parentToolUseId: null } });
            return;
          }
        }
        let { content, isError: isError3 } = this.executeTool(step, input2, toolUseId);
        this.emit({ kind: "tool.result", payload: { toolUseId, isError: isError3, content, truncated: !1, parentToolUseId: null } });
      }
      currentFakeTasks() {
        return this.todoOrder.map((id) => this.todoItems.get(id)).filter((t2) => !!t2).map((t2) => ({ ...t2 }));
      }
      /** Real file effects for Write / Edit / Read inside cwd; task tools emit tasks.updated; everything else is simulated. */
      executeTool(step, input2, toolUseId) {
        if (step.name === "TodoWrite" && Array.isArray(input2.todos)) {
          let items = input2.todos.map((raw2, i) => {
            let rec = raw2 && typeof raw2 == "object" ? raw2 : {};
            return {
              id: typeof rec.id == "string" && rec.id ? rec.id : String(i),
              content: String(rec.content ?? rec.subject ?? ""),
              activeForm: typeof rec.activeForm == "string" && rec.activeForm ? rec.activeForm : null,
              status: rec.status === "completed" ? "completed" : rec.status === "in_progress" ? "in_progress" : "pending"
            };
          });
          this.turnEndedSinceTask = !1, this.todoOrder = items.map((t2) => t2.id), this.todoItems.clear();
          for (let item of items) this.todoItems.set(item.id, { ...item });
          return this.emit({ kind: "tasks.updated", payload: { items, ...toolUseId ? { toolUseId } : {} } }), { content: step.result ?? "Todos have been modified successfully", isError: step.isError ?? !1 };
        }
        if (step.name === "TaskCreate") {
          let content = String(input2.subject ?? input2.content ?? input2.description ?? "").trim();
          if (content) {
            this.turnEndedSinceTask && this.todoOrder.length > 0 && this.todoOrder.every((id2) => this.todoItems.get(id2)?.status === "completed") && (this.todoOrder = [], this.todoItems.clear()), this.turnEndedSinceTask = !1;
            let id = String(++this.nextTaskSeq), status2 = input2.status === "completed" ? "completed" : input2.status === "in_progress" ? "in_progress" : "pending";
            return this.todoOrder.push(id), this.todoItems.set(id, {
              id,
              content,
              activeForm: typeof input2.activeForm == "string" && input2.activeForm ? input2.activeForm : null,
              status: status2
            }), this.emit({ kind: "tasks.updated", payload: { items: this.currentFakeTasks(), ...toolUseId ? { toolUseId } : {} } }), { content: step.result ?? `Task #${id} created`, isError: step.isError ?? !1 };
          }
        }
        if (step.name === "TaskUpdate") {
          let rawId = input2.taskId ?? input2.id, id = rawId != null ? String(rawId).replace(/^#/, "").trim() : "";
          if (id) {
            if (this.turnEndedSinceTask = !1, input2.status === "deleted") {
              let existed = this.todoItems.delete(id);
              return this.todoOrder = this.todoOrder.filter((x2) => x2 !== id), existed && this.emit({ kind: "tasks.updated", payload: { items: this.currentFakeTasks(), ...toolUseId ? { toolUseId } : {} } }), { content: step.result ?? `Task #${id} deleted`, isError: step.isError ?? !1 };
            }
            let item = this.todoItems.get(id);
            if (!item) {
              let num2 = Number(id);
              Number.isInteger(num2) && num2 > this.nextTaskSeq && (this.nextTaskSeq = num2), item = { id, content: typeof input2.subject == "string" && input2.subject.trim() ? input2.subject.trim() : `Task #${id}`, activeForm: null, status: "pending" }, this.todoOrder.push(id), this.todoItems.set(id, item);
            }
            return typeof input2.subject == "string" && input2.subject.trim() && (item.content = input2.subject.trim()), input2.activeForm !== void 0 && (item.activeForm = typeof input2.activeForm == "string" && input2.activeForm ? input2.activeForm : null), (input2.status === "pending" || input2.status === "in_progress" || input2.status === "completed") && (item.status = input2.status), this.emit({ kind: "tasks.updated", payload: { items: this.currentFakeTasks(), ...toolUseId ? { toolUseId } : {} } }), { content: step.result ?? `Task #${id} updated`, isError: step.isError ?? !1 };
          }
        }
        if (step.result !== void 0 && !["Write", "Edit", "Read"].includes(step.name))
          return { content: step.result, isError: step.isError ?? !1 };
        let fileArg = typeof input2.file_path == "string" ? input2.file_path : null;
        if (!["Write", "Edit", "Read"].includes(step.name) || !fileArg)
          return { content: step.result ?? `(fake) ${step.name} done`, isError: step.isError ?? !1 };
        let root2 = path62.resolve(this.spec.cwd), target = path62.resolve(root2, fileArg), rel = path62.relative(root2, target);
        if (rel.startsWith("..") || path62.isAbsolute(rel)) return { content: `Path is outside the working directory: ${fileArg}`, isError: !0 };
        try {
          if (step.name === "Write")
            return fs47.mkdirSync(path62.dirname(target), { recursive: !0 }), fs47.writeFileSync(target, String(input2.content ?? ""), "utf8"), { content: `File created successfully at: ${target}`, isError: !1 };
          if (step.name === "Edit") {
            let before2 = fs47.readFileSync(target, "utf8"), oldString = String(input2.old_string ?? "");
            return before2.includes(oldString) ? (fs47.writeFileSync(target, before2.replace(oldString, String(input2.new_string ?? "")), "utf8"), { content: `The file ${target} has been updated successfully.`, isError: !1 }) : { content: "String to replace not found in file.", isError: !0 };
          }
          return { content: fs47.readFileSync(target, "utf8"), isError: !1 };
        } catch (err) {
          return { content: String(err.message), isError: !0 };
        }
      }
      cancelPending(_reason) {
        for (let [requestId, p] of this.pending)
          this.pending.delete(requestId), this.emit({
            kind: "permission.resolved",
            payload: { requestId, decision: "cancelled", scope: null, resolvedBy: { clientId: null, kind: "system" }, resolvedAt: (/* @__PURE__ */ new Date()).toISOString(), reason: _reason, rules: [], message: null }
          }), p.resolve(null);
      }
      async interrupt() {
        !this.turnActive || !this.turnAbort || (this.turnAbort.abort(), this.cancelPending("interrupted"), this.steers.splice(0), await this.loop);
      }
      async setPermissionMode(mode) {
        if (mode === "auto") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "permission mode auto is unavailable");
        if (mode === "bypassPermissions" && !this.spec.allowBypassPermissions)
          throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "bypassPermissions is not enabled for this account", { hint: "allow_bypass_setting" });
        this.permissionMode = mode;
      }
      async setModel(model) {
        this.model = model;
      }
      async setEffort(effort) {
        this.effort = effort;
      }
      /** C4 (SESS-06): the fake engine takes the new folder list at once (fails when `failAddDirectories` is set). */
      async addDirectories(directories) {
        if (this.runner.failAddDirectories) throw new Error("fake engine did not confirm the folder change");
        this.spec.additionalDirectories = [...directories], this.runner.directoryUpdates.push({ sessionId: this.spec.sessionId, directories: [...directories] });
      }
      /** OB-D2: apply newly confirmed "Always allow" rules to this running fake session. */
      async addApprovalRules(rules) {
        if (typeof this.runner.failAddApprovalRules == "function" ? this.runner.failAddApprovalRules(this.spec.sessionId) : this.runner.failAddApprovalRules) throw new Error("fake engine failed to sync approval rules");
        let added = rules.map((r) => r.trim()).filter(Boolean);
        if (added.length !== 0) {
          for (let r of added)
            this.allowRules.includes(r) || this.allowRules.push(r);
          this.spec.allowRules = [...this.allowRules], this.runner.approvalRuleUpdates.push({ sessionId: this.spec.sessionId, rules: added });
        }
      }
      async respondPermission(requestId, response) {
        let p = this.pending.get(requestId);
        return p ? (this.pending.delete(requestId), p.resolve(response), !0) : !1;
      }
      /** PANEL-14: stop one background task / background subagent; the turn and other tasks go on. */
      async stopOneTask(taskId) {
        if (this.closed) return !1;
        let bg2 = this.bgTasks.get(taskId);
        if (bg2)
          return clearTimeout(bg2.timer), this.bgTasks.delete(taskId), this.emit({ kind: "background.task", payload: { taskId, taskType: bg2.taskType, status: "stopped", description: bg2.description, toolUseId: null, outputFile: null } }), !0;
        let agent = this.bgAgents.get(taskId);
        return agent && !agent.signal.aborted ? (agent.abort(), !0) : !1;
      }
      async requestContextUsage() {
        let window2 = this.runner.opts.contextWindow ?? 2e5;
        this.emit({
          kind: "context.usage",
          payload: {
            usedTokens: this.usedTokens,
            contextWindow: window2,
            percent: Math.round(this.usedTokens / window2 * 1e3) / 10,
            categories: [{ name: "System prompt", tokens: Math.min(this.usedTokens, 800) }, { name: "Messages", tokens: Math.max(0, this.usedTokens - 800) }],
            source: "engine_report"
          }
        });
      }
      async close() {
        if (!this.closed) {
          this.turnActive && this.turnAbort && (this.turnAbort.abort(), this.cancelPending("session_closed"), await this.loop), this.closed = !0, releaseWriteLeases(this.spec.sessionId), this.cancelPending("session_closed");
          for (let t2 of this.bgTasks.values()) clearTimeout(t2.timer);
          this.bgTasks.clear(), this.alive && (this.alive = !1, this.emit({ kind: "engine.exited", payload: { reason: "closed", exitCode: 0, signal: null } })), this.events.close();
        }
      }
      diagnostics() {
        return { pid: null, alive: this.alive, stderrTail: "" };
      }
      /** Test helper: effort currently applied. */
      get currentEffort() {
        return this.effort;
      }
    };

export { ALWAYS_ASK_TOOLS, EDIT_TOOLS5, FAKE_PLAN_TEXT, FakeRunner, FakeSession, READ_TOOLS2, demoScript, primaryInput };
