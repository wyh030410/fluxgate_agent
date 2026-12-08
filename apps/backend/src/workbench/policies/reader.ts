// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { machinePolicyPath } from "./known-folder";

import { execFileSync as execFileSync3 } from "node:child_process";
import fs38 from "node:fs";
import path48 from "node:path";
function defaultMachinePolicyPath() {
  return machinePolicyPath();
}
function defaultUserPolicyPath() {
  return process.platform === "win32" ? path48.join(process.env.APPDATA ?? path48.join(process.env.USERPROFILE ?? "C:\\Users\\Default", "AppData", "Roaming"), "Fluxgate", "workbench-policy.json") : path48.join(process.env.HOME ?? "/tmp", ".config", "fluxgate", "workbench-policy.json");
}
function defaultReadFile2(filePath) {
  try {
    return fs38.readFileSync(filePath, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") return null;
    throw err;
  }
}
function readPolicyFile(filePath, source, opts = {}) {
  let readFile2 = opts.readFile ?? defaultReadFile2, text9;
  try {
    text9 = readFile2(filePath);
  } catch (err) {
    return {
      label: filePath,
      source,
      raw: {},
      warnings: [`cannot read policy file "${filePath}": ${err.message}`],
      parseError: !0
    };
  }
  if (text9 === null) return null;
  let parsed;
  try {
    parsed = JSON.parse(text9);
  } catch (err) {
    return {
      label: filePath,
      source,
      raw: {},
      warnings: [`cannot parse policy file "${filePath}": ${err.message}`],
      parseError: !0
    };
  }
  return typeof parsed != "object" || parsed === null || Array.isArray(parsed) ? {
    label: filePath,
    source,
    raw: {},
    warnings: [`policy file "${filePath}": root value must be an object \u2014 ignored`],
    parseError: !0
  } : {
    label: filePath,
    source,
    raw: parsed,
    warnings: [],
    parseError: !1
  };
}
function defaultReadRegistry(_hive, _keyPath) {
  return null;
}
function createRegExeRegistryReader(opts = {}) {
  let exec = opts.execFileSync ?? ((file4, args, o) => execFileSync3(file4, args, { ...o, env: o.env })), systemRoot3 = opts.systemRoot ?? process.env.SystemRoot ?? "C:\\Windows", regExe = path48.win32.join(systemRoot3, "System32", "reg.exe"), timeout = opts.timeoutMs ?? 5e3, valueLine = new RegExp(`^\\s+${POLICY_REGISTRY_VALUE_NAME}\\s+(REG_[A-Z_]+)\\s+(.*)$`, "m");
  return (hive, keyPath) => {
    if (hive !== "HKLM" && hive !== "HKCU") throw new Error(`unsupported registry hive ${JSON.stringify(hive)}`);
    if (keyPath !== POLICY_REGISTRY_KEY_PATH) throw new Error(`only ${POLICY_REGISTRY_KEY_PATH} may be read`);
    let out2;
    try {
      out2 = exec(regExe, ["query", `${hive}\\${POLICY_REGISTRY_KEY_PATH}`, "/v", POLICY_REGISTRY_VALUE_NAME], {
        encoding: "utf8",
        shell: !1,
        windowsHide: !0,
        timeout,
        maxBuffer: 1024 * 1024,
        env: { SystemRoot: systemRoot3 },
        // Capture stderr ("key not found" is localized noise) instead of passing it through.
        stdio: ["ignore", "pipe", "pipe"]
      });
    } catch (err) {
      let e10 = err;
      if (e10.status === 1 && !e10.signal) return null;
      throw err;
    }
    let m = valueLine.exec(out2);
    if (!m) return null;
    if (m[1] !== "REG_SZ" && m[1] !== "REG_EXPAND_SZ")
      throw new Error(`${hive}\\${POLICY_REGISTRY_KEY_PATH}\\${POLICY_REGISTRY_VALUE_NAME} must be REG_SZ holding a JSON object, got ${m[1]}`);
    let parsed = JSON.parse(m[2].trim());
    if (typeof parsed != "object" || parsed === null || Array.isArray(parsed))
      throw new Error(`${hive}\\${POLICY_REGISTRY_KEY_PATH}\\${POLICY_REGISTRY_VALUE_NAME} must hold a JSON object`);
    return parsed;
  };
}
function readRegistrySources(opts = {}) {
  let readRegistry = opts.readRegistry ?? defaultReadRegistry, entries = [];
  try {
    let hklm = readRegistry("HKLM", REGISTRY_KEY_PATH);
    hklm !== null && entries.push({ label: `HKLM\\${REGISTRY_KEY_PATH}`, source: "machine-high", raw: hklm, warnings: [] });
  } catch (err) {
    entries.push({
      label: `HKLM\\${REGISTRY_KEY_PATH}`,
      source: "machine-high",
      raw: {},
      warnings: [`cannot read HKLM policy registry key: ${err.message}`],
      parseError: !0
    });
  }
  try {
    let hkcu = readRegistry("HKCU", REGISTRY_KEY_PATH);
    hkcu !== null && entries.push({ label: `HKCU\\${REGISTRY_KEY_PATH}`, source: "user", raw: hkcu, warnings: [] });
  } catch (err) {
    entries.push({
      label: `HKCU\\${REGISTRY_KEY_PATH}`,
      source: "user",
      raw: {},
      warnings: [`cannot read HKCU policy registry key: ${err.message}`],
      parseError: !0
    });
  }
  return entries;
}
function readPolicySources(opts = {}) {
  let machinePath = opts.machinePolicyPath ?? defaultMachinePolicyPath(), userPath = opts.userPolicyPath ?? defaultUserPolicyPath(), checkReg = opts.checkRegistry ?? process.platform === "win32", entries = [];
  checkReg && entries.push(...readRegistrySources({ readRegistry: opts.readRegistry }));
  let machineEntry = readPolicyFile(machinePath, "machine", { readFile: opts.readFile });
  machineEntry && entries.push(machineEntry);
  let userEntry = readPolicyFile(userPath, "user", { readFile: opts.readFile });
  return userEntry && entries.push(userEntry), entries;
}
let POLICY_REGISTRY_KEY_PATH, POLICY_REGISTRY_VALUE_NAME, REGISTRY_KEY_PATH;

    POLICY_REGISTRY_KEY_PATH = "SOFTWARE\\Policies\\Fluxgate\\Workbench", POLICY_REGISTRY_VALUE_NAME = "Settings";
    REGISTRY_KEY_PATH = POLICY_REGISTRY_KEY_PATH;

export { POLICY_REGISTRY_KEY_PATH, POLICY_REGISTRY_VALUE_NAME, REGISTRY_KEY_PATH, createRegExeRegistryReader, defaultMachinePolicyPath, defaultReadFile2, defaultReadRegistry, defaultUserPolicyPath, readPolicyFile, readPolicySources, readRegistrySources };
