// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function toC2Payload(p) {
  return { serverId: p.serverId, status: p.status, url: p.url, port: p.port, command: p.command, source: p.source, exitCode: p.exitCode };
}

export { toC2Payload };
