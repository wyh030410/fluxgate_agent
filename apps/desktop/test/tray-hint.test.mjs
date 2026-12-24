// The first close to the tray says once, ever, that the app still runs.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { buildKindDefine } from "../../../tools/build-kind.mjs";

fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "tray-hint-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const outfile = path.join(root, "prefs.mjs");
await build({ entryPoints: [path.resolve(import.meta.dirname, "../src/workbench/desktop-prefs.ts")], bundle: true, platform: "node", format: "esm", outfile, define: buildKindDefine("release"), logLevel: "error" });
const { createTrayHint, parseDesktopPrefs } = await import(pathToFileURL(outfile).href);

function hint(name, over = {}) {
  const shown = [], file = path.join(root, name);
  const tell = createTrayHint({ file: () => file, enabled: () => true, isSupported: () => true, locale: () => "en", platform: "win32", show: () => shown.push("window"), create: (o) => ({ on: (_e, fn) => { o.click = fn; }, show: () => shown.push(o) }), ...over });
  return { tell, shown };
}

test("shown once, also after a restart; its click opens the window", () => {
  const a = hint("once");
  assert.deepEqual([a.tell(), a.tell(), a.tell()], [true, false, false]);
  assert.match(a.shown[0].body, /system tray.*Quit/);
  a.shown[0].click();
  assert.equal(a.shown.at(-1), "window");
  const later = hint("once");
  assert.equal(later.tell(), false);
  assert.equal(later.shown.length, 0);
});

test("switched-off notifications stay off and do not use the hint up", () => {
  assert.equal(hint("off", { enabled: () => false }).tell(), false);
  assert.equal(hint("off", { isSupported: () => false }).tell(), false);
  assert.equal(hint("off").tell(), true);
  assert.equal(parseDesktopPrefs({ machine: { "notifications.enabled": false } }).notifications, false);
  assert.equal(parseDesktopPrefs({ machine: {} }).notifications, true);
});

test("without a place to remember it nothing is shown; macOS names the menu bar", () => {
  const lost = hint("lost", { file: () => path.join(root, "missing", "x") });
  assert.deepEqual([lost.tell(), lost.shown.length], [false, 0]);
  const mac = hint("mac", { platform: "darwin", locale: () => "zh" });
  mac.tell();
  assert.match(mac.shown[0].body, /菜单栏/);
});
