// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { splitSshHost, validateSshHost } from "../connection-form";
import { isHostAllowedByList } from "./allowlist";
import { HOST_COMMAND_ID_RE, parseHostCommand, validateHostCommandSchema } from "./host-commands";
import { resolveSshConfig } from "../ssh-config";

import os17 from "node:os";
function isStrictPluginHooks(val) {
  return val === !0 ? !0 : Array.isArray(val) ? val.some((item) => typeof item == "string" && item.trim().toLowerCase() === "hooks") : !1;
}
function validateSshConfigItem(raw2, source, sourceLabel, warnings) {
  if (typeof raw2 != "object" || raw2 === null || Array.isArray(raw2))
    return warnings.push(`${sourceLabel}: sshConfigs entry must be an object \u2014 skipped`), null;
  let obj2 = raw2, id = typeof obj2.id == "string" ? obj2.id.trim() : "";
  if (!id || !HOST_COMMAND_ID_RE.test(id))
    return warnings.push(`${sourceLabel}: sshConfigs entry has invalid id "${String(obj2.id ?? "")}" \u2014 skipped`), null;
  let name40 = typeof obj2.name == "string" ? obj2.name.trim() : "";
  if (!name40 || name40.length > 200 || /[\r\n\u0000-\u001f\u007f]/.test(name40))
    return warnings.push(`${sourceLabel}: sshConfigs["${id}"] has invalid name \u2014 skipped`), null;
  let sshHost = typeof obj2.sshHost == "string" ? obj2.sshHost.trim() : "";
  if (!sshHost || validateSshHost(sshHost) !== null)
    return warnings.push(`${sourceLabel}: sshConfigs["${id}"] has invalid sshHost "${sshHost}" \u2014 skipped`), null;
  let sshPort = null;
  if (obj2.sshPort !== void 0 && obj2.sshPort !== null) {
    if (typeof obj2.sshPort != "number" || !Number.isInteger(obj2.sshPort) || obj2.sshPort < 1 || obj2.sshPort > 65535)
      return warnings.push(`${sourceLabel}: sshConfigs["${id}"] has invalid sshPort \u2014 skipped`), null;
    sshPort = obj2.sshPort;
  }
  let sshIdentityFile = null;
  if (obj2.sshIdentityFile !== void 0 && obj2.sshIdentityFile !== null) {
    if (typeof obj2.sshIdentityFile != "string")
      return warnings.push(`${sourceLabel}: sshConfigs["${id}"] has non-string sshIdentityFile \u2014 skipped`), null;
    let k2 = obj2.sshIdentityFile.trim();
    if (k2) {
      if (k2.startsWith("-") || /[\u0000-\u001f\u007f]/.test(k2) || /\.ppk$/i.test(k2))
        return warnings.push(`${sourceLabel}: sshConfigs["${id}"] has invalid sshIdentityFile \u2014 skipped`), null;
      sshIdentityFile = k2;
    }
  }
  return { id, name: name40, sshHost, sshPort, sshIdentityFile, source, sourceLabel };
}
async function evaluateTeamProvision(input2) {
  let platform2 = input2.platform ?? process.platform, nowMs = input2.nowMs ?? Date.now(), hourlyThreshold = input2.hourlyConfirmThreshold ?? 3, hasOpenSshClient = input2.hasOpenSshClient ?? !0, policyLoading = input2.policyLoading ?? !1, localUsername = input2.localUsername ?? os17.userInfo().username, policyWarnings = [], policyErrors = [], brokenUserSettingsLabel = null, managedHighSources = [], managedMachineSources = [], userSources = [];
  for (let s of input2.sources) {
    if (s.parseError || !s.raw) {
      let msg = s.errorMessage ?? `Failed to parse settings file "${s.label}"`;
      policyErrors.push({ sourceLabel: s.label, source: s.source, message: msg }), policyWarnings.push(`${s.label}: ${msg}`), s.source === "user" && (brokenUserSettingsLabel = s.label);
      continue;
    }
    if (s.source === "project" || s.source === "local") {
      for (let forbiddenKey of ["sshHostCommands", "sshConfigs", "sshHostAllowlist", "disableDesktopLocalSessions"])
        Object.hasOwn(s.raw, forbiddenKey) && policyWarnings.push(`${s.label}: "${forbiddenKey}" in ${s.source} settings is ignored by Desktop`);
      continue;
    }
    s.source === "machine-high" ? managedHighSources.push(s) : s.source === "machine" ? managedMachineSources.push(s) : s.source === "user" && userSources.push(s);
  }
  for (let u2 of userSources)
    u2.raw && (Object.hasOwn(u2.raw, "sshHostAllowlist") && policyWarnings.push(`${u2.label}: "sshHostAllowlist" is read from managed settings only; user value ignored`), Object.hasOwn(u2.raw, "disableDesktopLocalSessions") && policyWarnings.push(`${u2.label}: "disableDesktopLocalSessions" is read from managed settings only; user value ignored`));
  let hasActiveMachineHigh = managedHighSources.some((s) => s.raw && Object.keys(s.raw).length > 0), machineHighMerges = managedHighSources.some((s) => s.raw?.parentSettingsBehavior === "merge"), activeManagedSources = hasActiveMachineHigh && !machineHighMerges ? managedHighSources : [...managedHighSources, ...managedMachineSources], localDisabled = !1, localDisabledSource = null;
  for (let ms2 of activeManagedSources) {
    if (!ms2.raw || !Object.hasOwn(ms2.raw, "disableDesktopLocalSessions")) continue;
    let val = ms2.raw.disableDesktopLocalSessions;
    if (typeof val != "boolean") {
      policyWarnings.push(`${ms2.label}: "disableDesktopLocalSessions" must be a boolean, got ${JSON.stringify(val)} \u2014 ignored`);
      continue;
    }
    localDisabled = val, localDisabledSource = ms2.source;
    break;
  }
  let allowlistPatterns = null, allowlistSource = null, allowlistSourceLabel = null;
  for (let ms2 of activeManagedSources) {
    if (!ms2.raw || !Object.hasOwn(ms2.raw, "sshHostAllowlist")) continue;
    let rawList = ms2.raw.sshHostAllowlist;
    if (!Array.isArray(rawList)) {
      policyWarnings.push(`${ms2.label}: "sshHostAllowlist" must be an array of strings \u2014 SSH disabled`), allowlistPatterns = [], allowlistSource = ms2.source, allowlistSourceLabel = ms2.label;
      break;
    }
    let validPatterns = [];
    for (let [i, item] of rawList.entries()) {
      if (typeof item != "string" || !item.trim()) {
        policyWarnings.push(`${ms2.label}: sshHostAllowlist[${i}] must be a non-empty string \u2014 skipped`);
        continue;
      }
      let pat2 = item.trim();
      pat2.includes("@") && policyWarnings.push(`${ms2.label}: sshHostAllowlist pattern "${pat2}" contains "user@"; leave "user@" out of allowlist patterns`), validPatterns.push(pat2);
    }
    allowlistPatterns = validPatterns, allowlistSource = ms2.source, allowlistSourceLabel = ms2.label;
    break;
  }
  let allowlistRestricted = allowlistPatterns !== null, sshDisabled = allowlistRestricted && allowlistPatterns.length === 0, disableAllHooks = !1, allowManagedHooksOnly = !1, strictPluginOnlyHooks = !1;
  for (let s of [...activeManagedSources, ...userSources])
    s.raw && (s.raw.disableAllHooks === !0 && (disableAllHooks = !0), s.raw.allowManagedHooksOnly === !0 && (allowManagedHooksOnly = !0), isStrictPluginHooks(s.raw.strictPluginOnlyCustomization) && (strictPluginOnlyHooks = !0));
  let rawSshConfigs = [];
  for (let s of [...activeManagedSources, ...userSources]) {
    if (!s.raw || !Object.hasOwn(s.raw, "sshConfigs")) continue;
    let arr = s.raw.sshConfigs;
    if (!Array.isArray(arr)) {
      policyWarnings.push(`${s.label}: "sshConfigs" must be an array \u2014 ignored`);
      continue;
    }
    for (let item of arr) {
      let validated = validateSshConfigItem(item, s.source, s.label, policyWarnings);
      validated && rawSshConfigs.push(validated);
    }
  }
  let sshConfigsById = /* @__PURE__ */ new Map(), duplicateSshConfigIds = /* @__PURE__ */ new Set();
  for (let cfg of rawSshConfigs) {
    let existing = sshConfigsById.get(cfg.id);
    existing ? existing.source !== "user" && cfg.source === "user" ? duplicateSshConfigIds.add(cfg.id) : (duplicateSshConfigIds.add(cfg.id), policyWarnings.push(`${cfg.sourceLabel}: duplicate sshConfigs id "${cfg.id}"`)) : sshConfigsById.set(cfg.id, cfg);
  }
  let sshConfigs = [];
  for (let cfg of sshConfigsById.values()) {
    let split = splitSshHost(cfg.sshHost), effectiveUser = split.user ?? "", effectiveHostname = split.host, effectivePort = cfg.sshPort ?? 22;
    if (input2.runG)
      try {
        let resolved = await resolveSshConfig(input2.runG, {
          sshHost: cfg.sshHost,
          port: cfg.sshPort,
          identityFile: cfg.sshIdentityFile
        });
        resolved.hostname && (effectiveHostname = resolved.hostname), effectiveUser || (effectiveUser = resolved.user ?? localUsername), !cfg.sshPort && resolved.port && (effectivePort = resolved.port);
      } catch {
        effectiveUser || (effectiveUser = localUsername);
      }
    else effectiveUser || (effectiveUser = localUsername);
    let allowedByPolicy = !allowlistRestricted || isHostAllowedByList(effectiveHostname, allowlistPatterns), managed = cfg.source === "machine-high" || cfg.source === "machine", personalWorktree = input2.worktreeOverrides.get(cfg.id) ?? null;
    sshConfigs.push({
      id: cfg.id,
      name: cfg.name,
      sshHost: cfg.sshHost,
      sshPort: cfg.sshPort,
      sshIdentityFile: cfg.sshIdentityFile,
      source: cfg.source,
      sourceLabel: cfg.sourceLabel,
      managed,
      readonlyFields: managed,
      canDelete: !managed,
      canEditWorktreeFolder: !input2.worktreeFolderLockedByPolicy,
      worktreeFolder: personalWorktree,
      effectiveUser,
      effectiveHostname,
      effectivePort,
      allowedByPolicy,
      disallowedReason: allowedByPolicy ? null : sshDisabled ? "SSH sessions are disabled by your organization\u2019s managed settings." : `SSH host "${effectiveHostname}" is not allowed by your organization's managed settings.`
    });
  }
  let hostCommandsHiddenReason = null;
  localDisabled ? hostCommandsHiddenReason = "local_sessions_disabled" : sshDisabled ? hostCommandsHiddenReason = "ssh_sessions_disabled" : hasOpenSshClient || (hostCommandsHiddenReason = "no_openssh_client");
  let managedCandidates = [], userCandidates = [];
  for (let ms2 of activeManagedSources) {
    if (!ms2.raw || !Object.hasOwn(ms2.raw, "sshHostCommands")) continue;
    let arr = ms2.raw.sshHostCommands;
    if (!Array.isArray(arr)) {
      policyWarnings.push(`${ms2.label}: "sshHostCommands" must be an array \u2014 ignored`);
      continue;
    }
    for (let item of arr)
      managedCandidates.push({ raw: item, source: ms2.source, sourceLabel: ms2.label });
  }
  for (let us2 of userSources) {
    if (!us2.raw || !Object.hasOwn(us2.raw, "sshHostCommands")) continue;
    let arr = us2.raw.sshHostCommands;
    if (!Array.isArray(arr)) {
      policyWarnings.push(`${us2.label}: "sshHostCommands" must be an array \u2014 ignored`);
      continue;
    }
    for (let item of arr)
      userCandidates.push({ raw: item, source: "user", sourceLabel: us2.label });
  }
  let managedIdCounts = /* @__PURE__ */ new Map();
  for (let c10 of managedCandidates) {
    let id = typeof c10.raw?.id == "string" ? c10.raw.id.trim() : "";
    id && managedIdCounts.set(id, (managedIdCounts.get(id) ?? 0) + 1);
  }
  let userIdCounts = /* @__PURE__ */ new Map();
  for (let c10 of userCandidates) {
    let id = typeof c10.raw?.id == "string" ? c10.raw.id.trim() : "";
    id && userIdCounts.set(id, (userIdCounts.get(id) ?? 0) + 1);
  }
  let combinedCandidates = [
    ...managedCandidates,
    ...userCandidates.filter((c10) => {
      let id = typeof c10.raw?.id == "string" ? c10.raw.id.trim() : "";
      return !id || !managedIdCounts.has(id);
    })
  ], savedById = new Map(input2.savedConnections.map((c10) => [c10.id, c10])), hostCommands = [];
  if (hostCommandsHiddenReason === null)
    for (let [idx, candidate] of combinedCandidates.entries()) {
      let schemaCheck = validateHostCommandSchema(candidate.raw), fallbackObj = typeof candidate.raw == "object" && candidate.raw !== null ? candidate.raw : {}, id = schemaCheck.ok ? schemaCheck.value.id : typeof fallbackObj.id == "string" && fallbackObj.id.trim() ? fallbackObj.id.trim() : `invalid-entry-${idx + 1}`, name40 = schemaCheck.ok ? schemaCheck.value.name : typeof fallbackObj.name == "string" && fallbackObj.name.trim() ? fallbackObj.name.trim().slice(0, 200) : id, command = schemaCheck.ok ? schemaCheck.value.command : typeof fallbackObj.command == "string" ? fallbackObj.command.trim() : "", state2 = input2.commandStates.get(id), currentConnection = state2?.currentConnectionId ? savedById.get(state2.currentConnectionId) ?? null : null, earlierConnections = (state2?.earlierConnectionIds ?? []).map((cid) => savedById.get(cid)).filter((c10) => !!c10), actionKind = currentConnection ? "create_another" : "create", displayLabel = actionKind === "create_another" ? `Create another ${name40}` : `Create ${name40}`, elapsedSinceSave = state2?.lastSavedAtMs != null ? Math.max(0, nowMs - state2.lastSavedAtMs) : 1 / 0, cooldownRemainingMs = actionKind === "create_another" && elapsedSinceSave < 6e4 ? 6e4 - elapsedSinceSave : 0, gray = !1, grayReason = null, grayDetail = null, invalidReason = null;
      if (policyLoading)
        gray = !0, grayReason = "policy_loading", grayDetail = "Waiting for organization managed settings to finish loading.";
      else if (brokenUserSettingsLabel)
        gray = !0, grayReason = "user_settings_broken", grayDetail = `Fix the broken settings file "${brokenUserSettingsLabel}" before running host commands.`;
      else if (disableAllHooks)
        gray = !0, grayReason = "hooks_disabled_all", grayDetail = "Host creation commands are turned off because disableAllHooks is set.";
      else if (candidate.source === "user" && allowManagedHooksOnly)
        gray = !0, grayReason = "hooks_managed_only", grayDetail = "Your organization allows only administrator-managed hooks and host commands (allowManagedHooksOnly).";
      else if (candidate.source === "user" && strictPluginOnlyHooks)
        gray = !0, grayReason = "hooks_strict_plugin_only", grayDetail = 'Your organization turned off user hooks and host commands (strictPluginOnlyCustomization includes "hooks").';
      else if (!schemaCheck.ok)
        gray = !0, grayReason = "schema_error", invalidReason = schemaCheck.reason, grayDetail = schemaCheck.message;
      else {
        let sameLevelCount = candidate.source === "user" ? userIdCounts.get(id) ?? 0 : managedIdCounts.get(id) ?? 0, collidesWithSshConfigs = sshConfigsById.has(id), collidesWithSaved = savedById.has(id) && state2?.currentConnectionId !== id;
        if (sameLevelCount > 1 || collidesWithSshConfigs || collidesWithSaved)
          gray = !0, grayReason = "id_conflict", grayDetail = collidesWithSshConfigs ? `Entry id "${id}" is already used by an sshConfigs connection. Give the entry another id.` : `Entry id "${id}" is already in use by another entry. Give the entry a unique id.`;
        else {
          let parsedCmd = parseHostCommand(schemaCheck.value.command, platform2);
          parsedCmd.ok ? cooldownRemainingMs > 0 && (gray = !0, grayReason = "cooldown", grayDetail = `Create another is available 1 minute after saving a host (${Math.ceil(cooldownRemainingMs / 1e3)}s remaining).`) : (gray = !0, grayReason = "command_invalid", invalidReason = parsedCmd.reason, grayDetail = parsedCmd.message);
        }
      }
      let runsInLastHour = state2?.runsInLastHour ?? 0;
      hostCommands.push({
        id,
        name: name40,
        command,
        sshIdentityFile: schemaCheck.ok ? schemaCheck.value.sshIdentityFile : null,
        startDirectory: schemaCheck.ok ? schemaCheck.value.startDirectory : null,
        source: candidate.source,
        sourceLabel: candidate.sourceLabel,
        actionKind,
        displayLabel,
        currentConnection,
        earlierConnections,
        gray,
        grayReason,
        grayDetail,
        invalidReason,
        cooldownRemainingMs,
        runsInLastHour,
        requiresHourlyConfirm: runsInLastHour >= hourlyThreshold,
        hourlyConfirmThreshold: hourlyThreshold
      });
    }
  let defaultSshConnectionId = null, firstAllowedConfig = sshConfigs.find((c10) => c10.allowedByPolicy);
  if (firstAllowedConfig)
    defaultSshConnectionId = firstAllowedConfig.id;
  else {
    let firstAllowedSaved = input2.savedConnections.find((c10) => {
      let host = splitSshHost(c10.sshHost).host;
      return !allowlistRestricted || isHostAllowedByList(host, allowlistPatterns);
    });
    firstAllowedSaved && (defaultSshConnectionId = firstAllowedSaved.id);
  }
  let allEnvironmentsBlocked = localDisabled && (sshDisabled || defaultSshConnectionId === null && hostCommands.every((h) => h.gray)), boundaryNotices = [
    "sshHostAllowlist governs which SSH hosts Desktop connects to; it does not restrict ssh commands run inside the Bash tool and is not a network egress firewall."
  ];
  return allowlistRestricted && !sshDisabled && boundaryNotices.push(
    "Any jump host listed in sshHostAllowlist can also be selected directly by users to run an SSH session."
  ), {
    localSessions: {
      disabled: localDisabled,
      source: localDisabledSource,
      grayReason: localDisabled ? "Local sessions are turned off by your organization\u2019s managed settings." : null
    },
    sshSessions: {
      disabled: sshDisabled,
      allowlistRestricted,
      allowlistPatterns: allowlistPatterns ?? [],
      allowlistSource,
      allowlistSourceLabel
    },
    hooksPolicy: {
      disableAllHooks,
      allowManagedHooksOnly,
      strictPluginOnlyHooks
    },
    hostCommandsHiddenReason,
    hostCommands,
    sshConfigs,
    savedConnections: [...input2.savedConnections],
    defaultSshConnectionId,
    allEnvironmentsBlocked,
    policyWarnings,
    policyErrors,
    boundaryNotices
  };
}

export { evaluateTeamProvision, isStrictPluginHooks, validateSshConfigItem };
