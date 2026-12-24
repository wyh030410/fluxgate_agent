// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { visibleHistory } from "../history";
import { isUuid, newUuid, nowIso } from "../contracts/common";
import { DEFAULT_ORCH_LIMITS, STARTED_SESSION_MODE_CEILING } from "../contracts/orchestrator";
import { WorkbenchError, toErrorBody } from "../errors";
import { renderEnvelope, renderReport, renderReportBody, renderTaskBrief } from "./envelope";
import { clampPermissionMode, decideInbound, isInboundPolicy, minMode, modeRank, permissionClass } from "./inbound";
import { StartScheduler } from "./scheduler";
import { collectEvidence, renderTranscript } from "./transcript";
import { clip4, sessionHref, stableUuid } from "./types";

function activityKey(s) {
  return s.updatedAt > (s.lastOpenedAt ?? "") ? s.updatedAt : s.lastOpenedAt ?? s.updatedAt;
}
let BUSY3, HUMAN_CLIENT_KINDS2, HOUR_MS, OrchestratorService;







    BUSY3 = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]), HUMAN_CLIENT_KINDS2 = /* @__PURE__ */ new Set(["desktop", "web", "remote"]), HOUR_MS = 3600 * 1e3;
    OrchestratorService = class {
      sessions;
      store;
      settingsOf;
      tokenConcurrency;
      drainDelayMs;
      limits;
      logger;
      watchers = /* @__PURE__ */ new Map();
      draining = /* @__PURE__ */ new Set();
      listeners = /* @__PURE__ */ new Set();
      scheduler;
      disposed = !1;
      /** W5-PROJECT-LEAD: roles, resolved state, start defaults, reports (attached by createOrchestrator). */
      leadService = null;
      startResolver = null;
      /** 0.6.0 (D4): cached catalog models per account for tool descriptions, updated on catalog refresh. */
      catalogModelsByAccount = /* @__PURE__ */ new Map();
      catalogListeners = /* @__PURE__ */ new Set();
      constructor(opts) {
        this.sessions = opts.sessions, this.store = opts.store, this.settingsOf = opts.settings ?? (() => ({})), this.tokenConcurrency = opts.tokenConcurrency ?? (() => null), this.drainDelayMs = opts.drainDelayMs ?? 10, this.limits = { ...DEFAULT_ORCH_LIMITS, ...opts.limits ?? {} }, this.logger = opts.logger ?? console, this.scheduler = new StartScheduler({
          capacity: (accountId) => this.capacity(accountId),
          busyCount: (accountId, launching) => {
            let busy = new Set(this.sessions.listSessions(accountId, { archived: !1, limit: 2e3 }).filter((s) => BUSY3.has(s.live.state)).map((s) => s.id)), n = busy.size;
            for (let taskId of launching) {
              let child = this.store.getProposal(accountId, taskId)?.childSessionId;
              (!child || !busy.has(child)) && n++;
            }
            return n;
          },
          launch: (accountId, taskId) => this.launch(accountId, taskId),
          pollMs: opts.pollMs,
          logger: this.logger
        });
      }
      /** Resume after a restart: queued deliveries are watched again, interrupted task starts continue. */
      init() {
        for (let m of this.store.listMessagesInStatus(["queued"]))
          this.watch(m.accountId, m.toSessionId), this.scheduleDrain(m.accountId, m.toSessionId);
        for (let p of this.store.listProposalsInStatus(["queued", "starting"]))
          this.store.updateProposal(p.accountId, p.id, { status: "queued" }), this.scheduler.enqueue(p.accountId, p.id);
      }
      dispose() {
        this.disposed = !0;
        for (let w of this.watchers.values()) w.unsubscribe();
        this.watchers.clear(), this.scheduler.dispose(), this.listeners.clear();
      }
      /** Change feed for transports (SSE later; C5 turns these into protocol events). */
      onChange(listener) {
        return this.listeners.add(listener), () => {
          this.listeners.delete(listener);
        };
      }
      /** W5-PROJECT-LEAD: attach the lead service (role-aware summaries, mark_resolved) and its start resolver. */
      attachLead(lead) {
        this.leadService = lead, this.startResolver = lead;
      }
      /** The attached lead service, or null (W5-ORCH alone). */
      get lead() {
        return this.leadService;
      }
      /** 0.6.0 (D4): update the cached catalog models for an account and notify live MCP tool bindings. */
      setCatalogModels(accountId, models) {
        let copy = models ? [...models] : null;
        this.catalogModelsByAccount.set(accountId, copy);
        for (let l2 of this.catalogListeners)
          try {
            l2(accountId, copy);
          } catch (err) {
            this.logger.warn("[workbench] catalog listener failed", err);
          }
      }
      /** 0.6.0 (D4): get the cached catalog models for an account (null = unknown / not loaded yet). */
      getCatalogModels(accountId) {
        return this.catalogModelsByAccount.get(accountId) ?? null;
      }
      /** 0.6.0 (D4): refresh and cache the catalog models for an account from SessionPort.listModels. */
      async refreshCatalogModels(accountId) {
        if (!this.sessions.listModels) return this.getCatalogModels(accountId);
        try {
          let models = await this.sessions.listModels(accountId);
          return this.setCatalogModels(accountId, models), models;
        } catch {
          return this.getCatalogModels(accountId);
        }
      }
      onCatalogModelsChange(listener) {
        return this.catalogListeners.add(listener), () => {
          this.catalogListeners.delete(listener);
        };
      }
      /** Publish a change from an attached domain service (lead roles / resolved state) on the same feed. */
      publishChange(change) {
        this.notify(change);
      }
      notify(change) {
        for (let l2 of this.listeners)
          try {
            l2(change);
          } catch (err) {
            this.logger.warn("[workbench] orchestrator listener failed", err);
          }
      }
      capacity(accountId) {
        let local = this.settingsOf(accountId).maxParallel ?? 4, token = this.tokenConcurrency(accountId);
        return Math.max(1, Math.min(local, token ?? Number.POSITIVE_INFINITY));
      }
      // ── session lookups (account-scoped) ──────────────────────────────────────
      /** `self`, `parent` (the session this one was started from) or a session id of the caller's account. */
      resolveRef(caller, ref) {
        let r = ref.trim();
        if (r === "self") return caller.sessionId;
        if (r === "parent") {
          let link = this.store.getLink(caller.accountId, caller.sessionId);
          if (!link) throw new WorkbenchError("SESSION_NOT_FOUND", "this session was not started from another session", { hint: "no_parent" });
          return link.parentSessionId;
        }
        if (!isUuid(r)) throw new WorkbenchError("INVALID_COMMAND", 'session_id must be a session id from list_sessions, "self" or "parent"');
        return r.toLowerCase();
      }
      /** The session or a clear "not found in this account" (deleted, or another account's: indistinguishable on purpose). */
      lookup(accountId, id) {
        try {
          return this.sessions.getSession(accountId, id);
        } catch (err) {
          throw err instanceof WorkbenchError && err.code === "SESSION_NOT_FOUND" ? new WorkbenchError("SESSION_NOT_FOUND", "no session with this id is accessible from this account (it may have been deleted)", { hint: "not_accessible" }) : err;
        }
      }
      other(caller, ref, what) {
        let id = this.resolveRef(caller, ref);
        if (id === caller.sessionId) throw new WorkbenchError("INVALID_COMMAND", `${what} works on other sessions, not the current one`, { hint: "self_target" });
        return this.lookup(caller.accountId, id);
      }
      summary(caller, s, projects) {
        let link = this.store.getLink(s.accountId, s.id), startedByCaller = caller !== null && link?.parentSessionId === caller.sessionId;
        return {
          id: s.id,
          title: s.title || "(untitled)",
          state: s.live.state,
          archived: s.archivedAt !== null,
          project: { id: s.projectId, title: projects.get(s.projectId) ?? null },
          branch: s.branch,
          worktree: s.worktreePath !== null,
          lastActiveAt: activityKey(s),
          href: sessionHref(s.id),
          startedBy: link?.parentSessionId ?? null,
          ...startedByCaller ? { permissionMode: s.permissionMode } : {},
          ...this.leadService ? (() => {
            let r = this.leadService.roleOf(s.accountId, s.id);
            return { role: r.role, resolved: r.resolved !== null };
          })() : {}
        };
      }
      projectTitles(accountId) {
        let list = this.sessions.listProjects?.(accountId) ?? [];
        return new Map(list.map((p) => [p.id, p.title]));
      }
      /**
       * ORCH-01: the account's other workbench sessions, most recently active first; default 20, no
       * archived ones unless asked; never the caller. Only sessions this app runs are in the store
       * (terminal CLI / IDE sessions are not), so none of those are listed.
       */
      listSessions(caller, opts = {}) {
        let limit = Math.max(1, Math.min(opts.limit ?? 20, 50)), filter9 = opts.query?.trim() ? { query: opts.query.trim() } : {}, rows = this.sessions.listSessions(caller.accountId, { archived: !1, limit: 2e3, ...filter9 });
        if (opts.includeArchived && (rows = rows.concat(this.sessions.listSessions(caller.accountId, { archived: !0, limit: 2e3, ...filter9 }))), rows = rows.filter((s) => s.id !== caller.sessionId && s.accountId === caller.accountId), opts.linked) {
          let family = this.family(caller);
          rows = rows.filter((s) => family.has(s.id));
        }
        rows.sort((a, b) => activityKey(b).localeCompare(activityKey(a)) || b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
        let projects = this.projectTitles(caller.accountId);
        return rows.slice(0, limit).map((s) => this.summary(caller, s, projects));
      }
      /** The caller's linked family: who started it, whom it started (and their children). */
      family(caller) {
        let out2 = /* @__PURE__ */ new Set(), parent = this.store.getLink(caller.accountId, caller.sessionId)?.parentSessionId;
        parent && out2.add(parent);
        let stack = [caller.sessionId];
        for (; stack.length > 0; ) {
          let id = stack.pop();
          for (let l2 of this.store.listChildren(caller.accountId, id))
            out2.has(l2.childSessionId) || (out2.add(l2.childSessionId), stack.push(l2.childSessionId));
        }
        return out2;
      }
      getSession(caller, ref) {
        let s = this.lookup(caller.accountId, this.resolveRef(caller, ref));
        return {
          ...this.summary(caller, s, this.projectTitles(caller.accountId)),
          ...s.id === caller.sessionId ? { permissionMode: s.permissionMode } : {},
          model: s.model,
          effort: s.effort,
          cwd: s.cwd,
          createdAt: s.createdAt,
          pendingApprovals: s.live.pendingApprovals.length
        };
      }
      /**
       * S-40: sessions a caller may read without the user: its own project, or its linked family (who
       * started it, whom it started). Another project's transcript (tool output, file contents) is not
       * handed to a model that may have read untrusted content; the user can open that session instead.
       */
      readScope(caller) {
        let me = this.lookup(caller.accountId, caller.sessionId), family = this.family(caller);
        return (s) => s.projectId === me.projectId || family.has(s.id);
      }
      /** ORCH-02: compact transcript of another session (its durable events; data, not instructions). */
      readSession(caller, ref, opts = {}) {
        let s = this.other(caller, ref, "read_session");
        if (!this.readScope(caller)(s))
          throw new WorkbenchError("FORBIDDEN", "that session belongs to another project; its conversation is not readable from here \u2014 ask the user to open it", { hint: "cross_project" });
        let events2 = visibleHistory(this.sessions.listEvents(caller.accountId, s.id, 0, 2e4)), limit = Math.max(1, Math.min(opts.limit ?? 40, 200)), t2 = renderTranscript(events2, { limit, beforeSeq: opts.beforeSeq ?? null });
        return { session: { id: s.id, title: s.title || "(untitled)", state: s.live.state, href: sessionHref(s.id) }, ...t2 };
      }
      /**
       * ORCH-02 "which session touched auth?": evidence from the sessions' own events (file changes,
       * commands, titles, messages) with links. Only the caller's account; the caller is skipped.
       */
      searchSessions(caller, query, opts = {}) {
        let q10 = query.trim();
        if (Array.from(q10).length < 2) throw new WorkbenchError("INVALID_COMMAND", "query needs at least 2 characters");
        let rows = this.sessions.listSessions(caller.accountId, { archived: !1, limit: 500 });
        opts.includeArchived && (rows = rows.concat(this.sessions.listSessions(caller.accountId, { archived: !0, limit: 500 }))), rows = rows.filter(this.readScope(caller));
        let hits = [];
        for (let s of rows) {
          if (s.id === caller.sessionId || s.accountId !== caller.accountId) continue;
          let events2 = visibleHistory(this.sessions.listEvents(caller.accountId, s.id, 0, 2e4)), r = collectEvidence(s.title, events2, q10);
          r.evidence.length !== 0 && hits.push({
            session: { id: s.id, title: s.title || "(untitled)", state: s.live.state, archived: s.archivedAt !== null, href: sessionHref(s.id), lastActiveAt: activityKey(s) },
            score: r.score,
            evidence: r.evidence
          });
        }
        return hits.sort((a, b) => b.score - a.score || b.session.lastActiveAt.localeCompare(a.session.lastActiveAt)), hits.slice(0, Math.max(1, Math.min(opts.limit ?? 10, 50)));
      }
      // ── cross-session messages (ORCH-03 / 04 / 06) ────────────────────────────
      /** Inbound control of a session: its own value, else the account default, else parity. */
      inboundPolicy(accountId, sessionId2) {
        let own = this.store.getInbound(accountId, sessionId2);
        if (own && isInboundPolicy(own)) return { policy: own, source: "session" };
        let acct = this.settingsOf(accountId).inboundDefault;
        return acct && isInboundPolicy(acct) ? { policy: acct, source: "account" } : { policy: "parity", source: "default" };
      }
      setInbound(accountId, sessionId2, policy) {
        if (this.lookup(accountId, sessionId2), policy !== null && !isInboundPolicy(policy)) throw new WorkbenchError("INVALID_COMMAND", "unknown inbound policy");
        return this.store.setInbound(accountId, sessionId2, policy), this.inboundPolicy(accountId, sessionId2);
      }
      /**
       * Send a message to another session of the same account. `toolUseId` (from the engine) makes
       * the id deterministic, so a retried tool call never delivers twice.
       */
      async sendMessage(caller, ref, body6, opts = {}) {
        let text9 = body6.replace(/\r\n/g, `
`);
        if (!text9.trim()) throw new WorkbenchError("INVALID_COMMAND", "message must not be empty");
        if (Array.from(text9).length > 2e4) throw new WorkbenchError("INVALID_COMMAND", `message is longer than ${2e4} characters`);
        let id = opts.toolUseId ? stableUuid(`msg:${caller.accountId}:${caller.sessionId}:${opts.toolUseId}`) : newUuid(), existing = this.store.findMessage(id);
        if (existing) {
          if (existing.accountId !== caller.accountId) throw new WorkbenchError("INVALID_COMMAND", "message id already used");
          return { messageId: existing.id, status: existing.status, reason: existing.reason, error: existing.error, duplicate: !0 };
        }
        let sender = this.lookup(caller.accountId, caller.sessionId), replyToId = null, targetId;
        if (opts.replyTo) {
          if (!isUuid(opts.replyTo)) throw new WorkbenchError("INVALID_COMMAND", "reply_to must be a message id");
          let original = this.store.getMessage(caller.accountId, opts.replyTo.toLowerCase());
          if (!original || original.toSessionId !== caller.sessionId || original.status !== "delivered")
            throw new WorkbenchError("INVALID_COMMAND", "reply_to must be a message this session received", { hint: "reply_unknown" });
          if (replyToId = original.id, targetId = original.fromSessionId, ref && ref.trim() && ref.trim() !== "parent" && this.resolveRef(caller, ref) !== targetId)
            throw new WorkbenchError("INVALID_COMMAND", "a reply goes to the session that sent the original message", { hint: "reply_target" });
        } else
          targetId = this.resolveRef(caller, ref);
        if (targetId === caller.sessionId) throw new WorkbenchError("INVALID_COMMAND", "a session cannot message itself", { hint: "self_target" });
        let target = this.lookup(caller.accountId, targetId), now5 = nowIso(), message = {
          id,
          accountId: caller.accountId,
          fromSessionId: sender.id,
          fromTitle: sender.title || "(untitled)",
          toSessionId: target.id,
          toTitle: target.title || "(untitled)",
          kind: replyToId ? "reply" : "message",
          replyToId,
          body: text9,
          status: "queued",
          reason: null,
          error: null,
          senderClass: permissionClass(sender.permissionMode),
          senderMode: sender.permissionMode,
          hop: this.chainHop(caller.accountId, sender.id) + 1,
          releasedByUser: !1,
          deliveredMessageId: null,
          report: null,
          createdAt: now5,
          updatedAt: now5,
          deliveredAt: null
        };
        return this.place(message, target);
      }
      /** Store a new message and deliver / queue / hold it (shared by messages and side reports). */
      async place(message, target) {
        let { accountId, id } = message;
        if (target.archivedAt !== null || target.live.state === "archived")
          return this.store.insertMessage({ ...message, status: "failed", reason: "target_archived" }), this.sendResult(this.publish(accountId, id), !1);
        let decision = this.judge(message, target);
        if (decision.action === "refuse")
          return this.store.insertMessage({ ...message, status: "refused", reason: decision.reason }), this.sendResult(this.publish(accountId, id), !1);
        if (decision.action === "hold")
          return this.store.insertMessage({ ...message, status: "held", reason: decision.reason }), this.watch(accountId, target.id), this.sendResult(this.publish(accountId, id), !1);
        this.store.insertMessage(message), this.watch(accountId, target.id);
        let ahead = this.store.listWaitingFor(accountId, target.id, ["queued"]);
        return ahead.length === 1 && ahead[0].id === id ? await this.tryDeliver(accountId, id, "fresh") : this.store.updateMessage(accountId, id, { reason: "target_busy" }), this.sendResult(this.publish(accountId, id), !1);
      }
      /**
       * W5-PROJECT-LEAD: a host-written report of a side session to its lead (kind `report`). Same
       * envelope, queue and loop limits as messages (S-23 hop / peer turns / hourly cap; over a limit =
       * held, i.e. automatic reports pause until the user acts). The S-04 order does not hold a report
       * back because its facts are written by the host; the side model's free text (excerpt, activity
       * detail) is only included when the order allows (renderReport at delivery). An older waiting
       * report of the same side is superseded. `dedupeKey` makes it at most once per trigger.
       */
      async sendReport(accountId, input2) {
        let id = stableUuid(`report:${accountId}:${input2.dedupeKey}`), existing = this.store.findMessage(id);
        if (existing) {
          if (existing.accountId !== accountId) throw new WorkbenchError("INVALID_COMMAND", "message id already used");
          return this.sendResult(existing, !0);
        }
        let sender = this.lookup(accountId, input2.fromSessionId), target = this.lookup(accountId, input2.toSessionId);
        for (let old of this.store.listWaitingReports(accountId, sender.id, target.id))
          this.store.updateMessage(accountId, old.id, { status: "discarded", reason: "superseded" }), this.publish(accountId, old.id);
        let now5 = nowIso(), message = {
          id,
          accountId,
          fromSessionId: sender.id,
          fromTitle: sender.title || "(untitled)",
          toSessionId: target.id,
          toTitle: target.title || "(untitled)",
          kind: "report",
          replyToId: null,
          body: renderReportBody(input2.report, !0),
          status: "queued",
          reason: null,
          error: null,
          senderClass: permissionClass(sender.permissionMode),
          senderMode: sender.permissionMode,
          hop: this.chainHop(accountId, sender.id) + 1,
          releasedByUser: !1,
          deliveredMessageId: null,
          report: input2.report,
          createdAt: now5,
          updatedAt: now5,
          deliveredAt: null
        };
        return this.place(message, target);
      }
      /** The newest report addressed to a lead (the rail shows a pause notice when it is held by a loop limit). */
      latestReportTo(accountId, leadSessionId) {
        return this.store.latestReportTo(accountId, leadSessionId);
      }
      /**
       * Whether a message may start a turn in `target` now (send time and again at delivery, S-04 / S-23).
       * The receiving user's Deliver is the explicit approval and skips every hold.
       */
      judge(m, target) {
        if (m.releasedByUser) return { action: "accept" };
        let sender = null;
        try {
          sender = this.sessions.getSession(m.accountId, m.fromSessionId);
        } catch {
          sender = null;
        }
        let senderMode = sender ? minMode(m.senderMode, sender.permissionMode) : m.senderMode, decision = decideInbound(this.inboundPolicy(m.accountId, target.id).policy, {
          // A report's facts are host-written: the order only decides whether its free text is included (reportFull).
          senderMode: m.kind === "report" ? target.permissionMode : senderMode,
          receiverMode: target.permissionMode,
          sameProject: sender !== null && sender.projectId === target.projectId
        });
        if (decision.action !== "accept") return decision;
        if (m.hop > this.limits.maxHop) return { action: "hold", reason: "hop_limit" };
        if (this.peerTurnsSinceHuman(m.accountId, target.id) >= this.limits.peerTurnsPerHumanMessage) return { action: "hold", reason: "peer_turn_limit" };
        let since = new Date(Date.now() - HOUR_MS).toISOString();
        return this.store.countAutoDeliveredSince(m.accountId, since) >= this.limits.autoDeliveriesPerHour ? { action: "hold", reason: "rate_limit" } : { action: "accept" };
      }
      /** Sent user messages of a session, newest first (S-23 bookkeeping). */
      sentUserMessagesNewestFirst(accountId, sessionId2) {
        let events2;
        try {
          events2 = this.sessions.listEvents(accountId, sessionId2, 0, 2e4);
        } catch {
          return [];
        }
        let out2 = [];
        for (let i = events2.length - 1; i >= 0; i--) {
          let e10 = events2[i];
          e10.kind === "message.user" && e10.payload.status === "sent" && out2.push(e10.payload);
        }
        return out2;
      }
      /** `message`: a cross-session delivery; `task`: a started session's brief; null: anything else. */
      orchClient(client) {
        if (client.kind !== "automation") return null;
        let id = client.clientId ?? "";
        return id.startsWith("orch:") ? { kind: "message", id: id.slice(5) } : id.startsWith("orch-task:") ? { kind: "task", id: id.slice(10) } : null;
      }
      /**
       * S-23: hop of the chain the session's current work belongs to. 0 when the user (or host automation
       * the user set up) wrote the last message; the delivered message's / brief's hop when the
       * orchestrator did. A message the session sends now gets this + 1.
       */
      chainHop(accountId, sessionId2) {
        for (let p of this.sentUserMessagesNewestFirst(accountId, sessionId2)) {
          let orch = this.orchClient(p.client);
          return orch ? orch.kind === "message" ? this.store.getMessage(accountId, orch.id)?.hop ?? this.limits.maxHop : this.store.getProposal(accountId, orch.id)?.hop ?? this.limits.maxHop : 0;
        }
        return 0;
      }
      /** S-23: turns started by other sessions (messages, briefs) since the user last wrote in this session. */
      peerTurnsSinceHuman(accountId, sessionId2) {
        let n = 0;
        for (let p of this.sentUserMessagesNewestFirst(accountId, sessionId2)) {
          if (HUMAN_CLIENT_KINDS2.has(p.client.kind)) break;
          p.delivery === "turn" && this.orchClient(p.client) && n++;
        }
        return n;
      }
      /**
       * For INTEG's runner origin mapping (contract request 4): the SDK `origin` of a user message the
       * orchestrator delivered, from its client id (`orch:<messageId>` / `orch-task:<taskId>`, client kind
       * automation); null for anything else (keep `{ kind: 'human' }` only for real user input).
       */
      peerOriginFor(accountId, client) {
        let ref = typeof client == "string" ? { clientId: client, kind: "automation" } : client, orch = this.orchClient(ref);
        if (!orch) return null;
        if (orch.kind === "message") {
          let m = this.store.getMessage(accountId, orch.id);
          return m ? { kind: "peer", from: m.fromSessionId, fromMode: m.senderClass, name: m.fromTitle, fromSession: m.fromSessionId } : null;
        }
        let p = this.store.getProposal(accountId, orch.id);
        if (!p) return null;
        let mode = "bypassPermissions", title2 = "Untitled session";
        try {
          let origin = this.sessions.getSession(accountId, p.originSessionId);
          mode = origin.permissionMode, title2 = origin.title || title2;
        } catch {
        }
        return { kind: "peer", from: p.originSessionId, fromMode: permissionClass(mode), name: title2, fromSession: p.originSessionId };
      }
      sendResult(m, duplicate) {
        return { messageId: m.id, status: m.status, reason: m.reason, error: m.error, duplicate };
      }
      /** Reload a message and tell listeners (both sessions' cards). */
      publish(accountId, id) {
        let m = this.store.getMessage(accountId, id);
        return this.notify({ kind: "crossSession.message", accountId, sessionIds: [m.fromSessionId, m.toSessionId], message: m }), m;
      }
      /** Status of a message the caller sent or received. */
      messageStatus(caller, id) {
        if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "message_id must be a message id");
        let m = this.store.getMessage(caller.accountId, id.toLowerCase());
        if (!m || m.fromSessionId !== caller.sessionId && m.toSessionId !== caller.sessionId)
          throw new WorkbenchError("INVALID_COMMAND", "no such message for this session", { hint: "message_unknown" });
        return this.view(m, m.fromSessionId === caller.sessionId ? "outbound" : "inbound");
      }
      view(m, direction) {
        let body6 = direction === "inbound" && m.status === "refused" ? "" : m.body;
        return { ...m, body: body6, direction, fromHref: sessionHref(m.fromSessionId), toHref: sessionHref(m.toSessionId) };
      }
      /** Messages a session sent and received (cards on both sides, ORCH-04). */
      listMessages(accountId, sessionId2) {
        return this.lookup(accountId, sessionId2), this.store.listMessagesOfSession(accountId, sessionId2).map((m) => this.view(m, m.toSessionId === sessionId2 ? "inbound" : "outbound"));
      }
      /** The receiving user delivers a held message, or a queued one now (e.g. after a stop). */
      async releaseMessage(accountId, id) {
        let m = this.store.getMessage(accountId, id);
        if (!m) throw new WorkbenchError("INVALID_COMMAND", "no such message", { hint: "message_unknown" });
        return m.status === "held" ? (this.store.updateMessage(accountId, id, { status: "queued", reason: null, releasedByUser: !0 }), this.watch(accountId, m.toSessionId), this.store.listWaitingFor(accountId, m.toSessionId, ["queued"])[0]?.id === id ? await this.tryDeliver(accountId, id, "manual") : this.store.updateMessage(accountId, id, { reason: "target_busy" })) : m.status === "queued" && (this.store.updateMessage(accountId, id, { releasedByUser: !0 }), await this.tryDeliver(accountId, id, "manual")), this.view(this.publish(accountId, id), "inbound");
      }
      /** The receiving user drops a held / queued message; the sender sees `discarded`. */
      discardMessage(accountId, id) {
        let m = this.store.getMessage(accountId, id);
        if (!m) throw new WorkbenchError("INVALID_COMMAND", "no such message", { hint: "message_unknown" });
        (m.status === "held" || m.status === "queued") && this.store.updateMessage(accountId, id, { status: "discarded", reason: "discarded_by_user" });
        let out2 = this.view(this.publish(accountId, id), "inbound");
        return this.scheduleDrain(accountId, m.toSessionId), out2;
      }
      /** Why the receiver cannot take a message right now, or null when it can. */
      blocker(view, w, mode) {
        return view.archivedAt !== null || view.live.state === "archived" ? "archived" : BUSY3.has(view.live.state) || view.live.pendingApprovals.length > 0 || w?.busyTurn || (w?.queueLength ?? 0) > 0 ? "target_busy" : mode === "manual" ? null : view.live.state === "error" || mode === "drain" && w?.pausedAfterStop ? "waiting_after_stop" : null;
      }
      /**
       * Deliver one queued message when the receiver can take it. The state check and the dispatch
       * run in the same tick (SessionService decides turn vs steer synchronously inside dispatch), so
       * a message is never pushed into a running turn by mistake.
       */
      async tryDeliver(accountId, id, mode) {
        let m = this.store.getMessage(accountId, id);
        if (!m || m.status !== "queued") return "failed";
        let view;
        try {
          view = this.sessions.getSession(accountId, m.toSessionId);
        } catch {
          return this.store.updateMessage(accountId, id, { status: "failed", reason: "target_missing" }), this.publish(accountId, id), "failed";
        }
        let block = this.blocker(view, this.watchers.get(m.toSessionId), mode);
        if (block === "archived")
          return this.store.updateMessage(accountId, id, { status: "failed", reason: "target_archived" }), this.publish(accountId, id), "failed";
        if (block)
          return m.reason !== block && (this.store.updateMessage(accountId, id, { reason: block }), this.publish(accountId, id)), "waiting";
        if (mode === "drain") {
          let d = this.judge(m, view);
          if (d.action !== "accept")
            return this.store.updateMessage(accountId, id, { status: d.action === "refuse" ? "refused" : "held", reason: d.reason }), this.publish(accountId, id), "held";
        }
        let text9 = m.kind === "report" && m.report ? renderReport({ ...m, report: m.report }, this.reportFull(m, view)) : renderEnvelope(m), result2 = await this.sessions.dispatch(accountId, {
          v: 1,
          commandId: stableUuid(`deliver:${m.id}`),
          clientId: `orch:${m.id}`,
          clientKind: "automation",
          type: "message.send",
          sessionId: m.toSessionId,
          text: text9,
          onBusy: "reject"
        });
        if (result2.ok) {
          let data = result2.data;
          this.store.updateMessage(accountId, id, { status: "delivered", reason: null, deliveredMessageId: data.messageId, deliveredAt: nowIso() });
        } else if (result2.error.code === "SESSION_BUSY")
          this.store.updateMessage(accountId, id, { reason: "target_busy" });
        else {
          let reason = result2.error.code === "SESSION_ARCHIVED" ? "target_archived" : result2.error.code === "SESSION_NOT_FOUND" ? "target_missing" : "delivery_error";
          this.store.updateMessage(accountId, id, { status: "failed", reason, error: reason === "delivery_error" ? result2.error : null });
        }
        let after2 = this.publish(accountId, id);
        return after2.status === "delivered" ? "delivered" : after2.status === "queued" ? "waiting" : "failed";
      }
      /**
       * Whether a report may carry the side model's free text:
       *   - the receiving user explicitly delivered it (`releasedByUser`),
       *   - OB-C2 (Issue 7b, DECISIONS 45): `m.kind === 'report'` and `sender` is a side/child session
       *     started by this lead session (`target`) itself, in the same project and same account, or
       *   - the receiver runs at or below the sender in the S-04 order (same project).
       */
      reportFull(m, target) {
        if (m.releasedByUser) return !0;
        let sender = null;
        try {
          sender = this.sessions.getSession(m.accountId, m.fromSessionId);
        } catch {
          return !1;
        }
        if (!sender.projectId || sender.projectId !== target.projectId || sender.accountId !== m.accountId || target.accountId !== m.accountId) return !1;
        if (m.kind === "report") {
          let startedByTarget = this.store.getLink(m.accountId, sender.id)?.parentSessionId === target.id || sender.startedBySessionId === target.id, isTargetParentOfSender = this.leadService ? this.leadService.parentOfChild(m.accountId, sender.id) === target.id : !0;
          if (startedByTarget && isTargetParentOfSender) return !0;
        }
        return modeRank(target.permissionMode) <= modeRank(minMode(m.senderMode, sender.permissionMode));
      }
      scheduleDrain(accountId, sessionId2) {
        if (this.disposed) return;
        setTimeout(() => {
          this.drain(accountId, sessionId2);
        }, this.drainDelayMs).unref?.();
      }
      /** One waiting message per normal turn end, in arrival order. */
      async drain(accountId, sessionId2) {
        if (!(this.disposed || this.draining.has(sessionId2))) {
          this.draining.add(sessionId2);
          try {
            for (let i = 0; i < 50; i++) {
              let next = this.store.listWaitingFor(accountId, sessionId2, ["queued"])[0];
              if (!next || await this.tryDeliver(accountId, next.id, "drain") !== "held") break;
            }
          } catch (err) {
            this.logger.warn("[workbench] cross-session delivery failed", err);
          } finally {
            this.draining.delete(sessionId2);
          }
        }
      }
      /** Follow a receiver / started session: turn ends release queued messages and start-queue slots. */
      watch(accountId, sessionId2) {
        if (this.disposed || this.watchers.has(sessionId2)) return;
        let queueLength = 0;
        try {
          let events2 = this.sessions.listEvents(accountId, sessionId2, 0, 2e4);
          for (let i = events2.length - 1; i >= 0; i--) {
            let e10 = events2[i];
            if (e10.kind === "queue.updated") {
              queueLength = e10.payload.items.length;
              break;
            }
          }
        } catch {
        }
        let w = { accountId, unsubscribe: () => {
        }, busyTurn: !1, pausedAfterStop: !1, queueLength };
        this.watchers.set(sessionId2, w);
        try {
          w.unsubscribe = this.sessions.subscribe(accountId, sessionId2, Number.MAX_SAFE_INTEGER, (e10) => this.onTargetEvent(w, sessionId2, e10));
        } catch {
          this.watchers.delete(sessionId2);
        }
      }
      onTargetEvent(w, sessionId2, e10) {
        switch (e10.kind) {
          case "session.deleted":
            w.unsubscribe(), this.watchers.delete(sessionId2), this.scheduler.pump(w.accountId);
            return;
          case "message.user":
            e10.payload.delivery === "turn" && (w.busyTurn = !0);
            return;
          case "turn.started":
            w.busyTurn = !0, w.pausedAfterStop = !1;
            return;
          case "turn.completed":
            if (w.busyTurn = !1, w.pausedAfterStop = e10.payload.stopReason === "interrupted" || e10.payload.stopReason === "error", this.scheduler.pump(w.accountId), !w.pausedAfterStop)
              this.scheduleDrain(w.accountId, sessionId2);
            else
              for (let m of this.store.listWaitingFor(w.accountId, sessionId2, ["queued"]))
                this.store.updateMessage(w.accountId, m.id, { reason: "waiting_after_stop" }), this.publish(w.accountId, m.id);
            return;
          case "queue.updated":
            w.queueLength = e10.payload.items.length, w.queueLength === 0 && this.scheduleDrain(w.accountId, sessionId2);
            return;
          case "session.state":
            if (e10.payload.state === "archived") {
              for (let m of this.store.listWaitingFor(w.accountId, sessionId2, ["queued", "held"]))
                this.store.updateMessage(w.accountId, m.id, { status: "failed", reason: "target_archived" }), this.publish(w.accountId, m.id);
              this.scheduler.pump(w.accountId);
            } else (e10.payload.state === "idle" || e10.payload.state === "error") && (this.scheduler.pump(w.accountId), e10.payload.state === "idle" && !w.pausedAfterStop && !w.busyTurn && this.scheduleDrain(w.accountId, sessionId2));
            return;
          case "session.renamed":
            return;
          default:
            return;
        }
      }
      // ── rename / archive (ORCH-05) ────────────────────────────────────────────
      /** Rename another session (or `self`). The engine asked the user first in prompting modes (tool not auto-allowed). */
      async renameSession(caller, ref, title2) {
        let s = this.lookup(caller.accountId, this.resolveRef(caller, ref)), clean3 = clip4(title2.replace(/\s+/g, " ").trim(), 200);
        if (!clean3) throw new WorkbenchError("INVALID_COMMAND", "title must not be empty");
        return await this.run(caller.accountId, { type: "session.rename", sessionId: s.id, title: clean3 }), { id: s.id, title: clean3 };
      }
      /**
       * Archive another session. Refused for the current session (it would cut its own turn), for a
       * session that is still working, and whenever the session service's beforeArchive guard refuses
       * (uncommitted worktree changes, WT-08).
       */
      async archiveSession(caller, ref) {
        let id = this.resolveRef(caller, ref);
        if (id === caller.sessionId) throw new WorkbenchError("INVALID_COMMAND", "a session cannot archive itself from inside a turn; ask the user to archive it", { hint: "self_target" });
        let s = this.lookup(caller.accountId, id);
        if (s.archivedAt !== null || s.live.state === "archived") return { id: s.id, title: s.title, archived: !0 };
        if (BUSY3.has(s.live.state) || s.live.pendingApprovals.length > 0)
          throw new WorkbenchError("SESSION_BUSY", "that session is still working; it was not archived", { hint: "target_working" });
        return await this.run(caller.accountId, { type: "session.archive", sessionId: s.id }), { id: s.id, title: s.title, archived: !0 };
      }
      /** Run a session command as the orchestrator; a refusal becomes a WorkbenchError with the session service's code. */
      async run(accountId, payload, commandId = newUuid(), client = { clientId: "orchestrator", clientKind: "automation" }) {
        let result2 = await this.sessions.dispatch(accountId, { v: 1, commandId, ...client, ...payload });
        if (!result2.ok) {
          let e10 = result2.error;
          throw new WorkbenchError(e10.code, e10.message, { detail: e10.detail, hint: e10.hint });
        }
        return result2.data;
      }
      // ── suggested tasks (ORCH-08 / 09 / 10) ───────────────────────────────────
      checkTask(t2) {
        let title2 = clip4(String(t2.title ?? "").replace(/\s+/g, " ").trim(), 80), prompt = String(t2.prompt ?? "").trim();
        if (!title2) throw new WorkbenchError("INVALID_COMMAND", "every task needs a title");
        if (!prompt) throw new WorkbenchError("INVALID_COMMAND", "every task needs a prompt (the brief for the new session)");
        if (Array.from(prompt).length > 2e4) throw new WorkbenchError("INVALID_COMMAND", `task prompt is longer than ${2e4} characters`);
        let background = t2.background ? clip4(String(t2.background).trim(), 2e4) : null;
        return { title: title2, prompt, background };
      }
      /** Suggest tasks as one card in the caller's transcript. Nothing runs until the user starts them. */
      proposeTasks(caller, tasks3, opts = {}) {
        if (!Array.isArray(tasks3) || tasks3.length === 0) throw new WorkbenchError("INVALID_COMMAND", "propose at least one task");
        if (tasks3.length > 10) throw new WorkbenchError("INVALID_COMMAND", `at most ${10} tasks per card`);
        let origin = this.lookup(caller.accountId, caller.sessionId), groupId = opts.toolUseId ? stableUuid(`group:${caller.accountId}:${caller.sessionId}:${opts.toolUseId}`) : newUuid(), existing = this.store.listGroup(caller.accountId, groupId);
        if (existing.length > 0) return existing.map((p) => this.proposalView(p));
        let checked = tasks3.map((t2) => this.checkTask(t2)), now5 = nowIso(), created3 = checked.map((t2, position) => this.store.insertProposal({
          id: newUuid(),
          accountId: caller.accountId,
          originSessionId: origin.id,
          groupId,
          position,
          ...t2,
          initiation: "suggested",
          status: "proposed",
          options: {},
          optionsSource: "inherit",
          hop: 0,
          childSessionId: null,
          error: null,
          notes: [],
          createdAt: now5,
          updatedAt: now5
        }));
        for (let p of created3) this.publishProposal(p);
        return created3.map((p) => this.proposalView(p));
      }
      /**
       * Start a session the user asked for in words (the engine showed the approval card in prompting
       * modes), or start a proposal of this session by id. Options from the model are clamped to the
       * caller's permission mode.
       */
      async startSession(caller, input2) {
        let origin = this.lookup(caller.accountId, caller.sessionId), by = { by: "model", hop: this.chainHop(caller.accountId, origin.id) + 1 };
        if (input2.proposalId) {
          if (!isUuid(input2.proposalId)) throw new WorkbenchError("INVALID_COMMAND", "proposal_id must be a task id from propose_tasks");
          let p2 = this.store.getProposal(caller.accountId, input2.proposalId.toLowerCase());
          if (!p2 || p2.originSessionId !== caller.sessionId) throw new WorkbenchError("INVALID_COMMAND", "no such task proposed by this session", { hint: "task_unknown" });
          return this.startResolver && input2.options && await this.startResolver.resolveStart(caller.accountId, origin, input2.options, "model"), this.startProposal(caller.accountId, p2.id, input2.options ? { options: input2.options, source: "model" } : null, by);
        }
        if (this.startResolver)
          await this.startResolver.resolveStart(caller.accountId, origin, input2.options ?? {}, input2.options ? "model" : "inherit");
        else if (input2.options?.model !== void 0 && input2.options?.model !== null && this.sessions.listModels) {
          let models = await this.refreshCatalogModels(caller.accountId);
          if (models) {
            let entry2 = models.find((m) => m.id === input2.options.model);
            if (!entry2 || !entry2.available) {
              let problem = entry2 ? entry2.reason || "model_unavailable" : "model_unknown", list = models.filter((m) => m.available).map((m) => `${m.id} (${m.label || m.id}, ${m.provider})`).join(", ") || "none";
              throw new WorkbenchError("MODEL_NOT_AVAILABLE", `Model "${input2.options.model}" is not available (${problem}). Available models: ${list}`, { detail: input2.options.model, hint: problem });
            }
          }
        }
        let id = input2.toolUseId ? stableUuid(`task:${caller.accountId}:${caller.sessionId}:${input2.toolUseId}`) : newUuid(), existing = this.store.getProposal(caller.accountId, id);
        if (existing) return this.proposalView(existing);
        let t2 = this.checkTask({ title: input2.title ?? "", prompt: input2.prompt ?? "", background: input2.background ?? null }), now5 = nowIso(), options4 = this.modelOptions(input2.options ?? {}, origin.permissionMode), p = this.store.insertProposal({
          id,
          accountId: caller.accountId,
          originSessionId: origin.id,
          groupId: id,
          position: 0,
          ...t2,
          initiation: "user_asked",
          status: "proposed",
          options: options4,
          optionsSource: input2.options ? "model" : "inherit",
          hop: by.hop,
          childSessionId: null,
          error: null,
          notes: [],
          createdAt: now5,
          updatedAt: now5
        });
        return this.publishProposal(p), this.startProposal(caller.accountId, p.id, null, by);
      }
      /** S-22: highest mode a started session gets without the user's own pick: min(origin, acceptEdits). */
      startCeiling(originMode) {
        return minMode(originMode, STARTED_SESSION_MODE_CEILING);
      }
      /** Model-chosen options: permission mode never above min(origin, acceptEdits) (S-22). */
      modelOptions(o, originMode) {
        let ceiling = this.startCeiling(originMode), out2 = {};
        return o.model !== void 0 && (out2.model = o.model), o.effort !== void 0 && (out2.effort = o.effort), o.worktree !== void 0 && (out2.worktree = o.worktree), o.permissionMode !== void 0 && (out2.permissionMode = clampPermissionMode(o.permissionMode, ceiling)), out2;
      }
      dismissTask(accountId, proposalId, caller) {
        let p = this.store.getProposal(accountId, proposalId);
        if (!p || caller && p.originSessionId !== caller.sessionId) throw new WorkbenchError("INVALID_COMMAND", "no such task", { hint: "task_unknown" });
        return p.status === "proposed" || p.status === "queued" || p.status === "failed" ? (this.scheduler.remove(accountId, p.id), this.proposalView(this.publishProposal(this.store.updateProposal(accountId, p.id, { status: "dismissed" })))) : this.proposalView(p);
      }
      /**
       * User clicked Start (with or without the Options panel). The user's own option choices are
       * not clamped (the user is the authority; the session service still checks policy and runner
       * capabilities); model-provided ones are.
       */
      async startProposal(accountId, proposalId, change, by = { by: "user" }) {
        let p = this.store.getProposal(accountId, proposalId);
        if (!p) throw new WorkbenchError("INVALID_COMMAND", "no such task", { hint: "task_unknown" });
        if (p.status !== "proposed" && p.status !== "failed") return this.proposalView(p);
        let origin = this.lookup(accountId, p.originSessionId);
        if (origin.archivedAt !== null) throw new WorkbenchError("SESSION_ARCHIVED", "the session that suggested this task is archived");
        let hop = by.by === "model" ? by.hop : 0;
        if (by.by === "model" && hop > this.limits.maxHop) return this.proposalView(p);
        if (change) {
          let options4 = change.source === "user" ? { ...change.options } : this.modelOptions(change.options, origin.permissionMode);
          this.store.updateProposal(accountId, p.id, { options: options4, optionsSource: change.source });
        }
        this.store.updateProposal(accountId, p.id, { status: "queued", error: null, hop });
        let placed = this.scheduler.enqueue(accountId, p.id), now5 = this.store.getProposal(accountId, p.id);
        return placed === "queued" && this.publishProposal(now5), this.proposalView(now5);
      }
      /** Start all: every startable task of the card gets its own session, none waits for another (only for the start queue). */
      async startAll(accountId, groupId, options4 = null) {
        let group2 = this.store.listGroup(accountId, groupId);
        if (group2.length === 0) throw new WorkbenchError("INVALID_COMMAND", "no such task card", { hint: "task_unknown" });
        for (let p of group2)
          (p.status === "proposed" || p.status === "failed") && await this.startProposal(accountId, p.id, options4 ? { options: options4, source: "user" } : null);
        return this.store.listGroup(accountId, groupId).map((p) => this.proposalView(p));
      }
      /** Do it here: the task goes to the origin session as one message from the user. */
      async doHere(accountId, proposalId, client) {
        let p = this.store.getProposal(accountId, proposalId);
        if (!p) throw new WorkbenchError("INVALID_COMMAND", "no such task", { hint: "task_unknown" });
        return p.status !== "proposed" && p.status !== "failed" ? this.proposalView(p) : (await this.run(accountId, { type: "message.send", sessionId: p.originSessionId, text: this.taskText(p) }, stableUuid(`here:${p.id}`), client), this.proposalView(this.publishProposal(this.store.updateProposal(accountId, p.id, { status: "done_here" }))));
      }
      taskText(p) {
        return p.background ? `${p.prompt}

Background:
${p.background}` : p.prompt;
      }
      /** Start queue callback: create the session in the origin's environment, link it, send the brief. */
      async launch(accountId, proposalId) {
        let p = this.store.getProposal(accountId, proposalId);
        if (!(!p || p.status !== "queued" && p.status !== "starting")) {
          this.publishProposal(this.store.updateProposal(accountId, p.id, { status: "starting" }));
          try {
            let origin = this.lookup(accountId, p.originSessionId), o = p.options, permissionMode = p.optionsSource === "user" && o.permissionMode ? o.permissionMode : clampPermissionMode(o.permissionMode, this.startCeiling(origin.permissionMode)), model = o.model !== void 0 ? o.model : origin.model, effort = o.effort !== void 0 ? o.effort : origin.effort;
            if (this.startResolver) {
              let r = await this.startResolver.resolveStart(accountId, origin, o, p.optionsSource);
              permissionMode = r.permissionMode, model = r.model, effort = r.effort, this.store.updateProposal(accountId, p.id, { notes: r.notes });
            }
            let childId = (await this.run(accountId, {
              type: "session.create",
              projectId: origin.projectId,
              title: p.title,
              permissionMode,
              startedBySessionId: origin.id,
              ...this.leadService || model != null ? { model: model ?? null } : {},
              ...this.leadService || effort != null ? { effort: effort ?? null } : {},
              ...o.worktree ? { worktree: { mode: o.worktree } } : this.leadService ? {} : { worktree: { mode: origin.worktreePath ? "auto" : "project_dir" } }
            }, stableUuid(`create:${p.id}`))).sessionId, link = this.store.addLink(accountId, { childSessionId: childId, parentSessionId: origin.id, proposalId: p.id });
            this.notify({ kind: "session.link", accountId, sessionIds: [origin.id, childId], link }), this.store.updateProposal(accountId, p.id, { childSessionId: childId }), this.watch(accountId, childId);
            let brief2 = renderTaskBrief({ taskId: p.id, fromSessionId: origin.id, fromTitle: origin.title, initiation: p.initiation, prompt: p.prompt, background: p.background });
            await this.run(accountId, { type: "message.send", sessionId: childId, text: brief2 }, stableUuid(`first:${p.id}`), { clientId: `orch-task:${p.id}`, clientKind: "automation" }), this.publishProposal(this.store.updateProposal(accountId, p.id, { status: "started", error: null }));
          } catch (err) {
            this.publishProposal(this.store.updateProposal(accountId, p.id, { status: "failed", error: toErrorBody(err) }));
          }
        }
      }
      publishProposal(p) {
        let sessionIds = [p.originSessionId, ...p.childSessionId ? [p.childSessionId] : []];
        return this.notify({ kind: "task.proposal", accountId: p.accountId, sessionIds, proposal: p }), p;
      }
      proposalView(p) {
        let child = null;
        if (p.childSessionId)
          try {
            let s = this.sessions.getSession(p.accountId, p.childSessionId);
            child = { id: s.id, title: s.title || p.title, state: s.live.state, href: sessionHref(s.id) };
          } catch {
            child = null;
          }
        return { ...p, queuePosition: p.status === "queued" ? this.scheduler.position(p.accountId, p.id) : null, child };
      }
      /**
       * Wait until a task left `starting` (started / failed / ...) or is waiting in the queue, at most
       * `timeoutMs`; the tool result can then name the new session (start_session "returns its id").
       */
      async settleStart(accountId, proposalId, timeoutMs = 15e3) {
        let settled = (p) => !p || p.status !== "starting", now5 = this.store.getProposal(accountId, proposalId);
        return settled(now5) ? this.proposalView(now5) : (await new Promise((resolve10) => {
          let timer = setTimeout(done, timeoutMs), off = this.onChange((c10) => {
            c10.kind === "task.proposal" && c10.proposal.id === proposalId && c10.proposal.status !== "starting" && done();
          });
          function done() {
            clearTimeout(timer), off(), resolve10();
          }
        }), this.proposalView(this.store.getProposal(accountId, proposalId)));
      }
      /** Cards of one session (its suggestions, with queue positions and the started sessions' states). */
      listTasks(accountId, originSessionId) {
        return this.lookup(accountId, originSessionId), this.store.listProposalsOfSession(accountId, originSessionId).map((p) => this.proposalView(p));
      }
      /** Sessions started from this one (sidebar children, ORCH-08). */
      listChildren(accountId, parentSessionId) {
        this.lookup(accountId, parentSessionId);
        let out2 = [];
        for (let l2 of this.store.listChildren(accountId, parentSessionId))
          try {
            let s = this.sessions.getSession(accountId, l2.childSessionId);
            out2.push({ ...l2, title: s.title, state: s.live.state, href: sessionHref(s.id) });
          } catch {
          }
        return out2;
      }
      /** Parent of a session, if it was started from another one. */
      parentOf(accountId, sessionId2) {
        return this.store.getLink(accountId, sessionId2);
      }
      /** Model / effort / mode a started session actually runs with (start_session result). */
      childConfig(accountId, sessionId2) {
        try {
          let s = this.sessions.getSession(accountId, sessionId2);
          return { model: s.model, effort: s.effort, permissionMode: s.permissionMode };
        } catch {
          return null;
        }
      }
    };

export { BUSY3, HOUR_MS, HUMAN_CLIENT_KINDS2, OrchestratorService, activityKey };
