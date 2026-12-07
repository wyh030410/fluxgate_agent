// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { schema_exports } from "./schema";
import { initSqliteSchema } from "./sqlite-schema";
import { applyBundledCatalog, startBackgroundSync, style_catalog_exports } from "../services/style-catalog";
import { isPackagedRelease } from "../utils/provider-lock";
import { FLUXGATE_SITE_HOST } from "../workbench/contracts/site-urls";
import { clearRequestFromEnv, wipeWorkbenchTables } from "../workbench/local-data";

import fs from "fs";
import path2 from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
function initDb() {
  initSqliteSchema(sqlite);
  let ts2 = (/* @__PURE__ */ new Date()).toISOString();
  sqlite.prepare(`
    INSERT INTO ai_service_providers (name, display_name, service_type, provider, default_url, preset_models, description, is_active, created_at, updated_at)
    SELECT 'anthropic', 'Anthropic Claude', 'text', 'anthropic',
           'https://api.anthropic.com',
           '["claude-sonnet-5-5","claude-opus-5-5","claude-haiku-5-5"]',
           '\u9884\u7559 Trans \u7F51\u5173\uFF1A\u5C06\u5730\u5740\u66FF\u6362\u4E3A ${FLUXGATE_SITE_HOST} \u5E76\u586B\u5165 Trans Key \u5373\u53EF\u63A5\u5165\uFF08DESIGN \xA711\uFF09',
           1, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM ai_service_providers WHERE provider = 'anthropic' AND service_type = 'text')
  `).run(ts2, ts2);
}
function getInsertId(result2) {
  let res = result2;
  if (res?.lastInsertRowid === void 0 || res.lastInsertRowid === null)
    throw new Error("SQLite insert did not return lastInsertRowid");
  return Number(res.lastInsertRowid);
}
let import_dotenv, __dirname2, repoRoot, dbPath, sqlite, db;

    import_dotenv = __toESM(require_main(), 1);






    isPackagedRelease() || import_dotenv.default.config({ quiet: !0 });
    __dirname2 = path2.dirname(fileURLToPath(import.meta.url)), repoRoot = path2.resolve(__dirname2, "../../.."), dbPath = process.env.SQLITE_PATH || path2.join(repoRoot, "data", "studio.sqlite3");
    fs.mkdirSync(path2.dirname(dbPath), { recursive: !0 });
    sqlite = new Database(dbPath);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("busy_timeout = 5000");
    sqlite.pragma("synchronous = NORMAL");
    initDb();
    {
      let request = clearRequestFromEnv();
      if (request) {
        let r = wipeWorkbenchTables(sqlite);
        console.log(`[workbench] local data cleared (request ${request.slice(0, 8)}): ${r.tables} tables, ${r.rows} rows`);
      }
    }
    db = drizzle(sqlite, { schema: schema_exports });
    Promise.resolve().then(() => (init_style_catalog2(), style_catalog_exports)).then(({ applyBundledCatalog: applyBundledCatalog2, startBackgroundSync: startBackgroundSync2 }) => {
      try {
        applyBundledCatalog2();
      } catch (e10) {
        console.warn("[StyleCatalog] \u5185\u7F6E\u76EE\u5F55\u5E94\u7528\u5931\u8D25\uFF1A", e10);
      }
      startBackgroundSync2();
    }).catch((e10) => console.warn("[StyleCatalog] \u6A21\u5757\u52A0\u8F7D\u5931\u8D25\uFF1A", e10));

export { __dirname2, db, dbPath, getInsertId, import_dotenv, initDb, repoRoot, sqlite };
