// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { newUuid, nowIso } from "../contracts/common";

import path68 from "node:path";
function initPreviewSchema(db3) {
  for (let statement of PREVIEW_TABLES) db3.exec(statement);
}
function normalizeProjectRoot(root2, platform2 = process.platform) {
  let resolved = path68.resolve(root2).replace(/[\\/]+$/, "");
  return platform2 === "win32" ? resolved.toLowerCase() : resolved;
}
function valid(accountId, root2, fingerprint3) {
  return typeof accountId == "string" && accountId.length > 0 && typeof root2 == "string" && root2.length > 0 && FINGERPRINT_RE.test(fingerprint3);
}
function createMemoryPreviewApprovalStore() {
  let keys2 = /* @__PURE__ */ new Set(), keyOf3 = (accountId, root2, fingerprint3) => `${accountId}\0${normalizeProjectRoot(root2)}\0${fingerprint3}`;
  return {
    isApproved: (accountId, root2, fingerprint3) => valid(accountId, root2, fingerprint3) && keys2.has(keyOf3(accountId, root2, fingerprint3)),
    approve(entry2) {
      return valid(entry2.accountId, entry2.root, entry2.fingerprint) ? (keys2.add(keyOf3(entry2.accountId, entry2.root, entry2.fingerprint)), !0) : !1;
    },
    size: () => keys2.size
  };
}
let PREVIEW_TABLES, FINGERPRINT_RE, PreviewApprovalStore;

    PREVIEW_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_preview_approvals (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    project_root TEXT NOT NULL,
    config_name TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_used_at TEXT
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_preview_approvals_key ON workbench_preview_approvals (account_id, project_root, fingerprint)"
    ];
    FINGERPRINT_RE = /^[0-9a-f]{64}$/;
    PreviewApprovalStore = class {
      db;
      constructor(db3, opts = {}) {
        this.db = db3, opts.ensureSchema !== !1 && initPreviewSchema(db3);
      }
      isApproved(accountId, root2, fingerprint3) {
        if (!valid(accountId, root2, fingerprint3)) return !1;
        let key = normalizeProjectRoot(root2), hit = this.db.prepare("SELECT id FROM workbench_preview_approvals WHERE account_id = ? AND project_root = ? AND fingerprint = ?").get(accountId, key, fingerprint3);
        return hit && this.db.prepare("UPDATE workbench_preview_approvals SET last_used_at = ? WHERE id = ?").run(nowIso(), hit.id), !!hit;
      }
      /** Idempotent per (account, folder, fingerprint). */
      approve(entry2) {
        return valid(entry2.accountId, entry2.root, entry2.fingerprint) ? (this.db.prepare(`INSERT INTO workbench_preview_approvals (id, account_id, project_root, config_name, fingerprint, summary, created_at, last_used_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NULL) ON CONFLICT (account_id, project_root, fingerprint) DO NOTHING`).run(newUuid(), entry2.accountId, normalizeProjectRoot(entry2.root), String(entry2.name).slice(0, 200), entry2.fingerprint, String(entry2.summary).slice(0, 2e3), nowIso()), !0) : !1;
      }
      list(accountId, root2) {
        return !accountId || !root2 ? [] : this.db.prepare("SELECT id, config_name, fingerprint, summary, created_at, last_used_at FROM workbench_preview_approvals WHERE account_id = ? AND project_root = ? ORDER BY created_at").all(accountId, normalizeProjectRoot(root2)).map((r) => ({ id: r.id, configName: r.config_name, fingerprint: r.fingerprint, summary: r.summary, createdAt: r.created_at, lastUsedAt: r.last_used_at }));
      }
      /** Remove one approval of this account (other accounts' rows are never touched). */
      revoke(accountId, id) {
        return !accountId || !id ? !1 : this.db.prepare("DELETE FROM workbench_preview_approvals WHERE account_id = ? AND id = ?").run(accountId, id).changes > 0;
      }
    };

export { FINGERPRINT_RE, PREVIEW_TABLES, PreviewApprovalStore, createMemoryPreviewApprovalStore, initPreviewSchema, normalizeProjectRoot, valid };
