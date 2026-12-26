// Chats without a folder share one memory folder (it exists after the first turn), and 设置 > 你的助手 shows it, saves
// a change and deletes a file.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, loginFromWelcome, seen } = require("./lib.cjs");

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const project = (await ui.api("/api/v1/workbench/projects")).body.data.find((p) => p.noFolder);
  const memory = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "data", "workbench", "projects", project.id, "memory");
  ui.check("the first chat made the shared memory folder", fs.existsSync(path.join(memory, "MEMORY.md")), memory);
  fs.writeFileSync(path.join(memory, "tea.md"), "likes tea");
  const row = '[data-detail-toggle="memory"]', frame = '[data-testid="wb-chat-memory"]';
  await ui.waitFor(seen(row), { timeout: 8000 });
  await ui.click(row);
  await ui.waitFor(seen(frame), { timeout: 8000 });
  await ui.sleep(600);
  ui.check("记忆 in the details goes to the memory of the chats", await ui.js(`(() => { const r = document.querySelector('${frame}').getBoundingClientRect(); return document.querySelector('${frame}').contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()`));
  await ui.press("Escape");
  const pressed = Date.now();
  await ui.waitFor(`!document.querySelector('[data-testid="settings-tab-wb-assistant"]')`, { timeout: 8000 });
  console.log(`settings closed after ${Date.now() - pressed} ms`);
  for (let i = 0; i < 3 && !(await ui.js(seen('[data-testid="settings-tab-wb-assistant"]'))); i++) {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
    await ui.sleep(800);
  }
  await ui.click('[data-testid="settings-tab-wb-assistant"]');
  const file = '[data-testid="wb-chat-memory-file"]', text = '[data-testid="wb-chat-memory-text"]';
  await ui.waitFor(seen(file), { timeout: 8000 });
  const names = await ui.js(`[...document.querySelectorAll('${file}')].map((e) => e.textContent)`);
  ui.check("the settings list the remembered file, not the empty index", names.join() === "tea.md", names);
  await ui.click(file);
  const field = `document.querySelector('textarea${text}, ${text} textarea')`;
  await ui.waitFor(`${field}?.value === "likes tea"`, { timeout: 5000 });
  await ui.js(`${field}.focus(); ${field}.setSelectionRange(9, 9)`);
  await ui.type(" a lot");
  // The page is longer than the dialog: scroll to a button first, as a person would.
  const press = async (id) => {
    await ui.js(`document.querySelector('[data-testid="${id}"]')?.scrollIntoView({ block: "center" })`);
    await ui.click(`[data-testid="${id}"]`);
  };
  await press("wb-chat-memory-save");
  await ui.sleep(600);
  ui.check("a change is saved", fs.readFileSync(path.join(memory, "tea.md"), "utf8") === "likes tea a lot");
  await press("wb-chat-memory-delete");
  await ui.waitFor(seen('[data-testid="wb-chat-memory-empty"]'), { timeout: 5000 });
  ui.check("a deleted file is gone", !fs.existsSync(path.join(memory, "tea.md")));
};
