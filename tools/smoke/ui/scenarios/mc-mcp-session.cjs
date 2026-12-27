// MCP in a session: the user decides on the project's .mcp.json, the session shows each server with Reconnect and a
// switch, a server's form and page to open, its resource in the @ menu and its prompt as a command, a blocked tool.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const { projectSession } = require("./project.cjs");
const { startStatus } = require("./mcp-lib.cjs");
const CARD = '[data-testid="workbench-project-mcp"]', INPUT = '[data-testid="workbench-composer-input"]', ASK = '.wb-approval-host[data-kind="elicitation"]';

module.exports = async (ui) => {
  const { shot, until, idle, told, ask, text } = require("./permissions-lib.cjs")(ui);
  const { ROW, allowOnce, openDetails, settings } = startStatus(ui);
  const dir = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects", "shop"), log = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run/mcp.log`;
  const server = path.resolve(__dirname, "../../../mock-mcp/stdio.mjs").replaceAll("\\", "/");
  fs.rmSync(log, { force: true });
  const lines = () => (fs.existsSync(log) ? fs.readFileSync(log, "utf8").trim().split("\n") : []);
  const starts = () => lines().filter((l) => l.endsWith(" start")).length;
  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  const { projectId } = await projectSession(ui, dir, { "a.txt": "a\n", ".mcp.json": JSON.stringify({ mcpServers: { std: { command: "node", args: [server], env: { MOCK_MCP_LOG: log } }, other: { command: "node", args: ["other.mjs"] } } }) }, "default");
  await skipTour(ui);

  const marked = async (mark) => {
    for (let i = 0; i < 50; i++) {
      if ((await gwRequests()).some((r) => r.kind === "main" && r.marks?.includes(mark))) return true;
      await ui.sleep(300);
    }
    return false;
  };

  // 1. The project's servers wait for the user.
  await ui.waitFor(seen(CARD), { timeout: 15000 });
  const card = await text(CARD);
  ui.check("the card names both servers and their commands", card.includes("std") && card.includes("stdio.mjs") && card.includes("other.mjs"), card);
  await shot("mc-1-project-card.png");
  await send(ui, "first");
  await until(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
  await idle();
  ui.check("nothing of the project was started", starts() === 0, lines());
  let last = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("the model has none of its tools", !last.tools.some((t) => t.startsWith("mcp__std")), last.tools);
  // Next to a conversation the card is one line until it is read.
  await ui.click(`${CARD} [data-testid="workbench-project-mcp-review"]`);
  await ui.click(`${CARD} [data-mcp-server="other"] [data-mcp-decide="reject"]`);
  await until(`!document.querySelector('${CARD} [data-mcp-server="other"]')`, 8000);
  await ui.click(`${CARD} [data-mcp-server="std"] [data-mcp-decide="approve"]`);
  await until(`!document.querySelector('${CARD}')`, 8000);
  ui.check("both answers taken: the card is gone", !(await ui.js(seen(CARD))));

  // 2. The running session takes the server over.
  await openDetails();
  ui.check("the running session connects it without a restart", await until(seen(ROW("std", "connected")), 30000), await text(".wb-mcp-session"));
  await shot("mc-2-connected.png");
  // The engine is the parent of the server it started.
  const child = () => Number(lines().filter((l) => l.endsWith(" start")).at(-1).split(" ")[0]);
  const parent = (pid) => Number(execFileSync("powershell", ["-NoProfile", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').ParentProcessId`], { windowsHide: true, encoding: "utf8" }).trim());
  const engine = parent(child());
  await ask("call", [["mcp__std__echo", { text: "one" }]]);
  await allowOnce();
  ui.check("its tool answers", await told("MARK_ECHO one"));
  await idle();

  // Behind the arrow: a tool of a server alone, or the whole server, where the engine proposes no rule of its own (here it
  // does, so the page is given a request without one).
  await ui.js(`(() => {
    const parse = JSON.parse;
    JSON.parse = (...a) => {
      const v = parse(...a);
      (function walk(x) {
        if (!x || typeof x !== "object") return;
        if (x.toolName === "mcp__std__echo" && Array.isArray(x.suggestions)) { x.suggestions = []; x.alwaysRules = ["mcp__std__echo", "mcp__std"]; }
        else Object.values(x).forEach(walk);
      })(v);
      return v;
    };
    window.__plain = () => { JSON.parse = parse; };
  })()`);
  await ask("call always", [["mcp__std__echo", { text: "two" }]]);
  ui.check("allowed once before, it asks again", await until(seen('[data-testid="workbench-approval-always-more"]'), 30000));
  await ui.sleep(500);
  const given = await text('[data-testid="workbench-approval-arguments"]');
  ui.check("the card shows what the tool is called with", /text\s+two/.test(given ?? ""), given);
  await shot("mc-2-tool-card.png");
  await ui.click('[data-testid="workbench-approval-always-more"]');
  await until(seen('[data-testid="workbench-approval-scope-tool"]'), 5000);
  await ui.sleep(300);
  await shot("mc-2-scopes.png");
  ui.check("and says that it lasts", /始终允许…/.test((await text('[role="menu"]')) ?? ""), await text('[role="menu"]'));
  const scopes = [await text('[data-testid="workbench-approval-scope-tool"]'), await text('[data-testid="workbench-approval-scope-server"]')];
  ui.check("the menu names the tool and the server", /mcp__std__echo/.test(scopes[0] ?? "") && /mcp__std\b(?!__)/.test(scopes[1] ?? "") && !(await ui.js(seen('[data-testid="workbench-approval-always-allow"]'))), scopes);
  await ui.click('[data-testid="workbench-approval-scope-tool"]');
  await until(seen('[data-testid="workbench-approval-confirm-accept"]'), 5000);
  await ui.sleep(300);
  const rules = await ui.js(`[...document.querySelectorAll('[data-testid="workbench-approval-rules"] code')].map((e) => e.textContent)`);
  ui.check("only the rule of the tool is about to be saved", rules.join() === "mcp__std__echo", rules);
  await ui.click('[data-testid="workbench-approval-confirm-accept"]');
  ui.check("allowed, it runs", await told("MARK_ECHO two"));
  await ui.js("window.__plain()");
  await idle();
  const saved = (await ui.api(`/api/v1/workbench/approvals?projectId=${projectId}`)).body?.data?.rules?.map((r) => r.rule);
  ui.check("and only that rule is saved", saved?.join() === "mcp__std__echo", saved);
  await ask("call again", [["mcp__std__echo", { text: "three" }]]);
  ui.check("the next call of the tool is not asked about", await told("MARK_ECHO three") && !(await ui.js(seen('[data-testid="workbench-approval-deny"]'))));
  await idle();

  // 3. Killed, seen as gone, reconnected.
  execFileSync("taskkill", ["/PID", String(child()), "/F"], { windowsHide: true, stdio: "pipe" });
  await gw({ messages: "ok" });
  await send(ui, "next");
  await idle();
  ui.check("the ended server is shown as such", await until(`${seen(ROW("std", "gone"))} || ${seen(ROW("std", "failed"))}`, 20000), await text(".wb-mcp-session"));
  await shot("mc-3-gone.png");
  await ui.click(`[data-mcp-server="std"] [data-mcp-action="reconnect"]`);
  ui.check("Reconnect brings it back", await until(seen(ROW("std", "connected")), 20000), await text(".wb-mcp-session"));
  await ui.click(`[data-mcp-server="std"] [data-mcp-action="toggle"]`);
  ui.check("switched off", await until(seen(ROW("std", "disabled")), 15000), await text(".wb-mcp-session"));
  await ui.sleep(500);
  await shot("mc-4-off.png");
  await send(ui, "without");
  await idle();
  last = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("its tools are gone from the request", !last.tools.some((t) => t.startsWith("mcp__std")));
  await ui.click(`[data-mcp-server="std"] [data-mcp-action="toggle"]`);
  ui.check("and on again", await until(seen(ROW("std", "connected")), 15000), await text(".wb-mcp-session"));
  ui.check("the engine is the same process throughout", engine > 0 && engine === parent(child()), { engine, now: parent(child()) });

  // 4. The server asks: a form.
  const askTool = async (name, input = {}) => {
    await ask(name, [[`mcp__std__${name}`, input]]);
    await allowOnce();
    return until(`${seen(`${ASK} [data-action="submit"]`)}`, 30000);
  };
  const field = (name) => `${ASK} [data-ask-field="${name}"] input`;
  ui.check("the form is shown", await askTool("ask"));
  await ui.sleep(500);
  await shot("mc-5-form.png");
  await ui.click(`${ASK} [data-action="submit"]`);
  ui.check("an empty required field is named, nothing is sent", /必填|Required/.test(await text(ASK)) && (await ui.js(seen(`${ASK} [data-action="submit"]`))), await text(ASK));
  await ui.click(field("street"));
  await ui.type("Lindenweg 4");
  await ui.click(field("floor"));
  await ui.type("200");
  await ui.click(`${ASK} [data-action="submit"]`);
  ui.check("a number out of range is named", /0.*90/.test(await text(ASK)), await text(ASK));
  await shot("mc-6-form-errors.png");
  await ui.click(field("floor"));
  await ui.press("A", { modifiers: ["control"] });
  await ui.type("7");
  await ui.click(`${ASK} [data-ask-field="gift"] [role="checkbox"], ${ASK} [data-ask-field="gift"] input`);
  await ui.click(`${ASK} [data-action="submit"]`);
  ui.check("the values reach the tool with their types", (await told("Lindenweg 4")) && (await told('floor\\":7')) && (await told('gift\\":true')));
  await idle();
  await shot("mc-7-form-sent.png");
  const sent = await ui.js(`(() => { const card = [...document.querySelectorAll('.wb-approval-host[data-kind="elicitation"] .wb-action-card, .wb-action-card')].at(-1), last = card.querySelector('[role="status"]'); return { gap: Math.round(card.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom), footer: !!card.querySelector(".wb-action-card__footer") }; })()`);
  ui.check("the answered card ends below its last line", sent.gap <= 16 && !sent.footer, sent);
  await askTool("ask");
  await ui.click(`${ASK} [data-action="decline"]`);
  ui.check("declined: the tool hears it", await told("decline"));
  await idle();

  // 5. The server wants a page opened.
  const page = "http://127.0.0.1:9/confirm?order=7";
  ui.check("the page is asked for first", (await askTool("ask_url", { url: page })) && !ui.opened.includes(page));
  await ui.sleep(500);
  await shot("mc-8-page.png");
  await ui.click(`${ASK} [data-action="submit"]`);
  await ui.sleep(1000);
  ui.check("it opens in the system browser", ui.opened.includes(page), ui.opened);
  ui.check("and the server is told", await told("accept"));
  await idle();
  await gw({ messages: "ok" });

  // 6. Resource and prompt.
  await settings();
  await ui.click('[data-testid="wb-mcp-test"]');
  await ui.waitFor(seen('[data-testid="wb-mcp-tools-toggle"]'), { timeout: 20000 });
  await ui.press("Escape");
  await until(`!document.querySelector('[data-testid="settings-dialog"]')`, 5000);
  await ui.sleep(500);
  await gw({ marks: "MARK_RESOURCE bread and milk|MARK_PROMPT groceries" });
  await ui.click(INPUT);
  await ui.type("read @std");
  await ui.waitFor(seen('[data-mention-type="resource"]'), { timeout: 8000 });
  await ui.sleep(300);
  await shot("mc-9-resource-menu.png");
  await ui.click('[data-mention-type="resource"]');
  ui.check("the mention is in the text", (await ui.js(`document.querySelector('${INPUT}').value`)).includes("@std:notes://today "));
  await ui.press("Enter");
  ui.check("its content comes along", await marked("MARK_RESOURCE bread and milk"));
  await idle();
  await ui.click(INPUT);
  await ui.type("/summary");
  await ui.waitFor(seen('[data-slash-command="mcp__std__summary"]'), { timeout: 8000 });
  await ui.sleep(300);
  await shot("mc-10-prompt-menu.png");
  await ui.click('[data-slash-command="mcp__std__summary"]');
  await ui.type("groceries");
  await ui.press("Enter");
  ui.check("the prompt is filled in and sent", await marked("MARK_PROMPT groceries"));
  await idle();

  // 7. One tool blocked.
  await settings();
  await ui.click('[data-testid="wb-mcp-tools-toggle"]');
  await ui.waitFor(seen('[data-mcp-tool="wipe"]'), { timeout: 8000 });
  await ui.sleep(500);
  await shot("mc-11-tools.png");
  await ui.click('[data-mcp-tool="wipe"] [role="radio"]:nth-of-type(4)');
  ui.check("the rule is stored", await until(`document.querySelector('[data-mcp-tool="wipe"]').dataset.mcpRule === "deny"`, 8000));
  await ui.sleep(400);
  await shot("mc-12-blocked.png");
  await ui.press("Escape");
  await until(`!document.querySelector('[data-testid="settings-dialog"]')`, 5000);
  await ui.sleep(500);
  await ask("both", [["mcp__std__wipe", { id: "7" }], ["mcp__std__echo", { text: "still" }]]);
  await allowOnce();
  ui.check("another tool still works", await told("MARK_ECHO still"));
  await idle();
  ui.check("the blocked one never ran", !lines().some((l) => l.endsWith("call wipe")), lines().slice(-6));

  // 8. A new session in the same folder, whose .mcp.json has changed: asked before the first message.
  fs.writeFileSync(path.join(dir, ".mcp.json"), JSON.stringify({ mcpServers: { std: { command: "node", args: [server, "--more"] } } }));
  await ui.click('[data-testid="shell-mode-code"]');
  await goTo(ui, "/workbench/new").catch(() => {});
  if (!(await until(seen('[data-testid="workbench-draft-folder"]'), 5000))) await goTo(ui, "/workbench");
  await ui.waitFor(seen('[data-testid="workbench-draft-folder"]'), { timeout: 10000 });
  ui.pickFolder(dir);
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-choose-folder"]');
  ui.check("the new-session page asks again for the changed server", (await until(seen(CARD), 12000)) && (await text(CARD)).includes("--more"), await text(CARD));
  await shot("mc-13-draft-card.png");
};
