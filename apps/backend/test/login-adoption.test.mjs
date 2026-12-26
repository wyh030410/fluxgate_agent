// QA r3 D6: a session written while signed out (account `local:<install>`) disappeared after login
// (account `fluxgate:<id>`) with SESSION_NOT_FOUND, its rows still on disk. On login the workbench now
// adopts the signed-out conversations into the account: content rows move, credentials / grants /
// settings stay local, collisions are left alone, attachment and transcript files are copied (never
// overwritten, local copies kept). These tests run the real module against a SQLite database.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");
const generated = path.resolve("test/.generated/login-adoption");
const LOCAL = "local:0123456789abcdef0123456789abcdef";
const ACCOUNT = "fluxgate:4242";
let mod;

test.before(async () => {
  await rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "login-adoption.mjs");
  await build({ entryPoints: ["test/login-adoption-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function fixture(name) {
  const root = path.join(generated, name);
  fs.mkdirSync(root, { recursive: true });
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE workbench_projects (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, title TEXT, settings_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL DEFAULT '2026-01-01', archived_at TEXT);
    CREATE TABLE workbench_sessions (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, project_id TEXT, title TEXT, engine_session_id TEXT);
    CREATE TABLE workbench_project_session_options (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, session_id TEXT, project_id TEXT);
    CREATE TABLE workbench_events (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, session_id TEXT, payload TEXT);
    CREATE TABLE workbench_approvals (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, rule TEXT);
    CREATE TABLE workbench_credentials_secrets (account_id TEXT NOT NULL, kind TEXT, value TEXT, UNIQUE (account_id, kind));
    CREATE TABLE workbench_mcp_servers (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, name TEXT);
    CREATE TABLE workbench_settings (scope TEXT, owner TEXT, key TEXT, value_json TEXT, PRIMARY KEY (scope, owner, key));
    CREATE TABLE workbench_worktree_trees (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, session_id TEXT NOT NULL, UNIQUE (account_id, session_id));
  `);
  const ins = (sql, ...a) => db.prepare(sql).run(...a);
  ins("INSERT INTO workbench_projects (id, account_id, title) VALUES ('p-local', ?, 'scratch')", LOCAL);
  ins("INSERT INTO workbench_projects (id, account_id, title) VALUES ('p-acct', ?, 'existing')", ACCOUNT);
  ins("INSERT INTO workbench_sessions VALUES ('s-draft', ?, 'p-local', 'draft while logged out', 'eng-draft')", LOCAL);
  ins("INSERT INTO workbench_sessions VALUES ('s-acct', ?, 'p-acct', 'account session', 'eng-acct')", ACCOUNT);
  ins("INSERT INTO workbench_events VALUES ('e1', ?, 's-draft', 'send while logged out')", LOCAL);
  ins("INSERT INTO workbench_approvals VALUES ('a1', ?, 'Bash(*)')", LOCAL);
  ins("INSERT INTO workbench_credentials_secrets VALUES (?, 'anthropic_key', 'enc')", LOCAL);
  ins("INSERT INTO workbench_mcp_servers VALUES ('m1', ?, 'local-mcp')", LOCAL);
  ins("INSERT INTO workbench_settings VALUES ('account', ?, 'permission.mode', '\"bypass\"')", LOCAL);
  // collision: the account already has a worktree row for the same session id
  ins("INSERT INTO workbench_worktree_trees VALUES ('w-local', ?, 's-x')", LOCAL);
  ins("INSERT INTO workbench_worktree_trees VALUES ('w-acct', ?, 's-x')", ACCOUNT);
  const attachmentsDir = path.join(root, "attachments");
  const hex = (a) => Buffer.from(a).toString("hex");
  fs.mkdirSync(path.join(attachmentsDir, hex(LOCAL)), { recursive: true });
  const att = (id, sessionId) => {
    fs.writeFileSync(path.join(attachmentsDir, hex(LOCAL), `${id}.bin`), `bytes-${id}`);
    fs.writeFileSync(path.join(attachmentsDir, hex(LOCAL), `${id}.json`), JSON.stringify({ sessionId, info: { attachmentId: id, name: `${id}.txt` } }));
  };
  att("att-draft", "s-draft");
  att("att-other", "s-elsewhere");
  const tLocal = path.join(mod.engineConfigDir(root, LOCAL, "fluxgate"), "projects", "proj");
  const tAcct = path.join(mod.engineConfigDir(root, ACCOUNT, "fluxgate"), "projects", "proj");
  fs.mkdirSync(tLocal, { recursive: true });
  fs.mkdirSync(tAcct, { recursive: true });
  fs.writeFileSync(path.join(tLocal, "eng-draft.jsonl"), "draft transcript");
  fs.mkdirSync(path.join(tLocal, "eng-draft", "subagents"), { recursive: true });
  fs.writeFileSync(path.join(tLocal, "eng-draft", "subagents", "a.jsonl"), "draft subagent");
  fs.writeFileSync(path.join(tLocal, "eng-old.jsonl"), "transcript of a draft adopted earlier by someone else");
  fs.writeFileSync(path.join(tLocal, "eng-acct.jsonl"), "local-version");
  fs.writeFileSync(path.join(tAcct, "eng-acct.jsonl"), "account-version");
  return { db, root, attachmentsDir, hex, tLocal, tAcct };
}
const owner = (db, table, id) => db.prepare(`SELECT account_id FROM ${table} WHERE id = ?`).get(id)?.account_id;

test("login adopts the signed-out session and its messages; secrets, grants and settings stay local", async () => {
  const f = fixture("adopt");
  const released = [];
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, beforeMigrate: (from) => { released.push(from); } });
  assert.deepEqual(released, [LOCAL], "engines of the local account are released first");
  assert.equal(owner(f.db, "workbench_sessions", "s-draft"), ACCOUNT, "draft session is now visible to the account");
  assert.equal(owner(f.db, "workbench_projects", "p-local"), ACCOUNT);
  assert.equal(owner(f.db, "workbench_events", "e1"), ACCOUNT, "its messages move with it");
  assert.equal(owner(f.db, "workbench_sessions", "s-acct"), ACCOUNT, "existing account data untouched");
  assert.equal(owner(f.db, "workbench_approvals", "a1"), LOCAL, "permission grants are not widened onto the account");
  assert.equal(owner(f.db, "workbench_mcp_servers", "m1"), LOCAL, "extensions stay local");
  assert.equal(f.db.prepare("SELECT account_id FROM workbench_credentials_secrets").get().account_id, LOCAL, "credentials stay local");
  assert.equal(f.db.prepare("SELECT owner FROM workbench_settings").get().owner, LOCAL, "settings stay local");
  assert.equal(owner(f.db, "workbench_worktree_trees", "w-local"), LOCAL, "a colliding row is left where it was");
  assert.equal(owner(f.db, "workbench_worktree_trees", "w-acct"), ACCOUNT, "and the account's row is not overwritten");
  assert.deepEqual(result.kept, { workbench_worktree_trees: 1 });
  assert.equal(result.sessions, 1);
  // attachments of moved sessions are copied, the local copy stays, others are not copied
  const dst = path.join(f.attachmentsDir, f.hex(ACCOUNT));
  assert.equal(fs.readFileSync(path.join(dst, "att-draft.bin"), "utf8"), "bytes-att-draft");
  assert.ok(!fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.bin")), "moved: no copy left with the local account");
  assert.ok(!fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.json")));
  assert.ok(fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-other.bin")), "attachments of other sessions stay");
  assert.ok(!fs.existsSync(path.join(dst, "att-other.bin")), "attachments of other sessions are not copied");
  assert.equal(result.attachments, 1);
  // transcripts: only those of the adopted sessions, copied without overwriting; nothing deleted
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "draft transcript");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft", "subagents", "a.jsonl"), "utf8"), "draft subagent");
  assert.ok(!fs.existsSync(path.join(f.tAcct, "eng-old.jsonl")), "transcripts of other sessions are not copied");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-acct.jsonl"), "utf8"), "account-version", "existing transcript not overwritten");
  assert.ok(!fs.existsSync(path.join(f.tLocal, "eng-draft.jsonl")), "moved: no transcript copy left with the local account");
  assert.ok(!fs.existsSync(path.join(f.tLocal, "eng-draft")), "and its emptied folder is gone");
  assert.ok(fs.existsSync(path.join(f.tLocal, "eng-old.jsonl")), "transcripts of other sessions stay");
  assert.equal(result.transcripts, 2);
  // idempotent: nothing left to adopt
  assert.equal(await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT }), null);
});

test("adoption only runs local -> Fluxgate account", async () => {
  const f = fixture("direction");
  assert.equal(await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, from: LOCAL, to: LOCAL }), null);
  assert.equal(await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, from: ACCOUNT, to: "fluxgate:1" }), null);
  assert.equal(owner(f.db, "workbench_sessions", "s-draft"), LOCAL);
});

test("the table filter keeps secrets and grants local even for tables not listed by name", () => {
  const db = new Database(":memory:");
  db.exec(`CREATE TABLE workbench_future_secret_store (account_id TEXT); CREATE TABLE workbench_future_grants (account_id TEXT);
           CREATE TABLE workbench_future_notes (account_id TEXT); CREATE TABLE workbench_no_owner (x TEXT);`);
  assert.deepEqual(mod.adoptableTables(db), ["workbench_future_notes"]);
});

test("the login hook adopts before the login completes; a busy local session is retried", async () => {
  const f = fixture("wiring");
  let signedIn = false, busy = true;
  const logs = [];
  const wiring = mod.wireLoginAdoption({
    db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir,
    from: () => LOCAL, to: () => (signedIn ? ACCOUNT : LOCAL), retryMs: 30,
    beforeMigrate: () => { if (busy) throw Object.assign(new Error("stop running sessions before moving them"), { code: "SESSION_BUSY" }); },
    log: { log: (m) => logs.push(m), warn: (m) => logs.push(m) }
  });
  try {
    assert.equal(owner(f.db, "workbench_sessions", "s-draft"), LOCAL, "nothing happens while signed out");
    signedIn = true;
    await mod.runAccountReadyHooks("login");
    assert.equal(owner(f.db, "workbench_sessions", "s-draft"), LOCAL, "a busy session postpones the move");
    assert.ok(logs.some((l) => /adopting signed-out work failed \(login\)/.test(l)));
    busy = false;
    const end = Date.now() + 5000;
    while (owner(f.db, "workbench_sessions", "s-draft") !== ACCOUNT && Date.now() < end) await new Promise((r) => setTimeout(r, 20));
    assert.equal(owner(f.db, "workbench_sessions", "s-draft"), ACCOUNT, "the retry adopts it");
    assert.ok(logs.some((l) => /adopted signed-out work .*\(retry\): 1 session\(s\)/.test(l)));
    assert.ok(!logs.join("\n").includes("s-draft"), "logs carry counts, not ids");
  } finally {
    wiring.dispose();
  }
  // a disposed wiring no longer reacts to logins
  f.db.prepare("INSERT INTO workbench_sessions VALUES ('s-later', ?, 'p-acct', 'later', null)").run(LOCAL);
  await mod.runAccountReadyHooks("login");
  assert.equal(owner(f.db, "workbench_sessions", "s-later"), LOCAL);
});

// ---- account ownership (shared computer, A then B) ------------------------------------------------
const A = "fluxgate:1001";
const B = "fluxgate:1002";
function ownership(name) {
  const f = fixture(name);
  const ins = (sql, ...a) => f.db.prepare(sql).run(...a);
  // A's own work, created while A was signed in, before A signed out
  ins("INSERT INTO workbench_projects (id, account_id, title) VALUES ('p-a', ?, 'A repo')", A);
  ins("INSERT INTO workbench_sessions VALUES ('s-a', ?, 'p-a', 'A session', 'eng-a')", A);
  ins("INSERT INTO workbench_events VALUES ('ea', ?, 's-a', 'A message')", A);
  // a stray local row that points at A's session (e.g. written after A signed out)
  ins("INSERT INTO workbench_events VALUES ('stray', ?, 's-a', 'local row about A session')", LOCAL);
  ins("INSERT INTO workbench_project_session_options VALUES ('o-stray', ?, 's-a', 'p-a')", LOCAL);
  return f;
}
const adopt = (f, to) => mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to });
const sessionsOf = (db, acct) => db.prepare("SELECT id FROM workbench_sessions WHERE account_id = ? ORDER BY id").all(acct).map((r) => r.id);

test("shared computer: B signing in never claims A's sessions; drafts made after A signed out go to B", async () => {
  const f = ownership("shared");
  // the fixture's 's-draft' was written while nobody was signed in (after A signed out, before B)
  await adopt(f, B);
  assert.deepEqual(sessionsOf(f.db, A), ["s-a"], "A's session stays A's");
  assert.ok(sessionsOf(f.db, B).includes("s-draft"), "the anonymous draft goes to the next account (B), not back to A");
  assert.equal(owner(f.db, "workbench_events", "ea"), A, "A's messages stay with A");
  assert.equal(owner(f.db, "workbench_events", "stray"), LOCAL, "a local row tied to A's session is not carried to B");
  assert.equal(owner(f.db, "workbench_project_session_options", "o-stray"), LOCAL);
  assert.ok(!fs.existsSync(path.join(mod.engineConfigDir(f.root, B, "fluxgate"), "projects", "proj", "eng-a.jsonl")));
  // A signs in again: nothing of B's arrives, A's history is intact
  assert.equal(await adopt(f, A), null, "no drafts left: nothing to adopt for A");
  assert.deepEqual(sessionsOf(f.db, A), ["s-a"]);
  assert.ok(sessionsOf(f.db, B).includes("s-draft"));
});

test("drafts are adopted exactly once: repeated sign-in / restore of the same account changes nothing", async () => {
  const f = ownership("once");
  const first = await adopt(f, A);
  assert.equal(first.sessions, 1);
  const snapshot = () => JSON.stringify(["workbench_projects", "workbench_sessions", "workbench_events"].map((t) => f.db.prepare(`SELECT * FROM ${t} ORDER BY 1`).all()));
  const after = snapshot();
  assert.equal(await adopt(f, A), null, "second sign-in of A");
  assert.equal(await adopt(f, A), null, "restore after restart");
  assert.equal(snapshot(), after, "no duplicate rows, nothing moved again");
  assert.equal(f.db.prepare("SELECT COUNT(*) n FROM workbench_sessions WHERE id = 's-draft'").get().n, 1);
  // B later signs in with no new drafts: gets nothing of A's (including the draft A adopted)
  assert.equal(await adopt(f, B), null);
  assert.deepEqual(sessionsOf(f.db, B), []);
});

test("a session created while A is signed in is never a draft, even after A signs out", async () => {
  const f = ownership("never-draft");
  f.db.prepare("DELETE FROM workbench_sessions WHERE account_id = ?").run(LOCAL);
  f.db.prepare("DELETE FROM workbench_projects WHERE account_id = ?").run(LOCAL);
  // A signed out: the local account has no sessions; A's session keeps owner fluxgate:1001
  assert.equal(await adopt(f, B), null, "nothing anonymous to adopt");
  assert.deepEqual(sessionsOf(f.db, A), ["s-a"]);
  assert.deepEqual(sessionsOf(f.db, B), []);
});

test("No-folder drafts join the account's own No-folder project instead of adding a second one", async () => {
  const f = ownership("nofolder");
  const ins = (sql, ...a) => f.db.prepare(sql).run(...a);
  ins("INSERT INTO workbench_projects (id, account_id, title, settings_json) VALUES ('nf-local', ?, 'No folder', '{\"noFolder\":true,\"appManaged\":true}')", LOCAL);
  ins("INSERT INTO workbench_projects (id, account_id, title, settings_json) VALUES ('nf-b', ?, 'No folder', '{\"noFolder\":true,\"appManaged\":true}')", B);
  ins("INSERT INTO workbench_sessions VALUES ('s-nf', ?, 'nf-local', 'scratch draft', null)", LOCAL);
  ins("INSERT INTO workbench_project_session_options VALUES ('o-nf', ?, 's-nf', 'nf-local')", LOCAL);
  const memory = (id, files = null) => {
    const d = path.join(f.root, "workbench", "projects", id, "memory");
    if (files) { fs.mkdirSync(d, { recursive: true }); for (const [n, t] of Object.entries(files)) fs.writeFileSync(path.join(d, n), t); }
    return Object.fromEntries(fs.readdirSync(d).sort().map((n) => [n, fs.readFileSync(path.join(d, n), "utf8")]));
  };
  memory("nf-local", { "MEMORY.md": "- [Tea](user.md)\n", "user.md": "likes tea" });
  memory("nf-b", { "MEMORY.md": "- [Name](user.md)\n", "user.md": "is B" });
  await adopt(f, B);
  assert.deepEqual(memory("nf-b"), { "MEMORY.md": "- [Name](user.md)\n- [Tea](user-2.md)\n", "user-2.md": "likes tea", "user.md": "is B" }, "what the chats remembered joins B's memory");
  assert.deepEqual(memory("nf-local"), {}, "nothing of it is left for the next signed-out user");
  const nf = f.db.prepare("SELECT id FROM workbench_projects WHERE account_id = ? AND settings_json LIKE '%noFolder%'").all(B).map((r) => r.id);
  assert.deepEqual(nf, ["nf-b"], "still one No-folder project for B");
  assert.equal(f.db.prepare("SELECT project_id FROM workbench_sessions WHERE id = 's-nf'").get().project_id, "nf-b");
  assert.equal(owner(f.db, "workbench_sessions", "s-nf"), B);
  assert.deepEqual(f.db.prepare("SELECT account_id, project_id FROM workbench_project_session_options WHERE id = 'o-nf'").get(), { account_id: B, project_id: "nf-b" });
  assert.equal(owner(f.db, "workbench_projects", "nf-local"), LOCAL, "the emptied local container stays (nothing deleted)");
  assert.equal(await adopt(f, B), null, "an empty local No-folder container is not pending work");
});

// ---- Security follow-up item 2: tables whose session columns are not called session_id --------------
test("rows move only with the moved sessions, whatever the session column is called", async () => {
  const f = fixture("narrow");
  f.db.exec(`
    CREATE TABLE workbench_orchestrator_links (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, child_session_id TEXT NOT NULL, parent_session_id TEXT NOT NULL);
    CREATE TABLE workbench_orchestrator_messages (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, from_session_id TEXT NOT NULL, to_session_id TEXT NOT NULL, body TEXT);
    CREATE TABLE workbench_orchestrator_reports (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, side_session_id TEXT NOT NULL, lead_session_id TEXT NOT NULL);
    CREATE TABLE workbench_commands (command_id TEXT PRIMARY KEY, account_id TEXT NOT NULL, type TEXT, result_json TEXT);
    CREATE TABLE workbench_domain_events (cursor INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT, account_id TEXT NOT NULL, payload_json TEXT);
    CREATE TABLE workbench_environments_saved (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, name TEXT, projects TEXT NOT NULL);
  `);
  const ins = (sql, ...a) => f.db.prepare(sql).run(...a);
  // s-draft is a draft of the local account; s-stuck is a local session that will not move (collision)
  ins("INSERT INTO workbench_orchestrator_links VALUES ('l-ok', ?, 's-draft', 's-draft')", LOCAL);
  ins("INSERT INTO workbench_orchestrator_links VALUES ('l-foreign', ?, 's-draft', 's-acct')", LOCAL);
  ins("INSERT INTO workbench_orchestrator_messages VALUES ('m-ok', ?, 's-draft', 's-draft', 'hi')", LOCAL);
  ins("INSERT INTO workbench_orchestrator_messages VALUES ('m-foreign', ?, 's-acct', 's-draft', 'about another account session')", LOCAL);
  ins("INSERT INTO workbench_orchestrator_reports VALUES ('r-foreign', ?, 's-other', 's-other')", LOCAL);
  ins("INSERT INTO workbench_commands VALUES ('c1', ?, 'session.create', '{}')", LOCAL);
  ins("INSERT INTO workbench_domain_events (id, account_id, payload_json) VALUES ('d1', ?, '{}')", LOCAL);
  ins("INSERT INTO workbench_environments_saved VALUES ('env-ok', ?, 'draft env', '[\"p-local\"]')", LOCAL);
  ins("INSERT INTO workbench_environments_saved VALUES ('env-mixed', ?, 'mixed env', '[\"p-local\",\"p-acct\"]')", LOCAL);
  ins("INSERT INTO workbench_environments_saved VALUES ('env-empty', ?, 'no projects', '[]')", LOCAL);
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT });
  assert.equal(owner(f.db, "workbench_sessions", "s-draft"), ACCOUNT);
  assert.equal(owner(f.db, "workbench_orchestrator_links", "l-ok"), ACCOUNT, "a link between moved sessions moves");
  assert.equal(owner(f.db, "workbench_orchestrator_links", "l-foreign"), LOCAL, "a link to a session that does not move stays");
  assert.equal(owner(f.db, "workbench_orchestrator_messages", "m-ok"), ACCOUNT);
  assert.equal(owner(f.db, "workbench_orchestrator_messages", "m-foreign"), LOCAL, "a message from another account's session is not carried along");
  assert.equal(owner(f.db, "workbench_orchestrator_reports", "r-foreign"), LOCAL);
  assert.equal(f.db.prepare("SELECT account_id FROM workbench_commands").get().account_id, LOCAL, "the command cache is not tied to a session: stays");
  assert.equal(f.db.prepare("SELECT account_id FROM workbench_domain_events").get().account_id, LOCAL, "the notification journal stays");
  assert.equal(owner(f.db, "workbench_environments_saved", "env-ok"), ACCOUNT, "a saved environment of moved projects only moves");
  assert.equal(owner(f.db, "workbench_environments_saved", "env-mixed"), LOCAL, "one that also names a project that does not move stays");
  assert.equal(owner(f.db, "workbench_environments_saved", "env-empty"), LOCAL, "one without projects is account-level data: stays");
  assert.equal(result.moved.workbench_orchestrator_links, 1);
});

// ---- Security follow-up item 3: file transfer outside the transaction -------------------------------
test("a failed file copy leaves no partial file, stays queued and is completed by the retry", async () => {
  const f = fixture("files-retry");
  let failures = 2;
  const flaky = { copyFile: (src, dst) => { if (failures > 0) { failures--; fs.writeFileSync(dst, "partial"); throw Object.assign(new Error("busy"), { code: "EBUSY" }); } fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL); }, removeFile: (file) => fs.rmSync(file, { force: true }) };
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, fileOps: flaky });
  assert.equal(owner(f.db, "workbench_sessions", "s-draft"), ACCOUNT, "the rows moved");
  assert.equal(result.filesPending, 1, "the session's files are not complete yet");
  const q = () => f.db.prepare("SELECT attempts, last_error, done_at IS NOT NULL AS done, outcome FROM workbench_adoption_files WHERE session_id = 's-draft'").get();
  assert.deepEqual({ ...q() }, { attempts: 1, last_error: "EBUSY", done: 0, outcome: null }, "queued with the error code, no path");
  const dstDir = path.join(f.attachmentsDir, f.hex(ACCOUNT));
  for (const name of fs.existsSync(dstDir) ? fs.readdirSync(dstDir) : []) assert.ok(!/partial|\.tmp$/.test(fs.readFileSync(path.join(dstDir, name), "utf8")) && !name.endsWith(".tmp"), `no partial file left: ${name}`);
  // the retry (here: the next run with a healthy disk) completes it; nothing is copied twice
  const again = mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir });
  assert.equal(again.pending, 0);
  assert.equal(q().done, 1);
  assert.equal(q().outcome, "ok");
  assert.equal(fs.readFileSync(path.join(dstDir, "att-draft.bin"), "utf8"), "bytes-att-draft");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "draft transcript");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft", "subagents", "a.jsonl"), "utf8"), "draft subagent");
  assert.equal(mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir }).pending, 0, "idempotent");
});

test("an existing identical file counts as transferred; a different one is never overwritten", async () => {
  const f = fixture("files-exist");
  const dstDir = path.join(f.attachmentsDir, f.hex(ACCOUNT));
  fs.mkdirSync(dstDir, { recursive: true });
  fs.writeFileSync(path.join(dstDir, "att-draft.bin"), "bytes-att-draft"); // same bytes (an earlier interrupted run)
  fs.mkdirSync(f.tAcct, { recursive: true });
  fs.writeFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "the account's own different file");
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT });
  assert.equal(result.filesPending, 0);
  assert.ok(fs.existsSync(path.join(dstDir, "att-draft.json")), "the rest of the attachment was placed (EEXIST no longer aborts the loop)");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "the account's own different file", "not overwritten");
  assert.ok(!fs.existsSync(path.join(f.tLocal, "eng-draft.jsonl")), "the conflicting source does not stay with the old owner");
  const side = fs.readdirSync(f.tAcct).filter((n) => /^eng-draft\.jsonl\.conflict-\d+-\d+$/.test(n));
  assert.equal(side.length, 1, "it is kept next to the account's file under a side name");
  assert.equal(fs.readFileSync(path.join(f.tAcct, side[0]), "utf8"), "draft transcript", "with its bytes intact");
  assert.ok(!fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.bin")), "the identical attachment's source is removed");
  assert.match(f.db.prepare("SELECT outcome FROM workbench_adoption_files WHERE session_id = 's-draft'").get().outcome, /^conflicts:1$/);
});

test("the wiring retries queued files until they are complete", async () => {
  const f = fixture("files-wiring");
  let failures = 2; // the transfer's own attempt and the end-of-run flush both fail
  const flaky = { copyFile: (src, dst) => { if (failures > 0 && path.basename(src) === "eng-draft.jsonl") { failures--; throw Object.assign(new Error("locked"), { code: "EPERM" }); } fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL); }, removeFile: (file) => fs.rmSync(file, { force: true }) };
  const logs = [];
  const wiring = mod.wireLoginAdoption({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: () => LOCAL, to: () => ACCOUNT, retryMs: 30, fileOps: flaky, log: { log: (m) => logs.push(m), warn: (m) => logs.push(m) } });
  try {
    const end = Date.now() + 5000;
    const done = () => f.db.prepare("SELECT COUNT(*) n FROM workbench_adoption_files WHERE done_at IS NULL").get().n === 0 && f.db.prepare("SELECT COUNT(*) n FROM workbench_adoption_files").get().n === 1;
    while (!done() && Date.now() < end) await new Promise((r) => setTimeout(r, 20));
    assert.ok(done(), "completed by the retry");
    assert.ok(logs.some((l) => /could not be transferred yet \(startup\); retrying/.test(l)));
    assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "draft transcript");
    assert.ok(!logs.join("\n").includes(f.root), "logs carry no paths");
  } finally {
    wiring.dispose();
  }
});

// ---- Security follow-up item 4: no copy of moved files left at the old owner ------------------------
test("a copy that does not match its source is not placed; the source stays and the row is retried", async () => {
  const f = fixture("move-verify");
  // a copy that silently truncates: the bytes differ, so nothing may be placed or removed
  let truncate = true;
  const ops = { copyFile: (src, dst) => (truncate ? fs.writeFileSync(dst, fs.readFileSync(src).subarray(0, 3)) : fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL)), removeFile: (file) => fs.rmSync(file, { force: true }) };
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, fileOps: ops });
  assert.equal(result.filesPending, 1);
  assert.ok(fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.bin")), "source kept");
  assert.ok(!fs.existsSync(path.join(f.attachmentsDir, f.hex(ACCOUNT), "att-draft.bin")), "no bad copy at the new owner");
  assert.ok(!fs.existsSync(path.join(f.tAcct, "eng-draft.jsonl")));
  assert.equal(f.db.prepare("SELECT last_error FROM workbench_adoption_files").get().last_error, "EIO");
  truncate = false;
  assert.equal(mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, fileOps: ops }).pending, 0, "a good copy on the retry");
  assert.equal(fs.readFileSync(path.join(f.attachmentsDir, f.hex(ACCOUNT), "att-draft.bin"), "utf8"), "bytes-att-draft");
});

// ---- Security PR #31 review N3: a file that appears at the destination meanwhile is never replaced -----
test("a destination created between the check and the placement is kept, not replaced", async () => {
  const f = fixture("n3-race");
  const intruder = "written by the account's own engine meanwhile";
  const ops = {
    copyFile: (src, dst) => fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL),
    removeFile: (file) => fs.rmSync(file, { force: true }),
    // another writer creates the transcript right before the placement
    linkNew: (tmp, dst) => { if (dst.endsWith("eng-draft.jsonl")) fs.writeFileSync(dst, intruder); fs.linkSync(tmp, dst); return true; }
  };
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, fileOps: ops });
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), intruder, "the existing file is not replaced");
  assert.ok(result.filesPending === 1 || result.copyErrors === 1, "EEXIST from the link fails that file; the row is retried");
  // the real linkNew turns EEXIST into "exists": a retry treats it as a conflict and keeps both
  assert.equal(mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir }).pending, 0);
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), intruder, "still not replaced");
});

test("a failed removal leaves both copies and is finished by the next run", async () => {
  const f = fixture("move-remove-fails");
  let failRemove = true;
  const ops = { copyFile: (src, dst) => fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL), removeFile: (file) => { if (failRemove && file.endsWith("eng-draft.jsonl")) throw Object.assign(new Error("in use"), { code: "EBUSY" }); fs.rmSync(file, { force: true }); } };
  const first = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, fileOps: ops });
  assert.equal(first.filesPending, 1);
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "draft transcript", "the new owner already has it");
  failRemove = false;
  assert.equal(mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, fileOps: ops }).pending, 0);
  assert.ok(!fs.existsSync(path.join(f.tLocal, "eng-draft.jsonl")), "removed on the retry");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "draft transcript");
});

// ---- Security follow-up item 6: the account changes while beforeMigrate waits --------------------
test("the account switching during beforeMigrate abandons the adoption; nothing is written", async () => {
  const f = fixture("switch");
  let current = ACCOUNT;
  const before = JSON.stringify(f.db.prepare("SELECT id, account_id FROM workbench_sessions ORDER BY id").all());
  await assert.rejects(
    mod.adoptLocalConversations({
      db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT,
      beforeMigrate: async () => { current = "fluxgate:9999"; }, // B signed out and A signed in meanwhile
      targetStillCurrent: (t) => current === t
    }),
    (err) => err instanceof mod.AdoptionTargetChanged
  );
  assert.equal(JSON.stringify(f.db.prepare("SELECT id, account_id FROM workbench_sessions ORDER BY id").all()), before, "no row moved");
  assert.equal(f.db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'workbench_adoption_files'").get().n, 0, "no file queued");
  assert.ok(fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.bin")), "no file moved");
});

test("a switch inside the transaction rolls everything back", async () => {
  const f = fixture("switch-txn");
  let checks = 0;
  await assert.rejects(mod.adoptLocalConversations({
    db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT,
    targetStillCurrent: () => ++checks < 2 // still current after beforeMigrate, changed at the transaction
  }), (err) => err instanceof mod.AdoptionTargetChanged);
  assert.equal(owner(f.db, "workbench_sessions", "s-draft"), LOCAL);
});

test("the wiring gives the drafts to the account current after the switch, not to the one that left", async () => {
  const f = fixture("switch-wiring");
  const B2 = "fluxgate:5005";
  let current = LOCAL;
  const logs = [];
  const wiring = mod.wireLoginAdoption({
    db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: () => LOCAL, to: () => current, retryMs: 30,
    beforeMigrate: async () => { if (current === ACCOUNT) current = B2; }, // first account leaves while engines wind down
    log: { log: (m) => logs.push(m), warn: (m) => logs.push(m) }
  });
  try {
    current = ACCOUNT;
    await mod.runAccountReadyHooks("login");
    assert.equal(owner(f.db, "workbench_sessions", "s-draft"), B2, "adopted by the account that is current now");
    assert.ok(logs.some((l) => /account changed during the adoption \(login\)/.test(l)));
  } finally {
    wiring.dispose();
  }
});

// ---- Security PR #31 review N2: superseded owners are re-read when the run starts over --------------
test("B replacing A's session while A adopts: the drafts go to A's pending account, not to B", async () => {
  const f = fixture("n2-superseded-retry");
  const A2 = "fluxgate:7007", B2 = "fluxgate:8008", PENDING_A = "pending:fluxgate.7007";
  let current = LOCAL;
  const markers = [];
  const logs = [];
  const wiring = mod.wireLoginAdoption({
    db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: () => LOCAL, to: () => current, retryMs: 30,
    superseded: () => markers.map((m) => ({ accountId: m, done: () => markers.splice(markers.indexOf(m), 1) })),
    // A's restore landed and the adoption waits for the local engines; meanwhile B signs in and
    // replaces A's stored session (fluxgate.ts writes the superseded marker for A).
    beforeMigrate: async (from, to) => { if (to === A2 && current === A2) { markers.push(PENDING_A); current = B2; } },
    log: { log: (m) => logs.push(m), warn: (m) => logs.push(m) }
  });
  try {
    current = A2;
    await mod.runAccountReadyHooks("restore");
    assert.equal(owner(f.db, "workbench_sessions", "s-draft"), PENDING_A, "the draft goes to A's pending account");
    assert.notEqual(owner(f.db, "workbench_sessions", "s-draft"), B2, "never to B");
    assert.deepEqual(markers, [], "the marker is consumed");
    assert.ok(logs.some((l) => /account changed during the adoption/.test(l)));
  } finally {
    wiring.dispose();
  }
});

// ---- Security PR #31 review N1: the file rows of one session run in order -------------------------
test("a session moved twice while its files are busy ends with the files at the final owner", async () => {
  const f = fixture("n1-chain");
  const PENDING = "pending:fluxgate.4242";
  let busy = true;
  const ops = {
    copyFile: (src, dst) => { if (busy) throw Object.assign(new Error("in use"), { code: "EBUSY" }); fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL); },
    removeFile: (file) => fs.rmSync(file, { force: true })
  };
  // local -> pending (superseded) while the files are in use, then pending -> account (claim)
  const first = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: PENDING, fileOps: ops });
  assert.equal(first.filesPending, 1);
  const second = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: PENDING, to: ACCOUNT, fileOps: ops });
  assert.equal(owner(f.db, "workbench_sessions", "s-draft"), ACCOUNT);
  assert.equal(second.filesPending, 2, "the second row waits for the first");
  const rows = () => f.db.prepare("SELECT to_account, done_at IS NOT NULL AS done FROM workbench_adoption_files WHERE session_id = 's-draft' ORDER BY id").all().map((r) => ({ ...r }));
  assert.deepEqual(rows(), [{ to_account: PENDING, done: 0 }, { to_account: ACCOUNT, done: 0 }], "the later row is not marked done with nothing moved");
  busy = false;
  assert.equal(mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, fileOps: ops }).pending, 0);
  assert.deepEqual(rows().map((r) => r.done), [1, 1]);
  assert.equal(fs.readFileSync(path.join(f.attachmentsDir, f.hex(ACCOUNT), "att-draft.bin"), "utf8"), "bytes-att-draft", "the attachment is at the final owner");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "eng-draft.jsonl"), "utf8"), "draft transcript", "and so is the transcript");
  assert.ok(!fs.existsSync(path.join(f.attachmentsDir, f.hex(PENDING), "att-draft.bin")), "nothing stranded at the intermediate owner");
  assert.ok(!fs.existsSync(path.join(mod.engineConfigDir(f.root, PENDING, "fluxgate"), "projects", "proj", "eng-draft.jsonl")));
});

// ---- Security PR #31 review N4: a conflict leaves nothing at the old owner -------------------------
test("a conflicting attachment is kept beside the new owner's file, not left at the old owner", async () => {
  const f = fixture("n4-conflict");
  const dstDir = path.join(f.attachmentsDir, f.hex(ACCOUNT));
  fs.mkdirSync(dstDir, { recursive: true });
  fs.writeFileSync(path.join(dstDir, "att-draft.bin"), "the account's own different bytes");
  const result = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT });
  assert.equal(result.filesPending, 0);
  assert.equal(fs.readFileSync(path.join(dstDir, "att-draft.bin"), "utf8"), "the account's own different bytes", "the new owner's file is untouched");
  const side = fs.readdirSync(dstDir).filter((n) => n.startsWith("att-draft.bin.conflict-"));
  assert.equal(side.length, 1);
  assert.equal(fs.readFileSync(path.join(dstDir, side[0]), "utf8"), "bytes-att-draft", "the moved source is preserved");
  assert.ok(!fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.bin")), "nothing left at the old owner");
  assert.match(f.db.prepare("SELECT outcome FROM workbench_adoption_files").get().outcome, /^conflicts:1$/);
});

// ---- Security PR #31 review N6: the target is flushed to disk before the source is removed --------
test("each moved file is fsynced (file and directory) before its source is removed", async () => {
  const f = fixture("n6-fsync");
  const order = [];
  const ops = {
    copyFile: (src, dst) => fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL),
    removeFile: (file) => { order.push(["remove", file]); fs.rmSync(file, { force: true }); },
    sync: (target, isDir) => order.push([isDir ? "sync-dir" : "sync-file", target])
  };
  await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, fileOps: ops });
  const removes = order.filter(([k]) => k === "remove");
  assert.ok(removes.length >= 3, "attachment .bin/.json and transcripts moved");
  for (const [, src] of removes) {
    const i = order.findIndex(([k, t]) => k === "remove" && t === src);
    const name = path.basename(src);
    const fileSync = order.slice(0, i).some(([k, t]) => k === "sync-file" && path.basename(t) === name && !t.startsWith(path.dirname(src)));
    const dirSync = order.slice(0, i).some(([k]) => k === "sync-dir");
    assert.ok(fileSync && dirSync, `target of ${name} synced before its source is removed`);
  }
  // the real implementation runs on this platform without error (directory fsync skipped on Windows)
  const g = fixture("n6-real");
  const r = await mod.adoptLocalConversations({ db: g.db, dataRoot: g.root, attachmentsDir: g.attachmentsDir, from: LOCAL, to: ACCOUNT });
  assert.equal(r.filesPending, 0);
});

// ---- Security PR #31 increment review N9: an attachment's .bin failing keeps its .json too ---------
test("an attachment whose .bin fails once is moved as a pair by the next run", async () => {
  const f = fixture("n9-pair");
  let failBin = 1;
  const ops = {
    copyFile: (src, dst) => { if (failBin > 0 && path.basename(src) === "att-draft.bin") { failBin--; throw Object.assign(new Error("in use"), { code: "EBUSY" }); } fs.copyFileSync(src, dst, fs.constants.COPYFILE_EXCL); },
    removeFile: (file) => fs.rmSync(file, { force: true })
  };
  const localDir = path.join(f.attachmentsDir, f.hex(LOCAL)), acctDir = path.join(f.attachmentsDir, f.hex(ACCOUNT));
  const first = await mod.adoptLocalConversations({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, from: LOCAL, to: ACCOUNT, fileOps: ops });
  assert.equal(first.filesPending, 1, "the row stays pending");
  assert.ok(fs.existsSync(path.join(localDir, "att-draft.json")), "the .json stays with its .bin, so the next run finds the pair");
  assert.ok(!fs.existsSync(path.join(acctDir, "att-draft.json")));
  assert.equal(mod.processFileTransfers({ db: f.db, dataRoot: f.root, attachmentsDir: f.attachmentsDir, fileOps: ops }).pending, 0);
  assert.equal(fs.readFileSync(path.join(acctDir, "att-draft.bin"), "utf8"), "bytes-att-draft", "the image bytes reach the account");
  assert.ok(fs.existsSync(path.join(acctDir, "att-draft.json")), "with their metadata");
  assert.ok(!fs.existsSync(path.join(localDir, "att-draft.bin")) && !fs.existsSync(path.join(localDir, "att-draft.json")), "nothing left at the old owner");
  assert.equal(f.db.prepare("SELECT outcome FROM workbench_adoption_files").get().outcome, "ok");
});
