// Scheduled tasks: the form opened from the sidebar needs a folder and builds the time from pickers, "Run now" starts a
// session in that folder, the history explains itself, deleting archives; the model creates a task after a question.
const fs = require("node:fs");
const path = require("node:path");
const { chooseNoFolder, firstTurn, gw, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
module.exports = async (ui) => {
  const out = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, shot = async (name) => { for (let i = 0; i < 2; i++) await ui.screenshot(path.join(out, name)), await ui.sleep(250); };
  const folder = path.join(path.dirname(process.env.FLUXGATE_STUDIO_USER_DATA), "sc-shop");
  fs.mkdirSync(folder, { recursive: true });
  const schedules = async () => (await ui.api("/api/v1/workbench/schedules")).body.data;
  const list = async (query = "") => (await ui.api(`/api/v1/workbench/sessions${query}`)).body.data;
  const items = (data) => Array.isArray(data) ? data : data.schedules ?? data.items ?? [];
  const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
  const problem = () => ui.js(`document.querySelector('${T("sched-problem")}')?.innerText.trim() ?? null`);
  const fill = async (id, text) => { await ui.click(T(id)); await ui.js(`document.querySelector('${T(id)}').select?.()`); await ui.type(text); };

  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  await ui.click(T("workbench-sidebar-schedules"));
  await ui.waitFor(seen("[data-schedules-dialog]"), { timeout: 10000 });
  await ui.js(`[...document.querySelectorAll("[data-schedules-dialog] button")].find((b) => b.textContent.trim() === "新建任务").setAttribute("data-t", "new")`);
  await ui.click('[data-t="new"]');
  await ui.waitFor(seen(T("sched-form")));
  await fill("sched-name", "Morning check");
  await fill("sched-description", "what changed since yesterday");
  await fill("sched-task", "look at the open changes");
  await shot("sc-form.png");
  const save = async () => { await ui.js(`document.querySelector('${T("sched-save")}').scrollIntoView({ block: "nearest" })`); await ui.sleep(400); await ui.click(T("sched-save")); await ui.sleep(500); };
  await save();
  ui.check("without a folder the form says so and saves nothing", (await problem())?.includes("请选择任务运行的文件夹") && !items(await schedules()).length, await problem());
  await shot("sc-form-problem.png");

  ui.pick.path = folder;
  await ui.js(`document.querySelector('${T("sched-folder")}').scrollIntoView({ block: "center" })`);
  await ui.sleep(400);
  await ui.click(T("sched-folder"));
  await ui.sleep(300);
  await shot("sc-folder-menu.png");
  await ui.click(T("sched-folder-other"));
  await ui.waitFor(`document.querySelector('${T("sched-folder")}').innerText.includes("sc-shop")`, { timeout: 10000 });
  // Weekly shows the day, weekdays only the time.
  await ui.click(T("sched-kind"));
  await ui.click(T("sched-kind-weekly"));
  await ui.waitFor(seen(T("sched-day")));
  await ui.sleep(900);
  await shot("sc-weekly.png");
  await ui.click(T("sched-kind"));
  await ui.click(T("sched-kind-daily"));
  await ui.waitFor(`document.querySelectorAll(".sched-preview-list li").length === 3`, { timeout: 10000 });
  ui.check("the next runs are at 9 in the zone of this computer", await ui.js(`document.querySelector('${T("sched-timezone")}').value === Intl.DateTimeFormat().resolvedOptions().timeZone && [...document.querySelectorAll(".sched-preview-list li")].every((li) => li.textContent.includes("09:00"))`), await ui.js(`document.querySelector(".sched-preview").innerText`));
  await ui.js(`document.querySelector('${T("sched-save")}').scrollIntoView()`);
  await ui.sleep(300);
  await shot("sc-form-filled.png");
  await save();
  await ui.waitFor(`!${seen(T("sched-form"))}`, { timeout: 10000 });
  const [task] = items(await schedules());
  ui.check("the daily task is saved with its folder", task?.kind === "daily" && task.cronExpr === "0 9 * * *" && task.description === "what changed since yesterday" && !!task.projectId && task.worktree === false, task);
  await ui.sleep(400);
  await shot("sc-list.png");

  await gw({ messages: "slow 12" });
  const run = '[data-schedules-dialog] [aria-label="立即执行"]';
  await ui.click(run);
  let session;
  for (let i = 0; i < 40 && !session; i++) { session = (await list()).find((s) => s.title === "Morning check"); await ui.sleep(300); }
  ui.check("Run now starts a session in that folder", !!session && same(session.cwd, folder) && !session.worktreePath, session?.cwd);
  await ui.sleep(800);
  await ui.click(run);
  await ui.sleep(800);
  await ui.click(".sched-row-info");
  await ui.waitFor(`document.querySelector(".run-history")?.innerText.includes("已跳过")`, { timeout: 10000 }).catch(() => {});
  await ui.sleep(400);
  await shot("sc-history.png");
  const running = await ui.js(`document.querySelector(".run-history")?.innerText.includes("运行中")`);
  const history = await ui.js(`document.querySelector(".run-history")?.innerText`);
  ui.check("a skipped run says why, in words", history?.includes("上一次运行还没有结束"), history);
  for (let i = 0; i < 80 && (await ui.api(`/api/v1/workbench/sessions/${session.id}`)).body.data.live.state !== "idle"; i++) await ui.sleep(500);
  await gw({ messages: "ok" });
  ui.check("the open history follows when the run ends", running && await ui.waitFor(`!document.querySelector(".run-history").innerText.includes("运行中")`, { timeout: 10000 }).catch(() => false));
  await ui.click(T(`sched-delete-${task.id}`));
  await ui.waitFor(seen(T("sched-delete-confirm-dialog")));
  await ui.sleep(300);
  await shot("sc-delete.png");
  await ui.js(`[...document.querySelectorAll('${T("sched-delete-confirm-dialog")} button')].find((b) => b.textContent.trim() === "删除").setAttribute("data-t", "delete")`);
  await ui.click('[data-t="delete"]');
  let archived;
  for (let i = 0; i < 40 && !archived; i++) { archived = (await list("?archived=1")).find((s) => s.id === session.id); await ui.sleep(300); }
  ui.check("deleting the task moves its session to the archive", !!archived);
  await ui.press("Escape");
  await ui.sleep(500);

  // The model's own tools: a change is asked about, looking is not.
  const input = { name: "Tests", prompt: "run the tests", kind: "cron", schedule: "0 9 * * 1-5" };
  await ui.click(T("workbench-sidebar-new"));
  await chooseNoFolder(ui).catch(() => {});
  ui.pick.path = null;
  await gw({ messages: `tool mcp__fluxgate_schedules__create_scheduled_task ${JSON.stringify(input)}` });
  await send(ui, "run the tests every weekday at nine");
  const asked = await ui.waitFor(seen(T("workbench-approval-always-more")), { timeout: 60000 }).catch(() => false);
  await ui.sleep(700);
  await shot("sc-tool-question.png");
  ui.check("creating a task from the chat asks first", asked && !items(await schedules()).some((s) => s.name === "Tests"));
  await gw({ messages: "ok" });
  await ui.click(T("workbench-approval-always-more"));
  await ui.waitFor(`[...document.querySelectorAll('[role="menuitem"]')].some((e) => e.innerText.includes("允许一次"))`, { timeout: 5000 });
  await ui.js(`[...document.querySelectorAll('[role="menuitem"]')].find((e) => e.innerText.includes("允许一次")).setAttribute("data-t", "once")`);
  await ui.click('[data-t="once"]');
  await ui.waitFor(`[...document.querySelectorAll(".wb-md")].some((e) => e.innerText.includes("MOCK-REPLY"))`, { timeout: 40000 }).catch(() => {});
  const made = items(await schedules()).find((s) => s.name === "Tests");
  ui.check("allowed, the task exists", made?.cronExpr === "0 9 * * 1-5" && made.task === "run the tests", made);
};
