// PR #32 review N2: signed in as A, the user signs in again as B while no workbench component is
// mounted (the studio home is shown). The workbench runtime must learn the new account right away, so
// when the workbench opens it never shows (or writes into) A's composer draft.
const { gw, loginFromWelcome, status, skipTour } = require("./lib.cjs");
const A_DRAFT = "A-SECRET-DRAFT-n2";

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  const router = (path) => ui.js(`document.getElementById("__nuxt").__vue_app__.config.globalProperties.$router.push(${JSON.stringify(path)})`);
  // A turn that the gateway rejects at its entry -> authentication card with 重新登录.
  await gw({ messages: "401-entry" });
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-no-folder"]');
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("go");
  await ui.press("Enter");
  await ui.waitFor(`(() => { const c = document.querySelector('[data-testid="workbench-error-card"]'); return c && c.innerText.includes("重新登录"); })()`, { timeout: 60000, every: 500 });
  const session = await ui.js("location.pathname");
  for (let i = 0; i < 10 && !(await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)); i++) await ui.sleep(300);
  if (await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)) await ui.click('[data-testid="workbench-tour-skip"]');
  // A leaves an unsent new-session draft.
  await router("/workbench");
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-new-session-draft"]')`, { timeout: 10000 });
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type(A_DRAFT);
  await ui.sleep(600);
  ui.check("A's draft is stored under A", (await ui.js(`localStorage.getItem("fluxgate.workbench.newSessionDraft@fluxgate:9101")`)) === A_DRAFT);
  await router(session);
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-error-recover"]')?.getClientRects().length`, { timeout: 15000 });
  await skipTour(ui);
  await gw({ messages: "ok", user: "B", authorize: "slow", token: "ok" });
  const authBefore = (await (await fetch(`${process.env.FLUXGATE_UI_GATEWAY}/__ui/requests`)).json()).filter((r) => r.path === "/oauth/desktop/authorize").length;
  await ui.click('[data-testid="workbench-error-recover"]');
  await ui.waitFor(`true`).then(async () => { for (let i = 0; i < 20; i++) { const n = (await (await fetch(`${process.env.FLUXGATE_UI_GATEWAY}/__ui/requests`)).json()).filter((r) => r.path === "/oauth/desktop/authorize").length; if (n > authBefore) return; await ui.sleep(200); } throw new Error("re-login did not start"); });
  // Leave the workbench before the sign-in completes (the sign-in page continues after 6 s).
  await router("/");
  await ui.sleep(800);
  ui.check("the workbench is not mounted while B signs in", (await ui.js(`!!document.querySelector('[data-testid="workbench-composer-input"]')`)) === false);
  await ui.waitFor(`fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => (b.data || b).account?.id === 9102)`, { timeout: 40000, every: 300 });
  await ui.sleep(1500);
  // Record every composer value from the moment the workbench mounts.
  await ui.js(`window.__seen = new Set(); window.__sampler = setInterval(() => { const el = document.querySelector('[data-testid="workbench-composer-input"]'); if (el) window.__seen.add(el.value); }, 5); document.getElementById("__nuxt").__vue_app__.config.globalProperties.$router.push("/workbench")`);
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 15000 });
  await ui.sleep(3000);
  const seen = await ui.js(`(clearInterval(window.__sampler), [...window.__seen])`);
  ui.check("B's workbench never shows A's draft, not even for a moment", !seen.some((v) => String(v).includes(A_DRAFT)), seen);
  const keys = await ui.js(`Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("fluxgate.workbench.newSessionDraft")).map((k) => [k, localStorage.getItem(k)]))`);
  ui.check("A's draft is still A's and nothing of it went to B", keys["fluxgate.workbench.newSessionDraft@fluxgate:9101"] === A_DRAFT && !String(keys["fluxgate.workbench.newSessionDraft@fluxgate:9102"] ?? "").includes(A_DRAFT), keys);
  ui.check("signed in as B", (await status(ui)).account?.id === 9102);
};
