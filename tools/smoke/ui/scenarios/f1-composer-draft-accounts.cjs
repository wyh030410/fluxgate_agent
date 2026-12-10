// QA f783566 F1: unsent composer text belongs to the backend's current account (fluxgate:<uid>,
// pending:fluxgate.<uid>, local:<install>), in memory and in storage. Phases (FLUXGATE_UI_PHASE):
//   switch      one launch: A types, signs out, B signs in (empty), B types, signs out, A signs in
//               (A's draft back, never B's).
//   offline-1   A signs in on the welcome page (session stored).               run.mjs --gateway-port P
//   offline-2   gateway outage at start: "离线进入" (pending:fluxgate.A), A types, not sent.
//                                                          run.mjs --gateway-port P --gateway-mode api=502
//   offline-3   outage at start, then B signs in on the welcome page while A's restore still fails
//               (refresh 502): B's composer is empty; B signs
//               out; A signs in in the app: A's pending draft is back.   --gateway-port P --gateway-mode api=502
//   adopt       one launch: text typed while signed out (local:) goes to the next account that signs in,
//               like signed-out sessions (docs/LOGIN-RECOVERY.md); the one after that does not get it.
// Every phase: a draft left by an older build under the unscoped key is shown to nobody and removed.
const { gw, loginFromWelcome, loginInApp, logoutFromMenu, workbenchAccount, splashGone } = require("./lib.cjs");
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
    await ui.js(`localStorage.setItem(${JSON.stringify(LEGACY_KEY)}, ${JSON.stringify(LEGACY_TEXT)}); sessionStorage.removeItem("studio:splash-done"); location.reload()`).catch(() => {});
    await ui.sleep(3000);
    await ui.waitFor(`document.readyState === "complete" && !!document.getElementById("__nuxt")`, { timeout: 30000 });
  };

  if (phase === "switch") {
    await seedLegacy();
    await loginFromWelcome(ui, "A");
    await legacyCheck("A signed in");
    await typeDraft("A-DRAFT-1 not sent");
    ui.check("A's draft is stored under fluxgate:9101", (await stored())["fluxgate.workbench.newSessionDraft@fluxgate:9101"] === "A-DRAFT-1 not sent", await stored());
    await logoutFromMenu(ui);
    ui.check("after A signs out the composer is empty", await waitComposer(""), await composer());
    ui.check("signed out: the workbench account is local:", /^local:/.test(await workbenchAccount(ui)));
    await loginInApp(ui, "B");
    ui.check("B signed in: workbench account is fluxgate:9102", (await workbenchAccount(ui)) === "fluxgate:9102");
    ui.check("B's composer is empty (not A's draft)", await waitComposer(""), await composer());
    await legacyCheck("B signed in");
    await typeDraft("B-DRAFT-1");
    await logoutFromMenu(ui);
    ui.check("after B signs out the composer is empty", await waitComposer(""), await composer());
    await loginInApp(ui, "A");
    ui.check("A signs in again: A's own draft is back", await waitComposer("A-DRAFT-1 not sent"), await composer());
    const s = await stored();
    ui.check("B's draft stays B's", s["fluxgate.workbench.newSessionDraft@fluxgate:9102"] === "B-DRAFT-1" && !String(await composer()).includes("B-DRAFT"), s);
    await legacyCheck("A signed in again");
    return;
  }
  if (phase === "adopt") {
    await loginFromWelcome(ui, "A");
    await logoutFromMenu(ui);
    ui.check("signed out: composer empty", await waitComposer(""), await composer());
    await typeDraft("LOCAL-DRAFT-1 signed out");
    const local = Object.entries(await stored()).find(([k]) => k.includes("@local:"));
    ui.check("the signed-out draft is stored under local:<install>", !!local && local[1] === "LOCAL-DRAFT-1 signed out", await stored());
    await loginInApp(ui, "B");
    ui.check("B, the next account to sign in, gets the signed-out draft", await waitComposer("LOCAL-DRAFT-1 signed out"), await composer());
    ui.check("the local key is gone once adopted", !Object.keys(await stored()).some((k) => k.includes("@local:")), await stored());
    await ui.js(`(() => { const el = document.querySelector('[data-testid="workbench-composer-input"]'); el.focus(); el.select(); })()`);
    await ui.press("Delete");
    await ui.sleep(500);
    await logoutFromMenu(ui);
    await loginInApp(ui, "A");
    ui.check("A (signed in later) does not get it", await waitComposer(""), await composer());
    return;
  }
  if (phase === "offline-1") {
    await seedLegacy();
    await loginFromWelcome(ui, "A");
    ui.check("A signed in (session stored for the next launch)", (await workbenchAccount(ui)) === "fluxgate:9101");
    return;
  }
  if (phase === "offline-2") {
    await ui.waitFor(`!!document.querySelector('[data-testid="splash-offline-enter-link"]')`, { timeout: 40000 });
    await ui.click('[data-testid="splash-offline-enter-link"]');
    await splashGone(ui);
    const acct = await workbenchAccount(ui);
    ui.check("offline entry during the restore: workbench account is pending:fluxgate.9101", acct === "pending:fluxgate.9101", acct);
    await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 10000 });
    // F2: the workbench works offline (the pending account id is accepted by the client).
    await ui.sleep(3000);
    const banner = await ui.js(`["无法连接到工作台服务", "无法加载会话列表"].filter((t) => document.body.innerText.includes(t))`);
    ui.check("F2: no \"无法连接到工作台服务\" / \"无法加载会话列表\" after 离线进入", banner.length === 0, banner);
    const listed = await ui.waitFor(`!!document.querySelector('[data-testid="workbench-sidebar-empty"], [data-session-row], [data-testid^="workbench-sidebar-session"]')`, { timeout: 8000 }).catch(() => false);
    ui.check("F2: the session list loads for the pending account", !!listed);
    const hint = await ui.js(`document.querySelector('[data-testid="workbench-sidebar-empty"]')?.textContent ?? ""`);
    ui.check("F2: the empty offline list says the earlier sessions come back after sign-in is restored", hint.includes("登录恢复后会显示你之前的会话"), hint);
    await legacyCheck("offline (pending A)");
    await typeDraft("PENDING-A-1 typed offline");
    const s = await stored();
    ui.check("the offline draft is stored under pending:fluxgate.9101", s["fluxgate.workbench.newSessionDraft@pending:fluxgate.9101"] === "PENDING-A-1 typed offline", s);
    return;
  }
  if (phase === "offline-3") {
    // The welcome page after the held splash (offline entry shown); A's restore keeps failing
    // (refresh 502) while B signs in, as in QA's run.
    await ui.waitFor(`!!document.querySelector('[data-testid="splash-offline-enter-link"]')`, { timeout: 40000 });
    await gw({ refresh: "502" });
    await loginFromWelcome(ui, "B");
    await gw({ refresh: "ok" });
    ui.check("B signed in over A's stored session: workbench account fluxgate:9102", (await workbenchAccount(ui)) === "fluxgate:9102");
    await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 10000 });
    ui.check("B's composer does not show A's offline draft", await waitComposer(""), await composer());
    await legacyCheck("B signed in");
    const s = await stored();
    ui.check("A's offline draft is still kept for A (pending key)", s["fluxgate.workbench.newSessionDraft@pending:fluxgate.9101"] === "PENDING-A-1 typed offline", s);
    await logoutFromMenu(ui);
    ui.check("B signed out: composer empty", await waitComposer(""), await composer());
    await loginInApp(ui, "A");
    ui.check("A signs in: A's offline draft is back", await waitComposer("PENDING-A-1 typed offline"), await composer());
    return;
  }
  throw new Error(`unknown phase ${phase}`);
};
