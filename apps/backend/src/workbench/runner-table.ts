// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { fakeRunnerRequested } from "./dev-switches";
import { FakeRunner } from "./runners/fake";

function workbenchRunners(local, opts) {
  let runners = { "local-claude": local }, defaultRunnerKind = "local-claude", wantFake = fakeRunnerRequested(opts.env ?? process.env, { packaged: opts.packaged, ...opts.warn ? { warn: opts.warn } : {} });
  return opts.packaged || (runners.fake = new FakeRunner({ chunkDelayMs: 30 }), wantFake && (defaultRunnerKind = "fake")), { runners, defaultRunnerKind };
}

export { workbenchRunners };
