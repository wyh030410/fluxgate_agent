// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { engineConfigDir } from "../auth";
import { AUTH_MODES } from "../contracts/auth";
import { isAccountId, nowIso } from "../contracts/common";
import { MACHINE_OWNER } from "./schema";
import { WorkbenchError } from "../errors";

import fs37 from "node:fs";
import path46 from "node:path";
function assertPair(from, to2) {
  if (!isAccountId(from) || !from.startsWith("local:")) throw new WorkbenchError("INVALID_COMMAND", "migration source must be the local account");
  if (!isAccountId(to2) || !to2.startsWith("fluxgate:")) throw new WorkbenchError("AUTH_REQUIRED", "sign in to Fluxgate first", { hint: "not_signed_in" });
}
let answerKey, LocalAccountMigrator;





    answerKey = (from, to2) => `migration.local_to_fluxgate:${from}->${to2}`;
    LocalAccountMigrator = class {
      db;
      dataRoot;
      credentials;
      beforeMigrate;
      constructor(opts) {
        this.db = opts.db, this.dataRoot = opts.dataRoot, this.credentials = opts.credentials, this.beforeMigrate = opts.beforeMigrate;
      }
      /** Every workbench table with an account_id column (core + domain tables). */
      accountTables() {
        return this.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'workbench\\_%' ESCAPE '\\'").all().map((r) => r.name).filter((n) => /^workbench_[a-z0-9_]+$/.test(n)).filter((name40) => this.db.prepare(`PRAGMA table_info(${name40})`).all().some((c10) => c10.name === "account_id")).sort();
      }
      hasSettingsTable() {
        return !!this.db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'workbench_settings'").get();
      }
      engineModesWithTranscripts(accountId) {
        return AUTH_MODES.filter((mode) => fs37.existsSync(path46.join(engineConfigDir(this.dataRoot, accountId, mode), "projects")));
      }
      plan(from, to2) {
        assertPair(from, to2);
        let tables = {}, total2 = 0;
        for (let t2 of this.accountTables()) {
          let n = Number(this.db.prepare(`SELECT COUNT(*) AS n FROM ${t2} WHERE account_id = ?`).get(from).n);
          n > 0 && (tables[t2] = n, total2 += n);
        }
        let settings = this.hasSettingsTable() ? Number(this.db.prepare("SELECT COUNT(*) AS n FROM workbench_settings WHERE scope = 'account' AND owner = ?").get(from).n) : 0, answered = this.credentials.getState(MACHINE_OWNER, answerKey(from, to2))?.answer ?? null, projects = tables.workbench_projects ?? 0, sessions = tables.workbench_sessions ?? 0;
        return {
          from,
          to: to2,
          tables,
          settings,
          engineModes: this.engineModesWithTranscripts(from),
          projects,
          sessions,
          total: total2 + settings,
          answered,
          prompt: answered === null && (projects > 0 || sessions > 0)
        };
      }
      /** "Not now": never ask again for this pair (migration stays possible from Settings). */
      dismiss(from, to2) {
        return assertPair(from, to2), this.credentials.setState(MACHINE_OWNER, answerKey(from, to2), { answer: "dismissed", at: nowIso() }), this.plan(from, to2);
      }
      async migrate(from, to2) {
        assertPair(from, to2), this.beforeMigrate && await this.beforeMigrate(from, to2);
        let moved = {}, skipped = {}, settings = 0, tables = this.accountTables();
        this.db.transaction(() => {
          for (let t2 of tables) {
            let n = this.db.prepare(`UPDATE OR IGNORE ${t2} SET account_id = ? WHERE account_id = ?`).run(to2, from).changes;
            n > 0 && (moved[t2] = n);
            let left = Number(this.db.prepare(`SELECT COUNT(*) AS n FROM ${t2} WHERE account_id = ?`).get(from).n);
            left > 0 && (skipped[t2] = left);
          }
          this.hasSettingsTable() && (settings = this.db.prepare("UPDATE OR IGNORE workbench_settings SET owner = ? WHERE scope = 'account' AND owner = ?").run(to2, from).changes, this.db.prepare("UPDATE OR IGNORE workbench_settings SET owner = ? WHERE scope = 'project' AND owner = ?").run(to2, from));
        })();
        let transcripts = 0;
        for (let mode of AUTH_MODES) transcripts += this.moveTranscripts(from, to2, mode);
        return this.credentials.setState(MACHINE_OWNER, answerKey(from, to2), { answer: "migrated", at: nowIso() }), { from, to: to2, moved, skipped, settings, transcripts };
      }
      /** Merge `projects/` of (from, mode) into (to, mode) without overwriting, then remove the source. */
      moveTranscripts(from, to2, mode) {
        let src = path46.join(engineConfigDir(this.dataRoot, from, mode), "projects");
        if (!fs37.existsSync(src)) return 0;
        let dst = path46.join(engineConfigDir(this.dataRoot, to2, mode), "projects"), files = 0, walk = (dir) => {
          for (let e10 of fs37.readdirSync(dir, { withFileTypes: !0 })) {
            let abs = path46.join(dir, e10.name);
            if (e10.isDirectory()) {
              walk(abs);
              continue;
            }
            if (!e10.isFile()) continue;
            let target = path46.join(dst, path46.relative(src, abs));
            fs37.existsSync(target) || (fs37.mkdirSync(path46.dirname(target), { recursive: !0 }), fs37.copyFileSync(abs, target), files++);
          }
        };
        return walk(src), fs37.rmSync(src, { recursive: !0, force: !0 }), files;
      }
    };

export { LocalAccountMigrator, answerKey, assertPair };
