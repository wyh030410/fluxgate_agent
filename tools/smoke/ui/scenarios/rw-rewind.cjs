// Rewind (hover button, Escape twice), /clear, their undo also after a restart, /rename and the export. The mock
// answers with the prompts it was sent (mode "context"), so the text of the reply is what the model still knows.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, loginFromWelcome, seen, send, skipTour, splashGone } = require("./lib.cjs");

const T = (id) => `[data-testid="workbench-${id}"]`;

module.exports = async (ui) => {
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, phase = process.env.FLUXGATE_UI_PHASE;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.sleep(400); await ui.screenshot(path.join(run, `rw-${name}.png`)); } };
  const session = async () => {
    const data = (await ui.api("/api/v1/workbench/sessions")).body?.data;
    return (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
  };
  const texts = () => ui.js(`[...document.querySelectorAll('${T("message-user")} .wb-msg__text')].map((e) => e.textContent.trim())`);
  const draft = () => ui.js(`document.querySelector('${T("composer-input")}').value`);
  const idle = () => ui.waitFor(`!document.querySelector('${T("transcript-running")}')`, { timeout: 60000, every: 200 });
  const divider = (action) => ui.waitFor(`document.querySelector('${T("conversation-reset")}[data-action="${action}"]')?.innerText`, { timeout: 20000 });
  const empty = async () => { await ui.click(T("composer-input")); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); };
  /** Sends a prompt and returns what the model was sent. */
  const ask = async (text) => {
    await gw({ messages: "context" });
    await send(ui, text);
    const reply = await ui.waitFor(`(/CONTEXT (.*${text}) END/.exec([...document.querySelectorAll(".wb-md")].at(-1)?.textContent ?? "") ?? [])[1]`, { timeout: 60000, every: 200 });
    await idle(), await ui.sleep(400);
    return reply;
  };
  const undo = async () => { await ui.click(T("conversation-restore")); await ui.sleep(1200); };

  if (phase === "1") {
    await loginFromWelcome(ui, "A");
    await firstTurn(ui, "ALPHA one");
    await idle();
    const s = await session(), file = path.join(s.cwd, "made.txt");
    const mode = await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, commandId: crypto.randomUUID(), clientId: "rw", clientKind: "desktop", type: "session.set_permission_mode", sessionId: s.id, mode: "acceptEdits" }) });
    ui.check("the session accepts edits", mode.body?.ok, mode.body);
    await gw({ messages: `write ${file}` });
    await send(ui, "BRAVO make a file");
    for (let i = 0; i < 120 && !fs.existsSync(file); i++) await ui.sleep(250);
    await ui.sleep(1500), await idle();
    let sent = await ask("CHARLIE three");
    ui.check("the model knows the whole conversation", ["ALPHA", "BRAVO", "CHARLIE"].every((w) => sent.includes(w)), sent);

    // The hover button of the second message.
    await ui.js(`[...document.querySelectorAll('${T("message-user")}')][1].setAttribute("data-rw", "2")`);
    const row = await ui.rect('[data-rw="2"]');
    ui.win().webContents.sendInputEvent({ type: "mouseMove", x: Math.round(row.x + row.w - 40), y: Math.round(row.y + 10) });
    await shot("hover");
    await ui.click(`[data-rw="2"] ${T("rewind-button")}`);
    await ui.waitFor(seen(T("rewind-files")), { timeout: 30000 });
    await shot("dialog");
    const files = await ui.js(`document.querySelector('${T("rewind-files")}').innerText`);
    ui.check("the dialog names the file and its lines", files.includes("made.txt") && files.includes("-1"), files);
    ui.check("nothing changed yet", fs.existsSync(file) && (await texts()).length === 3);
    await ui.click(T("rewind-both"));
    await divider("rewind");
    await ui.sleep(600);
    ui.check("the file is gone", !fs.existsSync(file));
    ui.check("the message is back in the message box", (await draft()) === "BRAVO make a file", await draft());
    ui.check("the conversation ends before it", JSON.stringify(await texts()) === '["ALPHA one"]', await texts());
    await shot("rewound");
    await empty();
    sent = await ask("DELTA four");
    ui.check("the model no longer knows what was rewound", sent.includes("ALPHA") && !/BRAVO|CHARLIE/.test(sent), sent);
    await undo();
    ui.check("undo shows the old conversation", JSON.stringify(await texts()) === '["ALPHA one","BRAVO make a file","CHARLIE three"]', await texts());

    // Escape twice in the empty message box: newest message first, with the keyboard only.
    await ui.click(T("composer-input"));
    await ui.press("Escape");
    ui.check("one Escape opens nothing", !(await ui.js(seen(T("rewind-dialog")))));
    await ui.sleep(1000);
    await ui.click(T("composer-input"));
    await ui.press("Escape"), await ui.press("Escape");
    await ui.waitFor(seen(T("rewind-prompt")), { timeout: 5000 });
    // The hidden page has no system focus, so :focus styles need the debugger's emulation.
    const cdp = ui.win().webContents.debugger;
    cdp.attach("1.3");
    await cdp.sendCommand("Emulation.setFocusEmulationEnabled", { enabled: true });
    await shot("list");
    const newest = await ui.js(`(() => { const e = document.activeElement, s = getComputedStyle(e); return { text: e.innerText, focus: e.matches(":focus"), page: document.hasFocus(), border: s.borderTopColor }; })()`);
    ui.check("the newest message is marked", newest.text.includes("CHARLIE") && !/, 0\)$|transparent/.test(newest.border), newest);
    cdp.detach();
    await ui.press("Enter");
    await ui.waitFor(seen(T("rewind-conversation")), { timeout: 30000 });
    // The undo left the files alone: this message would bring made.txt back.
    ui.check("the code can go back to a file that is gone now", (await ui.js(`document.querySelector('${T("rewind-files")}').innerText`)).includes("made.txt"));
    await ui.press("Down"), await ui.press("Enter");
    await ui.waitFor(`document.querySelector('${T("composer-input")}').value === "CHARLIE three"`, { timeout: 20000 });
    ui.check("the keyboard rewinds to the newest message", (await texts()).length === 2, await texts());
    ui.check("the message box has the focus", await ui.js(`document.activeElement === document.querySelector('${T("composer-input")}')`));

    await empty();
    await send(ui, "/clear");
    await divider("clear");
    await idle();
    ui.check("/clear empties the conversation", (await texts()).length === 0, await texts());
    await shot("cleared");
    ui.check("the name of the old conversation is gone", !(await session()).title, await session());
    return;
  }

  await splashGone(ui);
  const s = await session(), row = `[data-testid="workbench-session-${s.id}"]`;
  await ui.click(row);
  await skipTour(ui);
  await divider("clear");
  let sent = await ask("ECHO five");
  ui.check("after a restart the model still knows nothing from before /clear", sent.includes("ECHO") && !/ALPHA|BRAVO|CHARLIE|DELTA/.test(sent), sent);
  await undo();
  ui.check("undo after a restart brings the conversation back", JSON.stringify(await texts()) === '["ALPHA one","BRAVO make a file"]', await texts());
  sent = await ask("FOXTROT six");
  ui.check("and the model knows it again", /ALPHA/.test(sent) && /BRAVO/.test(sent) && !/ECHO/.test(sent), sent);
  await ui.js(`[...document.querySelectorAll('${T("message-user")}')].at(-1).setAttribute("data-rw", "last")`);
  await ui.click(`[data-rw="last"] ${T("rewind-button")}`);
  await ui.waitFor(seen(T("rewind-conversation")), { timeout: 30000 });
  await shot("no-changes");
  ui.check("without file changes only the conversation can go back", await ui.js(`document.querySelector('${T("rewind-both")}').disabled && document.querySelector('${T("rewind-code")}').disabled`));
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("rewind-dialog")}')`, { timeout: 5000 });
  await shot("undone");

  await send(ui, "/rename Night shift");
  await ui.waitFor(`document.querySelector('${row}')?.textContent.includes("Night shift")`, { timeout: 30000 });
  ui.check("/rename names the session in the sidebar", (await session()).title === "Night shift");
  await idle();

  await send(ui, "/export talk");
  const file = path.join(s.cwd, "talk.md");
  for (let i = 0; i < 40 && !fs.existsSync(file); i++) await ui.sleep(100);
  await shot("exported");
  const written = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  ui.check("/export writes the messages and tools in order", /ALPHA one[\s\S]*MOCK-REPLY[\s\S]*BRAVO make a file[\s\S]*\*\*Write\*\*[\s\S]*made\.txt[\s\S]*FOXTROT six/.test(written) && !/ECHO|DELTA/.test(written), written);
  await send(ui, "/export talk");
  await ui.sleep(1000);
  await shot("export-exists");
  ui.check("it does not replace a file", fs.readFileSync(file, "utf8") === written && (await ui.js(`document.body.innerText.includes("已有同名文件")`)));
  ui.check("and keeps the command for another name", (await draft()) === "/export talk", await draft());
  await empty();

  // The clipboard of whoever runs this stays as it is.
  await ui.js(`Object.defineProperty(navigator.clipboard, "writeText", { value: async (t) => { window.__copied = t; } })`);
  await send(ui, "/export");
  await ui.waitFor(seen(T("export-copy")), { timeout: 5000 });
  await shot("export-dialog");
  ui.check("the next command removes the old error", !(await ui.js(`document.body.innerText.includes("已有同名文件")`)));
  await ui.click(T("export-copy"));
  await ui.sleep(800);
  ui.check("copy takes the same text", (await ui.js("window.__copied")) === written);

  const saved = path.join(run, "saved.md"), names = [];
  ui.win().webContents.session.once("will-download", (_e, item) => { names.push(item.getFilename()); item.setSavePath(saved); });
  const at = await ui.rect(row);
  for (const type of ["mouseDown", "mouseUp"]) ui.win().webContents.sendInputEvent({ type, x: Math.round(at.x + 40), y: Math.round(at.y + at.h / 2), button: "right", clickCount: 1 });
  await ui.waitFor(seen(T("session-export")), { timeout: 5000 });
  await shot("menu");
  await ui.click(T("session-export"));
  await ui.click(T("export-save"));
  for (let i = 0; i < 40 && !fs.existsSync(saved); i++) await ui.sleep(100);
  await ui.sleep(300);
  ui.check("the session menu saves it under the name of the session", names[0] === "Night shift.md" && fs.readFileSync(saved, "utf8") === written, names);

  // /clear and another message while Claude works: the second one opens the new conversation, below the line.
  await ui.press("Escape");
  await ui.click(T("sidebar-new"));
  await gw({ messages: "context" });
  await send(ui, "GOLF one");
  await ui.waitFor(`location.pathname !== "/workbench" && document.body.innerText.includes("CONTEXT GOLF one END")`, { timeout: 60000 });
  await idle();
  await gw({ messages: "slow 20" });
  await send(ui, "HOTEL two");
  await ui.waitFor(seen(T("transcript-running")), { timeout: 20000 });
  await ui.sleep(1500);
  await send(ui, "/clear"), await ui.sleep(300);
  await ui.press("Escape");
  await send(ui, "INDIA three");
  await ui.sleep(500);
  await shot("clear-waiting");
  ui.check("both wait for the running turn", (await texts()).join() === "GOLF one,HOTEL two,/clear,INDIA three", await texts());
  await gw({ messages: "context" });
  await divider("clear");
  const answered = await ui.waitFor(`document.body.innerText.includes("CONTEXT INDIA three END")`, { timeout: 60000 }).catch(() => false);
  await idle(), await ui.sleep(500);
  await shot("clear-steered");
  ui.check("the message after /clear is in the new conversation, with its answer", answered && JSON.stringify(await texts()) === '["INDIA three"]', await texts());
  const below = (a, b) => ui.js(`!!(document.querySelector(${JSON.stringify(a)}).compareDocumentPosition(document.querySelector(${JSON.stringify(b)})) & Node.DOCUMENT_POSITION_FOLLOWING)`);
  ui.check("it stands below the line", await below(`${T("conversation-reset")}[data-action="clear"]`, T("message-user")));
  const named = async () => (await ui.api(`/api/v1/workbench/sessions/${await ui.js(`location.pathname.split("/").pop()`)}`)).body.data;
  ui.check("and names the session", (await named()).title === "INDIA three", (await named()).title);

  // A goal that is still open goes with its conversation.
  await gw({ messages: `play ${JSON.stringify({ main: [{ text: "One step." }, { wait: 20, text: "Second step." }], goal: [{ text: '{"ok": false, "reason": "two tests still fail"}' }] })}` });
  await send(ui, "/goal all tests pass");
  await ui.waitFor(seen(T("goal")), { timeout: 30000 });
  await ui.waitFor(`/已检查 1 次/.test(document.querySelector('${T("goal")}')?.innerText ?? "")`, { timeout: 30000 });
  await ui.click(T("composer-stop"));
  await idle(), await ui.sleep(600);
  ui.check("the goal stays after a stop", await ui.js(seen(T("goal"))));
  await shot("goal-stopped");
  await gw({ messages: "context" });
  await send(ui, "/clear");
  await ui.waitFor(`document.querySelectorAll('${T("message-user")}').length === 0`, { timeout: 20000 });
  await idle(), await ui.sleep(600);
  await shot("goal-cleared");
  ui.check("/clear takes the goal away", !(await ui.js(`!!document.querySelector('${T("goal")}')`)));
};
