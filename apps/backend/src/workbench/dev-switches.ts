// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../utils/provider-lock";

function devSwitch(name40, env2 = process.env, opts = {}) {
  let raw2 = env2[name40];
  if (typeof raw2 != "string" || !raw2.trim()) return;
  let value = raw2;
  if (!(opts.packaged ?? isPackagedRelease())) return value;
  let key = `${name40}`;
  (!warned2.has(key) || opts.warn) && (warned2.add(key), (opts.warn ?? ((m) => console.warn(m)))(`[workbench] ignoring development switch ${name40} in the packaged app`));
}
function rawProjectPathsAllowed(env2 = process.env, opts = {}) {
  return devSwitch("FLUXGATE_WORKBENCH_ALLOW_RAW_PATHS", env2, opts) === "1";
}
function fakeRunnerRequested(env2 = process.env, opts = {}) {
  return devSwitch("FLUXGATE_WORKBENCH_RUNNER", env2, opts) === "fake";
}
function claudeBinOverride(env2 = process.env, opts = {}) {
  return devSwitch("FLUXGATE_WORKBENCH_CLAUDE_BIN", env2, opts)?.trim();
}
let warned2;

    warned2 = /* @__PURE__ */ new Set();

export { claudeBinOverride, devSwitch, fakeRunnerRequested, rawProjectPathsAllowed, warned2 };
