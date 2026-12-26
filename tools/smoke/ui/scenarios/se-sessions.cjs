// Sessions as in the official app: a written title, renaming in the header, Ctrl+N and Alt/Ctrl+click, /resume of a
// terminal session with its messages, and a search that finds what was said and goes there.
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
/** What the terminal leaves behind for a session in `cwd` (synthetic). */
function cliSession(cwd) {
  const id = randomUUID(), base = { cwd, sessionId: id, gitBranch: "feature/checkout", version: "2.1.0", isSidechain: false, userType: "external" }, lines = [];
  let parentUuid = null, minute = 0;
  const add = (type, message) => { const uuid = randomUUID(); lines.push({ ...base, parentUuid, type, uuid, timestamp: `2026-01-02T03:${String(minute++).padStart(2, "0")}:00.000Z`, message }); parentUuid = uuid; };
  const say = (text) => add("assistant", { id: `msg_${randomUUID()}`, type: "message", role: "assistant", model: "claude-sonnet-4-5", content: [{ type: "text", text }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 5, output_tokens: 5 } });
  add("user", { role: "user", content: "where is the zebra handler" });
  say("The zebra handler is in checkout.ts, next to the quokka helper.");
  for (let i = 1; i <= 12; i++) { add("user", { role: "user", content: `question ${i}` }); say(`Answer ${i}.\n\n${"More about this part of the shop. ".repeat(12)}`); }
  lines.push({ type: "custom-title", customTitle: "Checkout repair", sessionId: id });
  const folder = path.join(process.env.CLAUDE_CONFIG_DIR, "projects", cwd.replace(/[^a-zA-Z0-9]/g, "-"));
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, `${id}.jsonl`), lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
  return id;
}

