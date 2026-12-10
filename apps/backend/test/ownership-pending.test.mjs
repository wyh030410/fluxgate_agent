// Account ownership of workbench work on a shared computer (Security follow-up to PR #30, item 1).
//
// Rule under test (workbench/account.ts, credentials/login-adoption.ts):
//   - never signed in, or signed out explicitly: drafts are `local:` and join the next account that signs in;
//   - a stored session of A that is not live (start-up restore running / failing): drafts are
//     `pending:fluxgate.<A>`, claimed only by A, never by B, not visible to anyone else meanwhile;
//   - a stored session of unknown user (older build): `pending:session.<tag>`, claimed only by the
//     restore of that very session, otherwise isolated (not adopted, not deleted, not shown);
//   - a login that replaces another user's never-signed-out session sends the local drafts still on
//     the machine to that user's pending account, not to the new account.
// Everything runs against the real integration module, a loopback mock gateway (two synthetic users
// via a rewriting proxy) and an in-memory SQLite database. No production site, account or key.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { startMockGateway } from "../../../tools/mock-gateway/server.mjs";

const generated = path.resolve("test/.generated/ownership-pending");
const until = async (fn, ms = 10_000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await new Promise((r) => setTimeout(r, 25)); } return false; };

// In front of the mock gateway: `user` rewrites the user id in token and /me answers (synthetic A=101, B=202);
// mode "502" fails every /api call.
async function startUserProxy(target) {
  const state = { mode: "up", user: 101 };
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    if (state.mode === "502") { res.writeHead(502, { "content-type": "application/json" }); return res.end("{}"); }
    const upstream = await fetch(`${target}${req.url}`, { method: req.method, headers: { "content-type": "application/json", host: req.headers.host }, body: body || undefined });
    let text = await upstream.text();
    try {
      const j = JSON.parse(text);
      if (j?.data?.user) j.data.user.id = state.user;
      text = JSON.stringify(j);
    } catch {}
    res.writeHead(upstream.status, { "content-type": "application/json" });
    res.end(text);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.match(base, /^http:\/\/127\.0\.0\.1:/);
  return { state, base, close: () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); } };
}

let gateway, proxy, m, prior, wiring, savedLog;
const A = 101, B = 202;

test.before(async () => {
  gateway = await startMockGateway();
  proxy = await startUserProxy(gateway.base);
  prior = { site: process.env.FLUXGATE_SITE_ORIGIN, sqlite: process.env.SQLITE_PATH };
  process.env.FLUXGATE_SITE_ORIGIN = proxy.base;
  process.env.SQLITE_PATH = ":memory:";
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const out = path.join(generated, "ownership.mjs");
  await build({ entryPoints: ["test/ownership-entry.ts"], bundle: true, platform: "node", format: "esm", outfile: out, target: "node20", external: ["better-sqlite3", "dotenv"], logLevel: "error" });
  m = await import(pathToFileURL(out).href);
  savedLog = console.log;
  console.log = () => {};
  const sql = m.db.$client; // the real workbench schema (db/sqlite-schema.ts) is already there
  wiring = m.wireLoginAdoption({
    db: sql, dataRoot: generated, attachmentsDir: path.join(generated, "attachments"),
    from: m.localAccountId, to: m.currentAccountId, claimable: m.claimablePendingIds,
    superseded: () => m.peekSupersededOwners().map((o) => ({ accountId: m.pendingAccountIdFor(o), done: () => m.clearSupersededOwner(o) })).filter((o) => !!o.accountId),
    retryMs: 50, log: { log: () => {}, warn: () => {} }
  });
});
test.after(async () => {
  console.log = savedLog;
  wiring?.dispose();
  m?.cancelRestoreRetry();
  m?.cancelPendingLogins?.();
  for (const [k, v] of [["FLUXGATE_SITE_ORIGIN", prior.site], ["SQLITE_PATH", prior.sqlite]])
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  await proxy?.close();
  await gateway?.close();
  await rm(generated, { recursive: true, force: true });
});

