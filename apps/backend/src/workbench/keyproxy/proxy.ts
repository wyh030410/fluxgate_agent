// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../../utils/provider-lock";
import { WorkbenchError } from "../errors";
import { anthropicErrorBody, checkUpstream, downstreamResponseHeaders, hashToken, isLoopbackAddress, isLoopbackHostHeader, isProxiedAuthMode, matchRoute, newLeaseId, newLeaseToken, presentedTokens, splitLeaseScope, tokenMatches2, upstreamPath, upstreamRequestHeaders } from "./policy";
import { port } from "../ssh/network/port-forward";

import http from "node:http";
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
// One workbench-key refresh per lease per window; a 401 again inside it is final.
const AUTH_REFRESH_WINDOW_MS = 6e4, AUTH_REFRESH_TIMEOUT_MS = 15e3, AUTH_BODY_LIMIT = 16384, AUTH_BODY_TIMEOUT_MS = 3e3;
// QA f783566 F4: on the native /v1/messages path the gateway answers 401 both when it rejects the
// temporary workbench key at its entry (TokenAuth) and when an upstream finally failed (relay). Only the
// entry rejection means "this key is no longer valid". fluxgate-server (11b3976) sends it as
// {"error":{"type":"new_api_error","code":"","message":"…"}} with no top-level "type"; the relay sends a
// top-level "type":"error" envelope whose inner type varies by upstream. Decided by structure only:
// never by status alone, message text, or x-should-retry. Relies on the current gateway protocol and
// no wrapping proxy in between (docs/LOGIN-RECOVERY.md).
function isGatewayEntryRejection(body6) {
  if (!body6 || typeof body6 != "object" || Array.isArray(body6)) return !1;
  let keys = Object.keys(body6), err = body6.error;
  return keys.length === 1 && keys[0] === "error" && !!err && typeof err == "object" && !Array.isArray(err) && err.type === "new_api_error" && err.code === "" && typeof err.message == "string";
}
function isNativeMessagesPath(rest2) {
  return String(rest2 ?? "").split("?")[0] === "/v1/messages";
}
// Reads at most AUTH_BODY_LIMIT bytes of a (small) error body within AUTH_BODY_TIMEOUT_MS. Whatever was
// read is returned to be forwarded unchanged; `complete` is false when the body was longer, slower or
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
// PR #32 review N1: the proxy asks the gateway for an uncompressed /v1/messages answer
// (accept-encoding: identity, withIdentityEncoding). As a second line, a compressed 401 body that a
// gateway, nginx or CDN sends anyway is decoded (gzip, deflate, br; at most AUTH_BODY_LIMIT bytes of
// output) only to classify it; the engine still gets the original bytes and headers.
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
function parseEntryRejection(ures, peek) {
  if (!peek.complete) return !1;
  try {
    return isGatewayEntryRejection(JSON.parse(decodeForClassification(ures.headers?.["content-encoding"], peek.buf).toString("utf8")));
  } catch {
    return !1;
  }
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
      onUpstreamAuthRejected;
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
        this.resolveCredential = opts.resolveCredential, this.onUpstreamAuthRejected = typeof opts.onUpstreamAuthRejected == "function" ? opts.onUpstreamAuthRejected : null, this.logLine = opts.log ?? (() => {
        }), this.packaged = opts.packaged ?? isPackagedRelease(), this.wantPort = opts.port ?? 0, this.interfaces = opts.networkInterfaces ?? networkInterfaces, this.modes = new Set(opts.modes ?? ["fluxgate", "anthropic_key"]), this.httpsAgent = opts.agents?.https ?? new https.Agent({ keepAlive: !0 }), this.httpAgent = opts.agents?.http ?? new http.Agent({ keepAlive: !0 }), this.ownAgents = [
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
       * The model gateway answered 401 on a lease. Returns whether the engine may retry the request:
       * - Fluxgate channel, first 401 since the last refresh window: replace the temporary workbench
       *   key (opts.onUpstreamAuthRejected) and let the engine retry once; its retry resolves the new
       *   key here. The user's platform key is never touched.
       * - a 401 again right after a refresh, a refresh that failed, or the user's own Anthropic key
       *   (nothing to refresh): no retry, so the engine reports the authentication failure at once.
       */
      async upstreamAuthRejected(rec, cred) {
        let now3 = Date.now();
        if (rec.info.mode !== "fluxgate" || !this.onUpstreamAuthRejected || cred?.credential?.kind !== "bearer")
          return this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} upstream 401: no retry (mode=${rec.info.mode})`), !1;
        if (rec.authRefreshedAt && now3 - rec.authRefreshedAt < AUTH_REFRESH_WINDOW_MS)
          return this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} upstream 401 again after a key refresh: no retry`), !1;
        rec.authRefreshedAt = now3;
        let refreshed = !1, timer;
        try {
          refreshed = await Promise.race([
            Promise.resolve(this.onUpstreamAuthRejected(rec.info, cred.credential.token)).then((v10) => v10 === !0),
            new Promise((resolve10) => {
              timer = setTimeout(() => resolve10(!1), AUTH_REFRESH_TIMEOUT_MS), timer.unref?.();
            })
          ]);
        } catch {
          refreshed = !1;
        } finally {
          clearTimeout(timer);
        }
        return this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} upstream 401: workbench key ${refreshed ? "replaced, engine retries once" : "could not be replaced: no retry"}`), refreshed;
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
        let secure = base7.protocol === "https:", headers = upstreamRequestHeaders(req2.rawHeaders, base7.host, cred.credential);
        rec.info.mode === "fluxgate" && isNativeMessagesPath(rest2) && (headers = withIdentityEncoding(headers));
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
          if (ures.statusCode === 401) {
            // QA r3 D7: the engine retries a 401 ten times with backoff (~3 min) unless told not to.
            ures.pause();
            if (rec.info.mode === "fluxgate") {
              // QA f783566 F4: only the gateway's own entry rejection of the workbench key on the native
              // /v1/messages path replaces the key. A relayed upstream failure or any other 401 (other
              // paths, unknown bodies) keeps the key and the sign-in: its body goes to the engine
              // unchanged as 502 without retry, so it is reported as an upstream error, not "sign in again".
              let entry = !1;
              cred?.credential?.kind === "bearer" && isNativeMessagesPath(rest2) && (peek = await readBoundedBody(ures), entry = parseEntryRejection(ures, peek));
              if (res.destroyed) {
                ures.destroy();
                return;
              }
              if (entry) headers2 = withShouldRetry(headers2, await this.upstreamAuthRejected(rec, cred));
              else
                status2 = 502, headers2 = withShouldRetry(headers2, !1), this.log(`lease=${SHORT(rec.info.id)} session=${rec.info.sessionId} upstream 401 not a gateway key rejection: passed on as 502, key kept`);
            } else headers2 = withShouldRetry(headers2, await this.upstreamAuthRejected(rec, cred));
            if (res.destroyed) {
              ures.destroy();
              return;
            }
          } else ures.statusCode && ures.statusCode < 400 && (rec.authRefreshedAt = 0);
          res.writeHead(status2, headers2), res.flushHeaders(), ures.on("error", () => res.destroy());
          if (peek && (peek.buf.length && res.write(peek.buf), peek.complete)) {
            res.end();
            return;
          }
          ures.pipe(res), ures.resume(), ures.on("close", () => {
            ures.complete || res.destroy();
          });
        }), out2.on("error", () => {
          res.destroyed || (res.headersSent ? (logOnce(res.statusCode, " upstream_broke"), res.destroy()) : (logOnce("upstream_unreachable"), res.destroy(), req2.socket.destroy()));
        }), req2.pipe(out2);
      }
    };

export { AUTH_REFRESH_WINDOW_MS, decodeForClassification, isGatewayEntryRejection, withIdentityEncoding, LeaseHandle, LocalKeyProxy, SHORT, createKeyProxy, isKeyProxyBaseUrl, liveProxies, withShouldRetry };
