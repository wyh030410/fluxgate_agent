// A session in a project folder with a git repository, made through the app's own commands.
const { execFileSync } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { goTo } = require("./lib.cjs");

async function command(ui, type, fields) {
  const r = await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, clientId: "ui-scenario", clientKind: "desktop", type, commandId: randomUUID(), ...fields }) });
  if (!r.body?.ok) throw new Error(`${type}: ${JSON.stringify(r.body)}`);
  return r.body.data ?? r.body;
}
/** `files`: name → text, committed on `main`; the branch `feat/cards` is checked out. */
async function projectSession(ui, dir, files, permissionMode = "acceptEdits") {
  fs.rmSync(dir, { recursive: true, force: true });
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args], { cwd: dir, windowsHide: true, stdio: "pipe" });
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-q", "-m", "first");
  git("checkout", "-q", "-b", "feat/cards");
  ui.pickFolder(dir);
  const picked = await ui.js("window.studioDesktop.workbench.pickFolder()");
  if (!picked?.folderHandle) throw new Error(`folder: ${JSON.stringify(picked)}`);
  const project = await command(ui, "project.create", { folderHandle: picked.folderHandle, title: "shop" });
  const projectId = project.projectId ?? project.project?.id ?? project.id;
  const session = await command(ui, "session.create", { projectId, permissionMode, title: "Order cards", worktree: { mode: "project_dir" } });
  const sessionId = session.sessionId ?? session.session?.id ?? session.id;
  await goTo(ui, `/workbench/${sessionId}`);
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 20000 });
  await ui.sleep(800);
  return { projectId, sessionId };
}
/** The model calls one tool. */
const toolMode = (name, input) => ({ messages: `tool ${name} ${JSON.stringify(input)}` });
const PREVIEW = "mcp__fluxgate_preview__";
module.exports = { PREVIEW, command, projectSession, toolMode };
