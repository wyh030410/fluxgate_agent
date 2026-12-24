// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function helperSupports(hello, feature) {
  return Array.isArray(hello?.features) && hello.features.includes(feature);
}
function remoteHostCommand(clientId) {
  if (!/^[0-9a-f]{16}$/.test(clientId)) throw new Error("invalid client id");
  return `"$HOME/.fluxgate/remote/bin/fluxgate-remote-host" --stdio --client ${clientId}`;
}
let HELPER_VERSION, OUTPUT_BUFFER_BYTES, LONG_ABSENCE_MS;

    HELPER_VERSION = "1.2.5";
    OUTPUT_BUFFER_BYTES = 16 * 1024 * 1024, LONG_ABSENCE_MS = 720 * 60 * 60 * 1e3;

export { HELPER_VERSION, LONG_ABSENCE_MS, OUTPUT_BUFFER_BYTES, helperSupports, remoteHostCommand };
