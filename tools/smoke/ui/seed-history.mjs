#!/usr/bin/env node
// Seeds synthetic past work into a hidden-run profile (QA 0.6.4 D-1 scenario): one short drama with an
// episode, one director project with a scene, one image quick session. Run it after a first
// tools/smoke/ui/run.mjs launch created <user-data>/data/studio.sqlite3. Synthetic data only.
// Usage: node tools/smoke/ui/seed-history.mjs --user-data <dir>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

import { assertScratchPath } from "./paths.mjs";
// Arguments are checked before anything else is loaded or opened.
const args = process.argv.slice(2);
const i = args.indexOf("--user-data");
let userData;
try { userData = assertScratchPath(i >= 0 ? args[i + 1] : null, "--user-data"); } catch (e) { console.error(e.message); process.exit(2); }
const file = path.join(userData, "data", "studio.sqlite3");
if (!fs.existsSync(file)) { console.error(`${file} not found: launch the app once with run.mjs first`); process.exit(2); }
const Database = createRequire(import.meta.url)("better-sqlite3");
const db = new Database(file);
const ts = "2026-11-20 10:00:00";
db.transaction(() => {
  const d = db.prepare("INSERT INTO dramas (title, description, status, created_at, updated_at) VALUES (?, ?, 'draft', ?, ?)").run("合成短剧QA064", "synthetic", ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO episodes (drama_id, episode_number, title, content, status, created_at, updated_at) VALUES (?, 1, '第一集', '合成剧本内容', 'draft', ?, ?)").run(d, ts, ts);
  const p = db.prepare("INSERT INTO director_projects (title, aspect_ratio, created_at, updated_at) VALUES (?, '16:9', ?, ?)").run("合成导演台QA064", ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO director_scenes (project_id, title, sort_order, created_at, updated_at) VALUES (?, '第1场', 0, ?, ?)").run(p, ts, ts);
  db.prepare("INSERT INTO quick_sessions (title, kind, created_at, updated_at) VALUES (?, 'image', ?, ?)").run("合成图片会话QA064", ts, ts);
})();
db.close();
console.log(`seeded synthetic past work into ${file}`);
