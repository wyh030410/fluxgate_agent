// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isSiteKey } from "./site-policy";
import { newUuid, nowIso } from "../contracts/common";

function initBrowserSchema(db3) {
  for (let statement of BROWSER_TABLES) db3.exec(statement);
}
let BROWSER_TABLES, BrowserSiteStore;


    BROWSER_TABLES = [
      `CREATE TABLE IF NOT EXISTS workbench_browser_sites (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    site TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_used_at TEXT
  )`,
      "CREATE UNIQUE INDEX IF NOT EXISTS idx_workbench_browser_sites_site ON workbench_browser_sites (account_id, site)"
    ];
    BrowserSiteStore = class {
      db;
      constructor(db3, opts = {}) {
        this.db = db3, opts.ensureSchema !== !1 && initBrowserSchema(db3);
      }
      list(accountId) {
        return accountId ? this.db.prepare("SELECT site, created_at, last_used_at FROM workbench_browser_sites WHERE account_id = ? ORDER BY site").all(accountId).map((r) => ({ site: r.site, createdAt: r.created_at, lastUsedAt: r.last_used_at })) : [];
      }
      isApproved(accountId, site) {
        return !accountId || !isSiteKey(site) ? !1 : !!this.db.prepare("SELECT 1 FROM workbench_browser_sites WHERE account_id = ? AND site = ?").get(accountId, site);
      }
      /** Idempotent; refuses anything that is not a plain site key. */
      approve(accountId, site) {
        return !accountId || !isSiteKey(site) ? !1 : (this.db.prepare(`INSERT INTO workbench_browser_sites (id, account_id, site, created_at, last_used_at) VALUES (?, ?, ?, ?, NULL)
      ON CONFLICT (account_id, site) DO NOTHING`).run(newUuid(), accountId, site, nowIso()), !0);
      }
      touch(accountId, site) {
        !accountId || !isSiteKey(site) || this.db.prepare("UPDATE workbench_browser_sites SET last_used_at = ? WHERE account_id = ? AND site = ?").run(nowIso(), accountId, site);
      }
      /** Revoke one site for one account; other accounts and other sites are untouched. */
      revoke(accountId, site) {
        return !accountId || !isSiteKey(site) ? !1 : this.db.prepare("DELETE FROM workbench_browser_sites WHERE account_id = ? AND site = ?").run(accountId, site).changes > 0;
      }
    };

export { BROWSER_TABLES, BrowserSiteStore, initBrowserSchema };
