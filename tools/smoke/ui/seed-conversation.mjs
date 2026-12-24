#!/usr/bin/env node
// Makes the only conversation of a hidden-run profile long: appends <n> messages to its event log. "zebrafish" is only
// in message 3 (twice), "quokka" in every 40th answer. Synthetic data; the app must not be running.
// Usage: node tools/smoke/ui/seed-conversation.mjs --user-data <dir> [--messages 200]
import crypto from "node:crypto";
import path from "node:path";
import { createRequire } from "node:module";
import { assertScratchPath } from "./paths.mjs";

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
let userData;
try { userData = assertScratchPath(opt("--user-data", null), "--user-data"); } catch (e) { console.error(e.message); process.exit(2); }
const db = new (createRequire(import.meta.url)("better-sqlite3"))(path.join(userData, "data", "studio.sqlite3"), { fileMustExist: true });
const session = db.prepare("SELECT id, account_id, last_seq FROM workbench_sessions ORDER BY last_seq DESC LIMIT 1").get();
const like = (kind) => JSON.parse(db.prepare("SELECT payload_json FROM workbench_events WHERE session_id = ? AND kind = ? LIMIT 1").get(session.id, kind).payload_json);
const user = like("message.user"), reply = like("assistant.message");
const insert = db.prepare("INSERT INTO workbench_events (id, account_id, session_id, seq, turn_id, kind, v, ts, payload_json) VALUES (?, ?, ?, ?, NULL, ?, 1, ?, ?)");
const messages = Number(opt("--messages", "200"));
let seq = session.last_seq;
db.transaction(() => {
  const add = (kind, payload) => insert.run(crypto.randomUUID(), session.account_id, session.id, ++seq, kind, new Date().toISOString(), JSON.stringify(payload));
  for (let i = 1; i <= messages; i++) {
    const messageId = crypto.randomUUID();
    if (i % 2 === 0) add("assistant.message", { ...reply, messageId, text: `**回复 ${i}**\n\n${"这是一段用来占位的文字。".repeat(3 + (i % 5) * 4)}\n\n- one\n- two${i % 40 === 0 ? "\n\n**quo**kka here" : ""}` });
    else add("message.user", { ...user, messageId, text: i === 3 ? "please find the Zebrafish, a zebrafish in message 3" : `question ${i}` });
  }
  db.prepare("UPDATE workbench_sessions SET last_seq = ? WHERE id = ?").run(seq, session.id);
})();
db.close();
console.log(`appended ${messages} messages to ${session.id}`);
