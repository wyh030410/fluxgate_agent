// The permission screens at 1440, 1100 and 900 px in both languages: the menu of the modes, the question before permissions
// are bypassed, the cards for commands, files, addresses, plans and questions, what "always allow" remembers, the rules.
const fs = require("node:fs");
const path = require("node:path");
const { loginFromWelcome, seen, skipTour } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");

module.exports = async (ui) => {
  const { T, ask, idle, setMode, shot, text, until } = require("./permissions-lib.cjs")(ui);
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, dir = path.join(run, "shop");
  const size = async (w, h = 900) => { ui.win().setContentSize(w, h); await ui.waitFor(`innerWidth === ${w} && innerHeight === ${h}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const page = async (tab) => {
    await ui.click(T("sidebar-account-btn"));
    await ui.sleep(700);
    await ui.click(T("account-menu-settings"));
    await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
    await ui.js(`document.querySelector('${T(`settings-tab-${tab}`)}').scrollIntoView({ block: "center" })`);
    await ui.click(T(`settings-tab-${tab}`));
    await ui.sleep(1200);
  };
  const close = async () => { await ui.click(T("settings-dialog-close")); await until(`!(${seen(T("settings-dialog"))})`, 5000); await ui.sleep(1200); };
  /** Inside the window, and nothing in it is cut off without a way to scroll. */
  const whole = (selector) => ui.js(`(() => {
    const el = [...document.querySelectorAll(${JSON.stringify(selector)})].at(-1);
    if (!el) return ["missing"];
    const r = el.getBoundingClientRect(), out = [];
    if (r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) out.push(["outside", Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]);
    for (const e of el.querySelectorAll("*")) {
      if (e.closest(".sr-only") || !e.getClientRects().length) continue;
      const css = getComputedStyle(e);
      if (css.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) out.push(["cut", e.className, e.textContent.slice(0, 60)]);
      const b = e.getBoundingClientRect();
      if (e.matches("button, code, h3, p") && (b.right > r.right + 1 || b.left < r.left - 1)) out.push(["sticks out", e.className, e.textContent.slice(0, 60)]);
    }
    return out;
  })()`);
  const widths = async (name, selector) => {
    for (const w of [1440, 1100, 900]) {
      await size(w);
      const bad = await whole(selector);
      ui.check(`${name}, ${w} px: whole`, !bad.length, bad);
      await shot(`pk-${name}-${w}.png`);
    }
  };

  /** In a low window as well: every button of the card and the stop button can be reached with the mouse. */
  const reachable = () => ui.js(`(() => {
    const out = [];
    for (const el of document.querySelectorAll('.wb-approval-dock footer button, [data-testid="workbench-composer-stop"], .wb-approval-expand.is-open')) {
      const r = el.getBoundingClientRect(), at = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      // Only a short toast, which goes away by itself, may lie above it.
      if (r.top < 0 || r.bottom > innerHeight || !(at && (el.contains(at) || at.closest('.wb-toast')))) out.push([el.dataset.testid ?? el.textContent.trim(), Math.round(r.top), Math.round(r.bottom), at?.className ?? null]);
    }
    return out;
  })()`);
  const low = async (name) => {
    for (const [w, h] of [[1440, 900], [1100, 700], [900, 640]]) {
      await size(w, h);
      const bad = await reachable();
      ui.check(`${name}, ${w} x ${h}: all buttons and the composer can be reached`, !bad.length, bad);
      await shot(`pk-low-${name}-${w}x${h}.png`);
    }
  };

  await size(1440);
  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  fs.mkdirSync(path.join(run, "elsewhere"), { recursive: true });
  const { projectId } = await projectSession(ui, dir, { "a.txt": Array.from({ length: 24 }, (_, i) => `line ${i + 1}`).join("\n") + "\n", "package.json": '{"scripts":{"test":"echo ok"}}' }, "default");
  // Added over the interface of the program: the form is the matter of scenario pr.
  for (const [rule, behavior, project] of [["PowerShell(git push:*)", "deny", null], ["PowerShell(New-Item made.txt)", "allow", projectId], ["WebFetch(domain:example.com)", "allow", projectId], ["Edit(docs/**)", "ask", projectId]])
    await command(ui, "approval.add", { rule, behavior, projectId: project });

  const long = "Get-ChildItem -Recurse -Filter *.log | ForEach-Object {\n  $name = $_.FullName\n  Write-Output $name\n  Remove-Item -Recurse -Force $name\n}\n" + Array.from({ length: 60 }, (_, i) => `Write-Output 'line ${i + 1}'`).join("\n");
  const cards = [
    ["command", ["PowerShell", { command: "New-Item -ItemType File one-" + "very-".repeat(6) + "long-name.txt", description: "Make a file" }]],
    ["danger", ["PowerShell", { command: long, description: "Delete the old logs" }]],
    ["edit", ["Edit", { file_path: path.join(dir, "a.txt"), old_string: "line 12", new_string: "line twelve\nand more" }], [["Read", { file_path: path.join(dir, "a.txt") }]]],
    ["outside", ["Read", { file_path: path.join(run, "elsewhere", "notes-of-another-project.txt") }]],
    ["web", ["WebFetch", { url: "https://docs.example.org/guide/" + "a-long-address/".repeat(8), prompt: "Read it" }]],
    ["question", ["AskUserQuestion", { questions: [{ question: "Which color should the shop have?", header: "Color", multiSelect: false, options: [{ label: "Red", description: "Red walls" }, { label: "Green", description: "Green walls" }] }] }]],
    ["plan", ["ExitPlanMode", { plan: "# Plan\n\n1. Read the notes\n2. Write the page\n3. Test it" }]]
  ];
  for (const lang of ["zh", "en"]) {
    // In a narrow window the notice of the app lies over the button of the menu.
    await size(1440);
    if (lang === "en") {
      await page("general");
      await ui.js(`document.querySelector('${T("settings-ui-lang-en")}').scrollIntoView({ block: "center" })`);
      await ui.click(T("settings-ui-lang-en"));
      await ui.sleep(600);
      await close();
    }
    await ui.click(T("workbench-permission-mode-trigger"));
    ui.check(`menu, ${lang}: opens`, await until(seen(T("workbench-permission-mode-menu")), 5000));
    await ui.sleep(300);
    await widths(`menu-${lang}`, T("workbench-permission-mode-menu"));
    await ui.press("Escape");
    await ui.sleep(400);
    for (const [name, call, before] of cards) {
      await size(1440);
      if (name === "plan") await setMode("plan");
      await ask(`${name} ${lang}`, [...(before ?? []), call]);
      const card = '.wb-approval:has([data-testid="workbench-approval-deny"]), .wb-plan-card:has(.wb-prompt-card__actions), .wb-approval-host[data-kind="question"] .wb-action-card';
      ui.check(`${name}, ${lang}: asked`, await until(seen(card)));
      await ui.sleep(700);
      await widths(`${name}-${lang}`, card);
      await low(`${name}-${lang}`);
      await size(900);
      if (name === "command") {
        for (const w of [1440, 1100, 900]) {
          await size(w);
          ui.check(`${lang}, ${w} px: the buttons show their keys`, await ui.js(`getComputedStyle(document.querySelector('${T("workbench-approval-once-shortcut")}')).display !== "none"`));
        }
        const rules = async () => JSON.stringify((await ui.api(`/api/v1/workbench/approvals?projectId=${projectId}`)).body.data.rules);
        const more = async () => { await ui.click(T("workbench-approval-always-more")); await until(seen(T("workbench-approval-always-allow")), 5000); await ui.sleep(300); };
        const before = await rules();
        await more();
        await widths(`more-${lang}`, '[role="menu"]');
        ui.check(`${lang}: the menu has the lasting permission with its keys, and not a second "once"`, /^(始终允许…|Always allow…)\s*Ctrl Shift/.test((await text(T("workbench-approval-always-allow"))) ?? "") && (await ui.js(`document.querySelectorAll('[role="menuitem"]').length`)) === 1, await text('[role="menu"]'));
        await ui.click(T("workbench-approval-always-allow"));
        await until(seen(T("workbench-approval-confirm")), 5000);
        await ui.sleep(400);
        const said = await text(T("workbench-approval-rules"));
        ui.check(`${lang}: the question says what "always allow" remembers`, /一字不差.*稍有不同就会再问|Only this exact command.*slightly different|开头的命令|commands that start with/is.test(said ?? ""), said);
        await widths(`always-${lang}`, T("workbench-approval-confirm"));
        await ui.click(T("workbench-approval-confirm-cancel"));
        await ui.sleep(400);
        ui.check(`${lang}: cancel changes nothing, the card still asks`, (await rules()) === before && await ui.js(seen(T("workbench-approval-allow-once"))));
        if (lang === "en") {
          // The rules shown are the rules saved.
          await size(1440);
          await more();
          await ui.click(T("workbench-approval-always-allow"));
          await until(seen(T("workbench-approval-confirm")), 5000);
          await ui.sleep(400);
          const shown = await ui.js(`[...document.querySelectorAll('${T("workbench-approval-rules")} code')].map((e) => e.textContent)`);
          await ui.click(T("workbench-approval-confirm-accept"));
          await idle();
          const now = JSON.parse(await rules()), had = JSON.parse(before), list = (all) => all.map((r) => r.rule), added = list(now).filter((r) => !list(had).includes(r));
          ui.check("accepted: exactly the rules shown are saved", shown.length > 0 && added.sort().join("|") === shown.sort().join("|"), { shown, added });
          await size(900);
          continue;
        }
      }
      if (name === "danger") {
        await ui.click(T("workbench-approval-expand"));
        await ui.sleep(300);
        const all = await text(T("workbench-approval-command"));
        ui.check(`${lang}: the whole command can be read`, all?.includes("'line 60'"), all?.slice(-60));
        await low(`open-${lang}`);
        ui.check(`${lang}: the unfolded command scrolls to its end`, await ui.js(`(() => { const b = document.querySelector('.wb-approval .wb-action-card__body'); b.scrollTop = b.scrollHeight; return b.scrollTop > 200 && b.scrollTop + b.clientHeight >= b.scrollHeight - 2; })()`));
        await shot(`pk-low-open-end-${lang}.png`);
        await size(1440);
        await ui.click(T("workbench-approval-expand"));
        await ui.sleep(300);
        ui.check(`${lang}: a click folds it again`, !(await text(T("workbench-approval-command")))?.includes("'line 60'"));
        await ui.click(T("workbench-approval-allow-once"));
        await until(seen(T("workbench-approval-confirm")), 5000);
        await ui.sleep(400);
        ui.check(`${lang}: the last question shows it again`, (await text(T("workbench-approval-confirm-subject")))?.includes("Remove-Item"));
        await widths(`risk-${lang}`, T("workbench-approval-confirm"));
        ui.check(`${lang}: nothing ran before the second answer`, !!(await ui.js(seen(T("workbench-approval-deny")))));
        await ui.click(T("workbench-approval-confirm-cancel"));
        await ui.sleep(400);
      }
      if (name === "question") await ui.click('.wb-q-card [data-action="skip"]');
      else if (name === "plan") {
        await ui.click('.wb-plan-card [data-action="keepPlanning"]');
        await until(seen(T("workbench-plan-feedback-skip")), 5000);
        await ui.click(T("workbench-plan-feedback-skip"));
      } else await ui.click(T("workbench-approval-deny"));
      await idle();
      if (name === "plan") {
        await size(1440);
        await setMode("default");
      }
    }
    await size(1440);
    await page("workbench");
    for (const w of [1440, 1100, 900]) {
      await size(w);
      for (const [part, at] of [["top", T("workbench-account-settings")], ["rules", T("workbench-approval-rules")], ["browser", T("workbench-browser-settings")]]) {
        await ui.js(`document.querySelector('${at}').scrollIntoView({ block: "start" })`);
        await ui.sleep(300);
        await shot(`pk-settings-${part}-${lang}-${w}.png`);
      }
      ui.check(`rules, ${lang}, ${w} px: complete`, (await text(T("workbench-approval-rules")))?.includes("PowerShell(New-Item made.txt)"));
    }
    await size(1440);
    if (lang === "zh") {
      await ui.js(`document.querySelector('${T("workbench-allow-bypass")}').scrollIntoView({ block: "center" })`);
      await ui.click(T("workbench-allow-bypass"));
      await until(seen(T("workbench-bypass-setting-confirm")), 5000);
      await ui.sleep(400);
      await shot("pk-bypass-setting.png");
      await ui.click(T("workbench-bypass-setting-accept"));
      await ui.sleep(700);
    }
    await close();
    await ui.click(T("workbench-permission-mode-trigger"));
    await until(seen(T("workbench-permission-mode-bypassPermissions")), 5000);
    await ui.sleep(300);
    await ui.click(T("workbench-permission-mode-bypassPermissions"));
    await until(seen(T("workbench-bypass-confirm")), 5000);
    await ui.sleep(400);
    await widths(`bypass-${lang}`, T("workbench-bypass-confirm"));
    if (lang === "zh") await ui.click(T("workbench-bypass-cancel"));
    else {
      await ui.click(T("workbench-bypass-accept"));
      await size(1440);
      await shot("pk-bypass-on.png");
    }
    await ui.sleep(500);
  }
};
