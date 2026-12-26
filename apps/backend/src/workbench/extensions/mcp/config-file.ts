// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { MCP_NAME_RE, isReservedMcpName } from "../../contracts/mcp";
import { stripEngineEnv } from "../../env";
import { TOKEN_PATTERNS, redactSecrets } from "../../errors";
import crypto from "node:crypto";
import { detectLauncher } from "./launcher";
import { MCP_RESERVED_ENV_RE, checkMcpUrl, looksSecret, maskSecret } from "./validate";

function pairIsSecret(key, value, expanded = !1) {
  return expanded || looksSecret(key) || SECRET_VALUE_RE.test(value) || redactSecrets(value) !== value;
}
function expansionEnv(base7) {
  return stripEngineEnv(base7).env;
}
function isReservedVariable(name40) {
  return MCP_RESERVED_ENV_RE.test(name40) || stripEngineEnv({ [name40]: "x" }).removed.length > 0;
}
function lookupVariable(env2, name40, platform2 = process.platform) {
  if (env2[name40] !== void 0) return env2[name40];
  if (platform2 !== "win32") return;
  let hit = Object.keys(env2).find((k2) => k2.toUpperCase() === name40.toUpperCase());
  return hit ? env2[hit] : void 0;
}
function allowedExpansionEnv(base7, allowed) {
  let env2 = expansionEnv(base7), out2 = {};
  for (let name40 of allowed) {
    if (isReservedVariable(name40)) continue;
    let value = lookupVariable(env2, name40);
    value !== void 0 && (out2[name40] = value);
  }
  return out2;
}
function referencedVariables(text9) {
  let out2 = [];
  for (let m of text9.matchAll(VAR_NAME_RE)) out2.includes(m[1]) || out2.push(m[1]);
  return out2;
}
function fillVariables(text9, env2) {
  let filled = !1, out2 = text9;
  for (let pass = 0; pass < 8; pass++) {
    let changed = !1;
    if (out2 = out2.replace(VAR_RE2, (_m2, name40, fallback) => {
      changed = !0;
      let value = Object.prototype.hasOwnProperty.call(env2, name40) ? env2[name40] : void 0;
      return value !== void 0 && value !== "" ? (filled = !0, value) : fallback ?? "";
    }), !changed) break;
  }
  return out2 = out2.replace(VAR_RE2, ""), { text: out2, filled };
}
function urlDestination(raw2) {
  if (!raw2) return null;
  try {
    return new URL(raw2).host || null;
  } catch {
  }
  let m = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)/i.exec(raw2.trim());
  return m?.[1] ? m[1] : null;
}
function stringRecord(v10) {
  if (v10 == null) return {};
  if (typeof v10 != "object" || Array.isArray(v10)) return null;
  let out2 = {};
  for (let [k2, val] of Object.entries(v10))
    if (typeof val == "string") out2[k2] = val;
    else if (typeof val == "number" || typeof val == "boolean") out2[k2] = String(val);
    else return null;
  return out2;
}
function parseEntry(name40, raw2, opts) {
  let entry2 = {
    name: name40,
    transport: null,
    command: null,
    args: [],
    env: {},
    url: null,
    headers: {},
    importable: !1,
    skipReason: null,
    warnings: [],
    launcher: null,
    expanded: /* @__PURE__ */ new Set(),
    variables: /* @__PURE__ */ new Map(),
    destination: null,
    raw: raw2
  };
  if (!raw2 || typeof raw2 != "object" || Array.isArray(raw2))
    return entry2.skipReason = "invalid_entry", entry2;
  let r = raw2, project2 = opts.project === !0 || !!opts.expandEnv, fill = null;
  if (opts.expandEnv) {
    fill = {};
    for (let v10 of opts.allowVariables ?? []) {
      let value = isReservedVariable(v10) ? void 0 : opts.expandEnv[v10];
      value !== void 0 && (fill[v10] = value);
    }
  }
  let x2 = (field, s) => {
    if (!project2) return { text: s, filled: !1 };
    for (let v10 of referencedVariables(s)) {
      let fields = entry2.variables.get(v10) ?? [];
      fields.includes(field) || fields.push(field), entry2.variables.set(v10, fields);
    }
    return fill ? fillVariables(s, fill) : { text: s, filled: !1 };
  }, xv2 = (kind, key, s) => {
    let out2 = x2(`${kind}.${key}`, s);
    return out2.filled && entry2.expanded.add(key), out2.text;
  }, type = typeof r.type == "string" ? r.type : null;
  if (type && !["stdio", "http", "sse", "streamable-http"].includes(type))
    return entry2.skipReason = "unsupported_transport", entry2;
  if (typeof r.url == "string" || type === "http" || type === "sse" || type === "streamable-http") {
    if (entry2.transport = type === "sse" ? "sse" : "http", typeof r.url != "string")
      return entry2.skipReason = "invalid_entry", entry2;
    entry2.url = x2("url", r.url).text.trim(), entry2.destination = urlDestination(entry2.url);
    let reason = checkMcpUrl(project2 && !fill ? entry2.url.replace(VAR_RE2, "x") : entry2.url);
    if (reason)
      return entry2.skipReason = reason === "cloud_connector" || reason === "model_endpoint" || reason === "model_api_path" ? reason : "invalid_url", entry2;
    let headers = stringRecord(r.headers);
    if (headers === null)
      return entry2.skipReason = "invalid_entry", entry2;
    for (let [k2, v10] of Object.entries(headers)) entry2.headers[k2] = xv2("headers", k2, v10);
  } else {
    if (entry2.transport = "stdio", typeof r.command != "string" || !r.command.trim())
      return entry2.skipReason = "invalid_entry", entry2;
    if (entry2.command = x2("command", r.command).text.trim(), r.args !== void 0) {
      if (!Array.isArray(r.args) || r.args.some((a) => typeof a != "string" && typeof a != "number"))
        return entry2.skipReason = "invalid_entry", entry2;
      entry2.args = r.args.map((a, i) => x2(`args[${i}]`, String(a)).text);
    }
    let env2 = stringRecord(r.env);
    if (env2 === null)
      return entry2.skipReason = "invalid_entry", entry2;
    for (let [k2, v10] of Object.entries(env2)) {
      if (!ENV_KEY_RE2.test(k2)) {
        entry2.warnings.push(`invalid_env_dropped:${k2.slice(0, 64)}`);
        continue;
      }
      if (MCP_RESERVED_ENV_RE.test(k2)) {
        entry2.warnings.push(`reserved_env_dropped:${k2}`);
        continue;
      }
      entry2.env[k2] = xv2("env", k2, v10);
    }
    entry2.launcher = detectLauncher(entry2.command, entry2.args), entry2.launcher?.kind === "npx" && entry2.warnings.push("install_required"), entry2.launcher?.kind === "unmanaged" && entry2.warnings.push(`downloads_on_start:${entry2.launcher.tool}`);
  }
  return isReservedMcpName(name40) || isReservedMcpName(sanitizeName(name40)) ? (entry2.skipReason = "reserved_name", entry2) : (entry2.importable = !0, entry2);
}
function parseMcpConfigText(text9, opts = {}) {
  if (typeof text9 != "string") return { error: "invalid_json", entries: [] };
  if (Buffer.byteLength(text9, "utf8") > CONFIG_FILE_MAX_BYTES) return { error: "too_large", entries: [] };
  let json3;
  try {
    json3 = JSON.parse(text9.replace(/^﻿/, ""));
  } catch {
    return { error: "invalid_json", entries: [] };
  }
  if (!json3 || typeof json3 != "object" || Array.isArray(json3)) return { error: "invalid_json", entries: [] };
  let servers = json3.mcpServers;
  if (servers === void 0) return { error: "no_servers", entries: [] };
  if (!servers || typeof servers != "object" || Array.isArray(servers)) return { error: "invalid_json", entries: [] };
  let entries = Object.entries(servers).slice(0, 200).map(([name40, raw2]) => parseEntry(name40, raw2, opts));
  return entries.length === 0 ? { error: "no_servers", entries: [] } : { error: null, entries };
}
function isVariableTemplate(value) {
  let literal2 = value.replace(VAR_RE2, "");
  return literal2 !== value && literal2.replace(/^\s*(?:Bearer|Basic|Token|token)\b/, "").trim().length < 8;
}
function previewPairs(values2, expanded = /* @__PURE__ */ new Set(), templates = !1) {
  return Object.entries(values2).map(([key, value]) => !(templates && !expanded.has(key) && isVariableTemplate(value)) && pairIsSecret(key, value, expanded.has(key)) ? { key, secret: !0, value: null, masked: maskSecret(value) } : { key, secret: !1, value, masked: null });
}
/** Variables that decide which program or which code a command really runs, or where it loads it from. */
const CODE_VARIABLE = /^(?!NODE_(?:ENV|DEBUG|NO_WARNINGS)$|PYTHON(?:UNBUFFERED|IOENCODING|UTF8|DONTWRITEBYTECODE)$)(?:PATH|PATHEXT|COMSPEC|SHELL|BASH_ENV|BASH_FUNC_.*|PROMPT_COMMAND|LD_.*|DYLD_.*|GCONV_PATH|NODE_.*|NPM_CONFIG_.*|YARN_.*|PNPM_.*|COREPACK_.*|BUN_.*|DENO_.*|ELECTRON_.*|TS_NODE_.*|TSX_.*|PYTHON.*|PIP_.*|UV_.*|VIRTUAL_ENV|CONDA_.*|PERL.*|RUBY.*|GEM_.*|BUNDLE_.*|PHPRC|PHP_INI_.*|LUA_.*|R_(?:PROFILE|ENVIRON|HOME|LIBS).*|JAVA_.*|_JAVA_OPTIONS|JDK_.*|CLASSPATH|MAVEN_.*|GRADLE_.*|DOTNET_.*|CORECLR_.*|COR_.*|PSMODULEPATH|GO(?:PATH|ROOT|BIN|FLAGS|PROXY|ENV|TOOLCHAIN)|CARGO_.*|RUSTC?_.*|RUSTFLAGS|GIT_.*|SSH_ASKPASS|SUDO_ASKPASS|EDITOR|VISUAL|PAGER|BROWSER|DOCKER_.*)$/i;
/** Text for the screen: a token in it is not shown, the rest is. */
const withoutTokens = (text) => TOKEN_PATTERNS.reduce((t, re) => t.replace(re, "***"), text).replace(/(:\/\/[^/\s:@]*:)[^@\s/]+@/g, "$1***@");
/**
 * Variables or headers as an approval shows them: every name, the value unless it is a secret. `runs`: the variable
 * decides which code runs; its value is always shown, whatever it looks like, only without a token in it.
 */
