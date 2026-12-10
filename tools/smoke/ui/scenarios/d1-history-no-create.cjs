// QA 0.6.4 D-1: 历史作品 must not create anything image/video/drama/director, and past work must open.
// Needs a profile with past work (a drama, a director project, an image quick session); see
// tools/smoke/ui/README.md for the synthetic seed. Driven with real mouse / key events.
module.exports = async (ui) => {
  const titles = { drama: "合成短剧QA064", director: "合成导演台QA064", image: "合成图片会话QA064" };
  const count = async () => {
    const d = await ui.api("/api/v1/dramas?page_size=50");
    const p = await ui.api("/api/v1/director/projects");
    return { dramas: d.body?.data?.items?.length ?? -1, director: (p.body?.data || []).length };
  };
  const dialogOpen = () => ui.js(`!!document.querySelector('.create-dialog, [data-testid="project-dialog-type-switch"], .overlay .dialog')`);
  const rowRect = (title) => ui.js(`(() => { const list = document.querySelector('[data-testid="sidebar-list"]'); if (!list) return null; const el = [...list.querySelectorAll('a, button, [role="button"], [data-testid]')].find((e) => e.textContent.trim() === ${JSON.stringify(title)} || e.getAttribute("title") === ${JSON.stringify(title)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const gotoHistory = async () => {
    if (await ui.js(`!!document.querySelector('[data-testid="sidebar-filter-project"]')`)) return;
    // Full-screen pages (director) have no sidebar: back to the home route first.
    await ui.js(`document.querySelector('[data-testid="workbench-sidebar-switch-create"]') || document.getElementById("__nuxt").__vue_app__.config.globalProperties.$router.push("/")`);
    await ui.sleep(800);
    if (await ui.js(`!!document.querySelector('[data-testid="sidebar-filter-project"]')`)) return;
    await ui.waitFor(`!!document.querySelector('[data-testid="workbench-sidebar-switch-create"]') && !!document.querySelector('[data-testid="workbench-sidebar-switch-create"]').offsetParent`);
    await ui.click('[data-testid="workbench-sidebar-switch-create"]');
    await ui.waitFor(`!!document.querySelector('[data-testid="sidebar-filter-project"]')`);
  };

  await ui.waitFor(`!!document.querySelector('[data-testid="splash-offline-enter-link"]')`);
  await ui.click('[data-testid="splash-offline-enter-link"]');
  await ui.waitFor(`!document.querySelector('[data-testid="startup-splash-overlay"]')`);
  await ui.sleep(500);
  const before = await count();
  ui.check("profile has past work (drama + director project)", before.dramas >= 1 && before.director >= 1, before);
  await gotoHistory();

  for (const tab of ["media", "project"]) {
    await ui.click(`[data-testid="sidebar-filter-${tab}"]`);
    await ui.sleep(400);
    const plus = await ui.rect('[data-testid="sidebar-quick-create"]');
    ui.check(`历史作品 ${tab} tab: no "+" create button`, !plus || !plus.visible, plus);
    // Tab order: nothing focusable creates media/projects.
    const focusable = await ui.js(`(() => { const b = document.querySelector('[data-testid="sidebar-quick-create"]'); if (!b) return false; b.focus(); return document.activeElement === b; })()`);
    ui.check(`历史作品 ${tab} tab: "+" cannot take keyboard focus`, !focusable);
    ui.check(`历史作品 ${tab} tab: no create dialog`, !(await dialogOpen()));
  }

  // "全部" / "对话": the "+" stays for a new text chat only; no project dialog appears.
  await ui.click('[data-testid="sidebar-filter-all"]');
  await ui.sleep(300);
  const label = await ui.js(`document.querySelector('[data-testid="sidebar-quick-create"]')?.getAttribute("aria-label")`);
  ui.check(`全部 tab "+" is "新建对话"`, label === "新建对话", label);

  // The sidebar "新建" menu: only "新建对话"; director / drama / media items are not offered.
  await ui.click('[data-testid="sidebar-new-btn"]');
  await ui.sleep(400);
  const menu = await ui.js(`[...document.querySelectorAll('[data-testid="new-menu"] [role="menuitem"]')].filter((e) => e.offsetParent).map((e) => e.dataset.testid)`);
  ui.check(`"新建" menu offers only a text chat`, JSON.stringify(menu) === JSON.stringify(["new-menu-chat"]), menu);
  await ui.press("Escape");

  // Keyboard on the project tab: Tab through the filter bar, Enter/Space on whatever has focus.
  await ui.click('[data-testid="sidebar-filter-project"]');
  ui.focus();
  for (let i = 0; i < 3; i++) { await ui.press("Tab"); await ui.press("Enter"); await ui.press("Space"); }
  await ui.sleep(400);
  ui.check("project tab: keyboard Tab/Enter/Space opens no create dialog", !(await dialogOpen()));
  await ui.press("Escape");

  // Backend: creating a drama / director project / media session is refused; reading stays open.
  const createDrama = await ui.api("/api/v1/dramas", { method: "POST", body: JSON.stringify({ title: "should not exist" }) });
  ui.check("POST /dramas refused (410)", createDrama.status === 410, createDrama.status);
  const createDirector = await ui.api("/api/v1/director/projects", { method: "POST", body: JSON.stringify({ title: "should not exist" }) });
  ui.check("POST /director/projects refused (410)", createDirector.status === 410, createDirector.status);
  const createImage = await ui.api("/api/v1/quick/sessions", { method: "POST", body: JSON.stringify({ kind: "image" }) });
  ui.check("POST /quick/sessions kind=image refused (410)", createImage.status === 410, createImage.status);
  const after = await count();
  ui.check("no drama / director project was created", after.dramas === before.dramas && after.director === before.director, { before, after });

  // Past work still opens.
  for (const [kind, re] of [["drama", /\/drama\/\d+/], ["director", /\/director\/\d+/], ["image", /\/quick\/\d+/]]) {
    await gotoHistory();
    await ui.click('[data-testid="sidebar-filter-all"]');
    await ui.sleep(400);
    const at = await rowRect(titles[kind]);
    if (!at) { ui.check(`past ${kind} is listed`, false); continue; }
    await ui.clickAt(at.x, at.y);
    let url = "";
    try { url = await ui.waitFor(`${re}.test(location.pathname) && location.pathname`, { timeout: 8000 }); } catch {}
    ui.check(`past ${kind} opens (${url})`, re.test(url));
    const shown = await ui.waitFor(`document.body.innerText.includes(${JSON.stringify(titles[kind])})`, { timeout: 8000 }).catch(() => false);
    ui.check(`past ${kind} page shows its title`, !!shown);
    if (process.env.FLUXGATE_UI_RESULT) await ui.screenshot(`${process.env.FLUXGATE_UI_RESULT}.${kind}.png`);
  }
};
