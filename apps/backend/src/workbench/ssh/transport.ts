// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { killProcessTree2 } from "../runners/process-tree";
import { askpassEnv, assertAskpassLauncher } from "./askpass";
import { classifySshFailure } from "./classify";
import { SshFailure } from "./errors";
import { hostKeyRole } from "./prompts";
import { hostArgs } from "./ssh-args";
import { ConnectDeadline, realClock } from "./timeouts";

import { spawn as spawn7 } from "node:child_process";
import { PassThrough } from "node:stream";
function sshChildEnv(base7) {
  let env2 = {};
  for (let [k2, v10] of Object.entries(base7)) v10 !== void 0 && !STRIP_CHILD_ENV.test(k2) && (env2[k2] = v10);
  return env2;
}
let STRIP_CHILD_ENV, MAX_CAPTURE, OpenSshTransport;







    STRIP_CHILD_ENV = /^(FLUXGATE_|ANTHROPIC_|CLAUDE|ELECTRON_|NODE_OPTIONS$|SSH_ASKPASS|HUOBAO_)/i;
    MAX_CAPTURE = 4 * 1024 * 1024, OpenSshTransport = class {
      constructor(opts) {
        this.opts = opts;
        this.clock = opts.clock ?? realClock, this.killTree = opts.killTree ?? (async (pid) => {
          await killProcessTree2(pid);
        });
      }
      opts;
      client = "openssh";
      logins = 0;
      live = /* @__PURE__ */ new Set();
      clock;
      killTree;
      attemptIndexUsed = 0;
      get loginCount() {
        return this.logins;
      }
      ctx(phase, flags = {}) {
        let ep2 = this.opts.endpoint;
        return {
          sshHost: ep2.destination,
          port: ep2.portArg,
          jumpHosts: ep2.jumps.map((j10) => j10.host),
          phase,
          platform: this.opts.platform ?? process.platform,
          ...flags
        };
      }
      /**
       * Spawn one ssh process and wait until it is connected (first stdout byte) or failed. Applies the
       * connect plan: a second, longer attempt only when the first one timed out without a prompt.
       * `setup` runs right after each spawn (stdin, capture).
       */
      async connect(remoteCommand, subsystem, phase, setup) {
        let plan = this.opts.plan;
        for (let i = this.attemptIndexUsed; i < plan.attempts.length; i++) {
          let attempt = plan.attempts[i], promptShown = !1, timedOut = !1, rejectedHostKey = !1, cancelledPrompt = !1, deadline = null, hooks2 = {
            onPrompt: (role2, start) => {
              promptShown = !0, role2 === "jump" && (start ? deadline?.pause() : deadline?.resume());
            },
            onAnswer: (kind, answer) => {
              kind === "host_key_new" && ("cancel" in answer || answer.answer !== "yes") ? rejectedHostKey = !0 : "cancel" in answer && (cancelledPrompt = !0);
            }
          }, sp2 = this.spawnOnce(remoteCommand, subsystem, attempt.seconds, hooks2);
          setup(sp2), deadline = new ConnectDeadline(this.clock, attempt, () => {
            timedOut = !0, this.opts.log?.(`connect deadline ${attempt.seconds}s reached`), sp2.close();
          });
          try {
            return await sp2.ready, deadline.done(), this.attemptIndexUsed = i, sp2;
          } catch {
            deadline.done();
            let exit = await sp2.exited;
            if (timedOut) {
              if (!(i === plan.attempts.length - 1 || plan.noSecondTryAfterPrompt && promptShown)) continue;
              throw new SshFailure("CONNECT_TIMEOUT", `no connection within ${attempt.seconds}s`, {
                detail: sp2.stderrText().slice(-1500) || null,
                params: { host: this.opts.endpoint.destination, seconds: attempt.seconds }
              });
            }
            throw classifySshFailure(
              { stderr: sp2.stderrText(), exitCode: exit.code, spawnError: sp2.spawnError() },
              this.ctx(phase, { rejectedHostKey, cancelledPrompt, timeoutSeconds: attempt.seconds })
            );
          }
        }
        throw new SshFailure("CONNECT_TIMEOUT", "no connection attempt left", { params: { host: this.opts.endpoint.destination } });
      }
      spawnOnce(remoteCommand, subsystem, seconds, hooks2) {
        let o = this.opts, connectTimeout = o.plan.connectTimeoutOption === null ? null : Math.min(o.plan.connectTimeoutOption, seconds), sshArgs = hostArgs(o.endpoint, { interactive: o.interactive, connectTimeout, subsystem }, remoteCommand), args = [...o.prefixArgs ?? [], ...sshArgs], env2 = sshChildEnv(o.baseEnv ?? process.env), release = null;
        if (o.askpass) {
          assertAskpassLauncher(o.askpass.launcher, o.platform ?? process.platform);
          let reg = o.askpass.broker.register(`ssh-${this.logins + 1}`, async (req2) => {
            let role2 = hostKeyRole(req2.prompt, { hostname: o.endpoint.hostname, destination: o.endpoint.destination }, o.endpoint.jumps), effectiveRole = req2.prompt.kind === "host_key_new" || req2.prompt.host ? role2 : "target";
            hooks2.onPrompt(effectiveRole, !0);
            try {
              let answer = await o.askpass.onPrompt({ ...req2, role: effectiveRole });
              return hooks2.onAnswer(req2.prompt.kind, answer), answer;
            } finally {
              hooks2.onPrompt(effectiveRole, !1);
            }
          });
          release = reg.release, Object.assign(env2, askpassEnv(o.askpass.launcher, reg, o.platform ?? process.platform));
        }
        o.extraEnv && Object.assign(env2, o.extraEnv), this.logins++, o.log?.(`ssh ${sshArgs.slice(0, -1).join(" ").slice(0, 600)} <command>`);
        let child = spawn7(o.command, args, { stdio: ["pipe", "pipe", "pipe"], windowsHide: !0, env: env2 }), stderr = "", spawnErr = null, firstByte = !1, settle = null, ready = new Promise((resolve10, reject3) => {
          settle = { resolve: resolve10, reject: reject3 };
        });
        ready.catch(() => {
        });
        let out2 = new PassThrough();
        child.stdin.on("error", () => {
        }), child.stderr.setEncoding("utf8"), child.stderr.on("data", (d) => {
          stderr.length < MAX_CAPTURE && (stderr += d);
        }), child.stdout.on("data", (d) => {
          firstByte || (firstByte = !0, release?.(), settle?.resolve()), out2.write(d);
        }), child.stdout.on("end", () => out2.end());
        let exited = new Promise((resolve10) => {
          child.once("error", (err) => {
            spawnErr = err, stderr += `
${spawnErr.code === "ENOENT" ? "spawn ENOENT" : err.message}`, settle?.reject(err), resolve10({ code: null, signal: null });
          }), child.once("close", (code, signal) => {
            release?.(), firstByte || settle?.reject(new Error("exited before connecting")), out2.end(), resolve10({ code, signal });
          });
        }), sp2 = {
          child,
          out: out2,
          ready,
          exited,
          stderrText: () => stderr,
          spawnError: () => spawnErr,
          close: async () => {
            child.exitCode === null && child.signalCode === null && child.pid && await this.killTree(child.pid), await exited;
          }
        };
        return this.live.add(sp2), exited.then(() => this.live.delete(sp2)), sp2;
      }
      async exec(command, opts = {}) {
        let stdout = "", current = null, sp2 = await this.connect(command, void 0, opts.phase ?? "command", (s) => {
          current = s, stdout = "", s.out.setEncoding("utf8"), s.out.on("data", (d) => {
            current === s && stdout.length < MAX_CAPTURE && (stdout += d);
          }), opts.stdin !== void 0 ? s.child.stdin.end(opts.stdin) : s.child.stdin.end();
        }), timedOut = !1, timer = this.clock.setTimeout(() => {
          timedOut = !0, sp2.close();
        }, opts.timeoutMs ?? 10 * 6e4), exit = await sp2.exited;
        return this.clock.clearTimeout(timer), { stdout, stderr: sp2.stderrText(), exitCode: timedOut ? null : exit.code, ...timedOut ? { timedOut: !0 } : {} };
      }
      async open(command) {
        return this.channel(await this.connect(command, void 0, "command", () => {
        }));
      }
      async subsystem(name40, greeting) {
        return this.channel(await this.connect(null, name40, "sftp", (s) => {
          s.child.stdin.write(greeting);
        }));
      }
      channel(sp2) {
        return { stdin: sp2.child.stdin, stdout: sp2.out, stderr: sp2.child.stderr, ready: sp2.ready, exited: sp2.exited, close: sp2.close };
      }
      async dispose() {
        await Promise.all([...this.live].map((sp2) => sp2.close()));
      }
    };

export { MAX_CAPTURE, OpenSshTransport, STRIP_CHILD_ENV, sshChildEnv };
