// The panels of a project session: changes card with branch, plan panel with comments, pull request opened in the
// chat (fake gh), and after a new start the same panels and a pull request that is still followed.
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, loginFromWelcome, seen, send, splashGone } = require("./lib.cjs");
const { command, projectSession, toolMode } = require("./project.cjs");

const PLAN = "# Order cards\n\nShow each order as a card.\n\n1. Read `orders.js`\n2. Add a card for each order\n3. Test with an empty list\n\n```js\nrender(orders);\n```\n";
const GH = process.env.FLUXGATE_UI_FAKE_GH;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, note = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "pn-session.txt");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const text = (selector) => ui.js(`document.querySelector(${JSON.stringify(selector)})?.innerText.replace(/\\s+/g, " ").trim() ?? null`);
  const calls = () => fs.readFileSync(path.join(GH, "calls.log"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const state = (patch) => { const f = path.join(GH, "state.json"); fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, "utf8")), ...patch })); };
  const activeTab = () => ui.js(`document.querySelector('[data-panel-tab][data-pane-heading]')?.dataset.panelTab ?? null`);

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await splashGone(ui);
    const [id, origin] = fs.readFileSync(note, "utf8").split(" ");
    // The panels are kept with the address of the app; another run that took its port makes this check meaningless.
    if (await ui.js("location.origin") !== origin) throw new Error("another program took the port of the first start: run again");
    // The checks failed while the app was closed; nobody has opened the session yet.
    for (let i = 0; i < 60 && !calls().some((c) => c[1] === "checks"); i++) await ui.sleep(500);
    ui.check("the pull request is followed again without opening the session", calls().some((c) => c[1] === "checks" && c[2].endsWith("/pull/7")), calls());
    await goTo(ui, `/workbench/${id}`);
    ui.check("the panels are back", await ui.waitFor(`document.querySelectorAll('[data-panel-tab]').length === 2`, { timeout: 20000 }).catch(() => false), await ui.js(`[...document.querySelectorAll('[data-panel-tab]')].map((e) => e.dataset.panelTab)`));
    ui.check("with the plan in front", (await activeTab()) === "plan" && await ui.js(seen('[data-testid="workbench-plan-pane"]')), await activeTab());
    ui.check("failed checks are shown", await ui.waitFor(`document.querySelector('.pr-ci-badge')?.className.includes('ci--failed')`, { timeout: 15000 }).catch(() => false), await text('[data-detail-section="pull-request"]'));
    await ui.sleep(800);
    await shot("pn-6-restart.png");
    await command(ui, "settings.set", { scope: "account", key: "pr.autoArchive", value: true });
    const users = () => ui.js(`document.body.innerText.split("MOCK-REPLY").length`), before = await users();
    await ui.click("[data-details-toggle]");
    await ui.sleep(500);
    await ui.click('[id^="pr-autofix"]');
    ui.check("automatic repair turns on", await ui.waitFor(`document.querySelector('[id^="pr-autofix"]')?.getAttribute("aria-checked") === "true"`, { timeout: 8000 }).catch(() => false));
    await ui.sleep(500);
    await ui.click(".pr-ci-refresh").catch(() => {});
    for (let i = 0; i < 60 && (await users()) === before; i++) await ui.sleep(500);
    const events = JSON.stringify((await ui.api(`/api/v1/workbench/sessions/${id}/events?limit=500`)).body?.data?.events.filter((e) => e.kind === "message.user").at(-1) ?? null);
    ui.check("Claude is asked to repair the failed check", (await users()) > before && /pull request #7 \(CI failure\)/.test(events) && events.includes("git push"), events);
    ui.check("the card says that the setting archives", /按设置|设置/.test(await text('[data-detail-section="pull-request"] .pr-card')) && await ui.js(`document.querySelector('[id^="pr-archive"], [id^="pr-autoarchive"]')?.getAttribute("aria-checked")`) === "true", await text('[data-detail-section="pull-request"] .pr-card'));
    await shot("pn-7-repair.png");
    const NOTE = '[data-testid="workbench-automation-message"]', mine = await ui.js(`[...document.querySelectorAll('[data-testid="workbench-message-user"]')].map((e) => e.innerText).join(" ")`);
    ui.check("the request is not shown as words of the user", !/untrusted|Auto-fix request/.test(mine), mine.slice(0, 300));
    const line = await text(`${NOTE} button`), folded = `document.querySelector('${NOTE} [data-find]').getBoundingClientRect().height < 1 || !document.querySelector('${NOTE} [data-find]').checkVisibility() || document.querySelector('${NOTE}').getBoundingClientRect().height < 50`;
    ui.check("but as one line that says what the app does", /自动修复/.test(line ?? "") && /ci/.test(line) && /#7/.test(line) && await ui.js(folded), line);
    await ui.click(`${NOTE} button`);
    await ui.sleep(500);
    ui.check("its full text opens on a click", await ui.js(`document.querySelector('${NOTE}').getBoundingClientRect().height > 150`) && /untrusted-ci-checks/.test((await text(NOTE)) ?? "") && /git push/.test(await text(NOTE)), await text(NOTE));
    await shot("pn-8-repair-open.png");
    return;
  }

  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "orders.js": "export const orders = [];\n", "index.html": "<h1>Shop</h1>\n" });
  fs.writeFileSync(note, `${sessionId} ${await ui.js("location.origin")}`);


  ui.check("no plan panel is offered before there is a plan", await (async () => {
    await ui.click('.wb-panel-menu-trigger[aria-label="更多面板"]');
    await ui.sleep(500);
    const items = await ui.js(`[...document.querySelectorAll('[role^="menuitem"]')].map((e) => e.innerText.trim())`);
    await ui.press("Escape");
    return items.length > 0 && !items.includes("计划");
  })());

  // Changes card
  await gw(toolMode("Write", { file_path: path.join(RUN, "shop", "cards.js"), content: "export const card = (o) => o.id;\nexport default card;\n" }));
  await send(ui, "make the cards");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  const card = '[data-detail-section="changes"]';
  const shown = await ui.waitFor(seen(card), { timeout: 20000 }).catch(() => false);
  await gw({ messages: "ok" });
  const changes = await text(card);
  ui.check("the details show the changes with their branch", shown && /改动/.test(changes) && /1/.test(changes) && /\+2/.test(changes) && /−0/.test(changes) && /feat\/cards/.test(changes), changes);
  await shot("pn-1-changes.png");
  await ui.click('[data-detail-toggle="changes"]');
  ui.check("a click opens the changes panel", await ui.waitFor(`document.querySelector('[data-panel-tab][data-pane-heading]')?.dataset.panelTab === "diff"`, { timeout: 8000 }).catch(() => false), await activeTab());
  await ui.sleep(1500);
  await shot("pn-2-diff.png");

  // Pull request opened in the chat
  await gw(toolMode("PowerShell", { command: "gh pr create --title 'Add order cards' --body ''", description: "Open the pull request" }));
  await send(ui, "open a pull request");
  await ui.click('[data-testid="workbench-approval-always-allow"], [data-testid="workbench-approval-allow-once"]', { timeout: 20000 });
  await ui.click('[data-testid="workbench-approval-confirm-accept"]', { timeout: 5000 });
  const pr = '[data-detail-section="pull-request"] .pr-card';
  await ui.waitFor(seen(pr), { timeout: 30000 }).catch(() => {});
  await gw({ messages: "ok" });
  await ui.waitFor(`document.querySelector('.pr-ci-badge')?.className.includes('ci--success')`, { timeout: 15000 }).catch(() => {});
  const prText = await text(pr);
  ui.check("the pull request made in the chat is managed", /Add order cards #7/.test(prText ?? "") && /feat\/cards/.test(prText) && /全部检查通过/.test(prText), prText);
  ui.check("automatic repair is off", (await ui.js(`document.querySelector('[id^="pr-autofix"]')?.getAttribute("aria-checked")`)) === "false");
  const order = await ui.js(`[...document.querySelectorAll('[data-detail-section]')].map((e) => e.dataset.detailSection)`);
  ui.check("it stands right under the changes", order.indexOf("pull-request") === order.indexOf("changes") + 1, order);
  await shot("pn-3-pr.png");
  // The changes took the room of the details; they come back when asked for.
  if (!(await ui.js(seen('[id^="pr-merge"]')))) await ui.click("[data-details-toggle]");
  await ui.sleep(500);
  const merge = '[id^="pr-merge"]', on = (v) => ui.waitFor(`document.querySelector('${merge}')?.getAttribute("aria-checked") === "${v}" && !document.querySelector('${merge}').disabled`, { timeout: 15000 }).catch(() => false);
  await ui.click(merge);
  ui.check("merge when ready turns on", await on(true));
  await ui.click(merge);
  ui.check("and off again", await on(false) && calls().some((c) => c.includes("--disable-auto")), calls().filter((c) => c[1] === "merge"));

  // Plan panel
  await command(ui, "session.set_permission_mode", { sessionId, mode: "plan" });
  // Like the real model: the plan goes into the plan file, then the plan mode is left.
  const replies = await ui.js(`document.body.innerText.split("MOCK-REPLY").length`);
  await gw(toolMode("Write", { file_path: "PLAN-FILE", content: PLAN }));
  await send(ui, "write a plan");
  await ui.waitFor(`document.body.innerText.split("MOCK-REPLY").length > ${replies}`, { timeout: 40000 }).catch(() => {});
  await ui.sleep(800);
  await gw(toolMode("ExitPlanMode", {}));
  await send(ui, "show the plan");
  await ui.waitFor(`!!document.querySelector('.wb-plan-card')`, { timeout: 40000 }).catch(() => {});
  await gw({ messages: "ok" });
  await ui.click('[data-kind="plan"]:not(div)');
  ui.check("the plan opens in its panel", await ui.waitFor(seen('[data-testid="workbench-plan-pane"] h1, [data-testid="workbench-plan-pane"] h2'), { timeout: 8000 }).catch(() => false) && (await activeTab()) === "plan", await activeTab());
  await ui.sleep(600);
  // Double click selects a word, like a reader would.
  const at = await ui.js(`(() => { const li = [...document.querySelectorAll('[data-testid="workbench-plan-pane"] li')][1], r = document.createRange(); r.selectNodeContents(li); const b = r.getClientRects()[0]; return { x: b.left + 2, y: b.top + b.height / 2, right: b.right - 2 }; })()`);
  const wc = ui.win().webContents, mouse = (type, x, y, extra = {}) => wc.sendInputEvent({ type, x: Math.round(x), y: Math.round(y), button: "left", clickCount: 1, ...extra });
  mouse("mouseMove", at.x, at.y);
  mouse("mouseDown", at.x, at.y);
  for (let i = 1; i <= 5; i++) { mouse("mouseMove", at.x + (at.right - at.x) * i / 5, at.y, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); }
  mouse("mouseUp", at.right, at.y);
  ui.check("selected text offers a comment", await ui.waitFor(seen("[data-plan-comment]"), { timeout: 4000 }).catch(() => false));
  await shot("pn-4-select.png");
  await ui.click("[data-plan-comment]");
  await ui.sleep(300);
  await ui.type("Use a list on small screens");
  await shot("pn-5-comment.png");
  await ui.press("Enter");
  ui.check("the comment is listed", (await text("[data-plan-comment-item]")) === "Add a card for each order Use a list on small screens", await text("[data-plan-comment-item]"));
  await shot("pn-5b-list.png");
  await ui.click("[data-plan-comments-send]");
  ui.check("sending keeps planning", await ui.waitFor(`!document.querySelector("[data-plan-comment-item]") && /继续规划/.test(document.querySelector("[data-plan-status]")?.innerText)`, { timeout: 10000 }).catch(() => false), await text("[data-plan-status]"));
  await ui.waitFor(`document.body.innerText.includes("带着你的评论")`, { timeout: 5000 }).catch(() => {});
  const events = await ui.api(`/api/v1/workbench/sessions/${sessionId}/events?limit=500`);
  ui.check("Claude gets the quote with the comment", JSON.stringify(events.body).includes("> Add a card for each order\\nUse a list on small screens"));
  await ui.sleep(1000);
  await shot("pn-5c-sent.png");
  state({ checks: [{ name: "ci", bucket: "fail", state: "FAILURE", link: "https://github.com/acme/shop/actions/runs/2/job/3" }] });
  fs.writeFileSync(path.join(GH, "calls.log"), "");
};
