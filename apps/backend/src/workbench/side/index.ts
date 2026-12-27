// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";
import { SIDE_OUTPUT_KINDS } from "../contracts/events";
import { engineDirectories } from "../contracts/runner";
import { WorkbenchError } from "../errors";
import { SAID_KINDS, newestOf, visibleHistory } from "../history";
import { engineSourceOf, forkOrigin, storedEvents } from "../rewind";
import { removeEngineFiles } from "../session-leftovers";

import { EventEmitter as EventEmitter8 } from "node:events";
function createSideQuestionService(deps) {
  return new SideQuestionService(deps);
}
function sideQuestionHandler(side2, store2) {
  return {
    async ask(accountId, main, cmd) {
      let sideId = cmd.sideId;
      if (sideId) {
        if (side2.mainOf(accountId, sideId) !== main.id) throw new WorkbenchError("SESSION_NOT_FOUND", "side question not found", { hint: "side_not_found" });
      } else {
        let at2 = cmd.atMessageId;
        if (!at2) {
          at2 = endOf(visibleHistory(storedEvents(store2, accountId, main.id, SAID_KINDS)));
        }
        if (!at2) throw new WorkbenchError("INVALID_COMMAND", "nothing to ask about yet", { hint: "empty_session" });
        sideId = (await side2.open(accountId, main.id, at2, cmd.title)).sideId;
      }
      try {
        let { messageId } = await side2.send(accountId, sideId, cmd.text);
        return { sideId, messageId };
      } catch (err) {
        throw err instanceof WorkbenchError ? err : new WorkbenchError("ENGINE_START_FAILED", "the side question could not start", { detail: String(err?.message ?? err).slice(0, 300), hint: "side_engine_failed" });
      }
    },
    close: (accountId, main, sideId) => side2.mainOf(accountId, sideId) === main.id ? side2.close(accountId, sideId, "user") : Promise.resolve(!1),
    closeForSession: (accountId, sessionId2) => side2.closeForSession(accountId, sessionId2)
  };
}
/** Where a side question about the whole conversation stands; a conversation that is only a summary has no message. */
function endOf(history) {
  let { messageId, summary } = newestOf(history);
  return messageId ?? summary?.payload.messageId ?? summary?.payload.resetId;
}
const GOAL_CLEAR_MS = 60_000;
let SIDE_APPROVAL_DENIED, SideQuestionService;




    SIDE_APPROVAL_DENIED = "This is a side question: actions that need approval are not available here. Answer from what you already know.", SideQuestionService = class {
      constructor(deps) {
        this.deps = deps;
      }
      deps;
      sessions = /* @__PURE__ */ new Map();
      /**
       * Open a side question at `atMessageId` in the main session.
       * Captures a snapshot of the main session context (READ-ONLY from store).
       * Returns sideId immediately; no runner is started yet (lazy start on first send).
       */
      async open(accountId, mainSessionId, atMessageId, title2) {
        let allEvents = visibleHistory(storedEvents(this.deps.store, accountId, mainSessionId)), cutIndex = allEvents.findIndex(
          (e10) => (e10.kind === "message.user" || e10.kind === "assistant.message") && e10.payload.messageId === atMessageId
        ), afterSummary = newestOf(allEvents).summary !== null && endOf(allEvents) === atMessageId;
        if (afterSummary) cutIndex = allEvents.length - 1;
        if (cutIndex < 0)
          throw new WorkbenchError("INVALID_COMMAND", "message not found in this session", { hint: "message_not_found" });
        let contextSnapshot = allEvents.slice(0, cutIndex + 1), mainRecord = this.deps.store.getSession(accountId, mainSessionId), runnerMeta = null;
        if (mainRecord) {
          let cut3 = allEvents[cutIndex], atEngineRef = afterSummary ? engineSourceOf(this.deps.store, mainRecord)?.atEngineRef : cut3.kind === "assistant.message" ? cut3.payload.engineRef : cut3.payload.messageId;
          runnerMeta = {
            cwd: mainRecord.cwd,
            projectId: mainRecord.projectId ?? null,
            model: mainRecord.model,
            agent: mainRecord.agent ?? null,
            effort: mainRecord.effort,
            permissionMode: mainRecord.permissionMode,
            authMode: mainRecord.authMode,
            runnerKind: mainRecord.runnerKind,
            additionalDirectories: [...mainRecord.additionalDirectories],
            promptAppend: mainRecord.promptAppend,
            engineSessionId: newUuid(),
            // fresh engine session for the side question
            fromEngineSessionId: forkOrigin(this.deps.store, mainRecord),
            atEngineRef: atEngineRef ?? null
          };
        }
        let sideId = newUuid(), session = {
          sideId,
          accountId,
          mainSessionId,
          atMessageId,
          title: title2?.trim() || "\u4FA7\u95EE",
          state: "idle",
          seq: 0,
          events: [],
          contextSnapshot,
          runnerMeta,
          runner: null,
          pumpPromise: null,
          starting: null,
          emitter: new EventEmitter8()
        };
        return this.sessions.set(sideId, session), this.emit(session, "side.created", {
          mainSessionId,
          atMessageId,
          title: session.title
        }), { sideId, snapshotSize: contextSnapshot.length };
      }
      /**
       * Send a user message to the side question.
       * Starts the runner lazily on the first send.
       */
      async send(accountId, sideId, text9) {
        let session = this.getSession(accountId, sideId);
        if (session.state === "closed") throw new Error(`side session ${sideId} is already closed`);
        this.assertOpen(session);
        // "Ask before switching models" was changed since the engine started: the next answer comes from one that knows it.
        session.runner && !session.starting && (session.state !== "idle" || session.askSwitch === this.askSwitch(accountId)) || await (session.starting ??= this.startRunner(session).finally(() => {
          session.starting = null;
        })), this.assertOpen(session), this.setState(session, "running");
        let messageId = newUuid(), msg = {
          messageId,
          blocks: [{ type: "text", text: text9 }]
        };
        return this.publishContract(session, "side.message", { sideId: session.sideId, messageId, text: text9 }), await session.runner.send(msg), { messageId };
      }
      /**
       * Close the side question and discard all in-memory data.
       * After close(), the sideId is no longer valid (SESS-15).
       */
      async close(accountId, sideId, reason = "user") {
        let session = this.sessions.get(sideId);
        if (!session || session.accountId !== accountId) return !1;
        return session.closing ??= this.stop(session).then(() => (this.emit(session, "side.closed", { reason }), session.state = "closed", this.sessions.delete(sideId), !0));
      }
      /** Ends the engine, also one that is still starting, and then removes its copy of the main conversation: nobody can go back to it. */
      async stop(session) {
        let end = async () => {
          let rs = session.runner;
          rs && (await rs.interrupt().catch(() => {
          }), await rs.close().catch(() => {
          }));
        };
        await end(), session.starting && (await session.starting.catch(() => {
        }), await end()), session.runner = null, await session.pumpPromise?.catch(() => {
        }), session.pumpPromise = null;
        let { accountId, sideId, runnerMeta } = session;
        if (!session.engineStarted) return;
        let row = { id: sideId, ownerId: accountId, parentIds: [], runnerKind: runnerMeta.runnerKind || this.deps.defaultRunnerKind, engineIds: [runnerMeta.engineSessionId] };
        try {
          this.deps.store.noteDeletedSession(row);
        } catch {
        }
        await removeEngineFiles({ store: this.deps.store, auth: this.deps.auth, logger: console, elsewhere: this.deps.engineFilesElsewhere }, row);
      }
      /** C3: the main session was archived — its side questions end (`main_archived`). */
      async closeForSession(accountId, mainSessionId) {
        let ids2 = [...this.sessions.values()].filter((s) => s.accountId === accountId && s.mainSessionId === mainSessionId).map((s) => s.sideId);
        await Promise.all(ids2.map((id) => this.close(accountId, id, "main_archived")));
      }
      /** A side question of this session is being answered. */
      isAsking(accountId, mainSessionId) {
        return [...this.sessions.values()].some((s) => s.accountId === accountId && s.mainSessionId === mainSessionId && s.state === "running");
      }
      /** Main session a side question belongs to (null = unknown / closed / other account). */
      mainOf(accountId, sideId) {
        let s = this.sessions.get(sideId);
        return s && s.accountId === accountId && s.state !== "closed" ? s.mainSessionId : null;
      }
      /**
       * Subscribe to events from a side session.
       * Replays all events emitted so far, then notifies on new ones.
       * Returns an unsubscribe function.
       */
      subscribe(accountId, sideId, callback) {
        let session = this.getSession(accountId, sideId);
        for (let e10 of session.events) callback(e10);
        let handler = (e10) => callback(e10);
        return session.emitter.on("event", handler), () => {
          session.emitter.off("event", handler);
        };
      }
      /**
       * List currently open side sessions for an account.
       * Only the sideId, mainSessionId, title, and state are returned (no text — SESS-15).
       */
      listOpen(accountId) {
        let out2 = [];
        for (let s of this.sessions.values())
          s.accountId === accountId && s.state !== "closed" && out2.push({ sideId: s.sideId, mainSessionId: s.mainSessionId, title: s.title, state: s.state, snapshotSize: s.contextSnapshot.length });
        return out2;
      }
      /**
       * Shut down the service: interrupt all runners and discard all in-memory data.
       * Called at app exit (SESS-15: data is not recoverable after app close).
       */
      async shutdown() {
        let all = [...this.sessions.values()];
        for (let s of all) s.closing || this.publishContract(s, "side.closed", { sideId: s.sideId, reason: "app_exit" });
        this.sessions.clear(), await Promise.all(all.map((s) => s.closing ??= this.stop(s)));
      }
      // ---------------------------------------------------------------------------
      // Private helpers
      // ---------------------------------------------------------------------------
      assertOpen(session) {
        if (session.closing) throw new WorkbenchError("SESSION_NOT_FOUND", "side question not found", { hint: "side_not_found" });
      }
      getSession(accountId, sideId) {
        let session = this.sessions.get(sideId);
        if (!session) throw new Error(`side session not found: ${sideId}`);
        if (session.accountId !== accountId) throw new Error(`side session not found: ${sideId}`);
        return session;
      }
      setState(session, state2) {
        if (session.state === state2) return;
        let previous = session.state;
        session.state = state2, this.emit(session, "side.state", { state: state2, previous });
      }
      /** Emit a SideEvent in memory. Never touches the DB. */
      emit(session, kind, payload) {
        session.seq += 1;
        let event = {
          kind,
          sideId: session.sideId,
          seq: session.seq,
          ts: nowIso(),
          payload
        };
        if (session.events.push(event), session.emitter.emit("event", event), kind === "side.created") {
          let p = payload;
          this.publishContract(session, "side.created", { sideId: session.sideId, atMessageId: p.atMessageId, title: p.title.slice(0, 200) || "\u4FA7\u95EE" });
        } else if (kind === "side.state") {
          let p = payload;
          this.publishContract(session, "side.state", { sideId: session.sideId, state: p.state, previous: p.previous });
        } else if (kind === "side.closed")
          this.publishContract(session, "side.closed", { sideId: session.sideId, reason: payload.reason });
        else if (kind.startsWith("side.runner.")) {
          let inner = kind.slice(12);
          SIDE_OUTPUT_KINDS.includes(inner) && this.publishContract(session, "side.output", { sideId: session.sideId, kind: inner, payload });
        }
      }
      publishContract(session, kind, payload) {
        if (this.deps.publish)
          try {
            this.deps.publish(session.accountId, session.mainSessionId, kind, payload);
          } catch {
          }
      }
      askSwitch(accountId) {
        return this.deps.askBeforeModelSwitch?.(accountId) === !0;
      }
      /** Start a runner session for the side question (lazy, called on first send, and again after a change of the setting). */
      async startRunner(session) {
        if (session.runner) {
          let old = session.runner;
          session.runner = null, await old.close().catch(() => {
          }), await session.pumpPromise?.catch(() => {
          }), session.pumpPromise = null;
        }
        let askBeforeModelSwitch = this.askSwitch(session.accountId);
        let meta3 = session.runnerMeta;
        if (!meta3) throw new Error("side session has no runner metadata (main session record not found)");
        let kind = meta3.runnerKind || this.deps.defaultRunnerKind, runner = this.deps.runners[kind];
        // The engine on an SSH machine is only started for sessions with records.
        if (!runner || kind === "ssh") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `runner ${kind} not available`, { hint: "side_unavailable" });
        let auth = await this.deps.auth.resolve(meta3.authMode, {
          accountId: session.accountId,
          model: meta3.model
        }), engineSession = session.asked ? { mode: "resume", engineSessionId: meta3.engineSessionId } : meta3.fromEngineSessionId ? { mode: "fork", engineSessionId: meta3.engineSessionId, fromEngineSessionId: meta3.fromEngineSessionId, atEngineRef: meta3.atEngineRef } : { mode: "new", engineSessionId: meta3.engineSessionId }, spec = {
          sessionId: session.sideId,
          accountId: session.accountId,
          cwd: meta3.cwd,
          additionalDirectories: engineDirectories(meta3.cwd, meta3.additionalDirectories, this.deps.platform).slice(1),
          model: meta3.model,
          ...meta3.agent ? { agent: meta3.agent } : {},
          effort: meta3.effort,
          // Side questions never ask: manual mode, no saved rules, every approval request is refused below.
          permissionMode: "default",
          allowBypassPermissions: !1,
          auth,
          // Same system prompt as the main session (forked transcript, warm prompt cache).
          promptAppend: meta3.promptAppend,
          allowRules: [],
          projectId: meta3.projectId,
          engineSession,
          promptSuggestions: !1,
          askBeforeModelSwitch,
          // The memory of the chat it was asked in.
          autoMemoryDirectory: this.deps.memoryDirectory?.(session.accountId, session.mainSessionId, runner.kind, auth.configDir)
        };
        this.assertOpen(session), session.engineStarted = !0;
        let rs = await runner.start(spec), events = rs.events[Symbol.asyncIterator]();
        session.runner = rs, session.askSwitch = askBeforeModelSwitch;
        try {
          this.assertOpen(session), engineSession.mode === "fork" && await this.dropGoal(session, rs, events);
        } catch (err) {
          throw session.runner = null, await rs.close().catch(() => {
          }), err;
        }
        session.pumpPromise = this.pumpRunner(session, rs, events);
      }
      /** The copy may have a /goal open, also one that was met or cleared after its last message or came with a conversation from the terminal, and the engine would work towards it. The command makes no model call, with or without a goal. */
      async dropGoal(session, rs, events) {
        let timer, late = new Promise((_resolve, reject) => {
          timer = setTimeout(() => reject(new WorkbenchError("ENGINE_START_FAILED", "the side question could not start", { hint: "side_engine_failed" })), GOAL_CLEAR_MS);
        });
        try {
          await rs.send({ messageId: newUuid(), blocks: [{ type: "text", text: "/goal clear" }] });
          for (;;) {
            let { done, value: event } = await Promise.race([events.next(), late]);
            if (done || event.kind === "engine.exited") throw new WorkbenchError("ENGINE_START_FAILED", "the side question could not start", { hint: "side_engine_failed" });
            if (event.kind === "turn.completed") return;
            /^(engine|mcp)\.|^notification$/.test(event.kind) && this.emit(session, `side.runner.${event.kind}`, event.payload);
          }
        } finally {
          clearTimeout(timer);
        }
      }
      /** The model declined and the user wants to be asked before another one answers; nobody can be asked here, so it is said. */
      noteDeclined(session, { input }) {
        input?.mode === "model_switch" && this.emit(session, "side.runner.notification", { level: "warning", key: "refusal_no_fallback", text: "", source: "host", params: { from: input.from } });
      }
      /** Drain runner events into in-memory SideEvents. */
      async pumpRunner(session, rs, events) {
        try {
          for await (let event of { [Symbol.asyncIterator]: () => events }) {
            if (session.state === "closed") break;
            this.emit(session, `side.runner.${event.kind}`, event.payload), event.kind === "permission.requested" && this.noteDeclined(session, event.payload), event.kind === "permission.requested" && rs.respondPermission(event.payload.requestId, { decision: "deny", message: SIDE_APPROVAL_DENIED }).catch(() => !1), event.kind === "assistant.message" && (session.asked = !0), event.kind === "turn.started" ? session.state !== "running" && this.setState(session, "running") : (event.kind === "turn.completed" || event.kind === "engine.exited") && session.state === "running" && this.setState(session, "idle");
          }
        } catch {
        }
      }
    };

export { SIDE_APPROVAL_DENIED, SideQuestionService, createSideQuestionService, sideQuestionHandler };
