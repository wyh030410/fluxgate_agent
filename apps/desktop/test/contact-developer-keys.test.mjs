// QA 0.6.4 D-2 / D-3: the "请联系开发者" dialog (apps/frontend/prebuilt/contact-developer.js) under real
// key and mouse event sequences in a hidden Electron window (tools/smoke/ui/contact-keys.cjs, fixture
// tools/smoke/ui/fixtures/contact-developer.html). Skipped when the Electron binary is not installed.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "../../..");
const exe = path.join(repo, "node_modules/electron/dist", process.platform === "win32" ? "electron.exe" : process.platform === "darwin" ? "Electron.app/Contents/MacOS/Electron" : "electron");

test("contact-developer dialog: Enter / Space / Escape / mouse sequences", { skip: !fs.existsSync(exe) && "electron binary not installed" }, () => {
  const r = spawnSync(exe, [path.join(repo, "tools/smoke/ui/contact-keys.cjs")], { encoding: "utf8", timeout: 90_000, env: { ...process.env, ELECTRON_ENABLE_LOGGING: "" } });
  const out = `${r.stdout}\n${r.stderr}`;
  const failed = out.split("\n").filter((l) => l.startsWith("FAIL"));
  assert.deepEqual(failed, [], out.slice(-4000));
  assert.match(out, /contact-developer keys: all passed/, out.slice(-4000));
});
