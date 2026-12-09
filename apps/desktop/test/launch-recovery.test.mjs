// Launch watchdog deadline: the Intel build running under Rosetta on Apple Silicon gets a longer
// startup budget; every other platform/arch keeps the 30 s deadline and the exact recovery text.
// The module is bundled with `electron` replaced by a stub (it is imported transitively via the updater).
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/launch-recovery");
const electronNames = ["app", "BrowserWindow", "dialog", "ipcMain", "Menu", "nativeImage", "nativeTheme", "net", "powerMonitor", "powerSaveBlocker", "protocol", "safeStorage", "screen", "session", "shell", "systemPreferences", "Tray", "utilityProcess", "webContents", "clipboard", "crashReporter"];
const stubElectron = {
  name: "stub-electron",
  setup(b) {
    b.onResolve({ filter: /^electron$/ }, () => ({ path: "electron", namespace: "stub-electron" }));
    b.onLoad({ filter: /.*/, namespace: "stub-electron" }, () => ({
      loader: "js",
      contents: [
        "const app = { isPackaged: false, getPath: () => '/tmp', getVersion: () => '0.0.0', on() {}, whenReady: () => Promise.resolve() };",
        ...electronNames.filter((n) => n !== "app").map((n) => `const ${n} = {};`),
        `export { ${electronNames.join(", ")} };`,
        `export default { ${electronNames.join(", ")} };`
      ].join("\n")
    }));
  }
};

let mod;
test.before(async () => {
  await rm(generated, { recursive: true, force: true });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "launch-recovery.mjs");
  await build({ entryPoints: ["src/workbench/launch-recovery.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node22", logLevel: "error", plugins: [stubElectron] });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true }));

test("only a translated (Rosetta) process on macOS gets the longer deadline", () => {
  const { launchDeadlineMs, STARTUP_DEADLINE_MS, TRANSLATED_DEADLINE_FACTOR } = mod;
  assert.equal(STARTUP_DEADLINE_MS, 30_000);
  assert.equal(launchDeadlineMs({ platform: "darwin", translated: true }), 30_000 * TRANSLATED_DEADLINE_FACTOR);
  assert.equal(launchDeadlineMs({ platform: "darwin", translated: true }), 120_000);
  assert.equal(launchDeadlineMs({ platform: "darwin", translated: false }), 30_000);
  // Windows (including x64 emulated on Windows on ARM) and Linux keep the current behavior.
  assert.equal(launchDeadlineMs({ platform: "win32", translated: true }), 30_000);
  assert.equal(launchDeadlineMs({ platform: "win32", translated: false }), 30_000);
  assert.equal(launchDeadlineMs({ platform: "linux", translated: true }), 30_000);
  assert.equal(launchDeadlineMs({ platform: "darwin" }), 30_000);
});

test("the watchdog arms its timer with the configured deadline and reports it", () => {
  const timers = [];
  const problems = [];
  let now = 1_000;
  const wd = mod.createLaunchWatchdog({
    deadlineMs: 120_000,
    now: () => now,
    setTimer: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimer: () => {},
    onProblem: (p, d) => problems.push([p, d])
  });
  wd.start();
  assert.equal(timers.at(-1).ms, 120_000);
  now += 45_000; // past the old 30 s deadline: still waiting
  assert.equal(wd.remainingMs(), 75_000);
  wd.backendHealthy();
  timers.at(-1).fn();
  assert.deepEqual(problems, [["page_stuck", "no render within 120 s"]]);
});

test("the default watchdog still uses 30 s", () => {
  const timers = [];
  const wd = mod.createLaunchWatchdog({ setTimer: (fn, ms) => { timers.push(ms); return 1; }, clearTimer: () => {}, onProblem: () => {} });
  wd.start();
  assert.deepEqual(timers, [30_000]);
});

test("recovery text shows the actual deadline and is unchanged at 30 s", () => {
  const page = (problem, locale, deadlineMs) => mod.recoveryPageHtml({ problem, locale, detail: "", logFile: "/tmp/startup.log", platform: "darwin", deadlineMs });
  assert.match(page("page_stuck", "en"), /The interface did not appear within 30 seconds \(its files may be missing or damaged\)\./);
  assert.match(page("backend_timeout", "en"), /The background service was not ready within 30 seconds\./);
  assert.match(page("page_stuck", "zh"), /界面在 30 秒内没有显示出来/);
  assert.match(page("backend_timeout", "zh"), /后台服务在 30 秒内没有就绪/);
  assert.match(page("page_stuck", "en", 120_000), /within 120 seconds/);
  assert.match(page("backend_timeout", "zh", 120_000), /后台服务在 120 秒内没有就绪/);
  for (const locale of ["en", "zh"]) {
    for (const problem of Object.keys(mod.RECOVERY_TEXT[locale].problems)) {
      assert.doesNotMatch(page(problem, locale, 120_000), /\{seconds\}/, `${locale}/${problem}`);
    }
  }
});
