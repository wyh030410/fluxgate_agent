// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WslClaudeRunner } from "./claude-runner";
import { WslHost } from "./host";
import { WslPreparer } from "./prepare";
import { WslRunner } from "./runner";

import os9 from "node:os";
import path44 from "node:path";
function createWslRunner(opts = {}) {
  let host = new WslHost({ executable: opts.wslExecutable, baseEnv: opts.baseEnv, log: opts.log }), preparer = new WslPreparer({
    host,
    cacheDir: opts.cacheDir ?? path44.join(os9.tmpdir(), "fluxgate-workbench"),
    engineManifest: opts.engineManifest,
    install: opts.install,
    onProgress: opts.onPrepareProgress,
    log: opts.log
  });
  return new WslRunner({
    distroName: opts.distroName ?? null,
    detectExecFn: host.detectExec,
    innerRunnerFactory: (distro) => new WslClaudeRunner({
      ...opts.session,
      distro,
      host,
      preparer,
      baseEnv: opts.baseEnv,
      packaged: opts.packaged,
      log: opts.log
    })
  });
}

export { createWslRunner };
