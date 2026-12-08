// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUTH_ENDPOINTS } from "../contracts/auth";
import { assertModelEndpoint } from "../env";

function classify(err) {
  let text9 = `${err?.name ?? ""} ${err?.message ?? ""} ${String(err?.cause?.code ?? "")}`;
  return /TimeoutError|aborted|ETIMEDOUT/i.test(text9) ? "timeout" : /ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(text9) ? "dns" : /ECONNREFUSED/i.test(text9) ? "refused" : /ECONNRESET|socket hang up/i.test(text9) ? "reset" : /certificate|SSL|TLS|CERT_/i.test(text9) ? "tls" : "other";
}
let PROBE_PATH, NetworkChecker;


    PROBE_PATH = {
      fluxgate: "/api/v1/settings/public",
      official: "/v1/models",
      anthropic_key: "/v1/models"
    };
    NetworkChecker = class {
      opts;
      constructor(opts = {}) {
        this.opts = opts;
      }
      targetFor(mode) {
        if (mode === "fluxgate") {
          let origin = (this.opts.fluxgateOrigin?.() ?? AUTH_ENDPOINTS.fluxgate).replace(/\/+$/, "");
          return assertModelEndpoint("fluxgate", origin, { packaged: this.opts.packaged }), origin;
        }
        return this.opts.anthropicTestOrigin ? (assertModelEndpoint("anthropic_key", this.opts.anthropicTestOrigin, { packaged: this.opts.packaged }), new URL(this.opts.anthropicTestOrigin).origin) : AUTH_ENDPOINTS.anthropic_key;
      }
      async check(mode) {
        let target = this.targetFor(mode), needsOverseasNetwork = mode !== "fluxgate", started = Date.now();
        try {
          let res = await (this.opts.fetch ?? fetch)(`${target}${PROBE_PATH[mode]}`, {
            method: "GET",
            headers: { accept: "application/json" },
            redirect: "manual",
            signal: AbortSignal.timeout(this.opts.timeoutMs ?? 8e3)
          });
          return await res.body?.cancel().catch(() => {
          }), { mode, target, reachable: !0, httpStatus: res.status, latencyMs: Date.now() - started, error: null, needsOverseasNetwork };
        } catch (err) {
          return { mode, target, reachable: !1, httpStatus: null, latencyMs: null, error: classify(err), needsOverseasNetwork };
        }
      }
    };

export { NetworkChecker, PROBE_PATH, classify };
