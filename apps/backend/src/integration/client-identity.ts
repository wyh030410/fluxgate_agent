// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function getStudioVersion() {
  return process.env.FLUXGATE_STUDIO_VERSION?.trim() || DEFAULT_STUDIO_VERSION;
}
function getStudioOsLabel(platform2 = process.platform) {
  return platform2 === "darwin" ? "macos" : platform2 === "linux" ? "linux" : "windows";
}
function getStudioClientHeaderValue() {
  return `fluxgate-agent/${getStudioVersion()}`;
}
function getStudioUserAgent() {
  return `FluxgateAgent/${getStudioVersion()} (${process.platform}; ${process.arch})`;
}
function getStudioClientHeaders() {
  return {
    "X-Fluxgate-Client": getStudioClientHeaderValue(),
    "User-Agent": getStudioUserAgent()
  };
}
let DEFAULT_STUDIO_VERSION;

    DEFAULT_STUDIO_VERSION = "0.5.1";

export { DEFAULT_STUDIO_VERSION, getStudioClientHeaderValue, getStudioClientHeaders, getStudioOsLabel, getStudioUserAgent, getStudioVersion };
