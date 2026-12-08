// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_HOST } from "../contracts/site-urls";

import { lookup } from "node:dns/promises";
import http3 from "node:http";
import https2 from "node:https";
import net5 from "node:net";
import tls from "node:tls";
function classifyNetworkFailure(error48, stage) {
  let code = String(error48?.code ?? "");
  return ["ENOTFOUND", "EAI_AGAIN", "EAI_FAIL", "ENODATA"].includes(code) ? { failure: "dns", code } : code === "ETIMEDOUT" || code === "ABORT_ERR" ? { failure: "timeout", code } : /CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO_VERIFY|DEPTH_ZERO/.test(code) ? { failure: "tls", code: code.slice(0, 80) } : stage === "proxy" ? { failure: "proxy", code: "PROXY_CONNECT_FAILED" } : ["ECONNREFUSED", "ECONNRESET", "EHOSTUNREACH", "ENETUNREACH"].includes(code) ? { failure: "tcp", code } : { failure: stage === "tls" ? "tls" : "http", code: "PROBE_FAILED" };
}
function profileProxy(profile) {
  if (!profile.proxyUrl) return null;
  let proxy = new URL(profile.proxyUrl);
  if (!["http:", "https:"].includes(proxy.protocol) || !proxy.hostname || proxy.hash || proxy.search || proxy.pathname !== "/")
    throw new Error("Unsupported diagnostic proxy");
  return decodeURIComponent(proxy.username), decodeURIComponent(proxy.password), proxy;
}
async function probeDiagnosticTarget(target, profile, timeoutMs) {
  let started = Date.now(), result2 = { host: target.host, purpose: target.purpose, dns: "not_checked", tls: "not_checked", httpStatus: null, reachable: !1, failure: null, code: null, latencyMs: 0 }, proxy;
  try {
    proxy = profileProxy(profile), tls.createSecureContext({ ca: profile.ca, cert: profile.clientCertificate?.cert, key: profile.clientCertificate?.key, passphrase: profile.clientCertificate?.passphrase });
  } catch {
    return { ...result2, failure: "configuration", code: "INVALID_NETWORK_PROFILE", latencyMs: Date.now() - started };
  }
  return new Promise((resolve10) => {
    let settled = !1, stage = proxy ? "proxy" : "dns", socket, request, finish = (error48) => {
      settled || (settled = !0, clearTimeout(timer), request?.destroy(), socket?.destroy(), error48 && (Object.assign(result2, classifyNetworkFailure(error48, stage)), result2.failure === "dns" && (result2.dns = "failed"), result2.failure === "tls" && (result2.tls = "failed")), result2.latencyMs = Date.now() - started, resolve10(result2));
    }, timer = setTimeout(() => finish({ code: "ETIMEDOUT" }), timeoutMs), secure = (transport) => {
      if (settled) {
        transport.destroy();
        return;
      }
      stage = "tls";
      let secureSocket = tls.connect({
        socket: transport,
        servername: target.host,
        rejectUnauthorized: !0,
        ca: profile.ca,
        cert: profile.clientCertificate?.cert,
        key: profile.clientCertificate?.key,
        passphrase: profile.clientCertificate?.passphrase,
        ALPNProtocols: ["http/1.1"]
      });
      socket = secureSocket, secureSocket.once("error", finish), secureSocket.once("end", () => {
        settled || finish({ code: "EPROTO" });
      }), secureSocket.once("secureConnect", () => {
        result2.tls = "ok", stage = "http";
        let header5 = "";
        secureSocket.on("data", (bytes) => {
          if (settled) return;
          if (header5 += bytes.toString("latin1"), header5.length > 16384) {
            finish({ code: "EPROTO" });
            return;
          }
          if (!header5.includes(`\r
`)) return;
          let status2 = /^HTTP\/1\.[01] (\d{3})(?: |\r)/.exec(header5);
          if (!status2) {
            finish({ code: "EPROTO" });
            return;
          }
          if (result2.httpStatus = Number(status2[1]), result2.httpStatus < 200 || result2.httpStatus > 599) {
            finish({ code: "EPROTO" });
            return;
          }
          result2.reachable = !0, result2.httpStatus >= 400 && ![401, 404, 405].includes(result2.httpStatus) && (result2.failure = "http", result2.code = `HTTP_${result2.httpStatus}`), finish();
        }), secureSocket.write(`HEAD ${target.path} HTTP/1.1\r
Host: ${target.host}\r
Connection: close\r
Accept: application/json\r
\r
`);
      });
    };
    if (proxy) {
      result2.dns = "via_proxy";
      let headers = { host: `${target.host}:443` };
      (proxy.username || proxy.password) && (headers["proxy-authorization"] = `Basic ${Buffer.from(`${decodeURIComponent(proxy.username)}:${decodeURIComponent(proxy.password)}`).toString("base64")}`), request = (proxy.protocol === "https:" ? https2 : http3).request({
        hostname: proxy.hostname,
        port: proxy.port || (proxy.protocol === "https:" ? 443 : 80),
        method: "CONNECT",
        path: `${target.host}:443`,
        headers,
        agent: !1,
        ...proxy.protocol === "https:" ? { ca: profile.ca, rejectUnauthorized: !0 } : {}
      }), request.once("error", finish), request.once("response", (response) => {
        response.destroy(), finish({ code: "EPROTO" });
      }), request.once("connect", (response, tunnel, head2) => {
        if (socket = tunnel, tunnel.on("error", finish), response.statusCode !== 200 || head2.length) {
          result2.httpStatus = response.statusCode ?? null, result2.failure = "proxy", result2.code = response.statusCode === 407 ? "PROXY_AUTH_REQUIRED" : "PROXY_CONNECT_FAILED", finish();
          return;
        }
        secure(tunnel);
      }), request.end();
    } else
      lookup(target.host).then((address) => {
        if (settled) return;
        result2.dns = "ok", stage = "tcp";
        let connection = net5.connect({ host: address.address, family: address.family, port: 443 });
        socket = connection, connection.once("error", finish), connection.once("connect", () => secure(connection));
      }, finish);
  });
}
function createSupportNetworkDiagnostics(options4) {
  return async () => {
    let mode = await options4.currentMode(), profile = await options4.profile();
    if (!Object.hasOwn(DIAGNOSTIC_TARGETS, mode)) throw new Error("Invalid authentication mode");
    let proxy = null, invalidProxy = !1;
    try {
      proxy = profileProxy(profile);
    } catch {
      invalidProxy = !0;
    }
    let timeout = Math.max(250, Math.min(options4.timeoutMs ?? 8e3, 15e3)), targets = await Promise.all(DIAGNOSTIC_TARGETS[mode].map((target) => invalidProxy ? Promise.resolve({ host: target.host, purpose: target.purpose, dns: "not_checked", tls: "not_checked", httpStatus: null, reachable: !1, failure: "configuration", code: "INVALID_NETWORK_PROFILE", latencyMs: 0 }) : (options4.probe ?? probeDiagnosticTarget)(target, profile, timeout)));
    return {
      v: 1,
      mode,
      checkedAt: new Date((options4.now ?? Date.now)()).toISOString(),
      needsOverseasNetwork: mode !== "fluxgate",
      proxy: { configured: !!profile.proxyUrl, protocol: proxy ? proxy.protocol : null, credentialsExposed: !1, inheritedEnvironment: !1 },
      ca: { source: profile.ca ? "custom" : "system", verificationRequired: !0 },
      mtls: { supported: !0, configured: !!profile.clientCertificate, engineParity: profile.engineParity },
      engineParity: profile.engineParity,
      targets,
      modelCredentialsSent: !1,
      followsRedirects: !1
    };
  };
}
let DIAGNOSTIC_TARGETS;

    DIAGNOSTIC_TARGETS = {
      fluxgate: [{ host: FLUXGATE_SITE_HOST, path: "/api/v1/settings/public", purpose: "gateway" }],
      anthropic_key: [{ host: "api.anthropic.com", path: "/v1/models", purpose: "model" }],
      official: [
        { host: "api.anthropic.com", path: "/v1/models", purpose: "model" },
        { host: "claude.ai", path: "/", purpose: "sign_in" },
        { host: "console.anthropic.com", path: "/", purpose: "sign_in" }
      ]
    };

export { DIAGNOSTIC_TARGETS, classifyNetworkFailure, createSupportNetworkDiagnostics, probeDiagnosticTarget, profileProxy };
