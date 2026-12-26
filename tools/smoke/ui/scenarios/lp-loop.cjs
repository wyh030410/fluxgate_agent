// /loop: the dialog, a prompt that repeats every minute, the chip with the next round and the stop button, Claude's own
// pace, and the end of the loop with the app (phase 2).
const path = require("node:path");
const { firstTurn, gw, loginFromWelcome, seen, send, skipTour, splashGone } = require("./lib.cjs");
const { command } = require("./project.cjs");

const T = (id) => `[data-testid="workbench-${id}"]`;

module.exports = async (ui) => {
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.sleep(400); await ui.screenshot(path.join(run, `lp-${name}.png`)); } };
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }); await ui.sleep(500); };
  const all = async (name) => { for (const w of [1400, 1100, 900]) { await size(w); await shot(`${name}-${w}`); } await size(1400); };
  const texts = () => ui.js(`[...document.querySelectorAll('${T("message-user")} .wb-msg__text')].map((e) => e.textContent.trim()).join("|")`);
  const chip = () => ui.js(`document.querySelector('${T("loop")}')?.innerText.replace(/\\s+/g, " ") ?? ""`);
  const next = () => ui.waitFor(`/后下一轮/.test(document.querySelector('${T("loop-next")}')?.textContent ?? "")`, { timeout: 60000 });
  const notice = (text) => ui.waitFor(`document.querySelector('${T("transcript")}, .wb-transcript, main')?.innerText.includes("${text}")`, { timeout: 60000 });

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await splashGone(ui);
    const data = (await ui.api("/api/v1/workbench/sessions")).body?.data, s = (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
    await ui.click(`[data-testid="workbench-session-${s.id}"]`);
    await skipTour(ui);
    await notice("应用关闭时循环已结束");
    ui.check("after a restart no loop runs, and a line says so", (await chip()) === "");
    await shot("restart");
    return;
  }

  await loginFromWelcome(ui, "A");
  await firstTurn(ui, "ALPHA one");
  await ui.click(T("composer-input"));
  await ui.type("/loop");
  await ui.sleep(700);
  ui.check("/loop is in the list of commands", await ui.js(`[...document.querySelectorAll('[role="option"]')].some((e) => e.innerText.includes("/loop"))`));
  await ui.press("Enter");
  await ui.sleep(500);
  if (!(await ui.js(seen(T("loop-dialog"))))) await ui.press("Enter");
  await ui.waitFor(seen(T("loop-dialog")), { timeout: 5000 });
  ui.check("the dialog says that every round costs", await ui.js(`document.querySelector('${T("loop-cost")}').innerText.includes("会消耗余额")`));
  await ui.click(T("loop-prompt"));
  await ui.type("/clear");
  await ui.click(T("loop-start"));
  await ui.waitFor(`document.querySelector('${T("loop-dialog")}').innerText.includes("不能重复执行")`, { timeout: 5000 });
  await ui.click(T("loop-prompt"));
  await ui.press("a", { modifiers: ["control"] });
  await ui.type("检查构建有没有完成");
  ui.check("a changed prompt clears the refusal", await ui.waitFor(`!document.querySelector('${T("loop-dialog")}').innerText.includes("不能重复执行")`, { timeout: 3000 }));
  await all("dialog");
  await ui.click(T("loop-interval"));
  await ui.sleep(500);
  await shot("intervals");
  await ui.js(`[...document.querySelectorAll('[role="option"]')].find((e) => e.innerText.trim() === "每 1 分钟").scrollIntoView()`);
  await ui.js(`[...document.querySelectorAll('[role="option"]')].find((e) => e.innerText.trim() === "每 1 分钟").setAttribute("data-lp", "1")`);
  await ui.click(`[data-lp]`);
  const began = Date.now();
  await ui.click(T("loop-start"));
  await ui.waitFor(seen(T("loop")), { timeout: 10000 });
  await next();
  ui.check("the first round ran at once", (await texts()) === "ALPHA one|检查构建有没有完成", await texts());
  ui.check("the chip names the prompt and the interval", /检查构建有没有完成 每 1 分钟 · 每轮消耗余额 \d+ (秒|分钟)后下一轮 停止/.test(await chip()), await chip());
  await all("chip");
  await ui.waitFor(`document.querySelectorAll('${T("message-user")}').length === 3`, { timeout: 90000, every: 300 });
  ui.check("the second round came after a minute", Date.now() - began > 58000 && Date.now() - began < 75000, String(Date.now() - began));
  await next();
  // A message held in the queue after a stop goes first, and the chip says so.
  await gw({ messages: "slow 30" });
  await send(ui, "BRAVO two");
  await ui.waitFor(seen(T("transcript-running")), { timeout: 10000 });
  await ui.click(T("composer-input"));
  await ui.type("CHARLIE three");
  await ui.press("Enter", { modifiers: ["control"] });
  await ui.waitFor(`document.querySelectorAll("[data-queue-row]").length === 1`, { timeout: 8000 });
  const data = (await ui.api("/api/v1/workbench/sessions")).body?.data, s = (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
  await command(ui, "turn.interrupt", { sessionId: s.id });
  await gw({ messages: "ok" });
  const held = await ui.waitFor(`document.querySelector('${T("loop-next")}')?.textContent.includes("先发送或移除排队的消息")`, { timeout: 80000 }).catch(() => false);
  ui.check("the chip says that queued messages wait for the user", !!held, await chip());
  await all("held");
  await ui.click(T("queue-remove"));
  await ui.waitFor(`!document.querySelector("[data-queue-row]")`, { timeout: 8000 });
  await ui.click(T("loop-stop"));
  await ui.waitFor(`!document.querySelector('${T("loop")}')`, { timeout: 5000 });
  ui.check("stop ends it", (await texts()).split("|").length === 4, await texts());

  // Claude's own pace; the tool asks nothing, and "stop" ends the loop.
  const pace = (input) => ({ tool: { name: "mcp__fluxgate_schedules__set_loop_pace", input } });
  await gw({ messages: `play ${JSON.stringify({ main: [pace({ delay_seconds: 600, reason: "The build needs ten more minutes." }), { text: "Still building." }] })}` });
  await send(ui, "/loop look at the build");
  await next();
  ui.check("Claude chose when", /由 Claude 决定间隔 · 每轮消耗余额 10 分钟后下一轮/.test(await chip()), await chip());
  await shot("self");
  await gw({ messages: `play ${JSON.stringify({ main: [pace({ stop: true, reason: "done" }), { text: "The build is done." }] })}` });
  await send(ui, "/loop look once more");
  await notice("循环完成");
  ui.check("Claude ends it", (await chip()) === "");
  await shot("finished");

  // Stopping a round ends the loop; the last one runs when the app ends.
  await gw({ messages: "slow 30" });
  await send(ui, "/loop 5m slow work");
  await ui.waitFor(`/轮进行中/.test(document.querySelector('${T("loop-next")}')?.textContent ?? "")`, { timeout: 10000 });
  await ui.sleep(1500);
  await ui.press("Escape");
  await notice("你停止了这一轮");
  ui.check("a stopped round ends the loop", (await chip()) === "");
  await gw({ messages: "ok" });
  await ui.waitFor(`!document.querySelector('${T("transcript-running")}')`, { timeout: 30000 });
  await send(ui, "/loop 每隔 2 小时 look again");
  await next();
  ui.check("the interval may be written in Chinese", /每 2 小时/.test(await chip()), await chip());
};
