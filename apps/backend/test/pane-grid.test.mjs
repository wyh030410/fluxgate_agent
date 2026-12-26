// The arrangement of the panels: columns with groups above each other, moving, folding when there is no room, minimising.
import test from "node:test";
import assert from "node:assert/strict";

const lib = (name) => import(`../../frontend/src/workbench/lib/${name}.js`);
const g = await lib("paneGroups");
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, String(v)) };
const look = (grid) => grid.map((column) => column.groups.map((group) => group.panels.join("+")).join("/")).join(" | ");
const sums = (grid) => { assert.ok(!grid.length || Math.abs(grid.reduce((n, c) => n + c.w, 0) - 1) < 1e-9); for (const c of grid) assert.ok(Math.abs(c.groups.reduce((n, x) => n + x.h, 0) - 1) < 1e-9); };
const open = (...panels) => panels.reduce((layout, panel) => g.openPanel(layout, panel), g.noPanes());
const all = ["diff", "files", "terminal", "browser", "plan"], room = { columns: 4, rows: 4 };
const move = (layout, panel, target, { available = all, columns = 4, rows = 4 } = {}) => {
  const seen = g.visible(layout, available);
  return g.movePanel(layout, seen, g.fit(seen.grid, columns, rows), panel, target, { columns, rows });
};

test("panels go beside, above and into each other", () => {
  let l = open("diff", "files", "terminal", "browser");
  assert.equal(look(l.grid), "diff+files+terminal+browser");
  assert.equal(l.active, "browser");
  l = move(l, "terminal", { c: 0, r: 0, side: "right" });
  l = move(l, "browser", { c: 1, r: 0, side: "bottom" });
  l = move(l, "files", { c: 0, r: 0, side: "left" });
  assert.equal(look(l.grid), "files | diff | terminal/browser");
  sums(l.grid);
  l = move(l, "files", { c: 2, r: 0, side: "into" });
  assert.equal(look(l.grid), "diff | terminal+files/browser");
  assert.equal(l.active, "files");
  l = move(l, "diff", { c: 1, r: 1, side: "bottom" });
  assert.equal(look(l.grid), "terminal+files/browser/diff", "an empty column gives its space back");
  sums(l.grid);
});

test("a move that changes nothing or has no room is refused", () => {
  const one = open("diff");
  for (const side of ["into", "left", "right", "top", "bottom"]) assert.equal(move(one, "diff", { c: 0, r: 0, side }), null, side);
  let l = move(open("diff", "files", "terminal"), "terminal", { c: 0, r: 0, side: "right" });
  assert.equal(move(l, "terminal", { c: 0, r: 0, side: "right" }), null, "it is there already");
  assert.equal(move(l, "files", { c: 0, r: 0, side: "left" }, { columns: 2 }), null, "no room for a third column");
  assert.ok(move(l, "terminal", { c: 0, r: 0, side: "left" }, { columns: 2 }), "changing sides needs no more room");
  l = move(l, "files", { c: 0, r: 0, side: "bottom" }, { rows: 2 });
  assert.equal(move(l, "terminal", { c: 0, r: 0, side: "top" }, { rows: 2 }), null);
  assert.equal(move(l, "nothing", { c: 0, r: 0, side: "top" }), null);
  assert.equal(move(l, "diff", { c: 7, r: 0, side: "into" }), null);
  assert.equal(move(l, "diff", null), null);
});

test("one step with the keyboard and back", () => {
  const go = (l, panel, direction) => move(l, panel, g.stepTarget(l.grid, panel, direction));
  let l = open("diff", "terminal");
  l = go(l, "terminal", "down");
  assert.equal(look(l.grid), "diff/terminal");
  l = go(l, "terminal", "up");
  assert.equal(look(l.grid), "diff+terminal");
  l = go(l, "terminal", "left");
  assert.equal(look(l.grid), "terminal | diff");
  assert.equal(go(l, "terminal", "left"), null);
  assert.equal(look(go(l, "terminal", "right").grid), "diff+terminal");
});

