// NODE_TLS_REJECT_UNAUTHORIZED=0 in the user's environment must not switch off certificate checks (security
// release-6a483b6-static.md, 6.3 problem 1). The real main.ts runs here in plain Node with a stand-in for electron:
// no window, no backend, no connection. What it would start the backend with is then given to a real child process.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { buildKindDefine } from "../../../tools/build-kind.mjs";

const NAME = "NODE_TLS_REJECT_UNAUTHORIZED";
fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "tls-env-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const main = path.join(root, "main.cjs"), host = path.join(root, "host.cjs");
await build({ entryPoints: [path.resolve(import.meta.dirname, "../src/main.ts")], bundle: true, platform: "node", format: "cjs", target: "node22", external: ["electron", "better-sqlite3", "sharp"], outfile: main, define: buildKindDefine("release"), logLevel: "error" });

fs.writeFileSync(host, `
const Module = require("node:module"), { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const NAME = ${JSON.stringify(NAME)}, MAIN = ${JSON.stringify(main)}, seen = {};
const any = () => new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : any()), apply: () => any(), construct: () => any() });
const over = (own) => new Proxy(own, { get: (t, k) => (k in t ? t[k] : any()) });
const app = over({
  isPackaged: true, getPath: () => process.env.FLUXGATE_STUDIO_USER_DATA, getVersion: () => "0.0.0", getLocale: () => "en",
  requestSingleInstanceLock: () => true, whenReady: () => new Promise(() => {}), commandLine: over({ hasSwitch: () => false })
});
const electron = over({ app, utilityProcess: { fork: (_file, _args, { env }) => {
  const r = spawnSync(process.execPath, ["-p", "JSON.stringify([process.env." + NAME + " ?? null, process.env.TLS_ENV_TEST ?? null])"], { env, encoding: "utf8" });
  [seen.inBackend, seen.otherVariable] = JSON.parse(r.stdout);
  return any();
} } });
// The bundle copies the names electron has, so each one it uses must be there.
for (const [, name] of fs.readFileSync(MAIN, "utf8").matchAll(/import_electron\\w*\\.(\\w+)/g)) if (!(name in electron)) electron[name] = any();
const load = Module._load;
Module._load = function (id, parent, ...rest) {
  // The first module the bundle asks for: nothing that could connect has been loaded before.
  if (parent?.filename === MAIN && !("atFirstRequire" in seen)) seen.atFirstRequire = process.env[NAME] ?? null;
  return id === "electron" ? electron : load.call(this, id, parent, ...rest);
};
process.resourcesPath = __dirname; // Electron sets it
const main = require(MAIN);
seen.afterStart = process.env[NAME] ?? null;
if (process.argv[2] === "set-again") process.env[NAME] = "0";
main.startBackend();
process.stdout.write("\\nRESULT " + JSON.stringify(seen) + "\\n", () => process.exit(0));
`);

let n = 0;
function start(variable, ...args) {
  const profile = path.join(root, `profile-${++n}`);
  const env = { ...process.env, TLS_ENV_TEST: "kept", FLUXGATE_STUDIO_USER_DATA: profile };
  for (const key of Object.keys(env)) if (key.toUpperCase() === NAME || key === "NODE_OPTIONS") delete env[key];
  const r = spawnSync(process.execPath, [host, ...args], { env: { ...env, [variable]: "0" }, encoding: "utf8", timeout: 30_000, windowsHide: true });
  const result = /^RESULT (.*)$/m.exec(r.stdout)?.[1];
  // main.ts catches its own errors and writes them to its log.
  assert.ok(result, `no result: exit ${r.status}\n${r.stderr}\n${fs.readFileSync(path.join(profile, "logs", "startup.log"), "utf8")}`);
  return JSON.parse(result);
}

test("the main process drops it before anything else, and the backend does not get it", () => {
  assert.deepEqual(start(NAME), { atFirstRequire: null, afterStart: null, inBackend: null, otherVariable: "kept" });
});

test("the backend does not get it either when it is set in the main process later", () => {
  assert.deepEqual(start(NAME, "set-again"), { atFirstRequire: null, afterStart: null, inBackend: null, otherVariable: "kept" });
});

test("Windows: in any upper or lower case", { skip: process.platform !== "win32" }, () => {
  assert.deepEqual(start("Node_Tls_Reject_Unauthorized"), { atFirstRequire: null, afterStart: null, inBackend: null, otherVariable: "kept" });
});
