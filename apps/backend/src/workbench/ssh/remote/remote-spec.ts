// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { plugins } from "../../runtime";
import { leaseOf } from "./lease";
import { remoteSpecFor } from "../runner";

function remoteMcpServers2(servers) {
  if (!servers) return servers;
  let out2 = {};
  for (let [name40, value] of Object.entries(servers)) {
    let type = value?.type;
    (type === REMOTE_MCP_REF_TYPE2 || type === REMOTE_MCP_ALLOWED_TYPE2) && (out2[name40] = value);
  }
  return out2;
}
function remoteSessionSpec(spec) {
  let { envBase, plugins: plugins2, hooks: hooks2, ...shared3 } = spec, mapped = remoteSpecFor(shared3);
  if (mapped.auth.credential.kind !== "none" && !leaseOf(mapped.auth))
    throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "remote sessions need a local key proxy lease; keys are not sent to remote machines", { hint: "ssh_key_proxy_required" });
  return { ...mapped, ...mapped.mcpServers ? { mcpServers: remoteMcpServers2(mapped.mcpServers) } : {} };
}
let REMOTE_MCP_REF_TYPE2, REMOTE_MCP_ALLOWED_TYPE2;




    REMOTE_MCP_REF_TYPE2 = "fluxgate-remote-ref", REMOTE_MCP_ALLOWED_TYPE2 = "fluxgate-remote-allowed";

export { REMOTE_MCP_ALLOWED_TYPE2, REMOTE_MCP_REF_TYPE2, remoteMcpServers2, remoteSessionSpec };
