// Find in the open conversation (Ctrl+F) over 200 messages, of which only those near the view are on the page.
// Phase 1 makes the conversation, seed-conversation.mjs makes it long, phase 2 searches it.
const path = require("node:path");
const { firstTurn, goTo, gw, loginFromWelcome, seen, send, splashGone } = require("./lib.cjs");
const T = (id) => `[data-testid="${id}"]`;
const VIEW = T("workbench-transcript"), COUNT = `document.querySelector('${T("workbench-find-count")}')?.textContent.trim()`;

module.exports = async (ui) => {
  if (process.env.FLUXGATE_UI_PHASE === "1") {
    await loginFromWelcome(ui, "A");
    await firstTurn(ui);
    ui.check("a conversation exists", true);
    return;
  }
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  await splashGone(ui);
  let session = null;
  for (let i = 0; i < 40 && !session; i++) {
    const sessions = (await ui.api("/api/v1/workbench/sessions")).body?.data;
    [session = null] = Array.isArray(sessions) ? sessions : sessions?.sessions ?? sessions?.items ?? [];
    if (!session) await ui.sleep(500);
  }
  await goTo(ui, `/workbench/${session.id}`);
  await ui.waitFor(`document.querySelector('${VIEW}')?.innerText.includes("回复 200")`, { timeout: 30000 });
  await ui.sleep(800);
  const rows = await ui.js(`document.querySelectorAll('${VIEW} [data-row-key]').length`);
  ui.check("most of the conversation is not on the page", rows < 80 && !(await ui.js(`document.querySelector('${VIEW}').innerText.includes("Zebrafish")`)), rows);

  const active = () => ui.js(`(() => {
    const [range] = CSS.highlights.get("wb-find-active") ?? [];
    if (!range) return null;
    const r = range.getBoundingClientRect(), v = document.querySelector('${VIEW}').getBoundingClientRect();
    return { text: range.toString(), row: range.startContainer.parentElement.closest("[data-row-key]")?.innerText.slice(0, 60), at: Math.round(r.top - v.top), inView: r.height > 0 && r.top >= v.top && r.bottom <= v.bottom, others: CSS.highlights.get("wb-find")?.size ?? 0 };
  })()`);
  const type = async (text) => { await ui.js(`document.querySelector('${T("workbench-find-input")}').select()`); await ui.type(text); await ui.sleep(900); };
  await ui.press("F", { modifiers: ["control"] });
  await ui.waitFor(`document.activeElement?.matches('${T("workbench-find-input")}')`, { timeout: 5000 });
  await type("zebrafish");
  let now = await active();
  ui.check("a word of message 3 only: counted, shown and marked", (await ui.js(COUNT)) === "第 1 处，共 2 处" && now?.text === "Zebrafish" && now.inView && now.others === 1, { count: await ui.js(COUNT), now });
  await shot("fi-found.png");
  await ui.press("Enter");
  await ui.sleep(500);
  now = await active();
  ui.check("Enter: the next match", (await ui.js(COUNT)) === "第 2 处，共 2 处" && now?.text === "zebrafish", { count: await ui.js(COUNT), now });

  await type("quokka");
  const seenRows = [];
  for (const [key, modifiers] of [["F3", []], ["Enter", []], ["F3", ["shift"]], ["Enter", ["shift"]]]) {
    now = await active();
    seenRows.push([await ui.js(COUNT), now?.row, now?.inView, now?.text]);
    await ui.press(key, { modifiers });
    await ui.sleep(900);
  }
  now = await active();
  seenRows.push([await ui.js(COUNT), now?.row, now?.inView, now?.text]);
  await shot("fi-next.png");
  ui.check("F3 and Enter go through far-apart answers, with Shift back again; a word across bold text is one match", seenRows.every(([count, row, inView, text]) => /共 5 处/.test(count) && /^回复 (40|80|120|160|200)/.test(row) && inView && text === "quokka") && seenRows[0][0] === seenRows[4][0] && new Set(seenRows.slice(0, 3).map((r) => r[1])).size === 3, seenRows);

  await type("no such words");
  ui.check("nothing found is said", (await ui.js(COUNT)) === "没有结果" && !(await active()), await ui.js(COUNT));

  // Typing must stay smooth while a common word is searched.
  await ui.js(`(() => { window.__gaps = []; let last = performance.now(); const tick = () => { const now = performance.now(); window.__gaps.push(now - last); last = now; if (window.__gaps) window.__t = setTimeout(tick, 0); }; tick(); })()`);
  await type("one");
  await type("的文字");
  const gap = await ui.js(`(() => { clearTimeout(window.__t); return Math.round(Math.max(...window.__gaps)); })()`);
  ui.check("no long pause while typing", gap < 250, gap);

  await ui.press("Escape");
  await ui.sleep(300);
  ui.check("Esc closes it, without marks, and the text field has the focus", !(await ui.js(seen(T("workbench-find")))) && !(await ui.js(`CSS.highlights.has("wb-find") || CSS.highlights.has("wb-find-active")`)) && await ui.js(`!!document.activeElement?.closest('${T("workbench-composer-input")}')`), await ui.js(`document.activeElement?.outerHTML.slice(0, 120)`));

  await gw({ messages: "slow 6" });
  await send(ui, "a slow one");
  await ui.sleep(1500);
  await ui.press("F", { modifiers: ["control"] });
  await ui.sleep(300);
  await ui.press("Escape");
  await shot("fi-running.png");
  const answered = await ui.waitFor(`(() => { const v = document.querySelector('${VIEW}'); v.scrollTop = v.scrollHeight; return v.innerText.includes("a slow one") && v.innerText.includes("MOCK-REPLY"); })()`, { timeout: 30000 }).catch(() => false);
  ui.check("Esc in the find bar does not stop the running answer", answered);

  // Sending while reading further up: the own message and its answer come into view.
  const shown = (words) => ui.waitFor(`(() => { const v = document.querySelector('${VIEW}').getBoundingClientRect(); return [...document.querySelectorAll('${VIEW} p, ${VIEW} [data-find], ${VIEW} pre')].some((e) => { const r = e.getBoundingClientRect(); return e.innerText.includes(${JSON.stringify(words)}) && r.height > 0 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1; }); })()`, { timeout: 12000 }).then(() => true, () => false);
  const goUp = async () => { await ui.js(`(() => { const v = document.querySelector('${VIEW}'); v.dispatchEvent(new WheelEvent("wheel", { deltaY: -400, bubbles: true })); v.scrollTop = 0; })()`); await ui.sleep(700); };
  const top = () => ui.js(`document.querySelector('${VIEW}').scrollTop`);
  await ui.sleep(1500);
  await gw({ messages: "say Here is the new answer." });
  await goUp();
  ui.check("reading at the top of the conversation", (await top()) < 50, await top());
  await send(ui, "sent from far up");
  ui.check("a message sent from there is shown", await shown("sent from far up"), await top());
  ui.check("with its answer", await shown("Here is the new answer."), await top());
  await shot("fi-sent-from-top.png");
  await goUp();
  await send(ui, "! echo shell-from-far-up");
  ui.check("so is a command of one's own", await shown("shell-from-far-up"), await top());
  await ui.sleep(1500);
  await gw({ messages: "slow 5" });
  await send(ui, "a second slow one");
  await ui.sleep(1500);
  await goUp();
  await send(ui, "a word in between");
  ui.check("and a message into the running answer", await shown("a word in between"), await top());
  // New text alone does not pull the reader down.
  await goUp();
  await ui.sleep(6000);
  ui.check("an answer that merely goes on leaves the reader where he is", (await top()) < 50, await top());
};
