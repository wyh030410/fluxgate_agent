// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isPackagedRelease() {
  return !0;
}
function isCustomProvidersUnlocked() {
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

export { isCustomProvidersUnlocked, isPackagedRelease, isPlatformConfigSettings, isProviderLocked };
