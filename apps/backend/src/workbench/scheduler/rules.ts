import { newUuid, nowIso } from "../contracts/common";

export const SCHEDULE_RULES_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS workbench_scheduler_rules (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    schedule_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    rule TEXT NOT NULL,
    tool_name TEXT NOT NULL,
    created_by_session_id TEXT,
    created_at TEXT NOT NULL,
    revoked_at TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS idx_workbench_scheduler_rules ON workbench_scheduler_rules (account_id, schedule_id)"
];

export interface ScheduleRule {
  id: string;
  projectId: string;
  rule: string;
  toolName: string;
  createdAt: string;
  createdBySessionId: string | null;
}

const fromRow = (r: any): ScheduleRule => ({ id: r.id, projectId: r.project_id, rule: r.rule, toolName: r.tool_name, createdAt: r.created_at, createdBySessionId: r.created_by_session_id });

/**
 * "Always allow" answers given in the sessions of a scheduled task. They hold for this task in this folder only: other
 * sessions of the folder ask as before, and the task's settings list them with a button that takes each one back.
 */
export class ScheduleRules {
  constructor(private db: any) {}

  list(accountId: string, scheduleId: string): ScheduleRule[] {
    return this.db.prepare("SELECT * FROM workbench_scheduler_rules WHERE account_id = ? AND schedule_id = ? AND revoked_at IS NULL ORDER BY created_at, rule").all(accountId, scheduleId).map(fromRow);
  }

  /** The rules a session works under: none unless a scheduled task started it. */
  of(session: { accountId: string; projectId: string | null; scheduleTrigger?: { scheduleId: string } | null } | null | undefined): ScheduleRule[] {
    return session?.scheduleTrigger ? this.list(session.accountId, session.scheduleTrigger.scheduleId).filter((r) => r.projectId === session.projectId) : [];
  }

  add(input: { accountId: string; scheduleId: string; projectId: string; rule: string; sessionId: string }): void {
    let same = this.list(input.accountId, input.scheduleId).find((r) => r.rule === input.rule && r.projectId === input.projectId);
    // Given again: for a server of a .mcp.json only rules count that are newer than its approval (mcp/manager.ts ruleHolds).
    if (same) return void this.db.prepare("UPDATE workbench_scheduler_rules SET created_at = ? WHERE id = ?").run(nowIso(), same.id);
    this.db.prepare("INSERT INTO workbench_scheduler_rules (id, account_id, schedule_id, project_id, rule, tool_name, created_by_session_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(newUuid(), input.accountId, input.scheduleId, input.projectId, input.rule, input.rule.split("(")[0], input.sessionId, nowIso());
  }

  /** The rule that was taken back, or null when there is none (any more). */
  revoke(accountId: string, scheduleId: string, id: string): ScheduleRule | null {
    let rule = this.list(accountId, scheduleId).find((r) => r.id === id) ?? null;
    return rule && this.db.prepare("UPDATE workbench_scheduler_rules SET revoked_at = ? WHERE id = ?").run(nowIso(), id), rule;
  }

  /** The task is deleted or works in another folder now. */
  clear(accountId: string, scheduleId: string): boolean {
    return this.db.prepare("UPDATE workbench_scheduler_rules SET revoked_at = ? WHERE account_id = ? AND schedule_id = ? AND revoked_at IS NULL").run(nowIso(), accountId, scheduleId).changes > 0;
  }
}