test("closing: the neighbour in the same group follows, other groups stay", () => {
  let l = open("diff", "files", "terminal");
  l = move(l, "terminal", { c: 0, r: 0, side: "bottom" });
  l = g.openPanel(l, "diff");
  const shown = (layout) => layout.grid.flatMap((c) => c.groups.map((group) => g.shownIn(group, layout.recent)));
  assert.deepEqual(shown(l), ["diff", "terminal"]);
  l = g.closePanel(l, "diff");
  assert.deepEqual([l.active, shown(l)], ["files", ["files", "terminal"]]);
  l = g.closePanel(l, "files");
  assert.deepEqual([l.active, look(l.grid)], ["terminal", "terminal"]);
  l = g.closePanel(l, "terminal");
  assert.deepEqual([l.active, l.grid, l.opened], [null, [], []]);
});

test("a minimised panel keeps its place", () => {
  let l = move(open("diff", "terminal", "browser"), "browser", { c: 0, r: 0, side: "right" });
  l = g.minimizePanel(l, "browser");
  assert.deepEqual([l.active, l.opened, look(g.visible(l, all).grid)], ["terminal", ["diff", "terminal", "browser"], "diff+terminal"]);
  sums(g.visible(l, all).grid);
  l = move(l, "terminal", { c: 0, r: 0, side: "bottom" });
  l = g.openPanel(l, "browser");
  assert.deepEqual([l.active, l.minimized, look(l.grid)], ["browser", [], "diff/terminal | browser"]);
  l = g.minimizePanel(g.minimizePanel(l, "browser"), "browser");
  assert.deepEqual(g.closePanel(l, "browser").minimized, [], "closing it takes the card away");
  let only = g.minimizePanel(open("terminal"), "terminal");
  assert.deepEqual([only.active, only.opened, g.visible(only, all).grid], [null, ["terminal"], []]);
  only = g.openPanel(only, "files");
  assert.equal(look(g.visible(only, all).grid), "files");
});

test("without room the columns stand below each other, then become tabs, and unfold again", () => {
  let l = move(move(open("diff", "files", "terminal"), "files", { c: 0, r: 0, side: "right" }), "terminal", { c: 1, r: 0, side: "right" });
  assert.equal(look(l.grid), "diff | files | terminal");
  const before = structuredClone(l.grid);
  assert.equal(look(g.fit(l.grid, 2, 4)), "diff | files/terminal");
  assert.equal(look(g.fit(l.grid, 1, 4)), "diff/files/terminal");
  assert.equal(look(g.fit(l.grid, 1, 2)), "diff/files+terminal");
  assert.equal(look(g.fit(l.grid, 1, 1)), "diff+files+terminal");
  assert.equal(look(g.fit(l.grid, 0, 0)), "diff+files+terminal");
  sums(g.fit(l.grid, 2, 2));
  assert.deepEqual(l.grid, before);
  assert.equal(g.fit(l.grid, 3, 1), l.grid, "the same when all of it fits");
  // What is moved while folded becomes the arrangement; nothing is lost.
  l = move(l, "diff", { c: 0, r: 1, side: "into" }, { columns: 1, rows: 2 });
  assert.equal(look(l.grid), "files+terminal+diff");
});

test("three groups in a small window: each has room for more than its bar and one line", () => {
  const l = move(move(open("diff", "files", "terminal"), "files", { c: 0, r: 0, side: "bottom" }), "terminal", { c: 0, r: 1, side: "bottom" });
  assert.equal(look(l.grid), "diff/files/terminal");
  for (const r of g.rects(l.grid.map((c) => ({ ...c, groups: c.groups.map((x, i) => ({ ...x, h: [0.1, 0.1, 0.8][i] })) })), 280, 640)) assert.ok(r.height * 640 >= 199.9, JSON.stringify(r));
});

