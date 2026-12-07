// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { resolveSshConfig } from "../ssh-config";

async function policyHostsFor(runG, endpoint) {
  let out2 = [{ hostname: endpoint.hostname, role: "target" }];
  for (let j10 of endpoint.jumps) {
    let hostname3 = j10.hostname ?? null;
    if (!hostname3)
      try {
        hostname3 = (await resolveSshConfig(runG, { sshHost: j10.user ? `${j10.user}@${j10.host}` : j10.host, port: j10.port, identityFile: null })).hostname || null;
      } catch {
        hostname3 = null;
      }
    j10.hostname = hostname3, out2.push({ hostname: hostname3 ?? j10.host, role: "jump" });
  }
  return out2;
}

export { policyHostsFor };
