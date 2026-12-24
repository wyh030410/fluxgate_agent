// The app ends while a turn runs (phase 1). After the restart (phase 2) a message that Claude never read offers Retry,
// with its attachment, and the queued one waits for the user.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send, splashGone } = require("./lib.cjs");

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC", "base64");

module.exports = async (ui) => {
  const id = (name) => `[data-testid="${name}"]`, INPUT = id("workbench-composer-input"), dir = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const main = async () => { const r = await gwRequests(); return (r.requests ?? r).filter((e) => e.kind === "main"); };
  const wait = async (test, timeout = 45000) => { for (const end = Date.now() + timeout; Date.now() < end; await ui.sleep(300)) { const found = await test(); if (found) return found; } return null; };
  await gw({ record: "1" });
  if (process.env.FLUXGATE_UI_PHASE === "1") {
    await loginFromWelcome(ui, "A");
    await firstTurn(ui, "hello");
    await ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 30000 });
    await gw({ messages: "slow 60" });
    await send(ui, "long work");
    ui.check("the turn runs", !!(await wait(async () => (await main()).some((e) => e.userText?.includes("long work")))));
    await ui.type("queued before the end");
    await ui.press("Enter", { modifiers: ["control"] });
    await ui.sleep(400);
    fs.writeFileSync(path.join(dir, "dot.png"), PNG);
    await ui.dropFiles(INPUT, [path.join(dir, "dot.png")]);
    await ui.waitFor(seen(id("workbench-attachment-ready")), { timeout: 10000 });
    await ui.type("never read");
    await ui.click(id("workbench-composer-steer"));
    await ui.sleep(1500);
    ui.check("the message is on its way", await ui.js(`document.body.innerText.includes("never read")`));
    return;
  }
  await splashGone(ui);
  await ui.waitFor(`(() => { const row = [...document.querySelectorAll('${id("workbench-sidebar-list")} *')].find((e) => e.childElementCount === 0 && e.textContent.trim() === "hello"); row?.setAttribute("data-cm", "row"); return !!row; })()`, { timeout: 15000 });
  for (let i = 0; i < 3 && !(await ui.js(`document.body.innerText.includes("never read")`)); i++) { await ui.click('[data-cm="row"]'); await ui.sleep(2500); }
  const retry = await ui.waitFor(seen(id("workbench-message-resend")), { timeout: 15000 }).catch(() => false);
  await ui.sleep(1200);
  for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(dir, "cm-restart.png")); await ui.sleep(300); }
  ui.check("a message that was never read offers Retry", !!retry);
  ui.check("the queued message is still there and waits", await ui.js(`${seen(id("workbench-queue-held"))} && document.querySelector("[data-queue-row]").innerText.trim().startsWith("queued before the end")`));
  ui.check("nothing was sent by itself", (await main()).length === 0, await main());
  await ui.click(id("workbench-message-resend"));
  const again = await wait(async () => (await main()).find((e) => e.userText?.includes("never read")));
  ui.check("Retry sends it with its attachment", !!again?.blocks?.includes("image"), again);
};
