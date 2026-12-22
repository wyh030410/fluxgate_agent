// A reply that breaks off inside the stream shows its text and the reason; Settings > 通用 > Git 工具 detects Git
// again and never asks for a download. The Git answers are replaced here, so the computer's own Git does not matter.
const { ipcMain } = require("electron");
const { goTo, gw, loginFromWelcome, seen } = require("./lib.cjs");

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  const replies = [
    ["stream-ping-billing_error", "", "当前账户可用余额不足，请充值后再试。"],
    ["stream-text-upstream_error", "MOCK-REPLY", "Upstream service temporarily unavailable"]
  ];
  for (const [mode, text, reason] of replies) {
    const { body } = await ui.api("/api/v1/quick/sessions", { method: "POST", body: JSON.stringify({ title: mode }) });
    const id = body.data.id;
    await gw({ messages: mode });
    await ui.js(`fetch("/api/v1/quick/sessions/${id}/chat", { method: "POST", headers: { "X-Studio-Token": window.studioDesktop.apiToken, "content-type": "application/json", Accept: "text/event-stream" }, body: JSON.stringify({ text: "hello" }) }).then((r) => r.text()).then(() => true)`);
    await gw({ messages: "ok" });
    await goTo(ui, `/quick/${id}`);
    const bubble = await ui.waitFor(`document.querySelector('[data-testid="quick-msg-assistant"] .is-failed')?.innerText`, { timeout: 15000 }).catch(() => null);
    ui.check(`${mode}: the reply shows ${text ? "its text and " : ""}the reason`, !!bubble && bubble.includes(text) && bubble.includes(reason), bubble);
  }

  let git = { source: "none", version: null, path: null, ok: false }, resets = 0, downloads = 0;
  for (const [channel, answer] of [["studio:git-status", () => git], ["studio:reset-git", () => { resets++; return git; }], ["studio:download-tool", () => { downloads++; return { ok: false }; }]]) {
    ipcMain.removeHandler(channel);
    ipcMain.handle(channel, answer);
  }
  await goTo(ui, "/workbench");
  for (let i = 0; i < 3 && !(await ui.js(seen('[data-testid="settings-tab-general"]'))); i++) {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
    await ui.sleep(800);
  }
  await ui.click('[data-testid="settings-tab-general"]');
  const card = () => ui.js(`document.querySelector('[data-testid="settings-git"]')?.innerText ?? ""`);
  const HINT = "未检测到 Git，请从 git-scm.com 安装 Git 2.30 或更高版本，然后点重新检测";
  await ui.waitFor(`document.querySelector('[data-testid="settings-git"]')?.innerText.includes(${JSON.stringify(HINT)})`, { timeout: 10000 }).catch(() => {});
  let t = await card();
  ui.check("without Git: where to get it, and 重新检测 instead of a download", t.includes(HINT) && t.includes("重新检测") && !t.includes("下载"), t);
  await ui.js(`document.querySelector('[data-testid="settings-git"]').scrollIntoView({ block: "center" })`);
  await ui.click('[data-testid="settings-git-redetect"]');
  await ui.sleep(600);
  ui.check("重新检测 detected once", resets === 1, resets);
  git = { source: "system", version: "2.47.0", path: "C:\\Program Files\\Git\\cmd\\git.exe", ok: true };
  await ui.click('[data-testid="settings-git-redetect"]');
  await ui.waitFor(`document.querySelector('[data-testid="settings-git"]')?.innerText.includes("2.47.0")`, { timeout: 5000 }).catch(() => {});
  const toast = await ui.waitFor(`document.body.innerText.includes("已检测到 Git，重启应用后生效")`, { timeout: 5000 }).catch(() => false);
  ui.check("detected: the message says that a restart is needed", toast);
  t = await card();
  ui.check("after installing Git: 系统 Git with its version", resets === 2 && t.includes("系统 Git") && t.includes("2.47.0") && !t.includes(HINT), t);
  ui.check("no download was requested", downloads === 0, downloads);
};
