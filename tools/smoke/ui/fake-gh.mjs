// A stand-in for the GitHub CLI: `gh.exe` in <dir>, to be put first on PATH. It answers from <dir>/state.json and
// writes each call to <dir>/calls.log; it never touches the network. Windows starts only real programs by name, so a
// few lines of C# (compiler of the .NET Framework, part of Windows) start gh.cjs with node.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const LAUNCHER = `using System; using System.Diagnostics; using System.IO;
static class Gh { static int Main() {
  string dir = AppDomain.CurrentDomain.BaseDirectory, line = Environment.CommandLine;
  int end = line.StartsWith("\\"") ? line.IndexOf('"', 1) + 1 : (line + " ").IndexOf(' ');
  var info = new ProcessStartInfo(File.ReadAllText(Path.Combine(dir, "node.txt")).Trim(), "\\"" + Path.Combine(dir, "gh.cjs") + "\\" " + line.Substring(end)) { UseShellExecute = false };
  using (var p = Process.Start(info)) { p.WaitForExit(); return p.ExitCode; }
} }`;

const GH = `const fs = require("node:fs"), path = require("node:path");
const args = process.argv.slice(2), file = path.join(__dirname, "state.json");
fs.appendFileSync(path.join(__dirname, "calls.log"), JSON.stringify(args) + "\\n");
const state = JSON.parse(fs.readFileSync(file, "utf8")), out = (v) => process.stdout.write(typeof v === "string" ? v : JSON.stringify(v));
const save = (patch) => fs.writeFileSync(file, JSON.stringify({ ...state, ...patch }));
const cmd = args.slice(0, 2).join(" ");
if (args[0] === "--version") out("gh version 2.92.0 (fake)\\n");
else if (cmd === "auth status") out("Logged in to github.com\\n");
else if (cmd === "api user") out("me\\n");
else if (args[0] === "api") out("");
else if (cmd === "repo view") out({ url: "https://github.com/acme/shop", defaultBranchRef: { name: "main" } });
else if (cmd === "pr create") { save({ created: true }); out(state.pr.url + "\\n"); }
else if (cmd === "pr checks") out(state.checks);
else if (cmd === "pr merge") save({ pr: { ...state.pr, autoMergeRequest: args.includes("--disable-auto") ? null : { mergeMethod: "SQUASH" } } });
else if (cmd === "issue list") out([
  { number: 12, title: "Cards overlap", url: "https://github.com/acme/shop/issues/12", body: "On small screens." },
  { number: 15, title: "Wrong total", url: "https://github.com/acme/shop/issues/15", body: "The total leaves out the tax." }
]);
else if (cmd === "pr view") out(args.includes("reviews") ? { reviews: [] } : state.pr);
else { process.stderr.write("fake gh: unknown command"); process.exit(1); }
`;

/** Returns the environment for the run. */
export function fakeGh(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "gh.cjs"), GH);
  fs.writeFileSync(path.join(dir, "node.txt"), process.execPath);
  fs.writeFileSync(path.join(dir, "calls.log"), "");
  fs.writeFileSync(path.join(dir, "state.json"), JSON.stringify({
    pr: { url: "https://github.com/acme/shop/pull/7", number: 7, title: "Add order cards", state: "OPEN", headRefName: "feat/cards", baseRefName: "main", isDraft: false, autoMergeRequest: null, author: { login: "me" } },
    checks: [{ name: "ci", bucket: "pass", state: "SUCCESS", link: "https://github.com/acme/shop/actions/runs/1/job/2" }]
  }));
  if (process.platform !== "win32") fs.writeFileSync(path.join(dir, "gh"), `#!/bin/sh\nexec "${process.execPath}" "${path.join(dir, "gh.cjs")}" "$@"\n`, { mode: 0o755 });
  else fs.writeFileSync(path.join(dir, "gh.cs"), LAUNCHER), execFileSync(path.join(process.env.windir, "Microsoft.NET/Framework64/v4.0.30319/csc.exe"), ["/nologo", `/out:${path.join(dir, "gh.exe")}`, path.join(dir, "gh.cs")], { windowsHide: true });
  const env = { ...process.env, FLUXGATE_UI_FAKE_GH: dir };
  const name = Object.keys(env).find((k) => k.toUpperCase() === "PATH") ?? "PATH";
  env[name] = `${dir}${path.delimiter}${env[name]}`;
  if (process.platform !== "win32") {
    // The app asks the login shell for its PATH, and that shell puts the folder of a real gh in front again.
    for (const file of [".zprofile", ".zshrc"]) fs.writeFileSync(path.join(dir, file), `export PATH="${dir}:$PATH"\n`);
    Object.assign(env, { SHELL: "/bin/zsh", ZDOTDIR: dir });
  }
  return env;
}
