// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash25 } from "node:crypto";
import { EventEmitter as EventEmitter9 } from "node:events";
function websocketAccept(key) {
  return createHash25("sha1").update(key + GUID2).digest("base64");
}
function isValidWebSocketKey(key) {
  return typeof key != "string" || !/^[A-Za-z0-9+/]{22}==$/.test(key) ? !1 : Buffer.from(key, "base64").length === 16;
}
function parseSubprotocols(header5) {
  return (Array.isArray(header5) ? header5.join(",") : header5 ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}
function rejectUpgrade2(socket, status2, extraHeaders = {}) {
  let text9 = STATUS_TEXT[status2] ?? "Error", headers = Object.entries(extraHeaders).map(([k2, v10]) => `${k2}: ${v10}\r
`).join("");
  try {
    socket.end(`HTTP/1.1 ${status2} ${text9}\r
Connection: close\r
Content-Length: 0\r
${headers}\r
`);
  } catch {
  }
  let timer = setTimeout(() => socket.destroy(), 1e3);
  timer.unref?.(), socket.once("close", () => clearTimeout(timer));
}
function validCloseCode(code) {
  return code >= 1e3 && code <= 1003 || code >= 1007 && code <= 1011 || code >= 3e3 && code <= 4999;
}
function acceptWebSocket(req2, socket, head2, protocol, opts = {}) {
  let key = req2.headers["sec-websocket-key"];
  socket.write(
    `HTTP/1.1 101 Switching Protocols\r
Upgrade: websocket\r
Connection: Upgrade\r
Sec-WebSocket-Accept: ${websocketAccept(key)}\r
Sec-WebSocket-Protocol: ${protocol}\r
\r
`
  );
  let s = socket;
  s.setNoDelay?.(!0), s.setTimeout?.(0);
  let conn = new WsConnection(socket, opts);
  return head2 && head2.length && socket.unshift(head2), conn;
}
let GUID2, STATUS_TEXT, decoder, WsConnection;

    GUID2 = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11", STATUS_TEXT = {
      400: "Bad Request",
      401: "Unauthorized",
      403: "Forbidden",
      404: "Not Found",
      426: "Upgrade Required",
      500: "Internal Server Error",
      503: "Service Unavailable"
    };
    decoder = new TextDecoder("utf-8", { fatal: !0 });
    WsConnection = class extends EventEmitter9 {
      constructor(socket, opts = {}) {
        super();
        this.socket = socket;
        this.maxMessageBytes = opts.maxMessageBytes ?? 1024 * 1024, this.highWaterBytes = opts.highWaterBytes ?? 1024 * 1024, this.closeGraceMs = opts.closeGraceMs ?? 2e3, socket.on("data", (chunk2) => this.onData(chunk2)), socket.on("drain", () => this.emit("drain")), socket.on("error", () => {
        }), socket.on("close", () => this.onSocketClosed()), socket.on("end", () => {
          this.state !== "closed" && socket.end();
        });
        let interval = opts.pingIntervalMs ?? 25e3;
        interval > 0 && (this.pingTimer = setInterval(() => this.keepalive(), interval), this.pingTimer.unref?.());
      }
      socket;
      state = "open";
      buffer = Buffer.alloc(0);
      fragments = [];
      fragmentOpcode = 0;
      fragmentBytes = 0;
      closeCode = 1006;
      closeReason = "";
      pingTimer = null;
      awaitingPong = !1;
      closeTimer = null;
      maxMessageBytes;
      highWaterBytes;
      closeGraceMs;
      get isOpen() {
        return this.state === "open";
      }
      /** Bytes queued in the socket that the peer has not taken yet. */
      get bufferedAmount() {
        return this.socket.writableLength ?? 0;
      }
      /** Send a text message. Returns false when the socket is congested (or not open). */
      send(text9) {
        return this.state !== "open" ? !1 : (this.writeFrame(1, Buffer.from(text9, "utf8")), this.bufferedAmount < this.highWaterBytes);
      }
      /** Start the close handshake. */
      close(code = 1e3, reason = "") {
        this.state === "open" && (this.state = "closing", this.closeCode = code, this.closeReason = reason, this.writeClose(code, reason), this.closeTimer = setTimeout(() => this.socket.destroy(), this.closeGraceMs), this.closeTimer.unref?.());
      }
      /** Drop the connection without a handshake. */
      terminate() {
        this.socket.destroy();
      }
      keepalive() {
        if (this.state === "open") {
          if (this.awaitingPong) {
            this.closeCode = 1006, this.socket.destroy();
            return;
          }
          this.awaitingPong = !0, this.writeFrame(9, Buffer.alloc(0));
        }
      }
      writeFrame(opcode, payload) {
        let len = payload.length, header5;
        len < 126 ? (header5 = Buffer.alloc(2), header5[1] = len) : len < 65536 ? (header5 = Buffer.alloc(4), header5[1] = 126, header5.writeUInt16BE(len, 2)) : (header5 = Buffer.alloc(10), header5[1] = 127, header5.writeUInt32BE(Math.floor(len / 2 ** 32), 2), header5.writeUInt32BE(len >>> 0, 6)), header5[0] = 128 | opcode;
        try {
          this.socket.write(len ? Buffer.concat([header5, payload]) : header5);
        } catch {
        }
      }
      writeClose(code, reason) {
        let reasonBytes = Buffer.from(reason, "utf8").subarray(0, 123), payload = Buffer.alloc(2 + reasonBytes.length);
        payload.writeUInt16BE(code, 0), reasonBytes.copy(payload, 2), this.writeFrame(8, payload);
      }
      /** Protocol violation: send a close frame with `code` and drop the socket shortly after. */
      fail(code) {
        this.buffer = Buffer.alloc(0), this.fragments = [], this.state === "open" && (this.state = "closing", this.closeCode = code, this.writeClose(code, ""));
        try {
          this.socket.end();
        } catch {
        }
        setTimeout(() => this.socket.destroy(), 200).unref?.();
      }
      onData(chunk2) {
        if (this.state !== "closed")
          for (this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk2]) : chunk2; this.parseFrame(); )
            ;
      }
      /** Parse one frame from the buffer. Returns false when more data is needed or parsing stopped. */
      parseFrame() {
        let buf = this.buffer;
        if (buf.length < 2) return !1;
        let fin = (buf[0] & 128) !== 0, rsv = buf[0] & 112, opcode = buf[0] & 15, masked = (buf[1] & 128) !== 0, len = buf[1] & 127, offset = 2;
        if (len === 126) {
          if (buf.length < 4) return !1;
          len = buf.readUInt16BE(2), offset = 4;
        } else if (len === 127) {
          if (buf.length < 10) return !1;
          if (buf.readUInt32BE(2) !== 0)
            return this.fail(1009), !1;
          len = buf.readUInt32BE(6), offset = 10;
        }
        let control = (opcode & 8) !== 0;
        if (rsv !== 0 || !masked)
          return this.fail(1002), !1;
        if (control) {
          if (!fin || len > 125 || opcode !== 8 && opcode !== 9 && opcode !== 10)
            return this.fail(1002), !1;
        } else {
          if (opcode !== 0 && opcode !== 1 && opcode !== 2)
            return this.fail(1002), !1;
          if (len > this.maxMessageBytes || this.fragmentBytes + len > this.maxMessageBytes)
            return this.fail(1009), !1;
        }
        if (buf.length < offset + 4 + len) return !1;
        let mask = buf.subarray(offset, offset + 4), payload = Buffer.from(buf.subarray(offset + 4, offset + 4 + len));
        for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
        if (this.buffer = buf.subarray(offset + 4 + len), control) return this.onControl(opcode, payload);
        if (opcode === 0) {
          if (this.fragmentOpcode === 0)
            return this.fail(1002), !1;
          if (this.fragments.push(payload), this.fragmentBytes += payload.length, !fin) return !0;
          let whole = Buffer.concat(this.fragments), op2 = this.fragmentOpcode;
          return this.fragments = [], this.fragmentOpcode = 0, this.fragmentBytes = 0, this.deliver(op2, whole);
        }
        return this.fragmentOpcode !== 0 ? (this.fail(1002), !1) : fin ? this.deliver(opcode, payload) : (this.fragmentOpcode = opcode, this.fragments = [payload], this.fragmentBytes = payload.length, !0);
      }
      deliver(opcode, payload) {
        if (opcode === 2)
          return this.fail(1003), !1;
        let text9;
        try {
          text9 = decoder.decode(payload);
        } catch {
          return this.fail(1007), !1;
        }
        return this.state === "open" && this.emit("message", text9), !0;
      }
      onControl(opcode, payload) {
        if (opcode === 9)
          return this.state === "open" && this.writeFrame(10, payload), !0;
        if (opcode === 10)
          return this.awaitingPong = !1, !0;
        let code = 1005, reason = "";
        if (payload.length === 1)
          return this.fail(1002), !1;
        if (payload.length >= 2) {
          if (code = payload.readUInt16BE(0), !validCloseCode(code))
            return this.fail(1002), !1;
          try {
            reason = decoder.decode(payload.subarray(2));
          } catch {
            return this.fail(1007), !1;
          }
        }
        this.state === "open" && (this.state = "closing", this.closeCode = code, this.closeReason = reason, this.writeClose(code === 1005 ? 1e3 : code, ""));
        try {
          this.socket.end();
        } catch {
        }
        return setTimeout(() => this.socket.destroy(), 500).unref?.(), !1;
      }
      onSocketClosed() {
        this.state !== "closed" && (this.state = "closed", this.pingTimer && clearInterval(this.pingTimer), this.closeTimer && clearTimeout(this.closeTimer), this.emit("close", this.closeCode, this.closeReason));
      }
    };

export { GUID2, STATUS_TEXT, WsConnection, acceptWebSocket, decoder, isValidWebSocketKey, parseSubprotocols, rejectUpgrade2, validCloseCode, websocketAccept };
