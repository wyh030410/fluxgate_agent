// What the backend does on a Mac: git without Apple's command line tools, the shell of a `!` command, ending the
// processes of an engine, computer use. The platform is passed in; the tests with real processes run off Windows only.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "./helpers/integration.mjs";

fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test/.generated/mac-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const m = await import(pathToFileURL(await bundle("test/mac-platform-entry.ts", dir)).href);
const windows = process.platform === "win32";

test("git: Apple's placeholder is never the git to start, another git is found behind it", async () => {
  const env = { PATH: "/usr/bin:/bin" }, find = (files, ready, platform = "darwin") => m.findWorkingGit(env, { platform, cwd: "/", isFile: (f) => files.includes(f), appleGitReady: async () => ready });
  assert.equal(await find(["/usr/bin/git"], false), null);
  assert.equal(await find(["/usr/bin/git"], true), "/usr/bin/git");
  assert.equal(await find(["/usr/bin/git", "/opt/homebrew/bin/git"], false), "/opt/homebrew/bin/git");
  assert.equal(await find(["/usr/bin/git", "/usr/local/bin/git"], false), "/usr/local/bin/git");
  assert.equal(await find(["/usr/bin/git"], false, "linux"), "/usr/bin/git", "a real git on Linux");
  assert.equal(await m.gitCommand(env, { platform: "win32" }), "git");
  await assert.rejects(m.gitCommand(env, { platform: "darwin", cwd: "/", isFile: () => false }), { code: "ENOENT" });
});

test("a ! command: PowerShell on Windows, the user's shell elsewhere", () => {
  const launch = (SHELL, files) => m.shellLaunch("ls", "darwin", { SHELL }, (f) => files.includes(f));
  assert.deepEqual(launch("/opt/homebrew/bin/fish", ["/opt/homebrew/bin/fish", "/bin/zsh"]), { name: "/opt/homebrew/bin/fish", file: "/opt/homebrew/bin/fish", args: ["-lc", "ls"], detached: true });
  assert.equal(launch("/bin/tcsh", ["/bin/tcsh", "/bin/zsh"]).file, "/bin/zsh");
  assert.equal(launch("/gone/zsh", ["/bin/zsh"]).file, "/bin/zsh");
  assert.equal(launch(undefined, []).file, "/bin/sh");
  const win = m.shellLaunch("ls", "win32");
  assert.deepEqual([win.name, win.args, win.detached], ["PowerShell", ["-NoProfile", "-NonInteractive", "-Command", "ls"], false]);
});

test("a ! command is judged by the rules of the shell that runs it", () => {
  for (const c of ["ps eww 12", "ps auxe", "ps -E", "ls; ps -p 1 -wwE", "cat /proc/1/environ"]) assert.equal(m.isBlockedCommand(c, "darwin"), true, c);
  for (const c of ["ps", "ps aux", "ps -ef", "ps aux | grep -E node", "ps -o etime -p 1", "git commit -m 'ps here'", "grep 'Get-Process -IncludeUserName' a.txt"]) assert.equal(m.isBlockedCommand(c, "darwin"), false, c);
  assert.equal(m.isBlockedCommand("Get-Process -IncludeUserName", "win32"), true);
  assert.equal(m.isBlockedCommand("ps -E", "win32"), false);
});

test("a ! command of an SSH session never runs in a folder of this computer that has the same path", async () => {
  const run = async (runnerKind, platform) => {
    const session = { accountId: "fluxgate:a", cwd: dir, authMode: "platform", archived: false, runnerKind };
    const cli = new m.CliImportService({ cliConfigDir: dir, engineConfigDir: () => dir, sessions: () => session, platform });
    cli.shellRunner = { run: async (_command, cwd) => ({ output: "ran", exitCode: 0, timedOut: false, durationMs: 1, cwd }) };
    return cli.runShellCommand("fluxgate:a", { commandId: randomUUID(), sessionId: randomUUID(), command: "ls" });
  };
  await assert.rejects(run("ssh", "darwin"), { code: "SESSION_LOAD_FAILED" });
  assert.equal((await run("local-claude", "darwin")).output, "ran");
  assert.equal((await run("ssh", "win32")).output, "ran", "unchanged on Windows");
});

const START = "Sun Dec 27 10:11:12 2026", LATER = "Sun Dec 27 10:11:13 2026";
const proc = (pid, ppid, pgid = pid, start = START) => ({ pid, ppid, pgid, start });
/** Runs a kill of pid 100 (a child of pid 1000) against process lists given one after the other. */
async function kill(lists, opts = {}) {
  const sent = [], queue = [...lists];
  const result = await m.killProcessTree2(100, { platform: "darwin", ownPid: 1000, waitMs: 1, processes: async () => (queue.length > 1 ? queue.shift() : queue[0]), signal: (pid, name) => sent.push(`${name} ${pid}`), ...opts });
  return { sent, result };
}

