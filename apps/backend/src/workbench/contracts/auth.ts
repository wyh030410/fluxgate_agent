// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_ORIGIN } from "./site-urls";

let AUTH_MODES, AUTH_ENDPOINTS, TOKEN_AUDIENCES, ACTIVE_TOKEN_PURPOSES, OFFICIAL_LOGIN_METHODS;

    AUTH_MODES = ["fluxgate", "official", "anthropic_key"], AUTH_ENDPOINTS = {
      fluxgate: FLUXGATE_SITE_ORIGIN,
      official: null,
      anthropic_key: "https://api.anthropic.com"
    }, TOKEN_AUDIENCES = {
      model_gateway: "fluxgate-gateway:workbench",
      remote_control: "fluxgate-relay:remote-control",
      cloud_runner: "fluxgate-cloud:runner",
      file_share: "fluxgate-cloud:share",
      device_push: "fluxgate-cloud:push"
    }, ACTIVE_TOKEN_PURPOSES = ["model_gateway"], OFFICIAL_LOGIN_METHODS = ["claudeai", "console"];

export { ACTIVE_TOKEN_PURPOSES, AUTH_ENDPOINTS, AUTH_MODES, OFFICIAL_LOGIN_METHODS, TOKEN_AUDIENCES };
