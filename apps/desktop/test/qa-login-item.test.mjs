// A qa build does not touch the login item ("start at login"), which may be an installed Fluxgate's (security
// review-agent-pr40-m1.md, I3). Release builds are as before. The Electron app is a fake: nothing of this computer
// is read or written.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildKindDefine } from "../../../tools/build-kind.mjs";

const src = path.resolve(import.meta.dirname, "../src");
fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "qa-login-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const load = async (kind) => {
  const outfile = path.join(root, `${kind}.mjs`);
  await build({ entryPoints: [path.join(src, "workbench/desktop-prefs.ts")], bundle: true, platform: "node", format: "esm", outfile, define: buildKindDefine(kind), logLevel: "error" });
  return (await import(pathToFileURL(outfile).href)).applyLaunchOnStartup;
};
function run(apply, { enabled, now, platform = "win32", isPackaged = true }) {
  const calls = [];
  const app = { isPackaged, getLoginItemSettings: () => { calls.push("get"); return { openAtLogin: now }; }, setLoginItemSettings: (o) => calls.push(["set", o]) };
  return { result: apply(app, enabled, { platform }), calls };
}

test("a qa build neither reads nor changes the login item", async () => {
  const apply = await load("qa");
  for (const platform of ["win32", "darwin"]) for (const enabled of [true, false]) for (const now of [true, false])
    assert.deepEqual(run(apply, { enabled, now, platform }), { result: "skipped", calls: [] }, `${platform} ${enabled} ${now}`);
});

test("a packaged release build sets it as before", async () => {
  const apply = await load("release");
  for (const platform of ["win32", "darwin"]) for (const enabled of [true, false]) {
    assert.deepEqual(run(apply, { enabled, now: !enabled, platform }), { result: "applied", calls: ["get", ["set", { openAtLogin: enabled }]] });
    assert.deepEqual(run(apply, { enabled, now: enabled, platform }), { result: "unchanged", calls: ["get"] });
  }
  assert.deepEqual(run(apply, { enabled: true, now: false, platform: "linux" }), { result: "skipped", calls: [] });
  assert.deepEqual(run(apply, { enabled: true, now: false, isPackaged: false }), { result: "skipped", calls: [] });
});

test("nothing else in the app reads or changes it", () => {
  const users = fs.readdirSync(src, { recursive: true }).map(String).filter((f) => f.endsWith(".ts") && /LoginItemSettings/.test(fs.readFileSync(path.join(src, f), "utf8")));
  assert.deepEqual(users.map((f) => f.replaceAll("\\", "/")), ["workbench/desktop-prefs.ts"]);
});
