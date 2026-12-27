// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { initWorkbenchSchema } from "../db/sqlite-schema";
import { RestrictiveRules } from "./approvals/user-rules";
import { ScheduleRules } from "./scheduler/rules";
import { SESSION_COLLAB_CONFIG_CHECK } from "./contracts/collab";
import { isAccountId, newUuid, nowIso } from "./contracts/common";
import { THINKING_SELECTION_CHECK } from "./contracts/models";

function assertAccountId(accountId) {
  if (!isAccountId(accountId)) throw new Error(`workbench store: invalid account id ${JSON.stringify(accountId)}`);
}
function parseJson3(raw2, fallback) {
  if (typeof raw2 != "string") return fallback;
  try {
    return JSON.parse(raw2);
  } catch {
    return fallback;
  }
}
function stringList(raw2) {
  let value = parseJson3(raw2, []);
  return Array.isArray(value) ? value.filter((v10) => typeof v10 == "string" && v10.length > 0) : [];
}
function projectFromRow(r) {
  let settings = parseJson3(r.settings_json, {});
  return {
    id: str8(r.id),
    accountId: str8(r.account_id),
    title: str8(r.title),
    rootPath: str8(r.root_path),
    workspaceKind: r.workspace_kind === "remote" ? "remote" : "local",
    settings,
    createdAt: str8(r.created_at),
    updatedAt: str8(r.updated_at),
    archivedAt: nstr4(r.archived_at),
    ...settings.noFolder === !0 ? { noFolder: !0 } : {}
  };
}
function thinkingOf(raw2) {
  if (typeof raw2 != "string" || !raw2) return null;
  let value = parseJson3(raw2, null);
  return value && THINKING_SELECTION_CHECK(value, "$") === null ? value : null;
}
function collabConfigOf(raw2) {
  if (typeof raw2 != "string" || !raw2) return null;
  let value = parseJson3(raw2, null);
  return value && SESSION_COLLAB_CONFIG_CHECK(value, "$") === null ? value : null;
}
function sessionFromRow(r) {
  let collabConfig = collabConfigOf(r.collab_config_json);
  return {
    id: str8(r.id),
    accountId: str8(r.account_id),
    projectId: str8(r.project_id),
    title: str8(r.title),
    titleSource: r.title_source === "user" ? "user" : "auto",
    runnerKind: str8(r.runner_kind),
    sshEnvironmentId: nstr4(r.ssh_environment_id),
    startedBySessionId: nstr4(r.started_by_session_id),
    scheduleTrigger: r.schedule_id && r.schedule_run_id ? { scheduleId: str8(r.schedule_id), runId: str8(r.schedule_run_id) } : null,
    engineSessionId: nstr4(r.engine_session_id),
    engineVersion: nstr4(r.engine_version),
    cwd: str8(r.cwd),
    additionalDirectories: stringList(r.additional_directories_json),
    thinking: thinkingOf(r.thinking_json),
    agent: nstr4(r.agent),
    ultracode: Number(r.ultracode ?? 0) === 1,
    environmentId: nstr4(r.environment_id),
    model: nstr4(r.model),
    effort: nstr4(r.effort),
    permissionMode: str8(r.permission_mode),
    authMode: str8(r.auth_mode),
    promptAdditionsEnabled: Number(r.prompt_additions_enabled) === 1,
    promptAdditionsVersion: nnum3(r.prompt_additions_version),
    promptAppend: nstr4(r.prompt_append),
    worktreePath: nstr4(r.worktree_path),
    branch: nstr4(r.branch),
    baseRef: nstr4(r.base_ref),
    parentSessionId: nstr4(r.parent_session_id),
    forkFromMessageId: nstr4(r.fork_from_message_id),
    state: str8(r.state),
    lastSeq: Number(r.last_seq ?? 0),
    lastErrorCode: nstr4(r.last_error_code),
    createdAt: str8(r.created_at),
    updatedAt: str8(r.updated_at),
    lastOpenedAt: nstr4(r.last_opened_at),
    archivedAt: nstr4(r.archived_at),
    ...collabConfig ? { collabConfig } : {}
  };
}
function eventFromRow(r) {
  return {
    v: 1,
    id: str8(r.id),
    sessionId: str8(r.session_id),
    accountId: str8(r.account_id),
    seq: Number(r.seq),
    ts: str8(r.ts),
    turnId: nstr4(r.turn_id),
    kind: str8(r.kind),
    payload: parseJson3(r.payload_json, {})
  };
}
function approvalFromRow(r) {
  return {
    id: str8(r.id),
    accountId: str8(r.account_id),
    projectId: nstr4(r.project_id),
    rule: str8(r.rule),
    toolName: str8(r.tool_name),
    createdBySessionId: nstr4(r.created_by_session_id),
    createdAt: str8(r.created_at),
    revokedAt: nstr4(r.revoked_at)
  };
}
let str8, nstr4, nnum3, SESSION_COLUMNS, JSON_SESSION_COLUMNS, SqliteWorkbenchStore;




    str8 = (v10) => String(v10), nstr4 = (v10) => v10 == null ? null : String(v10), nnum3 = (v10) => v10 == null ? null : Number(v10);
    SESSION_COLUMNS = {
      projectId: "project_id",
      title: "title",
      titleSource: "title_source",
      engineSessionId: "engine_session_id",
      engineVersion: "engine_version",
      cwd: "cwd",
      model: "model",
      effort: "effort",
      permissionMode: "permission_mode",
      authMode: "auth_mode",
      worktreePath: "worktree_path",
      branch: "branch",
      baseRef: "base_ref",
      state: "state",
      lastSeq: "last_seq",
      lastErrorCode: "last_error_code",
      lastOpenedAt: "last_opened_at",
      archivedAt: "archived_at",
      additionalDirectories: "additional_directories_json",
      thinking: "thinking_json",
      ultracode: "ultracode",
      collabConfig: "collab_config_json",
      promptAdditionsVersion: "prompt_additions_version",
      promptAppend: "prompt_append"
    }, JSON_SESSION_COLUMNS = /* @__PURE__ */ new Set(["additionalDirectories", "thinking", "collabConfig"]), SqliteWorkbenchStore = class {
      db;
      constructor(db3, opts = {}) {
        this.db = db3, opts.ensureSchema !== !1 && initWorkbenchSchema(db3);
      }
      // ── projects ──────────────────────────────────────────────────────────────
      createProject(input2) {
        assertAccountId(input2.accountId);
        let ts2 = nowIso(), id = newUuid();
        return this.db.prepare(`INSERT INTO workbench_projects (id, account_id, title, root_path, workspace_kind, settings_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, '{}', ?, ?)`).run(id, input2.accountId, input2.title, input2.rootPath, input2.workspaceKind ?? "local", ts2, ts2), this.getProject(input2.accountId, id);
      }
      getProject(accountId, id) {
        let row = this.db.prepare("SELECT * FROM workbench_projects WHERE id = ? AND account_id = ?").get(id, accountId);
        return row ? projectFromRow(row) : null;
      }
      listProjects(accountId, opts = {}) {
        return this.db.prepare(`SELECT * FROM workbench_projects WHERE account_id = ? ${opts.includeArchived ? "" : "AND archived_at IS NULL"}
      ORDER BY updated_at DESC`).all(accountId).map(projectFromRow);
      }
      updateProject(accountId, id, patch) {
        let sets = [], values2 = [];
        return patch.title !== void 0 && (sets.push("title = ?"), values2.push(patch.title)), patch.settings !== void 0 && (sets.push("settings_json = ?"), values2.push(JSON.stringify(patch.settings))), patch.archivedAt !== void 0 && (sets.push("archived_at = ?"), values2.push(patch.archivedAt)), sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE workbench_projects SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).run(...values2, id, accountId), this.getProject(accountId, id);
      }
      // ── sessions ──────────────────────────────────────────────────────────────
      createSession(input2) {
        assertAccountId(input2.accountId);
        let ts2 = nowIso();
        return this.db.prepare(`INSERT INTO workbench_sessions (
        id, account_id, project_id, title, title_source, runner_kind, engine_session_id, engine_version, cwd, model, effort,
        permission_mode, auth_mode, prompt_additions_enabled, prompt_additions_version, prompt_append, worktree_path, branch,
        base_ref, parent_session_id, fork_from_message_id, state, last_seq, created_at, updated_at, additional_directories_json,
        thinking_json, environment_id, ssh_environment_id, started_by_session_id, schedule_id, schedule_run_id, collab_config_json, agent)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          input2.id,
          input2.accountId,
          input2.projectId,
          input2.title,
          input2.titleSource,
          input2.runnerKind,
          input2.engineSessionId,
          input2.engineVersion,
          input2.cwd,
          input2.model,
          input2.effort,
          input2.permissionMode,
          input2.authMode,
          input2.promptAdditionsEnabled ? 1 : 0,
          input2.promptAdditionsVersion,
          input2.promptAppend,
          input2.worktreePath,
          input2.branch,
          input2.baseRef,
          input2.parentSessionId,
          input2.forkFromMessageId,
          input2.state ?? "idle",
          ts2,
          ts2,
          JSON.stringify(input2.additionalDirectories ?? []),
          input2.thinking ? JSON.stringify(input2.thinking) : null,
          input2.environmentId ?? null,
          input2.sshEnvironmentId ?? null,
          input2.startedBySessionId ?? null,
          input2.scheduleTrigger?.scheduleId ?? null,
          input2.scheduleTrigger?.runId ?? null,
          input2.collabConfig ? JSON.stringify(input2.collabConfig) : null,
          input2.agent ?? null
        ), this.getSession(input2.accountId, input2.id);
      }
      /** Record-only deletion; never touches worktrees or any user files. */
      deleteSession(accountId, id) {
        return this.db.transaction(() => {
          if (!this.getSession(accountId, id)) return !1;
          let tables = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'workbench_%'").all();
          for (let { name: name40 } of tables) {
            if (!/^workbench_[a-z0-9_]+$/.test(name40) || name40 === "workbench_sessions") continue;
            let columns = new Set(this.db.prepare(`PRAGMA table_info(${name40})`).all().map((c10) => c10.name));
            if (!columns.has("account_id")) continue;
            if (name40 === "workbench_scheduler_runs") {
              this.db.prepare(`UPDATE ${name40} SET session_id=NULL WHERE account_id=? AND session_id=?`).run(accountId, id);
              continue;
            }
            let ownedColumns = ["session_id", "from_session_id", "to_session_id", "origin_session_id", "child_session_id", "side_session_id", "lead_session_id"].filter((column) => columns.has(column));
            name40 === "workbench_orchestrator_links" && ownedColumns.push("parent_session_id"), ownedColumns.length && this.db.prepare(`DELETE FROM ${name40} WHERE account_id=? AND (${ownedColumns.map((c10) => `${c10}=?`).join(" OR ")})`).run(accountId, ...ownedColumns.map(() => id));
          }
          return this.db.prepare("DELETE FROM workbench_events WHERE session_id = ? AND account_id = ?").run(id, accountId), this.db.prepare("DELETE FROM workbench_sessions WHERE id = ? AND account_id = ?").run(id, accountId).changes > 0;
        })();
      }
      getSession(accountId, id) {
        let row = this.db.prepare("SELECT * FROM workbench_sessions WHERE id = ? AND account_id = ?").get(id, accountId);
        return row ? sessionFromRow(row) : null;
      }
      listSessions(accountId, filter9 = {}) {
        let where2 = ["s.account_id = ?"], values2 = [accountId];
        filter9.projectId && (where2.push("s.project_id = ?"), values2.push(filter9.projectId)), filter9.archived !== void 0 && where2.push(filter9.archived ? "s.archived_at IS NOT NULL" : "s.archived_at IS NULL"), filter9.query && filter9.query.trim() && (where2.push("(instr(lower(s.title), lower(?)) > 0 OR instr(lower(p.title), lower(?)) > 0)"), values2.push(filter9.query.trim(), filter9.query.trim()));
        let limit = Math.max(1, Math.min(filter9.limit ?? 500, 2e3));
        return this.db.prepare(`SELECT s.* FROM workbench_sessions s LEFT JOIN workbench_projects p ON p.id = s.project_id
      WHERE ${where2.join(" AND ")} ORDER BY s.updated_at DESC LIMIT ${limit}`).all(...values2).map(sessionFromRow);
      }
      updateSession(accountId, id, patch) {
        let sets = [], values2 = [];
        for (let [key, column] of Object.entries(SESSION_COLUMNS))
          patch[key] !== void 0 && (sets.push(`${column} = ?`), values2.push(JSON_SESSION_COLUMNS.has(key) ? patch[key] === null ? null : JSON.stringify(patch[key]) : patch[key]));
        return sets.push("updated_at = ?"), values2.push(nowIso()), this.db.prepare(`UPDATE workbench_sessions SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).run(...values2, id, accountId), this.getSession(accountId, id);
      }
      markSessionOpened(accountId, id, at2) {
        return this.db.prepare("UPDATE workbench_sessions SET last_opened_at = ? WHERE id = ? AND account_id = ?").run(at2, id, accountId), this.getSession(accountId, id);
      }
      listSessionsInState(states) {
        return states.length === 0 ? [] : this.db.prepare(`SELECT * FROM workbench_sessions WHERE state IN (${states.map(() => "?").join(", ")})`).all(...states).map(sessionFromRow);
      }
      listSessionAccounts() {
        return this.db.prepare("SELECT DISTINCT account_id FROM workbench_sessions").all().map((r) => str8(r.account_id));
      }
      listSideSessionIds(accountId) {
        try {
          let rows = this.db.prepare("SELECT session_id FROM workbench_orchestrator_roles WHERE account_id = ? AND (role = 'side' OR parent_session_id IS NOT NULL)").all(accountId);
          return new Set(rows.map((r) => str8(r.session_id)));
        } catch {
          return /* @__PURE__ */ new Set();
        }
      }
      listFirstUserMessages(accountId) {
        let out2 = /* @__PURE__ */ new Map(), rows = this.db.prepare(`
      SELECT e.session_id, e.payload_json
      FROM workbench_events e
      INNER JOIN (
        SELECT session_id, MIN(seq) AS min_seq
        FROM workbench_events
        WHERE account_id = ? AND kind = 'message.user'
        GROUP BY session_id
      ) first ON first.session_id = e.session_id AND first.min_seq = e.seq
      WHERE e.account_id = ? AND e.kind = 'message.user'
    `).all(accountId, accountId);
        for (let r of rows) {
          let payload = parseJson3(r.payload_json, {});
          typeof payload.text == "string" && payload.text.trim() && out2.set(str8(r.session_id), payload.text.trim().slice(0, 300));
        }
        return out2;
      }
      /** Sessions whose conversation was rewound or cleared, each with the place of the last time. */
      listResetSessions(accountId) {
        return this.db.prepare("SELECT session_id, MAX(seq) AS seq FROM workbench_events WHERE account_id = ? AND kind = 'conversation.reset' GROUP BY session_id").all(accountId).map((r) => ({ id: str8(r.session_id), seq: Number(r.seq) }));
      }
      // ── events ────────────────────────────────────────────────────────────────
      /**
       * The session must belong to the event's account: the last_seq bump doubles as the ownership
       * check, so an event can never be written into another account's session (ARCH-CLOUD-04).
       */
      appendEvent(event, sessionLastSeq) {
        assertAccountId(event.accountId);
        let insert = this.db.prepare(`INSERT INTO workbench_events (id, account_id, session_id, seq, turn_id, kind, v, ts, payload_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`), bump = this.db.prepare("UPDATE workbench_sessions SET last_seq = MAX(last_seq, ?) WHERE id = ? AND account_id = ?");
        this.db.transaction(() => {
          if (bump.run(sessionLastSeq, event.sessionId, event.accountId).changes === 0)
            throw new Error("workbench store: event for a session that does not belong to its account");
          insert.run(event.id, event.accountId, event.sessionId, event.seq, event.turnId, event.kind, event.v, event.ts, JSON.stringify(event.payload));
        })();
      }
      insertEvents(events2) {
        let insert = this.db.prepare(`INSERT INTO workbench_events (id, account_id, session_id, seq, turn_id, kind, v, ts, payload_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`), owns = this.db.prepare("SELECT 1 FROM workbench_sessions WHERE id = ? AND account_id = ?");
        this.db.transaction(() => {
          for (let e10 of events2) {
            if (assertAccountId(e10.accountId), !owns.get(e10.sessionId, e10.accountId)) throw new Error("workbench store: event for a session that does not belong to its account");
            insert.run(e10.id, e10.accountId, e10.sessionId, e10.seq, e10.turnId, e10.kind, e10.v, e10.ts, JSON.stringify(e10.payload));
          }
        })();
      }
      listEvents(accountId, sessionId2, opts = {}) {
        let values2 = [accountId, sessionId2, opts.afterSeq ?? 0], kindFilter = "";
        opts.kinds && opts.kinds.length > 0 && (kindFilter = `AND kind IN (${opts.kinds.map(() => "?").join(", ")})`, values2.push(...opts.kinds));
        let limit = Math.max(1, Math.min(opts.limit ?? 5e3, 2e4));
        return this.db.prepare(`SELECT * FROM workbench_events WHERE account_id = ? AND session_id = ? AND seq > ? ${kindFilter}
      ORDER BY seq ASC LIMIT ${limit}`).all(...values2).map(eventFromRow);
      }
      /** Newest user and assistant messages that contain every term (a rough match on the stored text; the caller looks closer). */
      searchMessageEvents(accountId, terms2, limit = 400) {
        let like = terms2.map(() => "instr(lower(payload_json), ?) > 0").join(" AND ");
        return this.db.prepare(`SELECT * FROM workbench_events WHERE account_id = ? AND kind IN ('message.user', 'assistant.message') AND ${like}
      ORDER BY ts DESC LIMIT ${limit}`).all(accountId, ...terms2.map((t2) => JSON.stringify(t2).slice(1, -1).replace(/[A-Z]/g, (c10) => c10.toLowerCase()))).map(eventFromRow);
      }
      /** What the sessions that are left name: themselves, the ones they were forked from, and every engine session in their records. */
      idsInUse() {
        let ids = this.db.prepare("SELECT id, engine_session_id, CASE WHEN fork_from_message_id IS NULL THEN NULL ELSE parent_session_id END FROM workbench_sessions").raw().all().flat();
        for (let [json] of this.db.prepare("SELECT payload_json FROM workbench_events WHERE kind IN ('session.created', 'conversation.reset')").raw().iterate())
          for (let [, id] of json.matchAll(/"engineSessionId":"([^"]+)"/g)) ids.push(id);
        return new Set(ids.filter(Boolean));
      }
      hasSession(id) {
        return !!this.db.prepare("SELECT 1 FROM workbench_sessions WHERE id = ?").get(id);
      }
      /** The deleted sessions that still have files. */
      deletedSessions() {
        return this.db.prepare("SELECT * FROM workbench_deleted_sessions").all().map((r) => ({ id: r.id, ownerId: r.owner_id, parentIds: JSON.parse(r.parent_ids_json), runnerKind: r.runner_kind, sshEnvironmentId: r.ssh_environment_id, engineIds: JSON.parse(r.engine_ids_json) }));
      }
      noteDeletedSession(row) {
        this.db.prepare("INSERT OR REPLACE INTO workbench_deleted_sessions (id, owner_id, parent_ids_json, runner_kind, ssh_environment_id, engine_ids_json) VALUES (?, ?, ?, ?, ?, ?)").run(row.id, row.ownerId, JSON.stringify(row.parentIds), row.runnerKind, row.sshEnvironmentId ?? null, JSON.stringify(row.engineIds));
      }
      forgetDeletedSession(id) {
        this.db.prepare("DELETE FROM workbench_deleted_sessions WHERE id = ?").run(id);
      }
      /**
       * Forks whose parent was deleted before deleted sessions were noted. Nothing says what that parent came from, but a
       * fork has copies of the messages before it: every session that shares one with its forks counts as its parent,
       * and so do the deleted ones, whose messages are gone. Looked up once for each missing parent.
       */
      closeFamilyGaps() {
        let said = "COALESCE(json_extract(e.payload_json, '$.resetId'), json_extract(e.payload_json, '$.messageId'))", kinds = "e.kind IN ('message.user', 'assistant.message', 'conversation.reset')", deleted = this.deletedSessions();
        for (let gap of this.db.prepare(`SELECT parent_session_id AS id, account_id, runner_kind, ssh_environment_id FROM workbench_sessions s WHERE parent_session_id IS NOT NULL AND fork_from_message_id IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM workbench_sessions p WHERE p.id = s.parent_session_id) AND NOT EXISTS (SELECT 1 FROM workbench_deleted_sessions d WHERE d.id = s.parent_session_id) GROUP BY parent_session_id`).all()) {
          let kin = this.db.prepare(`SELECT DISTINCT s.id FROM workbench_events e JOIN workbench_sessions s ON s.id = e.session_id WHERE s.account_id = ? AND s.parent_session_id IS NOT ? AND ${kinds}
      AND ${said} IN (SELECT ${said} FROM workbench_events e JOIN workbench_sessions f ON f.id = e.session_id WHERE f.parent_session_id = ? AND ${kinds})`).all(gap.account_id, gap.id, gap.id);
          // Its forks say which engine sessions it had.
          let engineIds = this.db.prepare(`SELECT DISTINCT json_extract(e.payload_json, '$.engineSource.engineSessionId') FROM workbench_events e JOIN workbench_sessions f ON f.id = e.session_id WHERE f.parent_session_id = ? AND e.kind = 'session.created'`).raw().all(gap.id).flat().filter(Boolean);
          this.noteDeletedSession({ id: gap.id, ownerId: gap.account_id, parentIds: [...kin, ...deleted].map((s) => s.id), runnerKind: gap.runner_kind, sshEnvironmentId: gap.ssh_environment_id, engineIds });
        }
      }
      /**
       * Attachments that sessions name (all of the account without `sessionIds`), each with one of these sessions. Only a
       * fork shows results of tools that another session got.
       */
      attachmentUses(accountId, sessionIds = null) {
        let uses = /* @__PURE__ */ new Map(), rows = this.db.prepare(`SELECT e.session_id, e.payload_json FROM workbench_sessions s JOIN workbench_events e ON e.session_id = s.id
      WHERE s.account_id = ? AND ${sessionIds ? `s.id IN (${sessionIds.map(() => "?").join(", ")})` : "(e.kind IN ('message.user', 'queue.updated') OR s.parent_session_id IS NOT NULL)"} AND instr(e.payload_json, '"attachmentId"') > 0`);
        for (let row of rows.iterate(accountId, ...sessionIds ?? []))
          for (let [, id] of row.payload_json.matchAll(/"attachmentId":"([0-9a-f-]{36})"/gi)) uses.set(id, row.session_id);
        return uses;
      }
      lastEvent(accountId, sessionId2, kinds, opts = {}) {
        if (kinds.length === 0) return null;
        let row = this.db.prepare(`SELECT * FROM workbench_events WHERE account_id = ? AND session_id = ? AND kind IN (${kinds.map(() => "?").join(", ")})${opts.mainThread ? " AND json_extract(payload_json, '$.parentToolUseId') IS NULL" : ""}
      ORDER BY seq DESC LIMIT 1`).get(accountId, sessionId2, ...kinds);
        return row ? eventFromRow(row) : null;
      }
      // ── approvals ─────────────────────────────────────────────────────────────
      addApprovalRule(input2) {
        assertAccountId(input2.accountId);
        let existing = this.db.prepare(`SELECT * FROM workbench_approvals WHERE account_id = ? AND COALESCE(project_id, '') = COALESCE(?, '')
      AND rule = ? AND revoked_at IS NULL`).get(input2.accountId, input2.projectId, input2.rule);
        // Given again: for a server of a .mcp.json only rules count that are newer than its approval (mcp/manager.ts ruleHolds).
        if (existing) return input2.rule.startsWith("mcp__") && (existing.created_at = nowIso(), this.db.prepare("UPDATE workbench_approvals SET created_at = ? WHERE id = ?").run(existing.created_at, existing.id)), approvalFromRow(existing);
        let id = newUuid();
        return this.db.prepare(`INSERT INTO workbench_approvals (id, account_id, project_id, rule, tool_name, created_by_session_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id, input2.accountId, input2.projectId, input2.rule, input2.toolName, input2.createdBySessionId, nowIso()), approvalFromRow(this.db.prepare("SELECT * FROM workbench_approvals WHERE id = ?").get(id));
      }
      listApprovalRules(accountId, projectId) {
        return this.db.prepare(`SELECT * FROM workbench_approvals WHERE account_id = ? AND revoked_at IS NULL
      AND (project_id IS NULL OR project_id = ?) ORDER BY created_at`).all(accountId, projectId).map(approvalFromRow);
      }
      revokeApprovalRule(accountId, id) {
        return this.db.prepare("UPDATE workbench_approvals SET revoked_at = ? WHERE id = ? AND account_id = ? AND revoked_at IS NULL").run(nowIso(), id, accountId).changes > 0;
      }
      /** Ask / deny rules (approvals/user-rules.ts); the allow rules stay in the methods above. */
      get restrictiveRules() {
        return new RestrictiveRules(this.db);
      }
      /** What a scheduled task's sessions may do without asking (scheduler/rules.ts). */
      get scheduleRules() {
        return new ScheduleRules(this.db);
      }
      // ── settings ──────────────────────────────────────────────────────────────
      getSetting(scope, owner, key) {
        let row = this.db.prepare("SELECT value_json FROM workbench_settings WHERE scope = ? AND owner = ? AND key = ?").get(scope, owner, key);
        return row ? parseJson3(row.value_json, void 0) : void 0;
      }
      listSettings(scope, owner) {
        let rows = this.db.prepare("SELECT key, value_json FROM workbench_settings WHERE scope = ? AND owner = ?").all(scope, owner);
        return Object.fromEntries(rows.map((r) => [str8(r.key), parseJson3(r.value_json, null)]));
      }
      listSettingRows(scope, owner) {
        return this.db.prepare("SELECT key, value_json, updated_at FROM workbench_settings WHERE scope = ? AND owner = ? ORDER BY key").all(scope, owner).map((r) => ({ key: str8(r.key), value: parseJson3(r.value_json, null), updatedAt: str8(r.updated_at) }));
      }
      setSetting(scope, owner, key, value, updatedAt) {
        if (scope === "account" || scope === "project") assertAccountId(owner);
        else if (owner !== "machine") throw new Error('workbench store: machine settings are owned by "machine"');
        this.db.prepare(`INSERT INTO workbench_settings (scope, owner, key, value_json, updated_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (scope, owner, key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`).run(scope, owner, key, JSON.stringify(value), updatedAt ?? nowIso());
      }
      // ── commands ──────────────────────────────────────────────────────────────
      getCommandResult(accountId, commandId) {
        let row = this.db.prepare("SELECT result_json FROM workbench_commands WHERE command_id = ? AND account_id = ?").get(commandId, accountId);
        return row ? parseJson3(row.result_json, void 0) : void 0;
      }
      getCommandType(commandId) {
        let row = this.db.prepare("SELECT account_id, type FROM workbench_commands WHERE command_id = ?").get(commandId);
        return row ? { accountId: str8(row.account_id), type: str8(row.type) } : void 0;
      }
      saveCommandResult(accountId, commandId, type, result2) {
        assertAccountId(accountId), this.db.prepare("INSERT OR IGNORE INTO workbench_commands (command_id, account_id, type, result_json, created_at) VALUES (?, ?, ?, ?, ?)").run(commandId, accountId, type, JSON.stringify(result2), nowIso());
      }
      pruneCommands(olderThanIso) {
        return this.db.prepare("DELETE FROM workbench_commands WHERE created_at < ?").run(olderThanIso).changes;
      }
      // ── account migration ─────────────────────────────────────────────────────
      reassignAccount(from, to2) {
        if (assertAccountId(from), assertAccountId(to2), from === to2) throw new Error("workbench store: cannot migrate an account onto itself");
        let run3 = (sql2, ...args) => this.db.prepare(sql2).run(...args).changes;
        return this.db.transaction(() => {
          let projects = run3("UPDATE workbench_projects SET account_id = ? WHERE account_id = ?", to2, from), sessions = run3("UPDATE workbench_sessions SET account_id = ? WHERE account_id = ?", to2, from), events2 = run3("UPDATE workbench_events SET account_id = ? WHERE account_id = ?", to2, from), approvals2 = run3("UPDATE OR IGNORE workbench_approvals SET account_id = ? WHERE account_id = ?", to2, from);
          run3("DELETE FROM workbench_approvals WHERE account_id = ?", from);
          run3("UPDATE OR IGNORE workbench_permission_rules SET account_id = ? WHERE account_id = ?", to2, from), run3("DELETE FROM workbench_permission_rules WHERE account_id = ?", from);
          let settings = run3("UPDATE OR IGNORE workbench_settings SET owner = ? WHERE scope = 'account' AND owner = ?", to2, from);
          run3("DELETE FROM workbench_settings WHERE scope = 'account' AND owner = ?", from), run3("UPDATE OR IGNORE workbench_settings SET owner = ? WHERE scope = 'project' AND owner = ?", to2, from), run3("DELETE FROM workbench_settings WHERE scope = 'project' AND owner = ?", from);
          let commands = run3("UPDATE workbench_commands SET account_id = ? WHERE account_id = ?", to2, from);
          return { projects, sessions, events: events2, approvals: approvals2, settings, commands };
        })();
      }
    };

export { JSON_SESSION_COLUMNS, SESSION_COLUMNS, SqliteWorkbenchStore, approvalFromRow, assertAccountId, collabConfigOf, eventFromRow, nnum3, nstr4, parseJson3, projectFromRow, sessionFromRow, str8, stringList, thinkingOf };
