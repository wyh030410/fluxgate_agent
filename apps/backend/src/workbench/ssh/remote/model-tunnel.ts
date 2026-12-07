// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isTunFrame(v10) {
  let f = v10;
  return !(!f || typeof f != "object" || typeof f.op != "string" || !["ready", "open", "data", "end", "close"].includes(f.op) || f.op !== "ready" && (typeof f.id != "number" || !Number.isInteger(f.id) || f.id <= 0) || f.op === "data" && (typeof f.b64 != "string" || f.b64.length > 1048576));
}
let TunnelMux;

    TunnelMux = class {
      constructor(o) {
        this.o = o;
      }
      o;
      streams = /* @__PURE__ */ new Map();
      get size() {
        return this.streams.size;
      }
      has(id) {
        return this.streams.has(id);
      }
      /** Wire `socket` to stream `id`. `initial` = bytes already read from it (request line peek). */
      attach(id, socket, initial2) {
        this.streams.set(id, socket);
        let ended = !1, forward = (buf) => {
          for (let off = 0; off < buf.length; off += 49152)
            !this.o.send({ op: "data", id, b64: buf.subarray(off, off + 49152).toString("base64") }) && !socket.isPaused() && (socket.pause(), this.o.waitDrain(() => {
              this.streams.get(id) === socket && socket.resume();
            }));
        };
        initial2?.length && forward(initial2), socket.on("data", forward), socket.on("end", () => {
          ended = !0, this.streams.get(id) === socket && this.o.send({ op: "end", id });
        }), socket.on("error", () => {
        }), socket.on("close", () => {
          this.streams.get(id) === socket && (this.streams.delete(id), ended || this.o.send({ op: "close", id }));
        }), socket.resume();
      }
      /** A frame from the other side. Unknown ids are answered with `close`. */
      receive(frame) {
        let id = frame.id, socket = this.streams.get(id);
        if (!socket) {
          (frame.op === "data" || frame.op === "end") && this.o.send({ op: "close", id });
          return;
        }
        frame.op === "data" ? socket.write(Buffer.from(frame.b64, "base64")) : frame.op === "end" ? socket.end() : frame.op === "close" && (this.streams.delete(id), socket.destroy());
      }
      /** Link gone: every stream ends (an HTTP request cannot continue on another link). */
      closeAll() {
        let all = [...this.streams.values()];
        this.streams.clear();
        for (let s of all) s.destroy();
      }
    };

export { TunnelMux, isTunFrame };
