// The card of a file edit: it shows the lines that change, can be refused with a note for the model, and can allow
// every edit of the session, which protected files and commands still ignore. A looser mode answers a waiting edit.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, loginFromWelcome, seen } = require("./lib.cjs");

module.exports = async (ui) => {
  const { T, CARD, CARD_EL, cardText, ask, idle, mode, session, setMode, shot, text, told, until } = require("./permissions-lib.cjs")(ui);
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const { cwd } = await session();
  const file = (name) => path.join(cwd, name);
  const lines = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`);
  fs.writeFileSync(file("old.txt"), lines.join("\r\n"));
  const rows = () => ui.js(`[...document.querySelectorAll('${T("workbench-approval-diff")} [data-diff]')].map((e) => [e.dataset.diff, e.innerText.replace(/\\s+/g, " ").trim()].join(" "))`);

  // perm-14: an edit, with its place in the file.
  await ask("edit it", [["Read", { file_path: file("old.txt") }], ["Edit", { file_path: file("old.txt"), old_string: "line 12", new_string: "line twelve\nand more" }]]);
  await until(CARD);
  await until(seen(T("workbench-approval-diff")), 8000);
  await ui.sleep(500);
  await shot("pe-edit.png");
  const edit = await rows();
  ui.check("an edit shows its lines with three around them", edit.join("|") === "same 9 line 9|same 10 line 10|same 11 line 11|remove 12 - line 12|add 12 + line twelve|add 13 + and more|same 14 line 13|same 15 line 14|same 16 line 15", edit);

  // perm-02: refuse with a note, opened by the keyboard.
  await ui.js(`${CARD_EL}.focus()`);
  await ui.press("Tab");
  if (!(await until(seen(T("workbench-approval-deny-input")), 1500))) {
    ui.check("Tab on the card opens the note", false, await ui.js("document.activeElement?.outerHTML.slice(0, 200)"));
    await ui.click(T("workbench-approval-deny-reason"));
  } else ui.check("Tab on the card opens the note", true);
  await ui.sleep(300);
  await ui.type("put it in notes.txt instead");
  await shot("pe-deny-note.png");
  await ui.press("Enter");
  ui.check("the model is told the note", await told("put it in notes.txt instead"));
  ui.check("a refused edit changes nothing", fs.readFileSync(file("old.txt"), "utf8") === lines.join("\r\n"));
  await idle();

  // perm-14: writing over a file compares with what is there; perm-01: allow every edit of the session.
  await ask("write it", [["Read", { file_path: file("old.txt") }], ["Write", { file_path: file("old.txt"), content: [...lines.slice(0, 29), "the end"].join("\n") }], ["Write", { file_path: file("second.txt"), content: "two" }], ["Write", { file_path: file(".mcp.json"), content: "{}" }]]);
  await until(CARD);
  await until(seen(T("workbench-approval-diff")), 8000);
  await ui.sleep(500);
  await shot("pe-write.png");
  const write = await rows();
  ui.check("writing over a file shows only what changes", write.join("|") === "same 27 line 27|same 28 line 28|same 29 line 29|remove 30 - line 30|add 30 + the end", write);
  await ui.click(T("workbench-approval-allow-session"));
  ui.check("the next edit runs without a card", await until(`true`, 20000) && await (async () => { for (let i = 0; i < 40 && !fs.existsSync(file("second.txt")); i++) await ui.sleep(300); return fs.existsSync(file("second.txt")); })());
  ui.check("a protected file still asks", await until(`${CARD} && ${CARD_EL}.innerText.includes(".mcp.json")`, 20000) && !fs.existsSync(file(".mcp.json")));
  await ui.sleep(400);
  await shot("pe-protected.png");
  ui.check("its card does not offer the whole session", !(await ui.js(seen(T("workbench-approval-allow-session")))));
  ui.check("a new file shows as added lines", (await rows()).join() === "add 1 + {}", await rows());
  ui.check("the session is in the accept-edits mode", /接受编辑|Accept edits/.test(await mode()), await mode());
  await ui.click(T("workbench-approval-deny"));
  await idle();
  const settings = (await ui.api("/api/v1/workbench/settings")).body?.data;
  ui.check("the mode is not remembered for later sessions", !JSON.stringify(settings).includes("acceptEdits"), settings);

  // perm-18: a waiting edit is answered by a looser mode, a waiting command is not.
  await setMode("default");
  await ask("write another", [["Write", { file_path: file("waiting.txt"), content: "w" }], ["PowerShell", { command: "New-Item made.txt", description: "Make a file" }]]);
  await until(CARD);
  await ui.sleep(500);
  await setMode("acceptEdits");
  for (let i = 0; i < 40 && !fs.existsSync(file("waiting.txt")); i++) await ui.sleep(300);
  ui.check("the waiting edit goes on in the new mode", fs.existsSync(file("waiting.txt")));
  ui.check("the command waits for an answer", await until(`${CARD} && ${CARD_EL}.innerText.includes("made.txt")`, 15000), await cardText());
  await setMode("default");
  await setMode("acceptEdits");
  await ui.sleep(1000);
  await shot("pe-command.png");
  ui.check("a looser mode leaves the command waiting", await ui.js(CARD) && !fs.existsSync(file("made.txt")));
  await ui.click(T("workbench-approval-deny"));
  await idle();
};
