// "Allow this folder for the session" on a read outside the workspace: where it is offered, what it does, and that the
// words of the command check exist in both languages.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import Database from "better-sqlite3";
import { buildBackend } from "./helpers/backend-process.mjs";

let mod, words, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = fs.realpathSync.native(await mkdtemp(path.resolve("test/.generated/folder-grant-")));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/sessions-parity-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  const src = path.resolve("../frontend/src");
  fs.writeFileSync(path.join(dir, "w.js"), `export * from "@/workbench/lib/guardReasons.js"; export * from "@/workbench/lib/denials.js"; export * from "@/workbench/lib/insideFolder.js";`);
  await build({ entryPoints: [path.join(dir, "w.js")], bundle: true, format: "esm", outfile: path.join(dir, "words.mjs"), logLevel: "error", alias: { "@": src } });
  words = await import(pathToFileURL(path.join(dir, "words.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("the folder of a read is offered, places with secrets or program data are not", () => {
  const home = path.join(dir, "home"), put = (...p) => { const f = path.join(home, ...p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, "x"); return f; };
  const grant = (input, over = {}, opts = {}) => mod.folderGrantOf({ kind: "tool", toolName: "Read", risk: "outside_workspace", input, ...over }, { homeDir: home, ...opts });
  // The test folder itself lies below a dot folder, so a neighbour without one is needed.
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(process.env.TEMP ?? "/tmp", "grant-")));
  const plain = !root.split(path.sep).some((p) => p.startsWith(".")) && !/AppData/i.test(root);
  const file = path.join(root, "a.txt");
  fs.writeFileSync(file, "x");
  if (plain) {
    assert.equal(grant({ file_path: file }), root);
    assert.equal(grant({ path: root, pattern: "x" }, { toolName: "Grep" }), root, "a searched folder is offered itself");
    for (const over of [{ toolName: "Write" }, { toolName: "Bash" }, { risk: "normal" }, { risk: "dangerous" }, { kind: "plan" }, { host: {} }, { site: "a.test" }, { askRule: "Read" }, { decisionReasonType: "safetyCheck" }])
      assert.equal(grant({ file_path: file }, over), null, JSON.stringify(over));
    assert.equal(grant({ file_path: file }, {}, { automation: true }), null);
    assert.equal(grant({ file_path: file }, {}, { isProtected: () => true }), null);
  }
  fs.rmSync(root, { recursive: true });
  for (const p of [put("note.txt"), put(".ssh", "id"), put(".aws", "x", "y"), put("AppData", "Roaming", "x"), path.join(home, "missing", "f")]) assert.equal(grant({ file_path: p }), null, p);
  assert.equal(grant({ path: path.dirname(home), pattern: "x" }, { toolName: "Grep" }), null, "not the folder of all users");
  for (const p of ["relative.txt", "\\\\server\\share\\a.txt", "\\\\?\\C:\\a.txt", "//server/share/a", 5, undefined]) assert.equal(grant({ file_path: p }), null, String(p));
});

