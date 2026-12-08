// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUTH_ENDPOINTS } from "../contracts/auth";
import { isProxiedAuthMode } from "./policy";

function proxiedRunnerAuth(auth, issued) {
  if (auth.mode !== issued.lease.mode) throw new Error("lease mode does not match the session sign-in");
  return {
    ...auth,
    baseUrl: issued.lease.baseUrl,
    credential: auth.mode === "fluxgate" ? { kind: "bearer", token: issued.token } : { kind: "api_key", key: issued.token }
  };
}
async function leaseEngineAuth(broker, spec) {
  if (!broker || !isProxiedAuthMode(spec.auth.mode) || spec.auth.credential.kind === "none") return { auth: spec.auth, lease: null };
  if (!broker.handles(spec.auth.mode)) return { auth: spec.auth, lease: null };
  let issued = await broker.issue({ sessionId: spec.sessionId, accountId: spec.accountId, mode: spec.auth.mode });
  try {
    return { auth: proxiedRunnerAuth(spec.auth, issued), lease: issued.lease };
  } catch (err) {
    throw issued.lease.revoke("boot_failed"), err;
  }
}
function credentialResolverFromAuth(resolver, opts = {}) {
  return async (lease) => {
    if (opts.sameAccount && !opts.sameAccount(lease)) return null;
    let auth;
    try {
      auth = await resolver.resolve(lease.mode, { accountId: lease.accountId, model: null });
    } catch (err) {
      if (NOT_READY.has(String(err?.code))) return null;
      throw err;
    }
    if (auth.mode !== lease.mode) return null;
    let baseUrl = auth.baseUrl ?? AUTH_ENDPOINTS[lease.mode];
    return baseUrl ? auth.credential.kind === "bearer" ? { baseUrl, credential: { kind: "bearer", token: auth.credential.token } } : auth.credential.kind === "api_key" ? { baseUrl, credential: { kind: "api_key", key: auth.credential.key } } : null : null;
  };
}
let NOT_READY;


    NOT_READY = /* @__PURE__ */ new Set(["AUTH_REQUIRED", "AUTH_INVALID"]);

export { NOT_READY, credentialResolverFromAuth, leaseEngineAuth, proxiedRunnerAuth };