test("sizes: least widths, dividers and hidden panels", () => {
  assert.deepEqual(g.atLeast([0.5, 0.5], 1000, 280), [0.5, 0.5]);
  const [a, b] = g.atLeast([0.1, 0.9], 1000, 280);
  assert.ok(Math.abs(a - 0.28) < 1e-9 && Math.abs(a + b - 1) < 1e-9);
  assert.deepEqual(g.atLeast([0.1, 0.9], 400, 280), [0.5, 0.5], "no room for both: halves");
  assert.deepEqual(g.resizeShares([0.4, 0.4, 0.2], 0, 0.1).map((n) => +n.toFixed(3)), [0.5, 0.3, 0.2]);
  assert.deepEqual(g.resizeShares([0.5, 0.5], 0, 9, 0.2).map((n) => +n.toFixed(3)), [0.8, 0.2]);
  assert.deepEqual(g.resizeShares([0.5, 0.5], 0, -9, 0.2).map((n) => +n.toFixed(3)), [0.2, 0.8]);
  let l = move(move(open("diff", "files", "terminal"), "files", { c: 0, r: 0, side: "right" }), "terminal", { c: 1, r: 0, side: "right" });
  l = g.minimizePanel(l, "terminal");
  const seen = g.visible(l, all).grid.map((c, i) => ({ ...c, w: i ? 0.25 : 0.75 }));
  const whole = g.takeSizes(l.grid, seen);
  sums(whole);
  assert.equal(whole[2].w, l.grid[2].w, "the hidden column keeps its share");
  assert.ok(Math.abs(whole[0].w / whole[1].w - 3) < 1e-9);
  const placed = g.rects(l.grid, 0, 0);
  assert.deepEqual(placed.map(({ c, r }) => [c, r]), [[0, 0], [1, 0], [2, 0]]);
  assert.ok(Math.abs(placed[2].left + placed[2].width - 1) < 1e-9);
});

test("saved arrangements: this version, older ones, damaged ones", async () => {
  const { loadPanes, savePanes } = await lib("paneLayoutStore"), KEY = "fluxgate-agent:workbench-panes";
  let l = move(open("diff", "terminal", "browser"), "terminal", { c: 0, r: 0, side: "right" });
  l = g.minimizePanel(l, "browser");
  savePanes("a", { ...l, panelsVisible: true });
  savePanes("beside", { ...l, panelsVisible: true, beside: true });
  assert.equal(loadPanes("beside").beside, true);
  assert.equal(loadPanes("a").beside, undefined);
  const back = g.settle({ ...g.noPanes(), ...loadPanes("a") });
  assert.deepEqual([look(back.grid), back.active, back.minimized], [look(l.grid), l.active, ["browser"]]);

  // 0.6.x: tabs only, then two groups with a divider for all sessions.
  store.set(KEY, JSON.stringify({ tabs: { opened: ["files", "diff"], active: "files", panelsVisible: true }, two: { opened: ["diff", "files", "terminal"], active: "terminal", panelsVisible: true, lower: ["terminal"], shown: { upper: "files", lower: "terminal" } } }));
  store.set("fluxgate-agent:workbench-panel-split", "0.700");
  assert.equal(look(g.settle(loadPanes("tabs")).grid), "files+diff");
  const two = g.settle(loadPanes("two"));
  assert.equal(look(two.grid), "diff+files/terminal");
  assert.deepEqual([two.active, g.shownIn(two.grid[0].groups[0], two.recent), +two.grid[0].groups[0].h.toFixed(3)], ["terminal", "files", 0.7]);
  savePanes("two", { ...two });
  assert.equal("lower" in JSON.parse(store.get(KEY)).two, false);

  const bad = (saved) => { store.set(KEY, JSON.stringify({ x: { opened: ["diff", "files"], active: "diff", panelsVisible: true, ...saved } })); const l = g.settle(loadPanes("x")); sums(l.grid); assert.deepEqual([...l.grid.flatMap((c) => c.groups.flatMap((x) => x.panels))].sort(), ["diff", "files"]); return l; };
  bad({ grid: "no" });
  bad({ grid: [] });
  bad({ grid: [null, { groups: 4 }, { w: -3, groups: [{ h: "x", panels: ["diff", "diff", "evil", 7] }, null] }] });
  bad({ grid: [{ w: 1e9, groups: [{ h: 0, panels: ["files"] }] }, { groups: [{ panels: ["files", "diff"] }] }], recent: { a: 1 }, minimized: "terminal" });
  assert.deepEqual(bad({ minimized: ["files", "files", "terminal"] }).minimized, ["files"]);
});

