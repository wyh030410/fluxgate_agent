// Machine-policy path resolution must never block or throw at module load. On windows-latest the
// PowerShell Known Folder query used to run synchronously during backend init and could time out
// (spawnSync powershell.exe ETIMEDOUT), killing startup. These tests bundle the policy modules with
// node:child_process replaced by a recording stub so no real process is ever spawned.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/known-folder");
const calls = [];
globalThis.__knownFolderTest = { calls, behavior: () => { throw new Error("unexpected spawn"); } };

const stubChildProcess = {
  name: "stub-child-process",
  setup(b) {
    b.onResolve({ filter: /^(node:)?child_process$/ }, () => ({ path: "child_process", namespace: "stub-cp" }));
    b.onLoad({ filter: /.*/, namespace: "stub-cp" }, () => ({
      loader: "js",
      contents: ["execFileSync", "execFile", "spawn", "spawnSync", "exec", "execSync", "fork"].map((name) =>
        `export function ${name}(...args) { const t = globalThis.__knownFolderTest; t.calls.push({ fn: ${JSON.stringify(name)}, args }); return t.behavior(${JSON.stringify(name)}, ...args); }`
      ).join("\n") + "\nexport default {};"
    }));
  }
};

let mod;
test.before(async () => {
  await rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "known-folder.mjs");
  await build({ entryPoints: ["test/known-folder-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", plugins: [stubChildProcess] });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
test.beforeEach(() => { calls.length = 0; mod.resetWindowsKnownFolderCache(); });

const timeoutError = () => Object.assign(new Error("spawnSync powershell.exe ETIMEDOUT"), { code: "ETIMEDOUT" });

test("importing the policy modules spawns nothing", () => {
  assert.equal(calls.length, 0);
  assert.equal(typeof mod.createManagedPolicyProvider({ machinePolicyPath: "/nonexistent/policy.json" }), "function");
  assert.equal(calls.length, 0);
});

test("non-Windows path is unchanged and never spawns", () => {
  assert.equal(mod.machinePolicyPath("linux"), "/etc/fluxgate/workbench-policy.json");
  assert.equal(mod.machinePolicyPath("darwin"), "/etc/fluxgate/workbench-policy.json");
  assert.equal(calls.length, 0);
});

test("successful Known Folder query is used as-is", () => {
  const exec = () => "E:\\Data\\ProgramData\r\n";
  assert.equal(mod.safeWindowsKnownFolder({ exec, env: {} }), "E:\\Data\\ProgramData");
  assert.equal(mod.machinePolicyPath("win32", () => "E:\\Data\\ProgramData"), "E:\\Data\\ProgramData\\Fluxgate\\workbench-policy.json");
});

test("PowerShell timeout falls back to %ProgramData%", () => {
  const exec = () => { throw timeoutError(); };
  assert.equal(mod.safeWindowsKnownFolder({ exec, env: { ProgramData: "D:\\PD" } }), "D:\\PD");
});

test("PowerShell failure with no usable %ProgramData% falls back to C:\\ProgramData", () => {
  const exec = () => { throw Object.assign(new Error("spawnSync powershell.exe ENOENT"), { code: "ENOENT" }); };
  assert.equal(mod.safeWindowsKnownFolder({ exec, env: {} }), "C:\\ProgramData");
  assert.equal(mod.safeWindowsKnownFolder({ exec, env: { ProgramData: "relative\\path" } }), "C:\\ProgramData");
  assert.equal(mod.safeWindowsKnownFolder({ exec, env: { ProgramData: "C:\\bad\npath" } }), "C:\\ProgramData");
});

test("garbage PowerShell output falls back instead of throwing", () => {
  assert.equal(mod.safeWindowsKnownFolder({ exec: () => "Known folder unavailable", env: { ProgramData: "D:\\PD" } }), "D:\\PD");
  assert.equal(mod.safeWindowsKnownFolder({ exec: () => "", env: {} }), "C:\\ProgramData");
});

test("machinePolicyPath does not throw when the resolver throws or returns junk", () => {
  const saved = process.env.ProgramData;
  process.env.ProgramData = "D:\\PD";
  try {
    assert.equal(mod.machinePolicyPath("win32", () => { throw timeoutError(); }), "D:\\PD\\Fluxgate\\workbench-policy.json");
    assert.equal(mod.machinePolicyPath("win32", () => "not a path"), "D:\\PD\\Fluxgate\\workbench-policy.json");
  } finally {
    if (saved === undefined) delete process.env.ProgramData; else process.env.ProgramData = saved;
  }
});

test("default resolver: timeout falls back, result is cached, PowerShell runs at most once", () => {
  const saved = process.env.ProgramData;
  process.env.ProgramData = "D:\\PD";
  globalThis.__knownFolderTest.behavior = () => { throw timeoutError(); };
  try {
    assert.equal(mod.windowsKnownFolder(), "D:\\PD");
    assert.equal(mod.windowsKnownFolder(), "D:\\PD");
    assert.equal(mod.machinePolicyPath("win32"), "D:\\PD\\Fluxgate\\workbench-policy.json");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].fn, "execFileSync");
    assert.match(calls[0].args[0], /powershell\.exe$/);
    assert.equal(calls[0].args[2].timeout, 10_000);
  } finally {
    globalThis.__knownFolderTest.behavior = () => { throw new Error("unexpected spawn"); };
    if (saved === undefined) delete process.env.ProgramData; else process.env.ProgramData = saved;
  }
});

test("default resolver success is cached", () => {
  globalThis.__knownFolderTest.behavior = () => "C:\\ProgramData\n";
  try {
    assert.equal(mod.windowsKnownFolder(), "C:\\ProgramData");
    assert.equal(mod.windowsKnownFolder(), "C:\\ProgramData");
    assert.equal(calls.length, 1);
  } finally {
    globalThis.__knownFolderTest.behavior = () => { throw new Error("unexpected spawn"); };
  }
});
