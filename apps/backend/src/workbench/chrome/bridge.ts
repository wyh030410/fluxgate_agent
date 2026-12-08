// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { checkNavigationUrl, grantScopeOf } from "./policy";
import { BRIDGE_ACTIONS, BRIDGE_PATH, BRIDGE_PORTS, KNOWN_EXTENSION_IDS, MAC_LABELS, derivePairedKey, deriveSessionKey, formatPairingCode, hmac, isB64urlToken, macEquals, openFrame, randomToken, sealFrame } from "./protocol";
import { completeUpgrade, rejectUpgrade, validUpgradeHeaders } from "./ws";
import { BRIDGE_FAILURE_CODES } from "../contracts/chrome";
import { newUuid } from "../contracts/common";
import { port } from "../ssh/network/port-forward";

import { EventEmitter as EventEmitter7 } from "node:events";
import http2 from "node:http";
function handleOf(label, tabId) {
  return `${label}:${tabId}`;
}
function parseHandle(handle) {
  let m = /^([a-z]{2,16}\d{0,3}):(\d{1,10})$/.exec(String(handle ?? "").trim());
  if (!m) return null;
  let tabId = Number(m[2]);
  return Number.isSafeInteger(tabId) ? { label: m[1], tabId } : null;
}
function failureText(code) {
  switch (code) {
    case "not_paired":
      return "no browser is paired with the workbench";
    case "extension_disconnected":
      return "the browser extension is not connected";
    case "tab_not_found":
      return "unknown tab id; call list_tabs";
    case "tab_not_granted":
      return "this tab was not handed over to the workbench";
    case "tab_revoked":
      return "the user took this tab back from the workbench";
    case "tab_closed":
      return "this tab was closed";
    case "browser_unpaired":
      return "this browser was unpaired from the workbench";
    case "origin_changed":
      return "this tab left the site it was handed over for; ask the user to hand it over again in the Fluxgate extension";
    default:
      return code;
  }
}
function isSuspended(tab) {
  let scope = grantScopeOf(tab.url);
  return !scope || !tab.scopes.includes(scope);
}
function fail4(code, message, delivered) {
  return { ok: !1, code, message, ...delivered !== void 0 ? { delivered } : {} };
}
function clamp2(n, lo2, hi2) {
  return Math.min(hi2, Math.max(lo2, Number.isFinite(n) ? n : lo2));
}
function parseJson6(text9) {
  if (text9.length > 4 * 1024 * 1024) return null;
  try {
    let v10 = JSON.parse(text9);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : null;
  } catch {
    return null;
  }
}
function parseBrowser(raw2) {
  let r = raw2 && typeof raw2 == "object" ? raw2 : {};
  return { brand: r.brand === "chrome" || r.brand === "edge" ? r.brand : "chromium", version: typeof r.version == "string" ? r.version.slice(0, 40) : "" };
}
function parseTab(raw2) {
  if (!raw2 || typeof raw2 != "object") return null;
  let r = raw2, tabId = Number(r.tabId);
  return !Number.isSafeInteger(tabId) || tabId < 0 ? null : {
    tabId,
    windowId: Number.isSafeInteger(Number(r.windowId)) ? Number(r.windowId) : -1,
    title: typeof r.title == "string" ? r.title.slice(0, 300) : "",
    url: typeof r.url == "string" ? r.url.slice(0, 2048) : "",
    grantedAt: Number(r.grantedAt) || 0,
    ...Array.isArray(r.scopes) ? { scopes: r.scopes.filter((x2) => typeof x2 == "string" && x2.length > 0 && x2.length <= 300).slice(0, MAX_SCOPES_PER_TAB) } : {}
  };
}
let MAX_HANDSHAKES, MAX_LIVE, MAX_OFFERS, RESULT_CACHE, ENDED_CACHE, FAILURE_WINDOW_MS, FAILURE_LIMIT, MAX_TABS_PER_CLIENT, MAX_SCOPES_PER_TAB, ExtensionBridge, BRIDGE_FAILURE_SET;




    MAX_HANDSHAKES = 16, MAX_LIVE = 8, MAX_OFFERS = 3, RESULT_CACHE = 1e3, ENDED_CACHE = 500, FAILURE_WINDOW_MS = 6e4, FAILURE_LIMIT = 30, MAX_TABS_PER_CLIENT = 200, MAX_SCOPES_PER_TAB = 20, ExtensionBridge = class extends EventEmitter7 {
      constructor(opts) {
        super();
        this.opts = opts;
        this.allowedOrigins = new Set((opts.allowedExtensionIds ?? KNOWN_EXTENSION_IDS).map((id) => `chrome-extension://${id}`)), this.now = opts.now ?? Date.now, this.log = opts.log ?? (() => {
        });
      }
      opts;
      server = null;
      listenPort = null;
      listenError = null;
      allowedOrigins;
      offers = /* @__PURE__ */ new Map();
      live = /* @__PURE__ */ new Map();
      sockets = /* @__PURE__ */ new Set();
      handshakes = 0;
      results = /* @__PURE__ */ new Map();
      /** Why a handle stopped working (CHROME-04): revoked / closed / unpaired. */
      ended = /* @__PURE__ */ new Map();
      rejected = {
        host: 0,
        origin: 0,
        path: 0,
        headers: 0,
        missing_credentials: 0,
        bad_credentials: 0,
        not_paired: 0,
        offer_invalid: 0,
        rate_limited: 0,
        frame: 0
      };
      starting = null;
      failures = [];
      idleTimer = null;
      now;
      log;
      get port() {
        return this.listenPort;
      }
      /** Listens now (whatever the pairing state); see sync() for the managed behaviour. */
      async start() {
        return this.server && this.listenPort ? { port: this.listenPort } : this.starting ? this.starting : (this.starting = this.listen().finally(() => {
          this.starting = null;
        }), this.starting);
      }
      /** Feature switch; a throwing switch counts as off. */
      isEnabled() {
        if (!this.opts.enabled) return !0;
        try {
          return this.opts.enabled() !== !1;
        } catch {
          return !1;
        }
      }
      /**
       * S-43: listen only while the feature is on and a browser is paired or a pairing code is
       * active; otherwise close the port (dropping connections). INTEG calls it after the feature
       * switch changes; the bridge calls it itself after pairings / codes change (manageListener).
       */
      async sync() {
        !this.isEnabled() && this.offers.size > 0 && (this.offers.clear(), this.changed()), this.wanted() ? this.server || await this.start().catch(() => {
        }) : (this.server || this.starting) && (await this.starting?.catch(() => {
        }), this.wanted() || await this.close());
      }
      /** Pairing mode: opens the port when needed and returns a one-time code. */
      async openPairing() {
        if (!this.isEnabled()) throw new Error("the browser extension feature is turned off");
        return await this.start(), this.createPairingOffer();
      }
      /** Navigation rules for the engine tools and the extension (S-14). */
      navigationPolicy() {
        let wire = this.wirePolicy();
        return { devPorts: wire.devPorts, hostOwnedPorts: wire.hostOwnedPorts };
      }
      /** Where a handed-over tab is (for the approval card) or why it cannot be used. */
      tabState(handle) {
        if (!this.hasPairedClients()) return { ok: !1, code: "not_paired", message: failureText("not_paired") };
        let r = this.resolveTab(handle);
        return r.ok ? { ok: !0, url: r.tab.url, suspended: isSuspended(r.tab) } : r;
      }
      wanted() {
        if (!this.isEnabled()) return !1;
        let now5 = this.now();
        return this.hasPairedClients() || [...this.offers.values()].some((o) => o.expiresAt > now5);
      }
      reconcile() {
        this.opts.manageListener && this.sync();
      }
      wirePolicy() {
        let ports = (fn) => {
          try {
            return [...new Set((fn?.() ?? []).filter((p) => Number.isInteger(p) && p > 0 && p <= 65535))].slice(0, 64);
          } catch {
            return [];
          }
        }, hostOwned = [.../* @__PURE__ */ new Set([...ports(this.opts.hostOwnedPorts), ...this.listenPort ? [this.listenPort] : []])];
        return { devPorts: ports(this.opts.devServerPorts).filter((p) => !hostOwned.includes(p)), hostOwnedPorts: hostOwned };
      }
      async listen() {
        let stored = this.opts.store.port, candidates = this.opts.ports ?? [.../* @__PURE__ */ new Set([...stored ? [stored] : [], ...BRIDGE_PORTS, 0])], lastErr = null;
        for (let port3 of candidates) {
          let server2 = http2.createServer((_req, res) => {
            res.writeHead(404, { "Content-Length": "0", Connection: "close" }), res.end();
          });
          server2.on("upgrade", (req2, socket, head2) => this.onUpgrade(req2, socket, head2)), server2.on("clientError", (_err, socket) => {
            try {
              socket.destroy();
            } catch {
            }
          });
          try {
            await new Promise((resolve10, reject3) => {
              server2.once("error", reject3), server2.listen({ host: "127.0.0.1", port: port3, exclusive: !0 }, () => {
                server2.off("error", reject3), resolve10();
              });
            });
          } catch (err) {
            lastErr = err, server2.close();
            continue;
          }
          return this.server = server2, this.listenPort = server2.address().port, this.listenError = null, this.opts.store.setPort(this.listenPort), this.idleTimer = setInterval(() => this.checkIdle(), 5e3), this.idleTimer.unref(), this.log(`browser extension bridge listening on 127.0.0.1:${this.listenPort}`), this.changed(), { port: this.listenPort };
        }
        throw this.listenError = String(lastErr?.message ?? lastErr ?? "no port").slice(0, 200), this.changed(), new Error(`browser extension bridge could not listen: ${this.listenError}`);
      }
      async close() {
        this.idleTimer && clearInterval(this.idleTimer), this.idleTimer = null;
        for (let live of [...this.live.values()]) this.dropLive(live, "bridge closed");
        for (let peer of [...this.sockets]) peer.destroy(1001, "bridge closed");
        let server2 = this.server;
        this.server = null, this.listenPort = null, server2 && await new Promise((resolve10) => server2.close(() => resolve10())), this.changed();
      }
      hasPairedClients() {
        return this.opts.store.clients().length > 0;
      }
      status() {
        let now5 = this.now();
        return {
          v: 1,
          enabled: this.isEnabled(),
          listening: !!this.server,
          port: this.listenPort,
          error: this.listenError,
          persistent: this.opts.store.persistent,
          extensionIds: [...this.allowedOrigins].map((o) => o.slice(19)),
          clients: this.opts.store.clients().map((c10) => {
            let live = this.live.get(c10.clientId);
            return {
              clientId: c10.clientId,
              label: c10.label,
              brand: c10.brand,
              browserVersion: c10.browserVersion,
              extVersion: c10.extVersion,
              pairedAt: c10.pairedAt,
              lastSeenAt: c10.lastSeenAt,
              connected: !!live,
              tabs: live ? [...live.tabs.values()].map((t2) => this.toBridgeTab(c10, t2)) : []
            };
          }),
          offers: [...this.offers.values()].filter((o) => o.expiresAt > now5).map((o) => ({ offerId: o.offerId, expiresAt: o.expiresAt })),
          rejected: { ...this.rejected }
        };
      }
      createPairingOffer() {
        if (!this.listenPort) throw new Error("bridge not listening");
        for (this.pruneOffers(); this.offers.size >= MAX_OFFERS; ) this.offers.delete(this.offers.keys().next().value);
        let offerId = randomToken(9), secret = randomToken(18), expiresAt = this.now() + (this.opts.offerTtlMs ?? 10 * 6e4);
        return this.offers.set(offerId, { offerId, secret, expiresAt, failures: 0 }), this.changed(), { code: formatPairingCode(this.listenPort, offerId, secret), offerId, port: this.listenPort, expiresAt };
      }
      cancelOffer(offerId) {
        let had = this.offers.delete(offerId);
        return had && (this.changed(), this.reconcile()), had;
      }
      /** Removes a paired browser; it is told to forget its key and every handed-over tab ends. */
      removeClient(clientId) {
        let client = this.opts.store.get(clientId);
        if (!client) return !1;
        let live = this.live.get(clientId);
        if (live) {
          for (let tab of live.tabs.values()) this.endTab(client.label, tab.tabId, "browser_unpaired");
          this.sendLive(live, { t: "unpair" }), this.dropLive(live, "unpaired");
        }
        return this.opts.store.remove(clientId, this.now()), this.changed(), this.reconcile(), !0;
      }
      /** The user takes a tab back from the workbench side (CHROME-04). */
      revokeTab(handle) {
        let parsed = parseHandle(handle);
        if (!parsed) return { ok: !1, code: "tab_not_found" };
        let client = this.opts.store.clients().find((c10) => c10.label === parsed.label);
        if (!client) return { ok: !1, code: "tab_not_found" };
        let live = this.live.get(client.clientId);
        return live ? live.tabs.has(parsed.tabId) ? (live.tabs.delete(parsed.tabId), this.endTab(client.label, parsed.tabId, "tab_revoked"), this.sendLive(live, { t: "revoke", tabId: parsed.tabId }), this.changed(), { ok: !0 }) : { ok: !1, code: this.ended.get(handle) ?? "tab_not_granted" } : { ok: !1, code: "extension_disconnected" };
      }
      /** Runs one command at most once per commandId (CHROME-04). */
      execute(req2) {
        let known = this.results.get(req2.commandId);
        if (known) return known.then((r) => ({ ...r, duplicate: !0 }));
        let p = this.run(req2);
        for (this.results.set(req2.commandId, p); this.results.size > RESULT_CACHE; ) this.results.delete(this.results.keys().next().value);
        return p;
      }
      /** Handed-over tabs of every connected browser (cached state; the extension keeps it current). */
      tabs() {
        let out2 = [];
        for (let live of this.live.values()) for (let t2 of live.tabs.values()) out2.push(this.toBridgeTab(live.client, t2));
        return out2.sort((a, b) => a.grantedAt - b.grantedAt);
      }
      async run(req2) {
        if (!BRIDGE_ACTIONS.includes(req2.action)) return fail4("invalid_args", `unknown action ${String(req2.action).slice(0, 40)}`);
        if (typeof req2.commandId != "string" || !/^[0-9a-zA-Z_-]{8,64}$/.test(req2.commandId)) return fail4("invalid_args", "bad commandId");
        if (!this.hasPairedClients()) return fail4("not_paired", "no browser is paired with the workbench");
        if (req2.action === "list_tabs")
          return this.live.size === 0 ? fail4("extension_disconnected", "no paired browser is connected") : { ok: !0, data: { tabs: this.tabs() } };
        let resolved = this.resolveTab(req2.handle);
        if (!resolved.ok) return fail4(resolved.code, resolved.message);
        let { client, live, tab } = resolved;
        if (isSuspended(tab)) return fail4("origin_changed", failureText("origin_changed"));
        let args = req2.args ?? {}, policy;
        if (req2.action === "navigate" && (policy = this.wirePolicy(), args.url !== void 0)) {
          let v10 = checkNavigationUrl(args.url, policy);
          if (!v10.ok) return fail4("url_blocked", `URL refused (${v10.reason})`);
          args = { ...args, url: v10.url };
          let scope = grantScopeOf(v10.url);
          scope && !tab.scopes.includes(scope) && (tab.scopes = [...tab.scopes, scope].slice(-MAX_SCOPES_PER_TAB));
        }
        let timeoutMs = clamp2(req2.timeoutMs ?? this.opts.defaultTimeoutMs ?? 2e4, 1e3, 12e4);
        return new Promise((resolve10) => {
          let timer = setTimeout(() => {
            let p = live.pending.get(req2.commandId);
            live.pending.delete(req2.commandId), resolve10(fail4("timeout", "the browser did not answer in time; the action was not retried", p?.acked ?? !1));
          }, timeoutMs);
          live.pending.set(req2.commandId, { resolve: resolve10, timer, acked: !1, action: req2.action }), this.sendLive(live, {
            t: "cmd",
            commandId: req2.commandId,
            action: req2.action,
            tabId: tab.tabId,
            args,
            timeoutMs,
            ...policy ? { policy } : {}
          }) || (clearTimeout(timer), live.pending.delete(req2.commandId), resolve10(fail4("extension_disconnected", `${client.label} disconnected`, !1)));
        });
      }
      resolveTab(handle) {
        let parsed = handle ? parseHandle(handle) : null;
        if (!parsed) return { ok: !1, code: "tab_not_found", message: "unknown tab id; call list_tabs" };
        let client = this.opts.store.clients().find((c10) => c10.label === parsed.label);
        if (!client) return { ok: !1, code: this.ended.get(handle) ?? "tab_not_found", message: "unknown tab id; call list_tabs" };
        let live = this.live.get(client.clientId);
        if (!live) return { ok: !1, code: "extension_disconnected", message: `${client.label} is not connected` };
        let tab = live.tabs.get(parsed.tabId);
        if (!tab) {
          let why = this.ended.get(handle) ?? "tab_not_granted";
          return { ok: !1, code: why, message: failureText(why) };
        }
        return { ok: !0, client, live, tab };
      }
      // ---------------------------------------------------------------- connection handling
      onUpgrade(req2, socket, head2) {
        let reject3 = (kind, status2) => {
          this.rejected[kind]++, this.log(`browser extension: refused connection (${kind})`), rejectUpgrade(socket, status2);
        };
        if (this.rateLimited()) return reject3("rate_limited", 429);
        let addr = socket.remoteAddress ?? "";
        if (addr !== "127.0.0.1" && addr !== "::ffff:127.0.0.1" || req2.headers.host !== `127.0.0.1:${this.listenPort}`) return reject3("host", 403);
        let origin = req2.headers.origin;
        if (typeof origin != "string" || !this.allowedOrigins.has(origin)) return reject3("origin", 403);
        if ((req2.url ?? "") !== BRIDGE_PATH) return reject3("path", 404);
        if (validUpgradeHeaders(req2)) return reject3("headers", 400);
        if (this.handshakes >= MAX_HANDSHAKES || this.live.size >= MAX_LIVE + 2) return reject3("rate_limited", 503);
        let peer = completeUpgrade(req2, socket, head2, { maxMessageBytes: 4 * 1024 * 1024 });
        this.sockets.add(peer), this.handshakes++;
        let nonce = randomToken(32), state2 = "handshake", deny2 = (code, message, mac3) => {
          if (state2 !== "handshake") return;
          state2 = "done", this.handshakes--, clearTimeout(timer);
          let kind = code === "bad_request" ? "missing_credentials" : code;
          this.rejected[kind]++, this.noteFailure(), this.log(`browser extension: refused handshake (${code})`), this.sendTo(peer, { t: "denied", code, message, ...mac3 ? { mac: mac3 } : {} }), peer.close(4401, code), this.changed();
        }, timer = setTimeout(() => deny2("missing_credentials", "no credentials"), this.opts.handshakeTimeoutMs ?? 5e3);
        peer.on("close", () => {
          this.sockets.delete(peer), state2 === "handshake" && (state2 = "done", this.handshakes--, clearTimeout(timer));
        }), peer.on("message", (text9) => {
          if (state2 === "live" || state2 !== "handshake") return;
          let msg = parseJson6(text9);
          if (!msg || msg.t !== "auth" && msg.t !== "pair") return deny2("missing_credentials", "expected auth or pair");
          if (msg.v !== 1 || !isB64urlToken(msg.cnonce, 32, 64) || !isB64urlToken(msg.mac, 40, 64)) return deny2("missing_credentials", "malformed credentials");
          let browser = parseBrowser(msg.browser), extVersion = typeof msg.extVersion == "string" ? msg.extVersion.slice(0, 40) : "";
          if (msg.t === "auth") {
            let clientId2 = typeof msg.clientId == "string" ? msg.clientId : "", client2 = this.opts.store.get(clientId2);
            if (!client2) {
              let proof = this.opts.store.revokedProof(clientId2, this.now());
              return deny2("not_paired", "this browser is not paired with the workbench", proof ? hmac(proof, MAC_LABELS.denied, nonce, String(msg.cnonce), clientId2) : void 0);
            }
            if (!macEquals(String(msg.mac), hmac(client2.key, MAC_LABELS.auth, nonce, String(msg.cnonce), clientId2))) return deny2("bad_credentials", "credentials do not match");
            state2 = "live", this.handshakes--, clearTimeout(timer), this.opts.store.touch(clientId2, this.now(), { browserVersion: browser.version, extVersion }), this.sendTo(peer, { t: "welcome", v: 1, clientId: clientId2, label: client2.label, mac: hmac(client2.key, MAC_LABELS.welcome, nonce, String(msg.cnonce), clientId2) }), this.goLive(this.opts.store.get(clientId2), peer, deriveSessionKey(client2.key, nonce, String(msg.cnonce), clientId2));
            return;
          }
          this.pruneOffers();
          let offer = typeof msg.offerId == "string" ? this.offers.get(msg.offerId) : void 0;
          if (!offer) return deny2("offer_invalid", "pairing code expired or already used");
          if (!macEquals(String(msg.mac), hmac(offer.secret, MAC_LABELS.pair, nonce, String(msg.cnonce), offer.offerId)))
            return ++offer.failures >= 3 && this.offers.delete(offer.offerId), deny2("bad_credentials", "pairing code does not match");
          this.offers.delete(offer.offerId);
          let clientId = newUuid(), key = derivePairedKey(offer.secret, nonce, String(msg.cnonce), clientId), client = this.opts.store.add({ clientId, brand: browser.brand, browserVersion: browser.version, extVersion, key }, this.now());
          state2 = "live", this.handshakes--, clearTimeout(timer), this.log(`browser extension: paired ${client.label}`), this.sendTo(peer, {
            t: "paired",
            v: 1,
            clientId,
            label: client.label,
            bridgeId: this.opts.store.bridgeId,
            mac: hmac(key, MAC_LABELS.welcome, nonce, String(msg.cnonce), clientId)
          }), this.goLive(client, peer, deriveSessionKey(key, nonce, String(msg.cnonce), clientId));
        }), this.sendTo(peer, { t: "hello", v: 1, nonce, bridgeId: this.opts.store.bridgeId });
      }
      goLive(client, peer, sessionKey) {
        let old = this.live.get(client.clientId);
        old && this.dropLive(old, "replaced by a newer connection");
        let live = { client, peer, tabs: /* @__PURE__ */ new Map(), pending: /* @__PURE__ */ new Map(), lastMessageAt: this.now(), sessionKey, sendSeq: 0, recvSeq: 0 };
        this.live.set(client.clientId, live), peer.on("message", (text9) => this.onLiveMessage(live, text9)), peer.on("close", () => {
          this.live.get(client.clientId) === live && this.dropLive(live, "connection closed");
        }), this.changed();
      }
      onLiveMessage(live, text9) {
        if (this.live.get(live.client.clientId) !== live) return;
        let outer = parseJson6(text9), seq = live.recvSeq + 1, inner = outer && outer.t === "sealed" && outer.seq === seq ? openFrame(live.sessionKey, "e2b", seq, outer.ct) : null;
        if (inner === null) {
          this.rejected.frame++, this.log(`browser extension: unauthenticated frame from ${live.client.label}; connection closed`), this.dropLive(live, "unauthenticated frame");
          return;
        }
        live.recvSeq = seq, live.lastMessageAt = this.now();
        let msg = parseJson6(inner);
        if (msg)
          switch (msg.t) {
            case "ping":
              this.sendLive(live, { t: "pong", ts: Number(msg.ts) || 0 });
              return;
            case "state": {
              let next = /* @__PURE__ */ new Map();
              for (let raw2 of Array.isArray(msg.tabs) ? msg.tabs.slice(0, MAX_TABS_PER_CLIENT) : []) {
                let tab = parseTab(raw2);
                tab && next.set(tab.tabId, { ...tab, scopes: tab.scopes ?? [] });
              }
              for (let id of live.tabs.keys()) next.has(id) || this.endTab(live.client.label, id, this.ended.get(handleOf(live.client.label, id)) ?? "tab_revoked");
              for (let id of next.keys()) this.ended.delete(handleOf(live.client.label, id));
              live.tabs = next, this.changed();
              return;
            }
            case "event": {
              if (msg.kind === "tab.granted" || msg.kind === "tab.updated") {
                let tab = parseTab(msg.tab);
                if (!tab) return;
                let prev = live.tabs.get(tab.tabId);
                if (msg.kind === "tab.updated" && !prev || live.tabs.size >= MAX_TABS_PER_CLIENT && !prev) return;
                let scopes = msg.kind === "tab.granted" ? tab.scopes?.length ? tab.scopes : [grantScopeOf(tab.url)].filter((x2) => !!x2) : [.../* @__PURE__ */ new Set([...prev?.scopes ?? [], ...tab.scopes ?? []])].slice(-MAX_SCOPES_PER_TAB);
                live.tabs.set(tab.tabId, { ...tab, scopes }), this.ended.delete(handleOf(live.client.label, tab.tabId)), this.changed();
              } else if (msg.kind === "tab.revoked") {
                let tabId = Number(msg.tabId);
                if (!Number.isInteger(tabId)) return;
                live.tabs.delete(tabId);
                let reason = msg.reason;
                this.endTab(live.client.label, tabId, reason === "tab_closed" ? "tab_closed" : reason === "unpaired" ? "browser_unpaired" : "tab_revoked"), this.changed();
              }
              return;
            }
            case "ack": {
              let p = live.pending.get(String(msg.commandId));
              p && (p.acked = !0);
              return;
            }
            case "result": {
              let id = String(msg.commandId), p = live.pending.get(id);
              if (!p) {
                this.log("browser extension: late or unknown result ignored");
                return;
              }
              if (live.pending.delete(id), clearTimeout(p.timer), msg.ok === !0) p.resolve({ ok: !0, data: msg.data ?? null, ...msg.duplicate ? { duplicate: !0 } : {} });
              else {
                let code = typeof msg.code == "string" && BRIDGE_FAILURE_SET.has(msg.code) ? msg.code : "internal";
                p.resolve({ ok: !1, code, message: String(msg.message ?? failureText(code)).slice(0, 500), delivered: !0, ...msg.duplicate ? { duplicate: !0 } : {} });
              }
              return;
            }
            case "unpair": {
              let client = live.client;
              for (let tab of live.tabs.values()) this.endTab(client.label, tab.tabId, "browser_unpaired");
              this.dropLive(live, "unpaired by the browser"), this.opts.store.remove(client.clientId, this.now()), this.log(`browser extension: ${client.label} unpaired itself`), this.changed(), this.reconcile();
              return;
            }
            default:
              return;
          }
      }
      dropLive(live, why) {
        this.live.get(live.client.clientId) === live && this.live.delete(live.client.clientId);
        for (let [id, p] of live.pending)
          clearTimeout(p.timer), p.resolve(fail4("extension_disconnected", `${live.client.label} disconnected (${why}); the action was not retried`, p.acked)), live.pending.delete(id);
        live.peer.isOpen && live.peer.close(4e3, why.slice(0, 60)), this.changed();
      }
      checkIdle() {
        let limit = this.opts.idleTimeoutMs ?? 75e3, now5 = this.now();
        for (let live of [...this.live.values()]) now5 - live.lastMessageAt > limit && this.dropLive(live, "idle");
        let before2 = this.offers.size;
        this.pruneOffers(), this.offers.size !== before2 && (this.changed(), this.reconcile());
      }
      endTab(label, tabId, code) {
        for (this.ended.set(handleOf(label, tabId), code); this.ended.size > ENDED_CACHE; ) this.ended.delete(this.ended.keys().next().value);
      }
      pruneOffers() {
        let now5 = this.now();
        for (let [id, o] of this.offers) o.expiresAt <= now5 && this.offers.delete(id);
      }
      noteFailure() {
        let now5 = this.now();
        this.failures.push(now5), this.failures = this.failures.filter((t2) => now5 - t2 < FAILURE_WINDOW_MS);
      }
      rateLimited() {
        let now5 = this.now();
        return this.failures = this.failures.filter((t2) => now5 - t2 < FAILURE_WINDOW_MS), this.failures.length >= FAILURE_LIMIT;
      }
      /** Handshake messages only (plain JSON). */
      sendTo(peer, msg) {
        try {
          return peer.send(JSON.stringify(msg));
        } catch {
          return !1;
        }
      }
      /** Live messages: sealed with the session key and the next sequence number (S-42). */
      sendLive(live, msg) {
        if (!live.peer.isOpen) return !1;
        try {
          let seq = ++live.sendSeq;
          return live.peer.send(JSON.stringify({ t: "sealed", seq, ct: sealFrame(live.sessionKey, "b2e", seq, JSON.stringify(msg)) }));
        } catch {
          return !1;
        }
      }
      toBridgeTab(client, t2) {
        return { handle: handleOf(client.label, t2.tabId), browser: client.label, tabId: t2.tabId, title: t2.title, url: t2.url, grantedAt: t2.grantedAt, suspended: isSuspended(t2) };
      }
      changed() {
        this.emit("change");
      }
    }, BRIDGE_FAILURE_SET = new Set(BRIDGE_FAILURE_CODES);

export { BRIDGE_FAILURE_SET, ENDED_CACHE, ExtensionBridge, FAILURE_LIMIT, FAILURE_WINDOW_MS, MAX_HANDSHAKES, MAX_LIVE, MAX_OFFERS, MAX_SCOPES_PER_TAB, MAX_TABS_PER_CLIENT, RESULT_CACHE, clamp2, fail4, failureText, handleOf, isSuspended, parseBrowser, parseHandle, parseJson6, parseTab };
