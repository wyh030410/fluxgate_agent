// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { SSH_ERRORS, isSshFailure } from "../errors";
import { TunnelMux, isTunFrame } from "./model-tunnel";
import { ReconnectController } from "./reconnect";

import readline5 from "node:readline";
function defaultFailureKind(err) {
  return isSshFailure(err) ? err.code === "PROMPT_CANCELLED" ? "needs_user" : err.code === "AUTH_FAILED" || err.code.startsWith("HOST_KEY") || err.code === "KNOWN_HOSTS_DISABLED" || err.code === "HOST_NOT_ALLOWED" || err.code === "OPENSSH_CLIENT_MISSING" ? "permanent" : SSH_ERRORS[err.code].retryable ? "transient" : "permanent" : err instanceof WorkbenchError && (err.hint === "ssh_helper_protocol" || err.hint === "ssh_askpass_unavailable") ? "permanent" : "transient";
}
let WireClientV2, HelperLink;





    WireClientV2 = class {
      constructor(input2, output, handlers) {
        this.output = output;
        let ok3 = () => {
        }, fail12 = () => {
        };
        this.hello = new Promise((resolve10, reject3) => {
          ok3 = resolve10, fail12 = reject3;
        }), this.hello.catch(() => {
        });
        let rl2 = readline5.createInterface({ input: input2 });
        rl2.on("line", (line) => {
          let msg;
          try {
            msg = JSON.parse(line);
          } catch {
            return;
          }
          if (msg && typeof msg == "object" && "tun" in msg) {
            let frame = msg.tun;
            isTunFrame(frame) && handlers.onTun?.(frame);
            return;
          }
          if ("hello" in msg)
            msg.hello?.protocol !== 2 ? fail12(new WorkbenchError("ENGINE_PROTOCOL_ERROR", `remote helper speaks protocol ${msg.hello?.protocol}`, { hint: "ssh_helper_protocol" })) : ok3(msg.hello);
          else if ("event" in msg)
            handlers.onEvent(msg.event.session, msg.event.cursor, { kind: msg.event.kind, payload: msg.event.payload });
          else if ("end" in msg)
            handlers.onEnd(msg.end, msg.stop);
          else if ("notice" in msg)
            handlers.onNotice(msg.notice.kind, msg.notice.session);
          else if (typeof msg.id == "number") {
            let m = msg, call = this.calls.get(m.id);
            if (!call) return;
            this.calls.delete(m.id), m.ok ? call.resolve(m.result) : call.reject(new WorkbenchError(m.error.code, m.error.message, { detail: m.error.detail, hint: m.error.hint }));
          }
        }), rl2.once("close", () => {
          this.closedFlag = !0, fail12(new WorkbenchError("ENGINE_CRASHED", "remote helper closed before hello", { hint: "ssh_disconnected" }));
          for (let [, c10] of this.calls) c10.reject(new WorkbenchError("ENGINE_CRASHED", "connection to the remote machine lost", { hint: "ssh_disconnected" }));
          this.calls.clear(), handlers.onClosed();
        });
      }
      output;
      nextId = 1;
      calls = /* @__PURE__ */ new Map();
      closedFlag = !1;
      hello;
      get closed() {
        return this.closedFlag;
      }
      /** One model tunnel frame; false = the channel is backed up (wait for drain). */
      sendTun(frame) {
        return this.closedFlag || this.output.destroyed || !this.output.writable ? !0 : this.output.write(`${JSON.stringify({ tun: frame })}
`);
      }
      waitDrain(cb3) {
        this.output.once("drain", cb3);
      }
      call(op2, session, args) {
        if (this.closedFlag) return Promise.reject(new WorkbenchError("ENGINE_CRASHED", "not connected to the remote machine", { hint: "ssh_disconnected" }));
        let id = this.nextId++;
        return new Promise((resolve10, reject3) => {
          this.calls.set(id, { resolve: resolve10, reject: reject3 }), !this.output.destroyed && this.output.writable ? this.output.write(`${JSON.stringify({ id, op: op2, session, args })}
`) : (this.calls.delete(id), reject3(new WorkbenchError("ENGINE_CRASHED", "not connected to the remote machine", { hint: "ssh_disconnected" })));
        });
      }
    }, HelperLink = class {
      constructor(o) {
        this.o = o;
        this.reconnect = new ReconnectController({
          ...o.reconnect,
          clock: o.clock,
          attempt: () => this.open(),
          classify: o.classifyFailure ?? defaultFailureKind,
          onChange: () => this.bump()
        }), this.state = {
          rev: 1,
          connected: !1,
          reconnect: this.reconnect.state,
          hello: null,
          connectedAt: null,
          disconnectedAt: null,
          channelsOpened: 0,
          loadingOutput: !1
        };
      }
      o;
      channel = null;
      client = null;
      handlers = /* @__PURE__ */ new Map();
      connecting = null;
      disposed = !1;
      everConnected = !1;
      reconnect;
      state;
      waiters = /* @__PURE__ */ new Set();
      bump() {
        this.state.rev++, this.state.reconnect = { ...this.reconnect.state }, this.o.onState?.(this.state);
        for (let w of this.waiters) w();
        this.waiters.clear();
      }
      /** Long-poll helper: resolves when the state revision moves past `rev` or after `timeoutMs`. */
      waitForChange(rev, timeoutMs) {
        return this.state.rev > rev ? Promise.resolve(this.state) : new Promise((resolve10) => {
          let t2 = setTimeout(() => {
            this.waiters.delete(wake), resolve10(this.state);
          }, timeoutMs), wake = () => {
            clearTimeout(t2), resolve10(this.state);
          };
          this.waiters.add(wake);
        });
      }
      get connected() {
        return this.state.connected;
      }
      get hello() {
        return this.state.hello;
      }
      register(id, h) {
        this.handlers.set(id, h);
      }
      unregister(id, h) {
        (!h || this.handlers.get(id) === h) && this.handlers.delete(id);
      }
      async open() {
        if (this.disposed) throw new WorkbenchError("ENGINE_CRASHED", "link disposed", { hint: "ssh_disconnected" });
        if (!this.state.connected) {
          if (this.connecting) return this.connecting;
          this.connecting = (async () => {
            let channel = await this.o.openChannel();
            this.state.channelsOpened++;
            let client, mux = new TunnelMux({ send: (f) => client.sendTun(f), waitDrain: (cb3) => client.waitDrain(cb3), log: this.o.log });
            client = new WireClientV2(channel.stdout, channel.stdin, {
              onEvent: (sid4, cursor2, e10) => this.handlers.get(sid4)?.onEvent(cursor2, e10),
              onEnd: (sid4, stop) => this.handlers.get(sid4)?.onEnd(stop),
              onNotice: (kind, sid4) => {
                kind === "detached" && this.handlers.get(sid4)?.onDetachedElsewhere();
              },
              onClosed: () => {
                mux.closeAll(), this.channelClosed(client);
              },
              onTun: (frame) => {
                if (frame.op !== "open") {
                  frame.op !== "ready" && mux.receive(frame);
                  return;
                }
                let id = frame.id, socket = null;
                if (!mux.has(id) && mux.size < 64)
                  try {
                    socket = this.o.modelTunnel?.() ?? null;
                  } catch {
                    socket = null;
                  }
                if (!socket) {
                  client.sendTun({ op: "close", id });
                  return;
                }
                mux.attach(id, socket);
              }
            }), channel.stderr.on("data", (d) => this.o.log?.(`helper stderr: ${String(d).slice(0, 400)}`));
            let timer = null;
            try {
              let hello = await Promise.race([
                client.hello,
                new Promise((_11, reject3) => {
                  timer = setTimeout(() => reject3(new WorkbenchError("ENGINE_START_FAILED", "remote helper did not answer", { hint: "ssh_cli_unresponsive" })), this.o.helloTimeoutMs ?? 3e4);
                })
              ]);
              if (this.channel = channel, this.client = client, await this.o.onHello?.(hello, (op2, session, args) => client.call(op2, session, args)), client.closed) throw new WorkbenchError("ENGINE_CRASHED", "connection lost while connecting", { hint: "ssh_disconnected" });
              Object.assign(this.state, { connected: !0, hello, connectedAt: (/* @__PURE__ */ new Date()).toISOString() }), this.everConnected = !0, this.o.modelTunnel && client.sendTun({ op: "ready" }), this.bump();
            } catch (err) {
              throw this.client = null, this.channel = null, await channel.close().catch(() => {
              }), err;
            } finally {
              timer && clearTimeout(timer);
            }
            this.state.loadingOutput = this.handlers.size > 0, this.bump();
            for (let h of [...this.handlers.values()])
              try {
                await h.onLinkUp(this.state.hello);
              } catch (err) {
                this.o.log?.(`re-attach failed: ${err.message}`);
              }
            this.state.loadingOutput = !1, this.bump();
          })();
          try {
            await this.connecting;
          } finally {
            this.connecting = null;
          }
        }
      }
      channelClosed(client) {
        if (this.client !== client) return;
        this.client = null, this.channel = null;
        let was = this.state.connected;
        if (Object.assign(this.state, { connected: !1, disconnectedAt: (/* @__PURE__ */ new Date()).toISOString() }), this.bump(), !!was) {
          this.o.log?.("connection to the remote helper lost");
          for (let h of [...this.handlers.values()]) h.onLinkDown();
          this.disposed || this.reconnect.linkDown();
        }
      }
      /**
       * Connected now, or one immediate try (first connect, or Retry / a message during an outage).
       * Rejects with the try's failure.
       */
      async ensureConnected() {
        if (!this.state.connected) {
          if (!this.everConnected && this.reconnect.state.phase === "connected") {
            await this.open(), this.reconnect.connected();
            return;
          }
          if (await this.reconnect.retryNow(), !this.state.connected) {
            let e10 = this.reconnect.state.lastError;
            throw new WorkbenchError("ENGINE_START_FAILED", e10?.message ?? "cannot reach the remote machine", { hint: e10 ? `ssh_${e10.code.toLowerCase()}` : "ssh_disconnected" });
          }
        }
      }
      call(op2, session, args) {
        let c10 = this.client;
        return !c10 || !this.state.connected ? Promise.reject(new WorkbenchError("ENGINE_CRASHED", "not connected to the remote machine", { hint: "ssh_disconnected" })) : c10.call(op2, session, args);
      }
      /** Simulate / force a drop (tests; also used before replacing the helper). */
      async drop() {
        await this.channel?.close();
      }
      async dispose() {
        this.disposed = !0, this.reconnect.dispose();
        let ch2 = this.channel;
        this.channel = null, this.client = null, this.state.connected = !1, await ch2?.close().catch(() => {
        }), this.bump();
      }
    };

export { HelperLink, WireClientV2, defaultFailureKind };