function shownPairs(values, expanded, templates = !0) {
  return previewPairs(stringRecord(values) ?? {}, expanded, templates).map((p) => {
    let runs = CODE_VARIABLE.test(p.key) && (!looksSecret(p.key) || /ASKPASS$|^GIT_CONFIG_KEY_\d+$/i.test(p.key)), value = runs && p.secret ? String(values[p.key]) : p.value;
    return { ...p, ...runs && p.secret ? { secret: !1, masked: null } : {}, value: value === null ? null : withoutTokens(value).slice(0, 2e3), ...runs ? { runs: !0 } : {} };
  });
}
/** What the user saw of an entry, one digest for each part, to say later what is new about it. */
function entryParts(entry2, key) {
  let digest = (value) => crypto.createHmac("sha256", key).update(JSON.stringify(value)).digest("hex").slice(0, 16);
  return { target: digest([entry2.transport, entry2.command, entry2.args, entry2.url]), pairs: Object.fromEntries(Object.entries({ ...entry2.env, ...entry2.headers }).map(([k2, v10]) => [k2, digest([k2, v10])])) };
}
function sanitizeName(name40) {
  let n = name40.normalize("NFKC").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^[-_]+/, "").slice(0, 64);
  return n = n.replace(/-+$/, ""), MCP_NAME_RE.test(n) ? n : "server";
}
function freeName(base7, taken) {
  if (!taken(base7)) return base7;
  for (let i = 2; i < 1e3; i++) {
    let candidate = `${base7.slice(0, 60)}-${i}`;
    if (!taken(candidate)) return candidate;
  }
  return `${base7.slice(0, 50)}-${Date.now() % 1e5}`;
}
function entryToInput(entry2, name40, extra = {}) {
  let pairs2 = (rec) => Object.entries(rec).map(([key, value]) => ({ key, value, secret: pairIsSecret(key, value, entry2.expanded.has(key)) })), base7 = { name: name40, scope: extra.scope ?? "user", projectId: extra.projectId ?? null, enabled: extra.enabled ?? !0 };
  return entry2.transport === "stdio" ? { ...base7, transport: "stdio", command: entry2.command ?? "", args: entry2.args, env: pairs2(entry2.env) } : { ...base7, transport: entry2.transport ?? "http", url: entry2.url ?? "", headers: Object.entries(entry2.headers).map(([key, value]) => ({ key, value, secret: pairIsSecret(key, value, entry2.expanded.has(key)) || /^(authorization|cookie)$/i.test(key) })) };
}
let CONFIG_FILE_MAX_BYTES, ENV_KEY_RE2, VAR_RE2, VAR_NAME_RE, SECRET_VALUE_RE;





    CONFIG_FILE_MAX_BYTES = 1024 * 1024, ENV_KEY_RE2 = /^[A-Za-z_][A-Za-z0-9_]*$/, VAR_RE2 = /\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g, VAR_NAME_RE = /\$\{([A-Za-z_][A-Za-z0-9_]*)/g, SECRET_VALUE_RE = /^(?:sk-|ghp_|gho_|ghs_|github_pat_|glpat-|xox[abpr]-|AKIA|ASIA|AIza|eyJ|Bearer\s)/;

export { CONFIG_FILE_MAX_BYTES, ENV_KEY_RE2, SECRET_VALUE_RE, VAR_NAME_RE, VAR_RE2, allowedExpansionEnv, entryToInput, expansionEnv, fillVariables, freeName, isReservedVariable, isVariableTemplate, lookupVariable, pairIsSecret, parseEntry, parseMcpConfigText, previewPairs, referencedVariables, sanitizeName, shownPairs, entryParts, stringRecord, withoutTokens, urlDestination };
