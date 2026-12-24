// "Allow for this session" on the cards of the Chrome extension. No browser: the bridge is a stand-in.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "./helpers/integration.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/extension-sites-"));
  mod = await import(pathToFileURL(await bundle("test/extension-sites-entry.ts", dir)).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function setup({ sessionId = "s1", accountId = "a", clock = { now: 1000 }, sites = mod.createSessionSites({ now: () => clock.now }), allowed = () => true } = {}) {
  const asked = [], done = [], saved = [], answers = [];
  const opts = {
    context: { accountId, sessionId },
    bridge: { tabState: () => ({ ok: true, url: "https://shop.example/a", suspended: false }), execute: async (c) => (done.push(c.action), { ok: true, data: {} }) },
    siteGate: { allows: (_, url, action) => allowed(url, action), isAlwaysAllowed: (_, site) => saved.includes(site), approveSite: (_, site) => saved.push(site), sessionSites: sites, ask: async (r) => (asked.push([r.action, r.site, r.scopes ?? null]), answers.shift() ?? "deny") }
  };
  const call = async (name, args) => (await mod.callBrowserTool(opts, name, { tab: "chrome:1", ...args })).isError !== true;
  return { asked, done, saved, answers, sites, clock, call, go: (url = "https://shop.example/b") => call("navigate", { url }), click: () => call("click", { ref: "e1" }) };
}

test("the session is offered when a site comes up again, and then its pages open without a question", async () => {
  const s = setup();
  s.answers.push("once", "session");
  assert.deepEqual([await s.go(), await s.go(), await s.go(), await s.go("https://shop.example/c")], [true, true, true, true]);
  assert.deepEqual(s.asked, [["navigate", "shop.example", ["once", "always"]], ["navigate", "shop.example", ["session", "always"]]]);
  assert.equal(await s.go("https://other.example/"), false, "another site is asked for");
  assert.deepEqual([s.asked.length, s.saved], [3, []]);
});

test("clicks and entries keep asking, one by one, and never offer the session", async () => {
  const s = setup();
  s.sites.answered("a", "s1", "shop.example", "session");
  s.answers.push("once", "once", "session");
  assert.deepEqual([await s.click(), await s.call("fill", { ref: "e2", value: "x" }), await s.click()], [true, true, false], "an answer that was not offered counts as no");
  assert.deepEqual(s.asked, [["click", "shop.example", null], ["fill", "shop.example", null], ["click", "shop.example", null]]);
});

test("the grant ends after a day and with the session, and is not another session's or account's", async () => {
  const s = setup();
  s.sites.answered("a", "s1", "shop.example", "session");
  assert.equal(await s.go(), true);
  for (const other of [{ sessionId: "s2" }, { accountId: "b" }]) assert.equal(await setup({ ...other, sites: s.sites }).go(), false);
  s.clock.now += 24 * 60 * 60 * 1000;
  assert.equal(await s.go(), false);
  s.sites.answered("a", "s1", "shop.example", "session");
  assert.equal(await s.go(), true);
  s.sites.reset("s1");
  assert.equal(await s.go(), false);
  assert.deepEqual(s.asked.at(-1)[2], ["once", "always"]);
});

test("a denied card grants nothing; the browser policy stays above the grant", async () => {
  const s = setup();
  assert.equal(await s.go(), false);
  assert.deepEqual([s.done, s.sites.scopes("a", "s1", "shop.example")], [[], ["once", "always"]]);
  const blocked = setup({ allowed: (_, action) => action !== "navigate" });
  blocked.sites.answered("a", "s1", "shop.example", "session");
  assert.equal(await blocked.go(), false);
  assert.deepEqual(blocked.done, []);
});
