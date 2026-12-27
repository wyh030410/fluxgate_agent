// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { childProcessEnv } from "../env";
import { WorkbenchError } from "../errors";
import { stableUuid } from "../orchestrator/types";
import { projectUsage, sessionOutputs } from "./activity";

import { spawn as spawn2 } from "node:child_process";
import path29 from "node:path";
import { randomUUID as randomUUID14 } from "node:crypto";
let DAY, ProjectOperations;




    DAY = 864e5, ProjectOperations = class {
      constructor(store2, sessions) {
        this.store = store2;
        this.sessions = sessions;
      }
      store;
      sessions;
      pending = /* @__PURE__ */ new Map();
      async command(account2, type, fields, commandId = randomUUID14()) {
        let result2 = await this.sessions.dispatch(account2, { v: 1, commandId, clientKind: "automation", clientId: "project-service", type, ...fields });
        if (!result2.ok) throw new WorkbenchError(result2.error.code, result2.error.message, { hint: result2.error.hint });
      }
      async reveal(account2, id) {
        let dir = path29.resolve(this.store.project(account2, id).rootPath), command = process.platform === "win32" ? "explorer.exe" : process.platform === "darwin" ? "open" : "xdg-open";
        await new Promise((resolve10, reject3) => {
          let child = spawn2(command, [dir], { windowsHide: !0, shell: !1, stdio: "ignore", env: childProcessEnv() });
          child.once("error", reject3), child.once("spawn", () => {
            child.unref(), resolve10();
          });
        });
      }
      members(account2, id) {
        return this.store.connection.prepare("SELECT id FROM workbench_sessions WHERE account_id=? AND project_id=?").all(account2, id).map((r) => this.store.getSession(account2, r.id));
      }
      participants(account2, id) {
        let roles = this.store.connection.prepare("SELECT session_id FROM workbench_orchestrator_roles WHERE account_id=? AND project_id=? AND role IN ('lead','side')").all(account2, id), included = new Set(roles.map((r) => r.session_id));
        return this.members(account2, id).filter((s) => included.has(s.id));
      }
      usage(account2, id, lead) {
        return this.store.project(account2, id), projectUsage(this.store, this.participants(account2, id), lead);
      }
      library(account2, id, lead) {
        return this.store.project(account2, id), { uploads: this.store.files.list(id, "library"), outputs: this.store.providers.outputs?.(account2, id) ?? sessionOutputs(this.store, this.participants(account2, id).filter((s) => s.id !== lead)) };
      }
      async stop(account2, id, close) {
        let live = this.sessions.getSession(account2, id).live, stop = this.store.providers.closeEngine ?? this.sessions.closeProjectEngine?.bind(this.sessions);
        if (close && stop) {
          await stop(account2, id);
          return;
        }
        if (close && live.engineAlive) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "Project engine close adapter is required");
        ["running", "waiting_approval", "starting", "stopping"].includes(live.state) && await this.command(account2, "turn.interrupt", { sessionId: id });
      }
      action(account2, id, action, leadId) {
        let key = account2 + "/" + id, job = (this.pending.get(key) ?? Promise.resolve()).catch(() => {
        }).then(() => this.apply(account2, id, action, leadId));
        return this.pending.set(key, job), job.finally(() => {
          this.pending.get(key) === job && this.pending.delete(key);
        });
      }
      async apply(account2, id, action, leadId) {
        if (this.store.project(account2, id), action === "restart") {
          if (this.store.assertActive(account2, id), !leadId) throw new WorkbenchError("SESSION_NOT_FOUND", "Project has no lead");
          await this.stop(account2, leadId, !0);
          let afterSeq = this.sessions.getSession(account2, leadId).lastSeq, unsubscribe = () => {
          }, timer, ready = new Promise((resolve10, reject3) => {
            timer = setTimeout(() => reject3(new WorkbenchError("SESSION_BUSY", "Restarted engine did not become ready")), 3e4), unsubscribe = this.sessions.subscribe(account2, leadId, afterSeq, (event) => {
              event.kind === "engine.ready" || event.kind === "session.state" && event.payload.state === "idle" ? resolve10() : (event.kind === "engine.exited" || event.kind === "error" && event.payload.scope === "engine") && reject3(new WorkbenchError("SESSION_BUSY", "Restarted engine failed to become ready"));
            });
          });
          ready.catch(() => {
          });
          try {
            await this.command(account2, "session.resume", { sessionId: leadId }), await ready;
          } finally {
            clearTimeout(timer), unsubscribe();
          }
          return;
        }
        if (action === "resume") {
          this.store.patch(account2, id, { paused: !1 });
          return;
        }
        if (action === "unarchive") {
          this.store.updateProject(account2, id, { archivedAt: null });
          return;
        }
        action === "archive" ? this.store.updateProject(account2, id, { archivedAt: (/* @__PURE__ */ new Date()).toISOString() }) : this.store.patch(account2, id, { paused: !0 }), this.store.connection.prepare("DELETE FROM workbench_project_continuations WHERE project_id=? AND account_id=?").run(id, account2);
        let members = action === "delete" ? this.members(account2, id) : this.participants(account2, id);
        for (let s of members)
          s.archivedAt || (action === "archive" && s.id !== leadId ? await this.command(account2, "session.archive", { sessionId: s.id, worktree: { decision: "keep" } }) : await this.stop(account2, s.id, action !== "pause" || !!this.sessions.closeProjectEngine || !!this.store.providers.closeEngine));
        action === "delete" && this.erase(account2, id);
      }
      erase(account2, id) {
        this.store.files.clear(id);
        let db3 = this.store.connection, erased = this.members(account2, id).map((s) => s.id), removeLeftovers = this.sessions.leftoversOf?.(account2, erased);
        db3.transaction(() => {
          let sessionIds = "SELECT id FROM workbench_sessions WHERE account_id=@account AND project_id=@id", where2 = { account: account2, id };
          for (let [table, fields] of Object.entries({
            workbench_events: ["session_id"],
            workbench_orchestrator_messages: ["from_session_id", "to_session_id"],
            workbench_orchestrator_links: ["child_session_id", "parent_session_id"],
            workbench_orchestrator_proposals: ["origin_session_id", "child_session_id"],
            workbench_orchestrator_prefs: ["session_id"],
            workbench_orchestrator_lead_log: ["session_id"],
            workbench_orchestrator_reports: ["side_session_id", "lead_session_id"]
          })) db3.prepare("DELETE FROM " + table + " WHERE account_id=@account AND (" + fields.map((f) => f + " IN (" + sessionIds + ")").join(" OR ") + ")").run(where2);
          for (let table of ["workbench_project_session_options", "workbench_orchestrator_roles", "workbench_projects_defaults", "workbench_approvals", "workbench_permission_rules", "workbench_scheduler_rules", "workbench_sessions"])
            db3.prepare("DELETE FROM " + table + " WHERE account_id=@account AND project_id=@id").run(where2);
          db3.prepare("DELETE FROM workbench_projects WHERE account_id=@account AND id=@id").run(where2);
        })(), removeLeftovers?.();
      }
      inactive(account2, id, days, now5 = Date.now()) {
        return days ? this.store.connection.prepare(`SELECT s.id FROM workbench_sessions s JOIN workbench_orchestrator_roles r ON r.session_id=s.id AND r.account_id=s.account_id
      WHERE s.account_id=? AND s.project_id=? AND s.archived_at IS NULL AND r.role='side' AND r.resolved_json IS NULL
      AND MAX(s.updated_at,r.updated_at,COALESCE((SELECT e.ts FROM workbench_events e WHERE e.session_id=s.id AND e.account_id=s.account_id ORDER BY e.seq DESC LIMIT 1),s.created_at))<=?`).all(account2, id, new Date(now5 - days * DAY).toISOString()) : [];
      }
      limited(account2, projectId, sessionId2, eventId, now5 = Date.now()) {
        let p = this.store.settings(account2, projectId);
        p.paused || p.archived || !(this.store.sessionOptions(account2, sessionId2)?.autoContinue ?? p.autoContinue) || this.store.connection.prepare(`INSERT INTO workbench_project_continuations VALUES (?,?,?,?,?)
      ON CONFLICT(session_id) DO UPDATE SET event_id=excluded.event_id,due=excluded.due`).run(sessionId2, account2, projectId, eventId, now5 + 6e4);
      }
      cancelRetry(account2, sessionId2) {
        this.store.connection.prepare("DELETE FROM workbench_project_continuations WHERE account_id=? AND session_id=?").run(account2, sessionId2);
      }
      /** Gateway adapters can signal a verified account reset even without a polling API. */
      async retryDue(now5 = Date.now(), resetAccount) {
        let db3 = this.store.connection, rows = resetAccount ? db3.prepare("SELECT * FROM workbench_project_continuations WHERE account_id=?").all(resetAccount) : db3.prepare("SELECT * FROM workbench_project_continuations WHERE due<=?").all(now5);
        for (let { account_id: a, project_id: p, session_id: s, event_id: e10 } of rows) {
          let reset = resetAccount === a;
          if (!db3.prepare("UPDATE workbench_project_continuations SET due=? WHERE account_id=? AND session_id=? AND event_id=? AND (due<=? OR ?=1)").run(now5 + 3e5, a, s, e10, now5, Number(reset)).changes || !reset && !await this.store.providers.quotaAvailable?.(a, s) || !db3.prepare("SELECT 1 FROM workbench_project_continuations WHERE account_id=? AND session_id=? AND event_id=?").get(a, s, e10)) continue;
          let row = this.store.getSession(a, s), activeSide = db3.prepare("SELECT 1 FROM workbench_orchestrator_roles WHERE account_id=? AND session_id=? AND role='side' AND resolved_json IS NULL").get(a, s);
          if (!row || !activeSide || row.archivedAt || this.store.settings(a, p).paused || this.store.settings(a, p).archived) {
            this.cancelRetry(a, s);
            continue;
          }
          let live = this.sessions.getSession(a, s).live;
          live.turnId || live.pendingApprovals.length || (await this.command(a, "message.send", { sessionId: s, text: "Continue." }, stableUuid("quota:" + e10)), db3.prepare("DELETE FROM workbench_project_continuations WHERE account_id=? AND session_id=? AND event_id=?").run(a, s, e10));
        }
      }
    };

export { DAY, ProjectOperations };
