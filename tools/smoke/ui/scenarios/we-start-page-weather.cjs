// The new chat page is picked at random: snow (the pet may wear a Santa hat), sun (a straw hat), or neither.
const path = require("node:path");
const { chooseNoFolder, loginFromWelcome, seen } = require("./lib.cjs");

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  await chooseNoFolder(ui);
  const visit = async (dice) => {
    // Only the first two throws are fixed: the page, then the hat. The weather itself stays random.
    await ui.js(`window.__random ??= Math.random; window.__throws = 0; Math.random = () => window.__throws++ < 2 ? ${dice} : window.__random(); 0`);
    await ui.click('[data-testid="workbench-sidebar-new"]');
    await ui.sleep(150);
    await ui.js(`Math.random = window.__random; 0`);
    await ui.sleep(dice < 0.3 ? 6000 : 1500); // snow needs a while to come down
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, `we-${dice}.png`)); await ui.sleep(300); }
    return {
      snow: await ui.js(seen('[data-testid="workbench-snow"]')),
      sun: await ui.js(seen('[data-testid="workbench-sun"]')),
      hat: await ui.js(`document.querySelector('[data-testid="composer-pet"]')?.dataset.wears`),
      title: await ui.js(`document.querySelector(".wb-draft__greeting").textContent`)
    };
  };
  let s = await visit(0.1);
  ui.check("snow, and the pet wears a Santa hat", s.snow && !s.sun && s.hat === "santa", s);
  s = await visit(0.4);
  ui.check("sun, and the pet wears a straw hat", s.sun && !s.snow && s.hat === "straw", s);
  s = await visit(0.9);
  ui.check("neither", !s.sun && !s.snow && !s.hat, s);
};