test("the answer adds the folder shown on the card, and the reads waiting next to it run", async () => {
  const db = new Database(":memory:"), A = "fluxgate:a";
  mod.initWorkbenchSchema(db);
  const runner = new mod.FakeRunner(), store = new mod.SqliteWorkbenchStore(db);
  const service = new mod.SessionService({ store, runners: { fake: runner }, defaultRunnerKind: "fake", strictEvents: true, logger: { info() {}, warn() {}, error() {} }, hooks: {}, auth: { resolve: async () => ({ authMode: "workbench_key", env: {}, apiKey: null }), defaultAuthMode: async () => "workbench_key" } });
  const send = (type, fields = {}) => service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: "t", clientKind: "desktop", ...fields });
  const ok = async (...a) => { const r = await send(...a); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  const rootPath = path.join(dir, randomUUID());
  fs.mkdirSync(rootPath);
  const { projectId } = await ok("project.create", { rootPath }), { sessionId } = await ok("session.create", { projectId });
  await ok("message.send", { sessionId, text: "hello" });
  const live = service.live.get(sessionId);
  for (let i = 0; i < 200 && live.state !== "idle"; i++) await new Promise((r) => setTimeout(r, 10));
  const added = path.join(dir, "shared"), other = path.join(dir, "other"), answered = [];
  fs.mkdirSync(path.join(added, "deep"), { recursive: true }), fs.mkdirSync(other);
  live.runner.respondPermission = async (id, a) => (answered.push([id, a.decision]), true);
  const wait = (folderGrant) => { const id = randomUUID(); live.pending.set(id, { kind: "tool", toolName: "Read", input: {}, suggestions: [], risk: "outside_workspace", folderGrant }); return id; };
  const one = wait(added), two = wait(path.join(added, "deep")), three = wait(other), plain = wait(null);
  const refused = await send("permission.respond", { sessionId, requestId: plain, decision: "allow", scope: "session" });
  assert.equal(refused.error?.hint ?? refused.error?.details?.hint, "session_not_offered");
  await ok("permission.respond", { sessionId, requestId: one, decision: "allow", scope: "session" });
  assert.deepEqual(answered, [[two, "allow"], [one, "allow"]]);
  assert.ok(live.pending.has(three) && live.pending.has(plain));
  assert.deepEqual(service.getSession(A, sessionId).additionalDirectories, [added]);
  assert.deepEqual(runner.directoryUpdates.length, 1, "the running engine knows");
});

test("every reason of the command check has its words", () => {
  const source = fs.readFileSync("src/workbench/guards.ts", "utf8"), found = new Set();
  for (const [, , text] of source.matchAll(/(reason: |add2\(\d, |\.test\(plain\), |\|\| )"([A-Za-z][^"]* [^"]*)"/g)) found.add(text);
  assert.ok(found.size > 30, `only ${found.size} reasons found`);
  assert.deepEqual([...found].filter((r) => !words.GUARD_REASONS.includes(r)), []);
  for (const lang of ["zh", "en"]) {
    const texts = JSON.parse(fs.readFileSync(`../frontend/src/locales/parts/workbench-approval.${lang}.json`, "utf8")).workbenchApproval;
    const t = (key, values = {}) => {
      const text = key.split(".").slice(1).reduce((o, k) => o?.[k], texts);
      assert.equal(typeof text, "string", `${lang} ${key}`);
      return text.replace(/\{(\w+)\}/g, (_, k) => values[k]);
    };
    for (const r of found) {
      const said = words.guardReason(`Needs a separate confirmation: ${r}`, t);
      assert.ok(said);
      if (lang === "zh") assert.match(said, /[\u4e00-\u9fff]/, r);
    }
    assert.match(words.guardReason("Blocked by the workbench safety check: Recursive delete; Runs dynamically built code", t), lang === "zh" ? /^递归删除文件夹；运行动态拼接的代码$/ : /^Recursive delete; Runs dynamically built code$/);
    assert.ok(words.guardReason("Needs a separate confirmation: Reads outside the workspace: F:\\a (1)\\b.txt (Read file_path is outside the workspace)", t).endsWith("F:\\a (1)\\b.txt"));
    assert.ok(words.guardReason("Needs a separate confirmation: Reads outside the workspace: F:\\a (Glob pattern (static prefix) is outside the workspace)", t).endsWith("F:\\a"));
    assert.equal(words.guardReason("Hook said no", t), null);
    assert.equal(words.deniedReason({ reason: "Writes outside ... (permissions.blockWritesOutsideWorkingDirectories). Add", message: "x" }, t), t("workbenchApproval.denied.outside"));
  }
  assert.ok(words.isInside("F:\\Shared\\x.txt", "f:/shared") && !words.isInside("F:\\Shared2\\x", "F:\\Shared") && !words.isInside("/a/B", "/a/b"));
});
