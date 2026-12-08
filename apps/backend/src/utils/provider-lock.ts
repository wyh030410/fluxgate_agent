// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_ORIGIN } from "../workbench/contracts/site-urls";

function isPackagedRelease() {
  return !0;
}
function isCustomProvidersUnlocked() {
  return !1;
}
function resolveGatewayBaseUrl(defaultGateway = FLUXGATE_SITE_ORIGIN) {
  return defaultGateway;
}
function isLocalGatewayUrlAllowed() {
  return !1;
}
function isProviderLocked() {
  return !isCustomProvidersUnlocked();
}
function isPlatformConfigSettings(settingsRaw) {
  if (!settingsRaw) return !1;
  try {
    let parsed = JSON.parse(settingsRaw);
    return !!(parsed && typeof parsed == "object" && parsed.platform === !0);
  } catch {
    return !1;
  }
}
function parsePlatformClientKind(settingsRaw, serviceType, provider2) {
  if (!settingsRaw) return null;
  try {
    let parsed = JSON.parse(settingsRaw);
    return !parsed || typeof parsed != "object" || parsed.platform !== !0 ? null : typeof parsed.client_kind == "string" && VALID_CLIENT_KINDS.has(parsed.client_kind) ? parsed.client_kind : serviceType === "image" || serviceType === "video" || provider2 === "fluxgate" ? "studio" : serviceType === "text" ? (provider2 || "").toLowerCase() === "anthropic" ? "studio_claude" : "studio_openai" : null;
  } catch {
    return null;
  }
}
let VALID_CLIENT_KINDS;

    VALID_CLIENT_KINDS = /* @__PURE__ */ new Set(["studio", "studio_claude", "studio_openai"]);

export { VALID_CLIENT_KINDS, isCustomProvidersUnlocked, isLocalGatewayUrlAllowed, isPackagedRelease, isPlatformConfigSettings, isProviderLocked, parsePlatformClientKind, resolveGatewayBaseUrl };
