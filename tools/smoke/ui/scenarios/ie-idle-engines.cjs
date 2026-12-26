// Engines of sessions nobody uses end (backend: idle-engines.ts). Ten sessions have worked; one stays on screen. The
// numbers are the memory of the engine processes before and after. The waiting time is shortened by all.mjs.
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { goTo, gw, gwRequests, loginFromWelcome, send, skipTour } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");
const COUNT = 10;

/** Engine processes below this app: [count, private MB together]. */
function engines() {
  const script = `$all = Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,PrivatePageCount; $kids = @{}; foreach ($p in $all) { if (-not $kids[[int]$p.ParentProcessId]) { $kids[[int]$p.ParentProcessId] = @() }; $kids[[int]$p.ParentProcessId] += $p }; $q = New-Object System.Collections.Queue; $q.Enqueue(${process.pid}); $n = 0; $mb = 0; while ($q.Count) { foreach ($k in $kids[[int]$q.Dequeue()]) { $q.Enqueue([int]$k.ProcessId); if ($k.Name -eq 'claude.exe') { $n++; $mb += $k.PrivatePageCount / 1MB } } }; "$n $([math]::Round($mb))"`;
  return execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", windowsHide: true }).trim().split(" ").map(Number);
}

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  const { projectId, sessionId } = await projectSession(ui, path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects", "many"), { "a.txt": "a" }, "default");
  const sessions = async () => (await ui.api("/api/v1/workbench/sessions")).body.data;
  const ids = [sessionId];
  await send(ui, "remember the word heron");
  for (let i = 1; i < COUNT; i++) {
    const { sessionId: id } = await command(ui, "session.create", { projectId, title: `Session ${i}`, permissionMode: "default", worktree: { mode: "project_dir" } });
    ids.push(id);
    await command(ui, "message.send", { sessionId: id, text: "hello" });
  }
  for (let i = 0; i < 120 && (await sessions()).filter((s) => ids.includes(s.id) && s.live.engineAlive && s.live.state === "idle").length < COUNT; i++) await ui.sleep(300);
  const last = ids.at(-1);
  await goTo(ui, `/workbench/${last}`);
  const before = engines();
  ui.check("every session that worked has an engine", before[0] === COUNT, { engines: before[0], MB: before[1] });
  let alive;
  for (let i = 0; i < 150; i++) {
    alive = (await sessions()).filter((s) => ids.includes(s.id) && s.live.engineAlive).map((s) => s.id);
    if (alive.length === 1) break;
    await ui.sleep(1000);
  }
  await ui.sleep(5000);
  const after = engines();
  ui.check("only the session on screen keeps its engine", alive.join() === last && after[0] === 1, { engines: after[0], MB: after[1] });
  ui.check("the others look as before", (await sessions()).every((s) => s.live.state === "idle" && !s.lastErrorCode));

  await gw({ find: "remember the word heron" });
  await goTo(ui, `/workbench/${sessionId}`);
  await ui.sleep(1500);
  const start = Date.now(), seen = (await gwRequests()).length;
  await send(ui, "which word?");
  let request;
  for (let i = 0; i < 100 && !request; i++) { request = (await gwRequests()).slice(seen).find((r) => r.kind === "main"); await ui.sleep(100); }
  ui.check("the next message goes on with the whole conversation", request?.found === true, { ...request, msToRequest: Date.now() - start });
};
