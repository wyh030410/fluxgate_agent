// The context panel: the rows in the user's language, what they hold, the threshold from which the engine compacts by
// itself (chosen here, kept in the settings), that it really does so, and never with "off"; the balance below.
const path = require("node:path");
const { chooseNoFolder, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  const id = (name) => `[data-testid="${name}"]`, PANEL = id("context-panel");
  const text = (sel) => ui.js(`document.querySelector('${sel}')?.innerText.replace(/\\s+/g, " ").trim() ?? null`);
  const gateway = (mode) => fetch(`${process.env.FLUXGATE_SITE_ORIGIN}/__mock/mode?${new URLSearchParams(mode)}`);
  const open = async () => {
    if (!(await ui.js(seen(PANEL)))) await ui.click(id("usage-ring"));
    await ui.waitFor(seen(PANEL), { timeout: 5000 });
    await ui.waitFor(`!document.querySelector('${PANEL} [data-context-state=loading]') && ${seen(id("context-threshold"))}`, { timeout: 20000 });
    for (let i = 0; i < 4; i++) { await ui.win().webContents.capturePage(); await ui.sleep(250); }
  };
  const close = async () => { await ui.press("Escape"); await ui.waitFor(`!${seen(PANEL)}`, { timeout: 5000 }); };
  const choose = async (label) => {
    await ui.click(id("context-threshold"));
    await ui.waitFor(seen(id("context-threshold-list")), { timeout: 5000 });
    await ui.sleep(1100); // the list takes a click only a second after it was opened
    const at = await ui.js(`(() => { const e = [...document.querySelectorAll('${id("context-threshold-list")} [role=option]')].find((o) => o.innerText.trim().startsWith(${JSON.stringify(label)})); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
    if (!at) throw new Error(`no threshold ${label}`);
    await ui.clickAt(...at);
    await ui.sleep(800);
  };
  const say = async (words, n) => { await send(ui, words); await ui.waitFor(`(document.body.innerText.match(/MOCK-REPLY/g) ?? []).length >= ${n} && !document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 60000, every: 500 }); await ui.sleep(1500); };

  await loginFromWelcome(ui, "A");
  await chooseNoFolder(ui);
  await say("first", 1);
  await open();
  await shot("ct-panel.png");
  const rows = () => ui.js(`[...document.querySelectorAll('${PANEL} [data-context-row]')].map((e) => [e.dataset.contextRow, e.innerText.replace(/\\s+/g, " ").trim()])`);
  const first = await rows();
  ui.check("the rows are named in the user's language", first.length >= 4 && first.every(([, t]) => !/System|Messages|Free space|tools|Memory/i.test(t)), first);
  ui.check("each with its tokens and its share", first.every(([, t]) => /[\d,.]+(万)? ([\d.]+%|—)$/.test(t)), first);
  ui.check("the total is above them", /^已使用 \d+% [\d,.]+(万)? \/ [\d.]+万$/.test(await text(id("context-total"))), await text(id("context-total")));
  ui.check("the threshold is the automatic one and says how much that is", /^自动（[\d.]+万）$/.test(await text(id("context-threshold"))), await text(id("context-threshold")));
  const group = await ui.js(`document.querySelector('${PANEL} [data-context-group]')?.dataset.contextGroup ?? null`);
  await ui.click(`${PANEL} [data-context-group]`);
  await ui.sleep(400);
  ui.check("a group shows what it holds", !!group && (await ui.js(`document.querySelectorAll('${PANEL} .wb-ctxpanel-items li').length`)) > 0, group);
  await shot("ct-group.png");
  ui.check("the balance is below, in one line", /12\.50/.test(await text(id("usage-account-balance")) ?? ""), await text(id("usage-account")));
  await ui.click(`${id("usage-account")} summary`);
  await ui.sleep(400);
  ui.check("and opens to the rest", await ui.js(seen(id("usage-refresh"))));

  await choose("10万");
  ui.check("a lower threshold is shown", (await text(id("context-threshold"))) === "10万", await text(id("context-threshold")));
  const limit = await ui.waitFor(`/ \\/ 10万$/.test(document.querySelector('${id("context-total")}')?.innerText.replace(/\\s+/g, " ").trim())`, { timeout: 30000 }).catch(() => false);
  ui.check("the engine counts against it at once", !!limit, await text(id("context-total")));
  await choose("30万");
  const higher = await ui.waitFor(`/ \\/ 30万$/.test(document.querySelector('${id("context-total")}')?.innerText.replace(/\\s+/g, " ").trim())`, { timeout: 30000 }).catch(() => false);
  ui.check("a higher one can be chosen again, and counts", !!higher, await text(id("context-total")));
  // Quickly one after the other: the last one counts, also for the engine.
  await choose("20万");
  await choose("10万");
  const last = await ui.waitFor(`/ \\/ 10万$/.test(document.querySelector('${id("context-total")}')?.innerText.replace(/\\s+/g, " ").trim())`, { timeout: 40000 }).catch(() => false);
  ui.check("of two quick choices the last one holds", !!last && !(await ui.js(seen(`${PANEL} [data-context-state=not-in-effect]`))), await text(PANEL));
  const bar = await ui.js(`['.wb-ctxpanel-bar', '${PANEL}'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().width))`);
  ui.check("the bar is as wide as the panel", bar[0] === bar[1], bar);
  await close();

  const compacted = () => ui.js(`(document.body.innerText.match(/已压缩|上下文压缩|compacted/gi) ?? []).length`);
  await gateway({ input: "60000", summary: "CX-SUMMARY" });
  await say("second", 2);
  const ring = await ui.js(`document.querySelector('${id("usage-ring")}').getAttribute("aria-label")`);
  ui.check("after a turn the ring still counts against the chosen threshold", /6\d/.test(ring), ring);
  await open();
  await shot("ct-soon.png");
  ui.check("close to the threshold the panel says that it compacts soon", await ui.js(seen(`${PANEL} [data-context-state=soon]`)), await text(PANEL));
  ui.check("not yet compacted", !(await ui.js(seen(id("context-compacted")))) && (await compacted()) === 0);
  await close();
  await gateway({ input: "95000", summary: "CX-SUMMARY" });
  await say("third", 3);
  await say("fourth", 4);
  await open();
  await shot("ct-compacted.png");
  ui.check("over the threshold the engine compacted by itself", await ui.waitFor(seen(id("context-compacted")), { timeout: 15000 }).catch(() => false), await text(PANEL));
  ui.check("and the context is small again", Number(/已使用 (\d+)%/.exec(await text(id("context-total")))?.[1]) < 60, await text(id("context-total")));

  await choose("关闭");
  ui.check("it can be switched off", (await text(id("context-threshold"))) === "关闭", await text(id("context-threshold")));
  await close();
  const before = await compacted();
  await gateway({ input: "95000", summary: "NEVER-SENT" });
  await say("fifth", 5);
  await say("sixth", 6);
  ui.check("then the engine leaves the conversation alone", (await compacted()) === before, { before, after: await compacted() });
  await open();
  await choose("自动");
  ui.check("and back to automatic", /^自动/.test(await text(id("context-threshold"))), await text(id("context-threshold")));

  for (const [w, h] of [[900, 640], [760, 560]]) {
    ui.win().setContentSize(w, h);
    await ui.sleep(700);
    await open();
    const fits = await ui.js(`(() => { const p = document.querySelector('.wb-popover-popup').getBoundingClientRect(), v = document.querySelector('${PANEL}'); return { inside: p.left >= 0 && p.top >= 0 && p.right <= innerWidth && p.bottom <= innerHeight, wide: v.scrollWidth <= v.clientWidth + 1 }; })()`);
    ui.check(`${w}: the panel stays inside the window`, fits.inside && fits.wide, fits);
    await shot(`ct-${w}.png`);
  }
};
