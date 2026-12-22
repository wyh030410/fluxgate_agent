// QA f783566 F1 (and 0.6.4 D-6): the workbench composer's unsent text and last folder belong to the
// backend's current account. The draft helpers are taken verbatim from the shipped prebuilt bundle
// (apps/frontend/prebuilt/_nuxt/CmDYLdTq.js, patched by tools/media-retire/qa064-edits.json) and run
// against an in-memory localStorage. The end-to-end check in the app is
// tools/smoke/ui/scenarios/f1-composer-draft-accounts.cjs.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const repo = path.resolve("..", "..");
const bundle = fs.readFileSync(path.join(repo, "apps/frontend/prebuilt/_nuxt/CmDYLdTq.js"), "utf8");
const start = bundle.indexOf('const ol="fluxgate.workbench.newSessionDraft"');
const end = bundle.indexOf("class Rs extends Error", start);

function load(seed = {}) {
  assert.ok(start > 0 && end > start, "draft helpers found in the bundle");
  const map = new Map(Object.entries(seed));
  const localStorage = {
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
  const account = { value: null };
  const ctx = { localStorage, qn: () => ({ accountId: account }), JSON, Object, String, Number };
  vm.createContext(ctx);
  vm.runInContext(`${bundle.slice(start, end)};globalThis.api={read:_M,write:Wi,folder:Hi,setFolder:Gs,claim:__fgDraftClaim}`, ctx);
  return { api: ctx.api, map, setAccount: (a) => { account.value = a; } };
}

test("composer draft is read and written under the current account only", () => {
  const { api, map, setAccount } = load();
  setAccount(null);
  api.write("typed before the account is known");
  assert.equal(map.size, 0, "nothing is stored while the account is unknown");
  assert.equal(api.read(), "");
  setAccount("fluxgate:9101");
  api.write("A draft");
  assert.equal(map.get("fluxgate.workbench.newSessionDraft@fluxgate:9101"), "A draft");
  setAccount("fluxgate:9102");
  assert.equal(api.read(), "", "B does not read A's draft");
  setAccount("local:k.0123456789abcdef0123456789abcdef");
  assert.equal(api.read(), "", "signed out does not read A's draft");
  setAccount("pending:fluxgate.9101");
  assert.equal(api.read(), "", "A's pending state starts empty");
  setAccount("fluxgate:9101");
  assert.equal(api.read(), "A draft", "A reads its own draft again");
  api.write("");
  assert.equal(map.has("fluxgate.workbench.newSessionDraft@fluxgate:9101"), false, "an emptied draft is removed");
});

test("legacy unscoped draft and folder (owner unknown) are removed on load and never read (PR #32 review N5)", () => {
  const { api, map, setAccount } = load({
    "fluxgate.workbench.newSessionDraft": "LEGACY",
    "fluxgate.workbench.lastFolder": JSON.stringify({ displayPath: "C:\old", rootPath: "C:\old" }),
    "fluxgate.workbench.newSessionDraft@fluxgate:9101": "A's own"
  });
  assert.equal(map.has("fluxgate.workbench.newSessionDraft"), false, "legacy draft removed");
  assert.equal(map.has("fluxgate.workbench.lastFolder"), false, "legacy folder removed");
  assert.equal(map.get("fluxgate.workbench.newSessionDraft@fluxgate:9101"), "A's own", "scoped drafts are kept");
  for (const a of ["fluxgate:9102", "local:k.0123456789abcdef0123456789abcdef", "pending:fluxgate.9101", "pending:session.0123456789abcdef0123456789abcdef"]) {
    setAccount(a);
    api.claim(a);
    assert.ok(!String(api.read()).includes("LEGACY"), `${a} does not see the legacy draft`);
    assert.equal(api.folder(), null, `${a} does not get the legacy folder`);
  }
});

test("pending:fluxgate.<uid> is claimed by that user only; local: goes to the next sign-in; pending:session never moves", () => {
  const { api, map, setAccount } = load();
  setAccount("pending:fluxgate.9101");
  api.write("offline A");
  api.setFolder({ displayPath: "D:\\a-project", projectId: "p-a" });
  setAccount("pending:session.0123456789abcdef0123456789abcdef");
  api.write("older build session");
  // B signs in over A's stored session: nothing of A moves to B.
  setAccount("fluxgate:9102");
  api.claim("fluxgate:9102");
  assert.equal(api.read(), "");
  assert.equal(api.folder(), null, "B does not get A's last folder (D-6)");
  assert.equal(map.get("fluxgate.workbench.newSessionDraft@pending:fluxgate.9101"), "offline A");
  // A signs in: A's pending draft and folder become A's.
  setAccount("fluxgate:9101");
  api.claim("fluxgate:9101");
  assert.equal(api.read(), "offline A");
  assert.equal(JSON.stringify(api.folder()), JSON.stringify({ displayPath: "D:\\a-project", projectId: "p-a" }));
  assert.equal(map.has("fluxgate.workbench.newSessionDraft@pending:fluxgate.9101"), false, "claimed once");
  // A signed-out draft goes to the next account that signs in (joined after its own draft).
  setAccount("local:k.0123456789abcdef0123456789abcdef");
  api.write("signed out text");
  setAccount("fluxgate:9101");
  api.claim("fluxgate:9101");
  assert.equal(api.read(), "offline A\n\nsigned out text");
  setAccount("fluxgate:9102");
  api.claim("fluxgate:9102");
  assert.equal(api.read(), "", "only the next sign-in gets it");
  assert.equal(map.get("fluxgate.workbench.newSessionDraft@pending:session.0123456789abcdef0123456789abcdef"), "older build session", "pending:session drafts stay isolated");
});

test("the composer swaps its in-memory draft when the backend account changes", () => {
  // Text watcher, account watcher (sync) and the sign-in state watcher are in the shipped bundle.
  assert.ok(bundle.includes('ye(()=>f.accountId.value,(M,Y)=>{M!==Y&&(__fgDraftClaim(M),J.value={...J.value,text:M?_M():"",folder:M?Hi():null,additionalFolders:[]},v.drafts.delete("__new__"))},{flush:"sync"})'));
  assert.ok(bundle.includes("ye(()=>[t.value,l.value?.id??null]"), "sign-in state changes re-read the workbench account");
  const runtime = fs.readFileSync(path.join(repo, "apps/frontend/prebuilt/_nuxt/qfC2JFMx.js"), "utf8");
  assert.ok(runtime.includes("accountChanged(){return h.signal.aborted?Promise.resolve():(I(null),C=null,H())}"));
  assert.ok(runtime.includes("const g0=_;const se=await t.info(h.signal);if(h.signal.aborted||g0!==_)return;"), "a stale refresh cannot restore the old account");
  assert.ok(!bundle.includes("e.getItem(ol)") && !bundle.includes("a.setItem(ol,e)"), "no unscoped draft access left");
});

// PR #32 review N3: runtime account lookups that started before an account change never write back.
test("a stale account lookup does not write the old account into the runtime", () => {
  const runtime = fs.readFileSync(path.join(repo, "apps/frontend/prebuilt/_nuxt/qfC2JFMx.js"), "utf8");
  assert.ok(runtime.includes("S=t.info(h.signal).then(ue=>se!==_?v.value??null:(h.signal.aborted||(v.value=ue.accountId),ue.accountId))"), "P(): stale answer is not assigned");
  assert.ok(!runtime.includes("se!==_&&v.value?v.value:(h.signal.aborted||(v.value=ue.accountId)"), "the old write-back is gone");
  // Simulate P() with a generation change in between: the stale answer must not land in v.
  const v = { value: null };
  let _ = 0;
  const P = (answer) => { const se = _; return Promise.resolve({ accountId: answer }).then((ue) => (se !== _ ? v.value ?? null : (v.value = ue.accountId, ue.accountId))); };
  const pending = P("fluxgate:9101");
  _++; // accountChanged(): I(null)
  return pending.then((r) => { assert.equal(r, null); assert.equal(v.value, null, "old account not written back"); });
});