test("random moves lose no panel and keep the shares whole", () => {
  let seed = 7;
  const pick = (n) => (seed = (seed * 48271) % 2147483647) % n;
  let l = open(...all);
  for (let i = 0; i < 3000; i++) {
    const panel = all[pick(all.length)], what = pick(8), columns = 1 + pick(4), rows = 1 + pick(4);
    if (what === 0) l = g.closePanel(l, panel);
    else if (what === 1) l = g.openPanel(l, panel);
    else if (what === 2) l = g.minimizePanel(l, panel);
    else {
      const available = all.filter(() => pick(6)), seen = g.visible(l, available), grid = g.fit(seen.grid, columns, rows);
      if (!g.locate(grid, panel)) continue;
      const c = pick(grid.length), target = { c, r: pick(grid[c].groups.length), side: ["into", "left", "right", "top", "bottom"][pick(5)] };
      l = g.movePanel(l, seen, grid, panel, target, { columns, rows }) ?? l;
    }
    sums(l.grid);
    assert.deepEqual(l.grid.flatMap((c) => c.groups.flatMap((x) => x.panels)).sort(), [...l.opened].sort());
    assert.ok(l.grid.length <= 8 && (l.active === null || !l.minimized.includes(l.active)));
    assert.equal(l.active === null, l.opened.every((p) => l.minimized.includes(p)));
  }
});

test("an opened panel gets its room and the details make way", async () => {
  const r = await lib("paneRoom");
  // The space beside the sidebar at 1440, 1280 and 1100 px.
  assert.equal(r.railFits(1100, 0), true);
  assert.equal(r.railFits(1100, 1), false);
  assert.equal(r.railFits(1600, 1), true);
  assert.deepEqual([1100, 940, 760].map((w) => r.isNarrow(w, true)), [false, false, true]);
  assert.equal(r.isNarrow(940, false), true);
  // Two thirds for the panels, as long as the conversation keeps 520; without a largest width.
  assert.deepEqual([940, 1100, 1367, 1600, 2220, 4000].map((w) => r.paneWidth(null, w)), [560, 680, 911, 1067, 1480, 2667]);
  for (const chosen of [null, 100, 700, 5000]) for (let w = 920; w < 3000; w += 70) {
    const pane = r.paneWidth(chosen, w);
    assert.ok(pane >= r.PANE_MIN && w - pane >= r.CHAT_MIN, `${chosen} ${w} ${pane}`);
  }
  assert.equal(r.paneWidth(1900, 2600), 1900, "what the user dragged stays");
  assert.equal(r.drawerWidth(560), 536);
});

test("a width dragged in the layout of an earlier version is not taken over", async () => {
  const r = await lib("paneRoom");
  for (const old of ["panel", "pane"]) store.set(`fluxgate-agent:workbench-${old}-width`, "700");
  assert.equal(r.loadPaneWidth(1), null);
  store.set(r.paneWidthKey(1), "450");
  assert.equal(r.loadPaneWidth(1), 450);
  assert.equal(r.loadPaneWidth(2), null);
});

