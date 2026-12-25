// The whole backend with the real engine against the mock gateway: allowing one refused call, words with an allowance,
// what a scheduled task's sessions may always do, and a computer whose policy sets "Don't ask".
import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes, randomUUID, sign } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { execFileSync } from "node:child_process";
import { buildBackend, cleanups, startBackend } from "./helpers/backend-process.mjs";

fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test/.generated/once-app-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const play = (o) => `play ${JSON.stringify(o, (k, v) => Array.isArray(v) && typeof v[0] === "string" ? { tool: { name: v[0], input: v[1] } } : v)}`;
// The engine has the PowerShell tool on Windows only.
const SHELL = process.platform === "win32" ? "PowerShell" : "Bash", CD = SHELL === "Bash" ? "cd" : "Set-Location";
const note = (file) => [SHELL, { command: `git config --file ${file}.txt a.b c`, description: "Note it" }];

async function rig(t, name, policy) {
  const defer = cleanups(t), at = (...p) => path.join(dir, name, ...p), home = at("home"), cwd = at("project"), dataDir = at("data");
  for (const d of [home, cwd, dataDir]) fs.mkdirSync(d, { recursive: true });
  const gw = await startMockGateway({ mode: { models: "many", marks: "in the folder it was made in|added this message|WITH-THE-ALLOWANCE" } });
  defer(() => gw.close());
  const kp = generateKeyPairSync("ed25519"), secretKey = randomBytes(32).toString("hex"), clientId = randomUUID(), roaming = path.join(home, "r");
  const setPolicy = (value) => { fs.mkdirSync(path.join(roaming, "Fluxgate"), { recursive: true }); fs.writeFileSync(path.join(roaming, "Fluxgate", "workbench-policy.json"), JSON.stringify(value)); };
  if (policy) setPolicy(policy);
  const env = { FLUXGATE_WORKBENCH_FOLDER_PUBLIC_KEY: kp.publicKey.export({ type: "spki", format: "pem" }), FLUXGATE_WORKBENCH_ALLOW_RAW_PATHS: "1", FLUXGATE_STUDIO_PACKAGED: "0", FLUXGATE_WORKBENCH_RUNTIME_STATE: "verified", USERPROFILE: home, HOME: home, APPDATA: roaming, LOCALAPPDATA: path.join(home, "l"), CLAUDE_CONFIG_DIR: path.join(home, ".claude") };
  const file = path.join(dir, "backend.mjs"), r = { gw, cwd, setPolicy, plays: 0 };
  r.start = async () => { r.run = await startBackend({ file, dataDir, site: gw.base, secretKey, env }); };
  await r.start();
  defer(() => r.run.stop());
  r.send = async (body, clientKind = "desktop") => (await r.run.fetch("/workbench/commands", { method: "POST", body: JSON.stringify({ ...body, v: 1, commandId: randomUUID(), clientId, clientKind }) })).json();
  r.command = async (body) => { const a = await r.send(body); assert.ok(a.ok, JSON.stringify(a).slice(0, 600)); return a.data; };
  r.refused = async (body, hint) => { const a = await r.send(body); assert.equal(a.ok, false); assert.equal(a.error.hint, hint, JSON.stringify(a.error)); };
  r.events = async (id, kind) => (await r.run.api("GET", `/workbench/sessions/${id}/events`)).events.filter((e) => !kind || e.kind === kind);
  r.until = async (what, fn) => { for (let i = 0; i < 240; i++) { const v = await fn(); if (v) return v; await sleep(250); } assert.fail(`never: ${what} ${JSON.stringify(r.lastId && (await r.events(r.lastId)).slice(-6).map((e) => [e.kind, e.kind === "engine.commands" ? 0 : e.payload])).slice(0, 3000)} ${JSON.stringify(r.gw.requests.slice(-3)).slice(0, 1500)}`); };
  r.turns = (id, n) => (r.lastId = id, 0) || r.until(`${n} turns`, async () => (await r.events(id, "turn.completed")).length >= n);
  r.card = (id, n = 1) => (r.lastId = id, 0) || r.until(`card ${n}`, async () => (await r.events(id, "permission.requested"))[n - 1]?.payload);
  // The mock gateway plays the same list only once.
  r.play = (tools) => { gw.mode.messages = `tools ${JSON.stringify(tools)}${" ".repeat(++r.plays)}`; };
  r.say = (sessionId, tools, text = "go") => { r.play(tools); return r.command({ type: "message.send", sessionId, text }); };
  r.has = (f) => fs.existsSync(path.join(cwd, `${f}.txt`));
  await r.run.api("POST", "/integration/connect", { key: MOCK_KEYS.A });
  await r.command({ type: "approval.add", rule: "Read(**/x.never)", behavior: "deny", projectId: null });
  r.db = (fn, options = { readOnly: true }) => { const db = new DatabaseSync(path.join(dataDir, "studio.sqlite3"), options); try { return fn(db); } finally { db.close(); } };
  const accountId = r.db((db) => db.prepare("SELECT account_id a FROM workbench_permission_rules").get().a);
  r.project = async (rootPath) => {
    fs.mkdirSync(rootPath, { recursive: true });
    const st = fs.statSync(rootPath, { bigint: true }), now = Date.now();
    const p = Buffer.from(JSON.stringify({ v: 1, purpose: "workbench.project.create", accountId, rootPath, dev: String(st.dev), ino: String(st.ino), nonce: randomBytes(32).toString("base64url"), issuedAt: now - 1000, expiresAt: now + 300000 })).toString("base64url");
    return (await r.command({ type: "project.create", folderHandle: `${p}.${sign(null, Buffer.from(p), kp.privateKey).toString("base64url")}` })).projectId;
  };
  execFileSync("git", ["init", "-q", cwd], { windowsHide: true });
  r.projectId = await r.project(cwd);
  return r;
}
test.before(() => buildBackend(path.join(dir, "backend.mjs")));

