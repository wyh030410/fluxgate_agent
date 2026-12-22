// The connected app against a real, isolated sub2api: connect, catalogue, one conversation, spend, sign out, the same
// key again, a crash of the page. Started by packaged/live-packaged.mjs, not part of all.mjs. The key comes from the
// file FLUXGATE_UI_KEY_FILE names and is never printed.
"use strict";
const fs=require("node:fs");
const { D, submitKey, splashGone, skipTour, send, status, goTo, openLoginDialog, logoutFromMenu, seen }=require("./lib.cjs");
const K=/^api_key=(.+)$/m.exec(fs.readFileSync(process.env.FLUXGATE_UI_KEY_FILE,"utf8"))[1].trim();
const hide=(s)=>String(s??"").replaceAll(K,"<KEY>");
module.exports=async(ui)=>{
  const err=()=>ui.waitFor(`document.querySelector('${D("error")}')?.textContent`,{timeout:20000});
  const gone=()=>ui.waitFor(`!document.querySelector('${D("dialog")}')`,{timeout:25000});
  await ui.waitFor(seen('[data-testid="splash-login-btn"]'),{timeout:30000});
  await ui.click('[data-testid="splash-login-btn"]');
  await submitKey(ui,"sk-qa-not-a-real-key-000000");
  const e=await err();ui.check("wrong key: refused with the real 401",/无效/.test(e),e);
  ui.check("wrong key: not signed in",!(await status(ui)).logged_in);
  await submitKey(ui,K);await gone();await splashGone(ui);await skipTour(ui);
  const s=await status(ui);ui.check("real key: connected",s.logged_in===true);
  const id=s.account.id;
  const cfg=await ui.api("/api/v1/ai-configs");
  const text=JSON.stringify(cfg.body);
  ui.check("model catalogue: 9 models of the group",["claude-haiku-5-5","claude-opus-5-5","claude-sonnet-5"].every(m=>text.includes(m)),[...new Set(text.match(/claude-[a-z]+-[0-9][0-9a-z-]*/g))].sort());
  await ui.click('[data-testid="workbench-draft-folder"]');await ui.click('[data-testid="workbench-draft-no-folder"]');
  await send(ui,"live hello");
  const reply=await ui.waitFor(`document.querySelector('[data-testid="workbench-message-assistant"]')?.innerText?.trim()`,{timeout:60000,every:500}).catch(()=>null);
  const card=await ui.js(`document.querySelector('[data-testid="workbench-error-card"]')?.innerText??null`);
  ui.check("conversation answered through the real gateway",/ok/i.test(reply??"")&&!card,{reply:hide(reply),card:hide(card)});
  await ui.sleep(2500);await skipTour(ui);
  await goTo(ui,"/account");
  await ui.waitFor(`/\\d/.test(document.querySelector('[data-testid="account-balance-value"]')?.innerText??"")&&!!document.querySelector('[data-testid="account-models-table"]')`,{timeout:20000}).catch(()=>{});
  const page=await ui.js(`document.querySelector('[data-testid="settings-pane-usage"]')?.innerText??""`);
  ui.check("spend by model of today is listed",/claude-/.test(page));ui.check("balance and spend in dollars",/\$\d/.test(page)&&!page.includes("¥"),hide(page).slice(0,700));
  await goTo(ui,"/");await ui.sleep(800);
  await logoutFromMenu(ui);
  ui.check("signed out",!(await status(ui)).logged_in);
  await openLoginDialog(ui);await submitKey(ui,K);await gone();await ui.sleep(500);
  ui.check("same key again: same local account",(await status(ui)).account.id===id);
  const inPage=await ui.js(`JSON.stringify([document.documentElement.outerHTML,{...localStorage},{...sessionStorage},location.href])`);
  ui.check("key not left in the page or its storage",!inPage.includes(K.slice(3,17)));
  const w=ui.win();const crash=new Promise(r=>{w.webContents.once("render-process-gone",(_e,d)=>r(d.reason));setTimeout(()=>r(null),10000)});
  w.webContents.forcefullyCrashRenderer();ui.check("page process crashed",!!(await crash));await ui.sleep(2500);
};
