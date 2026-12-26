// "Summarize from here" and "Summarize up to here": the choice in the rewind dialog, stop, the line with the summary,
// undo, and the same after a restart. The mock answers with the prompts it was sent (mode "context").
const path = require("node:path");
const { firstTurn, goTo, gw, loginFromWelcome, seen, send, skipTour, splashGone } = require("./lib.cjs");
const { command } = require("./project.cjs");

const T = (id) => `[data-testid="workbench-${id}"]`;
const SUMMARY = "**ZULU summary** of the work\\n\\n- the port is 8080\\n- the tests pass".replace(/\\n/g, "\n");

module.exports = async (ui) => {
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, phase = process.env.FLUXGATE_UI_PHASE;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.sleep(400); await ui.screenshot(path.join(run, `sz-${name}.png`)); } };
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }); await ui.sleep(500); };
  const all = async (name) => { for (const w of [1400, 1100, 900]) { await size(w); await shot(`${name}-${w}`); } await size(1400); };
  const texts = () => ui.js(`[...document.querySelectorAll('${T("message-user")} .wb-msg__text')].map((e) => e.textContent.trim()).join("|")`);
  const draft = () => ui.js(`document.querySelector('${T("composer-input")}').value`);
  const idle = () => ui.waitFor(`!document.querySelector('${T("transcript-running")}')`, { timeout: 60000, every: 200 });
  const empty = async () => { await ui.click(T("composer-input")); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); };
  const ask = async (text) => {
    await gw({ messages: "context", summary: SUMMARY });
    await send(ui, text);
    const reply = await ui.waitFor(`(/CONTEXT ([^]*${text}) END/.exec([...document.querySelectorAll(".wb-md")].at(-1)?.textContent ?? "") ?? [])[1]`, { timeout: 60000, every: 200 });
    await idle(), await ui.sleep(400);
    return reply;
  };
  const choose = async (n) => {
    await ui.js(`document.querySelectorAll('[data-sz]').forEach((e) => e.removeAttribute("data-sz")), [...document.querySelectorAll('${T("message-user")}')].at(${n}).setAttribute("data-sz", "1")`);
    await ui.js(`document.querySelector('[data-sz]').scrollIntoView({ block: "center" })`), await ui.sleep(500);
    await ui.click(`[data-sz] ${T("rewind-button")}`);
    await ui.waitFor(seen(T("summarize-from")), { timeout: 30000 });
  };
  const divider = (more = "") => ui.waitFor(`document.querySelector('${T("conversation-reset")}[data-action="summarize"]')?.innerText${more}`, { timeout: 60000 });

  if (phase === "1") {
    await loginFromWelcome(ui, "A");
    await firstTurn(ui, "ALPHA one");
    await idle();
    await ask("BRAVO two"), await ask("CHARLIE three");

    await choose(0);
    ui.check("before the first message there is nothing to summarize", await ui.js(`document.querySelector('${T("summarize-up_to")}').disabled && !document.querySelector('${T("summarize-from")}').disabled`));
    await ui.press("Escape");
    await ui.waitFor(`!document.querySelector('${T("rewind-dialog")}')`, { timeout: 5000 });

    await choose(1);
    await all("choices");
    await ui.click(T("summarize-up_to"));
    await ui.waitFor(seen(T("summarize-focus")), { timeout: 5000 });
    await ui.click(T("summarize-focus"));
    await ui.type("keep the port");
    await all("focus");
    // Stop in the middle: nothing changes.
    await gw({ messages: "slow 30", summary: SUMMARY });
    await ui.click(T("summarize-start"));
    await ui.waitFor(seen(T("summarize-busy")), { timeout: 5000 });
    await ui.sleep(2500);
    await shot("busy");
    await ui.press("Escape");
    ui.check("Escape does not close the dialog while the summary is written", await ui.js(seen(T("summarize-busy"))));
    await ui.click(T("summarize-stop"));
    await ui.waitFor(seen(T("summarize-start")), { timeout: 20000 });
    ui.check("after a stop nothing has changed", (await texts()) === "ALPHA one|BRAVO two|CHARLIE three" && !(await ui.js(seen(T("conversation-reset")))));
    await gw({ messages: "context", summary: SUMMARY });
    await ui.click(T("summarize-start"));
    await divider();
    await ui.sleep(800);
    ui.check("the earlier message is folded, the later ones stay", (await texts()) === "BRAVO two|CHARLIE three", await texts());
    ui.check("the message box stays empty", (await draft()) === "", await draft());
    const above = await ui.js(`!!(document.querySelector('${T("conversation-reset")}').compareDocumentPosition(document.querySelector('${T("message-user")}')) & Node.DOCUMENT_POSITION_FOLLOWING)`);
    ui.check("the line stands above them", above);
    await ui.click(T("summary-toggle"));
    await ui.waitFor(seen(T("summary-text")), { timeout: 5000 });
    ui.check("the summary can be read", await ui.js(`document.querySelector('${T("summary-text")}').innerText.includes("the port is 8080") && !document.querySelector('${T("summary-text")}').innerText.includes("**")`));
    await all("up-to");
    // A fork has the line and the summary, but not the way back, which belongs to this session.
    const list = (await ui.api("/api/v1/workbench/sessions")).body?.data, here = (Array.isArray(list) ? list : list.sessions ?? list.items)[0];
    const log = (await ui.api(`/api/v1/workbench/sessions/${here.id}/events`)).body?.data;
    const said = (log.events ?? log).findLast((e) => e.kind === "assistant.message").payload.messageId;
    const fork = await command(ui, "session.fork", { sessionId: here.id, fromMessageId: said });
    await goTo(ui, `/workbench/${fork.sessionId ?? fork.data?.sessionId}`);
    await divider();
    ui.check("a fork shows the summary, without undo", (await texts()) === "BRAVO two|CHARLIE three" && await ui.js(`!!document.querySelector('${T("summary-toggle")}') && !document.querySelector('${T("conversation-restore")}')`), await texts());
    await shot("fork");
    await command(ui, "session.delete", { sessionId: fork.sessionId ?? fork.data?.sessionId, confirm: true }).catch(() => {});
    await goTo(ui, `/workbench/${here.id}`);
    await divider();
    const sent = await ask("DELTA four");
    ui.check("Claude has the summary and the later messages, in order", /ZULU[^]*BRAVO two[^]*CHARLIE three[^]*DELTA four/.test(sent) && !sent.includes("ALPHA one"), sent);
    return;
  }

  await splashGone(ui);
  const data = (await ui.api("/api/v1/workbench/sessions")).body?.data, s = (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
  await ui.click(`[data-testid="workbench-session-${s.id}"]`);
  await skipTour(ui);
  await divider();
  ui.check("after a restart the summary still stands there", (await texts()) === "BRAVO two|CHARLIE three|DELTA four", await texts());
  let sent = await ask("ECHO five");
  ui.check("and Claude still has it", /ZULU[^]*BRAVO two/.test(sent) && !sent.includes("ALPHA one"), sent);
  await ui.sleep(1500); // the conversation follows the end of the answer for a moment
  await ui.js(`document.querySelector('${T("conversation-restore")}').scrollIntoView({ block: "center" })`), await ui.sleep(500);
  await ui.click(T("conversation-restore"));
  await ui.waitFor(`document.querySelectorAll('${T("message-user")}').length === 3`, { timeout: 20000 });
  ui.check("undo brings the whole conversation back", (await texts()) === "ALPHA one|BRAVO two|CHARLIE three", await texts());
  sent = await ask("FOXTROT six");
  ui.check("also for Claude", /ALPHA one[^]*BRAVO two[^]*CHARLIE three/.test(sent) && !/ZULU|ECHO/.test(sent), sent);

  await ui.js(`document.querySelectorAll('${T("message-user")}').length`);
  await choose(1);
  await ui.click(T("summarize-from"));
  await ui.waitFor(seen(T("summarize-start")), { timeout: 5000 });
  await shot("from-focus");
  await ui.click(T("summarize-start"));
  await ui.waitFor(`document.querySelectorAll('${T("message-user")}').length === 1`, { timeout: 60000 });
  await ui.sleep(600);
  ui.check("from here: the message is back in the message box", (await draft()) === "BRAVO two", await draft());
  await all("from");
  await empty();
  sent = await ask("GOLF seven");
  ui.check("Claude has the earlier messages and then the summary", /ALPHA one[^]*ZULU[^]*GOLF seven/.test(sent) && !/CHARLIE/.test(sent), sent);
};
