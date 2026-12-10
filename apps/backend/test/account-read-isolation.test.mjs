// Read paths that must show only the current account's data (Security follow-up to PR #30):
//   7. GET /local-data named every account's worktree paths and branches;
//   8. a session event stream stayed open (and kept delivering) after the account changed;
//   9. an attachment image was readable by id without checking that its session is the account's.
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
const generated = path.resolve("test/.generated/account-read");
const A = "fluxgate:101", B = "fluxgate:202", LOCAL = "local:0123456789abcdef0123456789abcdef";
let mod;

test.before(async () => {
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "account-read.mjs");
  await build({ entryPoints: ["test/account-read-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true }));

test("7. /local-data names only the current account's worktrees; others are only counted", async () => {
  const db = new Database(":memory:");
  const store = new mod.WorktreeStore(db);
  const now = new Date().toISOString();
  const row = (id, acct, p, branch, state = "active") => db.prepare(`INSERT INTO workbench_worktree_trees (id, account_id, session_id, project_id, repo_root, git_common_dir, path, cwd, location_root, location_kind, branch, base_ref, state, created_at, updated_at)
    VALUES (?, ?, ?, 'p', 'C:/repo', 'C:/repo/.git', ?, ?, 'C:/wt', 'project', ?, 'main', ?, ?, ?)`).run(id, acct, `s-${id}`, p, p, branch, state, now, now);
  row("a1", A, "C:/wt/a-secret-topic", "fluxgate/a-secret-topic");
  row("b1", B, "C:/wt/b-work", "fluxgate/b-work");
  row("b2", B, "C:/wt/b-old", "fluxgate/b-old", "removed");
  let current = B;
  const service = { store };
  const svc = mod.createLocalDataService({
    db, running: () => ({ sessions: 0, terminals: 0, previews: 0 }), stopAll: async () => {},
    worktrees: () => mod.WorktreeService.prototype.localDataTrees.call(service, current),
    signOut: async () => []
  });
  let plan = await svc.plan();
  assert.deepEqual(plan.worktrees.map((t) => [t.path, t.branch]), [["C:/wt/b-work", "fluxgate/b-work"]], "B sees only B's tree");
  assert.equal(plan.otherAccountWorktrees, 1, "A's tree is counted, not named");
  assert.ok(!JSON.stringify(plan).includes("a-secret-topic"));
  const prepared = await svc.prepare("CLEAR_LOCAL_DATA");
  assert.deepEqual(prepared.worktrees.kept.map((t) => t.path), ["C:/wt/b-work"], "the clear result names only B's trees too");
  current = LOCAL;
  plan = await svc.plan();
  assert.deepEqual(plan.worktrees, [], "a signed-out user sees no account's trees");
  assert.equal(plan.otherAccountWorktrees, 2);
});
