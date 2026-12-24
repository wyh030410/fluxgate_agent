#!/usr/bin/env node
// Prepares the profile of lm-limits.cjs for its second run: the session "Order cards" gets a memory_recall notice (the
// engine sends one only when its server-side selector picks memories), and "Remote work" becomes an SSH session.
// Synthetic data; the app must not be running. Usage: node tools/smoke/ui/seed-limits.mjs --user-data <dir>
import crypto from "node:crypto";
import path from "node:path";
import { createRequire } from "node:module";
import { assertScratchPath } from "./paths.mjs";

const args = process.argv.slice(2), at = args.indexOf("--user-data");
let userData;
try { userData = assertScratchPath(at >= 0 ? args[at + 1] : null, "--user-data"); } catch (e) { console.error(e.message); process.exit(2); }
const db = new (createRequire(import.meta.url)("better-sqlite3"))(path.join(userData, "data", "studio.sqlite3"), { fileMustExist: true });
const session = (title) => db.prepare("SELECT * FROM workbench_sessions WHERE title = ?").get(title);
db.transaction(() => {
  const s = session("Order cards"), memory = path.join(userData, "data", "projects", "memory");
  const payload = { level: "info", key: "memory_recall", text: "", source: "engine", memories: [
    { path: path.join(memory, "build.md"), scope: "personal" }, { path: path.join(memory, "gone.md"), scope: "personal" }, { path: null, scope: "personal", text: "The user prefers short answers and runs the tests with pnpm." }
  ] };
  db.prepare("INSERT INTO workbench_events (id, account_id, session_id, seq, turn_id, kind, v, ts, payload_json) VALUES (?, ?, ?, ?, NULL, 'notification', 1, ?, ?)").run(crypto.randomUUID(), s.account_id, s.id, s.last_seq + 1, new Date().toISOString(), JSON.stringify(payload));
  db.prepare("UPDATE workbench_sessions SET last_seq = last_seq + 1 WHERE id = ?").run(s.id);
  const r = session("Remote work"), row = db.prepare("SELECT id, payload_json FROM workbench_events WHERE session_id = ? AND kind = 'session.created'").get(r.id);
  db.prepare("UPDATE workbench_sessions SET runner_kind = 'ssh' WHERE id = ?").run(r.id);
  db.prepare("UPDATE workbench_events SET payload_json = ? WHERE id = ?").run(JSON.stringify({ ...JSON.parse(row.payload_json), runnerKind: "ssh" }), row.id);
})();
db.close();
