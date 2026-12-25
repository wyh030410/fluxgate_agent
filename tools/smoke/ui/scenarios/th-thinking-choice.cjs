// Thinking on, off or with a budget: in the details of a session, for a model that lets the user choose; for the newer
// ones the line that points to the effort setting stands there instead.
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");
const { command } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;

module.exports = async (ui) => {
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.sleep(400); await ui.screenshot(path.join(run, `th-${name}.png`)); } };
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }); await ui.sleep(500); };
  const open = async () => {
    // A narrow window hides the panel behind its button.
    if (await ui.js(`document.querySelector("[data-details-toggle]").getAttribute("aria-pressed") !== "true"`)) { await ui.click("[data-details-toggle]"); await ui.sleep(700); }
    if (!(await ui.js(`!!document.querySelector('.wb-opt-sec button')`))) {
      await ui.js(`[...document.querySelectorAll('.wb-section button, .wb-rail button, aside button')].find((e) => /^环境/.test(e.innerText.trim()))?.setAttribute("data-th-env", "")`);
      await ui.click("[data-th-env]");
      await ui.sleep(500);
    }
    // Closed, its content is still in the page with no height.
    if (await ui.js(`document.querySelector('.wb-opt-sec button').getAttribute("aria-expanded") !== "true"`)) {
      await ui.js(`document.querySelector('.wb-opt-sec button').setAttribute("data-th-open", "")`);
      await ui.click("[data-th-open]");
      await ui.sleep(500);
    }
  };
  const choose = async (label) => {
    await ui.click(T("thinking-choice-select"));
    await ui.sleep(400);
    await ui.js(`[...document.querySelectorAll('[role="option"]')].find((e) => e.innerText.includes("${label}")).setAttribute("data-th", "")`);
    if (label === "关闭") await shot("options");
    await ui.click("[data-th]");
    await ui.waitFor(`document.querySelector('${T("thinking-choice-select")}').innerText.includes("${label}")`, { timeout: 10000 });
    await ui.sleep(600);
  };
  const ask = async (text) => {
    await send(ui, text);
    let hit;
    for (let i = 0; i < 150 && !hit; i++) { await ui.sleep(200); hit = (await gwRequests()).find((r) => r.kind === "main" && r.userText?.includes(text)); }
    await ui.waitFor(`!document.querySelector('${T("workbench-transcript-running")}')`, { timeout: 30000 });
    return hit;
  };

  await loginFromWelcome(ui, "A");
  await gw({ record: "1" });
  await firstTurn(ui, "ALPHA one");
  const data = (await ui.api("/api/v1/workbench/sessions")).body?.data, s = (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
  await command(ui, "session.set_model", { sessionId: s.id, model: "claude-haiku-4-5" });
  await ui.sleep(800);
  await open();
  await ui.waitFor(seen(T("thinking-choice")), { timeout: 5000 });
  await shot("default-1400");
  await choose("关闭");
  let sent = await ask("BRAVO two");
  ui.check("off: the next request has thinking switched off", sent?.thinking?.type === "disabled", sent?.thinking);
  await choose("4,000");
  sent = await ask("CHARLIE three");
  ui.check("a budget goes along", sent?.thinking?.budget_tokens === 4000, sent?.thinking);
  ui.check("no error anywhere", !(await ui.js(`document.querySelector('${T("thinking-choice")}').innerText`)).includes("未生效"));
  for (const w of [1400, 1100, 900]) { await size(w); await open(); await shot(`budget-${w}`); }
  await size(1400);
  await command(ui, "session.set_model", { sessionId: s.id, model: "claude-opus-5-5" });
  await ui.waitFor(seen(T("thinking-effort-hint")), { timeout: 10000 });
  ui.check("a model that always thinks has no switch", !(await ui.js(`!!document.querySelector('${T("thinking-choice")}, ${T("thinking-settings")}')`)));
  await shot("always");
};
