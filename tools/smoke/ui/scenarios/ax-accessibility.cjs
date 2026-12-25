// What a screen reader gets, taken from the accessibility tree of Chromium itself: who wrote each message, what is said
// aloud and how often, a name on everything that can be pressed, in the conversation, on an approval card, in Settings and
// in the side chat. And the colours of changes for people who cannot tell green from red, kept over a restart of the page.
const path = require("node:path");
const { goTo, gw, loginFromWelcome, openPanel, seen, send } = require("./lib.cjs");
const { projectSession } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const CONTROLS = new Set(["button", "link", "textbox", "searchbox", "combobox", "checkbox", "radio", "switch", "tab", "menuitem", "menuitemradio", "menuitemcheckbox", "option", "slider", "spinbutton", "dialog", "alertdialog", "listbox", "heading", "image", "img"]);

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, dir = path.join(RUN, "shop");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, `ax-${name}.png`)); await ui.sleep(300); } };
  const wide = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const idle = async () => { await ui.sleep(2500); await ui.waitFor(`!document.querySelector('${T("workbench-composer-stop")}')`, { timeout: 40000 }); await ui.sleep(900); };
  /** Things without a name, and mistakes in how the page is put together. */
  const audit = async (where) => {
    await ui.cdp("Accessibility.enable");
    const { nodes } = await ui.cdp("Accessibility.getFullAXTree"), nameless = [];
    for (const n of nodes) {
      if (n.ignored || !CONTROLS.has(n.role?.value) || n.name?.value?.trim()) continue;
      const { node } = await ui.cdp("DOM.describeNode", { backendNodeId: n.backendDOMNodeId }).catch(() => ({}));
      // An icon in a button that has a name, not a picture.
      if (node?.localName === "svg") continue;
      const a = node?.attributes ?? [], at = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : "");
      nameless.push(`${n.role.value} <${node?.localName} class="${at("class")}" testid="${at("data-testid")}">`);
    }
    await ui.cdp("Accessibility.disable");
    const wrong = await ui.js(`(() => {
      const out = [], say = (e) => e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className).split(" ")[0] + (e.dataset?.testid ? "[" + e.dataset.testid + "]" : ""), shown = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
      const ids = new Map(); for (const e of document.querySelectorAll("[id]")) if (shown(e)) ids.set(e.id, (ids.get(e.id) ?? 0) + 1);
      for (const [id, n] of ids) if (n > 1) out.push("id used " + n + " times: " + id);
      for (const e of document.querySelectorAll("[aria-labelledby],[aria-describedby]")) if (shown(e)) for (const id of ((e.getAttribute("aria-labelledby") ?? "") + " " + (e.getAttribute("aria-describedby") ?? "")).trim().split(/\\s+/)) if (!document.getElementById(id)) out.push("names a missing element: " + say(e) + " " + id);
      // What lies behind an open dialog is out of reach for Tab as well (data-aria-hidden).
      for (const box of document.querySelectorAll('[aria-hidden="true"]:not([data-aria-hidden])')) for (const e of [box, ...box.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]),textarea,select,[tabindex]")]) if (e.tabIndex >= 0 && shown(e) && !e.closest("[inert],[data-aria-hidden]")) out.push("hidden from screen readers but reached with Tab: " + say(e));
      for (const e of document.querySelectorAll('[role=tab]')) if (shown(e) && !e.closest('[role=tablist]')) out.push("tab without tab list: " + say(e));
      return [...new Set(out)];
    })()`);
    ui.check(`${where}: everything has a name and a sound structure`, !nameless.length && !wrong.length, { nameless: [...new Set(nameless)], wrong });
  };
  /** From here on every text that a live region says. */
  const listen = () => ui.js(`(() => {
    window.axSaid = [];
    window.axWatch?.disconnect();
    const region = (n) => (n.nodeType === 1 ? n : n.parentElement)?.closest('[role=status],[role=alert],[role=log],[aria-live=polite],[aria-live=assertive]');
    window.axWatch = new MutationObserver((list) => { for (const e of new Set(list.map((m) => region(m.target)))) if (e && !e.closest('[aria-hidden=true],[aria-live=off]')) { const text = e.innerText.trim(); text && axSaid.at(-1) !== text && axSaid.push(text); } });
    axWatch.observe(document.body, { subtree: true, childList: true, characterData: true });
  })()`);
  const said = () => ui.js("axSaid.slice()");
  const headings = () => ui.js(`[...document.querySelectorAll('.wb-transcript h3.sr-only')].map((e) => e.getAttribute('aria-label'))`);

  await loginFromWelcome(ui, "A");
  await projectSession(ui, dir, { "a.txt": "one\ntwo\nthree\n" }, "default");
  await ui.waitFor(seen(T("workbench-composer-input")), { timeout: 20000 });
  await listen();

  // Two steps with a text in between and a long answer.
  await gw({ messages: `say ${"A sentence of the answer. ".repeat(60)}` });
  await send(ui, "Tell me about the shop");
  await idle();
  const first = await said();
  ui.check("the run is announced once, and the reply once", first.filter((t) => /正在运行/.test(t)).length === 1 && first.filter((t) => /回复已就绪/.test(t)).length === 1, first);
  ui.check("the text of the answer is not read out by itself", !first.some((t) => /A sentence of the answer/.test(t)) && !(await ui.js(`!!document.querySelector('.wb-transcript__list').closest('[aria-live=polite],[role=log],[role=status]')`)), first);
  ui.check("each message says who wrote it", JSON.stringify(await headings()) === '["你的消息","Claude 的回复"]', await headings());
  ui.check("but its text stays as it is", (await ui.js(`document.querySelector('${T("workbench-message-user")}').innerText.trim()`)).startsWith("Tell me about the shop"));

  // A change that waits for the user.
  await listen();
  await gw({ then: "say done", messages: `tools ${JSON.stringify([["Read", { file_path: path.join(dir, "a.txt") }], ["Edit", { file_path: path.join(dir, "a.txt"), old_string: "two", new_string: "zwei" }]])}` });
  await send(ui, "Translate it");
  await ui.waitFor(seen(T("workbench-approval-allow-once") + "," + T("workbench-approval-once") + ",.wb-approval"), { timeout: 30000 }).catch(() => {});
  await ui.sleep(1200);
  ui.check("a waiting approval is announced", (await said()).some((t) => /等待审批/.test(t)), await said());
  await audit("approval card");
  const colours = () => ui.js(`(() => { const pick = (s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); return e ? getComputedStyle(e) : null; }; return { add: pick(".wb-diff-line.is-add, .wb-line-diff__row.is-add")?.backgroundColor, remove: pick(".wb-diff-line.is-remove, .wb-line-diff__row.is-remove")?.backgroundColor, plus: pick(".wb-badge.is-diff-add")?.color, marks: [...document.querySelectorAll(".wb-diff-line__mark, .wb-line-diff__mark")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 2) }; })()`);
  // The card reads the change from the file after it has opened.
  await ui.waitFor(`document.querySelectorAll(".wb-diff-line__mark, .wb-line-diff__mark").length > 1`, { timeout: 10000 }).catch(() => {});
  const before = await colours();
  ui.check("changes are green and red, with their signs", before.add === "rgba(34, 197, 94, 0.16)" && before.remove === "rgba(239, 68, 68, 0.16)" && before.marks.length === 2, before);
  await shot("1-green-red");

  const settings = async (tab) => {
    await ui.click(T("sidebar-account-btn"));
    await ui.sleep(800);
    await ui.click(T("account-menu-settings"));
    await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
    await ui.sleep(1200);
    if (tab) {
      if (!(await ui.js(`!!document.querySelector('${T(`settings-tab-${tab}`)}')`))) await ui.click(T("settings-tab-workbench")).then(() => ui.sleep(1500), () => {});
      await ui.js(`document.querySelector('${T(`settings-tab-${tab}`)}').scrollIntoView({ block: "center" })`);
      await ui.click(T(`settings-tab-${tab}`));
      await ui.sleep(1200);
    }
  };
  const close = async () => { await ui.click(T("settings-dialog-close")); await ui.sleep(700); };
  await settings("wb-appearance");
  await audit("settings, appearance");
  await ui.waitFor(seen(T("wb-appearance-diff-colors-row")), { timeout: 10000 });
  await ui.js(`document.querySelector('${T("wb-appearance-diff-colors-row")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("wb-appearance-diff-blue-orange"));
  await ui.sleep(700);
  for (const w of [1400, 1100, 900]) {
    await wide(w);
    ui.check(`the setting fits at ${w}`, await ui.js(`(() => { const e = document.querySelector('${T("wb-appearance-diff-colors-row")}'), r = e.getBoundingClientRect(); return r.right <= innerWidth && [...e.querySelectorAll("*")].every((x) => x.getBoundingClientRect().right <= r.right + 1); })()`));
    await shot(`2-setting-${w}`);
  }
  await wide(1400);
  ui.check("the sample shows the choice at once", (await ui.js(`getComputedStyle(document.querySelector('${T("wb-appearance-diff-sample")} .is-add')).backgroundColor`)) === "rgba(56, 139, 253, 0.2)");
  await close();
  const after = await colours();
  ui.check("now blue and orange, the signs stay", after.add === "rgba(56, 139, 253, 0.2)" && after.remove === "rgba(240, 136, 62, 0.18)" && JSON.stringify(after.marks) === JSON.stringify(before.marks), after);
  await shot("3-blue-orange");
  await listen();
  await ui.js(`[...document.querySelectorAll('.wb-transcript-shell button, .wb-approval button')].find((b) => /^允许一次|^允许$/.test(b.innerText.trim())).click()`);
  await idle();
  ui.check("after two steps the reply is announced once", (await said()).filter((t) => /回复已就绪/.test(t)).length === 1, await said());

  // The page starts again.
  const at = await ui.js("location.pathname + location.search + location.hash");
  ui.win().webContents.reload();
  await ui.sleep(4000);
  await goTo(ui, at.replace(/^.*(\/workbench\/)/, "$1"));
  await ui.waitFor(seen(T("workbench-message-assistant")), { timeout: 30000 });
  ui.check("the choice is kept", (await ui.js("document.documentElement.dataset.wbDiffColors")) === "blue-orange");
  await ui.js(`(async () => { for (const s of document.querySelectorAll('${T("workbench-tool-group-summary")}[aria-expanded="false"]')) s.click(); await new Promise((r) => setTimeout(r, 400)); const s = [...document.querySelectorAll('${T("workbench-tool-summary")}')].at(-1); if (s?.getAttribute("aria-expanded") === "false") s.click(); })()`);
  await ui.sleep(1200);
  await audit("conversation");
  for (const panel of ["diff", "files", "browser"]) {
    await openPanel(ui, panel);
    await ui.sleep(1500);
    await audit(`the panel ${panel}`);
  }
  // In a narrow bar the button is in the menu.
  await ui.click('[data-panel-arrange="browser"] button');
  await ui.waitFor(seen('[data-menu-entry="minimize"]'), { timeout: 3000 });
  await audit("the menu of a panel");
  await ui.click('[data-menu-entry="minimize"]');
  await ui.waitFor(seen('[data-pane-card="browser"]'), { timeout: 5000 });
  await audit("a small card instead of the browser");
  await openPanel(ui, "diff");
  await ui.sleep(1200);
  const crowded = await ui.js(`(() => { const bar = document.querySelector('.wb-tabbar'), r = [...bar.querySelectorAll('.wb-pane-tabs, .wb-pane-tools button, .wb-pane-actions button')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect()); return r.filter((a, i) => r.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)).length; })()`);
  ui.check("nothing in the bar of a narrow panel lies on something else", crowded === 0, crowded);
  for (const w of [1400, 1100, 900]) { await wide(w); await shot(`4-changes-${w}`); }
  await wide(1400);

  // The side chat.
  await listen();
  await gw({ messages: `say ${"Beside the point. ".repeat(40)}` });
  await send(ui, "/btw and what else?");
  await ui.waitFor(seen(T("workbench-side-assistant")), { timeout: 30000 });
  await ui.sleep(2500);
  const side = await said();
  ui.check("the side chat announces its answer once and does not read it out", side.filter((t) => /回复已就绪/.test(t)).length === 1 && !side.some((t) => /Beside the point/.test(t)), side);
  ui.check("and says who wrote what", JSON.stringify(await ui.js(`[...document.querySelectorAll('.wb-side__list h3.sr-only')].map((e) => e.getAttribute("aria-label"))`)) === '["你的消息","Claude 的回复"]');
  await audit("side chat");
  await shot("5-side");
  await settings(null);
  await audit("settings, first page");
  // The longer English texts in the narrowest window.
  await ui.click(T("settings-tab-general"));
  await ui.sleep(500);
  await ui.js(`document.querySelector('${T("settings-ui-lang-en")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("settings-ui-lang-en"));
  await ui.sleep(700);
  await close();
  await settings("wb-appearance");
  await wide(900);
  await ui.waitFor(seen(T("wb-appearance-diff-colors-row")), { timeout: 10000 });
  await ui.js(`document.querySelector('${T("wb-appearance-diff-colors-row")}').scrollIntoView({ block: "center" })`);
  ui.check("in English the setting fits as well", await ui.js(`(() => { const e = document.querySelector('${T("wb-appearance-diff-colors-row")}'), r = e.getBoundingClientRect(); return /Blue and orange/.test(e.innerText) && [...e.querySelectorAll("*")].every((x) => x.getBoundingClientRect().right <= r.right + 1); })()`));
  await shot("6-setting-en-900");
  await close();
  ui.check("speakers in English", JSON.stringify([...new Set(await headings())]) === '["Your message","Claude\'s reply"]', await headings());
};
