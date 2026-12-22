// PR #32 review N6: renderer keys that hold content follow the backend account like the composer draft
// (F1): a session's unsent composer draft (child-draft) and the 3D staging draft. The code is taken from
// the shipped prebuilt bundles (tools/media-retire/qa064-edits.json) and run against in-memory storage.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const repo = path.resolve("..", "..");
const nuxt = (f) => fs.readFileSync(path.join(repo, "apps/frontend/prebuilt/_nuxt", f), "utf8");
function storage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    map,
    s: {
      get length() { return map.size; },
      key: (i) => [...map.keys()][i] ?? null,
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => { map.set(k, String(v)); },
      removeItem: (k) => { map.delete(k); }
    }
  };
}
const SID = "11111111-2222-4333-8444-555555555555";
const draft = (text) => JSON.stringify({ text, attachments: [] });

test("child-draft: keyed by account and session; local / pending drafts follow the adopted session; nothing while unknown", () => {
  const src = nuxt("CmDYLdTq.js");
  const start = src.indexOf("const Ri=new WeakMap,RP=");
  const end = src.indexOf("function DP(", start);
  assert.ok(start > 0 && end > start);
  const { map, s } = storage({ [`fluxgate:workbench:child-draft:local:k.0123456789abcdef0123456789abcdef:${SID}`]: draft("written signed out") });
  const account = { value: null };
  const ctx = { qn: () => ({ accountId: account }), localStorage: s, WeakMap, JSON, Array, Number };
  vm.createContext(ctx);
  vm.runInContext(`${src.slice(start, end)};globalThis.api={read:AP,write:el,key:Cd}`, ctx);
  const { api } = ctx;
  assert.equal(api.key(SID), null, "no key while the account is unknown");
  api.write(SID, { text: "lost", attachments: [] });
  assert.equal([...map.keys()].some((k) => k.endsWith(":lost")), false);
  assert.equal(api.read(SID), null);
  account.value = "fluxgate:9102";
  assert.equal(api.read(SID)?.text, "written signed out", "B, whom the backend now serves the adopted session, gets its signed-out draft");
  assert.ok(map.has(`fluxgate:workbench:child-draft:fluxgate:9102:${SID}`) && ![...map.keys()].some((k) => k.includes(":local:")), "moved, not copied");
  api.write(SID, { text: "B text", attachments: [] });
  account.value = "fluxgate:9101";
  assert.equal(api.read(SID), null, "A does not read B's draft of the same session id");
  account.value = "pending:fluxgate.9101";
  api.write(SID, { text: "offline A", attachments: [] });
  account.value = "fluxgate:9101";
  assert.equal(api.read(SID)?.text, "offline A", "A claims its pending draft");
});

test("legacy account-less child-draft keys are removed on load, account keys are kept", () => {
  const src = nuxt("CmDYLdTq.js");
  const rp = src.slice(src.indexOf("const Ri=new WeakMap,RP="), src.indexOf("function Cd(e)"));
  const start = src.indexOf('const ol="fluxgate.workbench.newSessionDraft"');
  const end = src.indexOf("class Rs extends Error", start);
  const { map, s } = storage({ [`fluxgate:workbench:child-draft:${SID}`]: draft("legacy"), [`fluxgate:workbench:child-draft:fluxgate:9101:${SID}`]: draft("A") });
  const ctx = { localStorage: s, qn: () => ({ accountId: { value: null } }), WeakMap, JSON, Object, String, Number };
  vm.createContext(ctx);
  vm.runInContext(`${rp};${src.slice(start, end)}`, ctx);
  assert.equal(map.has(`fluxgate:workbench:child-draft:${SID}`), false);
  assert.equal(map.get(`fluxgate:workbench:child-draft:fluxgate:9101:${SID}`), draft("A"));
});

