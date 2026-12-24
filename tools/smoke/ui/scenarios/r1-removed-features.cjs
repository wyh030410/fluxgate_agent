// Quick text chat, the drama assistant and the script AI tasks were removed (owner decision: every model request
// goes through the built-in Claude Code). On a signed-in profile with past work no page may show any of them, and
// the past work itself still opens. Seeded by seed-history.mjs.
const { goTo, gwRequests, loginFromWelcome } = require("./lib.cjs");

const GONE = [
  "sidebar-new-btn", "sidebar-quick-create", "sidebar-filter-chat", "new-menu-chat", "sidebar-rail-new", "quick-composer", "quick-composer-stage",
  "project-memo-open", "copilot-ask-selection", "settings-tab-models", "settings-tab-performance", "settings-tab-agents", "settings-modules",
  "settings-content-lang-picker", "episode-topbar-model-settings"
];
const WORDS = /AI|助手|提取|体检|改写|重新生成|生成提示词|生成建议|润色|新建对话|智能分集|规划分集$|全局改动|批量/;
const HINTS = /AI (?!工作台)|Agent |生成提示词|提取|体检|改写|润色|分集规划|自动分集|开始拆分|助手/;

module.exports = async (ui) => {
  await loginFromWelcome(ui, "A");
  const out = process.env.FLUXGATE_UI_RESULT;
  const look = async (name, path, title) => {
    if (path) await goTo(ui, path);
    if (title) ui.check(`${name}: opens`, !!(await ui.waitFor(`document.body.innerText.includes(${JSON.stringify(title)})`, { timeout: 10000 }).catch(() => false)));
    await ui.sleep(1200);
    const ids = await ui.js(`[...document.querySelectorAll('[data-testid]')].filter((e) => e.getClientRects().length).map((e) => e.dataset.testid)`);
    ui.check(`${name}: no removed control`, !ids.some((id) => GONE.includes(id) || /^copilot-/.test(id)), ids.filter((id) => GONE.includes(id) || /^copilot-/.test(id)));
    const labels = await ui.js(`[...document.querySelectorAll('button, [role="button"], [role="tab"], a, label, [role="menuitem"]')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").map((e) => [e.innerText.trim(), e.title, e.getAttribute("aria-label")].filter(Boolean).join(" | ").replace(/\\s+/g, " ")).filter(Boolean)`);
    const bad = labels.filter((l) => WORDS.test(l));
    ui.check(`${name}: no button of a removed feature`, bad.length === 0, bad);
    // Headings, hints and placeholders must not ask for them either.
    const shown = (await ui.js(`[document.body.innerText, ...[...document.querySelectorAll("textarea, input")].filter((e) => e.getClientRects().length).map((e) => e.placeholder)].join("\\n")`)).split("\n").filter((l) => HINTS.test(l));
    ui.check(`${name}: no text about a removed feature`, shown.length === 0, shown);
    console.log(`LABELS ${name}: ${JSON.stringify([...new Set(labels)])}`);
    if (out) await ui.screenshot(`${out}.${name}.png`);
  };

  const sessions = (await ui.api("/api/v1/quick/sessions")).body.data;
  ui.check("the old text chat is not listed", sessions.every((s) => s.kind !== "chat") && sessions.length === 2, sessions.map((s) => s.title));
  const drama = (await ui.api("/api/v1/dramas?page_size=5")).body.data.items.find((d) => d.title === "合成短剧QA064").id;
  const director = (await ui.api("/api/v1/director/projects")).body.data[0].id;

  await look("home", "/");
  const text = await ui.js(`document.body.innerText`);
  ui.check("home: neither the old chat nor the assistant conversation appears", !/合成文字对话|合成助手对话/.test(text) && /合成短剧QA064/.test(text));
  for (const stage of ["plan", "rewrite", "assets", "storyboard", "production", "continue"]) await look(`drama-${stage}`, `/drama/${drama}?stage=${stage}`, "合成短剧QA064");
  await look("episode-script", `/drama/${drama}/episode/1?panel=script`, "合成短剧QA064");
  for (const [name, step] of [["episode-rewrite", "剧本"], ["episode-assets", "资产"], ["episode-videos", "视频"]]) {
    await ui.js(`[...document.querySelectorAll('nav button, aside button, [class*="step"] button, button[class*="step"]')].find((b) => b.getClientRects().length && b.innerText.trim().startsWith(${JSON.stringify(step)}))?.click()`);
    await look(name);
  }
  // An asset without a prompt, a drama with nothing made yet, an episode without a script.
  await goTo(ui, `/drama/${drama}?stage=assets`);
  await ui.sleep(1500);
  await ui.js(`[...document.querySelectorAll('[role="button"], article, button, [class*="card"]')].filter((e) => e.innerText.includes("合成角色") && e.innerText.includes("上传")).sort((a, b) => a.innerText.length - b.innerText.length)[0]?.click()`);
  await ui.sleep(600);
  ui.check("asset dialog is open", await ui.js(`!!document.querySelector(".mat-detail-prompt-panel")`));
  await look("asset-dialog");
  const empty = (await ui.api("/api/v1/dramas?page_size=5")).body.data.items.find((d) => d.title === "合成空短剧QA070").id;
  for (const stage of ["plan", "rewrite", "assets", "storyboard", "production"]) await look(`empty-${stage}`, `/drama/${empty}?stage=${stage}`, "合成空短剧QA070");
  await look("empty-episode", `/drama/${empty}/episode/1?panel=script`, "合成空短剧QA070");
  for (const [name, step] of [["empty-episode-script", "剧本"], ["empty-episode-assets", "资产制作"], ["empty-episode-videos", "视频制作"]]) {
    await ui.js(`[...document.querySelectorAll('nav button, aside button, [class*="step"] button, button[class*="step"]')].find((b) => b.getClientRects().length && b.innerText.trim() === ${JSON.stringify(step)})?.click()`);
    if (name === "empty-episode-script") ui.check("an empty script can be typed by hand", !!(await ui.waitFor(`!!document.querySelector("textarea.script-prose-area")`, { timeout: 5000 }).catch(() => false)));
    await look(name);
  }
  await look("director", `/director/${director}`, "合成导演台QA064");
  await look("session", `/quick/${sessions.find((s) => s.kind === "image").id}`, "合成图片会话QA064");
  await look("ecom-session", `/quick/${sessions.find((s) => s.kind === "ecom").id}`, "合成电商会话QA070");
  await goTo(ui, "/");
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
  await look("settings");
  const asked = (await gwRequests()).filter((r) => /messages|completions/.test(r.path ?? r.url ?? r));
  ui.check("no model was asked", asked.length === 0, asked);
};
