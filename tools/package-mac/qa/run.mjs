#!/usr/bin/env node
// Installs and exercises a packaged FluxgateAgent.app on a real macOS machine (GitHub-hosted runner)
// against the loopback mock gateway (gateway.mjs). Never talks to the production site: the site origin
// must be loopback (tools/smoke/site-guard.mjs) and fluxgate.tech must resolve to 127.0.0.1 (the
// workflow pins it in /etc/hosts) or the run refuses to start.
//
// Usage (macOS, from the repo root):
//   node tools/package-mac/qa/run.mjs --dmg <Fluxgate-x-mac-arm64.dmg> --zip <...zip> --ax <compiled ax helper>
//        --old-backend <old build/backend.mjs> --old-frontend <old prebuilt dir> --evidence <dir>
//        [--x64-dmg <Fluxgate-x-mac-x64.dmg>]
// Writes <evidence>/results.json and <evidence>/SUMMARY.md, plus screenshots, AX dumps and logs.
// Every check is reported as "tested" (pass/fail) or "limited" (could not be exercised, with the reason).
import { execFileSync, spawn, spawnSync } from "node:child_process";
import dns from "node:dns/promises";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loopbackSiteOrigin } from "./guard.mjs";
import { studioApi } from "./studio-api.mjs";

if (process.platform !== "darwin") throw new Error("macOS only");
const args = process.argv.slice(2);
const opt = (name, def) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const evidence = path.resolve(opt("--evidence", "qa-evidence"));
fs.mkdirSync(evidence, { recursive: true });
const AX = path.resolve(opt("--ax", ""));
const GW_PORT = 17634;
const APP_PORT = 47790;
const GATEWAY = loopbackSiteOrigin({ FLUXGATE_SITE_ORIGIN: `http://127.0.0.1:${GW_PORT}` });
const REPLY_MARK = "FLUXGATE-MAC-QA-PONG";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-mac-qa-"));
const results = { startedAt: new Date().toISOString(), host: {}, items: {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: "utf8", ...o });
const note = (m) => { const line = `[${new Date().toISOString()}] ${m}`; console.log(line); fs.appendFileSync(path.join(evidence, "run.log"), line + "\n"); };
function item(key, status, detail, ev = []) {
  results.items[key] = { status, detail, evidence: ev };
  note(`${key}: ${status} - ${detail}`);
  fs.writeFileSync(path.join(evidence, "results.json"), JSON.stringify(results, null, 2));
}
let shotN = 0;
function shot(label) {
  const f = `shot-${String(++shotN).padStart(2, "0")}-${label}.png`;
  const r = sh("screencapture", ["-x", path.join(evidence, f)]);
  if (r.status !== 0 || !fs.existsSync(path.join(evidence, f))) { note(`screencapture ${label} failed: ${r.stderr}`); return null; }
  return f;
}
const ax = (...a) => {
  const r = sh(AX, a.map(String), { timeout: 120_000 });
  return { ok: r.status === 0, code: r.status, out: (r.stdout || "").trim(), err: (r.stderr || "").trim() };
};
let dumpN = 0;
function dump(pid, label) {
  const f = `ax-${String(++dumpN).padStart(2, "0")}-${label}.json`;
  const r = ax("dump", pid, path.join(evidence, f));
  note(`ax dump ${label}: ${r.out || r.err}`);
  return r.ok ? f : null;
}
async function waitFor(fn, ms, step = 1000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await sleep(step); }
  return false;
}
const gatewayLog = path.join(evidence, "gateway.jsonl");
const gatewayRequests = () => { try { return fs.readFileSync(gatewayLog, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };

// ---- 0. guards ------------------------------------------------------------------------------------
results.host = {
  macos: sh("sw_vers", ["-productVersion"]).stdout.trim(),
  arch: sh("uname", ["-m"]).stdout.trim(),
  rosetta: sh("arch", ["-x86_64", "/usr/bin/true"]).status === 0,
  axTrusted: ax("trusted").out
};
for (const host of ["fluxgate.tech", "www.fluxgate.tech"]) {
  const addrs = await dns.lookup(host, { all: true }).catch((e) => [{ address: `error ${e.code}` }]);
  results.host[`resolve_${host}`] = addrs.map((a) => a.address);
  if (!addrs.every((a) => a.address === "127.0.0.1" || a.address === "::1")) throw new Error(`refusing to start: ${host} resolves to ${addrs.map((a) => a.address)}; pin it to 127.0.0.1 first`);
}
note(`host ${JSON.stringify(results.host)}`);

// ---- 1. mock gateway --------------------------------------------------------------------------------
const gw = spawn(process.execPath, [path.join(import.meta.dirname, "gateway.mjs"), "--port", String(GW_PORT), "--log", gatewayLog], { stdio: ["ignore", "ignore", fs.openSync(path.join(evidence, "gateway.stderr.log"), "w")] });
if (!(await waitFor(async () => { try { return (await fetch(`${GATEWAY}/api/v1/desktop/studio/catalog`)).status === 200; } catch { return false; } }, 15_000, 300))) throw new Error("mock gateway did not start");

// ---- 2. previous-version session data ---------------------------------------------------------------
const userData = path.join(work, "userdata");
const dataDir = path.join(userData, "data");
fs.mkdirSync(dataDir, { recursive: true });
let seed = null;
if (opt("--old-backend")) {
  const r = sh(process.execPath, [path.join(import.meta.dirname, "seed-old-session.mjs"), "--backend", opt("--old-backend"), "--frontend", opt("--old-frontend"), "--data", dataDir, "--gateway", GATEWAY, "--version", opt("--old-version", "0.6.3"), "--out", path.join(evidence, "seed-old-session.json")], { timeout: 180_000 });
  fs.writeFileSync(path.join(evidence, "seed-old-session.log"), `${r.stdout}\n${r.stderr}`);
  try { seed = JSON.parse(fs.readFileSync(path.join(evidence, "seed-old-session.json"), "utf8")); } catch { seed = { ok: false }; }
  note(`seed old session: ok=${seed.ok}`);
  // The new app writes its own session secret; drop the old encrypted login so it starts signed out.
}

// ---- 3. install -------------------------------------------------------------------------------------
const apps = path.join(work, "Applications");
fs.mkdirSync(apps, { recursive: true });
function installFromDmg(dmg, dest) {
  const mnt = path.join(work, `mnt-${path.basename(dmg, ".dmg")}`);
  fs.mkdirSync(mnt, { recursive: true });
  const a = sh("hdiutil", ["attach", dmg, "-nobrowse", "-readonly", "-mountpoint", mnt]);
  if (a.status !== 0) throw new Error(`hdiutil attach failed: ${a.stderr}`);
  const listing = fs.readdirSync(mnt);
  const c = sh("ditto", [path.join(mnt, "FluxgateAgent.app"), path.join(dest, "FluxgateAgent.app")]);
  sh("hdiutil", ["detach", mnt, "-force"]);
  if (c.status !== 0) throw new Error(`copy from dmg failed: ${c.stderr}`);
  return listing;
}
const dmg = path.resolve(opt("--dmg"));
let app;
try {
  const listing = installFromDmg(dmg, apps);
  app = path.join(apps, "FluxgateAgent.app");
  const zipDir = path.join(work, "fromzip");
  let zipNote = "zip not given";
  if (opt("--zip")) {
    fs.mkdirSync(zipDir);
    const z = sh("ditto", ["-x", "-k", path.resolve(opt("--zip")), zipDir]);
    zipNote = z.status === 0 && fs.existsSync(path.join(zipDir, "FluxgateAgent.app/Contents/MacOS/FluxgateAgent")) ? "zip extracts to FluxgateAgent.app" : `zip extract failed: ${z.stderr}`;
  }
  const plist = sh("plutil", ["-p", path.join(app, "Contents/Info.plist")]).stdout;
  fs.writeFileSync(path.join(evidence, "Info.plist.txt"), plist);
  const cs = sh("codesign", ["-dv", "--verbose=4", app]);
  fs.writeFileSync(path.join(evidence, "codesign.txt"), cs.stderr + cs.stdout);
  const verify = sh("codesign", ["--verify", "--deep", "--strict", "--verbose=2", app]);
  fs.appendFileSync(path.join(evidence, "codesign.txt"), `\n--- verify ---\n${verify.stderr}${verify.stdout}`);
  const lipo = sh("lipo", ["-archs", path.join(app, "Contents/MacOS/FluxgateAgent")]).stdout.trim();
  const natives = sh("bash", ["-c", 'find "$1/Contents/Resources/app.asar.unpacked" \\( -name "*.node" -o -name "*.dylib" \\) | while read -r f; do echo "$(lipo -archs "$f" 2>/dev/null) ${f#$1/}"; done', "bash", app]).stdout;
  fs.writeFileSync(path.join(evidence, "native-archs.txt"), natives);
  const version = /CFBundleShortVersionString" => "([^"]+)"/.exec(plist)?.[1];
  item("install", "tested-pass", `dmg mounted (contents: ${listing.join(", ")}), FluxgateAgent.app copied to a temp Applications folder; version ${version}; main binary archs ${lipo}; ${zipNote}; codesign verify exit ${verify.status}`, ["Info.plist.txt", "codesign.txt", "native-archs.txt"]);
  results.appVersion = version;
} catch (err) {
  item("install", "tested-fail", String(err.message));
}

// Gatekeeper: a real download carries com.apple.quarantine; simulate it on a copy and ask spctl.
if (app) {
  const q = path.join(work, "quarantined", "FluxgateAgent.app");
  fs.mkdirSync(path.dirname(q), { recursive: true });
  sh("ditto", [app, q]);
  sh("xattr", ["-w", "com.apple.quarantine", `0081;${Math.floor(Date.now() / 1000).toString(16)};Safari;`, q]);
  const s = sh("spctl", ["-a", "-vvv", "-t", "exec", q]);
  const sd = sh("spctl", ["-a", "-vvv", "-t", "install", dmg]);
  fs.writeFileSync(path.join(evidence, "gatekeeper.txt"), `app (quarantined copy): exit ${s.status}\n${s.stdout}${s.stderr}\n\ndmg: exit ${sd.status}\n${sd.stdout}${sd.stderr}\n`);
  item("gatekeeper", "limited", `spctl assessment of a quarantined copy: exit ${s.status} (${(s.stderr + s.stdout).trim().split("\n")[0]}); the first-open dialog itself is not shown or clicked on a headless runner, so the user-facing Gatekeeper behaviour is not observed`, ["gatekeeper.txt"]);
}

// ---- 4. launch --------------------------------------------------------------------------------------
async function launch(appPath, ud, port, label, extraEnv = {}) {
  fs.mkdirSync(ud, { recursive: true });
  fs.writeFileSync(path.join(ud, "app-port.json"), JSON.stringify({ port }));
  const out = fs.openSync(path.join(evidence, `${label}.stdout.log`), "w");
  const env = { ...process.env, FLUXGATE_SITE_ORIGIN: GATEWAY, FLUXGATE_STUDIO_USER_DATA: ud, ...extraEnv };
  if (loopbackSiteOrigin(env) !== GATEWAY) throw new Error("site origin guard");
  const child = spawn(path.join(appPath, "Contents/MacOS/FluxgateAgent"), [], { env, stdio: ["ignore", out, out] });
  let exited = null;
  child.on("exit", (c, s) => { exited = c ?? s; });
  const log = path.join(ud, "logs", "startup.log");
  const t0 = Date.now();
  let end = "timeout";
  while (Date.now() - t0 < 180_000) {
    if (exited !== null) { end = `exited ${exited}`; break; }
    let text = "";
    try { text = fs.readFileSync(log, "utf8"); } catch { /* not yet */ }
    if (/launch: application rendered/.test(text)) { end = "rendered"; break; }
    if (/launch recovery: /.test(text)) { end = "recovery"; break; }
    await sleep(500);
  }
  return { child, end, seconds: (Date.now() - t0) / 1000, log, exited: () => exited };
}
function copyLogs(ud, label) {
  const dir = path.join(ud, "logs");
  if (!fs.existsSync(dir)) return [];
  const outs = [];
  for (const f of fs.readdirSync(dir)) {
    const dest = `${label}-${f}`;
    fs.copyFileSync(path.join(dir, f), path.join(evidence, dest));
    outs.push(dest);
  }
  return outs;
}
function helperToken() {
  // The backend runs as an Electron utility process; its environment carries this launch's API token.
  const ps = sh("ps", ["-axww", "-o", "pid=,command="]).stdout.split("\n").filter((l) => /FluxgateAgent Helper/.test(l) && /--type=utility/.test(l));
  for (const line of ps) {
    const pid = line.trim().split(/\s+/)[0];
    const env = sh("ps", ["-wwE", "-p", pid, "-o", "command="]).stdout;
    const m = /FLUXGATE_STUDIO_API_TOKEN=([0-9a-f]{64})/.exec(env);
    if (m) return m[1];
  }
  return null;
}
function connections(pid) {
  const pids = [String(pid), ...sh("pgrep", ["-P", String(pid)]).stdout.trim().split("\n").filter(Boolean)];
  return sh("lsof", ["-nP", "-a", "-iTCP", "-p", pids.join(",")]).stdout;
}

let main = null;
let api = null;
if (app) {
  main = await launch(app, userData, APP_PORT, "arm64");
  const s1 = shot("launched");
  const logs = copyLogs(userData, "arm64-launch");
  item("launch", main.end === "rendered" ? "tested-pass" : "tested-fail", `started with an isolated user-data dir and FLUXGATE_SITE_ORIGIN=${GATEWAY}; ${main.end} after ${main.seconds.toFixed(1)} s`, [s1, ...logs].filter(Boolean));
}

if (main?.end === "rendered") {
  const pid = main.child.pid;
  // Chromium builds the web accessibility tree only after the first assistive request.
  await waitFor(async () => ax("find", pid, "打开官网").ok || ax("find", pid, "输入消息").ok, 30_000, 1500);
  dump(pid, "start");
  const token = helperToken();
  results.host.tokenFromHelper = !!token;
  if (token) api = studioApi(`http://127.0.0.1:${APP_PORT}`, token);
  const press = (label, role) => { const p = role ? ax("press", pid, label, role) : ax("press", pid, label); note(`press ${label}${role ? ` (${role})` : ""}: ${p.out || p.err}`); return p.ok; };
  const find = (t) => ax("find", pid, t).ok;
  const count = (pred) => gatewayRequests().filter((r) => r.path && pred(r.path)).length;
  const isMsg = (p) => p.endsWith("/messages");

  // ---- 5. sign in through the window (onboarding "Log in" -> login window -> mock authorize redirect)
  let loginHow = null;
  {
    const tokens = () => count((p) => p === "/api/v1/desktop/token");
    const authz = () => count((p) => p === "/oauth/desktop/authorize");
    const n = tokens();
    for (const how of ["press", "click"]) {
      const a0 = authz();
      if (how === "press") press("Log in", "AXButton");
      else { const c = ax("click", pid, "Log in"); note(`click Log in: ${c.out || c.err}`); }
      await sleep(2500);
      shot(`login-${how}`);
      dump(pid, `login-${how}`);
      note(`after ${how}: authorize requests +${authz() - a0}; pending hint shown=${find("请在登录窗口中完成登录")}`);
      if (await waitFor(async () => tokens() > n, 20_000)) { loginHow = `UI (onboarding "Log in" by ${how === "press" ? "AXPress" : "mouse click"} -> login window -> mock authorize redirect -> loopback callback)`; break; }
    }
  }
  if (!loginHow && api) {
    try { await api.login({ expectGateway: GATEWAY }); loginHow = "backend API (the UI sign-in did not reach the gateway)"; } catch (err) { note(`api login failed: ${err.message}`); }
  }
  await waitFor(async () => !find("Log in"), 15_000);
  await sleep(2000);
  const status = api ? await api.get("/integration/status").catch((e) => ({ error: e.message })) : null;
  fs.writeFileSync(path.join(evidence, "integration-status.json"), JSON.stringify(status, null, 2));
  const ensured = gatewayRequests().filter((r) => r.path === "/api/v1/desktop/keys/ensure").map((r) => r.client_kind);
  const s2 = shot("signed-in");
  dump(pid, "signed-in");
  item("login", status?.logged_in ? "tested-pass" : (loginHow ? "tested-fail" : "limited"), `signed in via ${loginHow ?? "nothing"}; logged_in=${status?.logged_in}; account=${status?.account?.username}; gateway_base_url=${status?.gateway_base_url}; keys/ensure kinds=${JSON.stringify(ensured)}; onboarding gone=${!find("Log in")}`, [s2, "integration-status.json"].filter(Boolean));

  // ---- 6a. chat in 创作 mode (quick chat, platform Anthropic key -> mock gateway) ----------------------
  let chatUi = false;
  const before = count(isMsg);
  if (press("历史作品")) {
    await sleep(3000);
    dump(pid, "create-mode");
    shot("create-mode");
    for (const entry of [null, "新建创作", "新建", "新会话"]) {
      if (entry) { press(entry); await sleep(2500); dump(pid, `after-${entry}`); }
      const t = ax("type", pid, "MAC-QA 你好，请回复");
      note(`type: ${t.out || t.err}`);
      if (!t.ok) continue;
      await sleep(800);
      if (!press("发送", "AXButton")) { const k = ax("key", pid, "return"); note(`key return: ${k.out || k.err}`); }
      if (await waitFor(async () => count(isMsg) > before, 20_000)) { chatUi = await waitFor(async () => find(REPLY_MARK), 30_000, 2000); break; }
    }
  }
  const s3 = shot("chat-create");
  dump(pid, "chat-create");
  let chatApi = null;
  if (api) {
    try { chatApi = await api.quickChat("MAC-QA API", "MAC-QA API 你好"); } catch (err) { chatApi = { error: err.message }; }
    fs.writeFileSync(path.join(evidence, "chat-api.json"), JSON.stringify(chatApi, null, 2));
  }
  const apiOk = !!chatApi?.reply?.includes(REPLY_MARK);
  item("chat", chatUi ? "tested-pass" : apiOk ? "tested-pass-api-only" : "tested-fail",
    `创作 mode in the window: ${chatUi ? `message typed and sent, the request reached the mock gateway and the reply "${REPLY_MARK}…" is shown` : `not completed (gateway /messages requests: ${count(isMsg) - before}; see run.log and AX dumps)`}; packaged backend quick-chat API: ${apiOk ? `streamed the mock reply (${chatApi.reply.length} chars)` : `failed: ${chatApi?.error ?? "no token"}`}`,
    [s3, "chat-api.json"].filter(Boolean));

  // ---- 9. previous-version session (in 创作 mode, where quick sessions are listed) -------------------
  if (seed) {
    let apiSeen = null;
    if (api) {
      try {
        const sessions = await api.get("/quick/sessions");
        const old = sessions.find((s) => String(s.title).startsWith("OLD-063"));
        const detail = old ? await api.get(`/quick/sessions/${old.id}`) : null;
        const msgs = detail?.messages ?? detail?.session?.messages ?? [];
        apiSeen = { found: !!old, title: old?.title, messages: msgs.map((m) => ({ role: m.role, status: m.status, content: String(m.content ?? "").slice(0, 80) })), raw: msgs.length ? undefined : JSON.stringify(detail).slice(0, 600) };
      } catch (err) { apiSeen = { error: err.message }; }
      fs.writeFileSync(path.join(evidence, "old-session-api.json"), JSON.stringify(apiSeen, null, 2));
    }
    let uiOpen = false;
    if (!find("OLD-063")) { press("历史作品"); await sleep(2500); }
    if (press("OLD-063")) {
      await sleep(3000);
      uiOpen = find(seed.message ?? "OLD-063 这是") && find(REPLY_MARK);
    }
    const s6 = shot("old-session");
    dump(pid, "old-session");
    const apiOk2 = !!(apiSeen?.found && apiSeen.messages.some((m) => m.role === "assistant" && m.content.includes(REPLY_MARK)));
    item("old_session", !seed.ok ? "tested-fail" : uiOpen ? "tested-pass" : apiOk2 ? "tested-pass-api-only" : "tested-fail",
      `seeded by the ${seed.version ?? "previous"} backend: ${seed.ok ? "ok" : `failed (${seed.error})`}; the 0.6.4 backend lists it and returns both messages over its API: ${apiOk2}; opened in the window with the old question and reply visible: ${uiOpen}`,
      ["seed-old-session.json", "old-session-api.json", s6].filter(Boolean));
  } else item("old_session", "limited", "no previous-version backend was given");

  // ---- 6b. chat in 编程 mode (workbench, no folder) through the bundled engine ----------------------
  if (press("返回Code/任务") || press("编程")) await sleep(2500);
  {
    const b2 = count(isMsg);
    press("选择工作文件夹", "AXPopUpButton"); await sleep(1500); dump(pid, "folder-menu");
    press("无文件夹"); await sleep(1500);
    const t = ax("type", pid, "MAC-QA workbench 你好");
    note(`type (workbench): ${t.out || t.err}`);
    if (t.ok) { await sleep(800); press("发送", "AXButton"); }
    const reached = await waitFor(async () => count(isMsg) > b2, 25_000);
    await sleep(3000);
    // The first workbench session opens a 5-step onboarding tour over the window; dismiss it.
    for (let i = 0; i < 3 && find("工作台新手引导"); i++) { press("跳过", "AXButton"); await sleep(1000); }
    const replied = reached && (await waitFor(async () => find(REPLY_MARK), 30_000, 2000));
    const engineErr = find("ENGINE_INTEGRITY_FAILED");
    const rtLine = (() => { try { return fs.readFileSync(main.log, "utf8").split(/\r?\n/).filter((l) => /workbench runtime:/.test(l)).join(" | "); } catch { return ""; } })();
    const s = shot("chat-workbench");
    const d = dump(pid, "chat-workbench");
    item("workbench_chat", replied ? "tested-pass" : "tested-fail", `编程 mode, 无文件夹 session (bundled Claude Code engine): message ${t.ok ? "typed and sent" : "could not be typed"}; engine request reached the mock gateway: ${reached}; mock reply shown: ${replied}; ENGINE_INTEGRITY_FAILED shown: ${engineErr}; start-up check: ${rtLine || "no line"}`, [s, d].filter(Boolean));
  }

  // ---- 7. top-up -> contact developer ---------------------------------------------------------------
  // The account menu is the pop-up button at the bottom of the sidebar; find its current name in a dump.
  const account = () => {
    const f = dump(pid, "find-account");
    let label = null;
    try { label = JSON.parse(fs.readFileSync(path.join(evidence, f), "utf8")).find((n) => n.role === "AXPopUpButton" && n.frame[1] >= 640 && n.frame[0] < 270 && n.name)?.name; } catch { /* no dump */ }
    note(`account menu button: ${label}`);
    return label ? press(label, "AXPopUpButton") : press("Ada");
  };
  let topup = false;
  for (const steps of [["account", "充值"], ["充值"]]) {
    let ok = true;
    for (const s of steps) { ok = s === "account" ? account() : press(s); if (!ok) break; await sleep(1500); }
    if (steps[0] === "account") dump(pid, "account-menu");
    if (!ok) { ax("key", pid, "escape"); await sleep(500); continue; }
    if (await waitFor(async () => find("请联系开发者"), 8000)) { topup = true; break; }
  }
  const s4 = shot("topup");
  dump(pid, "topup");
  const purchaseRequests = gatewayRequests().filter((r) => r.path && /purchase|plans|topup|recharge/.test(r.path)).length;
  item("topup_contact_developer", topup ? "tested-pass" : "tested-fail", topup ? `account menu 充值 shows the 请联系开发者 dialog; purchase/plans requests to the gateway: ${purchaseRequests}` : "the 充值 entry or the dialog was not found through the window", [s4].filter(Boolean));
  if (topup) { press("关闭"); await sleep(1000); }

  // ---- 8. manual update check -----------------------------------------------------------------------
  let upd = false;
  for (const steps of [["account", "检查更新"], ["account", "更多", "检查更新"], ["account", "帮助", "检查更新"], ["检查更新"]]) {
    let ok = true;
    for (const s of steps) { ok = s === "account" ? account() : press(s); if (!ok) break; await sleep(1500); }
    if (!ok) { ax("key", pid, "escape"); await sleep(500); continue; }
    if (!(await waitFor(async () => find("未启用自动更新"), 5000))) { press("检查更新", "AXButton"); }
    if (await waitFor(async () => find("未启用自动更新"), 10_000)) { upd = true; break; }
    dump(pid, `update-try-${steps.length}`);
  }
  const s5 = shot("update-check");
  dump(pid, "update-check");
  const updLog = (() => { try { return fs.readFileSync(main.log, "utf8").split("\n").filter((l) => /update/.test(l)).join("\n"); } catch { return ""; } })();
  fs.writeFileSync(path.join(evidence, "update-log-lines.txt"), updLog);
  item("update_check", upd ? "tested-pass" : "tested-fail", upd ? "检查更新 shows 此安装包未启用自动更新… pointing to the official download page; nothing was downloaded and the download-page button was not pressed" : "the 检查更新 entry or its message was not found through the window", [s5, "update-log-lines.txt"].filter(Boolean));
  ax("key", pid, "escape");

  // ---- network evidence + shutdown ----------------------------------------------------------------
  fs.writeFileSync(path.join(evidence, "tcp-connections.txt"), connections(pid));
  main.child.kill("SIGTERM");
  await waitFor(async () => main.exited() !== null, 15_000, 500);
  if (main.exited() === null) main.child.kill("SIGKILL");
  copyLogs(userData, "arm64-final");
}

// ---- 10. x64 build under Rosetta (launch only) -------------------------------------------------------
if (opt("--x64-dmg")) {
  if (!results.host.rosetta) item("x64_launch", "limited", "Rosetta 2 is not installed on this runner");
  else {
    try {
      const dest = path.join(work, "Applications-x64");
      fs.mkdirSync(dest);
      installFromDmg(path.resolve(opt("--x64-dmg")), dest);
      const appX = path.join(dest, "FluxgateAgent.app");
      const lipo = sh("lipo", ["-archs", path.join(appX, "Contents/MacOS/FluxgateAgent")]).stdout.trim();
      // safeStorage keeps "FluxgateAgent Safe Storage" in the login keychain, bound to the signature that
      // created it (the arm64 app). The x64 app has a different ad-hoc signature, so macOS would show an
      // access prompt and stall the launch; remove the item first (ephemeral runner, test item only).
      const del = sh("security", ["delete-generic-password", "-s", "FluxgateAgent Safe Storage"]);
      note(`keychain item removed before the x64 launch: exit ${del.status}`);
      const udX = path.join(work, "userdata-x64");
      const r = await launch(appX, udX, APP_PORT + 1, "x64");
      const translated = (() => { try { return /running under ARM64 translation/.test(fs.readFileSync(r.log, "utf8")); } catch { return false; } })();
      // The x64 engine is verified at start-up the same way (no UI needed): record the check result.
      const rt = (() => { try { return fs.readFileSync(r.log, "utf8").split(/\r?\n/).filter((l) => /workbench runtime:/.test(l)).join(" | "); } catch { return ""; } })();
      item("x64_engine_check", /workbench runtime: verified/.test(rt) ? "tested-pass" : "tested-fail", `start-up integrity check of the bundled x64 engine under Rosetta: ${rt || "no workbench runtime line"}`, ["x64-startup.log"]);
      const s = shot("x64-launched");
      r.child.kill("SIGTERM");
      await waitFor(async () => r.exited() !== null, 15_000, 500);
      if (r.exited() === null) r.child.kill("SIGKILL");
      const logs = copyLogs(udX, "x64");
      item("x64_launch", r.end === "rendered" ? "tested-pass" : "tested-fail", `x64 app (archs ${lipo}) installed from its dmg and started under Rosetta on Apple Silicon (translated=${translated}): ${r.end} after ${r.seconds.toFixed(1)} s; not tested on an Intel Mac`, [s, ...logs].filter(Boolean));
    } catch (err) { item("x64_launch", "tested-fail", String(err.message)); }
  }
}

// ---- report ---------------------------------------------------------------------------------------
const reqs = gatewayRequests();
const paths = [...new Set(reqs.map((r) => `${r.method ?? ""} ${r.path ?? r.event}`))];
results.gatewayPaths = paths;
results.finishedAt = new Date().toISOString();
fs.writeFileSync(path.join(evidence, "results.json"), JSON.stringify(results, null, 2));
const md = [
  `# macOS packaged QA (${results.appVersion ?? "?"})`,
  "",
  `Host: macOS ${results.host.macos} ${results.host.arch}; Rosetta ${results.host.rosetta}; Accessibility ${results.host.axTrusted}; fluxgate.tech -> ${results.host["resolve_fluxgate.tech"]}`,
  "",
  "| Check | Status | Detail | Evidence |",
  "|---|---|---|---|",
  ...Object.entries(results.items).map(([k, v]) => `| ${k} | ${v.status} | ${String(v.detail).replace(/\|/g, "/")} | ${v.evidence.join(", ")} |`),
  "",
  "Mock gateway paths requested: " + paths.join(", ")
].join("\n");
fs.writeFileSync(path.join(evidence, "SUMMARY.md"), md + "\n");
console.log("\n" + md);
gw.kill();
fs.rmSync(work, { recursive: true, force: true });