test("3D staging draft: under the account key only; pending claimed by its user, local by the next sign-in; legacy key removed", () => {
  const q = nuxt("qfC2JFMx.js");
  const hs = q.indexOf("window.__fluxgateAccountKey=");
  const he = q.indexOf("const n7=zn(e=>{", hs);
  const c = nuxt("CtD0k-7l.js");
  const fs0 = c.indexOf("function oi(t){");
  const fe = c.indexOf("function ri(", fs0);
  assert.ok(hs > 0 && he > hs && fs0 > 0 && fe > fs0);
  const { map, s } = storage({ "fluxgate-agent:stage3d-draft": '{"old":1}', "fluxgate-agent:stage3d-draft@pending:fluxgate.9101": '{"scene":"A offline"}' });
  const account = { value: null };
  let refreshes = 0;
  const window = {};
  const ctx = { window, localStorage: s, En: () => ({ accountId: account, refreshLists: () => { refreshes++; return Promise.resolve(); } }), JSON, Array, Te: "fluxgate-agent:stage3d-draft", Bt: 256 * 1024 };
  vm.createContext(ctx);
  vm.runInContext(`${q.slice(hs, he)};${c.slice(fs0, fe)};globalThis.api={read:oi,write:ii}`, ctx);
  const { api } = ctx;
  assert.equal(map.has("fluxgate-agent:stage3d-draft"), false, "unscoped draft of an older build removed");
  assert.equal(api.read(s), null, "nothing while the account is unknown");
  assert.equal(api.write(s, { x: 1 }), false);
  assert.ok(refreshes > 0, "an unknown account asks the runtime to read it");
  account.value = "fluxgate:9102";
  assert.equal(api.read(s), null, "B does not get A's pending draft");
  account.value = "fluxgate:9101";
  assert.equal(api.read(s)?.scene, "A offline", "A claims its pending draft");
  assert.equal(api.write(s, { scene: "A" }), true);
  assert.equal(JSON.parse(map.get("fluxgate-agent:stage3d-draft@fluxgate:9101")).scene, "A");
  account.value = "local:k.0123456789abcdef0123456789abcdef";
  assert.equal(api.read(s), null);
  api.write(s, { scene: "signed out" });
  account.value = "fluxgate:9102";
  assert.equal(api.read(s)?.scene, "signed out", "the next sign-in gets the signed-out draft");
  assert.equal(api.write(s, { scene: "x".repeat(300 * 1024) }), false, "size limit kept");
});

// PR #33 review M1: the session composable loads the stored draft once the account is known and writes /
// deletes nothing before that (a separate session window starts without an account).
test("session draft: deferred load, no write or delete before it is loaded", () => {
  const src = nuxt("CmDYLdTq.js");
  assert.ok(src.includes('let __fgLd=!1;const __fgLoad=()=>{if(__fgLd||!n.accountId.value)return;__fgLd=!0;'), "load waits for the account, once");
  assert.ok(src.includes("__fgLdW=ye(()=>n.accountId.value,__fgLoad,{immediate:!0,flush:\"sync\"})"), "loads as soon as the account is first known");
  assert.ok(src.includes("ye(g,te=>{__fgLd&&el(e,te)},{deep:!0,flush:\"sync\"})"), "no write before the load");
  assert.ok(src.includes("A&&__fgLd&&el(e,g)"), "no delete on close before the load");
  assert.ok(!src.includes('if(!g.text&&!g.attachments.length){const te=TP(e,A);te&&(g.text=te.text,g.attachments=te.attachments)}const E=A?ye(g,te=>el(e,te)'), "the eager load is gone");
});

// PR #33 review M1': the 3D staging draft is never written for an account whose draft was not read
// first in this page, so a dialog opened before the account was known cannot overwrite it.
test("3D staging draft: no write before the account's draft was read; opening waits for the account", async () => {
  const q = nuxt("qfC2JFMx.js");
  const hs = q.indexOf("window.__fluxgateAccountKey=");
  const he = q.indexOf("const n7=zn(e=>{", hs);
  const c = nuxt("CtD0k-7l.js");
  const fs0 = c.indexOf("function oi(t){");
  const fe = c.indexOf("function ri(", fs0);
  const { map, s } = storage({ "fluxgate-agent:stage3d-draft@fluxgate:9101": '{"scene":"saved"}' });
  const account = { value: null };
  const watchers = [];
  const window = {};
  const ctx = {
    window, localStorage: s, JSON, Array, setTimeout, clearTimeout, Promise, Te: "fluxgate-agent:stage3d-draft", Bt: 256 * 1024,
    En: () => ({ accountId: account, refreshLists: () => Promise.resolve() }),
    Oe: (src, cb) => { const w = { src, cb }; watchers.push(w); return () => { watchers.splice(watchers.indexOf(w), 1); }; }
  };
  vm.createContext(ctx);
  vm.runInContext(`${q.slice(hs, he)};${c.slice(fs0, fe)};globalThis.api={read:oi,write:ii}`, ctx);
  const { api } = ctx;
  // Opened while the account is unknown: default scene shown; the user's edits are not saved over the draft.
  assert.equal(api.read(s), null);
  account.value = "fluxgate:9101";
  assert.equal(api.write(s, { scene: "default + edits" }), false, "not written: this page never read A's draft");
  assert.equal(map.get("fluxgate-agent:stage3d-draft@fluxgate:9101"), '{"scene":"saved"}');
  assert.equal(api.read(s)?.scene, "saved");
  assert.equal(api.write(s, { scene: "edited" }), true, "after reading A's draft, A's edits are saved");
  // __fluxgateAccountReady resolves when the account becomes known.
  account.value = null;
  const ready = window.__fluxgateAccountReady(1000);
  account.value = "fluxgate:9101";
  for (const w of [...watchers]) w.cb(w.src());
  assert.equal(await ready, true);
  assert.ok(uwu().includes("async function zt(){g.value=!1,window.__fluxgateAccountKey?.(\"x\")||await window.__fluxgateAccountReady?.(),"), "opening 3D staging waits for the account");
});
function uwu() { return nuxt("uwUvPdsC.js"); }
