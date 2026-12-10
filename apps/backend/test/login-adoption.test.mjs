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
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "login-adoption.mjs");
  await build({ entryPoints: ["test/login-adoption-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true }));

function fixture(name) {
  const root = path.join(generated, name);
  fs.mkdirSync(root, { recursive: true });
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE workbench_projects (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, title TEXT);
    CREATE TABLE workbench_sessions (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, project_id TEXT, title TEXT);
    CREATE TABLE workbench_events (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, session_id TEXT, payload TEXT);
    CREATE TABLE workbench_approvals (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, rule TEXT);
    CREATE TABLE workbench_credentials_secrets (account_id TEXT NOT NULL, kind TEXT, value TEXT, UNIQUE (account_id, kind));
    CREATE TABLE workbench_mcp_servers (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, name TEXT);
    CREATE TABLE workbench_settings (scope TEXT, owner TEXT, key TEXT, value_json TEXT, PRIMARY KEY (scope, owner, key));
    CREATE TABLE workbench_worktree_trees (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, session_id TEXT NOT NULL, UNIQUE (account_id, session_id));
  `);
  const ins = (sql, ...a) => db.prepare(sql).run(...a);
  ins("INSERT INTO workbench_projects VALUES ('p-local', ?, 'scratch')", LOCAL);
  ins("INSERT INTO workbench_projects VALUES ('p-acct', ?, 'existing')", ACCOUNT);
  ins("INSERT INTO workbench_sessions VALUES ('s-draft', ?, 'p-local', 'draft while logged out')", LOCAL);
  ins("INSERT INTO workbench_sessions VALUES ('s-acct', ?, 'p-acct', 'account session')", ACCOUNT);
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
  fs.writeFileSync(path.join(tLocal, "new.jsonl"), "local-new");
  fs.writeFileSync(path.join(tLocal, "same.jsonl"), "local-version");
  fs.writeFileSync(path.join(tAcct, "same.jsonl"), "account-version");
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
  assert.ok(fs.existsSync(path.join(f.attachmentsDir, f.hex(LOCAL), "att-draft.bin")), "local attachment kept");
  assert.ok(!fs.existsSync(path.join(dst, "att-other.bin")), "attachments of other sessions are not copied");
  assert.equal(result.attachments, 1);
  // transcripts: copied without overwriting; nothing deleted
  assert.equal(fs.readFileSync(path.join(f.tAcct, "new.jsonl"), "utf8"), "local-new");
  assert.equal(fs.readFileSync(path.join(f.tAcct, "same.jsonl"), "utf8"), "account-version", "existing transcript not overwritten");
  assert.equal(fs.readFileSync(path.join(f.tLocal, "same.jsonl"), "utf8"), "local-version", "local transcript kept");
  assert.equal(result.transcripts, 1);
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
  f.db.prepare("INSERT INTO workbench_sessions VALUES ('s-later', ?, 'p-acct', 'later')").run(LOCAL);
  await mod.runAccountReadyHooks("login");
  assert.equal(owner(f.db, "workbench_sessions", "s-later"), LOCAL);
});
