// Does a qa build leave a default user data directory in the profile? Asked of a real Electron, on a GitHub-hosted
// Windows runner only (.github/workflows/qa-userdata.yml): it starts Electron, and the "app" runs show windows.
//
//   node tools/qa-userdata/run.mjs --broken <checkout before the fix> --fixed <checkout to verify> --evidence <dir>
//
// Every run gets its own copy of Electron, laid out like the installed app (renamed exe, resources/app, isPackaged)
// under a unique name, so that its default directory is %APPDATA%\<unique name> and nothing else can have made it.
//   probe  probe.cjs: only applyQaRules, bundled as qa from the checkout
//   app    the complete dist/main.js of the checkout, built as qa, without a backend, stopped after a while
import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { build } from "esbuild";
import { buildKindDefine } from "../build-kind.mjs";

if (process.platform !== "win32" || process.env.GITHUB_ACTIONS !== "true" || process.env.RUNNER_ENVIRONMENT !== "github-hosted") {
  console.error("refusing to start: this runs on a GitHub-hosted Windows runner only");
  process.exit(2);
}

const { values: args } = parseArgs({ options: { broken: { type: "string" }, fixed: { type: "string" }, evidence: { type: "string" } } });
const checkouts = { broken: path.resolve(args.broken), fixed: path.resolve(args.fixed) };
const evidence = path.resolve(args.evidence);
const work = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP, "qa-userdata-"));
const electronDist = path.resolve(import.meta.dirname, "../../node_modules/electron/dist");
const ELECTRON = "37.10.3";
const APP_SETTLE_MS = 20_000;

const roots = { APPDATA: process.env.APPDATA, LOCALAPPDATA: process.env.LOCALAPPDATA };
// "Electron" is the name before Electron has read the app's package.json.
const WATCHED = ["Fluxgate", "FluxgateAgent", "FluxgateAgent-Dev", "fluxgate-updater", "fluxgate-agent-updater", "Electron"];

const listing = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map(String).sort() : null);
/** Whether each watched directory exists, and every name directly under the two roots. */
function snapshot(name) {
  const watched = {}, entries = {};
  for (const [label, root] of Object.entries(roots)) {
    for (const n of [name, ...WATCHED]) watched[`%${label}%\\${n}`] = fs.existsSync(path.join(root, n)) ? "present" : "absent";
    entries[label] = fs.readdirSync(root).sort();
  }
  return { at: new Date().toISOString(), watched, entries };
}
const added = (before, after) => Object.keys(roots).flatMap((r) => after.entries[r].filter((e) => !before.entries[r].includes(e)).map((e) => `%${r}%\\${e}`));

/** Command lines of the processes started from `program` (the app, its crash handler, its helpers). */
function processesOf(program) {
  const out = execFileSync("powershell.exe", ["-NoProfile", "-Command",
    "$ErrorActionPreference='Stop'; Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($env:PROBE_PROGRAM, 'OrdinalIgnoreCase') } | ForEach-Object { \"$($_.ProcessId) $($_.CommandLine)\" }"],
  { encoding: "utf8", env: { ...process.env, PROBE_PROGRAM: program + path.sep } });
  return out.split(/\r?\n/).filter(Boolean);
}
async function until(ms, done) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(500)) if (await done()) return true;
  return false;
}

async function appFiles(kind, checkout, dir) {
  if (kind === "app") {
    fs.cpSync(path.join(checkout, "apps/desktop/dist"), path.join(dir, "dist"), { recursive: true });
    return "dist/main.js";
  }
  fs.copyFileSync(path.join(import.meta.dirname, "probe.cjs"), path.join(dir, "probe.cjs"));
  await build({ entryPoints: [path.join(checkout, "apps/desktop/src/qa-build.ts")], bundle: true, platform: "node", format: "cjs", target: "node22", outfile: path.join(dir, "rules.cjs"), define: buildKindDefine("qa"), logLevel: "error" });
  return "probe.cjs";
}

