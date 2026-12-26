// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../../utils/provider-lock";
import { isKeyDead, keyEntryError } from "../../integration/gateway-client";
import { RoutedHttpAgent, RoutedHttpsAgent, isProxyError } from "../../utils/outbound-proxy";
import { certificateFailure } from "../../utils/own-certificates";
import { WorkbenchError } from "../errors";
import { anthropicErrorBody, checkUpstream, downstreamResponseHeaders, hashToken, isLoopbackAddress, isLoopbackHostHeader, isProxiedAuthMode, matchRoute, newLeaseId, newLeaseToken, presentedTokens, splitLeaseScope, tokenMatches2, upstreamPath, upstreamRequestHeaders } from "./policy";
import { EventKeyMask, KeyMask, withoutKey } from "./mask";
import { isWebSearch, missingSearch, searchFailure, smallBody } from "./web-search";
import { port } from "../ssh/network/port-forward";

import http from "node:http";
import { PassThrough } from "node:stream";
import { networkInterfaces } from "node:os";
import https from "node:https";
import { randomBytes as randomBytes4 } from "node:crypto";
import zlib from "node:zlib";
function isKeyProxyBaseUrl(url2) {
  if (!url2) return !1;
  for (let p of liveProxies) if (p.owns(url2)) return !0;
  return !1;
}
// The engine honours `x-should-retry` on a 401 (true: retry with a rebuilt client, false: fail now).
function withShouldRetry(rawHeaders, retry) {
  let out2 = [];
  for (let i = 0; i + 1 < rawHeaders.length; i += 2) rawHeaders[i].toLowerCase() !== "x-should-retry" && out2.push(rawHeaders[i], rawHeaders[i + 1]);
  return out2.push("x-should-retry", retry ? "true" : "false"), out2;
}
const AUTH_BODY_LIMIT = 16384, AUTH_BODY_TIMEOUT_MS = 3e3;
// The gateway answers 401 (or 403 for an expired key) both when it refuses the user's key at its entry and
// when a model request failed behind it. Only the entry error says something about the key. Decided by the
// structure and code of the body (integration/gateway-client.ts keyEntryError), never by status alone.
// Every error body is read this way too, to take the key out of it (mask.ts).
// Reads at most AUTH_BODY_LIMIT bytes of a (small) error body within AUTH_BODY_TIMEOUT_MS. Whatever was
// read is returned to be forwarded; `complete` is false when the body was longer, slower or
// broken, and the rest then stays in the stream.
function readBoundedBody(ures) {
  return new Promise((resolve10) => {
    let chunks = [], size = 0, settled = !1, timer, finish = (complete) => {
      settled || (settled = !0, clearTimeout(timer), ures.off("data", onData), ures.off("end", onEnd), ures.off("error", onErr), ures.pause(), resolve10({ buf: Buffer.concat(chunks), complete }));
    }, onData = (c) => {
      chunks.push(c), size += c.length, size > AUTH_BODY_LIMIT && finish(!1);
    }, onEnd = () => finish(!0), onErr = () => finish(!1);
    timer = setTimeout(() => finish(!1), AUTH_BODY_TIMEOUT_MS), timer.unref?.(), ures.on("data", onData), ures.once("end", onEnd), ures.once("error", onErr), ures.resume();
  });
}
// PR #32 review N1: the proxy asks the gateway for an uncompressed answer
// (accept-encoding: identity, withIdentityEncoding). As a second line, a compressed 401 / 403 body that a
// gateway, nginx or CDN sends anyway is decoded (gzip, deflate, br; at most AUTH_BODY_LIMIT bytes of
// output) to classify it and to look for the key; without the key in it, the engine gets the original bytes.
function decodeForClassification(encoding, buf) {
  let enc = String(encoding ?? "").trim().toLowerCase();
  if (!enc || enc === "identity") return buf;
  let opts = { maxOutputLength: AUTH_BODY_LIMIT };
  if (enc === "gzip" || enc === "x-gzip") return zlib.gunzipSync(buf, opts);
  if (enc === "deflate") {
    try {
      return zlib.inflateSync(buf, opts);
    } catch {
      return zlib.inflateRawSync(buf, opts);
    }
  }
  if (enc === "br") return zlib.brotliDecompressSync(buf, opts);
  throw new Error("unsupported content-encoding");
}
/** The code of the gateway's entry error about the key, or null. */
function parseKeyEntryError(ures, peek) {
  if (!peek.complete) return null;
  try {
    return keyEntryError(ures.statusCode, JSON.parse(decodeForClassification(ures.headers?.["content-encoding"], peek.buf).toString("utf8")));
  } catch {
    return null;
  }
}
function withoutHeaders(raw2, names) {
  let out2 = [];
  for (let i = 0; i + 1 < raw2.length; i += 2) names.includes(raw2[i].toLowerCase()) || out2.push(raw2[i], raw2[i + 1]);
  return out2;
}
/** A decompressor for the encoding, null when there is nothing to undo, undefined when it is not known. */
function decompressor(encoding) {
  let enc = String(encoding ?? "").trim().toLowerCase();
  if (!enc || enc === "identity") return null;
  // SYNC_FLUSH: what has arrived is passed on, and a stream that breaks off keeps what came before.
  let flush = { flush: zlib.constants.Z_SYNC_FLUSH, finishFlush: zlib.constants.Z_SYNC_FLUSH };
  if (enc === "gzip" || enc === "x-gzip") return zlib.createGunzip(flush);
  if (enc === "deflate") return zlib.createInflate(flush);
  if (enc === "br") return zlib.createBrotliDecompress({ flush: zlib.constants.BROTLI_OPERATION_FLUSH, finishFlush: zlib.constants.BROTLI_OPERATION_FLUSH });
}
function withIdentityEncoding(raw2) {
  let out2 = [];
  for (let i = 0; i + 1 < raw2.length; i += 2) raw2[i].toLowerCase() !== "accept-encoding" && out2.push(raw2[i], raw2[i + 1]);
  return out2.push("accept-encoding", "identity"), out2;
}
function createKeyProxy(opts) {
  if (typeof opts?.resolveCredential != "function") throw new WorkbenchError("INTERNAL", "key proxy needs resolveCredential");
  return new LocalKeyProxy(opts);
}
let liveProxies, LeaseHandle, SHORT, LocalKeyProxy;



    liveProxies = /* @__PURE__ */ new Set();
    LeaseHandle = class {
      constructor(info2, baseUrl, onRevoke) {
        this.onRevoke = onRevoke;
        this.id = info2.id, this.sessionId = info2.sessionId, this.accountId = info2.accountId, this.mode = info2.mode, this.baseUrl = baseUrl, this.issuedAt = Date.now();
      }
      onRevoke;
      id;
      sessionId;
      accountId;
      mode;
      baseUrl;
      issuedAt;
      done = !1;
      get revoked() {
        return this.done;
      }
      revoke(reason = "manual") {
        this.done || (this.done = !0, this.onRevoke(reason));
      }
    }, SHORT = (id) => id.slice(0, 8), LocalKeyProxy = class {
      resolveCredential;
      onKeyRefused;
      logLine;
      packaged;
      wantPort;
      interfaces;
      modes;
      leases = /* @__PURE__ */ new Map();
      wslListeners = /* @__PURE__ */ new Map();
      server = null;
      listening = null;
      boundPort = null;
      closed = !1;
      httpsAgent;
      httpAgent;
      ownAgents;
      constructor(opts) {
        this.resolveCredential = opts.resolveCredential, this.onKeyRefused = opts.onKeyRefused ?? (async () => !1), this.logLine = opts.log ?? (() => {
        }), this.packaged = opts.packaged ?? isPackagedRelease(), this.wantPort = opts.port ?? 0, this.interfaces = opts.networkInterfaces ?? networkInterfaces, this.modes = new Set(opts.modes ?? ["fluxgate", "anthropic_key"]), this.httpsAgent = opts.agents?.https ?? new RoutedHttpsAgent({ keepAlive: !0 }), this.httpAgent = opts.agents?.http ?? new RoutedHttpAgent({ keepAlive: !0 }), this.ownAgents = [
          ...opts.agents?.https ? [] : [this.httpsAgent],
          ...opts.agents?.http ? [] : [this.httpAgent]
        ];
      }
      get port() {
        return this.boundPort;
      }
      log(line) {
        try {
          this.logLine(`keyproxy ${line}`);
        } catch {
        }
      }
      start() {
        if (this.closed) return Promise.reject(new WorkbenchError("INTERNAL", "key proxy closed"));
        if (this.listening) return this.listening;
        let server2 = http.createServer({
          // Engine requests may upload large bodies and stream long answers; the engine keeps its own
          // 15-minute API timeout, so the proxy never times a request out first.
          requestTimeout: 0,
          // Idle keep-alive sockets stay longer than typical client pools to avoid reuse races.
          keepAliveTimeout: 12e4,
          noDelay: !0
        }, (req2, res) => {
          this.handle(req2, res);
        });
        return server2.on("clientError", (_err, socket) => {
          socket.destroy();
        }), this.server = server2, this.listening = new Promise((resolve10, reject3) => {
          server2.once("error", reject3), server2.listen({ host: "127.0.0.1", port: this.wantPort }, () => {
            if (server2.off("error", reject3), this.closed) {
              server2.close(), reject3(new WorkbenchError("INTERNAL", "key proxy closed"));
              return;
            }
            let port3 = server2.address().port;
            this.boundPort = port3, liveProxies.add(this), this.log(`listening 127.0.0.1:${port3}`), resolve10({ port: port3, origin: `http://127.0.0.1:${port3}` });
          });
        }), this.listening.catch(() => {
          this.listening = null, this.server = null;
        }), this.listening;
      }
      handles(mode) {
        return isProxiedAuthMode(mode) && this.modes.has(mode);
      }
      wslBroker(host) {
        return {
          handles: (mode) => this.handles(mode),
          issue: async (request) => {
            if (!Object.entries(this.interfaces()).some(([name40, addresses]) => /WSL/i.test(name40) && addresses?.some((a) => !a.internal && a.family === "IPv4" && a.address === host)) || host === "0.0.0.0") throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "WSL NAT interface unavailable. Use mirrored networking.", { hint: "wsl_host_unreachable" });
            let issued = await this.issue(request);
            try {
              let listener = this.wslListeners.get(host);
              if (!listener) {
                let leases = /* @__PURE__ */ new Set(), server2 = http.createServer({ requestTimeout: 0 }, (req2, res) => this.handle(req2, res, { host, leases }));
                server2.on("clientError", (_err, socket) => socket.destroy());
                let ready = new Promise((resolve10, reject3) => {
                  server2.once("error", reject3), server2.listen(this.boundPort, host, () => {
                    server2.off("error", reject3), resolve10();
                  });
                });
                listener = { server: server2, ready, leases }, this.wslListeners.set(host, listener);
              }
              if (listener.leases.add(issued.lease.id), await listener.ready, issued.lease.revoked) throw new Error("WSL lease revoked during startup");
              return issued;
            } catch {
              throw issued.lease.revoke("boot_failed"), new WorkbenchError("CAPABILITY_UNAVAILABLE", "WSL NAT listener unavailable. Use mirrored networking.", { hint: "wsl_host_unreachable" });
            }
          }
        };
      }
      async issue(req2) {
        if (!this.handles(req2.mode))
          throw new WorkbenchError("INTERNAL", `sign-in mode ${String(req2.mode)} does not use the key proxy`);
        if (!req2.sessionId || !req2.accountId) throw new WorkbenchError("INTERNAL", "lease needs a session and an account");
        let { origin } = await this.start();
        if (this.closed) throw new WorkbenchError("INTERNAL", "key proxy closed");
        let id = newLeaseId(), token = newLeaseToken(), info2 = { id, sessionId: req2.sessionId, accountId: req2.accountId, mode: req2.mode }, handle = new LeaseHandle(info2, `${origin}/s/${id}`, (reason) => this.drop(id, reason));
        return this.leases.set(id, { info: info2, tokenHash: hashToken(token), inFlight: /* @__PURE__ */ new Set(), handle }), this.log(`lease issued lease=${SHORT(id)} session=${req2.sessionId} mode=${req2.mode}`), { lease: handle, token };
      }
      drop(id, reason) {
        let rec = this.leases.get(id);
        if (!rec) return;
        this.leases.delete(id);
        for (let [host, listener] of this.wslListeners)
          !listener.leases.delete(id) || listener.leases.size || (this.wslListeners.delete(host), listener.server.close(), listener.server.closeAllConnections());
        let aborted2 = rec.inFlight.size;
        for (let f of [...rec.inFlight]) f.abort();
        rec.inFlight.clear(), this.log(`lease revoked lease=${SHORT(id)} session=${rec.info.sessionId} reason=${reason}${aborted2 ? ` aborted=${aborted2}` : ""}`);
      }
      revokeSession(sessionId2, reason = "session_closed") {
        let n = 0;
        for (let rec of [...this.leases.values()])
          rec.info.sessionId === sessionId2 && (rec.handle.revoke(reason), n++);
        return n;
      }
      revokeWhere(filter9, reason = "channel_closed") {
        let n = 0;
        for (let rec of [...this.leases.values()])
          filter9.accountId && rec.info.accountId !== filter9.accountId || filter9.mode && rec.info.mode !== filter9.mode || (rec.handle.revoke(reason), n++);
        return n;
      }
      owns(baseUrl) {
        let scope = /^http:\/\/127\.0\.0\.1:(\d+)\/s\/([A-Za-z0-9_-]+)$/.exec(baseUrl);
        return !scope || Number(scope[1]) !== this.boundPort ? !1 : this.leases.has(scope[2]);
      }
      stats() {
        let inFlight4 = 0;
        for (let rec of this.leases.values()) inFlight4 += rec.inFlight.size;
        return { leases: this.leases.size, inFlight: inFlight4, listening: this.boundPort !== null };
      }
      async close() {
        if (this.closed) return;
        this.closed = !0;
        for (let rec of [...this.leases.values()]) rec.handle.revoke("proxy_closed");
        for (let listener of this.wslListeners.values())
          listener.server.close(), listener.server.closeAllConnections();
        this.wslListeners.clear(), liveProxies.delete(this);
        let server2 = this.server;
        this.server = null, this.boundPort = null, server2 && await new Promise((resolve10) => {
          server2.close(() => resolve10()), server2.closeAllConnections();
        });
        for (let agent of this.ownAgents) agent.destroy();
        this.log("closed");
      }
      /**
       * The gateway answered with an entry error about the key. Returns whether the engine may send the
       * request once more: only when another key is in use by now (the user reconnected meanwhile), which the
       * retry then gets from resolveCredential. No key is ever fetched here, so this cannot loop.
       */
      async keyRefused(rec, cred, code) {
        let retry = !1;
        try {
          retry = isKeyDead(code) && await this.onKeyRefused(cred.credential.token, code) === !0;
        } catch {
        }
        return this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} key refused (${code}): ${retry ? "a newer key is in use, engine retries once" : "no retry"}`), retry;
      }
      // -------------------------------------------------------------------------
      // Request handling
      // -------------------------------------------------------------------------
      reject(res, status2, type, message, retry) {
        if (res.headersSent || res.destroyed) return;
        let body6 = anthropicErrorBody(type, message);
        res.writeHead(status2, {
          "content-type": "application/json",
          "content-length": Buffer.byteLength(body6),
          "x-should-retry": retry ? "true" : "false",
          "request-id": `keyproxy_${randomBytes4(8).toString("hex")}`
        }), res.end(body6);
      }
      handle(req2, res, wsl) {
        let started = Date.now(), method = req2.method ?? "?", rawUrl = req2.url ?? "/", logPath = (p) => p.split("?")[0].slice(0, 120), done = (status2, extra = "", lease = null) => {
          let who = lease ? `lease=${SHORT(lease.info.id)} session=${lease.info.sessionId}` : "lease=-";
          this.log(`${who} ${method} ${logPath(lease ? splitLeaseScope(rawUrl)?.rest ?? rawUrl : rawUrl)} ${status2} ${Date.now() - started}ms${extra}`);
        };
        if (!(wsl ? req2.socket.localAddress === wsl.host && req2.headers.host === wsl.host + ":" + this.boundPort : isLoopbackAddress(req2.socket.remoteAddress) && isLoopbackHostHeader(req2.headers.host))) {
          this.reject(res, 403, "permission_error", "Only local requests are accepted.", !1), done(403, " non_local");
          return;
        }
        let scope = splitLeaseScope(rawUrl);
        if (!scope) {
          this.reject(res, 404, "not_found_error", "Not found.", !1), done(404);
          return;
        }
        let rec = this.leases.get(scope.leaseId) ?? null, tokens = presentedTokens(req2.headers);
        if (!rec || wsl && !wsl.leases.has(scope.leaseId) || !tokens || !tokens.every((t2) => tokenMatches2(t2, rec.tokenHash))) {
          this.reject(res, 401, "authentication_error", "Invalid or expired local session token.", !1), done(401, rec ? " bad_token" : " unknown_lease");
          return;
        }
        if (!matchRoute(req2.method, scope.rest)) {
          this.reject(res, 404, "not_found_error", "This endpoint is not available to the workbench engine.", !1), done(404, " not_whitelisted", rec);
          return;
        }
        this.forward(req2, res, rec, scope.rest, done);
      }
      async forward(req2, res, rec, rest2, done) {
        let logged = !1, logOnce = (status2, extra = "") => {
          logged || (logged = !0, done(status2, extra, rec));
        }, upstreamReq = null, flight = {
          abort: () => {
            upstreamReq?.destroy(), res.destroy();
          }
        };
        rec.inFlight.add(flight), res.on("finish", () => logOnce(res.statusCode)), res.on("close", () => {
          rec.inFlight.delete(flight), res.writableFinished || (upstreamReq?.destroy(), logOnce(res.headersSent ? res.statusCode : "aborted", res.headersSent ? " aborted" : ""));
        });
        let cred;
        try {
          cred = await this.resolveCredential(rec.info);
        } catch (err) {
          if (res.destroyed) return;
          let code = err?.code;
          if (code === "AUTH_REQUIRED" || code === "AUTH_INVALID" || code === "FORBIDDEN")
            cred = null;
          else {
            this.reject(res, 503, "api_error", "The workbench could not load its credentials. Try again.", !0);
            return;
          }
        }
        if (res.destroyed || rec.handle.revoked) {
          res.destroy();
          return;
        }
        if (!cred) {
          this.reject(res, 401, "authentication_error", "The workbench sign-in is not available (signed out, revoked or expired). Reconnect in Settings.", !1);
          return;
        }
        let wantKind = rec.info.mode === "fluxgate" ? "bearer" : "api_key", base7 = cred.credential.kind === wantKind ? checkUpstream(rec.info.mode, cred.baseUrl, this.packaged) : null;
        if (!base7) {
          this.reject(res, 403, "permission_error", "The model endpoint is not allowed for this sign-in.", !1);
          return;
        }
        let sent = rec.info.mode === "fluxgate" && rest2.split("?")[0] === "/v1/messages" ? await smallBody(req2) : null, search = !!sent && isWebSearch(sent);
        if (res.destroyed) return;
        let secure = base7.protocol === "https:", headers = upstreamRequestHeaders(req2.rawHeaders, base7.host, cred.credential);
        rec.info.mode === "fluxgate" && (headers = withIdentityEncoding(headers));
        let out2 = (secure ? https : http).request({
          protocol: base7.protocol,
          hostname: base7.hostname.replace(/^\[|\]$/g, ""),
          port: base7.port || (secure ? 443 : 80),
          method: req2.method,
          path: upstreamPath(base7, rest2),
          headers,
          // TLS: SNI and certificate checks use the upstream host name (Node derives servername from it).
          agent: secure ? this.httpsAgent : this.httpAgent
        });
        upstreamReq = out2, out2.setNoDelay(!0), out2.on("response", async (ures) => {
          if (res.destroyed) {
            ures.destroy();
            return;
          }
          let headers2 = downstreamResponseHeaders(ures.rawHeaders), status2 = ures.statusCode ?? 502, peek = null;
          if (rec.info.mode === "fluxgate" && status2 >= 400) {
            // QA r3 D7: the engine retries a 401 ten times with backoff (~3 min) unless told not to.
            ures.pause(), peek = await readBoundedBody(ures);
            let code = status2 === 401 || status2 === 403 ? parseKeyEntryError(ures, peek) : null;
            if (code)
              // The engine shows the message of the body, not its code, so an expired key (403) is passed on as
              // the 401 that means "connect again".
              status2 = 401, headers2 = withShouldRetry(headers2, await this.keyRefused(rec, cred, code));
            else if (status2 === 401)
              // Not about the user's key: reported as an upstream error, not as "connect again".
              status2 = 502, headers2 = withShouldRetry(headers2, !1), this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} upstream 401 not about the key: passed on as 502`);
            if (res.destroyed) {
              ures.destroy();
              return;
            }
            let failed = search && !code && peek.complete ? searchFailure(rec, status2, peek.buf.toString("utf8"), cred.credential.token ?? "") : null;
            if (failed) {
              this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} web search refused by the gateway: ${status2}`), this.reject(res, 400, "invalid_request_error", failed, !1);
              return;
            }
          } else if (search && status2 === 200 && !ures.headers["content-encoding"]) {
            let failed = await missingSearch(ures, cred.credential.token ?? "");
            if (res.destroyed) {
              ures.destroy();
              return;
            }
            if (failed) {
              this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} web search ignored by the gateway`), this.reject(res, 400, "invalid_request_error", failed, !1);
              return;
            }
            rec.searchOutages = null;
          } else status2 === 401 && (headers2 = withShouldRetry(headers2, !1));
          // The gateway must not get the user's key into the engine's transcript (mask.ts).
          let key = cred.credential.token ?? "", encoding = ures.headers["content-encoding"], stages = [];
          if (peek) {
            let plain = null;
            if (peek.complete) try {
              plain = decodeForClassification(encoding, peek.buf);
            } catch {}
            if (plain) {
              let masked = withoutKey(plain, key);
              // Without the key in it the engine gets the original bytes, compressed or not.
              if (masked === plain) masked = peek.buf;
              else if (plain !== peek.buf) headers2 = [...withoutHeaders(headers2, ["content-encoding", "content-length", "transfer-encoding"]), "content-length", String(masked.length)];
              res.writeHead(status2, headers2), res.end(masked);
              return;
            }
            stages = [new KeyMask(key)];
          } else if (rec.info.mode === "fluxgate" && /^text\/event-stream\b/i.test(ures.headers["content-type"] ?? "")) stages = [new EventKeyMask(key)];
          let unpack = stages.length ? decompressor(encoding) : null;
          // An encoding nobody asked for and nobody here knows is passed on as it is.
          if (unpack === void 0) stages = [new PassThrough()];
          else if (unpack) stages.unshift(unpack), headers2 = withoutHeaders(headers2, ["content-encoding", "content-length"]);
          res.writeHead(status2, headers2), res.flushHeaders(), ures.on("error", () => res.destroy());
          let last = ures;
          if (peek) stages[0].write(peek.buf);
          for (let stage of stages) stage.on("error", () => res.destroy()), last = last === ures && peek?.complete ? (stage.end(), stage) : last.pipe(stage);
          last.pipe(res), ures.resume(), ures.on("close", () => {
            ures.complete || res.destroy();
          });
        }), out2.on("error", (err) => {
          // Said at once and in words: retrying does not start a proxy or give it a password.
          if (isProxyError(err) && !res.headersSent && !res.destroyed) {
            this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} ${err.code}`), this.reject(res, 502, "api_error", `${err.message} (${err.code}).`, !1);
            return;
          }
          // Nor does it make a certificate valid.
          let tlsProblem = secure && !res.headersSent && !res.destroyed ? certificateFailure(err) : null;
          if (tlsProblem) {
            this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} ${tlsProblem}`), this.reject(res, 502, "api_error", `${tlsProblem === "SERVER_CERTIFICATE_UNKNOWN" ? "The connection is signed by a certificate authority this computer does not know" : "The network did not accept the client certificate, or none was given"} (${tlsProblem}).`, !1);
            return;
          }
          res.destroyed || (res.headersSent ? (logOnce(res.statusCode, " upstream_broke"), res.destroy()) : (logOnce("upstream_unreachable"), res.destroy(), req2.socket.destroy()));
        }), sent ? out2.end(sent) : req2.pipe(out2);
      }
    };

export { decodeForClassification, withIdentityEncoding, LeaseHandle, LocalKeyProxy, SHORT, createKeyProxy, isKeyProxyBaseUrl, liveProxies, withShouldRetry };
