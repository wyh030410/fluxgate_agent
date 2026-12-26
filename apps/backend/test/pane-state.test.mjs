// What the panels remember and send: arrangement per session and comments on a plan (plain modules of the interface).
import test from "node:test";
import assert from "node:assert/strict";

const lib = (name) => import(`../../frontend/src/workbench/lib/${name}.js`);
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k) };

test("the open panels of a session come back; the last 100 sessions are kept", async () => {
  const { loadPanes, savePanes } = await lib("paneLayoutStore");
  assert.equal(loadPanes("a"), null);
  savePanes("a", { opened: ["files", "diff"], active: "diff", panelsVisible: true });
  assert.deepEqual(loadPanes("a"), {
    opened: ["files", "diff"], active: "diff", panelsVisible: true, preview: null, document: null, minimized: [],
    recent: ["diff", "files"], grid: [{ w: 1, groups: [{ h: 1, panels: ["files", "diff"] }] }]
  });
  // A preview without its file would be empty.
  savePanes("a", { opened: ["preview"], active: "preview", panelsVisible: true });
  assert.deepEqual(loadPanes("a").opened, []);
  savePanes("a", { preview: "a.pdf" });
  assert.deepEqual([loadPanes("a").opened, loadPanes("a").preview], [["preview"], "a.pdf"]);
  for (let i = 0; i < 100; i++) savePanes(`s${i}`, { opened: ["files"] });
  assert.equal(loadPanes("a"), null);
  assert.deepEqual(loadPanes("s99").opened, ["files"]);
  store.set("fluxgate-agent:workbench-panes", "{broken");
  assert.equal(loadPanes("s99"), null);
});

test("the newest plan and the comments sent about it", async () => {
  const { feedbackText, latestPlan, quoteOf } = await lib("planComments");
  const plan = (id, text) => ({ type: "permission", kind: "plan", id, status: "pending", input: { plan: text } });
  assert.equal(latestPlan({ transcript: [] }), null);
  assert.deepEqual(latestPlan({ transcript: [plan("1", "old"), plan("2", "new"), { type: "tool" }] }), { id: "2", text: "new", status: "pending" });
  assert.equal(quoteOf("  two\n lines "), "two lines");
  assert.equal(quoteOf("x".repeat(400)).length, 300);
  assert.equal(feedbackText("Comments:", [{ quote: "q", text: "t" }]), "Comments:\n\n> q\nt");
});
