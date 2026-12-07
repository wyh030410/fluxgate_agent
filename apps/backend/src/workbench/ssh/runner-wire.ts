// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../errors";

import readline3 from "node:readline";
function write(out2, msg) {
  !out2.destroyed && out2.writable && out2.write(`${JSON.stringify(msg)}
`);
}
let WIRE_PROTOCOL, WireClient;

    WIRE_PROTOCOL = 1;
    WireClient = class {
      constructor(input2, output, handlers) {
        this.input = input2;
        this.output = output;
        this.handlers = handlers;
        let resolveHello = () => {
        }, rejectHello = () => {
        };
        this.hello = new Promise((resolve10, reject3) => {
          resolveHello = resolve10, rejectHello = reject3;
        }), this.hello.catch(() => {
        });
        let rl2 = readline3.createInterface({ input: input2 });
        rl2.on("line", (line) => {
          let msg;
          try {
            msg = JSON.parse(line);
          } catch {
            return;
          }
          if ("hello" in msg)
            msg.hello.protocol !== WIRE_PROTOCOL ? rejectHello(new WorkbenchError("ENGINE_PROTOCOL_ERROR", `remote host speaks protocol ${msg.hello.protocol}`)) : resolveHello(msg.hello);
          else if ("event" in msg)
            this.handlers.onEvent(msg.event.session, { kind: msg.event.kind, payload: msg.event.payload });
          else if ("end" in msg)
            this.handlers.onEnd(msg.end);
          else if (typeof msg.id == "number") {
            let call = this.calls.get(msg.id);
            if (!call) return;
            this.calls.delete(msg.id), msg.ok ? call.resolve(msg.result) : call.reject(new WorkbenchError(msg.error.code, msg.error.message, { detail: msg.error.detail, hint: msg.error.hint }));
          }
        }), rl2.once("close", () => {
          this.closed = !0, rejectHello(new WorkbenchError("ENGINE_CRASHED", "remote host closed before hello"));
          for (let [, c10] of this.calls) c10.reject(new WorkbenchError("ENGINE_CRASHED", "remote runner connection lost"));
          this.calls.clear(), this.handlers.onClosed();
        });
      }
      input;
      output;
      handlers;
      nextId = 1;
      calls = /* @__PURE__ */ new Map();
      closed = !1;
      hello;
      get isClosed() {
        return this.closed;
      }
      call(op2, session, args) {
        if (this.closed) return Promise.reject(new WorkbenchError("ENGINE_CRASHED", "remote runner not connected"));
        let id = this.nextId++;
        return new Promise((resolve10, reject3) => {
          this.calls.set(id, { resolve: resolve10, reject: reject3 }), write(this.output, { id, op: op2, session, args });
        });
      }
    };

export { WIRE_PROTOCOL, WireClient, write };
