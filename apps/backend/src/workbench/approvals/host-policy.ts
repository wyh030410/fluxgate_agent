// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function bypassNeedsHostConfirmation(_engineSettings) {
  return !0;
}
let HOST_OVERRIDDEN_ENGINE_SETTINGS, HOST_OVERRIDDEN_ENGINE_SETTING_KEYS;

    HOST_OVERRIDDEN_ENGINE_SETTINGS = {
      askUserQuestionTimeout: "Questions from the model stay open until the user answers (PERM-13).",
      showClearContextOnPlanAccept: "Plan approval never offers a clear-context option (POLICY-10).",
      skipDangerousModePermissionPrompt: "Bypass permissions mode always needs the host confirmation (POLICY-10)."
    }, HOST_OVERRIDDEN_ENGINE_SETTING_KEYS = Object.keys(HOST_OVERRIDDEN_ENGINE_SETTINGS);

export { HOST_OVERRIDDEN_ENGINE_SETTINGS, HOST_OVERRIDDEN_ENGINE_SETTING_KEYS, bypassNeedsHostConfirmation };