module.exports = async (ui) => {
  const out = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, shot = async (name) => { for (let i = 0; i < 2; i++) await ui.screenshot(path.join(out, name)), await ui.sleep(250); };
  const at = () => ui.js(`location.pathname.split("/").pop()`), value = () => ui.js(`document.querySelector('${T("workbench-composer-input")}').value`);
  const session = async (id) => (await ui.api(`/api/v1/workbench/sessions/${id}`)).body.data;
  const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
  if (!/profiles.se-cli$/.test(process.env.CLAUDE_CONFIG_DIR ?? "")) throw new Error("needs a scratch CLAUDE_CONFIG_DIR");
  fs.rmSync(process.env.CLAUDE_CONFIG_DIR, { recursive: true, force: true });
  const shop = path.join(path.dirname(process.env.FLUXGATE_STUDIO_USER_DATA), "se-shop");
  fs.mkdirSync(shop, { recursive: true });
  const git = (...args) => execFileSync("git", ["-C", shop, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { windowsHide: true });
  if (!fs.existsSync(path.join(shop, ".git"))) {
    fs.writeFileSync(path.join(shop, "checkout.ts"), "export {};\n");
    git("init", "-q"), git("add", "."), git("commit", "-qm", "first");
  }
  const cli = cliSession(shop);

  // ── a title is written after the first turn
  await loginFromWelcome(ui, "A");
  await gw({ title: "Repair the login page" });
  await firstTurn(ui, "please have a look at the login page");
  const first = await at(), header = `document.querySelector('${T("workbench-title-name")}')?.innerText.trim()`;
  const titled = await ui.waitFor(`${header} === "Repair the login page"`, { timeout: 30000 }).catch(() => false);
  await shot("se-title.png");
  ui.check("the session gets a written title", titled, await ui.js(header));
  ui.check("one small request without the session's tools", (await gwRequests()).filter((r) => r.kind === "title").length === 1);

  // ── a click on the title renames
  await ui.click(T("workbench-title-name"));
  await ui.waitFor(seen(T("workbench-title-input")));
  await ui.js(`document.querySelector('${T("workbench-title-input")}').select()`);
  await ui.type("Login work");
  await shot("se-rename.png");
  await ui.press("Enter");
  await ui.waitFor(`${header} === "Login work"`, { timeout: 8000 }).catch(() => {});
  ui.check("a click on the title in the header renames it", (await session(first)).title === "Login work", await ui.js(header));

  // ── Ctrl+N while the cursor is in the composer
  await ui.click(T("workbench-composer-input"));
  await ui.type("half a thought");
  await ui.press("N", { modifiers: ["control"] });
  const draft = await ui.waitFor(`location.pathname === "/workbench"`, { timeout: 5000 }).catch(() => false);
  ui.check("Ctrl+N opens a new session from the composer too", draft, await at());
  await gw({ title: "" });
  await firstTurn(ui, "second session");
  const second = await at();

  // ── Ctrl+click: own window, Alt+click: beside
  const row = (id) => T(`workbench-session-${id}`);
  await ui.click(row(first), { modifiers: ["control"] });
  let own;
  for (let i = 0; i < 60 && !own; i++) { own = ui.windows().find((w) => w.webContents.getURL().includes(`workbenchSession=${first}`)); await ui.sleep(250); }
  ui.check("Ctrl+click opens the session in its own window and leaves this one alone", !!own && (await at()) === second, ui.windows().map((w) => w.webContents.getURL()));
  own?.close();
  await ui.sleep(800);
  await ui.click(row(first), { modifiers: ["alt"] });
  await ui.waitFor(`document.querySelectorAll('${T("workbench-transcript")}').length === 2`, { timeout: 10000 }).catch(() => {});
  await ui.sleep(800);
  await shot("se-split.png");
  ui.check("Alt+click opens it beside the current one", (await ui.js(`document.querySelectorAll('${T("workbench-transcript")}').length`)) === 2);
  await ui.js(`document.getElementById("__nuxt").__vue_app__.config.globalProperties.$router.push("/workbench")`);

  // ── /resume
  await ui.click(T("workbench-sidebar-new"));
  await ui.sleep(500);
  await ui.click(T("workbench-composer-input"));
  await ui.type("/resume");
  await ui.sleep(400);
  await shot("se-slash.png");
  const commands = await ui.js(`[...document.querySelectorAll('[role="option"]')].map((e) => e.innerText)`);
  ui.check("the menu offers /resume and no /loop", commands.some((c) => c.includes("resume")) && !commands.some((c) => /\/?loop\b/.test(c)), commands);
  await ui.press("Enter");
  await ui.waitFor(seen(T(`resume-item-${cli}`)), { timeout: 10000 });
  await ui.sleep(500);
  await shot("se-resume.png");
  const listed = await ui.js(`document.querySelector('${T(`resume-item-${cli}`)}').innerText`);
  ui.check("the list shows title, folder, branch and where it left off", ["Checkout repair", "se-shop", "feature/checkout", "Answer 12"].every((t) => listed.includes(t)), listed);
  await ui.type("nothing like this");
  ui.check("the search narrows the list", await ui.waitFor(seen(T("resume-empty")), { timeout: 5000 }).catch(() => false));
  await shot("se-resume-empty.png");
  await ui.js(`document.querySelector('${T("resume-input")}').select()`);
  await ui.type("checkout");
  await ui.waitFor(seen(T(`resume-item-${cli}`)), { timeout: 5000 });
  await ui.press("Enter");
  await ui.waitFor(`document.querySelector('${T("workbench-transcript")}')?.innerText.includes("Answer 12")`, { timeout: 20000 });
  await ui.sleep(800);
  await shot("se-resumed.png");
  const imported = await at(), record = await session(imported);
  ui.check("it opens as a session in the terminal's folder, with its messages", record.title === "Checkout repair" && same(record.cwd, shop) && record.model === "claude-sonnet-4-5", [record.title, record.cwd, record.model]);
  const before = (await gwRequests()).length;
  await gw({ find: "next to the quokka helper" });
  await send(ui, "go on please");
  const answered = await ui.waitFor(`[...document.querySelectorAll('${T("workbench-transcript")}')].some((t) => t.innerText.includes("MOCK-REPLY"))`, { timeout: 60000, every: 300 }).catch(() => false);
  const main = (await gwRequests()).slice(before).filter((r) => r.kind === "main");
  ui.check("the next request carries the old conversation", answered && main.length > 0 && main.every((r) => r.found === true), main);
  await shot("se-continued.png");
  await ui.click(T("workbench-sidebar-new"));
  await ui.click(T("workbench-sidebar-resume"));
  await ui.click(T(`resume-item-${cli}`));
  await ui.waitFor(`location.pathname.endsWith("${imported}")`, { timeout: 10000 }).catch(() => {});
  ui.check("chosen again, the same session opens", (await at()) === imported, await at());
  const pick = async () => {
    await ui.click(T("workbench-sidebar-new"));
    await ui.click(T("workbench-sidebar-resume"));
    await ui.click(T(`resume-item-${cli}`));
    await ui.waitFor(`location.pathname !== "/workbench"`, { timeout: 15000 }).catch(() => {});
    await ui.sleep(800);
  };
  await send(ui, "/clear");
  await ui.waitFor(seen(T("workbench-conversation-reset")), { timeout: 30000 });
  await ui.sleep(800);
  await pick();
  await shot("se-resumed-after-clear.png");
  ui.check("also after /clear", (await at()) === imported && (await ui.js(seen(T("workbench-conversation-reset")))), await at());
  await ui.click(T("workbench-conversation-restore"));
  await ui.waitFor(`document.querySelector('${T("workbench-transcript")}')?.innerText.includes("go on please")`, { timeout: 20000 });

  // ── a new session in a git folder works in the folder itself
  await ui.click(T("workbench-sidebar-new"));
  await ui.click(T("workbench-draft-folder"));
  const inMenu = `[...document.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="option"]')].find((e) => e.innerText.includes("se-shop"))`;
  await ui.waitFor(`!!${inMenu}`, { timeout: 5000 });
  await ui.js(`${inMenu}.setAttribute("data-t", "shop")`);
  await ui.click('[data-t="shop"]');
  await ui.waitFor(`[...document.querySelectorAll("input")].some((i) => i.value.includes("se-shop"))`, { timeout: 8000 });
  await ui.sleep(1500);
  await shot("se-new-in-folder.png");
  await send(ui, "in the shop");
  await ui.waitFor(`location.pathname !== "/workbench" && [...document.querySelectorAll('${T("workbench-transcript")}')].some((t) => t.innerText.includes("MOCK-REPLY"))`, { timeout: 60000, every: 300 }).catch(() => {});
  const inShop = await session(await at());
  ui.check("a new session works in the project folder, not in a worktree", inShop.title === "in the shop" && same(inShop.cwd, shop) && !inShop.worktreePath && git("worktree", "list").toString().trim().split("\n").length === 1, [inShop.title, inShop.cwd, inShop.worktreePath]);

  // ── search in what was said
  await ui.click(T("workbench-sidebar-new"));
  await ui.click(T("workbench-sidebar-search-trigger"));
  await ui.waitFor(seen(T("workbench-search-input")));
  await ui.sleep(300);
  await ui.type("quokka helper");
  const hit = T(`workbench-search-message-${imported}`);
  await ui.waitFor(seen(hit), { timeout: 8000 });
  await ui.sleep(300);
  await shot("se-search.png");
  await ui.click(hit);
  const inView = `(() => { const t = document.querySelector('${T("workbench-transcript")}'), e = t && [...t.querySelectorAll("p")].find((p) => p.textContent.includes("quokka helper")); if (!e) return false; const a = e.getBoundingClientRect(), b = t.getBoundingClientRect(); return a.top >= b.top && a.bottom <= b.bottom; })()`;
  const found = await ui.waitFor(inView, { timeout: 10000 }).catch(() => false);
  await ui.sleep(900);
  await shot("se-search-opened.png");
  ui.check("a word from an old reply finds the session and shows that message", found && (await ui.js(inView)) && (await at()) === imported);
  await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, type: "session.archive", commandId: randomUUID(), clientId: "ui-test", clientKind: "desktop", sessionId: imported }) });
  await ui.click(T("workbench-sidebar-search-trigger"));
  await ui.waitFor(seen(T("workbench-search-input")));
  await ui.sleep(300);
  await ui.type("quokka helper");
  await ui.waitFor(seen(hit), { timeout: 8000 }).catch(() => {});
  await ui.sleep(300);
  await shot("se-search-archived.png");
  ui.check("an archived session is found too, marked as archived", await ui.js(`document.querySelector('${hit}')?.innerText.includes("已归档") === true`));
  await ui.press("Escape");
  await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, type: "session.delete", commandId: randomUUID(), clientId: "ui-test", clientKind: "desktop", sessionId: imported }) });
  await ui.sleep(800);
  await pick();
  const opened = await ui.waitFor(`document.querySelector('${T("workbench-transcript")}')?.innerText.includes("Answer 12")`, { timeout: 20000 }).catch(() => false);
  await ui.sleep(500);
  await shot("se-resumed-after-delete.png");
  ui.check("a deleted one can be opened again from the terminal's list", opened && (await at()) !== imported, await at());
};