async function run({ id, kind, checkout, dataIsFile = false, expect }) {
  const name = `fluxgate-qa-probe-${crypto.randomBytes(6).toString("hex")}`;
  names.add(name);
  const out = path.join(evidence, id);
  fs.mkdirSync(out, { recursive: true });
  const program = path.join(work, id, "program");
  fs.cpSync(electronDist, program, { recursive: true });
  fs.rmSync(path.join(program, "resources", "default_app.asar"), { force: true });
  const exe = path.join(program, `${name}.exe`);
  fs.renameSync(path.join(program, "electron.exe"), exe);
  const appDir = path.join(program, "resources", "app");
  fs.mkdirSync(appDir);
  const main = await appFiles(kind, checkouts[checkout], appDir);
  fs.writeFileSync(path.join(appDir, "package.json"), JSON.stringify({ name, version: "0.0.0", main }));

  const data = path.join(work, id, "data");
  if (dataIsFile) fs.writeFileSync(data, "a file, not a directory\n");
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(FLUXGATE|ELECTRON|CHROME)_/i.test(k)));
  // Port 9 on this computer: nothing listens there. (The workflow also points the production names to loopback.)
  Object.assign(env, { FLUXGATE_STUDIO_USER_DATA: data, FLUXGATE_SITE_ORIGIN: "http://127.0.0.1:9", PROBE_OUT: path.join(out, "probe.json") });

  const before = snapshot(name);
  const stdio = ["ignore", fs.openSync(path.join(out, "stdout.txt"), "w"), fs.openSync(path.join(out, "stderr.txt"), "w")];
  const child = spawn(exe, [], { cwd: path.join(work, id), env, stdio });
  let exit = null;
  child.on("error", (e) => { exit = { error: e.message }; });
  child.on("exit", (code, signal) => { exit = { code, signal }; });

  let running = null, stopped = false;
  const startupLog = path.join(data, "logs", "startup.log");
  const launched = () => !dataIsFile && fs.existsSync(startupLog) && fs.readFileSync(startupLog, "utf8").includes("launch version=");
  if (kind === "app" && !dataIsFile) {
    await until(60_000, () => exit || launched());
    await until(APP_SETTLE_MS, () => exit);
    running = { processes: processesOf(program), snapshot: snapshot(name) };
  } else await until(60_000, () => exit);
  if (!exit) {
    stopped = true;
    try { execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* ended meanwhile */ }
    await until(15_000, () => exit);
  }
  const processesGone = await until(30_000, () => processesOf(program).length === 0);
  await sleep(3000);
  const after = snapshot(name);

  const probe = fs.existsSync(env.PROBE_OUT) ? JSON.parse(fs.readFileSync(env.PROBE_OUT, "utf8")) : null;
  const stderr = fs.readFileSync(path.join(out, "stderr.txt"), "utf8");
  const log = launched() ? fs.readFileSync(startupLog, "utf8") : "";
  if (log) fs.writeFileSync(path.join(out, "startup.log"), log);

  const wanted = `%APPDATA%\\${name}`;
  const appeared = [...new Set([...Object.keys(after.watched).filter((k) => before.watched[k] === "absent" && [after, running?.snapshot].some((s) => s?.watched[k] === "present"))])];
  const checks = {
    "the default directory was absent before": before.watched[wanted] === "absent",
    [expect.defaultDir ? "the default directory appeared" : "no watched directory appeared"]: expect.defaultDir ? appeared.includes(wanted) : appeared.length === 0,
    "no process of the program is left": processesGone
  };
  if (kind === "probe") Object.assign(checks, {
    [`Electron ${ELECTRON}, packaged layout, unique name`]: probe?.electron === ELECTRON && probe.packaged === true && probe.appName === name,
    "Electron's appData is the watched %APPDATA%": probe?.appData?.toLowerCase() === roots.APPDATA.toLowerCase(),
    "Electron had not made the default directory before the rules ran": probe?.defaultDirBeforeRules === false,
    "seen from inside, right after the rules": probe?.defaultDirAfterRules === expect.defaultDir
  });
  if (dataIsFile) Object.assign(checks, {
    "exit code 1, by itself": exit?.code === 1 && !stopped,
    "the reason is on stderr": stderr.includes("FLUXGATE_STUDIO_USER_DATA cannot be used"),
    "the file is unchanged": fs.statSync(data).isFile() && fs.readFileSync(data, "utf8") === "a file, not a directory\n"
  });
  else {
    // Not asked of the commit before the fix: there the crash handler cannot start, because nothing had made the
    // directory above crashDumps yet (stderr: "TransactNamedPipe: The pipe has been ended").
    if (checkout === "fixed") checks["the crash reporter ran, its files are in the test's own directory"] = fs.existsSync(path.join(data, "crashDumps", "settings.dat"));
    if (kind === "probe") {
      checks["exit code 0, by itself"] = exit?.code === 0 && !stopped;
      checks["crashDumps is in the test's own directory"] = probe?.crashDumps === path.join(data, "crashDumps");
      // Before the fix the rules leave userData to main.ts, so the probe, which stops there, sees the default.
      if (checkout === "fixed") checks["userData is the test's own directory"] = probe?.userData === data;
    } else checks[`a qa build on Electron ${ELECTRON} reached its startup log`] = new RegExp(`launch version=\\S+ build=qa .*electron=${ELECTRON.replaceAll(".", "\\.")} `).test(log);
  }
  const result = {
    id, kind, checkout, commit: commits[checkout], name, dataIsFile, exit, stoppedByHarness: stopped, ok: Object.values(checks).every(Boolean), checks,
    watchedBefore: before.watched, watchedAfter: after.watched, appeared, otherNewEntries: added(before, after).filter((e) => !appeared.includes(e) && !names.has(e.split("\\").pop())),
    defaultDirContents: listing(path.join(roots.APPDATA, name)), dataDirContents: dataIsFile ? "(a file)" : listing(data)?.slice(0, 200), probe, running, stderr: stderr.slice(0, 4000), before, after
  };
  fs.writeFileSync(path.join(out, "result.json"), JSON.stringify(result, null, 2));
  const { before: _b, after: _a, running: _r, ...shown } = result;
  console.log(`::group::${id}`);
  console.log(JSON.stringify(shown, null, 2));
  console.log("::endgroup::");
  console.log(`${result.ok ? "ok  " : "FAIL"} ${id}`);
  return result;
}

