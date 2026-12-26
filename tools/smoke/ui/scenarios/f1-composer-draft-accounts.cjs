// Unsent composer text belongs to the backend's current account (fluxgate:<owner>,
// local:k.<install>), in memory and in storage. Phases (FLUXGATE_UI_PHASE):
//   switch      A types, signs out, B connects (empty), B types, signs out, A connects (A's draft, never B's).
//   adopt       text typed while signed out goes to the next account that connects, not to the one after.
//   refused     A's key is refused; A types; B connects and does not see it; A connects again and has it back.
//   offline-1   A connects (key stored for the next launch).                   run.mjs --gateway-port P
//   offline-2   gateway outage at start: A is still signed in and works locally.
//                                                          run.mjs --gateway-port P --gateway-mode api=502
// Every phase: a draft left by an older build under the unscoped key is shown to nobody and removed.
const { gwRequests, loginFromWelcome, loginInApp, logoutFromMenu, setKey, splashGone, status, workbenchAccount } = require("./lib.cjs");
const LEGACY_KEY = "fluxgate.workbench.newSessionDraft";
const LEGACY_TEXT = "LEGACY-UNSCOPED-DRAFT";

module.exports = async (ui) => {
  const phase = process.env.FLUXGATE_UI_PHASE || "switch";
  const composer = () => ui.js(`document.querySelector('[data-testid="workbench-composer-input"]')?.value ?? null`);
  const stored = () => ui.js(`Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("fluxgate.workbench.newSessionDraft")).map((k) => [k, localStorage.getItem(k)]))`);
  const typeDraft = async (text) => {
    await ui.click('[data-testid="workbench-composer-input"]');
    await ui.type(text);
    await ui.sleep(600);
  };
  const waitComposer = async (expect, timeout = 8000) => {
    try { return await ui.waitFor(`(document.querySelector('[data-testid="workbench-composer-input"]')?.value ?? null) === ${JSON.stringify(expect)}`, { timeout }); } catch { return false; }
  };
  const legacyCheck = async (when) => {
    const s = await stored();
    const c = await composer();
    ui.check(`${when}: the unscoped legacy draft is gone and was never shown`, s[LEGACY_KEY] === undefined && !String(c ?? "").includes(LEGACY_TEXT), { composer: c, legacy: s[LEGACY_KEY] });
  };
  // An older build left a draft under the unscoped key; the next load of the app removes it (N5).
  const seedLegacy = async () => {
    // The first page writes the mark that it was shown; removed before that, it would be there again after the reload.
    await ui.waitFor(`sessionStorage.getItem("studio:splash-done") === "1"`, { timeout: 30000 });
    await ui.js(`localStorage.setItem(${JSON.stringify(LEGACY_KEY)}, ${JSON.stringify(LEGACY_TEXT)}); sessionStorage.removeItem("studio:splash-done"); location.reload()`).catch(() => {});
    await ui.sleep(3000);
    await ui.waitFor(`document.readyState === "complete" && !!document.getElementById("__nuxt")`, { timeout: 30000 });
  };

  const NEW_SESSION = "fluxgate.workbench.newSessionDraft";

  if (phase === "switch") {
    await seedLegacy();
    const A = await loginFromWelcome(ui, "A");
    await legacyCheck("A connected");
    await typeDraft("A-DRAFT-1 not sent");
    ui.check("A's draft is stored under A's account", (await stored())[`${NEW_SESSION}@fluxgate:${A}`] === "A-DRAFT-1 not sent", await stored());
    await logoutFromMenu(ui);
    ui.check("after A signs out the composer is empty", await waitComposer(""), await composer());
    ui.check("signed out: the workbench account is local:k.", /^local:k\./.test(await workbenchAccount(ui)));
    const B = await loginInApp(ui, "B", "new");
    ui.check("B connected: another workbench account", B !== A && (await workbenchAccount(ui)) === `fluxgate:${B}`);
    ui.check("B's composer is empty (not A's draft)", await waitComposer(""), await composer());
    await legacyCheck("B connected");
    await typeDraft("B-DRAFT-1");
    await logoutFromMenu(ui);
    ui.check("after B signs out the composer is empty", await waitComposer(""), await composer());
    ui.check("A's key is recognised: same account, no question", (await loginInApp(ui, "A", "none")) === A);
    ui.check("A connects again: A's own draft is back", await waitComposer("A-DRAFT-1 not sent"), await composer());
    ui.check("B's draft stays B's", (await stored())[`${NEW_SESSION}@fluxgate:${B}`] === "B-DRAFT-1", await stored());
    await legacyCheck("A connected again");
    return;
  }
  if (phase === "adopt") {
    await loginFromWelcome(ui, "A");
    await logoutFromMenu(ui);
    ui.check("signed out: composer empty", await waitComposer(""), await composer());
    await typeDraft("LOCAL-DRAFT-1 signed out");
    const local = Object.entries(await stored()).find(([k]) => k.includes("@local:k."));
    ui.check("the signed-out draft is stored under local:k.<install>", !!local && local[1] === "LOCAL-DRAFT-1 signed out", await stored());
    await loginInApp(ui, "B", "new");
    ui.check("B, the next account to connect, gets the signed-out draft", await waitComposer("LOCAL-DRAFT-1 signed out"), await composer());
    ui.check("the local key is gone once adopted", !Object.keys(await stored()).some((k) => k.includes("@local:")), await stored());
    await ui.js(`(() => { const el = document.querySelector('[data-testid="workbench-composer-input"]'); el.focus(); el.select(); })()`);
    await ui.press("Delete");
    await ui.sleep(500);
    await logoutFromMenu(ui);
    await loginInApp(ui, "A");
    ui.check("A (connected later) does not get it", await waitComposer(""), await composer());
    return;
  }
  if (phase === "refused") {
    const A = await loginFromWelcome(ui, "A");
    await setKey("A", "API_KEY_EXPIRED");
    await ui.api("/api/v1/integration/overview?fresh=1");
    ui.check("the refused key: connect again", (await status(ui)).reconnect === true);
    await ui.js(`window.dispatchEvent(new Event("focus")); location.reload()`).catch(() => {});
    await ui.sleep(2500);
    await ui.waitFor(`document.readyState === "complete" && !!document.querySelector('[data-testid="workbench-composer-input"], [data-testid="splash-login-btn"]')`, { timeout: 30000 });
    if (await ui.js(`!!document.querySelector('[data-testid="splash-login-btn"]')`)) ui.check("a reload with a refused key does not lock the user out of the app", false);
    ui.check("still A's workbench account", (await workbenchAccount(ui)) === `fluxgate:${A}`, await workbenchAccount(ui));
    await typeDraft("A-1 typed meanwhile");
    await loginInApp(ui, "B", "new");
    ui.check("B's composer does not show it", await waitComposer(""), await composer());
    ui.check("it is still kept for A", (await stored())[`${NEW_SESSION}@fluxgate:${A}`] === "A-1 typed meanwhile", await stored());
    await logoutFromMenu(ui);
    ui.check("B signed out: composer empty", await waitComposer(""), await composer());
    await setKey("A", "");
    await loginInApp(ui, "A", "none");
    ui.check("A connects again and has it back", await waitComposer("A-1 typed meanwhile"), await composer());
    return;
  }
  if (phase === "offline-1") {
    await seedLegacy();
    const A = await loginFromWelcome(ui, "A");
    ui.check("A connected (key stored for the next launch)", (await workbenchAccount(ui)) === `fluxgate:${A}`);
    await typeDraft("A-1 typed online");
    return;
  }
  if (phase === "offline-2") {
    await splashGone(ui);
    await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 30000 });
    const st = await status(ui);
    ui.check("the gateway is down: still signed in", st.logged_in === true && st.reconnect === false, st);
    ui.check("same workbench account", (await workbenchAccount(ui)) === `fluxgate:${st.account.id}`);
    ui.check("A's draft is there", await waitComposer("A-1 typed online"), await composer());
    await ui.sleep(3000);
    const banner = await ui.js(`["无法连接到工作台服务", "无法加载会话列表"].filter((t) => document.body.innerText.includes(t))`);
    ui.check("the workbench works, no connection banner", banner.length === 0, banner);
    const models = async () => (await gwRequests()).filter((r) => r.path === "/v1/models").length;
    const n = await models();
    await ui.sleep(8000);
    ui.check("the gateway is not asked again and again", (await models()) === n && n <= 2, { n, later: await models() });
    return;
  }
  throw new Error(`unknown phase ${phase}`);
};
