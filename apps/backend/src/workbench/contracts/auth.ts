// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_ORIGIN } from "./site-urls";

let AUTH_MODES, AUTH_ENDPOINTS, OFFICIAL_LOGIN_METHODS;

    AUTH_MODES = ["fluxgate", "official", "anthropic_key"], AUTH_ENDPOINTS = {
      fluxgate: FLUXGATE_SITE_ORIGIN,
      official: null,
      anthropic_key: "https://api.anthropic.com"
    }, OFFICIAL_LOGIN_METHODS = ["claudeai", "console"];

export { AUTH_ENDPOINTS, AUTH_MODES, OFFICIAL_LOGIN_METHODS };
