// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_ORIGIN } from "./site-urls";

let AUTH_MODES, AUTH_ENDPOINTS, TOKEN_AUDIENCES, ACTIVE_TOKEN_PURPOSES, OFFICIAL_LOGIN_METHODS;

    AUTH_MODES = ["trans", "official", "anthropic_key"], AUTH_ENDPOINTS = {
      trans: FLUXGATE_SITE_ORIGIN,
      official: null,
      anthropic_key: "https://api.anthropic.com"
    }, TOKEN_AUDIENCES = {
      model_gateway: "trans-gateway:workbench",
      remote_control: "trans-relay:remote-control",
      cloud_runner: "trans-cloud:runner",
      file_share: "trans-cloud:share",
      device_push: "trans-cloud:push"
    }, ACTIVE_TOKEN_PURPOSES = ["model_gateway"], OFFICIAL_LOGIN_METHODS = ["claudeai", "console"];

export { ACTIVE_TOKEN_PURPOSES, AUTH_ENDPOINTS, AUTH_MODES, OFFICIAL_LOGIN_METHODS, TOKEN_AUDIENCES };