test("process tree: root first, groups led from inside the tree, SIGKILL for what stays, nothing else", async () => {
  // 100 engine in the group of the app (1000); 200 a command with its own group, 201 in it; 300 an MCP server; 900 a stranger.
  const all = [proc(1, 0), proc(1000, 1), proc(100, 1000, 1000), proc(200, 100), proc(201, 200, 200), proc(300, 100, 1000), proc(900, 1), proc(901, 1000, 1000)];
  const gone = await kill([all, [proc(1, 0), proc(1000, 1), proc(900, 1), proc(901, 1000, 1000)]]);
  assert.deepEqual(gone.sent, ["SIGKILL 100", "SIGTERM -200", "SIGTERM 300"]);
  assert.equal(gone.result.mode, "verified");
  const stubborn = await kill([all, [proc(1, 0), proc(1000, 1), proc(200, 1), proc(202, 200, 200), proc(900, 1)]]);
  assert.deepEqual(stubborn.sent, ["SIGKILL 100", "SIGTERM -200", "SIGTERM 300", "SIGKILL -200"]);
});

test("process tree: a pid that was given to another process is not signalled", async () => {
  const tree = [proc(100, 1000, 1000), proc(200, 100)];
  assert.deepEqual((await kill([tree, [proc(200, 1, 200, LATER)]])).sent, ["SIGKILL 100", "SIGTERM -200"], "the descendant's pid");
  assert.deepEqual((await kill([[proc(100, 1), proc(200, 100)]])).sent, [], "the root's pid");
  assert.deepEqual((await kill([tree], { child: { exitCode: 0, signalCode: null } })).sent, [], "a root that ended");
  const blind = await kill([tree, null]);
  assert.deepEqual([blind.sent, blind.result.leftAlone], [["SIGKILL 100", "SIGTERM -200"], [200]], "no second list");
  assert.deepEqual((await kill([null])).sent, ["SIGKILL 100"], "no list at all");
});

test("the list of ps is read; ended processes that wait for their parent are left out", () => {
  assert.deepEqual(m.parsePosixProcesses(`    1     0     1 Ss   ${START}\n  200   100   200 S+   Sun Dec  7 01:02:03 2026    \n  201   200   200 Z    ${START}\n\n`),
    [proc(1, 0), proc(200, 100, 200, "Sun Dec  7 01:02:03 2026")]);
});

test("the diagnostics do not call Apple's placeholder an available git", async (t) => {
  if (process.platform !== "darwin") return t.skip("needs /usr/bin/git of a Mac");
  const gitOf = async (ready) => (await m.createWorkbenchDiagnostics({ environment: { PATH: "/usr/bin" }, appleGitReady: async () => ready })()).tools.find((x) => x.name === "git").status;
  assert.deepEqual([await gitOf(false), await gitOf(true)], ["not_found", "available"]);
});

test("computer use: a Mac has no driver, so its permissions are unsupported and lead nowhere", () => {
  const s = m.systemStatus("darwin", null);
  assert.equal(s.supported, false);
  assert.equal(s.ready, false);
  for (const p of Object.values(s.permissions)) assert.deepEqual(p, { state: "unsupported", reason: "unsupported_platform", settingsUrl: null });
  assert.equal(m.systemStatus("win32", null).supported, true);
});

const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const until = async (check) => { for (let i = 0; i < 50 && !check(); i++) await new Promise((r) => setTimeout(r, 100)); return check(); };

test("real processes: the engine, its command and what that started are gone, a neighbour stays", { skip: windows, timeout: 30_000 }, async (t) => {
  const file = path.join(dir, "pids"), neighbour = spawn("/bin/sleep", ["60"]);
  t.after(() => neighbour.kill("SIGKILL"));
  // The command has its own group and does not listen to SIGTERM.
  const code = `const c = require("child_process").spawn("/bin/sh", ["-c", "trap '' TERM; sleep 60 & echo $$ $! > '${file}'; while :; do sleep 1; done"], { detached: true, stdio: "ignore" }); setInterval(() => {}, 1000);`;
  const engine = spawn(process.execPath, ["-e", code], { stdio: "ignore" });
  assert.ok(await until(() => fs.existsSync(file) && /\d+ \d+\n/.test(fs.readFileSync(file, "utf8"))));
  const pids = fs.readFileSync(file, "utf8").trim().split(" ").map(Number);
  assert.equal((await m.killProcessTree2(engine.pid, { child: engine })).mode, "verified");
  assert.ok(await until(() => !pids.some(alive) && !alive(engine.pid)), "all of the tree ended");
  assert.ok(alive(neighbour.pid));
});

test("a real ! command: output, exit code, and the time limit ends its children too", { skip: windows, timeout: 30_000 }, async () => {
  const ok = await new m.ShellCmdRunner().run("echo one; exit 3", dir);
  assert.match(ok.output, /one/);
  assert.equal(ok.exitCode, 3);
  const file = path.join(dir, "child"), slow = await new m.ShellCmdRunner(1500).run(`sleep 60 & echo $! > '${file}'; wait`, dir);
  assert.equal(slow.timedOut, true);
  assert.ok(await until(() => !alive(Number(fs.readFileSync(file, "utf8")))));
});
