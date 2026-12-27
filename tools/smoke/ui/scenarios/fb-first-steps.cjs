// What a user meets when something is missing: no folder chosen (chat, folder, cancelled dialog), little or no balance,
// a refused payment, a broken connection, a refused access and an ended sign-in. Every button is clicked.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { D, gw, gwRequests, loginFromWelcome, seen, send, setKey, skipTour } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const profile = process.env.FLUXGATE_STUDIO_USER_DATA;
const INPUT = T("workbench-composer-input"), ASK = T("workbench-draft-ask-folder"), CHAT = T("workbench-draft-chat-instead"), CHOOSE = T("workbench-draft-ask-choose");
const LOW = T("low-balance-notice"), CARD = T("workbench-error-card"), BAR = T("session-expired-status-bar"), CONTACT = ".fx-contact-dialog";

module.exports = async (ui) => {
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${profile}-run`, `fb-${name}.png`)); await ui.sleep(300); } };
  const is = (selector) => ui.js(seen(selector));
  const comes = (selector, timeout = 10000) => ui.waitFor(seen(selector), { timeout }).then(() => true, () => false);
  const goes = (selector, timeout = 10000) => ui.waitFor(`!(${seen(selector)})`, { timeout }).then(() => true, () => false);
  const value = () => ui.js(`document.querySelector('${INPUT}')?.value`);
  const text = (selector) => ui.js(`document.querySelector('${selector}')?.innerText ?? ""`);
  const place = () => ui.js("location.pathname");
  /** How often the model was asked this. */
  const asked = async (words) => (await gwRequests()).filter((r) => r.kind === "main" && !r.toolResult && r.userText?.includes(words)).length;
  const replies = () => ui.js(`document.querySelectorAll('${T("workbench-message-assistant")}').length`);
  const answered = async (before) => {
    const ok = await ui.waitFor(`document.querySelectorAll('${T("workbench-message-assistant")}').length > ${before} && !document.querySelector('${T("workbench-composer-stop")}')`, { timeout: 60000, every: 300 }).catch(() => false);
    await ui.sleep(500);
    return !!ok;
  };
  const clear = async () => { await ui.click(INPUT); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); };
  // The card of the message sent last, with its buttons.
  const card = async (code, timeout = 60000) => {
    const found = await ui.waitFor(`(() => { const c = [...document.querySelectorAll('${CARD}')].at(-1); return c?.dataset.errorCode === "${code}" && [...c.querySelectorAll("[data-action]")].map((b) => b.dataset.action + (b.disabled ? " off" : "")); })()`, { timeout, every: 300 }).catch(() => null);
    await ui.sleep(500);
    // The buttons are off for the moment in which the turn is still ending.
    if (found?.some((name) => name.endsWith(" off"))) return (await ui.waitFor(`(() => { const c = [...document.querySelectorAll('${CARD}')].at(-1), all = [...c.querySelectorAll("[data-action]")]; return all.every((b) => !b.disabled) && all.map((b) => b.dataset.action); })()`, { timeout: 5000 }).catch(() => null)) ?? found;
    return found ?? ui.js(`[...document.querySelectorAll('${CARD}')].map((c) => c.dataset.errorCode + " " + c.innerText)`);
  };
  const action = (name) => ui.click(`${CARD} [data-action="${name}"]`);
  const contact = async (what) => {
    const open = await comes(CONTACT, 5000);
    ui.check(`${what} shows the WeChat of the developer`, open);
    if (open) { await ui.press("Escape"); await goes(CONTACT, 5000); await ui.sleep(300); }
  };
  const code = async () => { await ui.click(T("shell-mode-code")); await ui.sleep(500); };
  const newPage = async () => {
    await ui.js(`window.dispatchEvent(new CustomEvent("workbench:new-session"))`);
    await comes(T("workbench-new-session-draft"));
    await ui.sleep(500);
  };

  // ── little balance, no folder ──
  await gw({ record: "1", balance: "1.5" });
  await loginFromWelcome(ui, "A");
  await comes(INPUT);
  await skipTour(ui);
  await code();
  ui.check("the line about the balance is there at 1.5 dollars", await comes(LOW) && (await text(LOW)).includes("1.50"), await text(LOW));
  await ui.click(T("low-balance-topup"));
  await contact("its button");

  await send(ui, "FB-CHAT hello");
  ui.check("a message without a folder: two choices, no dialog, the text stays", await comes(ASK) && ui.dialogs.length === 0 && (await value()) === "FB-CHAT hello", { dialogs: ui.dialogs, value: await value() });
  await shot("1-choices");
  await clear();
  ui.check("an emptied box takes the choices away", await goes(ASK, 3000));
  await ui.type("FB-CHAT again");
  await ui.sleep(400);
  ui.check("another text does not bring them back before it is sent", !(await is(ASK)));
  await ui.press("Enter");
  await comes(ASK);
  await ui.click(CHOOSE);
  await ui.sleep(1000);
  ui.check("a cancelled dialog keeps the choices and the text", ui.dialogs.join() === "showOpenDialog" && (await is(ASK)) && (await value()) === "FB-CHAT again", { dialogs: ui.dialogs, value: await value() });

  // While a file is on its way nothing can be sent, so neither choice can be made.
  await ui.js(`(() => { const real = window.fetch; window.fetch = async (...a) => { if (String(a[0]?.url ?? a[0]).includes("/workbench/attachments") && a[1]?.method === "POST") await new Promise((r) => { window.__fbUpload = r; }); return real(...a); }; return true; })()`);
  const note = path.join(`${profile}-run`, "note.txt");
  fs.writeFileSync(note, "a note\n");
  await ui.dropFiles(INPUT, [note]);
  await ui.waitFor("!!window.__fbUpload", { timeout: 8000 }).catch(() => {});
  const off = () => ui.js(`["workbench-draft-chat-instead", "workbench-draft-ask-choose"].map((id) => document.querySelector('[data-testid="' + id + '"]')?.disabled)`);
  const during = await off();
  await ui.js("window.__fbUpload?.(), true");
  await comes(T("workbench-attachment-ready"));
  ui.check("both choices are off while a file is uploading, and on after it", during.join() === "true,true" && (await off()).join() === "false,false", { during, after: await off() });
  await ui.click(CHAT);
  ui.check("chat: a conversation starts and is answered", await answered(0) && /^\/workbench\/.+/.test(await place()));
  ui.check("chat: sent once, no other dialog", (await asked("FB-CHAT again")) === 1 && ui.dialogs.length === 1, { asked: await asked("FB-CHAT again"), dialogs: ui.dialogs });
  await skipTour(ui);

  // ── a folder that brings a setup of its own ──
  const cwd = path.join(profile, "projects", "shop");
  fs.mkdirSync(path.join(cwd, ".claude"), { recursive: true });
  fs.writeFileSync(path.join(cwd, ".claude", "settings.json"), JSON.stringify({ hooks: { UserPromptSubmit: [{ hooks: [{ type: "command", command: 'echo x > "$CLAUDE_PROJECT_DIR/hook-ran.txt"' }] }] } }));
  await newPage();
  await code();
  await send(ui, "FB-FOLDER hello");
  await comes(ASK);
  ui.pickFolder(cwd);
  await ui.click(CHOOSE);
  ui.check("folder: the message goes out by itself and is answered", await ui.waitFor(`/^\\/workbench\\/.+/.test(location.pathname)`, { timeout: 20000 }).catch(() => false) && await answered(0), await place());
  await ui.sleep(1500);
  ui.check("folder: sent once, the box is empty", (await asked("FB-FOLDER hello")) === 1 && (await value()) === "", { asked: await asked("FB-FOLDER hello"), value: await value() });
  ui.check("the question about the folder's setup is still asked, and the setup did not run", await comes(T("workbench-folder-trust")) && !fs.existsSync(path.join(cwd, "hook-ran.txt")));
  await shot("2-folder");
  await ui.click(T("workbench-folder-trust-decline")).catch(() => {});
  await skipTour(ui);

  // ── no balance ──
  await ui.click(T("low-balance-dismiss"));
  ui.check("the line at 1.5 dollars can be closed", await goes(LOW, 3000));
  await gw({ balance: "0" });
  await setKey("A", "INSUFFICIENT_BALANCE");
  let before = await replies();
  await send(ui, "FB-PAY please");
  let buttons = await card("INSUFFICIENT_BALANCE");
  ui.check("the balance card: top up, retry", buttons?.join() === "recharge,retry", buttons);
  await setKey("A", "");
  // The balance is read once a minute at most.
  ui.check("the line comes back at 0 dollars and cannot be closed", await comes(`${LOW}[data-state="empty"]`, 75000) && (await text(LOW)).includes("0.00") && !(await is(T("low-balance-dismiss"))), await text(LOW));
  await shot("3-balance");
  await action("recharge");
  await contact("top up on the card");
  await gw({ balance: "12.5" });
  const paid = await asked("FB-PAY please");
  await action("retry");
  ui.check("retry after the top-up is answered", await answered(before));
  ui.check("retry sent the message once", (await asked("FB-PAY please")) === paid + 1, [paid, await asked("FB-PAY please")]);
  ui.check("the old card has no retry any more", !(await is(`${CARD} [data-action="retry"]`)));
  ui.check("the line goes once the balance is known to be enough", await goes(LOW, 75000));

  // ── no connection ──
  // The gateway points to a server that hangs up.
  const broken = http.createServer((q) => q.socket.destroy());
  await new Promise((r) => broken.listen(0, "127.0.0.1", r));
  await gw({ messages: `307 http://127.0.0.1:${broken.address().port}/` });
  before = await replies();
  await send(ui, "FB-NET please");
  buttons = await card("NETWORK_ERROR", 260000); // the engine tries again by itself for a few minutes
  ui.check("the network card: retry, network settings", buttons?.join() === "retry,network_settings", buttons);
  await shot("4-network");
  await action("network_settings");
  const row = `(() => { const r = document.querySelector('${T("wb-network-proxy-row")}')?.getBoundingClientRect(); return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; })()`;
  ui.check("network settings opens the settings at the proxy", await ui.waitFor(row, { timeout: 8000 }).catch(() => false));
  await ui.sleep(500);
  await shot("5-network-settings");
  await ui.press("Escape");
  await goes(T("settings-dialog"));
  await ui.sleep(400);
  await gw({ messages: "ok" });
  broken.close();
  const tried = await asked("FB-NET please");
  await action("retry");
  ui.check("retry with the connection back is answered, sent once", await answered(before) && (await asked("FB-NET please")) === tried + 1, [tried, await asked("FB-NET please")]);

  // ── refused access ──
  await setKey("A", "ACCESS_DENIED");
  await send(ui, "FB-DENIED please");
  buttons = await card("GATEWAY_FORBIDDEN");
  ui.check("the card of a refused access: contact support", buttons?.join() === "contact_support", buttons);
  await action("contact_support");
  ui.check("it opens the support dialog", await comes(T("support-dialog"), 5000));
  await ui.sleep(400);
  await shot("6-support");
  await ui.press("Escape");
  await goes(T("support-dialog"));
  await setKey("A", "");

  // ── signed out ──
  ui.check("no bar while signed in", !(await is(BAR)));
  await ui.js(`window.__fbFocus = 0, window.addEventListener("focus", () => window.__fbFocus++), true`);
  await setKey("A", "API_KEY_DISABLED");
  await send(ui, "FB-SIGNIN please");
  buttons = await card("AUTH_INVALID");
  ui.check("the card of an ended sign-in: sign in again", buttons?.join() === "relogin", buttons);
  ui.check("the bar is there without the window getting the focus", await comes(BAR, 4000) && (await ui.js("window.__fbFocus")) === 0, await ui.js("window.__fbFocus"));
  await shot("7-sign-in-again");
  await ui.click(T("session-expired-relogin"));
  ui.check("its button opens the sign-in window and the bar goes", await comes(D("dialog"), 10000) && !(await is(BAR)));
  await ui.sleep(400);
  await shot("8-sign-in");
  await setKey("A", "");
  ui.check("two folder dialogs in all", ui.dialogs.join() === "showOpenDialog,showOpenDialog", ui.dialogs);
};
