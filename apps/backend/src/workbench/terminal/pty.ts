// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";
import { killProcessTree2, toAsarUnpackedPath } from "../runners/process-tree";

import fs54 from "node:fs";
import { createRequire as createRequire5 } from "node:module";
function loadNodePty() {
  if (loaded) return loaded;
  try {
    let req2 = createRequire5(import.meta.url), resolved = req2.resolve("node-pty"), unpacked = toAsarUnpackedPath(resolved);
    return loaded = req2(unpacked !== resolved && fs54.existsSync(unpacked) ? unpacked : resolved), loaded;
  } catch (err) {
    throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "terminal backend unavailable", {
      hint: "terminal_unavailable",
      detail: (err instanceof Error ? err.message : String(err)).slice(0, 300),
      cause: err
    });
  }
}
function guardWindowsPty(p) {
  let priv = p;
  try {
    priv.on?.("error", noop7);
  } catch {
  }
  try {
    priv._agent?._inSocket?.on?.("error", noop7);
  } catch {
  }
  try {
    priv._agent?._conoutSocketWorker?._worker?.on?.("error", noop7);
  } catch {
  }
}
function releaseWindowsPty(p) {
  let agent = p._agent, conn = agent?._conoutSocketWorker;
  if (agent && conn) {
    try {
      typeof conn._worker?.terminate == "function" ? (conn._isDisposed = !0, conn._worker.terminate().catch(noop7)) : conn.dispose?.();
    } catch {
    }
    try {
      agent._inSocket?.destroy?.();
    } catch {
    }
    try {
      agent._outSocket?.destroy?.();
    } catch {
    }
    return !0;
  }
  try {
    p.kill();
  } catch {
  }
  return !1;
}
function nodePtyBackend(platform2 = process.platform) {
  return {
    name: "node-pty",
    spawn(file4, args, opts) {
      let pty = loadNodePty(), p;
      try {
        p = pty.spawn(file4, args, {
          name: "xterm-256color",
          cols: opts.cols,
          rows: opts.rows,
          cwd: opts.cwd,
          env: opts.env,
          ...platform2 === "win32" ? { useConpty: !0 } : { encoding: "utf8" }
        });
      } catch (err) {
        throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "terminal could not start", {
          hint: "terminal_spawn_failed",
          detail: (err instanceof Error ? err.message : String(err)).slice(0, 300),
          cause: err
        });
      }
      return new NodePtyProcess(p, platform2);
    }
  };
}
let loaded, noop7, NodePtyProcess;


    loaded = null;
    noop7 = () => {
    };
    NodePtyProcess = class {
      constructor(p, platform2) {
        this.p = p;
        this.platform = platform2;
        platform2 === "win32" && guardWindowsPty(p), p.onExit(() => {
          this.exited = !0;
        });
      }
      p;
      platform;
      exited = !1;
      terminated = !1;
      released = !1;
      get pid() {
        return this.p.pid;
      }
      /** Error listener counts on node-pty's internal streams (Windows; tests / diagnostics). */
      errorGuards() {
        let priv = this.p, agent = priv._agent;
        return agent ? {
          conout: priv.listeners?.("error").length ?? 0,
          conin: agent._inSocket?.listenerCount?.("error") ?? 0,
          worker: agent._conoutSocketWorker?._worker?.listenerCount?.("error") ?? 0
        } : null;
      }
      onData(cb3) {
        this.p.onData(cb3);
      }
      onExit(cb3) {
        this.p.onExit((e10) => {
          this.exited = !0, cb3({ exitCode: Number.isInteger(e10?.exitCode) ? e10.exitCode : null });
        });
      }
      write(data) {
        this.released || this.exited || this.p.write(data);
      }
      resize(cols, rows) {
        if (!(this.released || this.exited))
          try {
            this.p.resize(cols, rows);
          } catch {
          }
      }
      pause() {
        try {
          this.p.pause();
        } catch {
        }
      }
      resume() {
        try {
          this.p.resume();
        } catch {
        }
      }
      async terminate() {
        if (!this.terminated) {
          if (this.terminated = !0, !this.exited)
            if (this.platform === "win32")
              await killProcessTree2(this.p.pid);
            else {
              try {
                process.kill(-this.p.pid, "SIGKILL");
              } catch {
              }
              try {
                process.kill(this.p.pid, "SIGKILL");
              } catch {
              }
            }
          this.release();
        }
      }
      release() {
        if (!this.released) {
          if (this.released = !0, this.platform === "win32") {
            releaseWindowsPty(this.p);
            return;
          }
          if (!this.exited)
            try {
              this.p.kill();
            } catch {
            }
        }
      }
    };

export { NodePtyProcess, guardWindowsPty, loadNodePty, loaded, nodePtyBackend, noop7, releaseWindowsPty };
