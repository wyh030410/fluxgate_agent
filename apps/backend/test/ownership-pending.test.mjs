// Who sees which workbench conversations on a shared computer (rules: src/workbench/account.ts,
// src/integration/personal-key.ts, src/workbench/credentials/login-adoption.ts):
//   - written while signed out: joins the next account that connects;
//   - a refused key changes nothing: A did not sign out, A's sessions stay and what is written is A's;
//   - drafts not adopted yet when B takes over from A (A did not sign out): only A gets them;
//   - rows of the retired gateway's accounts: shown to nobody, changed by nobody, never deleted.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { loadIntegration } from "./helpers/integration.mjs";

async function setup(t) {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const { m, dir } = await loadIntegration(t, gateway, { entry: "test/ownership-entry.ts" });
  const sql = m.db.$client;
  const wiring = m.wireLoginAdoption({
    db: sql, dataRoot: dir, attachmentsDir: path.join(dir, "attachments"),
    from: m.localAccountId, to: m.currentAccountId, claimable: m.claimablePendingIds,
    superseded: () => m.supersededOwners().map((o) => ({ accountId: m.pendingAccountIdFor(o), done: () => m.clearSupersededOwner(o) })),
    retryMs: 50, log: { log: () => {}, warn: () => {} }
  });
  t.after(() => wiring.dispose());
  let n = 0;
  /** A conversation created now, or by `owner`. */
  const write = (owner = m.currentAccountId()) => {
    const id = `s${++n}`, now = new Date().toISOString();
    sql.prepare("INSERT INTO workbench_projects (id, account_id, title, root_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(`p-${id}`, owner, id, `C:/work/${id}`, now, now);
    sql.prepare("INSERT INTO workbench_sessions (id, account_id, project_id, title, runner_kind, cwd, auth_mode, created_at, updated_at) VALUES (?, ?, ?, ?, 'claude', ?, 'fluxgate', ?, ?)").run(id, owner, `p-${id}`, id, `C:/work/${id}`, now, now);
    sql.prepare("INSERT INTO workbench_events (id, account_id, session_id, seq, kind, ts, payload_json) VALUES (?, ?, ?, 1, 'user', ?, '{}')").run(`e-${id}`, owner, id, now);
    return id;
  };
  const ownerOf = (id) => {
    const session = sql.prepare("SELECT account_id FROM workbench_sessions WHERE id = ?").get(id).account_id;
    assert.equal(sql.prepare("SELECT account_id FROM workbench_events WHERE session_id = ?").get(id).account_id, session, "events stay with their session");
    return session;
  };
  // What the session list shows (store.listSessions: WHERE account_id = ?).
  const visible = () => sql.prepare("SELECT id FROM workbench_sessions WHERE account_id = ? ORDER BY id").all(m.currentAccountId()).map((r) => r.id);
  const connect = async (key, account) => { assert.deepEqual(await m.connectWithKey(key, { account: account }), { ok: true }); return m.currentAccountId(); };
  /** The user's key is disabled on the website and a request finds out. */
  const refuse = async (key) => { gateway.keys.get(key).code = "API_KEY_DISABLED"; await m.refreshModels(); assert.equal(m.getFluxgateStatus().reconnect, true); };
  return { m, sql, gateway, write, ownerOf, visible, connect, refuse };
}

test("signed-out work joins the next account; an account's work is shown to that account only", async (t) => {
  const s = await setup(t);
  assert.match(s.m.currentAccountId(), /^local:k\.[0-9a-f]{32}$/);
  const first = s.write();
  const A = await s.connect(MOCK_KEYS.A);
  assert.match(A, /^fluxgate:[0-9a-f]{32}$/);
  assert.equal(s.ownerOf(first), A);
  await s.m.logout();
  assert.deepEqual(s.visible(), [], "A's work is not shown after A signed out");
  const second = s.write();
  const B = await s.connect(MOCK_KEYS.B, "new");
  assert.notEqual(B, A);
  assert.deepEqual(s.visible(), [second], "B gets what was written after A signed out, nothing of A");
  await s.m.logout();
  await s.connect(MOCK_KEYS.A);
  assert.deepEqual(s.visible(), [first], "A's work is back with A's key");
});

test("a replaced key keeps the conversations", async (t) => {
  const s = await setup(t);
  const A = await s.connect(MOCK_KEYS.A);
  const mine = s.write();
  assert.equal(await s.connect(MOCK_KEYS.A2, A.slice("fluxgate:".length)), A);
  assert.deepEqual(s.visible(), [mine]);
});

test("refused key: A keeps the sessions; B, connecting next, sees nothing of A's", async (t) => {
  const s = await setup(t);
  const A = await s.connect(MOCK_KEYS.A);
  const before = s.write();
  await s.refuse(MOCK_KEYS.A);
  assert.equal(s.m.currentAccountId(), A, "A did not sign out");
  const during = s.write();
  assert.deepEqual(s.visible(), [before, during]);
  const waiting = s.write(s.m.localAccountId()); // a draft whose adoption by A was postponed
  await s.connect(MOCK_KEYS.B, "new");
  assert.deepEqual(s.visible(), [], "nothing of A's, not even the waiting draft");
  const pending = `pending:${A.replace(":", ".")}`;
  assert.equal(s.ownerOf(waiting), pending);
  assert.deepEqual(s.m.supersededOwners(), [], "handled once");
  assert.deepEqual(s.sql.prepare("SELECT reason, from_account, to_account FROM workbench_ownership_log WHERE row_id = ?").all(waiting),
    [{ reason: "superseded", from_account: s.m.localAccountId(), to_account: pending }], "the move is recorded");
  await s.m.logout();
  assert.deepEqual(s.visible(), []);
  s.gateway.keys.get(MOCK_KEYS.A).code = "";
  assert.equal(await s.connect(MOCK_KEYS.A), A);
  assert.deepEqual(s.visible(), [before, during, waiting], "A has everything");
});

test("rows of the retired gateway's accounts are isolated and kept", async (t) => {
  const s = await setup(t);
  const tag = "0123456789abcdef".repeat(2);
  const old = ["fluxgate:7", "pending:fluxgate.7", `pending:session.${tag}`, `local:${tag}`, `local:${s.m.localAccountId().slice("local:k.".length)}`].map((owner) => [s.write(owner), owner]);
  const check = (when) => { for (const [id, owner] of old) { assert.equal(s.ownerOf(id), owner, when); assert.ok(!s.visible().includes(id), when); } };
  check("signed out");
  await s.connect(MOCK_KEYS.A);
  check("A connected");
  await s.refuse(MOCK_KEYS.A);
  check("A refused");
  await s.connect(MOCK_KEYS.B, "new");
  check("B connected");
});

test("transfer directions: signed-out work to an account, pending work to its owner, nothing else", async (t) => {
  const { m } = await setup(t);
  const a = "a".repeat(32), b = "b".repeat(32), L = `local:k.${a}`;
  assert.equal(m.transferKind(L, `fluxgate:${a}`), "adopt");
  assert.equal(m.transferKind(`pending:fluxgate.${a}`, `fluxgate:${a}`), "claim");
  assert.equal(m.transferKind(L, `pending:fluxgate.${a}`), "superseded");
  for (const [from, to] of [[`pending:fluxgate.${a}`, `fluxgate:${b}`], [`fluxgate:${a}`, `fluxgate:${b}`], [`fluxgate:${a}`, `pending:fluxgate.${b}`], [`pending:fluxgate.${a}`, L], [L, L]])
    assert.equal(m.transferKind(from, to), null, `${from} -> ${to}`);
});
