// PR #33 review M1: a session's unsent draft typed in its own session window (a fresh renderer whose
// workbench account is unknown until /workbench/info answers) must survive closing and reopening that
// window: not skipped on load, not overwritten by the first keystroke, not deleted on close.
const { loginFromWelcome, skipTour } = require("./lib.cjs");
const DRAFT = "SESSION-WINDOW-DRAFT-m1";

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-no-folder"]');
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("first");
  await ui.press("Enter");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  const sid = (await ui.js("location.pathname")).split("/").pop();
  await skipTour(ui);
  // The main window goes home so only the session window shows this session.
  await ui.js(`document.getElementById("__nuxt").__vue_app__.config.globalProperties.$router.push("/workbench")`);
  const key = `fluxgate:workbench:child-draft:fluxgate:9101:${sid}`;
  const sessionWindow = async () => {
    const end = Date.now() + 20000;
    while (Date.now() < end) {
      const w = ui.windows().find((x) => !x.isDestroyed() && x.webContents.getURL().includes("workbenchSession="));
      if (w && (await ui.js(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, w).catch(() => false))) return w;
      await ui.sleep(250);
    }
    throw new Error("session window did not open");
  };
  const open = async () => { const r = await ui.js(`window.studioDesktop.workbench.openSessionWindow(${JSON.stringify(sid)})`); if (r && r.ok === false) throw new Error(`openSessionWindow: ${r.error}`); return sessionWindow(); };
  const close = async (w) => { w.close(); const end = Date.now() + 10000; while (!w.isDestroyed() && Date.now() < end) await ui.sleep(100); await ui.sleep(500); };
  const stored = () => ui.js(`localStorage.getItem(${JSON.stringify(key)})`);

  let w = await open();
  // Type as the user would once the window is ready (retry if the first keystrokes arrived too early).
  const value = () => ui.js(`document.querySelector('[data-testid="workbench-composer-input"]').value`, w);
  await ui.sleep(1500);
  for (let i = 0; i < 4 && (await value()) !== DRAFT; i++) {
    await ui.js(`(() => { const el = document.querySelector('[data-testid="workbench-composer-input"]'); el.focus(); el.select(); })()`, w);
    w.webContents.focus();
    if (await value()) await ui.press("Delete", { w });
    await ui.type(DRAFT, { w });
    await ui.sleep(800);
  }
  ui.check("typed in the session window", (await value()) === DRAFT, await value());
  ui.check("typed in the session window: the draft is stored under the account and session", JSON.parse((await stored()) ?? "null")?.text === DRAFT, await stored());
  await close(w);
  ui.check("after closing the window the draft is still stored", JSON.parse((await stored()) ?? "null")?.text === DRAFT, await stored());

  // Reopen: record every value the composer shows from the start.
  w = await open();
  await ui.js(`window.__seen = new Set(); window.__s = setInterval(() => { const el = document.querySelector('[data-testid="workbench-composer-input"]'); el && window.__seen.add(el.value); }, 5)`, w);
  await ui.sleep(3000);
  const shown = await ui.js(`document.querySelector('[data-testid="workbench-composer-input"]').value`, w);
  ui.check("reopened session window shows the draft", shown === DRAFT, { shown, seen: await ui.js(`[...window.__seen]`, w) });
  await close(w);
  ui.check("after closing again the draft is still stored", JSON.parse((await stored()) ?? "null")?.text === DRAFT, await stored());
};
