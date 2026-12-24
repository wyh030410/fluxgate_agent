#!/usr/bin/env node
// Seeds synthetic past work into a hidden-run profile (QA 0.6.4 D-1 scenario): one short drama with an
// episode, one director project with a scene, one image quick session, one text chat, one assistant thread. Run it after a first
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
  const e = db.prepare("INSERT INTO episodes (drama_id, episode_number, title, content, script_content, status, created_at, updated_at) VALUES (?, 1, '第一集', '合成剧本内容', '合成的旧剧本', 'draft', ?, ?)").run(d, ts, ts).lastInsertRowid;
  const c = db.prepare("INSERT INTO characters (drama_id, name, role, description, created_at, updated_at) VALUES (?, '合成角色', '主角', 'synthetic', ?, ?)").run(d, ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO episode_characters (episode_id, character_id, created_at) VALUES (?, ?, ?)").run(e, c, ts);
  db.prepare("INSERT INTO storyboards (episode_id, storyboard_number, title, description, video_prompt, created_at, updated_at) VALUES (?, 1, '合成分镜', '合成画面', '合成视频提示词', ?, ?)").run(e, ts, ts);
  const p = db.prepare("INSERT INTO director_projects (title, aspect_ratio, created_at, updated_at) VALUES (?, '16:9', ?, ?)").run("合成导演台QA064", ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO director_scenes (project_id, title, sort_order, created_at, updated_at) VALUES (?, '第1场', 0, ?, ?)").run(p, ts, ts);
  db.prepare("INSERT INTO quick_sessions (title, kind, created_at, updated_at) VALUES (?, 'image', ?, ?)").run("合成图片会话QA064", ts, ts);
  db.prepare("INSERT INTO quick_sessions (title, kind, created_at, updated_at) VALUES (?, 'ecom', ?, ?)").run("合成电商会话QA070", ts, ts);
  const d2 = db.prepare("INSERT INTO dramas (title, status, created_at, updated_at) VALUES ('合成空短剧QA070', 'draft', ?, ?)").run(ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO episodes (drama_id, episode_number, title, content, status, created_at, updated_at) VALUES (?, 1, '空的一集', '合成内容', 'draft', ?, ?)").run(d2, ts, ts);
  // An old quick text chat and an old assistant conversation: kept, but not shown any more.
  const q = db.prepare("INSERT INTO quick_sessions (title, kind, created_at, updated_at) VALUES (?, 'chat', ?, ?)").run("合成文字对话QA070", ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO quick_messages (session_id, role, kind, content, status, created_at, updated_at) VALUES (?, 'assistant', 'text', 'synthetic', 'done', ?, ?)").run(q, ts, ts);
  const a = db.prepare("INSERT INTO assistant_threads (project_type, project_id, stage_key, scope_key, provider_session_seed, title, created_at, updated_at) VALUES ('drama', ?, 'plan', 'plan', 'seed', '合成助手对话QA070', ?, ?)").run(d, ts, ts).lastInsertRowid;
  db.prepare("INSERT INTO assistant_messages (thread_id, role, content, status, created_at) VALUES (?, 'user', 'synthetic', 'done', ?)").run(a, ts);
})();
db.close();
console.log(`seeded synthetic past work into ${file}`);
