// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash26, createHmac as createHmac3, randomBytes as randomBytes11 } from "node:crypto";
function resolvePairs(kind, config2, secrets) {
  let out2 = {};
  for (let p of config2[kind]) {
    if (!p.secret) {
      out2[p.key] = p.value ?? "";
      continue;
    }
    let v10 = secrets.get(`${kind}:${p.key}`);
    if (v10 === void 0) throw new Error(`secret ${kind}:${p.key} unavailable`);
    out2[p.key] = v10;
  }
  return out2;
}
function effectiveCommand(config2, install, serverArgs) {
  return install && serverArgs ? { command: install.nodePath, args: [install.binPath, ...serverArgs] } : { command: config2.command ?? "", args: [...config2.args] };
}
function buildEngineEntry(input2, serverArgs) {
  let { transport, config: config2 } = input2, timeout = config2.toolTimeoutMs ? { timeout: config2.toolTimeoutMs } : {};
  if (transport === "stdio") {
    let run3 = effectiveCommand(config2, input2.install, serverArgs);
    return {
      type: "stdio",
      command: run3.command,
      args: run3.args,
      env: { ...MCP_ENGINE_ENV_SCRUB, ...resolvePairs("env", config2, input2.secrets) },
      ...timeout
    };
  }
  let headers = resolvePairs("headers", config2, input2.secrets);
  return { type: transport, url: config2.url ?? "", ...Object.keys(headers).length > 0 ? { headers } : {}, ...timeout };
}
function canonicalJson2(value) {
  return Array.isArray(value) ? `[${value.map(canonicalJson2).join(",")}]` : value && typeof value == "object" ? `{${Object.keys(value).sort().map((k2) => `${JSON.stringify(k2)}:${canonicalJson2(value[k2])}`).join(",")}}` : JSON.stringify(value ?? null);
}
function shortHash(value) {
  return createHash26("sha256").update(canonicalJson2(value)).digest("hex").slice(0, 16);
}
let MCP_ENGINE_ENV_SCRUB, FINGERPRINT_KEY;

    MCP_ENGINE_ENV_SCRUB = Object.freeze({
      ANTHROPIC_AUTH_TOKEN: "",
      ANTHROPIC_API_KEY: "",
      ANTHROPIC_BASE_URL: ""
    });
    FINGERPRINT_KEY = randomBytes11(32);

export { FINGERPRINT_KEY, MCP_ENGINE_ENV_SCRUB, buildEngineEntry, canonicalJson2, effectiveCommand, resolvePairs, shortHash };
