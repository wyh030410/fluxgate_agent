// A's key is refused, and B connects while no workbench component is mounted (the studio home is shown).
// The workbench must learn the new account right away: it never shows or changes A's composer draft.
const { connect, D, goTo, loginFromWelcome, openLoginDialog, setKey, status, workbenchAccount } = require("./lib.cjs");
const A_DRAFT = "A-SECRET-DRAFT-n2";
const KEY = "fluxgate.workbench.newSessionDraft";

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  const A = await workbenchAccount(ui);
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 10000 });
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type(A_DRAFT);
  await ui.sleep(600);
  ui.check("A's draft is stored under A", (await ui.js(`localStorage.getItem(${JSON.stringify(`${KEY}@${A}`)})`)) === A_DRAFT);
  await goTo(ui, "/");
  await ui.sleep(800);
  await setKey("A", "API_KEY_DISABLED");
  await ui.api("/api/v1/integration/overview?fresh=1");
  ui.check("A's key is refused", (await status(ui)).reconnect === true);
  ui.check("the workbench is not mounted while B connects", (await ui.js(`!!document.querySelector('[data-testid="workbench-composer-input"]')`)) === false);
  // As the app does on every sign-in entry; which entries exist on the home page is not under test.
  await ui.sleep(5500); // the window reads the status at most every 5 s when it gets the focus
  await ui.js(`window.dispatchEvent(new Event("focus")); true`);
  await ui.waitFor(`!!document.querySelector('[data-testid="sidebar-login-btn"], ${D("dialog")}')`, { timeout: 15000 });
  if (!(await ui.js(`!!document.querySelector('${D("dialog")}')`))) await openLoginDialog(ui);
  const b = await connect(ui, "B", "new");
  await ui.sleep(1000);
  await ui.js(`window.__seen = new Set(); window.__sampler = setInterval(() => { const el = document.querySelector('[data-testid="workbench-composer-input"]'); if (el) window.__seen.add(el.value); }, 5); true`);
  await goTo(ui, "/workbench");
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 15000 });
  await ui.sleep(3000);
  const shown = await ui.js(`(clearInterval(window.__sampler), [...window.__seen])`);
  ui.check("B's workbench never shows A's draft, not even for a moment", !shown.some((v) => String(v).includes(A_DRAFT)), shown);
  const drafts = await ui.js(`Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith(${JSON.stringify(KEY)})).map((k) => [k, localStorage.getItem(k)]))`);
  ui.check("A's draft is still A's and nothing of it went to B", drafts[`${KEY}@${A}`] === A_DRAFT && !String(drafts[`${KEY}@fluxgate:${b}`] ?? "").includes(A_DRAFT), drafts);
};
