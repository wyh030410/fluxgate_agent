// The first start in a network with its own certificate: the start screen says so and leads to the setting. Phase 2 in English.
const fs = require("node:fs");
const https = require("node:https");
const path = require("node:path");
const { mockKeys, dialogError, seen, submitKey } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
module.exports = async (ui) => {
  const dir = process.env.FLUXGATE_UI_CERT, english = process.env.FLUXGATE_UI_PHASE === "2";
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, `tc-${name}-${english ? "en" : "zh"}.png`)); await ui.sleep(300); } };
  const server = https.createServer({ key: fs.readFileSync(path.join(dir, "key.pem")), cert: fs.readFileSync(path.join(dir, "cert.pem")) }, (q, r) => r.end("{}"));
  await new Promise((r) => server.listen(47996, "127.0.0.1", r));
  try {
    await ui.waitFor(seen(T("splash-login-btn")), { timeout: 30000 });
    if (english) {
      await ui.js(`(localStorage.setItem("fluxgate-agent:locale", "en"), sessionStorage.clear(), setTimeout(() => location.reload(), 50), true)`);
      await ui.sleep(2500);
      await ui.waitFor(seen(T("splash-login-btn")), { timeout: 30000 });
    }
    ui.check("the start screen names the cause", await ui.waitFor(seen(T("splash-certificate")), { timeout: 15000 }).catch(() => false));
    await shot("start");
    await ui.click(T("splash-login-btn"));
    await submitKey(ui, (await mockKeys()).A);
    await ui.waitFor(`document.querySelector('${T("personal-key-error")}')?.textContent`, { timeout: 30000 });
    await shot("dialog");
    ui.check("the connection failed", !!(await dialogError(ui)));
    await ui.press("Escape");
    await ui.sleep(700);
    ui.check("the line is still there", await ui.js(seen(T("splash-certificate-settings"))));
    await ui.js(`document.activeElement?.blur()`);
    for (let i = 0; i < 6 && (await ui.js("document.activeElement?.dataset.testid")) !== "splash-certificate-settings"; i++) await ui.press("Tab");
    ui.check("the keyboard reaches the link", (await ui.js("document.activeElement?.dataset.testid")) === "splash-certificate-settings");
    await ui.press("Enter");
    const row = `(() => { const r = document.querySelector('${T("wb-network-authority-row")}')?.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; })()`;
    ui.check("it opens the settings at the certificate", await ui.waitFor(row, { timeout: 10000 }).catch(() => false));
    await ui.sleep(500);
    await shot("settings");
  } finally { server.closeAllConnections(); server.close(); }
};
