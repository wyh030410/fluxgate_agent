// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isVersionBlocked } from "../contracts/policy";
import { buildPolicyDiagnostic, evaluatePolicySources } from "./evaluator";
import { readPolicySources } from "./reader";

function toExtendedPolicy(result2, log2) {
  for (let w of result2.warnings) log2(w);
  if (result2.noPolicy) return null;
  let e10 = result2.effective, policy = {};
  e10["permissions.defaultMode"] !== void 0 && (policy.defaultMode = e10["permissions.defaultMode"].value);
  {
    let disabled = [];
    e10["permissions.disableBypassPermissionsMode"]?.value === !0 && disabled.push("bypassPermissions"), e10["permissions.disableAutoMode"]?.value === !0 && disabled.push("auto"), disabled.length > 0 && (policy.disabledModes = disabled);
  }
  if (e10.availableModels !== void 0 && (policy.availableModels = e10.availableModels.value), e10.disableSshSavedPasswords !== void 0 && (policy.disableSshSavedPasswords = e10.disableSshSavedPasswords.value), e10.sshFolderAllowlist !== void 0 && (policy.sshFolderAllowlist = e10.sshFolderAllowlist.value), e10.allowManagedPermissionRulesOnly !== void 0 && (policy.allowManagedPermissionRulesOnly = e10.allowManagedPermissionRulesOnly.value), e10.allowManagedHooksOnly !== void 0 && (policy.allowManagedHooksOnly = e10.allowManagedHooksOnly.value), e10.strictPluginOnlyCustomization !== void 0) {
    let restriction = e10.strictPluginOnlyCustomization.value;
    policy.strictPluginOnlyCustomization = restriction === !0, Array.isArray(restriction) && (policy.strictPluginCategories = restriction);
  }
  if (e10.disableAllHooks !== void 0 && (policy.disableAllHooks = e10.disableAllHooks.value), e10.browserAllowList !== void 0 && (policy.browserAllowList = e10.browserAllowList.value), e10.browserBlockList !== void 0 && (policy.browserBlockList = e10.browserBlockList.value), e10.browserExternalPageTools !== void 0) {
    let v10 = e10.browserExternalPageTools.value;
    (v10 === "disabled" || v10 === "allowed") && (policy.browserExternalPageTools = v10);
  }
  return e10.disableBrowserExternalNavigation !== void 0 && (policy.disableBrowserExternalNavigation = e10.disableBrowserExternalNavigation.value), e10.disableRemotePreviewScripts !== void 0 && (policy.disableRemotePreviewScripts = e10.disableRemotePreviewScripts.value), e10.disableSideload !== void 0 && (policy.disableSideload = e10.disableSideload.value), e10.managedPlugins !== void 0 && (policy.managedPlugins = e10.managedPlugins.value), e10.managedMcpServers !== void 0 && (policy.managedMcpServers = e10.managedMcpServers.value), e10.disableDesktopLocalSessions !== void 0 && (policy.disableDesktopLocalSessions = e10.disableDesktopLocalSessions.value), e10.requiredMaximumVersion !== void 0 && (policy.requiredMaximumVersion = e10.requiredMaximumVersion.value), e10.otelEnabled !== void 0 && (policy.otelEnabled = e10.otelEnabled.value), e10.otelEndpoint !== void 0 && (policy.otelEndpoint = e10.otelEndpoint.value), e10.disableDesktopCodeMode !== void 0 && (policy.disableDesktopCodeMode = e10.disableDesktopCodeMode.value), Object.keys(policy).length === 0 ? null : policy;
}
function createManagedPolicyProvider(opts = {}) {
  let log2 = opts.log ?? ((msg) => console.warn("[workbench-policy]", msg)), engineVersion = opts.engineVersion;
  return (_accountId) => {
    let entries = readPolicySources(opts), result2 = evaluatePolicySources(entries), policy = toExtendedPolicy(result2, log2);
    if (result2.effective.requiredMaximumVersion?.failClosed)
      throw Object.assign(new Error(
        "The organization's requiredMaximumVersion policy value is not a valid X.Y.Z version, so sessions are blocked. Ask your administrator to correct the policy."
      ), { code: "ENGINE_VERSION_BLOCKED" });
    if (policy?.requiredMaximumVersion && engineVersion && isVersionBlocked(engineVersion, policy.requiredMaximumVersion))
      throw Object.assign(new Error(
        `Engine version ${engineVersion} is newer than the organization's maximum allowed version ${policy.requiredMaximumVersion}. Ask your administrator to update the requiredMaximumVersion policy or deploy a compatible version.`
      ), { code: "ENGINE_VERSION_BLOCKED" });
    return policy;
  };
}
function createPolicyDiagnosticsFn(opts = {}) {
  return () => {
    let entries = readPolicySources(opts);
    return buildPolicyDiagnostic(entries);
  };
}

export { createManagedPolicyProvider, createPolicyDiagnosticsFn, toExtendedPolicy };
