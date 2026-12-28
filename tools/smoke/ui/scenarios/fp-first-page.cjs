// The first page as a new customer meets it: ordinary chat, a mode switch one can read, three examples until the first
// conversation, no control that cannot be used; and somebody who already worked in folders, who comes to Code.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { gw, gwRequests, loginFromWelcome, seen, send, skipTour, splashGone } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const INPUT = T("workbench-composer-input"), EXAMPLES = T("workbench-draft-examples"), CHAT = T("shell-mode-chat"), CODE = T("shell-mode-code"), WORKTREE = T("workbench-draft-worktree"), GITHUB = T("workbench-add-github-issue");

module.exports = async (ui) => {
  const profile = process.env.FLUXGATE_STUDIO_USER_DATA, out = `${profile}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, `fp-${name}.png`)); await ui.sleep(300); } };
  const is = (selector) => ui.js(seen(selector));
  const until = (what, timeout = 10000) => ui.waitFor(what, { timeout, every: 200 }).then(() => true, () => false);
  const gone = (selector, timeout) => until(`!(${seen(selector)})`, timeout);
  const value = () => ui.js(`document.querySelector('${INPUT}').value`);
  const clear = async () => { await ui.click(INPUT); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); await ui.sleep(300); };
  const mode = () => ui.js(`["chat", "code"].find((m) => document.querySelector('[data-testid="shell-mode-' + m + '"]')?.getAttribute("aria-pressed") === "true")`);
  const size = async (w, h) => { ui.win().setContentSize(w, h); await until(`innerWidth === ${w}`, 5000); await ui.sleep(700); };
  const language = async (lang) => {
    await ui.click(T("sidebar-account-btn"));
    await ui.sleep(800);
    await ui.click(T("account-menu-settings"));
    await until(seen(T("settings-dialog")), 8000);
    await ui.js(`document.querySelector('${T("settings-tab-general")}').scrollIntoView({ block: "center" })`);
    await ui.sleep(300);
    await ui.click(T("settings-tab-general"));
    await ui.sleep(500);
    await ui.js(`document.querySelector('${T(`settings-ui-lang-${lang}`)}').scrollIntoView({ block: "center" })`);
    await ui.click(T(`settings-ui-lang-${lang}`));
    await ui.sleep(500);
    await ui.click(T("settings-dialog-close"));
    await gone(T("settings-dialog"));
    await ui.sleep(500);
  };
  const reload = async () => {
    await ui.js("window.__old = true, location.reload()").catch(() => {});
    await until("!window.__old && document.readyState === 'complete'", 30000);
    await until(seen(INPUT), 30000);
    await splashGone(ui);
    await ui.sleep(1500);
  };
  const newPage = async () => {
    await ui.js(`window.dispatchEvent(new CustomEvent("workbench:new-session"))`);
    await until(seen(T("workbench-new-session-draft")));
    await ui.sleep(700);
  };
  const choose = async (dir) => {
    ui.pickFolder(dir);
    await ui.click(T("workbench-draft-folder"));
    await ui.sleep(300);
    await ui.click(T("workbench-draft-choose-folder"));
    await until(`document.querySelector(".wb-draft__folder-wrap input")?.value.includes(${JSON.stringify(path.basename(dir))})`);
    await ui.sleep(1200);
  };
  /** Brand, switch and collapse button of the sidebar, and what the switch shows. */
  const head = () => ui.js(`(() => {
    const box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.right].map(Math.round); };
    const drawn = (e) => !!e.getClientRects().length, all = (s) => [...document.querySelectorAll(".sh-sidebar-head " + s)];
    const at = [box(".sh-brand"), box(".sh-sidebar-head .sh-mode-switch"), box('${T("sidebar-collapse-btn")}')], frame = box(".sh-sidebar-head"), controls = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--titlebar-controls-left")) || 0;
    return { at, frame, apart: at[1][1] > at[1][0] && at.filter(([l, r]) => r > l).every(([l, r], i, row) => l >= (row[i - 1]?.[1] ?? controls) && r <= frame[1]), words: all(".sh-mode-switch__word").filter(drawn).map((e) => e.textContent), icons: all(".sh-mode-switch__icon").filter(drawn).length,
      height: Math.round(document.querySelector(".sh-sidebar-head .sh-mode-switch__item").getBoundingClientRect().height), names: all(".sh-mode-switch__item").map((e) => e.getAttribute("aria-label")) };
  })()`);
  /** The row of examples is whole, inside the window, below the box and away from the pet. */
  const row = () => ui.js(`(() => {
    const box = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; };
    const buttons = [...document.querySelectorAll('${EXAMPLES} button')], at = buttons.map(box), composer = box(document.querySelector('${T("workbench-composer")}')), pet = document.querySelector(".wb-pet__sprite"), p = pet && box(pet);
    return { at, composer, pet: p, ok: at.length === 3 && new Set(at.map((r) => r.t)).size === 1 && at.every((r) => r.t >= composer.b && r.b <= innerHeight && r.l >= composer.l && r.r <= innerWidth && (!p || r.r <= p.l || r.l >= p.r || r.t >= p.b)),
      free: buttons.every((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }) };
  })()`);

  await loginFromWelcome(ui, "A");
  await until(seen(INPUT));
  await skipTour(ui);
  await gw({ record: "1", messages: "ok" });

  // ── a new account
  ui.check("a new profile starts in chat", (await mode()) === "chat" && (await ui.js(`localStorage.getItem("fluxgate-agent:app-mode")`)) === null, await mode());
  ui.check("three examples are there", await until(seen(EXAMPLES)) && (await ui.js(`document.querySelectorAll('${EXAMPLES} button').length`)) === 3);
  for (const [lang, words] of [["zh", ["聊天", "Code"]], ["en", ["Chat", "Code"]]]) {
    if (lang === "en") await language("en");
    for (const [w, h] of [[1400, 860], [900, 640]]) {
      await size(w, h);
      const top = await head(), below = await row();
      ui.check(`${lang}, ${w} px: the switch shows words, nothing overlaps`, top.apart && top.words.join() === words.join() && top.icons === 0 && top.height === 24, top);
      ui.check(`${lang}, ${w} px: the examples stand whole below the box, away from the pet`, below.ok && below.free, below);
      await shot(`chat-${lang}-${w}`);
    }
    // Every width between: the words come only where they have room.
    const widths = [];
    for (let w = 180; w <= 340; w += 4) {
      await ui.js(`Object.assign(document.querySelector('${T("sidebar-panel")}').style, { transition: "none", minWidth: 0, width: "${w}px" })`);
      await ui.sleep(60);
      const h = await head();
      if (!h.apart || h.words.length + h.icons !== 2) widths.push([w, h]);
    }
    ui.check(`${lang}: brand, switch and collapse button never meet, 180 to 340 px`, !widths.length, widths);
    await ui.js(`Object.assign(document.querySelector('${T("sidebar-panel")}').style, { transition: "", minWidth: "", width: "" })`);
  }
  await language("zh");
  // Narrower than the user can make it by hand: only a small window does that.
  await ui.js(`document.querySelector('${T("sidebar-panel")}').style.width = "156px"`);
  await ui.sleep(400);
  const narrow = await head();
  ui.check("a sidebar of 156 px shows icons", narrow.apart && narrow.icons === 2 && !narrow.words.length && narrow.names[0] === "聊天：问问题、写东西", narrow);
  await shot("sidebar-156");
  // The same row beside the window buttons of a Mac, on every system.
  const root = "document.documentElement", before = await ui.js(`(() => { const e = ${root}, was = [e.className, e.style.cssText]; e.classList.add("os-darwin"); e.style.setProperty("--titlebar-controls-left", "78px"); return was; })()`), mac = [];
  for (let w = 156; w <= 340; w += 4) {
    await ui.js(`Object.assign(document.querySelector('${T("sidebar-panel")}').style, { transition: "none", minWidth: 0, width: "${w}px" })`);
    await ui.sleep(60);
    const h = await head();
    if (!h.apart || h.words.length + h.icons !== 2 || (w >= 300 && h.words.length !== 2)) mac.push([w, h]);
    if (w === 156 || w === 220 || w === 300) await shot(`mac-sidebar-${w}`);
  }
  ui.check("beside the window buttons of a Mac nothing meets, 156 to 340 px", !mac.length, mac);
  await ui.js(`(() => { const e = ${root}, was = ${JSON.stringify(before)}; e.className = was[0]; e.style.cssText = was[1]; Object.assign(document.querySelector('${T("sidebar-panel")}').style, { transition: "", minWidth: "" }); })()`);
  await ui.js(`document.querySelector('${T("sidebar-panel")}').style.width = ""`);
  await size(1400, 860);
  await ui.click(T("sidebar-collapse-btn"));
  await until(seen(T("sidebar-expand-btn")));
  await ui.sleep(500);
  const rail = await ui.js(`(() => { const s = document.querySelector(".sh-rail-mode"); return { icons: [...s.querySelectorAll("svg")].filter((e) => e.getClientRects().length).length, words: s.innerText.trim() }; })()`);
  ui.check("the rail shows icons", rail.icons === 2 && !rail.words, rail);
  await shot("rail");
  await ui.click(T("sidebar-expand-btn"));
  await until(seen(T("sidebar-collapse-btn")));

  // ── the examples
  await ui.js(`window.__picked = 0, document.addEventListener("click", (e) => { if (e.target.matches?.('input[type="file"]')) { e.preventDefault(); window.__picked++; } }, true), true`);
  const asked = (await gwRequests()).length;
  for (const [name, text, picks] of [["summarize", "请用简单的话总结这份文件，列出最重要的几点。", 1], ["report", "帮我写一份工作周报。先问我这周做了什么，再整理成条理清楚的文字。", 0], ["improve", "帮我把下面这段话改得更清楚、更礼貌：\n", 0]]) {
    const before = await ui.js("window.__picked"), at = await ui.rect(T("workbench-composer"));
    await ui.click(T(`workbench-draft-example-${name}`));
    await ui.sleep(500);
    const now = await ui.js(`(() => { const e = document.querySelector('${INPUT}'); return { value: e.value, focus: document.activeElement === e, end: e.selectionStart === e.value.length && e.selectionEnd === e.value.length, picked: window.__picked - ${before} }; })()`);
    ui.check(`example ${name}: the request is in the box, the cursor behind it`, now.value === text && now.focus && now.end && now.picked === picks, now);
    ui.check(`example ${name}: the row goes and the page does not move`, !(await is(EXAMPLES)) && (name === "improve" || Math.abs((await ui.rect(T("workbench-composer"))).y - at.y) < 2));
    await clear();
    ui.check(`example ${name}: an empty box brings the row back`, await until(seen(EXAMPLES), 3000));
  }
  ui.check("no example was sent", (await gwRequests()).length === asked && (await ui.js("location.pathname")) === "/workbench");
  const note = path.join(out, "note.txt");
  fs.writeFileSync(note, "a note\n");
  await ui.dropFiles(INPUT, [note]);
  ui.check("none beside an attachment", await until(seen(T("workbench-attachment-ready"))) && !(await is(EXAMPLES)));
  await ui.click(`${T("workbench-attachment-ready")} button:last-of-type`);
  ui.check("back without it", await until(seen(EXAMPLES), 3000));

  // ── a click on the mode that is open already is a choice too
  await ui.click(CHAT);
  await ui.sleep(300);
  ui.check("a click on the open mode is remembered", (await ui.js(`localStorage.getItem("fluxgate-agent:app-mode")`)) === "chat");

  // ── what cannot be used is not there
  await ui.click(CODE);
  await ui.sleep(600);
  ui.check("Code without a folder: no examples, no worktree control", !(await is(EXAMPLES)) && !(await is(WORKTREE)) && await is(T("workbench-draft-folder")));
  await shot("code-zh");
  await ui.click(T("workbench-composer-add"));
  await until(seen(T("workbench-add-files")));
  ui.check("no GitHub entry without gh", !(await is(GITHUB)));
  const reached = [];
  for (let i = 0; i < 4; i++) { await ui.press("Down"); await ui.sleep(120); reached.push(await ui.js("document.activeElement?.dataset.testid ?? null")); }
  const entries = ["workbench-add-files", "workbench-add-folder", "workbench-add-slash", "workbench-add-plugins"], from = entries.indexOf(reached[0]);
  ui.check("the arrow keys go from entry to entry", from >= 0 && reached.every((id, i) => id === entries[(from + i) % 4]), reached);
  await shot("add-menu");
  await ui.press("Escape");
  await ui.sleep(300);
  const plain = path.join(profile, "projects", "plain"), repo = path.join(profile, "projects", "shop");
  for (const dir of [plain, repo]) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(repo, "a.txt"), "a\n");
  const git = (...args) => execFileSync("git", ["-C", repo, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { windowsHide: true });
  git("init", "-q"), git("add", "."), git("commit", "-qm", "first");
  await choose(plain);
  ui.check("no worktree control with an ordinary folder", !(await is(WORKTREE)));

  // ── the first message
  await ui.click(CHAT);
  await ui.sleep(600);
  await send(ui, "FP-HELLO");
  const answered = () => until(`/^\\/workbench\\/.+/.test(location.pathname) && document.body.innerText.includes("MOCK-REPLY")`, 60000);
  await ui.sleep(300);
  ui.check("Enter sends it: no question, no dialog", !(await is(T("workbench-draft-ask-folder"))) && await answered() && (await gwRequests()).filter((r) => r.kind === "main" && r.userText?.includes("FP-HELLO")).length === 1 && ui.dialogs.join() === "showOpenDialog", ui.dialogs);
  await skipTour(ui);
  await newPage();
  ui.check("no examples after the first conversation", (await mode()) === "chat" && !(await is(EXAMPLES)));
  await reload();
  if (!(await is(T("workbench-new-session-draft")))) await newPage();
  ui.check("nor after a new start", (await mode()) === "chat" && !(await is(EXAMPLES)));

  // ── a repository
  await ui.click(CODE);
  await ui.sleep(500);
  await choose(repo);
  ui.check("a repository has the worktree control", await is(WORKTREE));
  await ui.click(T("workbench-draft-worktree-input"));
  await ui.sleep(300);
  await shot("code-repo");
  await send(ui, "FP-TREE");
  await answered();
  await ui.sleep(500);
  const list = (await ui.api("/api/v1/workbench/sessions")).body.data, id = await ui.js(`location.pathname.split("/").pop()`), made = list.find((s) => s.id === id);
  ui.check("ticked, the session gets a worktree of its own", !!made?.worktreePath && git("worktree", "list").toString().trim().split("\n").length === 2, [made?.cwd, made?.worktreePath]);

  // ── the next start in Code: the repository is chosen again and looked at again
  await newPage();
  await reload();
  ui.check("after a new start the repository still has the worktree control", await until(`!!document.querySelector('${WORKTREE}')`, 10000) && (await mode()) === "code", await mode());

  // ── an older profile: folders, and no mode was ever stored
  await newPage();
  await ui.click(INPUT);
  await ui.type("half a thought");
  await ui.sleep(500);
  await ui.js(`localStorage.removeItem("fluxgate-agent:app-mode")`);
  await reload();
  ui.check("somebody with folder sessions starts in Code, and the text stays", await until(`document.querySelector('${CODE}')?.getAttribute("aria-pressed") === "true"`) && (await value()) === "half a thought" && (await ui.js(`localStorage.getItem("fluxgate-agent:app-mode")`)) === "code", [await mode(), await value()]);
  const chosen = () => ui.js(`(() => { const e = document.querySelector('${T("workbench-draft-folder")}'); return e?.value || e?.innerText || ""; })()`);
  ui.check("the folder of the last session is still chosen", /shop/.test(await chosen()), await chosen());
  await shot("older-profile");
};
