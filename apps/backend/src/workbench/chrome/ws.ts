// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash15, randomBytes as randomBytes7 } from "node:crypto";
import { EventEmitter as EventEmitter6 } from "node:events";
import net2 from "node:net";
function acceptKey(key) {
  return createHash15("sha1").update(key + GUID).digest("base64");
}
function validUpgradeHeaders(req2) {
  if (req2.method !== "GET") return "method";
  if (String(req2.headers.upgrade ?? "").toLowerCase() !== "websocket") return "upgrade";
  if (!String(req2.headers.connection ?? "").toLowerCase().split(/\s*,\s*/).includes("upgrade")) return "connection";
  if (req2.headers["sec-websocket-version"] !== "13") return "version";
  let key = req2.headers["sec-websocket-key"];
  return typeof key != "string" || !/^[A-Za-z0-9+/]{22}==$/.test(key) || Buffer.from(key, "base64").length !== 16 ? "key" : null;
}
function rejectUpgrade(socket, status2) {
  let text9 = { 400: "Bad Request", 403: "Forbidden", 404: "Not Found", 429: "Too Many Requests", 503: "Service Unavailable" }[status2];
  try {
    socket.end(`HTTP/1.1 ${status2} ${text9}\r
Connection: close\r
Content-Length: 0\r
\r
`);
  } catch {
  }
  setTimeout(() => socket.destroy(), 200).unref();
}
function completeUpgrade(req2, socket, head2, opts = {}) {
  socket.write([
    "HTTP/1.1 101 Switching Protocols",
    "Upgrade: websocket",
    "Connection: Upgrade",
    `Sec-WebSocket-Accept: ${acceptKey(String(req2.headers["sec-websocket-key"]))}`,
    "",
    ""
  ].join(`\r
`));
  let peer = new WsPeer(socket, "server", opts.maxMessageBytes);
  return head2.length > 0 && setImmediate(() => peer.feed(head2)), peer;
}
let GUID, DEFAULT_MAX_MESSAGE, WsPeer, WsProtocolError;

    GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11", DEFAULT_MAX_MESSAGE = 4 * 1024 * 1024;
    WsPeer = class extends EventEmitter6 {
      constructor(socket, role2, maxMessageBytes = DEFAULT_MAX_MESSAGE) {
        super();
        this.socket = socket;
        this.role = role2;
        this.maxMessageBytes = maxMessageBytes;
        socket instanceof net2.Socket && socket.setNoDelay(!0), socket.on("data", (chunk2) => this.feed(chunk2)), socket.on("close", () => this.finish(1006, "")), socket.on("end", () => {
          this.finish(1006, "");
          try {
            socket.destroy();
          } catch {
          }
        }), socket.on("error", () => this.finish(1006, ""));
      }
      socket;
      role;
      maxMessageBytes;
      buffer = Buffer.alloc(0);
      fragments = [];
      fragmentBytes = 0;
      fragmenting = !1;
      closed = !1;
      closeSent = !1;
      decoder = new TextDecoder("utf-8", { fatal: !0 });
      get isOpen() {
        return !this.closed && !this.closeSent;
      }
      send(text9) {
        return this.isOpen ? (this.writeFrame(1, Buffer.from(text9, "utf8")), !0) : !1;
      }
      ping(data = "") {
        this.isOpen && this.writeFrame(9, Buffer.from(data, "utf8").subarray(0, 125));
      }
      close(code = 1e3, reason = "") {
        if (!this.closed) {
          if (!this.closeSent) {
            this.closeSent = !0;
            let r = Buffer.from(reason, "utf8").subarray(0, 123), payload = Buffer.alloc(2 + r.length);
            payload.writeUInt16BE(code, 0), r.copy(payload, 2);
            try {
              this.writeFrame(8, payload);
            } catch {
            }
          }
          setTimeout(() => this.destroy(code, reason), 300).unref();
        }
      }
      /** Hard close without the closing handshake. */
      destroy(code = 1006, reason = "") {
        try {
          this.socket.destroy();
        } catch {
        }
        this.finish(code, reason);
      }
      feed(chunk2) {
        if (!this.closed) {
          this.buffer = this.buffer.length === 0 ? chunk2 : Buffer.concat([this.buffer, chunk2]);
          try {
            for (; this.parseOne(); )
              ;
          } catch (err) {
            let code = err instanceof WsProtocolError ? err.code : 1002;
            this.close(code, err instanceof Error ? err.message.slice(0, 100) : "protocol error"), this.buffer = Buffer.alloc(0);
          }
        }
      }
      finish(code, reason) {
        this.closed || (this.closed = !0, this.buffer = Buffer.alloc(0), this.fragments = [], this.emit("close", code, reason));
      }
      parseOne() {
        let b = this.buffer;
        if (b.length < 2) return !1;
        let fin = (b[0] & 128) !== 0, rsv = b[0] & 112, opcode = b[0] & 15, masked = (b[1] & 128) !== 0, len = b[1] & 127, offset = 2;
        if (rsv !== 0) throw new WsProtocolError(1002, "reserved bits set");
        if (this.role === "server" && !masked) throw new WsProtocolError(1002, "client frame not masked");
        if (this.role === "client" && masked) throw new WsProtocolError(1002, "server frame masked");
        if (len === 126) {
          if (b.length < 4) return !1;
          len = b.readUInt16BE(2), offset = 4;
        } else if (len === 127) {
          if (b.length < 10) return !1;
          let big = b.readBigUInt64BE(2);
          if (big > BigInt(this.maxMessageBytes)) throw new WsProtocolError(1009, "message too big");
          len = Number(big), offset = 10;
        }
        let isControl = (opcode & 8) !== 0;
        if (isControl && (len > 125 || !fin)) throw new WsProtocolError(1002, "bad control frame");
        if (!isControl && this.fragmentBytes + len > this.maxMessageBytes) throw new WsProtocolError(1009, "message too big");
        let maskLen = masked ? 4 : 0;
        if (b.length < offset + maskLen + len) return !1;
        let payload = b.subarray(offset + maskLen, offset + maskLen + len);
        if (masked) {
          let mask = b.subarray(offset, offset + 4), out2 = Buffer.allocUnsafe(len);
          for (let i = 0; i < len; i++) out2[i] = payload[i] ^ mask[i & 3];
          payload = out2;
        } else
          payload = Buffer.from(payload);
        return this.buffer = b.subarray(offset + maskLen + len), this.handleFrame(fin, opcode, payload), !this.closed;
      }
      handleFrame(fin, opcode, payload) {
        switch (opcode) {
          case 0:
            if (!this.fragmenting) throw new WsProtocolError(1002, "unexpected continuation");
            this.pushFragment(payload, fin);
            return;
          case 1:
            if (this.fragmenting) throw new WsProtocolError(1002, "interleaved message");
            this.fragmenting = !0, this.pushFragment(payload, fin);
            return;
          case 2:
            throw new WsProtocolError(1003, "binary not supported");
          case 8: {
            let code = payload.length >= 2 ? payload.readUInt16BE(0) : 1005, reason = payload.length > 2 ? payload.subarray(2).toString("utf8") : "";
            if (!this.closeSent) {
              this.closeSent = !0;
              try {
                this.writeFrame(8, payload.length >= 2 ? payload.subarray(0, 2) : Buffer.alloc(0));
              } catch {
              }
            }
            try {
              this.socket.end();
            } catch {
            }
            setTimeout(() => this.destroy(code, reason), 300).unref(), this.finish(code, reason);
            return;
          }
          case 9:
            this.closeSent || this.writeFrame(10, payload);
            return;
          case 10:
            return;
          default:
            throw new WsProtocolError(1002, "unknown opcode");
        }
      }
      pushFragment(payload, fin) {
        if (this.fragments.push(payload), this.fragmentBytes += payload.length, !fin) return;
        let data = this.fragments.length === 1 ? this.fragments[0] : Buffer.concat(this.fragments);
        this.fragments = [], this.fragmentBytes = 0, this.fragmenting = !1;
        let text9;
        try {
          text9 = this.decoder.decode(data);
        } catch {
          throw new WsProtocolError(1007, "invalid utf-8");
        }
        this.emit("message", text9);
      }
      writeFrame(opcode, payload) {
        let mask = this.role === "client", len = payload.length, headerLen = 2 + (len < 126 ? 0 : len < 65536 ? 2 : 8) + (mask ? 4 : 0), header5 = Buffer.alloc(headerLen);
        header5[0] = 128 | opcode;
        let offset = 2;
        if (len < 126 ? header5[1] = len : len < 65536 ? (header5[1] = 126, header5.writeUInt16BE(len, 2), offset = 4) : (header5[1] = 127, header5.writeBigUInt64BE(BigInt(len), 2), offset = 10), mask) {
          header5[1] = header5[1] | 128;
          let key = randomBytes7(4);
          key.copy(header5, offset);
          let body6 = Buffer.allocUnsafe(len);
          for (let i = 0; i < len; i++) body6[i] = payload[i] ^ key[i & 3];
          this.socket.write(Buffer.concat([header5, body6]));
        } else
          this.socket.write(Buffer.concat([header5, payload]));
      }
    }, WsProtocolError = class extends Error {
      constructor(code, message) {
        super(message);
        this.code = code;
      }
      code;
    };

export { DEFAULT_MAX_MESSAGE, GUID, WsPeer, WsProtocolError, acceptKey, completeUpgrade, rejectUpgrade, validUpgradeHeaders };
