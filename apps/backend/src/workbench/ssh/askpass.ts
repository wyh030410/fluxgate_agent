// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SshFailure } from "./errors";
import { classifyPrompt } from "./prompts";

import { randomBytes as randomBytes9, timingSafeEqual as timingSafeEqual4 } from "node:crypto";
import fs39 from "node:fs";
import net3 from "node:net";
import path50 from "node:path";
import readline2 from "node:readline";
function assertAskpassLauncher(launcher, platform2 = process.platform) {
  let refuse2 = (why) => {
    throw new SshFailure("ASKPASS_UNAVAILABLE", `askpass launcher refused: ${why}`, { params: { platform: platform2 } });
  };
  if (/["\r\n\0]/.test(launcher.path) && refuse2("path contains quotes or control characters"), platform2 === "win32" ? (launcher.kind !== "executable" && refuse2("Windows needs an executable askpass launcher (no cmd.exe)"), (!path50.win32.isAbsolute(launcher.path) || launcher.path.startsWith("\\\\")) && refuse2("Windows launcher path must be an absolute local path"), path50.win32.extname(launcher.path).toLowerCase() !== ".exe" && refuse2("Windows launcher must be an .exe")) : path50.posix.isAbsolute(launcher.path) || refuse2("launcher path must be absolute"), launcher.kind === "executable")
    for (let k2 of Object.keys(launcher.env))
      (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(k2) || RESERVED_LAUNCHER_ENV.test(k2)) && refuse2(`launcher env ${k2} not allowed`);
}
function writeAskpassClient(dir) {
  fs39.mkdirSync(dir, { recursive: !0, mode: 448 });
  let client = path50.join(dir, "askpass-client.cjs");
  return fs39.writeFileSync(client, ASKPASS_CLIENT_SOURCE, { mode: 384 }), client;
}
function writeAskpassLauncher(dir, opts) {
  let platform2 = opts.platform ?? process.platform;
  if (platform2 === "win32")
    throw new SshFailure("ASKPASS_UNAVAILABLE", "no script askpass launcher on Windows (cmd.exe would parse the prompt)", { params: { platform: platform2 } });
  let client = writeAskpassClient(dir), file4 = path50.join(dir, "askpass.sh"), sq = (s) => `'${s.replace(/'/g, "'\\''")}'`;
  return fs39.writeFileSync(file4, `#!/bin/sh
ELECTRON_RUN_AS_NODE=1 exec ${sq(opts.runtime)} ${sq(client)} "$@"
`, { mode: 448 }), fs39.chmodSync(file4, 448), { kind: "script", path: file4, dir };
}
function askpassEnv(launcher, registration, platform2 = process.platform) {
  return assertAskpassLauncher(launcher, platform2), {
    SSH_ASKPASS: launcher.path,
    SSH_ASKPASS_REQUIRE: "force",
    // OpenSSH < 8.4 ignores SSH_ASKPASS_REQUIRE and only uses askpass when DISPLAY is set.
    DISPLAY: process.env.DISPLAY || "fluxgate-workbench:0",
    ...launcher.kind === "executable" ? launcher.env : {},
    ...registration.env
  };
}
let ASKPASS_CLIENT_SOURCE, ASKPASS_MAX_PROMPTS_PER_TOKEN, AskpassBroker, RESERVED_LAUNCHER_ENV;


    ASKPASS_CLIENT_SOURCE = `'use strict'
// Fluxgate workbench SSH askpass client: forwards one ssh prompt to the workbench backend.
// argv = [runtime, this script, ...prompt arguments]; ssh passes exactly one prompt argument.
const net = require('net')
function run(argv, env, done, skip) {
  const finish = done || ((code, out) => { if (out) process.stdout.write(out); process.exit(code) })
  const port = Number(env.FLUXGATE_SSH_ASKPASS_PORT)
  const token = String(env.FLUXGATE_SSH_ASKPASS_TOKEN || '')
  const args = argv.slice(typeof skip === 'number' ? skip : 2).map(String)
  const prompt = args.join(' ')
  if (!port || !token) return finish(1, '')
  const sock = net.connect({ host: '127.0.0.1', port })
  let buf = ''
  let ended = false
  const end = (code, out) => { if (ended) return; ended = true; sock.destroy(); finish(code, out) }
  sock.setEncoding('utf8')
  sock.on('connect', () => sock.write(JSON.stringify({ token, prompt, argc: args.length, hint: env.SSH_ASKPASS_PROMPT || null }) + '\\n'))
  sock.on('data', (d) => {
    buf += d
    const i = buf.indexOf('\\n')
    if (i < 0) return
    let msg = null
    try { msg = JSON.parse(buf.slice(0, i)) } catch (e) { msg = null }
    if (msg && msg.ok === true && typeof msg.answer === 'string') end(0, msg.answer + '\\n')
    else end(1, '')
  })
  sock.on('error', () => end(1, ''))
  sock.on('close', () => end(1, ''))
}
module.exports = { run }
if (require.main === module) run(process.argv, process.env)
`, ASKPASS_MAX_PROMPTS_PER_TOKEN = 16, AskpassBroker = class {
      server = null;
      port = 0;
      regs = /* @__PURE__ */ new Map();
      sockets = /* @__PURE__ */ new Set();
      async start() {
        if (this.server) return this.port;
        let server2 = net3.createServer((socket) => this.serve(socket));
        return await new Promise((resolve10, reject3) => {
          server2.once("error", reject3), server2.listen({ host: "127.0.0.1", port: 0 }, () => resolve10());
        }), this.server = server2, this.port = server2.address().port, this.port;
      }
      get listeningPort() {
        return this.port;
      }
      /** Register one ssh process; returns the env variables that point its askpass at us. */
      register(key, handler, opts = {}) {
        let token = randomBytes9(32).toString("hex");
        return this.regs.set(token, { key, handler, token: Buffer.from(token), asked: 0, busy: !1, maxPrompts: opts.maxPrompts ?? ASKPASS_MAX_PROMPTS_PER_TOKEN }), {
          token,
          env: { FLUXGATE_SSH_ASKPASS_PORT: String(this.port), FLUXGATE_SSH_ASKPASS_TOKEN: token },
          release: () => {
            this.regs.delete(token);
          }
        };
      }
      /** Live registrations (tests / diagnostics). */
      get registrations() {
        return this.regs.size;
      }
      lookup(token) {
        if (typeof token != "string" || token.length !== 64) return null;
        let buf = Buffer.from(token);
        for (let reg of this.regs.values())
          if (reg.token.length === buf.length && timingSafeEqual4(reg.token, buf)) return reg;
        return null;
      }
      serve(socket) {
        this.sockets.add(socket), socket.on("close", () => this.sockets.delete(socket)), socket.on("error", () => {
        }), socket.setTimeout(15 * 6e4, () => socket.destroy());
        let rl2 = readline2.createInterface({ input: socket });
        rl2.once("line", (line) => {
          rl2.close();
          let msg = null;
          try {
            msg = JSON.parse(line);
          } catch {
            msg = null;
          }
          let reg = msg ? this.lookup(msg.token) : null;
          if (!reg || typeof msg?.prompt != "string" || reg.busy || reg.asked >= reg.maxPrompts) {
            socket.end(`${JSON.stringify({ ok: !1 })}
`);
            return;
          }
          reg.busy = !0, reg.asked++;
          let text9 = msg.prompt, prompt = typeof msg.argc == "number" && msg.argc !== 1 ? { kind: "unknown", text: text9.replace(/\r/g, "") } : classifyPrompt(text9);
          reg.handler({ key: reg.key, prompt }).then(
            (ans) => {
              reg.busy = !1, "answer" in ans && !/[\r\n]/.test(ans.answer) ? socket.end(`${JSON.stringify({ ok: !0, answer: ans.answer })}
`) : socket.end(`${JSON.stringify({ ok: !1 })}
`);
            },
            () => {
              reg.busy = !1, socket.end(`${JSON.stringify({ ok: !1 })}
`);
            }
          );
        });
      }
      async close() {
        this.regs.clear();
        for (let s of this.sockets) s.destroy();
        let server2 = this.server;
        this.server = null, server2 && await new Promise((resolve10) => server2.close(() => resolve10()));
      }
    }, RESERVED_LAUNCHER_ENV = /^(SSH_ASKPASS|SSH_ASKPASS_REQUIRE|DISPLAY|FLUXGATE_SSH_ASKPASS_PORT|FLUXGATE_SSH_ASKPASS_TOKEN|NODE_OPTIONS|ELECTRON_RUN_AS_NODE)$/i;

export { ASKPASS_CLIENT_SOURCE, ASKPASS_MAX_PROMPTS_PER_TOKEN, AskpassBroker, RESERVED_LAUNCHER_ENV, askpassEnv, assertAskpassLauncher, writeAskpassClient, writeAskpassLauncher };
