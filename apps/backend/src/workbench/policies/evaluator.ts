// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AWARE_ONLY_KEYS, PERMISSION_MODE_STRICTNESS, POLICY_KEYS, POLICY_KEY_LIST, SOURCE_PRIORITY, compareSemver, isTrustedPolicySource, parseSemver, validateBool, validateManagedPluginArray, validateMcpServerArray, validatePermissionMode, validateRemoteFolderArray, validateString, validateStringArray } from "../contracts/policy";

function validateValue(key, value, warnings) {
  let def = POLICY_KEYS[key], kind = def.kind;
  switch (kind) {
    case "ssh-entries":
      if (!Array.isArray(value)) {
        warnings.push(key + " must be an array");
        return;
      }
      return value.filter((v10) => {
        let valid2 = !!v10 && typeof v10 == "object" && !Array.isArray(v10);
        return valid2 || warnings.push(key + " contains a non-object entry"), valid2;
      });
    case "boolean-or-string-array":
      if (Array.isArray(value)) {
        if (!value.every((item) => typeof item == "string" && item.trim())) {
          warnings.push(key + " contains an invalid category");
          return;
        }
        return [...new Set(value.map((item) => item.trim().toLowerCase()))];
      }
      return validateBool(value, key, warnings);
    case "boolean":
      return validateBool(value, key, warnings);
    case "string": {
      let str16 = validateString(value, key, warnings, { maxLen: 2e3 });
      if (str16 === void 0) return;
      if (def.enumValues && !def.enumValues.includes(str16)) {
        warnings.push(`policy key "${key}": must be one of ${def.enumValues.map((v10) => JSON.stringify(v10)).join(", ")}, got ${JSON.stringify(str16)} \u2014 ignored`);
        return;
      }
      if (def.semver && parseSemver(str16) === null) {
        warnings.push(`policy key "${key}": expected an X.Y.Z version, got ${JSON.stringify(str16)} \u2014 ignored`);
        return;
      }
      return str16;
    }
    case "string-array":
      return def.remoteFolders ? validateRemoteFolderArray(value, key, warnings) : validateStringArray(value, key, warnings);
    case "permission-mode":
      return validatePermissionMode(value, key, warnings);
    case "mcp-server-array":
      return validateMcpServerArray(value, key, warnings);
    case "managed-plugin-array":
      return validateManagedPluginArray(value, key, warnings);
    default: {
      let _exhaustive = kind;
      return;
    }
  }
}
function isSet(raw2, key) {
  return Object.hasOwn(raw2, key) && raw2[key] !== void 0 && raw2[key] !== null;
}
function modeRank2(mode) {
  return PERMISSION_MODE_STRICTNESS.indexOf(mode);
}
function uniqueStrings(list) {
  return [...new Set(list)];
}
function sameStringSet(a, b) {
  let sa2 = new Set(a), sb2 = new Set(b);
  return sa2.size === sb2.size && [...sa2].every((x2) => sb2.has(x2));
}
function tighten(def, has3, current, candidate) {
  let rule = def.lower;
  switch (rule.kind) {
    case "machine-only":
      return { kind: "reject", reason: "machine_only" };
    case "bool":
      return def.kind === "boolean-or-string-array" && Array.isArray(candidate) && current !== !0 ? { kind: "apply", value: [.../* @__PURE__ */ new Set([...Array.isArray(current) ? current : [], ...candidate])] } : candidate === rule.strict ? has3 && current === rule.strict ? { kind: "same" } : { kind: "apply", value: rule.strict } : has3 && current === candidate ? { kind: "same" } : { kind: "reject", reason: "not_tightening" };
    case "mode": {
      let cand = candidate, baseline = has3 ? current : "default";
      return modeRank2(cand) < modeRank2(baseline) ? { kind: "apply", value: cand } : has3 && cand === current ? { kind: "same" } : { kind: "reject", reason: "not_tightening" };
    }
    case "enum": {
      let idx = rule.order.indexOf(candidate);
      if (idx < 0) return { kind: "reject", reason: "invalid" };
      let baselineIdx = has3 ? rule.order.indexOf(current) : rule.order.length - 1;
      return idx < baselineIdx ? { kind: "apply", value: candidate } : has3 && candidate === current ? { kind: "same" } : { kind: "reject", reason: "not_tightening" };
    }
    case "narrow-list": {
      let cand = uniqueStrings(candidate.filter((x2) => x2 !== "*"));
      if (!has3)
        return rule.requireTrusted ? { kind: "reject", reason: "machine_only" } : cand.length > 0 ? { kind: "apply", value: cand } : { kind: "reject", reason: "empty_result" };
      let cur = current, narrowed = cur.includes("*") ? cand : cand.filter((x2) => cur.includes(x2));
      return narrowed.length === 0 ? { kind: "reject", reason: "empty_result" } : sameStringSet(narrowed, cur) ? { kind: "same" } : { kind: "apply", value: narrowed };
    }
    case "append-list": {
      let cur = has3 ? current : [], added = uniqueStrings(candidate.filter((x2) => !cur.includes(x2)));
      return added.length === 0 ? { kind: "same" } : { kind: "apply", value: [...cur, ...added] };
    }
    case "semver-ceiling": {
      if (!has3) return { kind: "apply", value: candidate };
      let cmp = compareSemver(candidate, current);
      return cmp === null ? { kind: "reject", reason: "invalid" } : cmp < 0 ? { kind: "apply", value: candidate } : cmp === 0 ? { kind: "same" } : { kind: "reject", reason: "not_tightening" };
    }
    default: {
      let _exhaustive = rule;
      return { kind: "reject", reason: "invalid" };
    }
  }
}
function parseParentBehavior(raw2, label, warnings) {
  let v10 = raw2.parentSettingsBehavior;
  return v10 === void 0 ? "override" : v10 === "override" || v10 === "merge" || v10 === "replace" ? v10 : (warnings.push(`${label}: "parentSettingsBehavior" has unknown value ${JSON.stringify(v10)} \u2014 treating as "override"`), "override");
}
function detectConflicts(entries) {
  let bySource = /* @__PURE__ */ new Map();
  for (let e10 of entries) {
    let list = bySource.get(e10.source) ?? [];
    list.push(e10), bySource.set(e10.source, list);
  }
  let warnings = [];
  for (let [src, group2] of bySource) {
    if (group2.length <= 1) continue;
    let behaviors2 = group2.map((e10) => parseParentBehavior(e10.raw, e10.label, []));
    new Set(behaviors2).size > 1 && warnings.push(
      `policy conflict: multiple "${src}" sources disagree on parentSettingsBehavior (${behaviors2.join(", ")}) \u2014 using "${behaviors2[0]}" from "${group2[0].label}"`
    );
  }
  return warnings;
}
function evaluatePolicySources(entries) {
  let allWarnings = [], parseErrors = [], rejected = [], failClosed = [];
  for (let e10 of entries)
    allWarnings.push(...e10.warnings), e10.parseError && parseErrors.push(e10);
  allWarnings.push(...detectConflicts(entries));
  let sorted = [...entries].sort((a, b) => {
    let pi2 = SOURCE_PRIORITY.indexOf(a.source), pj2 = SOURCE_PRIORITY.indexOf(b.source);
    return pi2 === -1 && pj2 === -1 ? 0 : pi2 === -1 ? 1 : pj2 === -1 ? -1 : pi2 - pj2;
  }), trusted = sorted.filter((e10) => isTrustedPolicySource(e10.source)), lowerTrust = sorted.filter((e10) => !isTrustedPolicySource(e10.source)), effective = {};
  for (let key of POLICY_KEY_LIST) {
    let def = POLICY_KEYS[key], current;
    for (let entry2 of trusted) {
      if (!isSet(entry2.raw, key)) continue;
      let keyWarnings = [], validated = validateValue(key, entry2.raw[key], keyWarnings);
      if (allWarnings.push(...keyWarnings), validated !== void 0)
        current = { value: validated, source: entry2.source, editable: !1 };
      else {
        let hasDefault = def.failClosed !== void 0, applied = hasDefault ? structuredClone(def.failClosed) : void 0;
        failClosed.push({ key, source: entry2.source, label: entry2.label, ...hasDefault ? { applied } : {} }), allWarnings.push(
          `policy key "${key}" in "${entry2.label}" is invalid \u2014 failing closed ` + (hasDefault ? `to ${JSON.stringify(applied)}` : "(no value applied)") + "; lower-priority sources are not used as a fallback for this key"
        ), hasDefault && (current = { value: applied, source: entry2.source, editable: !1, failClosed: !0 });
      }
      break;
    }
    for (let entry2 of lowerTrust) {
      if (!isSet(entry2.raw, key)) continue;
      let reject3 = (reason) => {
        rejected.push({ key, source: entry2.source, label: entry2.label, reason }), allWarnings.push(`policy key "${key}" from lower-trust source "${entry2.label}" ignored (${reason}): user / project policy may only tighten`);
      };
      if (def.lower.kind === "machine-only") {
        reject3("machine_only");
        continue;
      }
      let keyWarnings = [], validated = validateValue(key, entry2.raw[key], keyWarnings);
      if (allWarnings.push(...keyWarnings), validated === void 0) {
        reject3("invalid");
        continue;
      }
      let outcome = tighten(def, current !== void 0, current?.value, validated);
      if (outcome.kind === "reject") {
        reject3(outcome.reason);
        continue;
      }
      outcome.kind !== "same" && (current ? current = {
        ...current,
        value: outcome.value,
        ...entry2.source !== current.source ? { tightenedBy: entry2.source } : {}
      } : current = { value: outcome.value, source: entry2.source, editable: !0 });
    }
    current && (effective[key] = current);
  }
  let noPolicy = Object.keys(effective).length === 0 && parseErrors.length === 0 && failClosed.length === 0;
  return { effective, warnings: allWarnings, parseErrors, rejected, failClosed, noPolicy };
}
function buildPolicyDiagnostic(entries) {
  let result2 = evaluatePolicySources(entries), sources = entries.map((e10) => ({
    label: e10.label,
    source: e10.source,
    parseError: e10.parseError ?? !1,
    keyCount: Object.keys(e10.raw).length,
    warnings: e10.warnings
  })), awareOnlyKeysPresent = /* @__PURE__ */ new Set(), unknownKeysPresent = /* @__PURE__ */ new Set();
  for (let entry2 of entries)
    for (let key of Object.keys(entry2.raw))
      key !== "parentSettingsBehavior" && (AWARE_ONLY_KEYS.has(key) ? awareOnlyKeysPresent.add(key) : POLICY_KEY_LIST.includes(key) || unknownKeysPresent.add(key));
  return {
    effective: result2.effective,
    sources,
    warnings: result2.warnings,
    noPolicy: result2.noPolicy,
    awareOnlyKeysPresent: [...awareOnlyKeysPresent],
    unknownKeysPresent: [...unknownKeysPresent],
    rejected: result2.rejected,
    failClosed: result2.failClosed
  };
}

export { buildPolicyDiagnostic, detectConflicts, evaluatePolicySources, isSet, modeRank2, parseParentBehavior, sameStringSet, tighten, uniqueStrings, validateValue };
