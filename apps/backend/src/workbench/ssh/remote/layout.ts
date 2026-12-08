// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function runDirFor(clientId) {
  return `${REMOTE_ROOT}/run/${clientId}`;
}
function layoutDescription(clientId) {
  return [
    ...REMOTE_LAYOUT.map((e10) => ({ id: e10.id, path: e10.id === "run" ? runDirFor(clientId) : e10.path })),
    { id: "socket", path: `${runDirFor(clientId)}/${SOCKET_NAME}` },
    { id: "log", path: `${runDirFor(clientId)}/${LOG_NAME}` }
  ];
}
let REMOTE_ROOT, REMOTE_LAYOUT, SOCKET_NAME, LOG_NAME, LOG_OLD_NAME;

    REMOTE_ROOT = "~/.fluxgate/remote", REMOTE_LAYOUT = [
      { id: "bin", path: `${REMOTE_ROOT}/bin`, mode: 448 },
      { id: "helper", path: `${REMOTE_ROOT}/helper`, mode: 448 },
      { id: "engine", path: `${REMOTE_ROOT}/engine`, mode: 448 },
      { id: "runtime", path: `${REMOTE_ROOT}/runtime`, mode: 448 },
      { id: "run", path: `${REMOTE_ROOT}/run`, mode: 448 },
      { id: "config", path: `${REMOTE_ROOT}/config`, mode: 448 },
      { id: "plugins", path: `${REMOTE_ROOT}/plugins`, mode: 448 },
      { id: "uploads", path: `${REMOTE_ROOT}/uploads`, mode: 448 }
    ], SOCKET_NAME = "rpc.sock", LOG_NAME = "fluxgate-remote-host.log", LOG_OLD_NAME = "fluxgate-remote-host.log.old";

export { LOG_NAME, LOG_OLD_NAME, REMOTE_LAYOUT, REMOTE_ROOT, SOCKET_NAME, layoutDescription, runDirFor };