const commits = Object.fromEntries(Object.entries(checkouts).map(([k, dir]) => [k, execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim()]));
fs.mkdirSync(evidence, { recursive: true });
const names = new Set();
const results = [];
// The three runs of a kind at the same time. Each has its own name, program and data directory; a directory with one of
// the shared names would count against every run, so running together can only make this stricter.
for (const kind of ["probe", "app"]) {
  results.push(...await Promise.all([
    run({ id: `a-before-fix-${kind}`, kind, checkout: "broken", expect: { defaultDir: true } }),
    run({ id: `b-fixed-${kind}`, kind, checkout: "fixed", expect: { defaultDir: false } }),
    run({ id: `c-data-dir-is-a-file-${kind}`, kind, checkout: "fixed", dataIsFile: true, expect: { defaultDir: false } })
  ]));
}

const ok = results.every((r) => r.ok);
const md = [`# qa build and the default user data directory: ${ok ? "as expected" : "NOT as expected"}`, "",
  `Before the fix: \`${commits.broken}\`. Verified: \`${commits.fixed}\`. Electron ${ELECTRON}, electron.exe sha256 \`${crypto.createHash("sha256").update(fs.readFileSync(path.join(electronDist, "electron.exe"))).digest("hex")}\`.`, "",
  "| Run | Default directory after | Exit | Checks |", "| --- | --- | --- | --- |",
  ...results.map((r) => `| ${r.id} | ${r.watchedAfter[`%APPDATA%\\${r.name}`]} | ${r.stoppedByHarness ? "stopped by the harness" : (r.exit?.code ?? JSON.stringify(r.exit))} | ${r.ok ? "all pass" : `FAILED: ${Object.entries(r.checks).filter(([, v]) => !v).map(([k]) => k).join("; ")}`} |`),
  "", "## Watched directories, before → after", "",
  ...results.flatMap((r) => [`**${r.id}**`, "", ...Object.keys(r.watchedAfter).map((k) => `- \`${k}\`: ${r.watchedBefore[k]} → ${r.watchedAfter[k]}`), `- other new entries in the two directories: ${r.otherNewEntries.join(", ") || "none"}`, ""])
].join("\n");
fs.writeFileSync(path.join(evidence, "SUMMARY.md"), md + "\n");
console.log(md);
process.exit(ok ? 0 : 1);
