// /permissions opens the rules in the settings; a deny rule refuses the command, an ask rule asks for a command. Both hold in
// the session that was open, in a new one and in a side question.
const { randomUUID } = require("node:crypto");
const { chooseNoFolder, firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const { T, CARD, CARD_EL, cardText, session, ask, idle, shot, text, told, until } = require("./permissions-lib.cjs")(ui);
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const add = async (behavior, rule) => {
    await ui.click(T("workbench-rule-behavior"));
    await ui.sleep(400);
    await ui.click(`[data-slot="select-item"]:nth-of-type(${["allow", "ask", "deny"].indexOf(behavior) + 1})`);
    await ui.sleep(400);
    await ui.click(T("workbench-rule-pattern"));
    await ui.js(`document.querySelector('${T("workbench-rule-pattern")}').select?.()`);
    await ui.type(rule);
    await ui.click(T("workbench-rule-add"));
    await ui.sleep(1000);
  };
  const open = async () => {
    await send(ui, "/permissions");
    await until(seen(T("workbench-rule-form")), 10000);
    await ui.sleep(1200);
  };
  await open();
  ui.check("/permissions shows the rules", await ui.js(`(() => { const r = document.querySelector('${T("workbench-rule-form")}')?.getBoundingClientRect(); return !!r && r.top > 0 && r.bottom < innerHeight; })()`));
  await shot("pr-form.png");
  await add("allow", "PowerShell");
  ui.check("a whole shell cannot be allowed", !!(await text(T("workbench-rule-error"))), await text(T("workbench-approval-rules")));
  await shot("pr-too-broad.png");
  await add("deny", "PowerShell(git push:*)");
  await add("ask", "PowerShell(git status:*)");
  await ui.sleep(500);
  await shot("pr-rules.png");
  const rules = (await ui.api("/api/v1/workbench/approvals")).body?.data?.rules?.map((r) => `${r.behavior} ${r.rule}`).sort();
  ui.check("both rules are listed", rules?.join("|") === "ask PowerShell(git status:*)|deny PowerShell(git push:*)", rules);
  await ui.press("Escape");
  await until(`!document.querySelector('${T("settings-dialog")}')`, 5000);
  await ui.sleep(400);

  await ask("push it", [["PowerShell", { command: "git push origin main", description: "Push" }], ["PowerShell", { command: "git status", description: "Look" }]]);
  await until(CARD);
  await ui.sleep(500);
  await shot("pr-ask.png");
  const card = await cardText();
  ui.check("the denied command never asks, the other one does", card?.includes("git status") && !card.includes("git push"), card);
  ui.check("the card names the rule", (await text(T("workbench-approval-ask-rule")))?.includes("git status:*"), card);
  ui.check("a rule that always asks offers no permanent answer", !(await ui.js(seen(T("workbench-approval-allow-always")))));
  ui.check("the model is told the command was denied", await told("has been denied"));
  // perm-13: an answer for good is refused by the backend too, and "default to no" leaves the card to the mouse.
  const sessionId = (await session()).id;
  const requestId = await ui.js(`${CARD_EL}.closest('[data-testid^="workbench-approval-"]').dataset.testid.slice(19)`);
  const always = (await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, commandId: randomUUID(), clientId: randomUUID(), clientKind: "desktop", type: "permission.respond", sessionId, requestId, decision: "allow", scope: "always" }) })).body;
  ui.check("the backend refuses a permanent answer to it", always?.ok === false && always.error?.code === "INVALID_COMMAND" && await ui.js(CARD), always);
  // No engine of the test asks with "default to no", so the flag is put on the waiting item the page holds.
  const defaultToNo = (value) => ui.js(`(() => {
    const walk = (n) => {
      if (!n || typeof n !== "object") return null;
      if (Array.isArray(n)) { for (const c of n) { const r = walk(c); if (r) return r; } return null; }
      if (n.component?.props?.item?.id === ${JSON.stringify(requestId)} && n.component.props.submit) return n.component.props;
      return walk(n.component?.subTree) ?? walk(n.suspense?.activeBranch) ?? (Array.isArray(n.children) ? walk(n.children) : null);
    };
    const props = walk(document.getElementById("__nuxt")._vnode);
    if (props) props.item = { ...props.item, defaultToNo: ${value} };
    return !!props;
  })()`);
  ui.check("the waiting item was found", await defaultToNo(true));
  await ui.sleep(300);
  await ui.js(`${CARD_EL}.focus()`);
  await ui.press("Enter", { modifiers: ["control"] });
  await ui.press("Enter");
  await ui.sleep(1500);
  ui.check("with \"default to no\" the keyboard does not allow it", await ui.js(CARD));
  await defaultToNo(false);
  await ui.sleep(300);
  await ui.js(`${CARD_EL}.focus()`);
  await ui.press("Enter", { modifiers: ["control"] });
  ui.check("without it Ctrl+Enter allows it", await until(`!(${CARD})`, 5000));
  await gw({ messages: "ok" });
  await idle();

  // An engine that starts after the rules were added: a new session, and a side question beside it.
  const main = async () => (await gwRequests()).filter((r) => r.kind === "main").length;
  await ui.click(T("workbench-sidebar-new"));
  await ui.sleep(800);
  await chooseNoFolder(ui);
  await ask("push it from here", [["PowerShell", { command: "git push origin fresh", description: "Push" }]]);
  ui.check("a new session refuses the denied command", await told("git push origin fresh has been denied", 40000));
  ui.check("and shows no card for it", !(await ui.js(CARD)));
  await idle();
  await shot("pr-new-session.png");
  const before = await main();
  await ask("/btw push it on the side", [["PowerShell", { command: "git push origin aside", description: "Push" }]]);
  ui.check("a side question refuses it by the same rule", await told("git push origin aside has been denied", 40000) && await main() > before);
  await ui.sleep(1500);
  await shot("pr-side.png");
  await gw({ messages: "ok" });

  await open();
  await ui.click(`${T("workbench-approval-rules")} [data-action="revoke"]`);
  await ui.sleep(300);
  await ui.click(`${T("workbench-approval-rules")} [data-action="confirm-revoke"]`);
  await ui.sleep(1000);
  ui.check("a rule can be taken back", (await ui.api("/api/v1/workbench/approvals")).body?.data?.rules?.length === 1 && await ui.js(`document.querySelector('${T("workbench-rules-notice")}').innerText.length > 0`));
};
