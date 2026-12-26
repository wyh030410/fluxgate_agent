// Shared steps of the permission scenarios (pe, pa, pr, pm).
const path = require("node:path");
const { gw, gwRequests, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const CARD = seen(T("workbench-approval-deny"));
// The card carries the id of its request.
const CARD_EL = `document.querySelector('.wb-approval:has(${T("workbench-approval-deny")})')`;

module.exports = (ui) => {
  const text = (selector) => ui.js(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? null`);
  const until = (what, timeout = 40000) => ui.waitFor(what, { timeout, every: 200 }).then(() => true, () => false);
  return {
    T,
    CARD,
    CARD_EL,
    cardText: () => ui.js(`${CARD_EL}?.innerText ?? null`),
    text,
    until,
    /** The first capture of a hidden window can still show the frame before. */
    shot: async (name) => {
      for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
    },
    session: async () => {
      const data = (await ui.api("/api/v1/workbench/sessions")).body?.data;
      return (Array.isArray(data) ? data : data?.sessions ?? data?.items ?? [])[0];
    },
    /** The model makes these calls in answer to `message`. */
    ask: async (message, calls) => {
      await gw({ messages: `tools ${JSON.stringify(calls)}` });
      await send(ui, message);
    },
    /** True once the model was told something that contains `words`. */
    told: async (words, timeout = 15000) => {
      let last = null;
      for (let t = 0; t < timeout; t += 300) {
        last = (await gwRequests()).filter((r) => r.told).map((r) => r.told);
        if (last.some((entry) => entry.includes(words))) return true;
        await ui.sleep(300);
      }
      console.log(`the model was told: ${last?.join("\n---\n")}`);
      return false;
    },
    idle: async () => {
      await until(`!document.querySelector('${T("workbench-composer-stop")}')`, 20000);
      await ui.sleep(1200);
    },
    mode: () => text(T("workbench-permission-mode-label")),
    setMode: async (mode) => {
      await ui.click(T("workbench-permission-mode-trigger"));
      await ui.waitFor(seen(T(`workbench-permission-mode-${mode}`)), { timeout: 5000 });
      await ui.sleep(300);
      await ui.click(T(`workbench-permission-mode-${mode}`));
      await ui.sleep(1200);
    }
  };
};
