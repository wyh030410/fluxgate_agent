// The conversation stays at its end through many turns with tools (from the 80th row on the first ones are left out,
// which moves the text by itself) and whatever else grows or shrinks; a user who scrolled up stays where he is.
const path = require("node:path");
const { gw, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const { PREVIEW, command, projectSession } = require("./project.cjs");

const TURNS = 34;
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, T = '[data-testid="workbench-transcript"]', JUMP = '[data-testid="workbench-transcript-jump"]';
  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "index.html": "<!doctype html><title>My shop</title><h1>My shop</h1><button>Go</button>" }, "default");
  await skipTour(ui);
  await command(ui, "settings.set", { scope: "account", key: "permissions.allowBypass", value: true });
  await command(ui, "session.set_permission_mode", { sessionId, mode: "bypassPermissions", bypassConfirmed: true });
  await ui.waitFor(`!!document.querySelector('${T}')`);
  const LAST = `Math.max(0, ...[...document.body.innerText.matchAll(/MOCK-REPLY #(\\d+)/g)].map((m) => +m[1]))`;
  // A hidden window draws, and with it scrolls and measures, about once a second; one on screen always does. A picture asks
  // for a frame.
  const frames = async (n = 3) => { for (let i = 0; i < n; i++) { await ui.win().webContents.capturePage(); await ui.sleep(40); } };
  const at = async () => { await frames(); return ui.js(`(() => { const e = document.querySelector('${T}'); return { gap: Math.round(e.scrollHeight - e.scrollTop - e.clientHeight), top: Math.round(e.scrollTop), rows: e.querySelectorAll("li[data-row-key]").length, left: !!e.querySelector('[data-testid="workbench-transcript-spacer-top"]'), jump: ${seen(JUMP)} }; })()`); };
  const tools = [["preview_navigate", { url: "index.html" }], ["preview_snapshot", {}], ["preview_click", { selector: "button" }]];
  const turn = async (i, wait = true) => {
    const before = await ui.js(LAST), [name, input] = tools[i % 3];
    await gw({ messages: `tool ${PREVIEW}${name} ${JSON.stringify(input)}` });
    await send(ui, name);
    if (wait) await ui.waitFor(`${LAST} > ${before}`, { timeout: 60000, every: 100 });
    await ui.sleep(450);
  };
  const short = [];
  let last;
  for (let i = 0; i < TURNS; i++) {
    await turn(i);
    last = await at();
    if (last.gap > 4 || last.jump) short.push([i + 1, last]);
  }
  ui.check(`after each of ${TURNS} turns the conversation is at its end`, short.length === 0, short);
  ui.check("and the first rows were left out on the way", last.left && last.rows < 60, last);
  const names = await ui.js(`[...document.querySelectorAll('${T} .wb-tool__summary')].slice(-3).map((e) => e.innerText.replace(/\\s+/g, " ").trim())`);
  ui.check("the calls of the browser have names, not identifiers", names.length === 3 && ["打开网页 index.html", "读取网页", "点击网页 button"].every((n) => names.some((x) => x.startsWith(n))) && !(await ui.js(`/preview_|fluxgate_/.test([...document.querySelectorAll('${T} .wb-tool__summary')].map((e) => e.innerText).join())`)), names);
  await ui.screenshot(path.join(RUN, "ec-1-end.png"));

  // What the browser did in the failing runs: rows above lose height and new ones come in the same moment.
  const change = (above, below) => ui.js(`(() => { const list = document.querySelector('${T} .wb-transcript__list'), column = list.parentElement; list.style.marginTop = "${above}px"; let e = document.getElementById("ec-more"); if (!e) { e = document.createElement("div"); e.id = "ec-more"; column.append(e); } e.style.height = "${below}px"; })()`);
  await change(500, 0); await ui.sleep(300);
  await change(0, 700); await ui.sleep(500);
  let now = await at();
  ui.check("rows that lose height while new ones come do not leave the end", now.gap <= 1 && !now.jump, now);
  await change(0, 1100); await ui.sleep(300);
  now = await at();
  ui.check("something that grows later is followed", now.gap <= 1 && !now.jump, now);
  await ui.js(`document.querySelector('${T}').parentElement.style.paddingBottom = "120px"`); await ui.sleep(300);
  now = await at();
  ui.check("so is a card that takes room below", now.gap <= 1 && !now.jump, now);
  await ui.js(`document.querySelector('${T}').parentElement.style.paddingBottom = ""`);
  await change(0, 0); await ui.sleep(400);

  // The user scrolls up.
  const box = await ui.rect(T);
  const wheel = async (deltaY, times = 1) => { for (let i = 0; i < times; i++) { ui.win().webContents.sendInputEvent({ type: "mouseWheel", x: Math.round(box.x + box.w / 2), y: Math.round(box.y + 200), deltaX: 0, deltaY }); await frames(1); } await frames(); await ui.sleep(500); };
  await wheel(30);
  const little = await at();
  await change(0, 300); await ui.sleep(500);
  now = await at();
  ui.check("even a little way up the text stays", little.gap > 1 && Math.abs(now.top - little.top) <= 1 && now.jump, { little, now });
  await change(0, 0);
  await wheel(120, 4);
  const up = await at();
  await change(0, 900); await ui.sleep(500);
  now = await at();
  ui.check("scrolled up, the text stays and a button leads back", up.gap > 200 && Math.abs(now.top - up.top) <= 1 && now.jump, { up, now });
  await change(0, 0);
  // An answer that comes while he reads further up.
  await gw({ messages: "slow 3" });
  await send(ui, "one more");
  await ui.sleep(800);
  await wheel(120, 4);
  // scrollTop says little here, rows above are left out and drawn: the line he reads must stay where it is.
  const line = () => ui.js(`(() => { const e = document.querySelector('${T}'), top = e.getBoundingClientRect().top, rows = [...e.querySelectorAll("li[data-row-key]")]; const r = window.__read ? rows.find((x) => x.dataset.rowKey === window.__read) : rows.find((x) => x.getBoundingClientRect().top >= top && x.innerText.trim()); window.__read ??= r?.dataset.rowKey; return r ? Math.round(r.getBoundingClientRect().top - top) : null; })()`);
  const reading = { ...await at(), line: await line() }, seenAt = [];
  for (let i = 0; i < 9; i++) { await ui.sleep(500); seenAt.push({ ...await at(), line: await line() }); }
  now = seenAt.at(-1);
  ui.check("an answer does not pull him down", reading.gap > 200 && reading.line !== null && seenAt.every((s) => s.jump && s.line !== null && Math.abs(s.line - reading.line) <= 8), { reading, seenAt });
  await ui.click(JUMP);
  await ui.sleep(600);
  now = await at();
  ui.check("the button leads to the end", now.gap <= 1 && !now.jump, now);
  await ui.js(`(() => { const e = document.querySelector('${T}'); e.tabIndex = -1; e.focus(); })()`);
  await ui.press("PageUp");
  await ui.sleep(700);
  const paged = await at();
  await change(0, 400); await ui.sleep(500);
  now = await at();
  ui.check("with a key as well", paged.gap > 100 && Math.abs(now.top - paged.top) <= 1 && now.jump, { paged, now });
  await gw({ messages: "ok" });
};