test("the row of tabs: shorter names, then icons, then whole tabs left out", async () => {
  const { BARE, GAP, PAGE_MIN, fitTabs } = await lib("tabFit"), LIST = 34,
    tabs = [80, 80, ...Array(6).fill(180)].map((named, i) => ({ named, page: i > 1 })),
    wide = ({ widths, first, last }) => widths.slice(first, last + 1).reduce((a, w) => a + w + GAP, -GAP);
  assert.equal(fitTabs(tabs, 2, 2000, LIST).list, false);
  for (let room = 100; room < 1300; room += 7) for (let open = 0; open < tabs.length; open++) for (const before of [0, 3, 7]) {
    const fit = fitTabs(tabs, open, room, LIST, before), all = fit.first === 0 && fit.last === tabs.length - 1;
    assert.ok(open >= fit.first && open <= fit.last, `the open tab is in sight: ${room} ${open}`);
    assert.ok(wide(fit) <= room - (fit.list ? LIST : 0), "nothing is cut");
    assert.equal(fit.widths[open], Math.min(tabs[open].named, room - (fit.list ? LIST : 0)), "it keeps its name as long as it can");
    if (!all || fit.widths.some((w, i) => w < tabs[i].named)) assert.ok(fit.list, "what is short or missing is in the list");
    if (!all) {
      assert.ok(room - LIST - wide(fit) < PAGE_MIN + GAP, "no empty room for another tab");
      for (let next = fit.first; next <= fit.last; next++) if (tabs[next].page && tabs[open].page) assert.ok(fitTabs(tabs, next, room, LIST, fit.first).widths[next] === fit.widths[open], "every page gets the same room");
    }
    fit.widths.forEach((w, i) => assert.ok(w >= (tabs[i].page || !fit.bare ? Math.min(tabs[i].named, PAGE_MIN, room - LIST) : BARE)));
  }
  // Turning the row with the wheel may leave the open one behind.
  const turned = fitTabs(tabs, 0, 400, LIST, 5, false);
  assert.ok(turned.first > 0 && turned.last === tabs.length - 1);
});

test("the tools get a row of their own before anything is squeezed", async () => {
  const r = await lib("paneRoom");
  assert.equal(r.barRows("terminal", 1000, 7, 3), 1);
  assert.equal(r.barRows("terminal", 560, 7, 3), 2);
  for (const panel of ["browser", "plan", "tasks"]) assert.equal(r.barRows(panel, 280, 7, 3), 1, "no empty row for a panel without tools");
  for (const panel of ["terminal", "diff", "files", "preview"]) for (let w = 280, rows = 2; w < 1400; w += 10) { const now = r.barRows(panel, w, 5, 3); assert.ok(now <= rows, "more room never needs more rows"); rows = now; }
});

test("the strip to drag is at least 12 px wide everywhere, a drawer has none", async () => {
  const r = await lib("paneRoom"), left = { left: 0, top: 0, width: 0.5, height: 0.5 }, right = { left: 0.5, top: 0.5, width: 0.5, height: 0.5 };
  assert.equal(r.insetOf(left, false).l, r.GUTTER);
  assert.ok(r.GUTTER >= 12);
  assert.ok(r.insetOf(left, false).r + r.insetOf(right, false).l >= 12);
  assert.ok(r.insetOf(left, false).b + r.insetOf(right, false).t >= 12);
  assert.equal(r.insetOf(left, true).l, r.insetOf(right, true).r);
  // The panels reach the edges of the window.
  assert.deepEqual([r.insetOf(left, false).t, r.insetOf(right, false).r, r.insetOf(right, false).b, r.insetOf(left, true).l], [0, 0, 0, 0]);
});

test("the last column has room for its tabs beside the buttons of the window", async () => {
  const g = await lib("paneGroups"), r = await lib("paneRoom");
  for (const n of [2, 3, 4]) for (let width = r.topRowNeeds(n); width < 2400; width += 37) {
    const px = g.columnShares(Array(n).fill(1 / n), width).map((w) => w * width);
    assert.ok(Math.abs(px.reduce((a, b) => a + b) - width) < 0.01 && px.every((w) => w >= g.COLUMN_MIN - 0.01) && px.at(-1) >= g.COLUMN_MIN + g.LAST_EXTRA - 0.01, `${n} ${width} ${px}`);
  }
});