test("single calls and tasks", { concurrency: 3, timeout: 280_000 }, async (t) => {
  await Promise.all([
    t.test("allow one refused call; words with an allowance", async (t) => {
      const r = await rig(t, "once"), create = (permissionMode) => r.command({ type: "session.create", projectId: r.projectId, permissionMode, model: "claude-opus-5-6" }).then((s) => s.sessionId);
      const id = await create("auto"), other = await create("auto");
      r.gw.mode.classifier = "block";
      await r.say(id, [note("a")]);
      await r.turns(id, 1);
      const denied = (await r.events(id, "tool.denied"))[0].payload, allow = { type: "tool.allow_once", sessionId: id, toolUseId: denied.toolUseId, text: "I allow it, try again" };
      assert.equal(r.has("a"), false);
      await r.refused({ ...allow, sessionId: other }, "denied_call_not_found");
      await r.refused({ ...allow, toolUseId: "toolu_other" }, "denied_call_not_found");
      assert.equal((await r.send(allow, "mobile")).ok, false, "only the user's own window allows");
      await r.command({ type: "session.restart_engine", sessionId: id });
      r.play([note("a")]);
      await r.command(allow);
      await r.turns(id, 2);
      assert.equal(r.has("a"), true, "tried again, also after the engine was replaced");
      assert.equal((await r.events(id, "message.user")).at(-1).payload.blocks?.[0]?.text ?? (await r.events(id, "message.user")).at(-1).payload.text, "I allow it, try again");
      await r.refused(allow, "denied_call_allowed");

      // Refused in a subfolder: a new engine starts in the folder of the session, so Claude is told where the allowance holds.
      fs.mkdirSync(path.join(r.cwd, "sub"));
      const moved = await create("auto"), into = (dir) => [SHELL, { command: `${CD} "${dir}"`, description: "Change the folder" }], inSub = () => fs.readdirSync(path.join(r.cwd, "sub"));
      await r.say(moved, [into("sub"), note("s")]);
      await r.turns(moved, 1);
      const there = (await r.events(moved, "tool.denied"))[0].payload;
      assert.equal(path.resolve(there.cwd).toLowerCase(), path.join(r.cwd, "sub").toLowerCase());
      await r.command({ type: "session.restart_engine", sessionId: moved });
      r.gw.mode.marks += `|only in the folder it was made in: ${JSON.stringify(there.cwd).slice(1, -1)}`;
      const seen = r.gw.requests.length;
      r.play([into(there.cwd), note("s")]);
      await r.command({ ...allow, sessionId: moved, toolUseId: there.toolUseId });
      await r.turns(moved, 2);
      assert.deepEqual([inSub(), r.has("s")], [["s.txt"], false], "Claude went there and made the call");
      assert.ok(r.gw.requests.slice(seen).some((q) => q.marks?.some((m) => m.startsWith("only in the folder"))), "it was told the folder");
      const said = (await r.events(moved, "message.user")).at(-1).payload;
      assert.equal(said.text, "I allow it, try again", "the user sees only what the user wrote");
      // The folder still counts: the same call elsewhere is no allowed one.
      fs.rmSync(path.join(r.cwd, "sub", "s.txt"));
      await r.say(moved, [note("s")]);
      await r.turns(moved, 3);
      const last = (await r.events(moved, "tool.denied")).at(-1).payload;
      r.play([into(r.cwd), note("s")]);
      await r.command({ ...allow, sessionId: moved, toolUseId: last.toolUseId });
      await r.turns(moved, 4);
      assert.deepEqual([inSub(), r.has("s")], [[], false]);
      fs.rmSync(path.join(r.cwd, "a.txt"));
      await r.say(id, [note("a")]);
      await r.turns(id, 3);
      assert.equal(r.has("a"), false, "the next one is checked again");
      const again = (await r.events(id, "tool.denied")).at(-1).payload.toolUseId;
      await r.command({ type: "session.set_permission_mode", sessionId: id, mode: "plan" });
      await r.refused({ ...allow, toolUseId: again }, "not_in_auto_mode");

      // Something that looks like a token is not in the log, but the pass is for the call as it was made.
      const secret = `ghp_${"abcdefghij0123456789".repeat(2)}`, token = (v = secret) => [SHELL, { command: `git config --file t.txt a.b ${v}`, description: "Note it" }], third = await create("auto");
      await r.say(third, [token()]);
      await r.turns(third, 1);
      const hidden = (await r.events(third, "tool.denied"))[0].payload.toolUseId;
      assert.ok(!JSON.stringify(await r.events(third)).includes(secret), "the token is nowhere in the log");
      r.play([token(secret.replace("ghp_a", "ghp_b"))]);
      await r.command({ ...allow, sessionId: third, toolUseId: hidden });
      await r.turns(third, 2);
      assert.equal(r.has("t"), false, "another token is another call");
      const other2 = (await r.events(third, "tool.denied")).findLast((e) => e.payload.toolUseId !== hidden).payload.toolUseId;
      r.play([token(secret.replace("ghp_a", "ghp_b"))]);
      await r.command({ ...allow, sessionId: third, toolUseId: other2 });
      await r.turns(third, 3);
      assert.equal(r.has("t"), true, "the very same one runs");
      fs.rmSync(path.join(r.cwd, "t.txt"));
      const fourth = await create("auto");
      await r.say(fourth, [token()]);
      await r.turns(fourth, 1);
      const late = (await r.events(fourth, "tool.denied"))[0].payload.toolUseId;
      await r.run.stop(), await r.start();
      await r.refused({ ...allow, sessionId: fourth, toolUseId: late }, "denied_call_redacted");

      // The folder of the call is gone, like the worktree of a subagent that ended: nothing is allowed, and the user hears why.
      const gone = await create("auto");
      fs.mkdirSync(path.join(r.cwd, "gone"));
      await r.say(gone, [into("gone"), note("g")]);
      await r.turns(gone, 1);
      await r.command({ type: "session.restart_engine", sessionId: gone });
      fs.rmSync(path.join(r.cwd, "gone"), { recursive: true, maxRetries: 10, retryDelay: 100 });
      const lost = { ...allow, sessionId: gone, toolUseId: (await r.events(gone, "tool.denied")).at(-1).payload.toolUseId };
      await r.refused(lost, "denied_call_folder_gone");
      await r.refused(lost, "denied_call_folder_gone");

      const manual = await create("default");
      await r.say(manual, [note("b")]);
      const card = await r.card(manual);
      await r.command({ type: "permission.respond", sessionId: manual, requestId: card.requestId, decision: "allow", scope: "once", message: "WITH-THE-ALLOWANCE" });
      await r.turns(manual, 1);
      assert.equal(r.has("b"), true);
      assert.ok(r.gw.requests.some((q) => q.marks?.includes("WITH-THE-ALLOWANCE")));
      assert.equal((await r.events(manual, "permission.resolved"))[0].payload.message, "WITH-THE-ALLOWANCE");
    }),
    t.test("what a scheduled task may always do", async (t) => {
      const r = await rig(t, "task"), base = { task: "note", kind: "manual", scheduleSpec: "manual", timezone: "UTC", permissionMode: "default", projectId: r.projectId };
      const make = async (name) => (await r.command({ type: "schedule.create", input: { ...base, name } })).scheduleId;
      const rules = (id) => r.run.api("GET", `/workbench/schedules/${id}/rules`);
      const LINE = [SHELL, { command: "git config --add --file log.txt a.b c", description: "Add a line" }];
      const lines = () => (fs.existsSync(path.join(r.cwd, "log.txt")) ? fs.readFileSync(path.join(r.cwd, "log.txt"), "utf8") : "").split("b = c").length - 1;
      const play = async (scheduleId) => {
        r.play([LINE]);
        const { runId } = await r.command({ type: "schedule.run_now", scheduleId });
        return r.until("session", async () => (await r.run.api("GET", `/workbench/schedules/${scheduleId}/runs`)).find((x) => x.id === runId)?.sessionId);
      };
      const a = await make("A"), b = await make("B"), first = await play(a);
      const card = await r.card(first);
      await r.command({ type: "permission.respond", sessionId: first, requestId: card.requestId, decision: "allow", scope: "always" });
      await r.turns(first, 1);
      const [rule] = await rules(a);
      assert.deepEqual([rule.toolName, (await rules(a)).length, lines()], [SHELL, 1, 1]);
      assert.equal((await r.run.api("GET", "/workbench/approvals")).rules?.filter((x) => x.behavior === "allow").length ?? 0, 0, "the folder's other sessions got nothing");

      await r.turns(await play(a), 1);
      assert.equal(lines(), 2, "the next run does not ask");
      const asks = async (id, n = 1, turns = 1) => { const c = await r.card(id, n); await r.command({ type: "permission.respond", sessionId: id, requestId: c.requestId, decision: "deny" }); await r.turns(id, turns); };
      await asks(await play(b));
      const plain = (await r.command({ type: "session.create", projectId: r.projectId, permissionMode: "default" })).sessionId;
      await r.say(plain, [LINE]);
      await asks(plain);
      const lastSaid = (await r.events(first, "assistant.message")).at(-1).payload.messageId, fork = (await r.command({ type: "session.fork", sessionId: first, fromMessageId: lastSaid })).sessionId;
      await r.say(fork, [LINE]);
      await r.card(fork);
      await r.command({ type: "turn.interrupt", sessionId: fork });

      // After the app was started again, and with the first session still there.
      await r.run.stop();
      await r.start();
      await r.say(first, [LINE]);
      await r.turns(first, 2);
      assert.equal(lines(), 3);
      await r.refused({ type: "schedule.revoke_rule", scheduleId: b, ruleId: rule.id }, "rule_not_found");
      await r.command({ type: "schedule.revoke_rule", scheduleId: a, ruleId: rule.id });
      assert.deepEqual(await rules(a), []);
      await r.say(first, [LINE]);
      await asks(first, 2, 3);
      assert.equal(lines(), 3);

      // Another folder: what was allowed for the old one ends.
      const c = await r.card(await play(b));
      await r.command({ type: "permission.respond", sessionId: (await r.run.api("GET", `/workbench/schedules/${b}/runs`))[0].sessionId, requestId: c.requestId, decision: "allow", scope: "always" });
      assert.equal((await rules(b)).length, 1);
      await r.command({ type: "schedule.update", scheduleId: b, patch: { projectId: await r.project(path.join(dir, "task", "elsewhere")) } });
      assert.deepEqual(await rules(b), []);
    }),
    // Elsewhere the policy is read from /etc only.
    t.test("a policy that sets \"Don't ask\"", { skip: process.platform !== "win32" }, async (t) => {
      const r = await rig(t, "dontask", { "permissions.defaultMode": "dontAsk" });
      const runner = async () => (await r.run.api("GET", "/workbench/info")).runner;
      assert.ok((await runner()).permissionModes.includes("dontAsk"));
      await r.command({ type: "approval.add", rule: `${SHELL}(git config --file allowed.txt a.b c)`, behavior: "allow", projectId: r.projectId });
      const { sessionId } = await r.command({ type: "session.create", projectId: r.projectId });
      assert.equal((await r.run.api("GET", `/workbench/sessions/${sessionId}`)).permissionMode, "dontAsk");
      fs.writeFileSync(path.join(r.cwd, "inside.txt"), "INSIDE");
      const list = async () => { const a = await r.run.api("GET", "/workbench/sessions"); return a.sessions ?? a; };
      // The report of a session it started begins a turn of its own, which would take the next list of calls: wait until it is over.
      const reported = (at, child) => r.until("the report was dealt with", async () => {
        const all = await r.events(at), told = all.findLastIndex((e) => e.kind === "crossSession.message" && e.payload.message.fromSessionId === child && e.payload.message.status === "delivered");
        return told >= 0 && all.slice(told).some((e) => e.kind === "turn.completed") && all.findLast((e) => e.kind === "session.state")?.payload.state === "idle";
      });
      await r.say(sessionId, [note("refused"), note("allowed"), ["Read", { file_path: path.join(r.cwd, "inside.txt") }], ["Read", { file_path: path.join(dir, "backend.mjs"), limit: 1 }], ["Write", { file_path: path.join(r.cwd, "w.txt"), content: "x" }], ["mcp__fluxgate_sessions__start_session", { prompt: "x", title: "x" }]]);
      await r.turns(sessionId, 1);
      assert.deepEqual(["refused", "allowed", "w"].map(r.has), [false, true, false]);
      const results = (await r.events(sessionId, "tool.result")).map((e) => JSON.stringify(e.payload));
      assert.deepEqual([(await r.events(sessionId, "permission.requested")).length, results.some((x) => x.includes("INSIDE"))], [0, true], results.join("\n"));
      await reported(sessionId, (await list()).find((x) => x.id !== sessionId).id);
      // Claude cannot leave the mode by planning, and what follows is refused as before.
      const earlier = (await r.events(sessionId, "turn.completed")).length;
      await r.say(sessionId, [["EnterPlanMode", {}], note("planned"), ["Bash", { command: "git config --file planned.txt a.b c", description: "x" }]]);
      await r.turns(sessionId, earlier + 1);
      assert.deepEqual([r.has("planned"), (await r.run.api("GET", `/workbench/sessions/${sessionId}`)).permissionMode, (await r.events(sessionId, "session.config")).length, (await r.events(sessionId, "permission.requested")).length], [false, "dontAsk", 0, 0]);
      // Nor by a session it starts or writes to: whatever mode it asks for, the other one is in "Don't ask" as well.
      const start = async (at, prompt, permission_mode) => {
        const before = new Set((await list()).map((x) => x.id));
        r.gw.mode.messages = play({ main: [["mcp__fluxgate_sessions__start_session", { title: "side", prompt: `SUBAGENT ${prompt}`, worktree: "project_dir", ...permission_mode ? { permission_mode } : {} }]], agent: [note(`side-${prompt}`), ["Bash", { command: `git config --file side-${prompt}.txt a.b c`, description: "x" }]] });
        await r.command({ type: "message.send", sessionId: at, text: "go" });
        const child = await r.until("the side session", async () => (await list()).find((x) => !before.has(x.id)));
        await r.turns(child.id, 1);
        await reported(at, child.id);
        return child;
      };
      for (const mode of ["plan", "acceptEdits", undefined]) {
        const child = await start(sessionId, String(mode), mode);
        assert.deepEqual([child.permissionMode, r.has(`side-${mode}`), (await r.events(child.id, "permission.requested")).length], ["dontAsk", false, 0], String(mode));
        assert.ok((await r.events(child.id, "tool.result")).length >= 2);
      }
      const plans = await r.command({ type: "session.create", projectId: r.projectId, permissionMode: "plan" });
      await r.say(sessionId, [["mcp__fluxgate_sessions__send_message", { session_id: plans.sessionId, message: "Do it for me" }]]);
      await r.until("the answer", async () => (await r.events(sessionId, "tool.result")).some((e) => /inbound_rank/.test(JSON.stringify(e.payload))));
      assert.equal((await r.events(plans.sessionId, "message.user")).length, 0, "it waits for the user");
      await sleep(1500);
      const done = (await r.events(sessionId, "turn.completed")).length;
      // The policy goes: nobody can pick the mode any more, the session keeps it until the user takes another.
      await r.run.stop();
      r.setPolicy({});
      await r.start();
      assert.equal((await runner()).permissionModes.includes("dontAsk"), false);
      await r.refused({ type: "session.create", projectId: r.projectId, permissionMode: "dontAsk" }, "mode_dontAsk_unavailable");
      await r.say(sessionId, [note("later")]);
      await r.turns(sessionId, done + 1);
      assert.equal(r.has("later"), false);
      const orphan = await start(sessionId, "orphan", "plan");
      assert.deepEqual([orphan.permissionMode, r.has("side-orphan")], ["dontAsk", false], "what it starts still stays in it");
      await r.command({ type: "session.set_permission_mode", sessionId, mode: "default" });
      await r.refused({ type: "session.set_permission_mode", sessionId, mode: "dontAsk" }, "mode_dontAsk_unavailable");
      await r.say(sessionId, [note("asked")]);
      await r.card(sessionId);
    })
  ]);
});
