// Two groups of panels: a tab is dragged to the lower half, both panels stay usable, the divider moves, the arrangement
// comes back, also at 900 px; the checks of a pull request; the switch that keeps the computer awake for schedules.
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, laidOut, loginFromWelcome, openPanel, seen, send, skipTour } = require("./lib.cjs");
const { command, projectSession, toolMode } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const GH = process.env.FLUXGATE_UI_FAKE_GH;
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const text = (selector) => ui.js(`document.querySelector(${JSON.stringify(selector)})?.innerText.replace(/\\s+/g, " ").trim() ?? null`);
  const wait = (expression, timeout = 15000) => ui.waitFor(expression, { timeout, every: 200 }).catch(() => false);
  const wc = ui.win().webContents, mouse = (type, p, extra = {}) => wc.sendInputEvent({ type, x: Math.round(p.x), y: Math.round(p.y), button: "left", clickCount: 1, ...extra });
  const drag = async (from, to, during) => {
    mouse("mouseMove", from); mouse("mouseDown", from);
    for (let i = 1; i <= 8; i++) { mouse("mouseMove", { x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); }
    await during?.();
    mouse("mouseUp", to);
    await ui.sleep(500);
  };
  const middle = async (selector) => { const r = await ui.js(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, width: r.width }; })()`); return r; };
  const tab = (panel) => `[data-panel-tab="${panel}"]`;
  const body = (panel) => `[data-panel-instance$=":${panel}"]`;

  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "orders.js": "export const orders = [];\n" });
  await gw(toolMode("Write", { file_path: path.join(RUN, "shop", "cards.js"), content: "export const card = (o) => o.id;\n" }));
  await send(ui, "make the cards");
  await wait(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
  await gw({ messages: "ok" });
  await skipTour(ui);
  const open = async (panel) => { await openPanel(ui, panel); await wait(seen(tab(panel)), 8000); };
  await open("diff");
  await open("terminal");
  if (!(await ui.js(seen(tab("terminal"))))) throw new Error("the terminal did not open");
  await wait(seen(T("workbench-terminal-pane")), 15000);
  await ui.sleep(1500);
  await ui.js(`document.querySelector('${body("terminal")} [data-testid="workbench-terminal-pane"]').__mark = "same"`);
  ui.check("one group shows one panel", !(await ui.js(seen(body("diff")))) && await ui.js(seen(body("terminal"))));

  const area = await middle("[data-panel-area]");
  await drag(await middle(tab("terminal")), { x: area.x, y: area.bottom - 60 }, async () => {
    ui.check("while dragging the lower half is marked", await wait(seen('[data-panel-drop-zone="bottom"]'), 3000));
    await shot("sp-1-drag.png");
  });
  const both = async () => (await ui.js(seen(body("diff")))) && (await ui.js(seen(body("terminal"))));
  ui.check("both panels are visible", await both() && await ui.js(seen("[data-panel-group='0:1'] [data-panel-tab='terminal']")));
  ui.check("the terminal was not started again", (await ui.js(`document.querySelector('${body("terminal")} [data-testid="workbench-terminal-pane"]').__mark`)) === "same");
  await ui.sleep(700);
  await shot("sp-2-split.png");
  const [d, t] = [await middle(body("diff")), await middle(body("terminal"))];
  ui.check("one above the other, of the same width", d.bottom <= t.top && Math.abs(d.width - t.width) < 2 && Math.abs(d.height - t.height) < 60, { d, t });

  const line = await middle("[data-panel-split]");
  await drag(line, { x: line.x, y: line.y - 120 });
  const moved = await middle(body("diff"));
  ui.check("the divider changes the heights", Math.abs(d.height - moved.height - 120) < 8, { before: d.height, after: moved.height });
  await ui.click(`${body("terminal")} [data-testid="workbench-terminal-pane"]`);
  await ui.sleep(300);
  ui.check("the panel in use is the active one", (await ui.js(`document.querySelector("[data-panel-tab][data-pane-heading]").dataset.panelTab`)) === "terminal");

  // 900 px: the panels lie over the conversation, with both groups.
  const [w, h] = ui.win().getContentSize();
  ui.win().setContentSize(900, h);
  await ui.sleep(200);
  await laidOut(ui);
  await ui.sleep(700);
  if (!(await both())) { await openPanel(ui, "terminal"); await ui.sleep(700); }
  await shot("sp-3-900.png");
  const pane = await ui.js(seen("[data-panel-area]")) ? await middle("[data-panel-area]") : null;
  ui.check("both groups fit at 900 px", !!pane && await both() && pane.right <= 900.5 && pane.left >= 0 && (await middle(body("terminal"))).height > 80, pane);
  ui.win().setContentSize(w, h);
  await ui.sleep(900);

  // After a new start of the page
  await ui.js("setTimeout(() => location.reload(), 50) && true");
  await ui.sleep(2500);
  await ui.waitFor(seen(T("workbench-composer-input")), { timeout: 30000 });
  await wait(seen("[data-panel-group='0:1']"));
  if (!(await ui.js(seen("[data-panel-area]")))) await goTo(ui, `/workbench/${sessionId}`);
  await ui.sleep(1000);
  ui.check("the arrangement is kept", await both() && Math.abs((await middle(body("diff"))).height - moved.height) < 8, await ui.js(`localStorage.getItem("fluxgate-agent:workbench-panes")`));

  // Keyboard, and closing gives the space back
  await ui.js(`document.querySelector('${tab("terminal")}').focus()`);
  await ui.press("Up", { modifiers: ["alt"] });
  ui.check("Alt+Up joins the groups", await wait(`!document.querySelector("[data-panel-group='0:1']") && document.activeElement?.dataset.panelTab === "terminal"`, 4000));
  await ui.press("Down", { modifiers: ["alt"] });
  ui.check("Alt+Down parts them", await wait(seen("[data-panel-group='0:1']"), 4000));
  await ui.click("[data-panel-group='0:1'] .wb-tabs__close");
  ui.check("closing the lower group gives its space back", await wait(`!document.querySelector("[data-panel-group='0:1']")`, 5000) && (await middle(body("diff"))).height > d.height * 1.7, await middle(body("diff")));
  await shot("sp-4-closed.png");

  // Checks of a pull request
  fs.writeFileSync(path.join(GH, "state.json"), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(GH, "state.json"), "utf8")), checks: [
    { name: "build", bucket: "pass", state: "SUCCESS", link: "https://github.com/acme/shop/actions/runs/1/job/2" },
    { name: "unit tests (windows)", bucket: "fail", state: "FAILURE", link: "https://github.com/acme/shop/actions/runs/1/job/3" }
  ] }));
  await gw(toolMode("PowerShell", { command: "gh pr create --title 'Add order cards' --body ''", description: "Open the pull request" }));
  await send(ui, "open a pull request");
  await ui.click(`${T("workbench-approval-allow-once")}, ${T("workbench-approval-always-allow")}`, { timeout: 20000 });
  await ui.click(T("workbench-approval-confirm-accept"), { timeout: 3000 }).catch(() => {});
  if (!(await wait(seen("[data-pr-checks-toggle]"), 8000))) { await ui.click("[data-panels-hide]").catch(() => {}); }
  await wait(seen("[data-pr-checks-toggle]"), 30000);
  await gw({ messages: "ok" });
  ui.check("the card counts the checks and the failed ones", /2 项检查.*1 项未通过/.test(await text("[data-pr-checks-toggle]") ?? ""), await text("[data-pr-checks-toggle]"));
  await ui.click("[data-pr-checks-toggle]");
  const rows = await ui.js(`[...document.querySelectorAll("[data-pr-check]")].map((e) => [e.dataset.prCheck, e.querySelector("a")?.innerText.trim(), e.querySelector("a")?.href])`);
  ui.check("the list names the failing one first, with its link", rows[0]?.[0] === "failed" && rows[0][1] === "unit tests (windows)" && rows[0][2].endsWith("/job/3") && rows[1]?.[0] === "success", rows);
  await shot("sp-5-checks.png");

  // Awake for schedules
  const awake = async () => (await ui.api("/api/v1/workbench/settings-behaviors/keep-awake?wait=0")).body.data;
  const session = (await ui.api(`/api/v1/workbench/sessions/${sessionId}`)).body.data, projectId = (session.session ?? session).projectId;
  const made = await ui.api("/api/v1/workbench/schedules", { method: "POST", body: JSON.stringify({ name: "Nightly", description: "", task: "look", kind: "daily", scheduleSpec: "0 3", timezone: "UTC", projectId, permissionMode: "default", worktree: false }) });
  ui.check("a schedule alone does not keep the computer awake", made.status < 300 && !(await awake()).hold, [made.body, await awake()]);
  await ui.click(T("workbench-sidebar-schedules"));
  await wait(seen(T("sched-keep-awake")));
  ui.check("the switch in the schedules is off", (await ui.js(`document.querySelector('${T("sched-keep-awake")}').getAttribute("aria-checked")`)) === "false");
  await ui.click(T("sched-keep-awake"));
  await wait(`document.querySelector('${T("sched-keep-awake")}').getAttribute("aria-checked") === "true"`, 5000);
  await ui.sleep(500);
  const held = await awake();
  ui.check("with it on the schedule keeps it awake", held.hold === true && held.reason === "schedule", held);
  await shot("sp-6-schedules.png");
};
