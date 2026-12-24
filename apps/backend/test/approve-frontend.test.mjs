// The interface's own logic of refused calls, the session list's filter and group, and the texts in both languages.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const src = fileURLToPath(new URL("../../frontend/src/", import.meta.url));
const dir = fileURLToPath(new URL("./.generated/", import.meta.url));
fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, `approve-frontend-${process.pid}.mjs`);
await build({
  stdin: { contents: `export * from "@/workbench/lib/denials.js"; export * from "@/sidebar/lib/sessionFilter.js"; export { fn_xd } from "@/ssh/lib/sessionsStore.js"; export { buildSessionTree, fn_cd, fn_dd, scheduledText } from "@/ssh/lib/sessionSidebarState.js";`, resolveDir: src },
  outfile: out, bundle: true, format: "esm", platform: "neutral", mainFields: ["module", "main"], alias: { "@": src.replace(/[\\/]$/, "") }, logLevel: "error", loader: { ".vue": "empty" }
});
globalThis.window ??= globalThis;
globalThis.__NUXT__ = { config: { app: { baseURL: "/" }, public: {} } };
const lib = await import(pathToFileURL(out)).finally(() => fs.rmSync(out, { force: true }));

const user = (id) => ({ type: "user", id });
const call = (id, denial) => ({ type: "tool", id, name: "PowerShell", input: { command: `run  ${id}` }, denial });
const refused = { reasonType: "classifier", reason: "Blocked by classifier" };

test("refused calls stay on offer until the user says something of their own", () => {
  const ids = (list) => lib.turnDenials(list).map((item) => item.id);
  assert.deepEqual(ids([user("1"), call("a", refused), call("b", refused), call("c"), call("d", { ...refused, reasonType: "rule" })]), ["a", "b"]);
  const allowed = { ...refused, reasonCode: "auto_mode_user_allowed", allowedBy: "2" };
  assert.deepEqual(ids([user("1"), call("a", allowed), call("b", refused), user("2"), call("c", refused)]), ["b", "c"]);
  assert.deepEqual(ids([user("1"), call("a", allowed), call("b", refused), user("2"), user("3"), call("c", refused)]), ["c"]);
  assert.deepEqual(ids([user("1"), call("a", refused), user("2")]), []);
  assert.deepEqual(ids([user("1"), call("a", { ...refused, reasonCode: "auto_mode_user_denied" })]), []);
  assert.equal(lib.deniedCall(call("a")), "run a");
  assert.equal(lib.deniedCall({ input: { any: 1 } }), '{"any":1}');
  assert.equal(lib.deniedCall({}), "");
});

const session = (id, over = {}) => ({ id, title: id, projectId: "p", state: "idle", archivedAt: null, updatedAt: "2026-01-01T00:00:00.000Z", runnerKind: "local-claude", ...over });

test("the filter by state and place", () => {
  const list = [session("run", { state: "running" }), session("ask", { state: "waiting_approval" }), session("done"), session("far", { runnerKind: "ssh" }), session("err", { state: "error" })];
  const shown = (filter, children = new Map()) => { const f = lib.sessionFilter(filter, children); return f ? list.filter(f).map((s) => s.id) : null; };
  assert.equal(shown({}), null);
  assert.deepEqual(shown({ status: "running" }), ["run"]);
  assert.deepEqual(shown({ status: "waiting" }), ["ask"]);
  assert.deepEqual(shown({ status: "done" }), ["done", "far", "err"]);
  assert.deepEqual(shown({ status: "done", environment: "ssh" }), ["far"]);
  assert.deepEqual(shown({ status: "waiting" }, new Map([["done", [session("kid", { state: "waiting_approval" })]]])), ["ask", "done"], "the parent of one that waits stays");
  assert.deepEqual(shown({ status: "waiting" }, new Map([["done", [session("done")]]])), ["ask"], "a circle ends");
  assert.deepEqual(lib.environmentsOf([session("a")], "all"), []);
  assert.deepEqual(lib.environmentsOf(list, "all"), ["all", "local", "ssh"]);
  assert.deepEqual(lib.environmentsOf([session("a")], "wsl"), ["all", "local", "wsl"], "a filter in use can be taken off");
});

test("sessions of scheduled tasks have a group of their own", () => {
  const list = [session("a"), session("s1", { scheduleId: "t" }), session("s2", { scheduleId: "t", state: "running" }), session("n", { noFolder: true })];
  const groups = (over = {}) => lib.fn_xd(list, [{ id: "p", title: "P" }], { groupBy: "project", sortBy: "title", now: new Date("2026-01-01T12:00:00Z"), ...over }).map((g) => [g.id, g.items.map((s) => s.id).sort()]);
  assert.deepEqual(groups()[0], [lib.scheduledText, ["s1", "s2"]]);
  assert.equal(groups().length, 3);
  assert.deepEqual(groups({ groupBy: "date" })[0], [lib.scheduledText, ["s1", "s2"]]);
  assert.deepEqual(groups({ filter: lib.sessionFilter({ status: "running" }, new Map()) }), [[lib.scheduledText, ["s2"]]]);
  assert.deepEqual(lib.fn_xd([session("a")], [], { groupBy: "project", sortBy: "title" }).map((g) => g.id), ["p"], "no empty group");
});

test("preferences of an older version, and broken ones", () => {
  const store = (value) => ({ getItem: () => value, setItem: (k, v) => { store.last = v; } });
  const old = lib.fn_dd(store(JSON.stringify({ groupBy: "date", sortBy: "title" })));
  assert.deepEqual([old.groupBy, old.sortBy, old.status, old.environment], ["date", "title", "all", "all"]);
  const bad = lib.fn_dd(store(JSON.stringify({ status: "x", environment: 3 })));
  assert.deepEqual([bad.status, bad.environment], ["all", "all"]);
  assert.deepEqual([lib.fn_dd(store("{")).status, lib.fn_dd(store("{")).groupBy], ["all", "project"]);
  const s = store(null);
  lib.fn_cd(s, { ...old, status: "waiting", environment: "ssh" });
  const back = lib.fn_dd(store(store.last));
  assert.deepEqual([back.status, back.environment], ["waiting", "ssh"]);
});

test("the texts of both languages have the same keys", () => {
  const keys = (o, at = "") => Object.entries(o).flatMap(([k, v]) => v && typeof v === "object" ? keys(v, `${at}${k}.`) : [`${at}${k}`]);
  const parts = path.join(src, "locales/parts");
  for (const name of ["workbench-approval", "workbench-perm", "workbench-plan", "workbench-sched", "workbench-session"]) {
    const [zh, en] = ["zh", "en"].map((l) => keys(JSON.parse(fs.readFileSync(path.join(parts, `${name}.${l}.json`), "utf8"))).sort());
    assert.deepEqual(zh, en, name);
  }
});
