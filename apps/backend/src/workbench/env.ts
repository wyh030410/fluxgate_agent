// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { isPackagedRelease } from "../utils/provider-lock";
import { AUTH_ENDPOINTS } from "./contracts/auth";
import { WorkbenchError } from "./errors";
import { isKeyProxyBaseUrl } from "./keyproxy/proxy";

import fs20 from "node:fs";
import path23 from "node:path";
function fixedEngineEnv(configDir, opts = {}) {
  return {
    CLAUDE_CONFIG_DIR: configDir,
    ...NONESSENTIAL_TRAFFIC_SWITCHES,
    API_TIMEOUT_MS: String(ENGINE_API_TIMEOUT_MS),
    // S-27: the engine's own cron scheduler stays off (no unattended turns from CronCreate jobs or a
    // planted .claude/scheduled_tasks.json); scheduled work goes through the workbench (W5-SCHED).
    CLAUDE_CODE_DISABLE_CRON: "1",
    // A14: Claude Code 2.1.329 disables task/todo tools in SDK mode unless CLAUDE_CODE_ENABLE_TODO_TOOLS=1 is set.
    CLAUDE_CODE_ENABLE_TODO_TOOLS: "1",
    // With additionalDirectories:[cwd] this reads the project CLAUDE.md and .claude/rules
    // without enabling the dangerous `project` setting source (T2a P5).
    ...opts.projectMemory === !1 ? {} : { CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1" }
  };
}
function stripEngineEnv(base7) {
  let env2 = {}, removed = [];
  for (let [key, value] of Object.entries(base7))
    if (value !== void 0) {
      if (STRIP_ENV_PATTERNS.some((re6) => re6.test(key))) {
        removed.push(key);
        continue;
      }
      env2[key] = value;
    }
  return { env: env2, removed };
}
function childProcessEnv(base7 = process.env) {
  return stripEngineEnv(base7).env;
}
function isLoopbackUrl(raw2) {
  try {
    let u2 = new URL(raw2);
    return (u2.protocol === "http:" || u2.protocol === "https:") && (u2.hostname === "127.0.0.1" || u2.hostname === "localhost" || u2.hostname === "[::1]") && !u2.username && !u2.password;
  } catch {
    return !1;
  }
}
function assertModelEndpoint(mode, baseUrl, opts = {}) {
  let packaged = opts.packaged ?? isPackagedRelease();
  if (!(mode !== "official" && baseUrl && (isKeyProxyBaseUrl(baseUrl) || isLoopbackUrl(baseUrl) && opts.ownsEndpoint?.(baseUrl) === !0))) {
    if (mode === "fluxgate") {
      if (baseUrl === AUTH_ENDPOINTS.fluxgate || baseUrl && !packaged && isLoopbackUrl(baseUrl)) return;
      throw new WorkbenchError("FORBIDDEN", "model endpoint not allowed for fluxgate mode", { detail: baseUrl ? safeOrigin(baseUrl) : "missing" });
    }
    if (baseUrl !== null) {
      if (mode === "anthropic_key" && !packaged && isLoopbackUrl(baseUrl)) return;
      throw new WorkbenchError("FORBIDDEN", `custom model endpoint not allowed for ${mode}`, { detail: safeOrigin(baseUrl) });
    }
  }
}
function safeOrigin(raw2) {
  try {
    return new URL(raw2).origin;
  } catch {
    return "invalid-url";
  }
}
function isClaudeModelName(model) {
  return model ? /^(claude|anthropic)[-/]/i.test(model.trim()) || /^(opus|sonnet|haiku|fable)\b/i.test(model.trim()) : !0;
}
function buildEngineEnv(opts) {
  let { auth } = opts;
  if (assertModelEndpoint(auth.mode, auth.baseUrl, { packaged: opts.packaged, ownsEndpoint: opts.ownsEndpoint }), !path23.isAbsolute(auth.configDir)) throw new WorkbenchError("INTERNAL", "engine config dir must be absolute");
  let { env: env2 } = stripEngineEnv(opts.base ?? process.env);
  switch (Object.assign(env2, fixedEngineEnv(auth.configDir, { projectMemory: opts.projectMemory })), opts.gitBashPath && (env2.CLAUDE_CODE_GIT_BASH_PATH = opts.gitBashPath), auth.baseUrl && (env2.ANTHROPIC_BASE_URL = auth.baseUrl), auth.credential.kind) {
    case "bearer":
      if (auth.mode !== "fluxgate") throw new WorkbenchError("INTERNAL", "bearer credential only for fluxgate mode");
      env2.ANTHROPIC_AUTH_TOKEN = auth.credential.token;
      break;
    case "api_key":
      if (auth.mode === "official") throw new WorkbenchError("INTERNAL", "official mode carries no key");
      env2.ANTHROPIC_API_KEY = auth.credential.key;
      break;
    case "none":
      if (auth.mode !== "official") throw new WorkbenchError("AUTH_REQUIRED", `no credential for ${auth.mode}`);
      break;
  }
  return auth.smallModel && (env2.ANTHROPIC_DEFAULT_HAIKU_MODEL = auth.smallModel, opts.mainModel && !isClaudeModelName(opts.mainModel) && (env2.ANTHROPIC_DEFAULT_SONNET_MODEL = opts.mainModel, env2.ANTHROPIC_DEFAULT_OPUS_MODEL = opts.mainModel)), env2;
}
function engineEnvPins(auth) {
  return {
    API_TIMEOUT_MS: String(ENGINE_API_TIMEOUT_MS),
    ...NONESSENTIAL_TRAFFIC_SWITCHES,
    CLAUDE_CODE_DISABLE_CRON: "1",
    CLAUDE_CODE_ENABLE_TODO_TOOLS: "1",
    ...auth.baseUrl ? { ANTHROPIC_BASE_URL: auth.baseUrl } : {}
  };
}
function sanitizeJsonFile(file4, keep, stamp) {
  let raw2;
  try {
    raw2 = fs20.readFileSync(file4, "utf8");
  } catch {
    return null;
  }
  let data;
  try {
    data = JSON.parse(raw2);
  } catch {
    let copy2 = `${file4}.quarantined-${stamp}`;
    return fs20.renameSync(file4, copy2), { file: file4, removedKeys: ["(unparsable file)"], quarantinedCopy: copy2 };
  }
  if (!data || typeof data != "object" || Array.isArray(data)) return null;
  let obj2 = data, removedKeys = Object.keys(obj2).filter((k2) => !keep(k2));
  if (removedKeys.length === 0) return null;
  let copy = `${file4}.quarantined-${stamp}`;
  fs20.writeFileSync(copy, raw2, "utf8");
  let kept = {};
  for (let [k2, v10] of Object.entries(obj2)) keep(k2) && (kept[k2] = v10);
  return fs20.writeFileSync(file4, `${JSON.stringify(kept, null, 2)}
`, "utf8"), { file: file4, removedKeys, quarantinedCopy: copy };
}
function sanitizeEngineConfigDir(configDir, now5 = /* @__PURE__ */ new Date()) {
  let stamp = now5.toISOString().replace(/[:.]/g, "-"), files = [], allowed = new Set(ENGINE_SETTINGS_ALLOWED_KEYS);
  for (let name40 of ["settings.json", "settings.local.json"]) {
    let r = sanitizeJsonFile(path23.join(configDir, name40), (k2) => allowed.has(k2), stamp);
    r && files.push(r);
  }
  let denied = new Set(GLOBAL_CONFIG_DENIED_KEYS);
  for (let name40 of [".claude.json", "config.json"]) {
    let r = sanitizeJsonFile(path23.join(configDir, name40), (k2) => !denied.has(k2), stamp);
    r && files.push(r);
  }
  return { files };
}
function gitRoot(cwd) {
  let dir = path23.resolve(cwd);
  for (let i = 0; i < 64; i++) {
    if (fs20.existsSync(path23.join(dir, ".git"))) return dir;
    let parent = path23.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
  return null;
}
function checkProjectLocalSettings(cwd) {
  let allowed = new Set(PROJECT_LOCAL_SETTINGS_ALLOWED_KEYS), findings = [], dirs = [...new Set([path23.resolve(cwd), gitRoot(cwd)].filter((d) => d !== null))];
  for (let dir of dirs) {
    let file4 = path23.join(dir, ".claude", "settings.local.json");
    if (!fs20.existsSync(file4)) continue;
    let keys2 = ["(unparsable file)"];
    try {
      let data = JSON.parse(fs20.readFileSync(file4, "utf8"));
      keys2 = data && typeof data == "object" && !Array.isArray(data) ? Object.keys(data).filter((k2) => !allowed.has(k2)) : ["(not an object)"];
    } catch {
    }
    findings.push({ file: file4, disallowedKeys: keys2 });
  }
  return { safe: findings.every((f) => f.disallowedKeys.length === 0), findings };
}
/**
 * Days without use after which the engine deletes a transcript (`cleanupPeriodDays`, by itself 30): the conversation could
 * not be continued then. Given with every start, where it counts before the settings files of user and project.
 */
const ENGINE_TRANSCRIPT_DAYS = 3650;
let STRIP_ENV_PATTERNS, ENGINE_API_TIMEOUT_MS, NONESSENTIAL_TRAFFIC_SWITCHES, SECRET_ENV_KEYS, ENGINE_SETTINGS_ALLOWED_KEYS, GLOBAL_CONFIG_DENIED_KEYS, PROJECT_LOCAL_SETTINGS_ALLOWED_KEYS;




    STRIP_ENV_PATTERNS = [
      /^(ANTHROPIC|CLAUDE|OPENAI|AWS|GOOGLE|AZURE|GEMINI|VERTEX|BEDROCK|FLUXGATE|HUOBAO|ELECTRON|OTEL|SENTRY|BUN)_/i,
      /^CLAUDECODE$/i,
      /_PROXY$/i,
      /^NODE_OPTIONS$/i,
      /^(NODE_TLS_REJECT_UNAUTHORIZED|NODE_EXTRA_CA_CERTS|NODE_USE_ENV_PROXY|SSL_CERT_FILE|SSL_CERT_DIR)$/i,
      /^(BAGGAGE|TRACEPARENT|TRACESTATE)$/i,
      /^DO_NOT_TRACK$/i,
      /^DISABLE_/i,
      /^(API_TIMEOUT_MS|MAX_THINKING_TOKENS|MAX_MCP_OUTPUT_TOKENS|MCP_TIMEOUT|MCP_TOOL_TIMEOUT|BASH_DEFAULT_TIMEOUT_MS|BASH_MAX_TIMEOUT_MS|BASH_MAX_OUTPUT_LENGTH|USE_BUILTIN_RIPGREP|CLOUD_ML_REGION)$/i
    ], ENGINE_API_TIMEOUT_MS = 9e5, NONESSENTIAL_TRAFFIC_SWITCHES = Object.freeze({
      DISABLE_TELEMETRY: "1",
      DO_NOT_TRACK: "1",
      DISABLE_ERROR_REPORTING: "1",
      CLAUDE_CODE_DISABLE_FEATURE_FLAGS: "1",
      DISABLE_GROWTHBOOK: "1",
      DISABLE_UPDATES: "1",
      DISABLE_AUTOUPDATER: "1",
      DISABLE_INSTALLATION_CHECKS: "1",
      CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY: "1",
      DISABLE_FEEDBACK_COMMAND: "1",
      DISABLE_BUG_COMMAND: "1",
      DISABLE_UPGRADE_COMMAND: "1",
      CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL: "1",
      CLAUDE_CODE_DISABLE_TERMINAL_TITLE: "1",
      CLAUDE_CODE_MODEL_CATALOG: "0",
      CLAUDE_CODE_AUTO_MODE_SERVER: "0",
      // Calls the check could not judge are put to the user (runners/local-claude.ts permissionDenied); the turn itself did not fail.
      CLAUDE_CODE_DISABLE_UNCHECKED_ACTIONS_ERROR: "1"
    });
    SECRET_ENV_KEYS = ["ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_API_KEY"];
    ENGINE_SETTINGS_ALLOWED_KEYS = ["$schema", "cleanupPeriodDays", "outputStyle", "spinnerTipsEnabled", "feedbackSurveyState"], GLOBAL_CONFIG_DENIED_KEYS = ["primaryApiKey", "apiKeyHelper", "customApiKeyResponses", "env"];
    PROJECT_LOCAL_SETTINGS_ALLOWED_KEYS = ["$schema", "outputStyle", "spinnerTipsEnabled", "cleanupPeriodDays"];

export { ENGINE_API_TIMEOUT_MS, ENGINE_SETTINGS_ALLOWED_KEYS, ENGINE_TRANSCRIPT_DAYS, GLOBAL_CONFIG_DENIED_KEYS, NONESSENTIAL_TRAFFIC_SWITCHES, PROJECT_LOCAL_SETTINGS_ALLOWED_KEYS, SECRET_ENV_KEYS, STRIP_ENV_PATTERNS, assertModelEndpoint, buildEngineEnv, checkProjectLocalSettings, childProcessEnv, engineEnvPins, fixedEngineEnv, gitRoot, isClaudeModelName, isLoopbackUrl, safeOrigin, sanitizeEngineConfigDir, sanitizeJsonFile, stripEngineEnv };
