// Connecting with a personal key (the dialog behind every sign-in entry): what it says, that a key that
// fails is not kept and not repeated, the choice of whose key it is, and no request to the website.
const { D, connect, dialogError, dialogOpen, gw, gwRequests, loginFromWelcome, logoutFromMenu, mockKeys, openLoginDialog, setKey, status, submitKey, useKey } = require("./lib.cjs");

module.exports = async (ui) => {
  const KEYS = await mockKeys();
  const text = () => ui.js(`document.querySelector('${D("dialog")}')?.innerText ?? ""`);
  const site = "https://fluxgate.tech"; // links are fixed in the prebuilt UI
  const A = await loginFromWelcome(ui, "A");
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  await useKey(ui);

  const guide = await text();
  ui.check("one screen says where to sign in, which page has the key and where to paste it", [`${site}/keys`, "登录", "注册", "API 密钥", "Fluxgate Agent", "粘贴", "连接"].every((s) => guide.includes(s)), guide);
  ui.check("the key field hides what is typed", (await ui.js(`document.querySelector('${D("input")}').type`)) === "password");
  await ui.click(D("open"));
  await ui.sleep(400);
  // In this harness the site of the main process is the loopback mock, so it refuses to open the real one:
  // the dialog then says to go to the address shown.
  ui.check("打开 API 密钥页: when the browser does not open, the dialog says so", /手动访问/.test(await ui.js(`document.querySelector('${D("open-failed")}').textContent`)) && ui.opened.length === 0, ui.opened);
  const colours = await ui.js(`(() => { const s = getComputedStyle(document.querySelector('${D("submit")}')); return [s.color, s.backgroundColor]; })()`);
  ui.check("连接 is readable in this theme", colours[0] !== colours[1], colours);
  const overflow = await ui.js(`(() => { const d = document.querySelector('${D("dialog")}'); const r = d.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight, scroll: d.scrollHeight - d.clientHeight }; })()`);
  ui.check("the whole dialog is visible without scrolling", overflow.top >= 0 && overflow.bottom <= overflow.h && overflow.scroll <= 1, overflow);

  const wrong = "sk-not-a-known-key-000000000000";
  for (const [name, key, setup, expect] of [
    ["nothing pasted", "", {}, /先粘贴密钥/],
    ["not a key", "hello", {}, /不像一把 API 密钥/],
    ["unknown key", wrong, {}, /无效、已停用或已过期/],
    ["disabled key", KEYS.A, { disable: true }, /无效、已停用或已过期/],
    ["gateway answers 502", KEYS.A, { mode: { api: "502" } }, /没有确认这把密钥/]
  ]) {
    if (setup.disable) await setKey("A", "API_KEY_DISABLED");
    if (setup.mode) await gw(setup.mode);
    await submitKey(ui, key);
    const shown = await ui.waitFor(`document.querySelector('${D("error")}')?.textContent`, { timeout: 15000 }).catch(() => null);
    ui.check(`${name}: the dialog says so and stays open`, expect.test(shown ?? "") && (await dialogOpen(ui)), shown);
    ui.check(`${name}: the message does not repeat the key`, !key || !(await text()).includes(key));
    ui.check(`${name}: still signed out`, (await status(ui)).logged_in === false);
    await setKey("A", "");
    await gw({ api: "ok" });
  }
  await ui.press("Escape");
  await ui.sleep(300);
  ui.check("Escape closes the dialog", !(await dialogOpen(ui)));

  // A key this computer does not know: whose is it?
  await openLoginDialog(ui);
  await useKey(ui);
  ui.check("reopened: the field is empty and no old error shows", (await ui.js(`document.querySelector('${D("input")}').value`)) === "" && !(await dialogError(ui)));
  await submitKey(ui, KEYS.A2);
  await ui.waitFor(`document.querySelectorAll('${D("account")}').length`, { timeout: 15000 });
  ui.check("an unknown key: the app asks, with the earlier user and a new one", (await ui.js(`[...document.querySelectorAll('${D("account")}')].map((e) => e.value).join()`)) === `${A},new`, await text());
  await ui.click(D("submit"));
  ui.check("no answer picked: it asks again, nothing is assumed", /先选择一项/.test((await dialogError(ui)) ?? "") && (await status(ui)).logged_in === false);
  await ui.click(D("cancel"));
  ui.check("返回 goes back to the key", /连接/.test(await ui.js(`document.querySelector('${D("submit")}').textContent`)) && (await dialogOpen(ui)));
  ui.check("the same person with a new key keeps the account", (await connect(ui, "A2", A)) === A);
  ui.check("the dialog is closed", !(await dialogOpen(ui)));

  // The answer was wrong: the same key again, now for a new user, after a confirmation.
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  await useKey(ui);
  await ui.click(D("choose-again"));
  await submitKey(ui, KEYS.A2);
  await ui.waitFor(`document.querySelectorAll('${D("account")}').length`, { timeout: 15000 });
  ui.check("asked again on request; it says whose the key is now", /这把密钥现在属于这一项/.test(await text()), await text());
  await ui.click(`${D("account")}[value="new"]`);
  await ui.click(D("submit"));
  await ui.waitFor(`!!document.querySelector('${D("confirm")}')?.getClientRects().length`);
  ui.check("a confirmation says what follows and that it can be changed", /从空白开始/.test(await text()) && /选错了可以改/.test(await text()) && (await status(ui)).logged_in === false, await text());
  await ui.click(D("cancel"));
  ui.check("返回 goes back to the choice, still marked", (await ui.js(`document.querySelector('${D("account")}:checked')?.value`)) === "new");
  await ui.click(D("submit"));
  await ui.click(D("submit"));
  await ui.waitFor(`!document.querySelector('${D("dialog")}')`, { timeout: 25000 });
  await ui.sleep(500);
  const fresh = await status(ui);
  ui.check("a new user is a new account, although the key was known", fresh.logged_in === true && fresh.account.id !== A, fresh);
  const paths = [...new Set((await gwRequests()).map((r) => r.path))].sort();
  ui.check("only the documented gateway paths were requested", paths.every((p) => ["/v1/usage", "/v1/models", "/v1/messages", "/v1/messages/count_tokens", "/api/v1/settings/public"].includes(p)), paths);
};
