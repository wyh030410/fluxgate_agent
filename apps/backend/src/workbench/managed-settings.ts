// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { execFile as execFile3 } from "node:child_process";
import fs30 from "node:fs";
import path34 from "node:path";
function defaultReadFile(file4) {
  try {
    return fs30.readFileSync(file4, "utf8");
  } catch (err) {
    let code = err.code;
    return code === "ENOENT" || code === "ENOTDIR" ? null : "\0unreadable";
  }
}
function defaultListDropIns(dir) {
  try {
    return fs30.readdirSync(dir, { withFileTypes: !0 }).filter((e10) => e10.isFile() && /\.json$/i.test(e10.name)).map((e10) => path34.win32.join(dir, e10.name)).sort();
  } catch {
    return [];
  }
}
function regExePath(env2 = process.env, exists2 = fs30.existsSync) {
  let fallback = "C:\\Windows\\System32\\reg.exe", root2 = env2.SystemRoot || env2.SYSTEMROOT;
  if (root2 && /^[A-Za-z]:\\[^"*?<>|]+$/.test(root2)) {
    let candidate = path34.win32.join(root2, "System32", "reg.exe");
    if (exists2(candidate)) return candidate;
  }
  return fallback;
}
function defaultQueryRegistry(key) {
  let exe2 = regExePath();
  return new Promise((resolve10) => {
    execFile3(exe2, ["query", key, "/v", REGISTRY_VALUE], {
      windowsHide: !0,
      timeout: 5e3,
      maxBuffer: 1024 * 1024,
      encoding: "utf8",
      env: { SystemRoot: path34.win32.dirname(path34.win32.dirname(exe2)) }
    }, (err, stdout) => {
      if (err) {
        resolve10(null);
        return;
      }
      resolve10(String(stdout));
    });
  });
}
function parseRegQuery(output) {
  for (let line of output.split(/\r?\n/)) {
    let m = /^\s*Settings\s+REG_(?:EXPAND_)?SZ\s+(.*)$/i.exec(line);
    if (m) return m[1].trim();
  }
  return /^\s*Settings\s+REG_/im.test(output) ? "\0unreadable" : null;
}
function parseObject3(text9) {
  if (text9.startsWith("\0")) return null;
  try {
    let data = JSON.parse(text9.replace(/^\uFEFF/, ""));
    return data && typeof data == "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
async function readManagedSources(readers = {}) {
  if ((readers.platform ?? process.platform) !== "win32") return [];
  let readFile2 = readers.readFile ?? defaultReadFile, listDropIns = readers.listDropIns ?? defaultListDropIns, query = readers.queryRegistry ?? defaultQueryRegistry, dir = readers.dir ?? MANAGED_SETTINGS_DIR, out2 = [], files = [path34.win32.join(dir, "managed-settings.json"), ...listDropIns(path34.win32.join(dir, "managed-settings.d"))];
  for (let file4 of files) {
    let text9 = readFile2(file4);
    text9 !== null && out2.push({ source: file4, kind: "file", settings: parseObject3(text9) });
  }
  for (let key of MANAGED_REGISTRY_KEYS) {
    let raw2 = await query(key).catch(() => null);
    if (raw2 === null) continue;
    let text9 = parseRegQuery(raw2);
    text9 !== null && out2.push({ source: `${key}\\${REGISTRY_VALUE}`, kind: "registry", settings: parseObject3(text9) });
  }
  return out2;
}
function analyzeManagedSources(sources) {
  let overrides = [], otherEnv = [];
  for (let s of sources) {
    if (!s.settings) {
      overrides.push({ source: s.source, key: "(unreadable)" });
      continue;
    }
    let env2 = s.settings.env;
    if (env2 !== void 0 && (env2 === null || typeof env2 != "object" || Array.isArray(env2)))
      overrides.push({ source: s.source, key: "env (not an object)" });
    else if (env2)
      for (let name40 of Object.keys(env2)) {
        let finding = { source: s.source, key: `env.${name40}` };
        MANAGED_ENV_OVERRIDE_PATTERNS.some((re6) => re6.test(name40)) ? overrides.push(finding) : otherEnv.push(finding);
      }
    for (let key of MANAGED_CREDENTIAL_KEYS)
      Object.prototype.hasOwnProperty.call(s.settings, key) && overrides.push({ source: s.source, key });
  }
  return { sources: sources.map((s) => s.source), overrides, otherEnv };
}
function createManagedSettingsInspector(readers = {}, opts = {}) {
  let ttl = opts.ttlMs ?? 3e4, now5 = opts.now ?? Date.now, cached3 = null;
  return () => {
    if (cached3 && now5() - cached3.at < ttl) return cached3.value;
    let value = readManagedSources(readers).then(analyzeManagedSources);
    return cached3 = { at: now5(), value }, value.catch(() => {
      cached3?.value === value && (cached3 = null);
    }), value;
  };
}
function managedSettingsInspector() {
  return shared ??= createManagedSettingsInspector();
}
function describeOverrides(report) {
  return report.overrides.map((f) => `${f.source}: ${f.key}`).join("; ").slice(0, 600);
}
let MANAGED_SETTINGS_DIR, MANAGED_REGISTRY_KEYS, REGISTRY_VALUE, MANAGED_ENV_OVERRIDE_PATTERNS, MANAGED_CREDENTIAL_KEYS, shared;

    MANAGED_SETTINGS_DIR = "C:\\Program Files\\ClaudeCode", MANAGED_REGISTRY_KEYS = ["HKLM\\SOFTWARE\\Policies\\ClaudeCode", "HKCU\\SOFTWARE\\Policies\\ClaudeCode"], REGISTRY_VALUE = "Settings", MANAGED_ENV_OVERRIDE_PATTERNS = [
      /^ANTHROPIC_/i,
      /^CLAUDE_CODE_USE_/i,
      /^CLAUDE_CODE_(SKIP_[A-Z0-9_]*AUTH|OAUTH[A-Z0-9_]*|API_KEY[A-Z0-9_]*|CLIENT_(CERT|KEY)[A-Z0-9_]*)$/i,
      /_BASE_URL$/i,
      /^(?!NO_PROXY$)[A-Z0-9_]*_PROXY$/i,
      /^(NODE_EXTRA_CA_CERTS|NODE_TLS_REJECT_UNAUTHORIZED|NODE_USE_ENV_PROXY|SSL_CERT_FILE|SSL_CERT_DIR)$/i,
      /^AWS_BEARER_TOKEN_BEDROCK$/i
    ], MANAGED_CREDENTIAL_KEYS = ["apiKeyHelper", "awsAuthRefresh", "awsCredentialExport", "gcpAuthRefresh"];
    shared = null;

export { MANAGED_CREDENTIAL_KEYS, MANAGED_ENV_OVERRIDE_PATTERNS, MANAGED_REGISTRY_KEYS, MANAGED_SETTINGS_DIR, REGISTRY_VALUE, analyzeManagedSources, createManagedSettingsInspector, defaultListDropIns, defaultQueryRegistry, defaultReadFile, describeOverrides, managedSettingsInspector, parseObject3, parseRegQuery, readManagedSources, regExePath, shared };
