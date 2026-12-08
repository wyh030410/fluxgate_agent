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
// Fluxgate Agent is Claude-only: the only platform client kind is "studio_claude", used by
// Anthropic text rows. Platform rows of the removed kinds ("studio" image/video, "studio_openai"
// text) resolve to null, so they never get a platform key or 401 re-ensure.
function parsePlatformClientKind(settingsRaw, serviceType, provider2) {
  if (!settingsRaw) return null;
  try {
    let parsed = JSON.parse(settingsRaw);
    if (!parsed || typeof parsed != "object" || parsed.platform !== !0) return null;
    if (serviceType !== "text" || (provider2 || "").toLowerCase() !== "anthropic") return null;
    return parsed.client_kind == null || parsed.client_kind === PLATFORM_CLIENT_KIND ? PLATFORM_CLIENT_KIND : null;
  } catch {
    return null;
  }
}
let PLATFORM_CLIENT_KIND, VALID_CLIENT_KINDS;

    PLATFORM_CLIENT_KIND = "studio_claude";
    VALID_CLIENT_KINDS = /* @__PURE__ */ new Set([PLATFORM_CLIENT_KIND]);

export { PLATFORM_CLIENT_KIND, VALID_CLIENT_KINDS, isCustomProvidersUnlocked, isLocalGatewayUrlAllowed, isPackagedRelease, isPlatformConfigSettings, isProviderLocked, parsePlatformClientKind, resolveGatewayBaseUrl };
