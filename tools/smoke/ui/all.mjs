#!/usr/bin/env node
// Runs every hidden UI scenario of the QA 0.6.4 / f783566 fixes with fresh synthetic profiles under
// <work> (keep it off the system drive). Loopback only: run.mjs fails a run on any non-loopback target.
// Usage: node tools/smoke/ui/all.mjs --work <dir> --electron-sqlite <electron better_sqlite3.node> [--only <name,...>]
// Build first: FLUXGATE_UPDATE_CHANNEL=disabled npm run build
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { MOCK_KEYS } from "../../mock-gateway/server.mjs";
import { containsKey, searchKey } from "../find-key.mjs";
import { fakeGh } from "./fake-gh.mjs";
import EVERY_BUTTON from "./every-button-parts.cjs";
import { fakePty } from "./fake-pty.mjs";
import { assertScratchPath } from "./paths.mjs";

const repo = path.resolve(import.meta.dirname, "../..", "..");
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const work = path.resolve(opt("--work") || "");
const sqlite = opt("--electron-sqlite");
if (!opt("--work") || !sqlite) { console.error("--work <dir> and --electron-sqlite <file> are required"); process.exit(2); }
try { assertScratchPath(work, "--work"); } catch (e) { console.error(e.message); process.exit(2); }
const only = opt("--only")?.split(",") ?? null;
const run = (name, scenario, { phase, extra = [], profile = name, fresh = true, env = {} } = {}) => {
  const userData = path.join(work, "profiles", profile);
  if (fresh) fs.rmSync(userData, { recursive: true, force: true });
  const r = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/run.mjs"), ...extra, "--user-data", userData, "--electron-sqlite", sqlite, "--timeout", "500", ...(fresh ? [] : ["--reuse-profile"]), ...(scenario ? ["--scenario", path.join(repo, "tools/smoke/ui/scenarios", scenario)] : [])], { cwd: repo, encoding: "utf8", env: { ...process.env, ...env, ...(phase ? { FLUXGATE_UI_PHASE: phase } : {}) } });
  const out = `${r.stdout}${r.stderr}`;
  const fails = out.split("\n").filter((l) => /^FAIL|scenario error/.test(l));
  // What the network verdict let through is shown for a passed run too.
  const allowed = out.split("\n").filter((l) => l.startsWith("已放行"));
  return { name, ok: r.status === 0, fails, allowed, out };
};
const G = ["--gateway"], E = ["--gateway", "--engine-verified"];
function gitBash() {
  const gits = (spawnSync("where", ["git"], { encoding: "utf8" }).stdout ?? "").split(/\r?\n/).filter(Boolean);
  return gits.flatMap((g) => ["..", "../.."].map((up) => path.join(path.dirname(g), up, "bin", "bash.exe"))).find((f) => fs.existsSync(f)) ?? "";
}
const plan = [
  ["d1", () => {
    const a = run("d1-create", null, { profile: "d1", extra: ["--timeout", "40"] });
    const seed = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/seed-history.mjs"), "--user-data", path.join(work, "profiles", "d1")], { encoding: "utf8" });
    if (seed.status !== 0) return { name: "d1", ok: false, fails: [seed.stderr], out: seed.stdout };
    return run("d1", "d1-history-no-create.cjs", { fresh: false });
  }],
  ["r1", () => {
    run("r1-create", null, { profile: "r1", extra: ["--timeout", "40"] });
    const seed = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/seed-history.mjs"), "--user-data", path.join(work, "profiles", "r1")], { encoding: "utf8" });
    if (seed.status !== 0) return { name: "r1", ok: false, fails: [seed.stderr], out: seed.stdout };
    return run("r1", "r1-removed-features.cjs", { extra: G, fresh: false });
  }],
  ["d2-d3", () => run("d2-d3", "d2-d3-contact-developer.cjs", { extra: G })],
  ["d4", () => run("d4", "d4-inapp-login-errors.cjs", { extra: G })],
  ["d5", () => run("d5", "d5-relogin-card.cjs", { extra: E })],
  ["d6", () => run("d6", "d6-signed-out-send.cjs", { extra: E })],
  ["d7", () => run("d7", "d7-suggestions-toggle.cjs", { extra: G })],
  ["d8-d9", () => run("d8-d9", "d8-d9-suggestions.cjs", { extra: E })],
  ["d11-ok", () => run("d11-ok", "d11-open-site.cjs", { phase: "ok", extra: G })],
  ["d11-fail", () => run("d11-fail", "d11-open-site.cjs", { phase: "fail", extra: [...G, "--open-external", "fail"] })],
  ["d12", () => run("d12", "d12-about-update.cjs", { extra: G })],
  ["f1-switch", () => run("f1-switch", "f1-composer-draft-accounts.cjs", { phase: "switch", extra: G })],
  ["f1-adopt", () => run("f1-adopt", "f1-composer-draft-accounts.cjs", { phase: "adopt", extra: G })],
  ["f1-refused", () => run("f1-refused", "f1-composer-draft-accounts.cjs", { phase: "refused", extra: G })],
  ["f1-offline", () => {
    const P = ["--gateway", "--gateway-port", "47991"];
    const a = run("f1-offline", "f1-composer-draft-accounts.cjs", { phase: "offline-1", extra: P });
    if (!a.ok) return a;
    return run("f1-offline", "f1-composer-draft-accounts.cjs", { phase: "offline-2", extra: [...P, "--gateway-mode", "api=502"], fresh: false });
  }],
  ["s1", () => run("s1", "s1-stream-error-git.cjs", { extra: G })],
  ["usage", () => run("usage", "usage-page.cjs", { extra: G })],
  ["k1", () => {
    const N = [...E, "--no-safe-storage"];
    const a = run("k1", "k1-session-key.cjs", { phase: "1", extra: N });
    return a.ok ? run("k1", "k1-session-key.cjs", { phase: "2", extra: N, fresh: false }) : a;
  }],
  ["key-canary", async () => {
    // Search everything the app wrote (profile, logs, crash dumps, engine files) and what it printed, plus
    // the harness's own logs, for the key in clear.
    const r = run("key-canary", "key-canary.cjs", { extra: E });
    if (!r.ok) return r;
    const profile = path.join(work, "profiles", "key-canary");
    const found = await Promise.all([profile, `${profile}-run`].map((dir) => searchKey(dir, MOCK_KEYS.CANARY)));
    const hits = found.flatMap((f) => f.hits);
    if (containsKey(Buffer.from(r.out), MOCK_KEYS.CANARY)) hits.push("output of run.mjs");
    return { ...r, ok: hits.length === 0, fails: hits.map((h) => `key in clear: ${h}`), note: `${found.reduce((n, f) => n + f.files, 0)} files searched, ${hits.length} with the key` };
  }],
  ["f4", () => run("f4", "f4-upstream-401.cjs", { extra: E })],
  ["o1", () => run("o1", "o1-auth-required-cleared.cjs", { extra: E })],
  ["n2", () => run("n2", "n2-relogin-unmounted.cjs", { extra: E })],
  ["m1", () => run("m1", "m1-session-window-draft.cjs", { extra: E })],
  ["w1", () => run("w1", "w1-dialog-hit-area.cjs", { extra: G })],
  ["c1", () => run("c1", "c1-chat-memory.cjs", { extra: E })],
  ["st", () => run("st", "st-settings-support.cjs", { extra: G })],
  ["bp", () => run("bp", "bp-skip-permissions.cjs", { phase: "idle", extra: E })],
  ["bp-busy", () => run("bp-busy", "bp-skip-permissions.cjs", { phase: "busy", extra: E })],
  ["pe", () => run("pe", "pe-edit-approvals.cjs", { extra: E })],
  ["pa", () => run("pa", "pa-own-words.cjs", { extra: E })],
  ["pr", () => run("pr", "pr-permission-rules.cjs", { extra: E })],
  ["pm", () => run("pm", "pm-auto-mode.cjs", { extra: [...E, "--gateway-mode", "models=many"] })],
  ["ap", () => {
    const a = run("ap", "ap-approvals-more.cjs", { phase: "1", extra: [...E, "--gateway-mode", "models=many"] });
    if (!a.ok) return a;
    // The policy of this computer, read from the application data folder; here a scratch one.
    const appData = path.join(work, "ap-appdata");
    fs.mkdirSync(path.join(appData, "Fluxgate"), { recursive: true });
    fs.writeFileSync(path.join(appData, "Fluxgate", "workbench-policy.json"), JSON.stringify({ "permissions.defaultMode": "dontAsk" }));
    return run("ap", "ap-approvals-more.cjs", { phase: "2", extra: E, fresh: false, env: { APPDATA: appData } });
  }],
  ["fl", () => run("fl", "fl-file-links.cjs", { extra: E })],
  // Files Claude puts into the conversation; the second start finds them again.
  ["sf", () => {
    const a = run("sf", "sf-send-file.cjs", { extra: E, phase: "1" });
    return a.ok ? run("sf", "sf-send-file.cjs", { extra: E, phase: "2", fresh: false }) : a;
  }],
  ["dc", () => {
    const a = run("dc", "dc-document.cjs", { extra: E, phase: "1" });
    return a.ok ? run("dc", "dc-document.cjs", { extra: E, phase: "2", fresh: false }) : a;
  }],
  ["cm-send", () => run("cm-send", "cm-composer-send.cjs", { extra: E })],
  ["cm-restart", () => {
    const a = run("cm-restart", "cm-composer-restart.cjs", { phase: "1", extra: E });
    return a.ok ? run("cm-restart", "cm-composer-restart.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["cm-slash", () => run("cm-slash", "cm-composer-slash.cjs", { extra: E })],
  ["cm-files", () => run("cm-files", "cm-composer-files.cjs", { extra: E })],
  ["ts", () => run("ts", "ts-thinking-spark.cjs", { extra: E })],
  ["em", () => run("em", "em-engine-messages.cjs", { extra: [...E, "--gateway-mode", "models=many"] })],
  ["ev", () => {
    const a = run("ev", "ev-engine-events.cjs", { phase: "1", extra: E });
    return a.ok ? run("ev", "ev-engine-events.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["we", () => run("we", "we-start-page-weather.cjs", { extra: E })],
  ["t1", () => run("t1", "t1-no-tour-browser.cjs", { extra: E })],
  ["rw", () => {
    const a = run("rw", "rw-rewind.cjs", { phase: "1", extra: E });
    return a.ok ? run("rw", "rw-rewind.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["sz", () => {
    const a = run("sz", "sz-summarize.cjs", { phase: "1", extra: E });
    return a.ok ? run("sz", "sz-summarize.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["lp", () => {
    const a = run("lp", "lp-loop.cjs", { phase: "1", extra: E });
    return a.ok ? run("lp", "lp-loop.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["ag", () => {
    const a = run("ag", "ag-session-agent.cjs", { phase: "1", extra: E });
    return a.ok ? run("ag", "ag-session-agent.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["ms", () => run("ms", "ms-model-switch.cjs", { extra: [...E, "--gateway-mode", "models=many"] })],
  ["sn", () => run("sn", "sn-shell-native.cjs", { extra: E })],
  ["ds", () => {
    const a = run("ds", "ds-desktop-settings.cjs", { phase: "1", extra: E });
    return a.ok ? run("ds", "ds-desktop-settings.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }],
  ["np", () => run("np", "np-network-powershell.cjs", { extra: E })],
  ["sp", () => run("sp", "sp-split-panels.cjs", { extra: E, env: fakeGh(path.join(work, "gh-sp")) })],
  ["wl", () => run("wl", "wl-web-login.cjs", { extra: E })],
  ["gb", () => run("gb", "gb-github-buttons.cjs", { extra: E, env: fakeGh(path.join(work, "gh-gb")) })],
  // Panels beside each other, and minimised; the second start finds them again and reads the arrangement of an older version.
  ["pg", () => {
    const opts = { extra: [...E, "--gateway-port", "47995"], env: fakePty(path.join(work, "pty")) };
    const a = run("pg", "pg-pane-grid.cjs", { ...opts, phase: "1" });
    return a.ok ? run("pg", "pg-pane-grid.cjs", { ...opts, phase: "2", fresh: false }) : a;
  }],
  // Every panel at four window sizes: wide enough, nothing cut or covered.
  ["pw", () => run("pw", "pw-pane-room.cjs", { extra: E, env: fakePty(path.join(work, "pty-pw")) })],
  // The tabs in the top row with many web pages.
  ["tr", () => run("tr", "tr-top-row.cjs", { extra: E, env: fakePty(path.join(work, "pty-tr")) })],
  ["tp", () => {
    const bash = gitBash();
    process.env.FLUXGATE_WORKBENCH_GIT_BASH_PATH = bash;
    try { return run("tp", "tp-tasks-pane.cjs", { extra: [...E, "--gateway-mode", "models=many"] }); } finally { delete process.env.FLUXGATE_WORKBENCH_GIT_BASH_PATH; }
  }],
  ["fs", () => {
    // The engine's Bash tool and the hooks need Git Bash; the packaged app brings its own.
    process.env.FLUXGATE_WORKBENCH_GIT_BASH_PATH = gitBash();
    try { return run("fs", "fs-folder-setup.cjs", { extra: E }); } finally { delete process.env.FLUXGATE_WORKBENCH_GIT_BASH_PATH; }
  }],
  ["ft", () => {
    process.env.FLUXGATE_WORKBENCH_GIT_BASH_PATH = gitBash();
    try { return run("ft", "ft-folder-trust-later.cjs", { extra: E }); } finally { delete process.env.FLUXGATE_WORKBENCH_GIT_BASH_PATH; }
  }],
  ["ci", () => {
    // The user's own Claude Code folder of this run: a scratch one, never the real ~/.claude.
    const home = path.join(work, "claude-home");
    fs.rmSync(home, { recursive: true, force: true });
    process.env.CLAUDE_CONFIG_DIR = home;
    try { return run("ci", "ci-config-import.cjs", { extra: E }); } finally { delete process.env.CLAUDE_CONFIG_DIR; }
  }],
  ["pl", () => run("pl", "pl-plugin-marketplaces.cjs", { extra: E })],
  ["ex", () => {
    const env = { FLUXGATE_PLUGIN_CHECK_MS: "4000" }, a = run("ex", "ex-extensions.cjs", { phase: "1", extra: E, env });
    return a.ok ? run("ex", "ex-extensions.cjs", { phase: "2", extra: E, env, fresh: false }) : a;
  }],
  // Skills, sub-agents, hooks that do not run, instruction files; the user's Claude folder is a scratch one here too.
  ["sk", () => {
    process.env.CLAUDE_CONFIG_DIR = path.join(work, "claude-home-sk");
    fs.rmSync(process.env.CLAUDE_CONFIG_DIR, { recursive: true, force: true });
    try { return run("sk", "sk-skills-agents.cjs", { extra: E }); } finally { delete process.env.CLAUDE_CONFIG_DIR; }
  }],
  ["tx", () => run("tx", "tx-transcript.cjs", { extra: E })],
  ["dp", () => run("dp", "dp-diff-pane.cjs", { extra: E })],
  ["fi", () => {
    const a = run("fi", "fi-find.cjs", { phase: "1", extra: E });
    if (!a.ok) return a;
    const seed = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/seed-conversation.mjs"), "--user-data", path.join(work, "profiles", "fi"), "--messages", "200"], { encoding: "utf8" });
    if (seed.status !== 0) return { name: "fi", ok: false, fails: [seed.stderr], out: seed.stdout };
    return run("fi", "fi-find.cjs", { phase: "2", extra: E, fresh: false });
  }],
  ["lm", () => {
    const a = run("lm", "lm-limits.cjs", { phase: "1", extra: E });
    if (!a.ok) return a;
    const seed = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/seed-limits.mjs"), "--user-data", path.join(work, "profiles", "lm")], { encoding: "utf8" });
    if (seed.status !== 0) return { name: "lm", ok: false, fails: [seed.stderr], out: seed.stdout };
    return run("lm", "lm-limits.cjs", { phase: "2", extra: E, fresh: false });
  }],
  ["ie", () => run("ie", "ie-idle-engines.cjs", { extra: E, env: { FLUXGATE_WORKBENCH_IDLE_ENGINE_MS: "30000" } })],
  ["mc", () => run("mc", "mc-mcp-session.cjs", { extra: E })],
  ["mo", () => run("mo", "mo-mcp-signin.cjs", { extra: E })],
  // What an approval of an extension shows: variables, a taken name, what changed; a sign-in cancelled while it starts.
  ["ea", () => run("ea", "ea-extension-approvals.cjs", { extra: E })],
  ["mm", () => run("mm", "mm-model-menu.cjs", { extra: [...E, "--gateway-mode", "models=many"] })],
  // The context panel: what fills it, the threshold, and the engine compacting by itself once that is reached.
  ["ct", () => run("ct", "ct-context-panel.cjs", { extra: [...E, "--gateway-mode", "models=many"] })],
  // Panels of a project session, with a fake gh; the second start finds them again.
  ["pn", () => {
    const opts = { extra: [...E, "--gateway-port", "47993"], env: fakeGh(path.join(work, "gh-pn")) };
    const a = run("pn", "pn-panes.cjs", { ...opts, phase: "1" });
    return a.ok ? run("pn", "pn-panes.cjs", { ...opts, phase: "2", fresh: false }) : a;
  }],
  ["ps", () => run("ps", "ps-page-approvals.cjs", { extra: E })],
  // The card of a website Claude opened; the second start finds it again.
  ["wc", () => {
    const opts = { extra: [...E, "--gateway-port", "47998"] };
    const a = run("wc", "wc-web-card.cjs", { ...opts, phase: "1" });
    return a.ok ? run("wc", "wc-web-card.cjs", { ...opts, phase: "2", fresh: false }) : a;
  }],
  ["ca", () => run("ca", "ca-computer-apps.cjs", { extra: E })],
  ["cu", () => run("cu", "cu-computer-switch.cjs", { extra: E })],
  ["cx", () => run("cx", "cx-extension-sites.cjs", { extra: E })],
  ["ws", () => run("ws", "ws-web-search.cjs", { extra: E })],
  ["bt", () => run("bt", "bt-browser-tools.cjs", { extra: E })],
  ["bf", () => run("bf", "bf-browser-files.cjs", { extra: E })],
  ["ax", () => run("ax", "ax-accessibility.cjs", { extra: E })],
  ["ph", () => run("ph", "ph-hidden-page.cjs", { extra: E })],
  // The terminal sessions of a scratch home folder, never the real one.
  ["se", () => run("se", "se-sessions.cjs", { extra: E, env: { CLAUDE_CONFIG_DIR: path.join(work, "profiles", "se-cli") } })],
  ["sc", () => run("sc", "sc-schedules.cjs", { extra: E })],
  // The conversation at its end after many turns; many terminals with much output.
  ["ec", () => run("ec", "ec-end-of-conversation.cjs", { extra: E })],
  ["mt", () => run("mt", "mt-many-terminals.cjs", { extra: E, env: fakePty(path.join(work, "pty-mt")) })],
  // What the user sees at 1400, 1100 and 900 px in both languages.
  ["lk", () => run("lk", "lk-look.cjs", { extra: E })],
  // Everything that asks for a permission, at 1440, 1100 and 900 px in both languages.
  ["pk", () => run("pk", "pk-permission-look.cjs", { extra: E })],
  // The first start behind a company certificate: a server on this computer whose certificate nobody signed.
  ["tc", () => {
    const dir = path.join(work, "tc-cert"), openssl = path.join(path.dirname(gitBash()), "..", "mingw64", "bin", "openssl.exe");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "c.cnf"), "[req]\ndistinguished_name=dn\nprompt=no\nx509_extensions=leaf\n[dn]\nCN=127.0.0.1\n[leaf]\nsubjectAltName=IP:127.0.0.1\n");
    const made = spawnSync(openssl, ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "key.pem", "-out", "cert.pem", "-config", "c.cnf"], { cwd: dir, encoding: "utf8", windowsHide: true });
    if (made.status !== 0) return { name: "tc", ok: false, fails: [`openssl: ${made.error ?? made.stderr}`], out: "" };
    const env = { FLUXGATE_SITE_ORIGIN: "https://127.0.0.1:47996", FLUXGATE_UI_CERT: dir };
    const a = run("tc", "tc-first-certificate.cjs", { phase: "1", env });
    return a.ok ? run("tc", "tc-first-certificate.cjs", { phase: "2", env, fresh: false }) : a;
  }],
  // Small windows with long texts, where the keyboard is after something closed, contrast.
  ["nl", () => run("nl", "nl-narrow-look.cjs", { extra: [...E, "--gateway-mode", "models=many"] })],
  // Text typed into dialogs, requests that fail, names and dates.
  ["dl", () => run("dl", "dl-dialogs.cjs", { extra: E })],
  // Every button of the main screens is clicked (every-button.cjs); long, one run per part and window size.
  ...Object.entries(EVERY_BUTTON).flatMap(([part, n]) => Array.from({ length: n }, (_, i) => `${part}${i + 1}`)).flatMap((part) => (part.startsWith("narrow") ? ["760x700"] : ["1440x900", "900x640"]).map((size) => [`eb-${part}-${size.split("x")[0]}`, () => {
    const name = `eb-${part}-${size.split("x")[0]}`, home = path.join(work, "claude-home-eb");
    fs.mkdirSync(home, { recursive: true });
    return run(name, "bt-every-button.cjs", { phase: `${part}-${size}`, extra: ["--timeout", /^(session|narrow)/.test(part) ? "1500" : "850", ...(part.startsWith("welcome") ? G : E)], env: { FLUXGATE_UI_SERVE_HTTPS: "1", ...fakePty(path.join(work, "pty-eb")), ...fakeGh(path.join(work, "gh-eb")), CLAUDE_CONFIG_DIR: home, FLUXGATE_WORKBENCH_GIT_BASH_PATH: gitBash() } });
  }])),
  // The same for everything outside the session; only when named (PARTS in the scenario).
  ...["set1", "set2", "set3", "set4", "set5", "set6", "set7", "mcp", "skills", "plugins", "menu", "frame", "sched", "sched2", "proj", "lead", "side", "side2", "archive", "keys", "nokey", "empty", "nonet", "refused"].flatMap((part) => ["1440x900", "900x640"].map((size) => [`bs-${part}-${size.split("x")[0]}`, () => {
    const name = `bs-${part}-${size.split("x")[0]}`, home = path.join(work, "claude-home-bs"), appData = path.join(work, "appdata-bs");
    for (const d of [home, appData]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
    return run(name, "bs-settings-buttons.cjs", { phase: `${part}-${size}`, extra: ["--timeout", "880", ...(["keys", "nokey", "empty"].includes(part) ? G : E)], env: { ...fakePty(path.join(work, "pty-bs")), ...fakeGh(path.join(work, "gh-bs")), CLAUDE_CONFIG_DIR: home, APPDATA: appData, FLUXGATE_WORKBENCH_GIT_BASH_PATH: gitBash() } });
  }])),
  // The first page of a new customer: chat, the switch, the examples, only controls that work.
  ["fp", () => run("fp", "fp-first-page.cjs", { extra: E })],
  // Without a folder, with little or no balance, without a connection, without access, signed out: what is shown and its buttons.
  ["fb", () => run("fb", "fb-first-steps.cjs", { extra: ["--timeout", "850", ...E] })],
  ["rq", () => {
    const a = run("rq", "rq-resume-after-quit.cjs", { phase: "1", extra: [...E, "--gateway-mode", "messages=slow 60"] });
    return a.ok ? run("rq", "rq-resume-after-quit.cjs", { phase: "2", extra: E, fresh: false }) : a;
  }]
];
const unknown = only?.filter((name) => !plan.some(([known]) => known === name)) ?? [];
if (unknown.length) { console.error(`no such scenario: ${unknown.join(", ")}`); process.exit(2); }
fs.mkdirSync(work, { recursive: true });
let bad = 0;
for (const [name, fn] of plan) {
  if (only ? !only.includes(name) : /^(eb|bs)-/.test(name)) continue; // eb-*, bs-*: hours, only when named
  const t0 = Date.now();
  const r = await fn();
  if (!r.ok) bad++;
  console.log(`${r.ok ? "PASS" : "FAIL"} ${name} (${Math.round((Date.now() - t0) / 1000)} s)${r.note ? ` ${r.note}` : ""}${[...r.fails, ...(r.allowed ?? [])].map((l) => `\n  ${l}`).join("")}`);
}
console.log(bad ? `${bad} scenario(s) failed; logs under ${work}/profiles/*-run` : `all scenarios passed; logs under ${work}/profiles/*-run`);
process.exit(bad ? 1 : 0);
