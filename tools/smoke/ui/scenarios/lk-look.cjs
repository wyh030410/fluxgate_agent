// What the user has to see at 1400, 1100 and 900 px, in both languages: the row below the message box of a new session,
// a conversation, a question and a plan next to the folder-trust card, the text and the font of approval cards, notices
// that say what happened, and a search result that is gone by the time it is opened.
const path = require("node:path");
const { goTo, gw, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const { command, projectSession, toolMode } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const TRUST = T("workbench-folder-trust"), VIEW = T("workbench-transcript");

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, `lk-${name}.png`)); await ui.sleep(300); } };
  const text = (selector) => ui.js(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? null`);
  const until = (what, timeout = 30000) => ui.waitFor(what, { timeout, every: 200 }).then(() => true, () => false);
  const size = async (w, h = 860) => { ui.win().setContentSize(w, h); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const first = new Set(["en", "zh"]);
  const language = async (lang) => {
    await ui.click(T("sidebar-account-btn"));
    await ui.sleep(800);
    await ui.click(T("account-menu-settings"));
    await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
    await ui.click(T("settings-tab-general"));
    await ui.sleep(500);
    await ui.js(`document.querySelector('${T(`settings-ui-lang-${lang}`)}').scrollIntoView({ block: "center" })`);
    await ui.click(T(`settings-ui-lang-${lang}`));
    await ui.sleep(500);
    // The dialog has the pages of the workbench once one of them was opened.
    if (first.has(lang)) await ui.click(T("settings-tab-workbench")).then(() => ui.sleep(1500), () => {});
    const tabs = first.delete(lang) ? await ui.js(`[...document.querySelectorAll('[data-testid^="settings-tab-"]')].map((e) => [e.dataset.testid.slice(13), e.textContent.trim()])`) : [];
    const defaults = tabs.find(([, label]) => /默认值与权限|Defaults & permissions/.test(label))?.[0];
    if (tabs.length) ui.check(`settings, ${lang}: the page of the defaults is listed`, !!defaults, tabs);
    if (defaults) for (const [tab, words] of [[defaults, { en: /Each click, entry and script on an external site needs your approval/, zh: /外部网站上的每次点击、输入和脚本都要你逐一同意/ }], ["wb-code", { en: /commits a fix in the session. Nothing is pushed or posted/, zh: /在会话里提交修复；不会自动推送/ }]]) {
      await ui.js(`document.querySelector('${T(`settings-tab-${tab}`)}').scrollIntoView({ block: "center" })`);
      await ui.sleep(300);
      await ui.click(T(`settings-tab-${tab}`));
      await ui.sleep(1500);
      const at = await ui.js(`(() => { const e = [...document.querySelectorAll('${T("settings-dialog")} *')].filter((x) => ${words[lang]}.test(x.textContent)).at(-1); e?.scrollIntoView({ block: "center" }); return e?.innerText ?? null; })()`);
      ui.check(`settings, ${lang}: ${tab} page says what really happens`, !!at, at);
      await shot(`settings-${tab}-${lang}`);
    }
    await ui.click(T("settings-dialog-close"));
    await ui.sleep(700);
  };
  /** Wholly inside what the user sees: the window, and every box around it that cuts off. */
  const visible = (find) => ui.js(`(() => {
    const el = ${find};
    if (!el) return "missing";
    const r = el.getBoundingClientRect();
    if (!r.height) return "no height";
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (getComputedStyle(p).overflowY === "visible") continue;
      const b = p.getBoundingClientRect();
      if (r.top < b.top - 1 || r.bottom > b.bottom + 1) return \`cut by \${p.className} (\${Math.round(r.top)}-\${Math.round(r.bottom)} in \${Math.round(b.top)}-\${Math.round(b.bottom)})\`;
    }
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!at && (el.contains(at) || at.contains(el));
  })()`);
  const last = (selector) => `[...document.querySelectorAll(${JSON.stringify(selector)})].at(-1)`;
  const idle = async () => { await until(`!document.querySelector('${T("workbench-composer-stop")}')`, 40000); await ui.sleep(700); };

  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  if (await ui.js(seen(T("shell-mode-code")))) await ui.click(T("shell-mode-code"));

  // ── the row below the message box of a new session
  const row = () => ui.js(`(() => {
    const input = document.querySelector('.wb-draft__folder-wrap input'), box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.bottom)]; };
    const canvas = document.createElement("canvas").getContext("2d"), css = getComputedStyle(input);
    canvas.font = css.font;
    const room = input.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const line = document.querySelector(".wb-composer__row").getBoundingClientRect();
    // Every label and button of the row, as drawn.
    const parts = [...document.querySelectorAll(".wb-draft__left > *, .wb-composer__pickers button")].filter((e) => e.getClientRects().length).map((e) => ({ name: e.innerText?.trim() || e.dataset.testid || "folder", at: box(e), cut: e.scrollWidth > e.clientWidth + 1 }));
    const over = [];
    for (const a of parts) for (const b of parts) if (a !== b && a.at[0] < b.at[0] + 0 && a.at[1] > b.at[0] && a.at[2] < b.at[3] && a.at[3] > b.at[2]) over.push([a.name, b.name]);
    return { label: Math.ceil(canvas.measureText(input.value || input.placeholder).width), room: Math.floor(room), ellipsis: css.textOverflow, over, outside: parts.filter((p) => p.at[1] > line.right + 1 || p.at[0] < line.left - 1).map((p) => p.name), cut: parts.filter((p) => p.cut).map((p) => p.name), parts };
  })()`);
  for (const lang of ["en", "zh"]) {
    if (lang === "en") await language("en"); else await language("zh");
    for (const w of [1400, 1100, 900]) {
      await size(w);
      const r = await row();
      ui.check(`new session, ${lang}, ${w} px: 'Folder' is whole, nothing overlaps or sticks out`, r.room >= r.label && !r.over.length && !r.outside.length && !r.cut.length, r);
      await shot(`new-${w}-${lang}`);
    }
  }

  // ── a folder that brings a setup: the conversation stays visible
  await gw({ messages: "ok" });
  const settings = { permissions: { allow: Array.from({ length: 45 }, (_, i) => `Bash(tool-${i}:*)`) }, hooks: { Stop: [{ hooks: [{ type: "command", command: "echo made-by-the-folder" }] }] } };
  const NOTICE = ".wb-notice[data-notice]";
  const clearNotices = async () => { for (let i = 0; i < 12 && await ui.js(seen(NOTICE)); i++) { await ui.click(`${NOTICE} .icon`); await ui.sleep(250); } };
  const { sessionId, projectId } = await projectSession(ui, path.join(RUN, "shop"), { "a.txt": "one\n", ".claude/settings.json": JSON.stringify(settings) }, "default");
  await size(900, 700);
  await ui.waitFor(seen(TRUST), { timeout: 15000 });
  ui.check("before the first message the card lists everything", (await text(TRUST)).includes("made-by-the-folder") && (await text(TRUST)).includes("tool-44"), await text(TRUST));
  await shot("trust-first-900-zh");
  await send(ui, "hello there");
  await until(`${last(`${VIEW} p`)}?.innerText.includes("MOCK-REPLY")`);
  await idle();
  await shot("trust-reply-900-zh");
  const mine = `${last(T("workbench-message-user"))}`, reply = `[...document.querySelectorAll('${VIEW} p')].filter((e) => e.innerText.includes("MOCK-REPLY")).at(-1)`;
  ui.check("undecided, 900x700: the message and its answer are visible", (await visible(mine)) === true && (await visible(reply)) === true, [await visible(mine), await visible(reply)]);
  const compact = await ui.js(`document.querySelector('${TRUST}')?.getBoundingClientRect().height`);
  ui.check("the card is one line now, with both ways on", compact > 0 && compact < 66 && await ui.js(seen(T("workbench-folder-trust-review"))) && await ui.js(seen(T("workbench-folder-trust-decline"))) && !(await ui.js(seen(T("workbench-folder-trust-accept")))), compact);

  const ask = { questions: [{ question: "Which color should the shop have?", header: "Color", multiSelect: false, options: ["Red", "Green", "Blue", "Yellow"].map((label) => ({ label, description: `${label} walls and a ${label.toLowerCase()} door for the shop` })) }] };
  await clearNotices();
  await gw(toolMode("AskUserQuestion", ask));
  await send(ui, "ask me");
  const question = `[...document.querySelectorAll('.wb-approval-host[data-kind="question"] *')].find((e) => !e.children.length && e.textContent.includes("Which color"))`;
  await until(question);
  for (const lang of ["zh", "en"]) {
    if (lang === "en") await language("en");
    for (const w of [1400, 1100, 900]) {
      await size(w);
      await shot(`trust-question-${w}-${lang}`);
      ui.check(`a waiting question is whole next to the card, ${lang}, ${w} px`, (await visible(question)) === true && (await ui.js(`document.querySelector('${TRUST}').getBoundingClientRect().height`)) < 66, await visible(question));
      const head = await ui.js(`(() => { const card = document.querySelector('${TRUST}'), t = card.querySelector("h3"); return { cut: t.scrollWidth > t.clientWidth + 1, text: t.innerText }; })()`);
      ui.check(`its title is not cut, ${lang}, ${w} px`, !head.cut, head);
    }
  }
  await gw({ messages: "ok" });

  // Reading it takes room, but never all of it.
  await size(900, 700);
  await ui.click(T("workbench-folder-trust-review"));
  await ui.sleep(500);
  await shot("trust-review-900-en");
  const open = await ui.js(`(() => { const c = document.querySelector('${TRUST}').getBoundingClientRect(), a = document.querySelector('${T("workbench-folder-trust-accept")}')?.getBoundingClientRect(), v = document.querySelector('${VIEW}').getBoundingClientRect(); return { accept: !!a && a.bottom <= c.bottom && a.bottom <= innerHeight, transcript: Math.round(v.height) }; })()`);
  ui.check("'Review' opens the list with its answers", open.accept && (await visible(`document.querySelector('${T("workbench-folder-trust-accept")}')`)) === true && (await text(TRUST)).includes("tool-44"), open);
  await ui.click(T("workbench-folder-trust-review"));
  await ui.sleep(300);
  ui.check("and closes it again", (await ui.js(`document.querySelector('${TRUST}').getBoundingClientRect().height`)) < 66);
  await size(900);
  await command(ui, "turn.interrupt", { sessionId }).catch(() => {});
  await idle();
  await language("zh");

  // ── the approval card of a command
  await size(1100);
  await clearNotices();
  await send(ui, "never mind");
  await ui.sleep(1000);
  await idle();
  await clearNotices();
  await gw(toolMode("PowerShell", { command: "Remove-Item -Recurse -Force .\\build", description: "Clean" }));
  await send(ui, "clean up");
  await until(seen(T("workbench-approval-command")));
  await ui.sleep(500);
  const reason = await text(T("workbench-approval-reason"));
  ui.check("the reason for a dangerous PowerShell command is in Chinese", !!reason && /递归删除/.test(reason) && !/[A-Za-z]{4}/.test(reason), reason);
  await ui.js(`document.querySelector('${T("workbench-approval-details-collapse")} button')?.click()`);
  await ui.sleep(500);
  const fonts = await ui.js(`[...document.querySelectorAll('.wb-approval code, .wb-approval pre')].map((e) => getComputedStyle(e).fontFamily)`);
  ui.check("its code has the font of the interface", fonts.length > 1 && fonts.every((f) => f !== "monospace" && f === fonts[0]), fonts);
  await shot("command-1100-zh");

  // ── the app's own notice says what happened
  ui.check("the open session does not announce its own question", !/需要你审批/.test((await text(NOTICE)) ?? ""), await text(NOTICE));
  await goTo(ui, "/workbench");
  await ui.sleep(700);
  const notice = await text(NOTICE);
  ui.check("a waiting approval is announced as one", /需要你审批/.test(notice ?? "") && !/已完成/.test(notice), notice);
  await shot("notice-approval-1100-zh");
  await goTo(ui, `/workbench/${sessionId}`);
  await ui.click(T("workbench-approval-deny"));
  await gw({ messages: "ok" });
  await idle();
  await goTo(ui, "/workbench");
  await ui.sleep(700);
  ui.check("an answered approval is not announced any more", !/需要你审批/.test((await text(NOTICE)) ?? ""), await text(NOTICE));
  await goTo(ui, `/workbench/${sessionId}`);
  await clearNotices();
  await gw({ messages: "404-model" });
  await send(ui, "one more");
  await until(seen(T("workbench-error-card")), 60000);
  await until(seen(NOTICE), 8000);
  const failed = await text(NOTICE);
  ui.check("a turn that ended with an error is not 'completed'", /出错/.test(failed ?? "") && !/已完成/.test(failed), failed);
  await language("en");
  for (const w of [1400, 900]) { await size(w); await shot(`notice-error-${w}-en`); }
  ui.check("nor in English", /stopped with an error/i.test((await text(NOTICE)) ?? "") && !/complete/i.test(await text(NOTICE)), await text(NOTICE));
  await clearNotices();
  await gw({ messages: "ok" });
  await send(ui, "and again");
  await idle();
  await until(seen(NOTICE), 8000);
  ui.check("a good end still is", /completed/i.test((await text(NOTICE)) ?? ""), await text(NOTICE));
  await clearNotices();

  // ── a message that is cleared between the search and the choice
  const other = (await command(ui, "session.create", { projectId, permissionMode: "default", title: "Animals", worktree: { mode: "project_dir" } })).sessionId;
  await goTo(ui, `/workbench/${other}`);
  await ui.waitFor(seen(T("workbench-composer-input")));
  await ui.sleep(700);
  await send(ui, "tell me walrus");
  await until(`${reply}`);
  await idle();
  await ui.click(T("workbench-sidebar-new"));
  await ui.click(T("workbench-sidebar-search-trigger"));
  await ui.waitFor(seen(T("workbench-search-input")));
  await ui.sleep(300);
  await ui.type("walrus");
  const hit = T(`workbench-search-message-${other}`);
  await ui.waitFor(seen(hit), { timeout: 8000 });
  await command(ui, "message.send", { sessionId: other, text: "/clear" });
  await ui.sleep(2500);
  await ui.click(hit);
  const gone = await until(`/no longer part of this conversation/i.test(document.body.innerText)`, 6000);
  await shot("search-cleared-en");
  ui.check("opening a cleared message says that it is gone", gone, (await text(VIEW))?.slice(0, 200));
  await ui.click(T("workbench-sidebar-search-trigger"));
  await ui.waitFor(seen(T("workbench-search-input")));
  await ui.sleep(300);
  await ui.type("walrus");
  await ui.sleep(1500);
  ui.check("and the search does not list it any more", !(await ui.js(seen(hit))));
  await ui.press("Escape");
};