let n = 0;
// A draft written by whoever is at the computer now: owner = the account current at creation.
function write(title) {
  const id = `s${++n}`;
  insertSession(id, m.currentAccountId(), title);
  return id;
}
function insertSession(id, acct, title) {
  const now = new Date().toISOString(), db = m.db.$client;
  db.prepare("INSERT INTO workbench_projects (id, account_id, title, root_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(`p-${id}`, acct, title, `C:/work/${id}`, now, now);
  db.prepare("INSERT INTO workbench_sessions (id, account_id, project_id, title, runner_kind, cwd, auth_mode, created_at, updated_at) VALUES (?, ?, ?, ?, 'claude', ?, 'fluxgate', ?, ?)").run(id, acct, `p-${id}`, title, `C:/work/${id}`, now, now);
  db.prepare("INSERT INTO workbench_events (id, account_id, session_id, seq, kind, ts, payload_json) VALUES (?, ?, ?, 1, 'user', ?, '{}')").run(`e-${id}`, acct, id, now);
}
const ownerOf = (id) => m.db.$client.prepare("SELECT account_id FROM workbench_sessions WHERE id = ?").get(id)?.account_id;
const eventOwner = (id) => m.db.$client.prepare("SELECT account_id FROM workbench_events WHERE session_id = ?").get(id)?.account_id;
// What the session list shows: rows of the current account only (store.listSessions: WHERE account_id = ?).
const visible = () => m.db.$client.prepare("SELECT id FROM workbench_sessions WHERE account_id = ?").all(m.currentAccountId()).map((r) => r.id);
async function login(user) {
  proxy.state.user = user;
  const l = await m.startLogin();
  await fetch(`${new URL(l.authorize_url).searchParams.get("redirect_uri")}?state=${l.state}&code=ok`);
  assert.ok(await until(() => m.pollLogin(l.state).status === "done"), `login of ${user} completes`);
  assert.equal(m.currentAccountId(), `fluxgate:${user}`);
}
async function restartOffline() {
  m.setRestoreRetryDelays([60_000]);
  proxy.state.mode = "502";
  m.simulateRestartForTest();
  await m.tryRestoreSession();
  assert.equal(m.getFluxgateStatus().logged_in, false);
  assert.equal(m.getFluxgateStatus().restoring, true);
}
async function restoreOnline() {
  proxy.state.mode = "up";
  m.cancelRestoreRetry();
  await m.restoreStoredSession(0);
  assert.equal(m.getFluxgateStatus().logged_in, true);
}

test("ownership on a shared computer: anonymous, signed-out, restore-failure and isolated drafts", { timeout: 60_000 }, async () => {
  // 1. never signed in -> drafts are local -> A signs in -> they join A
  assert.match(m.currentAccountId(), /^local:/);
  const anon = write("never signed in");
  await login(A);
  assert.equal(ownerOf(anon), `fluxgate:${A}`, "anonymous draft joins A");
  assert.equal(eventOwner(anon), `fluxgate:${A}`);

  // 2. A signs out explicitly -> draft is local -> B signs in -> it joins B (unchanged behaviour)
  await m.logout();
  assert.match(m.currentAccountId(), /^local:/, "explicit sign-out: anonymous again");
  assert.ok(!visible().includes(anon), "A's work is not shown after A signed out");
  const afterSignOut = write("after A signed out");
  await login(B);
  assert.equal(ownerOf(afterSignOut), `fluxgate:${B}`, "drafts written after A signed out go to the next account");
  await m.logout();

  // 3. A signed in, restart while the gateway fails: A's session is stored but not live
  await login(A);
  await restartOffline();
  assert.equal(m.currentAccountId(), `pending:fluxgate.${A}`, "not local while A's session is stored");
  const duringRestore = write("A during restore failure");
  assert.deepEqual(visible(), [duringRestore], "the writer sees their pending draft, nothing of A's live account or of others");
  // B signs in on the same computer (replacing A's stored session, A never signed out)
  proxy.state.mode = "up";
  await login(B);
  assert.equal(ownerOf(duringRestore), `pending:fluxgate.${A}`, "B does not get A's restore-failure draft");
  assert.equal(eventOwner(duringRestore), `pending:fluxgate.${A}`);
  assert.ok(!visible().includes(duringRestore), "and B cannot see it");
  await m.logout();
  assert.ok(!visible().includes(duringRestore), "nor can a signed-out user");
  // A signs in again -> A claims it
  await login(A);
  assert.equal(ownerOf(duringRestore), `fluxgate:${A}`, "A sees the draft after signing in");
  assert.ok(visible().includes(duringRestore));

  // 4. the same, but A's restore succeeds later: A claims it on restore
  await restartOffline();
  const pendingThenRestored = write("A offline, restored later");
  await restoreOnline();
  assert.equal(ownerOf(pendingThenRestored), `fluxgate:${A}`, "claimed by A when the restore lands");
  await m.logout();

  // 5. superseded: a local draft left on the machine while A's session is stored (written by an older
  //    build during a restore failure) goes to A's pending account when B replaces A's session
  await login(A);
  await restartOffline();
  const legacyLocal = "legacy-local";
  insertSession(legacyLocal, m.localAccountId(), "older build draft");
  proxy.state.mode = "up";
  await login(B);
  assert.equal(ownerOf(legacyLocal), `pending:fluxgate.${A}`, "not adopted by B");
  assert.deepEqual(m.peekSupersededOwners(), [], "marker consumed");
  const log = m.db.$client.prepare("SELECT reason, kind, from_account, to_account FROM workbench_ownership_log WHERE row_id = ?").all(legacyLocal);
  assert.deepEqual(log.filter((r) => r.reason === "superseded"), [{ reason: "superseded", kind: "session", from_account: m.localAccountId(), to_account: `pending:fluxgate.${A}` }], "the move is recorded and reversible");
  await m.logout();
  await login(A);
  assert.equal(ownerOf(legacyLocal), `fluxgate:${A}`, "A claims it");
  await m.logout();
});

test("ownership unknown (session stored by an older build): isolated unless that session itself is restored", { timeout: 60_000 }, async () => {
  // A session saved without its user, as builds before this change stored it.
  await login(A);
  m.saveSession({ refreshToken: "synthetic-refresh", sessionExpiry: new Date(Date.now() + 86_400_000).toISOString() });
  await restartOffline();
  const pending = m.currentAccountId();
  assert.match(pending, /^pending:session\.[0-9a-f]{32}$/, "unknown owner: a pending account of its own");
  const unknownDraft = write("unknown owner");
  // B signs in instead of the restore: the draft stays isolated
  proxy.state.mode = "up";
  await login(B);
  assert.equal(ownerOf(unknownDraft), pending, "not adopted by B");
  await m.logout();
  assert.ok(!visible().includes(unknownDraft), "not shown to a signed-out user");
  // A signs in with a new login: ownership cannot be proven, still isolated (nothing deleted)
  await login(A);
  assert.equal(ownerOf(unknownDraft), pending, "a fresh login cannot prove the old session: stays isolated");
  assert.equal(m.db.$client.prepare("SELECT COUNT(*) n FROM workbench_events WHERE session_id = ?").get(unknownDraft).n, 1, "nothing deleted");

  // Same situation, but this time the stored session is restored: it proves the owner and is claimed.
  m.saveSession({ refreshToken: "refresh-r1", sessionExpiry: new Date(Date.now() + 86_400_000).toISOString() });
  await restartOffline();
  const tagged = m.currentAccountId();
  assert.match(tagged, /^pending:session\./);
  const restoredDraft = write("unknown owner, then restored");
  await restoreOnline();
  assert.equal(ownerOf(restoredDraft), `fluxgate:${A}`, "the restored session's user claims its own pending work");
  assert.equal(ownerOf(unknownDraft), pending, "the other unknown-owner draft is still isolated");
  await m.logout();
});

test("transfer directions: nothing but local->account, own pending->account and local->pending", () => {
  const L = "local:0123456789abcdef0123456789abcdef", T = "0123456789abcdef0123456789abcdef";
  assert.equal(m.transferKind(L, "fluxgate:1"), "adopt");
  assert.equal(m.transferKind("pending:fluxgate.1", "fluxgate:1"), "claim");
  assert.equal(m.transferKind("pending:fluxgate.1", "fluxgate:2"), null, "never another user's pending work");
  assert.equal(m.transferKind(`pending:session.${T}`, "fluxgate:2"), "claim");
  assert.equal(m.transferKind(L, "pending:fluxgate.1"), "superseded");
  assert.equal(m.transferKind("fluxgate:1", "fluxgate:2"), null);
  assert.equal(m.transferKind("fluxgate:1", "pending:fluxgate.2"), null);
  assert.equal(m.transferKind("pending:fluxgate.1", L), null, "pending work never becomes anonymous");
  assert.equal(m.transferKind(L, L), null);
});
