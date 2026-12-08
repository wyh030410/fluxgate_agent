// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var FLUXGATE_SITE_ORIGIN = (process.env.FLUXGATE_SITE_ORIGIN?.trim() || "https://fluxgate.tech").replace(/\/+$/, "");
var FLUXGATE_SITE_HOST = new URL(FLUXGATE_SITE_ORIGIN).hostname;

export { FLUXGATE_SITE_HOST, FLUXGATE_SITE_ORIGIN };
