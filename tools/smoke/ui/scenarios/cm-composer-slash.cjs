// Slash commands: the engine's own list with descriptions, ranking, completion inside a message, and the commands
// that open something of the app instead of being sent.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen } = require("./lib.cjs");

module.exports = async (ui) => {
  const id = (name) => `[data-testid="${name}"]`, INPUT = id("workbench-composer-input"), MENU = id("workbench-slash-menu");
  const dir = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(dir, name)); await ui.sleep(300); } };
  const value = () => ui.js(`document.querySelector('${INPUT}').value`);
  const clear = async () => { await ui.click(INPUT); await ui.press("a", { modifiers: ["control"] }); await ui.press("Backspace"); };
  const items = () => ui.js(`[...document.querySelectorAll('${MENU} [role="option"]')].map((e) => e.innerText.replace(/\\s+/g, " ").trim())`);
  const run = async (text) => { await clear(); await ui.type(text); await ui.press("Enter"); await ui.sleep(700); };
  const shown = (selector) => ui.waitFor(seen(selector), { timeout: 8000 }).catch(() => false);
  const gone = (selector) => ui.waitFor(`!(${seen(selector)})`, { timeout: 5000 }).catch(() => false);
  const main = async () => { const r = await gwRequests(); return (r.requests ?? r).filter((e) => e.kind === "main"); };

  await loginFromWelcome(ui, "A");
  // Nothing of this run may reach the real clipboard, and a save must not ask.
  await ui.js(`Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true }), true`);
  const saved = path.join(dir, "export.md");
  ui.win().webContents.session.on("will-download", (_e, item) => item.setSavePath(saved));

  // Before the session exists.
  await gw({ record: "1", messages: "say The reply **text**." });
  await ui.click(INPUT);
  await ui.type("/");
  await shown(MENU);
  const early = await items();
  ui.check("the start page offers only commands that work there", early.some((i) => i.startsWith("/help")) && !early.some((i) => /^\/(copy|export|rename|btw|tasks)\b/.test(i)), early);
  await run("/help");
  ui.check("/help lists the commands on the start page", await shown(id("workbench-slash-help")));
  await shot("cm-help-start.png");
  await ui.press("Escape");
  await gone(id("workbench-slash-help"));
  await clear();

  await gw({ messages: "ok" });
  await firstTurn(ui);
  await ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 30000 });
  await clear();
  await ui.type("/");
  await shown(MENU);
  await ui.sleep(500);
  const all = await items();
  await shot("cm-menu.png");
  const has = (name) => all.find((i) => new RegExp(`^/${name}( |$)`).test(i));
  ui.check("commands of the engine and of the app", ["init", "code-review", "resume", "memory", "help", "model", "mcp", "tasks", "fork", "copy", "status", "export"].every(has), all);
  ui.check("each has a description", all.every((i) => i.split(" ").length > 1 && !/slash\.desc/.test(i)), all.filter((i) => i.split(" ").length < 2));
  ui.check("internal commands are not listed", !all.some((i) => /^\/(heapdump|__|workflow-launch|design-|agents|focus|color)/.test(i)), all);
  await clear();
  await ui.type("/mod");
  await ui.sleep(300);
  ui.check("the best match is first", (await items())[0]?.startsWith("/model"), await items());
  await clear();
  await ui.type("please /simp");
  await ui.sleep(300);
  await ui.press("Tab");
  ui.check("a command can be completed inside a message", (await value()).startsWith("please /simplify"), await value());

  const before = (await main()).length;
  await run("/help");
  ui.check("/help opens the list", await shown(id("workbench-slash-help")));
  await shot("cm-help.png");
  await ui.click(id("workbench-help-shortcuts"));
  await ui.sleep(700);
  ui.check("the shortcuts are one click away", !(await ui.js(seen(id("workbench-slash-help")))) && await ui.js(`!!document.querySelector('[role="dialog"]')`));
  await ui.press("Escape");
  await ui.sleep(400);
  await run("/status");
  ui.check("/status shows the session", await shown(id("workbench-slash-status")) && await ui.js(`/2\\.1\\.\\d+/.test(document.querySelector('${id("workbench-slash-status")}').innerText)`));
  await shot("cm-status.png");
  await ui.press("Escape");
  await gone(id("workbench-slash-status"));
  await run("/resume");
  ui.check("/resume opens the terminal's sessions", await shown(id("workbench-resume-dialog")));
  await ui.press("Escape");
  await gone(id("workbench-resume-dialog"));
  await run("/model");
  ui.check("/model opens the model list", await shown(id("workbench-model-menu")));
  await ui.press("Escape");
  await gone(id("workbench-model-menu"));
  await run("/effort high");
  await ui.sleep(500);
  ui.check("/effort high sets it", await ui.js(`/高|High/.test(document.querySelector('${id("workbench-effort-label")}')?.innerText ?? "")`));
  await run("/rename Renamed here");
  ui.check("/rename names the session", !!(await ui.waitFor(`document.querySelector('${id("workbench-sidebar-list")}')?.innerText.includes("Renamed here")`, { timeout: 6000 }).catch(() => false)));
  await run("/copy");
  ui.check("/copy copies the last reply", /MOCK-REPLY/.test(await ui.js("window.__copied ?? ''")), await ui.js("window.__copied ?? null"));
  await run("/export");
  ui.check("/export offers to copy or save", await shown(id("workbench-export-dialog")));
  await ui.click(id("workbench-export-save"));
  await ui.sleep(1000);
  await ui.press("Escape");
  await gone(id("workbench-export-dialog"));
  ui.check("/export saves the conversation", fs.existsSync(saved) && /# Renamed here[\s\S]*first[\s\S]*MOCK-REPLY/.test(fs.readFileSync(saved, "utf8")), fs.existsSync(saved) && fs.readFileSync(saved, "utf8"));
  await run("/tasks");
  await shot("cm-tasks.png");
  await run("/memory");
  ui.check("/memory without a folder opens the memory of the chats", await shown(id("wb-chat-memory")));
  await ui.press("Escape");
  await gone(id("wb-chat-memory"));
  for (const [text, title] of [["/mcp", "插件|Plugins"], ["/skills", "插件|Plugins"], ["/permissions", "默认值与权限|permissions"], ["/config", "默认值与权限|permissions"]]) {
    await run(text);
    ui.check(`${text} opens settings`, await ui.js(`/(设置|Settings)[\\s\\S]*(${title})/i.test([...document.querySelectorAll('[role="dialog"]')].map((e) => e.innerText).join(" "))`));
    await shot(`cm-set-${text.slice(1)}.png`);
    await ui.press("Escape");
    await ui.sleep(700);
  }
  ui.check("none of these was sent to the model", (await main()).length === before, (await main()).slice(before));
  ui.check("nothing is reported as unavailable", !(await ui.js(`/isn.t available/i.test(document.body.innerText)`)));
  await gw({ messages: "ok" });
  await run("/btw what is this?");
  ui.check("/btw answers beside the conversation", !!(await ui.waitFor(`/what is this\\?[\\s\\S]*MOCK-REPLY/.test(document.body.innerText)`, { timeout: 30000 }).catch(() => false)));
  await shot("cm-side.png");
  await ui.press("Escape");
  const sessions = async () => { const d = (await ui.api("/api/v1/workbench/sessions")).body?.data; return (Array.isArray(d) ? d : d?.sessions ?? d?.items ?? []).length; };
  const count = await sessions();
  await run("/fork");
  await shown(id("workbench-fork-dialog"));
  await ui.click(id("workbench-fork-confirm"));
  await ui.sleep(4000);
  ui.check("/fork continues in a copy", (await sessions()) > count, [count, await sessions()]);
  await shot("cm-fork.png");
};
