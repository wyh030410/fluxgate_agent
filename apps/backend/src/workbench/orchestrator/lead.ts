// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isUuid, nowIso } from "../contracts/common";
import { REPORT_EXCERPT_MAX, RESOLVED_SUMMARY_MAX } from "../contracts/orchestrator";
import { EFFORT_LEVELS } from "../contracts/permissions";
import { WorkbenchError } from "../errors";
import { visibleHistory } from "../history";
import { sanitizeReportExcerpt } from "./envelope";
import { clampPermissionMode } from "./inbound";
import { deriveSideStatus, replyOfTurn } from "./lead-status";
import { clip4, sessionHref, stableUuid } from "./types";
import { checkPatch, checkPatchAgainstCatalog, resolveStartChoice, sideSessionMode } from "../projects/defaults";

let BUSY2, HUMAN_CLIENT_KINDS, ERROR_STOPS2, PAUSE_REASONS, ProjectLeadService;








    BUSY2 = /* @__PURE__ */ new Set(["starting", "running", "waiting_approval", "stopping"]), HUMAN_CLIENT_KINDS = /* @__PURE__ */ new Set(["desktop", "web", "remote"]), ERROR_STOPS2 = /* @__PURE__ */ new Set(["error", "max_tokens", "max_turns", "max_budget", "refusal"]), PAUSE_REASONS = /* @__PURE__ */ new Set(["hop_limit", "peer_turn_limit", "rate_limit"]), ProjectLeadService = class {
      projects;
      sessions;
      orch;
      orchStore;
      store;
      defaults;
      catalogOf;
      reportDelayMs;
      logger;
      offs = [];
      timers = /* @__PURE__ */ new Set();
      disposed = !1;
      constructor(opts) {
        this.projects = opts.projects, this.sessions = opts.sessions, this.orch = opts.orch, this.orchStore = opts.orchStore, this.store = opts.store, this.defaults = opts.defaults, this.reportDelayMs = opts.reportDelayMs ?? 20, this.logger = opts.logger ?? console;
        let baseCatalog = opts.catalog ?? (async (accountId) => ({
          models: await this.sessions.listModels?.(accountId) ?? null,
          runnerEfforts: this.sessions.capabilities?.().efforts ?? [...EFFORT_LEVELS]
        }));
        this.catalogOf = async (accountId) => {
          let view = await baseCatalog(accountId);
          return this.orch.setCatalogModels(accountId, view.models), view;
        };
      }
      /** Start following session events and orchestrator changes (after SessionService.recover()). */
      init() {
        this.sessions.subscribeAll && this.offs.push(this.sessions.subscribeAll((e10) => this.onEvent(e10))), this.offs.push(this.orch.onChange((c10) => this.onOrchChange(c10)));
        let maintenance = setInterval(() => {
          try {
            let projects = this.projects.store.connection.prepare("SELECT DISTINCT account_id,project_id FROM workbench_orchestrator_roles WHERE role='side'").all();
            for (let p of projects) this.resolveInactive(p.account_id, p.project_id);
            this.projects.retryDue().catch((e10) => this.logger.warn("[workbench] project continuation failed", e10));
          } catch (e10) {
            this.logger.warn("[workbench] project maintenance failed", e10);
          }
        }, 6e4);
        maintenance.unref(), this.offs.push(() => clearInterval(maintenance));
      }
      dispose() {
        this.disposed = !0;
        for (let off of this.offs.splice(0)) off();
        for (let t2 of this.timers) clearTimeout(t2);
        this.timers.clear();
      }
      // ── lookups ───────────────────────────────────────────────────────────────
      lookup(accountId, id) {
        try {
          return this.sessions.getSession(accountId, id);
        } catch (err) {
          throw err instanceof WorkbenchError && err.code === "SESSION_NOT_FOUND" ? new WorkbenchError("SESSION_NOT_FOUND", "no session with this id is accessible from this account (it may have been deleted)", { hint: "not_accessible" }) : err;
        }
      }
      tryLookup(accountId, id) {
        try {
          return this.sessions.getSession(accountId, id);
        } catch {
          return null;
        }
      }
      archived(s) {
        return s.archivedAt !== null || s.live.state === "archived";
      }
      /** Role of a session (no row = normal). */
      roleOf(accountId, sessionId2) {
        let r = this.store.getRole(accountId, sessionId2);
        return r ? { sessionId: sessionId2, role: r.role, leadSessionId: r.leadSessionId, resolved: r.resolved } : { sessionId: sessionId2, role: "normal", leadSessionId: null, resolved: null };
      }
      /**
       * OB3-C1: orchestrator parent session of a child / side session (read from lead roles + orchestrator
       * links with zero DB migration writes). Ordinary parent sessions stay `normal` and never become leads.
       */
      parentOfChild(accountId, sessionId2) {
        let r = this.store.getRole(accountId, sessionId2);
        if (r?.role === "lead") return null;
        if (r?.role === "side" && r.leadSessionId) return r.leadSessionId;
        let link = this.orchStore.getLink(accountId, sessionId2);
        if (!link || link.parentSessionId === sessionId2) return null;
        let child = this.tryLookup(accountId, sessionId2);
        if (!child) return null;
        let parent = this.tryLookup(accountId, link.parentSessionId);
        return parent && parent.projectId !== child.projectId ? null : link.parentSessionId;
      }
      /** Role & parent metadata for GET /sessions rows, marking child/side sessions whose parent was archived or deleted. */
      sessionSummaryRole(accountId, sessionId2) {
        let r = this.roleOf(accountId, sessionId2);
        if (r.role === "lead") return { role: "lead", leadSessionId: null, parentSessionId: null };
        if (r.role === "side") {
          let lead = r.leadSessionId ? this.tryLookup(accountId, r.leadSessionId) : null;
          return !lead || this.archived(lead) ? { role: "side", leadSessionId: r.leadSessionId, parentSessionId: r.leadSessionId, orphanSide: !0 } : { role: "side", leadSessionId: r.leadSessionId, parentSessionId: r.leadSessionId };
        }
        let parentId = this.parentOfChild(accountId, sessionId2);
        if (!parentId) return { role: "normal", leadSessionId: null, parentSessionId: null };
        let parent = this.tryLookup(accountId, parentId);
        return !parent || this.archived(parent) ? { role: "normal", leadSessionId: null, parentSessionId: parentId, orphanSide: !0 } : { role: "normal", leadSessionId: null, parentSessionId: parentId };
      }
      /** Enriched project summaries for the Projects page (OB-F1, account-scoped). */
      projectSummaries(accountId) {
        let store2 = this.projects.store;
        return store2.listProjects(accountId, { includeArchived: !0 }).filter((p) => !p.noFolder).map((p) => {
          let settings = store2.settings(accountId, p.id), leadId = this.leadOfProject(accountId, p.id), leadSession = leadId ? this.tryLookup(accountId, leadId) : null, validLeadId = leadSession ? leadSession.id : null, leadEnabled = validLeadId !== null || !!settings.goal?.trim() || !!settings.instructions?.trim(), sideRows = validLeadId ? this.store.sidesOf(accountId, validLeadId) : [], sideCount = 0, lastActiveAt = p.updatedAt;
          leadSession && leadSession.updatedAt > lastActiveAt && (lastActiveAt = leadSession.updatedAt);
          for (let r of sideRows) {
            let s = this.tryLookup(accountId, r.sessionId);
            !s || this.archived(s) || (sideCount++, s.updatedAt > lastActiveAt && (lastActiveAt = s.updatedAt));
          }
          return {
            id: p.id,
            title: p.title,
            rootPath: p.rootPath,
            icon: settings.icon,
            goal: settings.goal,
            paused: settings.paused,
            archived: !!p.archivedAt,
            leadSessionId: validLeadId,
            leadEnabled,
            sideCount,
            lastActiveAt
          };
        });
      }
      /** The project's lead session id (a live one preferred), or null. */
      leadOfProject(accountId, projectId) {
        let leads = this.store.leadsOf(accountId, projectId);
        return (leads.find((l2) => {
          let s = this.tryLookup(accountId, l2.sessionId);
          return s !== null && !this.archived(s);
        }) ?? leads[0])?.sessionId ?? null;
      }
      publish(change) {
        this.orch.publishChange(change);
      }
      projectChanged(accountId, projectId, action, leadId) {
        this.publish({ kind: "project.changed", accountId, projectId, action, sessionIds: leadId ? [leadId] : [] });
      }
      changed(rec, extra = []) {
        this.publish({ kind: "session.role_changed", accountId: rec.accountId, sessionIds: [rec.sessionId, ...rec.leadSessionId ? [rec.leadSessionId] : [], ...extra], role: rec });
      }
      // ── roles ─────────────────────────────────────────────────────────────────
      /**
       * Set or unset the project's lead (session menu 「设为主导 / 取消主导」). Setting a lead demotes the
       * previous lead of the project to normal (its side sessions stay attached to it).
       */
      setRole(accountId, sessionId2, role2, by = "user") {
        let s = this.lookup(accountId, sessionId2), before2 = this.roleOf(accountId, sessionId2);
        if (role2 === "lead") {
          if (this.archived(s)) throw new WorkbenchError("SESSION_ARCHIVED", "an archived session cannot lead the project");
          if (before2.role === "lead") return before2;
          let demoted = [], rec2 = this.store.transaction(() => {
            for (let other of this.store.leadsOf(accountId, s.projectId))
              other.sessionId !== sessionId2 && (demoted.push(this.store.putRole(accountId, { sessionId: other.sessionId, projectId: other.projectId, role: "normal", leadSessionId: null })), this.store.addLog(accountId, other.sessionId, "role_changed", by, { role: "normal", previous: "lead", leadSessionId: null }));
            let next = this.store.putRole(accountId, { sessionId: sessionId2, projectId: s.projectId, role: "lead", leadSessionId: null, resolved: null });
            return this.store.addLog(accountId, sessionId2, "role_changed", by, { role: "lead", previous: before2.role, leadSessionId: null }), next;
          });
          for (let d of demoted) this.changed(d);
          return this.changed(rec2, before2.leadSessionId ? [before2.leadSessionId] : []), this.roleOf(accountId, sessionId2);
        }
        if (before2.role === "normal") return before2;
        let rec = this.store.putRole(accountId, { sessionId: sessionId2, projectId: s.projectId, role: "normal", leadSessionId: null, resolved: null });
        return this.store.addLog(accountId, sessionId2, "role_changed", by, { role: "normal", previous: before2.role, leadSessionId: null }), this.changed(rec, before2.leadSessionId ? [before2.leadSessionId] : []), this.roleOf(accountId, sessionId2);
      }
      /** Attach a session to a lead as its side session (start_session / handed work). Leads and other leads' sides are left alone. */
      attachSide(accountId, sessionId2, leadId) {
        if (sessionId2 === leadId) return;
        let current = this.roleOf(accountId, sessionId2);
        if (current.role === "lead" || current.role === "side" && current.leadSessionId === leadId || current.role === "side" && current.leadSessionId && this.roleOf(accountId, current.leadSessionId).role === "lead")
          return;
        let s = this.tryLookup(accountId, sessionId2), lead = this.tryLookup(accountId, leadId);
        if (!s || !lead || s.projectId !== lead.projectId) return;
        let rec = this.store.putRole(accountId, { sessionId: sessionId2, projectId: s.projectId, role: "side", leadSessionId: leadId });
        this.store.addLog(accountId, sessionId2, "role_changed", "lead", { role: "side", previous: current.role, leadSessionId: leadId }), this.changed(rec);
      }
      // ── resolved / reopen ─────────────────────────────────────────────────────
      /** Mark a child / side session resolved (parent tool or user button). Not while it is still working. */
      markResolved(accountId, sessionId2, summary, by) {
        let s = this.lookup(accountId, sessionId2), role2 = this.roleOf(accountId, sessionId2), parentId = this.parentOfChild(accountId, sessionId2);
        if (!parentId) throw new WorkbenchError("INVALID_COMMAND", "only child or side sessions can be marked resolved", { hint: "not_side" });
        if (this.archived(s)) throw new WorkbenchError("SESSION_ARCHIVED", "that session is archived");
        if (BUSY2.has(s.live.state) || s.live.pendingApprovals.length > 0) throw new WorkbenchError("SESSION_BUSY", "that session is still working; it was not marked resolved", { hint: "target_working" });
        if (role2.resolved) return role2;
        let resolved = { at: nowIso(), by, summary: clip4(summary.replace(/\r\n/g, `
`).trim(), RESOLVED_SUMMARY_MAX) };
        this.projects.cancelRetry(accountId, sessionId2), this.store.getRole(accountId, sessionId2) ? this.store.setResolved(accountId, sessionId2, resolved) : this.store.putRole(accountId, { sessionId: sessionId2, projectId: s.projectId, role: "normal", leadSessionId: null, resolved });
        let entry2 = this.store.addLog(accountId, sessionId2, "resolved", by, { summary: resolved.summary });
        return this.publish({ kind: "session.resolved", accountId, sessionIds: [sessionId2, parentId], entry: entry2 }), this.roleOf(accountId, sessionId2);
      }
      /** mark_resolved from a parent/lead engine: only its own child/side sessions, same project. */
      markResolvedByLead(caller, ref, summary) {
        let id = ref.trim().toLowerCase();
        if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "session_id must be a session id of one of this session's child sessions");
        if (id === caller.sessionId) throw new WorkbenchError("INVALID_COMMAND", "mark_resolved works on child sessions, not the current one", { hint: "self_target" });
        let me = this.lookup(caller.accountId, caller.sessionId), target = this.lookup(caller.accountId, id);
        if (this.parentOfChild(caller.accountId, id) !== caller.sessionId)
          throw new WorkbenchError("FORBIDDEN", "that session is not a child session of this session", { hint: "not_your_side" });
        if (target.projectId !== me.projectId) throw new WorkbenchError("FORBIDDEN", "that session belongs to another project", { hint: "cross_project" });
        if (!summary.trim()) throw new WorkbenchError("INVALID_COMMAND", "summary must not be empty");
        return this.markResolved(caller.accountId, id, summary, "lead");
      }
      /** Clear the resolved mark (「重新唤起」 button, or a new message from the user / the parent). */
      reopen(accountId, sessionId2, by) {
        this.lookup(accountId, sessionId2);
        let role2 = this.roleOf(accountId, sessionId2);
        if (!role2.resolved) return role2;
        let parentId = this.parentOfChild(accountId, sessionId2);
        this.store.setResolved(accountId, sessionId2, null);
        let entry2 = this.store.addLog(accountId, sessionId2, "reopened", by, {});
        return this.publish({ kind: "session.reopened", accountId, sessionIds: [sessionId2, ...parentId ? [parentId] : []], entry: entry2 }), this.roleOf(accountId, sessionId2);
      }
      // ── reads for the rail ────────────────────────────────────────────────────
      resolveInactive(account2, projectId, now5 = Date.now()) {
        let p = this.projects.store.settings(account2, projectId);
        if (!(p.paused || p.archived))
          for (let { id } of this.projects.inactive(account2, projectId, p.lifecycleDays, now5)) {
            let s = this.lookup(account2, id);
            !BUSY2.has(s.live.state) && !s.live.pendingApprovals.length && !this.projects.store.providers.pullRequest?.(account2, id) && this.markResolved(account2, id, "", "host");
          }
      }
      /** Status of one session from its events (rail, reports). */
      statusOf(accountId, s, opts = {}) {
        let events2 = [];
        try {
          events2 = visibleHistory(this.sessions.listEvents(accountId, s.id, 0, 2e4));
        } catch {
          events2 = [];
        }
        return deriveSideStatus(events2, { state: s.live.state, pendingApprovals: s.live.pendingApprovals.length, resolved: this.roleOf(accountId, s.id).resolved, replyMax: opts.replyMax });
      }
      /** Child / side sessions of a parent session with their status; archived and deleted ones are left out. */
      sides(accountId, parentId) {
        let out2 = [], seen = /* @__PURE__ */ new Set(), candidates = [];
        for (let r of this.store.sidesOf(accountId, parentId))
          seen.add(r.sessionId), candidates.push({ sessionId: r.sessionId, updatedAt: r.updatedAt, resolved: r.resolved });
        for (let link of this.orchStore.listChildren(accountId, parentId)) {
          if (seen.has(link.childSessionId) || this.parentOfChild(accountId, link.childSessionId) !== parentId) continue;
          seen.add(link.childSessionId);
          let r = this.store.getRole(accountId, link.childSessionId);
          candidates.push({ sessionId: link.childSessionId, updatedAt: r?.updatedAt ?? link.createdAt, resolved: r?.resolved ?? null });
        }
        for (let c10 of candidates) {
          let s = this.tryLookup(accountId, c10.sessionId);
          if (!s || this.archived(s)) continue;
          let status2 = this.statusOf(accountId, s);
          out2.push({
            pullRequest: this.projects.store.providers.pullRequest?.(accountId, s.id) ?? null,
            inactive: Date.now() - Math.max(Date.parse(s.updatedAt), Date.parse(c10.updatedAt), Date.parse(status2.updatedAt ?? s.updatedAt)) >= 3 * 864e5 && !BUSY2.has(s.live.state),
            id: s.id,
            title: s.title || "",
            state: s.live.state,
            createdAt: s.createdAt,
            updatedAt: s.updatedAt,
            model: s.model,
            effort: s.effort,
            permissionMode: s.permissionMode,
            resolved: c10.resolved,
            status: status2,
            href: sessionHref(s.id)
          });
        }
        return out2;
      }
      /** Whether automatic reports to this parent are paused: its newest report is held by a loop limit (S-23). */
      reportsPaused(accountId, leadId) {
        let m = this.orch.latestReportTo(accountId, leadId);
        return !m || m.status !== "held" || !m.reason || !PAUSE_REASONS.has(m.reason) ? null : { reason: m.reason, messageId: m.id, at: m.createdAt };
      }
      info(accountId, sessionId2) {
        let s = this.lookup(accountId, sessionId2);
        this.resolveInactive(accountId, s.projectId);
        let role2 = this.roleOf(accountId, sessionId2), leadId = this.parentOfChild(accountId, sessionId2) ?? (role2.role === "lead" ? sessionId2 : this.leadOfProject(accountId, s.projectId)), lead = leadId ? this.tryLookup(accountId, leadId) : null;
        return {
          projectPaused: role2.role === "lead" || role2.role === "side" ? this.projects.store.settings(accountId, s.projectId).paused : !1,
          session: { id: s.id, title: s.title || "", projectId: s.projectId, role: role2.role, leadSessionId: role2.leadSessionId },
          lead: lead ? { id: lead.id, title: lead.title || "", href: sessionHref(lead.id) } : null,
          resolved: role2.resolved,
          sides: this.sides(accountId, sessionId2),
          log: this.store.listLog(accountId, sessionId2),
          reports: { enabled: this.defaults.get(accountId, s.projectId).reportToLead, paused: this.reportsPaused(accountId, sessionId2) }
        };
      }
      // ── project defaults ──────────────────────────────────────────────────────
      projectExists(accountId, projectId) {
        return !!this.projects.store.getProject(accountId, projectId);
      }
      getDefaults(accountId, projectId) {
        if (!this.projectExists(accountId, projectId)) throw new WorkbenchError("INVALID_COMMAND", "no such project", { hint: "project_unknown" });
        return { ...this.defaults.get(accountId, projectId), leadSessionId: this.leadOfProject(accountId, projectId) };
      }
      async initializeProject(accountId, projectId, goal, raw2) {
        let patch = checkPatch(raw2), catalog = await this.catalogOf(accountId);
        this.projects.store.connection.transaction(() => {
          checkPatchAgainstCatalog(catalog, this.defaults.get(accountId, projectId), patch), this.projects.store.update(accountId, projectId, { goal }), this.defaults.set(accountId, projectId, patch);
        })();
      }
      /** project.update_defaults: shape check, then the channel must offer explicit models / efforts. */
      async updateDefaults(accountId, projectId, raw2) {
        if (!this.projectExists(accountId, projectId)) throw new WorkbenchError("INVALID_COMMAND", "no such project", { hint: "project_unknown" });
        let patch = checkPatch(raw2);
        return (patch.lead || patch.side) && checkPatchAgainstCatalog(await this.catalogOf(accountId), this.defaults.get(accountId, projectId), patch), this.defaults.set(accountId, projectId, patch), this.projectChanged(accountId, projectId, "project.update_defaults", this.leadOfProject(accountId, projectId)), this.getDefaults(accountId, projectId);
      }
      // ── session starts (StartResolver for OrchestratorService.launch) ─────────
      async resolveStart(accountId, origin, options4, source) {
        this.projects.store.assertActive(accountId, origin.projectId);
        let defaults2 = this.defaults.get(accountId, origin.projectId), isLead = this.roleOf(accountId, origin.id).role === "lead", notes = [], permissionMode;
        if (source === "user" && options4.permissionMode) permissionMode = options4.permissionMode;
        else {
          let cap = sideSessionMode(origin.permissionMode, defaults2.permissionMode);
          permissionMode = clampPermissionMode(options4.permissionMode, cap), options4.permissionMode && permissionMode !== options4.permissionMode && notes.push({ field: "permissionMode", requested: options4.permissionMode, problem: "mode_capped", used: permissionMode });
        }
        let side2 = defaults2.side, fallback = isLead && (side2.model !== null || side2.effort !== null) ? { model: side2.model ?? origin.model, effort: side2.model !== null ? side2.effort : side2.effort ?? origin.effort } : { model: origin.model, effort: origin.effort };
        if (source === "user")
          return { model: options4.model !== void 0 ? options4.model ?? null : fallback.model, effort: options4.effort !== void 0 ? options4.effort ?? null : fallback.effort, permissionMode, notes };
        let requested = {};
        options4.model !== void 0 && (requested.model = options4.model), options4.effort !== void 0 && (requested.effort = options4.effort);
        let r = resolveStartChoice(await this.catalogOf(accountId), requested, fallback);
        for (let n of r.notes) notes.push({ field: n.field, requested: n.requested, problem: n.problem, used: n.used });
        return { model: r.model, effort: r.effort, permissionMode, notes };
      }
      // ── events ────────────────────────────────────────────────────────────────
      onEvent(e10) {
        if (!this.disposed)
          try {
            switch (e10.kind) {
              case "message.user":
                e10.payload.status === "sent" && (this.projects.cancelRetry(e10.accountId, e10.sessionId), this.maybeReopen(e10));
                return;
              case "turn.completed": {
                (e10.payload.errorCode === "RATE_LIMITED" || e10.payload.errorCode === "INSUFFICIENT_BALANCE" || e10.payload.errorCode === "SUBSCRIPTION_EXHAUSTED") && this.recordLimit(e10);
                let stop = e10.payload.stopReason;
                if (stop === "interrupted") return;
                this.scheduleReport(e10.accountId, e10.sessionId, ERROR_STOPS2.has(stop) ? "error" : "turn_done", `turn:${e10.turnId ?? e10.id}`, e10.turnId);
                return;
              }
              case "permission.requested":
                this.scheduleReport(e10.accountId, e10.sessionId, "needs_you", `perm:${e10.payload.requestId}`, null);
                return;
              case "error":
                (e10.payload.code === "RATE_LIMITED" || e10.payload.code === "INSUFFICIENT_BALANCE" || e10.payload.code === "SUBSCRIPTION_EXHAUSTED") && this.recordLimit(e10), e10.payload.scope !== "turn" && this.scheduleReport(e10.accountId, e10.sessionId, "error", `error:${e10.id}`, null);
                return;
              default:
                return;
            }
          } catch (err) {
            this.logger.warn("[workbench] project lead event handling failed", err);
          }
      }
      recordLimit(e10) {
        let role2 = this.store.getRole(e10.accountId, e10.sessionId);
        role2?.role === "side" && !role2.resolved && this.projects.limited(e10.accountId, role2.projectId, role2.sessionId, e10.id);
      }
      /** A new message to a resolved session reopens it (by the parent/lead when it came from its parent, by the user when typed). */
      maybeReopen(e10) {
        if (!this.store.getRole(e10.accountId, e10.sessionId)?.resolved) return;
        let parentId = this.parentOfChild(e10.accountId, e10.sessionId), client = e10.payload.client, by = "host";
        if (HUMAN_CLIENT_KINDS.has(client.kind)) by = "user";
        else if (client.kind === "automation" && (client.clientId ?? "").startsWith("orch:")) {
          let m = this.orchStore.getMessage(e10.accountId, (client.clientId ?? "").slice(5));
          by = m && parentId && m.fromSessionId === parentId ? "lead" : "host";
        }
        this.reopen(e10.accountId, e10.sessionId, by);
      }
      onOrchChange(c10) {
        if (!this.disposed)
          try {
            if (c10.kind === "session.link")
              this.roleOf(c10.accountId, c10.link.parentSessionId).role === "lead" && this.attachSide(c10.accountId, c10.link.childSessionId, c10.link.parentSessionId);
            else if (c10.kind === "crossSession.message") {
              let m = c10.message;
              m.kind === "message" && (m.status === "delivered" || m.status === "queued") && this.roleOf(c10.accountId, m.fromSessionId).role === "lead" && this.roleOf(c10.accountId, m.toSessionId).role === "normal" && this.attachSide(c10.accountId, m.toSessionId, m.fromSessionId);
            }
          } catch (err) {
            this.logger.warn("[workbench] project lead change handling failed", err);
          }
      }
      // ── reports ───────────────────────────────────────────────────────────────
      scheduleReport(accountId, sideId, trigger, key, turnId) {
        let parentId = this.parentOfChild(accountId, sideId);
        if (!parentId) return;
        let t2 = setTimeout(() => {
          this.timers.delete(t2), this.report(accountId, sideId, parentId, trigger, key, turnId).catch((err) => this.logger.warn("[workbench] side report failed", err));
        }, this.reportDelayMs);
        t2.unref?.(), this.timers.add(t2);
      }
      async report(accountId, sideId, leadId, trigger, key, turnId) {
        if (this.disposed) return;
        let side2 = this.tryLookup(accountId, sideId), lead = this.tryLookup(accountId, leadId);
        if (!side2 || !lead || this.archived(side2) || this.archived(lead) || this.parentOfChild(accountId, sideId) !== leadId) return;
        let p = this.projects.store.settings(accountId, side2.projectId);
        if (p.paused || p.archived || !(this.projects.store.sessionOptions(accountId, sideId)?.reportToLead ?? this.defaults.get(accountId, side2.projectId).reportToLead)) return;
        let events2 = [];
        try {
          events2 = visibleHistory(this.sessions.listEvents(accountId, sideId, 0, 2e4));
        } catch {
          return;
        }
        let openTurn = !1;
        for (let i = events2.length - 1; i >= 0; i--) {
          let k2 = events2[i].kind;
          if (k2 === "turn.started" || k2 === "turn.completed") {
            openTurn = k2 === "turn.started";
            break;
          }
        }
        let state2 = trigger !== "needs_you" && !openTurn && (side2.live.state === "running" || side2.live.state === "stopping") ? "idle" : side2.live.state, status2 = deriveSideStatus(events2, { state: state2, pendingApprovals: side2.live.pendingApprovals.length, resolved: this.roleOf(accountId, sideId).resolved, replyMax: REPORT_EXCERPT_MAX }), reply = trigger === "needs_you" ? null : replyOfTurn(events2, turnId), cleanExcerpt = reply ? sanitizeReportExcerpt(reply, REPORT_EXCERPT_MAX) : "", report = {
          sideSessionId: sideId,
          trigger,
          status: status2.status,
          tasks: status2.tasks,
          activeMs: status2.activeMs,
          excerpt: cleanExcerpt || null,
          activity: status2.activity,
          waitingFor: status2.waitingFor
        }, dedupeKey = `${sideId}:${key}`;
        this.store.claimReport(accountId, { sideSessionId: sideId, leadSessionId: leadId, triggerKey: dedupeKey, messageId: stableUuid(`report:${accountId}:${dedupeKey}`) }) && await this.orch.sendReport(accountId, { fromSessionId: sideId, toSessionId: leadId, report, dedupeKey });
      }
    };

export { BUSY2, ERROR_STOPS2, HUMAN_CLIENT_KINDS, PAUSE_REASONS, ProjectLeadService };
