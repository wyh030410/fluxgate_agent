// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { findProperty, parseJsonc, positionAt, setTopLevelProperty } from "./jsonc";

import fs48 from "node:fs";
import path63 from "node:path";
function launchFilePath(root2) {
  return path63.join(root2, LAUNCH_DIR, LAUNCH_FILE_NAME);
}
function parseLaunchText(text9, filePath = LAUNCH_FILE_NAME) {
  let issues = [], state2 = {
    path: filePath,
    exists: !0,
    syntaxOk: !1,
    version: null,
    autoVerify: !0,
    autoVerifySetting: void 0,
    configurations: [],
    issues
  }, parsed = parseJsonc(text9), at2 = (offset) => offset === null ? { line: null, column: null } : positionAt(text9, offset), issue2 = (i) => {
    let { offset = null, ...rest2 } = i;
    issues.push({ ...rest2, ...at2(offset) });
  };
  if (!parsed.root) {
    let e10 = parsed.error;
    return issues.push({ severity: "error", code: "syntax", message: `launch.json syntax error: ${e10.message}`, path: "", line: e10.line, column: e10.column, configIndex: null, name: null }), state2;
  }
  state2.syntaxOk = !0;
  let root2 = parsed.root;
  if (root2.type !== "object")
    return issue2({ severity: "error", code: "not_object", message: "launch.json must contain a JSON object", path: "", offset: root2.start, configIndex: null, name: null }), state2.syntaxOk = !1, state2;
  for (let d of parsed.duplicates) {
    let m = /^configurations\[(\d+)\]/.exec(d.path);
    issues.push({
      severity: "error",
      code: "duplicate_key",
      message: `duplicate key "${d.key}" at ${d.path}`,
      path: d.path,
      line: d.line,
      column: d.column,
      configIndex: m ? Number(m[1]) : null,
      name: null
    });
  }
  let version4 = findProperty(root2, "version");
  version4 && (version4.value.type !== "string" ? issue2({ severity: "error", code: "field_type", message: '"version" must be a string', path: "version", offset: version4.value.start, configIndex: null, name: null }) : (state2.version = version4.value.value, version4.value.value !== LAUNCH_VERSION && issue2({ severity: "warning", code: "version", message: `unknown launch.json version "${version4.value.value}" (expected "${LAUNCH_VERSION}")`, path: "version", offset: version4.value.start, configIndex: null, name: null })));
  let autoVerify = findProperty(root2, "autoVerify");
  autoVerify && (autoVerify.value.type !== "boolean" ? issue2({ severity: "error", code: "field_type", message: '"autoVerify" must be true or false', path: "autoVerify", offset: autoVerify.value.start, configIndex: null, name: null }) : (state2.autoVerifySetting = autoVerify.value.value, state2.autoVerify = autoVerify.value.value));
  for (let p of root2.properties)
    LAUNCH_TOP_LEVEL_FIELDS.includes(p.key) || issue2({ severity: "warning", code: "unknown_field", message: `unknown top-level field "${p.key}" is ignored`, path: p.key, offset: p.keyStart, configIndex: null, name: null });
  let configurations = findProperty(root2, "configurations");
  if (!configurations)
    return issue2({ severity: "error", code: "configurations_missing", message: 'launch.json needs a "configurations" array', path: "configurations", offset: root2.start, configIndex: null, name: null }), state2;
  if (configurations.value.type !== "array")
    return issue2({ severity: "error", code: "configurations_type", message: '"configurations" must be an array', path: "configurations", offset: configurations.value.start, configIndex: null, name: null }), state2;
  configurations.value.items.forEach((node, index) => {
    let cfg = validateConfiguration(node, index, issue2);
    cfg && state2.configurations.push(cfg);
  });
  let byName = /* @__PURE__ */ new Map();
  for (let c10 of state2.configurations) c10.name && byName.set(c10.name, [...byName.get(c10.name) ?? [], c10]);
  for (let [name40, list] of byName)
    if (!(list.length < 2))
      for (let c10 of list) {
        let node = configurations.value.items[c10.index], prop = findProperty(node, "name");
        issue2({ severity: "error", code: "duplicate_name", message: `configuration name "${name40}" is used ${list.length} times; names must be unique`, path: `configurations[${c10.index}].name`, offset: prop?.value.start ?? node.start, configIndex: c10.index, name: name40 });
      }
  return state2;
}
function validateConfiguration(node, index, issue2) {
  let base7 = `configurations[${index}]`;
  if (node.type !== "object")
    return issue2({ severity: "error", code: "configuration_type", message: `${base7} must be an object`, path: base7, offset: node.start, configIndex: index, name: null }), null;
  let cfg = { index, name: null }, nameProp = findProperty(node, "name"), name40 = nameProp?.value.type === "string" && nameProp.value.value.trim() ? nameProp.value.value : null;
  cfg.name = name40;
  let err = (code, message, field, offset, extra = {}) => issue2({ severity: "error", code, message, path: field ? `${base7}.${field}` : base7, offset, configIndex: index, name: name40, ...extra }), warn = (code, message, field, offset, extra = {}) => issue2({ severity: "warning", code, message, path: field ? `${base7}.${field}` : base7, offset, configIndex: index, name: name40, ...extra });
  nameProp ? nameProp.value.type !== "string" ? err("field_type", '"name" must be a string', "name", nameProp.value.start) : name40 || err("name_missing", '"name" must not be empty', "name", nameProp.value.start) : err("name_missing", `${base7} needs a "name"`, "", node.start);
  let str16 = (field) => {
    let p = findProperty(node, field);
    if (p) {
      if (p.value.type !== "string") {
        err("field_type", `"${field}" must be a string`, field, p.value.start);
        return;
      }
      if (!p.value.value.trim()) {
        err("field_type", `"${field}" must not be empty`, field, p.value.start);
        return;
      }
      return p.value.value;
    }
  }, strArray = (field) => {
    let p = findProperty(node, field);
    if (p) {
      if (p.value.type !== "array" || p.value.items.some((i) => i.type !== "string")) {
        let bad3 = p.value.type === "array" ? p.value.items.find((i) => i.type !== "string") : p.value;
        err("field_type", `"${field}" must be an array of strings`, field, bad3.start);
        return;
      }
      return p.value.items.map((i) => i.value);
    }
  }, runtimeExecutable = str16("runtimeExecutable"), runtimeArgs = strArray("runtimeArgs"), program = str16("program"), args = strArray("args"), cwd = str16("cwd"), url2 = str16("url");
  runtimeExecutable !== void 0 && (cfg.runtimeExecutable = runtimeExecutable), runtimeArgs !== void 0 && (cfg.runtimeArgs = runtimeArgs), program !== void 0 && (cfg.program = program), args !== void 0 && (cfg.args = args), cwd !== void 0 && (cfg.cwd = cwd);
  let portProp = findProperty(node, "port");
  portProp && (portProp.value.type !== "number" ? err("field_type", '"port" must be a number', "port", portProp.value.start) : !Number.isInteger(portProp.value.value) || portProp.value.value < 1 || portProp.value.value > 65535 ? err("port_range", '"port" must be a whole number from 1 to 65535', "port", portProp.value.start) : cfg.port = portProp.value.value);
  let autoPortProp = findProperty(node, "autoPort");
  autoPortProp && (autoPortProp.value.type !== "boolean" ? err("field_type", '"autoPort" must be true or false', "autoPort", autoPortProp.value.start) : cfg.autoPort = autoPortProp.value.value);
  let envProp = findProperty(node, "env");
  if (envProp)
    if (envProp.value.type !== "object")
      err("field_type", '"env" must be an object of strings', "env", envProp.value.start);
    else {
      let env2 = {}, ok3 = !0;
      for (let p of envProp.value.properties) {
        if (!p.key || /[=\0]/.test(p.key)) {
          err("env_name", `invalid environment variable name ${JSON.stringify(p.key)}`, `env.${p.key}`, p.keyStart), ok3 = !1;
          continue;
        }
        if (p.value.type !== "string") {
          err("field_type", `env "${p.key}" must be a string`, `env.${p.key}`, p.value.start), ok3 = !1;
          continue;
        }
        env2[p.key] = p.value.value, SECRET_KEY_RE.test(p.key) && p.value.value && warn("env_secret", `env "${p.key}" looks like a secret; launch.json is committed to the repository, set secrets in your user or system environment instead`, `env.${p.key}`, p.keyStart);
      }
      ok3 && (cfg.env = env2);
    }
  if (url2 !== void 0) {
    let check3 = checkPreviewUrl(url2, cfg.port ?? DEFAULT_PREVIEW_PORT), urlProp = findProperty(node, "url");
    check3.ok ? cfg.url = url2 : err(check3.code, check3.message, "url", urlProp.value.start, check3.fix ? { fix: check3.fix } : {});
  }
  let programProp = findProperty(node, "program"), execProp = findProperty(node, "runtimeExecutable");
  programProp && execProp && err("program_conflict", 'use either "program" (a Node script) or "runtimeExecutable" (a command), not both', "program", programProp.keyStart);
  let argsProp = findProperty(node, "args");
  argsProp && !programProp && warn("args_without_program", '"args" is only used together with "program" and is ignored here', "args", argsProp.keyStart);
  let rtArgsProp = findProperty(node, "runtimeArgs");
  rtArgsProp && !execProp && err("runtime_args_without_executable", '"runtimeArgs" needs "runtimeExecutable"', "runtimeArgs", rtArgsProp.keyStart), !programProp && !execProp && !findProperty(node, "url") && err("no_command_or_url", `${base7} needs "runtimeExecutable", "program" or "url"`, "", node.start);
  for (let p of node.properties)
    LAUNCH_FIELDS.includes(p.key) || warn("unknown_field", `unknown field "${p.key}" is ignored`, p.key, p.keyStart);
  return cfg;
}
function isLocalPreviewHost(hostname3) {
  let h = hostname3.toLowerCase().replace(/\.$/, "");
  return h === "localhost" || h.endsWith(".localhost") || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h) || h === "[::1]" || h === "::1";
}
function effectivePortOf(u2) {
  return Number(u2.port) || (u2.protocol === "https:" ? 443 : 80);
}
function checkPreviewUrl(raw2, port3) {
  let u2;
  try {
    u2 = new URL(raw2.trim());
  } catch {
    return { ok: !1, code: "url_invalid", message: `url "${raw2}" is not a valid absolute URL` };
  }
  if (u2.protocol !== "http:" && u2.protocol !== "https:")
    return { ok: !1, code: "url_scheme", message: `url "${raw2}" uses ${u2.protocol.replace(/:$/, "")}; only http and https are allowed` };
  if (u2.username || u2.password) {
    let clean3 = new URL(u2.href);
    return clean3.username = "", clean3.password = "", { ok: !1, code: "url_credentials", message: `url "${raw2}" must not contain a user name or password`, fix: clean3.href };
  }
  if (u2.hostname === "0.0.0.0" || u2.hostname === "[::]") {
    let fixed = new URL(u2.href);
    return fixed.hostname = "localhost", { ok: !1, code: "url_any_address", message: `url "${raw2}" uses an any-address host; use localhost`, fix: fixed.origin };
  }
  if (!isLocalPreviewHost(u2.hostname)) return { ok: !0, href: u2.href, origin: u2.origin, local: !1 };
  let effectivePort = u2.port ? Number(u2.port) : u2.protocol === "https:" ? 443 : 80, fixUrl = `${u2.protocol}//${u2.hostname}:${port3}`;
  if (u2.pathname && u2.pathname !== "/" || u2.search || u2.hash || raw2.trim().endsWith("?") || raw2.trim().endsWith("#")) {
    let origin = effectivePort === port3 ? u2.origin : fixUrl;
    return {
      ok: !1,
      code: "url_local_path",
      message: `localhost url "${raw2}" must be the server's origin only (no path or query); use "${origin}" and ask to navigate to the page after the preview opens`,
      fix: origin
    };
  }
  return effectivePort !== port3 ? { ok: !1, code: "url_local_port", message: `localhost url "${raw2}" uses port ${effectivePort} but the entry's port is ${port3}; use "${fixUrl}" or change "port"`, fix: fixUrl } : { ok: !0, href: u2.href, origin: u2.origin, local: !0 };
}
function readLaunchFile(root2) {
  let file4 = launchFilePath(root2), text9;
  try {
    let st2 = fs48.statSync(file4);
    if (!st2.isFile()) throw Object.assign(new Error("not a file"), { code: "EISDIR" });
    if (st2.size > LAUNCH_MAX_BYTES)
      return {
        path: file4,
        exists: !0,
        syntaxOk: !1,
        version: null,
        autoVerify: !0,
        autoVerifySetting: void 0,
        configurations: [],
        issues: [{ severity: "error", code: "too_large", message: `launch.json is larger than ${LAUNCH_MAX_BYTES} bytes`, path: "", line: null, column: null, configIndex: null, name: null }]
      };
    text9 = fs48.readFileSync(file4, "utf8");
  } catch (err) {
    return err.code === "ENOENT" ? { path: file4, exists: !1, syntaxOk: !0, version: null, autoVerify: !0, autoVerifySetting: void 0, configurations: [], issues: [] } : {
      path: file4,
      exists: !0,
      syntaxOk: !1,
      version: null,
      autoVerify: !0,
      autoVerifySetting: void 0,
      configurations: [],
      issues: [{ severity: "error", code: "read_failed", message: `launch.json could not be read: ${err.message}`, path: "", line: null, column: null, configIndex: null, name: null }]
    };
  }
  return parseLaunchText(text9, file4);
}
function blockingIssues(state2, configIndex) {
  return state2.issues.filter((i) => i.severity === "error" && (i.configIndex === null || i.configIndex === configIndex));
}
function findConfiguration(state2, name40) {
  let hits = state2.configurations.filter((c10) => c10.name === name40);
  return hits.length === 1 ? hits[0] : hits[0] ?? null;
}
function sameOrInside4(child, parent, win) {
  let norm3 = (p) => {
    let s = path63.resolve(p);
    return win && (s = s.toLowerCase()), s.endsWith(path63.sep) ? s : s + path63.sep;
  };
  return norm3(child).startsWith(norm3(parent));
}
function realpathOr(p) {
  try {
    return fs48.realpathSync.native(p);
  } catch {
    return path63.resolve(p);
  }
}
function commandBaseName(executable) {
  return path63.basename(executable).replace(/\.(cmd|exe|bat|ps1)$/i, "").toLowerCase();
}
function packageScriptOf(executable, args) {
  let base7 = commandBaseName(executable);
  if (!PACKAGE_MANAGERS.includes(base7)) return null;
  let manager = base7, positional = args.filter((a) => !a.startsWith("-")), first2 = positional[0];
  return first2 ? first2 === "run" || first2 === "run-script" ? positional[1] ? { manager, script: positional[1] } : null : manager === "npm" ? ["start", "test", "stop", "restart"].includes(first2) ? { manager, script: first2 } : null : (/* @__PURE__ */ new Set(["install", "add", "remove", "upgrade", "init", "create", "exec", "dlx", "x", "link", "unlink", "global", "why", "info", "publish", "pack", "build-internal"])).has(first2) ? null : { manager, script: first2 } : null;
}
function expandWorkspace(value, root2) {
  let bad3 = null, out2 = value.replace(VAR_RE, (_m2, v10) => v10 === "workspaceFolder" ? root2 : (bad3 ??= v10, _m2));
  return bad3 === null ? { ok: !0, value: out2 } : { ok: !1, variable: bad3 };
}
function resolveLaunchConfiguration(state2, cfg, ctx) {
  let blocking = blockingIssues(state2, cfg.index);
  if (blocking.length > 0) return { ok: !1, issues: blocking };
  let win = (ctx.platform ?? process.platform) === "win32", root2 = path63.resolve(ctx.root), name40 = cfg.name ?? `configuration ${cfg.index + 1}`, base7 = `configurations[${cfg.index}]`, fail12 = (code, message, field) => ({
    ok: !1,
    issues: [{ severity: "error", code, message, path: field ? `${base7}.${field}` : base7, line: null, column: null, configIndex: cfg.index, name: cfg.name }]
  }), cwd = root2;
  if (cfg.cwd !== void 0) {
    let expanded = expandWorkspace(cfg.cwd, root2);
    if (!expanded.ok) return fail12("cwd_variable", `"cwd" uses the unsupported variable \${${expanded.variable}}; only \${workspaceFolder} is supported`, "cwd");
    cwd = path63.resolve(root2, expanded.value);
  }
  let st2 = null;
  try {
    st2 = fs48.statSync(cwd);
  } catch {
    st2 = null;
  }
  if (!st2 || !st2.isDirectory()) return fail12("cwd_missing", `working folder "${cwd}" does not exist`, "cwd");
  let realCwd = realpathOr(cwd);
  if (![root2, ...ctx.authorizedDirs ?? []].map(realpathOr).some((dir) => sameOrInside4(realCwd, dir, win)))
    return fail12("cwd_outside", `working folder "${cwd}" is outside the project; add it as an extra folder of the session or move the server into the project`, "cwd");
  let port3 = cfg.port ?? DEFAULT_PREVIEW_PORT, url2 = cfg.url ?? `http://localhost:${port3}`, urlCheck = checkPreviewUrl(url2, port3);
  if (!urlCheck.ok) return fail12(urlCheck.code, urlCheck.message, "url");
  let launch = {
    name: name40,
    mode: "attach",
    executable: null,
    args: [],
    program: null,
    cwd: realCwd,
    port: port3,
    portExplicit: cfg.port !== void 0,
    autoPort: cfg.autoPort,
    env: { ...cfg.env ?? {} },
    url: urlCheck.href,
    urlLocal: urlCheck.local,
    urlExplicit: cfg.url !== void 0,
    packageScript: null,
    commandLine: null
  };
  if (cfg.program !== void 0) {
    let expanded = expandWorkspace(cfg.program, root2);
    if (!expanded.ok) return fail12("cwd_variable", `"program" uses the unsupported variable \${${expanded.variable}}`, "program");
    let programPath = path63.resolve(realCwd, expanded.value);
    try {
      if (!fs48.statSync(programPath).isFile()) throw new Error("not a file");
    } catch {
      return fail12("program_missing", `program "${cfg.program}" was not found at ${programPath}`, "program");
    }
    launch.mode = "program", launch.program = programPath, launch.args = [...cfg.args ?? []], launch.commandLine = ["node", cfg.program, ...launch.args].join(" ");
  } else if (cfg.runtimeExecutable !== void 0) {
    let expanded = expandWorkspace(cfg.runtimeExecutable, root2);
    if (!expanded.ok) return fail12("cwd_variable", `"runtimeExecutable" uses the unsupported variable \${${expanded.variable}}`, "runtimeExecutable");
    launch.mode = "command", launch.executable = expanded.value, launch.args = (cfg.runtimeArgs ?? []).map((a) => expandWorkspace(a, root2)).map((r, k2) => r.ok ? r.value : cfg.runtimeArgs[k2]), launch.packageScript = packageScriptOf(expanded.value, launch.args), launch.commandLine = [cfg.runtimeExecutable, ...cfg.runtimeArgs ?? []].join(" ");
  }
  let warnings = state2.issues.filter((i) => i.severity === "warning" && (i.configIndex === null || i.configIndex === cfg.index));
  return { ok: !0, launch, warnings };
}
function writeAtomic(file4, text9) {
  fs48.mkdirSync(path63.dirname(file4), { recursive: !0 });
  let tmp = `${file4}.${process.pid}.${Date.now()}.tmp`;
  fs48.writeFileSync(tmp, text9, "utf8"), fs48.renameSync(tmp, file4);
}
function writeAutoVerify(root2, enabled) {
  let file4 = launchFilePath(root2), current = readLaunchFile(root2);
  if (!current.exists)
    return enabled ? current : (writeAtomic(file4, `${JSON.stringify({ version: LAUNCH_VERSION, autoVerify: !1, configurations: [] }, null, 2)}
`), readLaunchFile(root2));
  if (!current.syntaxOk) throw new LaunchWriteError("launch.json has errors; fix it before changing auto-verify", "invalid_file");
  let text9 = fs48.readFileSync(file4, "utf8");
  if (enabled && current.autoVerifySetting === void 0) return current;
  let next = setTopLevelProperty(text9, "autoVerify", enabled);
  if (next === null) throw new LaunchWriteError("launch.json cannot be edited safely", "invalid_file");
  return next !== text9 && writeAtomic(file4, next), readLaunchFile(root2);
}
function launchFileText(configurations) {
  return `${JSON.stringify({ version: LAUNCH_VERSION, configurations }, null, 2)}
`;
}
function createLaunchFile(root2, configurations) {
  let file4 = launchFilePath(root2);
  if (fs48.existsSync(file4)) throw new LaunchWriteError("launch.json already exists; it is not overwritten", "exists");
  return writeAtomic(file4, launchFileText(configurations)), readLaunchFile(root2);
}
let LAUNCH_DIR, LAUNCH_FILE_NAME, LAUNCH_VERSION, DEFAULT_PREVIEW_PORT, LAUNCH_FIELDS, LAUNCH_TOP_LEVEL_FIELDS, PACKAGE_MANAGERS, LAUNCH_MAX_BYTES, SECRET_KEY_RE, VAR_RE, LaunchWriteError;

    LAUNCH_DIR = ".claude", LAUNCH_FILE_NAME = "launch.json", LAUNCH_VERSION = "0.0.1", DEFAULT_PREVIEW_PORT = 3e3, LAUNCH_FIELDS = ["name", "runtimeExecutable", "runtimeArgs", "port", "cwd", "env", "autoPort", "program", "args", "url"], LAUNCH_TOP_LEVEL_FIELDS = ["version", "autoVerify", "configurations"], PACKAGE_MANAGERS = ["npm", "yarn", "pnpm", "bun"], LAUNCH_MAX_BYTES = 256 * 1024;
    SECRET_KEY_RE = /(secret|token|passw(or)?d|api[_-]?key|private[_-]?key|access[_-]?key|credential|auth)/i;
    VAR_RE = /\$\{([^}]*)\}/g;
    LaunchWriteError = class extends Error {
      constructor(message, reason) {
        super(message);
        this.reason = reason;
      }
      reason;
    };

export { DEFAULT_PREVIEW_PORT, LAUNCH_DIR, LAUNCH_FIELDS, LAUNCH_FILE_NAME, LAUNCH_MAX_BYTES, LAUNCH_TOP_LEVEL_FIELDS, LAUNCH_VERSION, LaunchWriteError, PACKAGE_MANAGERS, SECRET_KEY_RE, VAR_RE, blockingIssues, checkPreviewUrl, commandBaseName, createLaunchFile, effectivePortOf, expandWorkspace, findConfiguration, isLocalPreviewHost, launchFilePath, launchFileText, packageScriptOf, parseLaunchText, readLaunchFile, realpathOr, resolveLaunchConfiguration, sameOrInside4, validateConfiguration, writeAtomic, writeAutoVerify };
