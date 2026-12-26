// The model menu: the newest model of each family, no digits, the effort levels beside it, older models under
// "more models"; the shortcut opens the effort levels; the usage popover opens from the bar.
const path = require("node:path");
const { chooseNoFolder, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  // The first capture of a hidden window can still show the frame before.
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  const id = (name) => `[data-testid="${name}"]`;
  const label = () => ui.js(`document.querySelector('${id("workbench-model-trigger")}').innerText.replace(/\\s+/g, " ").trim()`);
  const open = async (what) => {
    await ui.click(id("workbench-model-trigger"));
    await ui.waitFor(seen(id("workbench-model-menu")), { timeout: 5000 });
    if (what) { await ui.click(id(what)); await ui.sleep(500); }
  };
  await loginFromWelcome(ui, "A");
  await chooseNoFolder(ui);
  await ui.waitFor(`document.querySelector('${id("workbench-model-label")}')?.textContent.length > 0`, { timeout: 10000 });
  await open();
  const rows = await ui.js(`[...document.querySelectorAll('${id("workbench-model-menu")} [data-testid^="workbench-model-option-"]')].map((e) => e.dataset.testid.slice(23))`);
  ui.check("the newest model of each family, in order", rows.join() === "claude-opus-5-6,claude-fable-5-2,claude-sonnet-5-6,claude-haiku-5-5", rows);
  ui.check("no digits beside the models", await ui.js(`!document.querySelector('${id("workbench-model-menu")} kbd') && !/\\n[1-9](\\n|$)/.test(document.querySelector('${id("workbench-model-menu")}').innerText)`));
  await ui.click(id("workbench-model-option-claude-sonnet-5-6"));
  await ui.waitFor(`document.querySelector('${id("workbench-model-label")}').textContent === "Sonnet 5.6"`, { timeout: 5000 }).catch(() => {});
  ui.check("a click chooses the model", (await label()).startsWith("Sonnet 5.6"), await label());
  await open("workbench-effort-trigger");
  await shot("mm-effort.png");
  const levels = await ui.js(`[...document.querySelectorAll('[data-testid^="workbench-effort-option-"]')].map((e) => e.innerText)`);
  ui.check("the effort levels open beside the models", levels.length > 0, levels);
  ui.check("no digits beside the effort levels", levels.length > 0 && !levels.some((e) => /[1-9]\s*$/.test(e)), levels);
  await ui.click(id("workbench-effort-option-high"));
  await ui.sleep(600);
  ui.check("the button shows the chosen effort", /(高|High)$/.test(await label()), await label());
  await open("workbench-model-more");
  await shot("mm-more.png");
  await ui.click(id("workbench-model-option-claude-opus-5-5"));
  await ui.sleep(600);
  ui.check("an older model can be chosen", (await label()).startsWith("Opus 5.5"), await label());
  await send(ui, "first");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  await ui.click(id("usage-ring"));
  await ui.waitFor(seen(id("usage-popover")), { timeout: 5000 });
  await ui.sleep(1500);
  await shot("mm-usage.png");
  ui.check("the usage popover shows the balance", await ui.waitFor(seen(id("usage-account-balance")), { timeout: 8000 }).catch(() => false), await ui.js(`[document.querySelector('${id("usage-popover")}')?.innerText, document.querySelector('${id("usage-ring")}')?.getAttribute("aria-expanded")]`));

  // The question about /compact stands alone: the popover it is asked from lay over its buttons once.
  const question = '[data-context-action="confirm-compact"]', there = () => ui.js(`({ question: ${seen(question)}, popover: ${seen(".wb-popover-popup")}, focus: document.activeElement?.dataset.testid ?? null })`);
  for (const [w, h] of [[1440, 900], [900, 640], [760, 700]]) {
    ui.win().setContentSize(w, h);
    await ui.sleep(700);
    if (!(await ui.js(seen(id("usage-popover"))))) await ui.click(id("usage-ring"));
    await ui.waitFor(seen(id("usage-popover")), { timeout: 5000 });
    // A hidden window moves the popover to where its new height belongs only when a frame is drawn.
    for (let i = 0; i < 4; i++) { await ui.win().webContents.capturePage(); await ui.sleep(250); }
    await ui.click('[data-context-action="compact"]');
    const alone = await ui.waitFor(`${seen(question)} && !${seen(".wb-popover-popup")}`, { timeout: 5000 }).catch(() => false);
    await shot(`mm-compact-${w}.png`);
    ui.check(`${w}: nothing lies over the question about /compact`, alone, await there());
    await ui.click(".wb-alert-footer button");
    const closed = await ui.waitFor(`!${seen(question)}`, { timeout: 5000 }).catch(() => false);
    ui.check(`${w}: cancelling it leads back to the ring`, closed && (await there()).focus === "usage-ring", await there());
  }
};
