// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { PLUGIN_COMPONENT_NAME_RE } from "../../contracts/plugins";
import { WorkbenchError } from "../../errors";
import { frontmatterHas } from "../../folder-setup/frontmatter";
import { parseItem } from "../../folder-setup/scan";
import { shownPairs } from "../mcp/config-file";
import { collectCustomPaths } from "./custom-paths";
import { sentWith } from "../../runners/http-hook";
import { hookSpecId, parseDependencies, parseHookSpec, parseLspServers, parseOptions } from "./extras";
import { isInside2, readRegularFileNoFollow } from "./snapshot";

import crypto11 from "node:crypto";
import fs63 from "node:fs";
import path80 from "node:path";
function invalid4(message, hint = "plugin_manifest_invalid") {
  return new WorkbenchError("INVALID_COMMAND", message, { hint });
}
function isValidComponentName(name40) {
  return typeof name40 == "string" && PLUGIN_COMPONENT_NAME_RE.test(name40) && !WIN_RESERVED_RE2.test(name40) && !/[. ]$/.test(name40);
}
function pluginHookId(event, matcher2, command) {
  return crypto11.createHash("sha256").update(`${event}\0${matcher2 ?? ""}\0${command}`).digest("hex");
}
function assessHookRisk(command) {
  return CHAIN_RE.test(command) || HIGH_RE.test(command) ? "high" : LOW_RE.test(command) ? "low" : "medium";
}
function lstatOrNull2(p) {
  try {
    return fs63.lstatSync(p);
  } catch {
    return null;
  }
}
function isFile3(p) {
  let st2 = lstatOrNull2(p);
  return !!st2 && st2.isFile() && !st2.isSymbolicLink();
}
function isDir(p) {
  let st2 = lstatOrNull2(p);
  return !!st2 && st2.isDirectory() && !st2.isSymbolicLink();
}
function readText(p, max3) {
  return readRegularFileNoFollow(p, max3).toString("utf8").replace(/^﻿/, "");
}
function readJson3(p, max3) {
  let text9 = readText(p, max3);
  try {
    return JSON.parse(text9);
  } catch {
    throw invalid4(`invalid JSON: ${path80.basename(p)}`);
  }
}
function resolveInside(root2, rel) {
  if (typeof rel != "string" || !rel || path80.isAbsolute(rel) || /^[\\/]/.test(rel) || /^[A-Za-z]:/.test(rel)) return null;
  let full = path80.resolve(root2, rel);
  return isInside2(full, root2) ? full : null;
}
function relPosix(root2, full) {
  return path80.relative(root2, full).split(path80.sep).join("/");
}
function isObject5(v10) {
  return typeof v10 == "object" && v10 !== null && !Array.isArray(v10);
}
function str12(v10, max3 = 500) {
  return typeof v10 == "string" && v10 ? v10.slice(0, max3) : void 0;
}
function markdownProblem(full) {
  let text9;
  try {
    text9 = readText(full, MAX_MARKDOWN_BYTES);
  } catch {
    return { problem: "unreadable" };
  }
  if (frontmatterHas(text9, ["hooks", "mcpServers", "mcp_servers"])) return { problem: "frontmatter_hooks" };
  let { description } = parseItem(text9);
  return description ? { description: description.slice(0, 300) } : {};
}
function addUnknown(c10, name40, reason) {
  let list = c10.components.unknown ??= [];
  list.length < MAX_LISTED && list.push({ name: name40.slice(0, 200), reason });
}
function pushHook(c10, h) {
  let hooks2 = c10.components.hooks ??= [];
  if (hooks2.length >= MAX_HOOKS) throw invalid4("too many hooks", "plugin_too_large");
  hooks2.push(h);
}
function parseHooksObject(c10, obj2, origin) {
  if (!isObject5(obj2)) {
    addUnknown(c10, origin, "invalid_hooks");
    return;
  }
  let map3 = isObject5(obj2.hooks) ? obj2.hooks : obj2;
  for (let [event, groups] of Object.entries(map3))
    if (Array.isArray(groups)) {
      if (!/^[A-Za-z]{1,64}$/.test(event)) {
        addUnknown(c10, `${origin}:${event}`, "invalid_hook_event");
        continue;
      }
      for (let group2 of groups) {
        if (!isObject5(group2)) continue;
        let matcher2 = str12(group2.matcher), list = Array.isArray(group2.hooks) ? group2.hooks : [group2];
        for (let h of list) {
          if (!isObject5(h)) continue;
          let type = typeof h.type == "string" ? h.type : "command";
          let timeout = typeof h.timeout == "number" && Number.isFinite(h.timeout) ? Math.min(600, Math.max(1, Math.round(h.timeout))) : void 0, own = parseHookSpec(event, h);
          if (own) {
            pushHook(c10, { event, ...matcher2 ? { matcher: matcher2 } : {}, command: own.text.slice(0, MAX_COMMAND_CHARS), spec: own.spec, ...timeout ? { timeoutSec: timeout } : {}, ...own.problem ?? (/\$\{user_config\./.test(JSON.stringify(own.spec)) ? "user_config" : null) ? { problem: own.problem ?? "user_config" } : {} });
            continue;
          }
          if (type !== "command" || typeof h.command != "string" || !h.command.trim()) {
            addUnknown(c10, `${origin}:${event}:${type}`, "hook_type_not_supported");
            continue;
          }
          if (h.command.length > MAX_COMMAND_CHARS) {
            addUnknown(c10, `${origin}:${event}`, "hook_command_too_long");
            continue;
          }
          // Forms of a command we do not start. An option in the text would be read by the shell as code; the hook gets it as a variable.
          let problem = Array.isArray(h.args) ? "args" : h.shell === "powershell" ? "powershell" : typeof h.if == "string" ? "if" : /\$\{user_config\./.test(h.command) ? "user_config" : null;
          pushHook(c10, { event, ...matcher2 ? { matcher: matcher2 } : {}, command: h.command, ...timeout ? { timeoutSec: timeout } : {}, ...problem ? { problem } : {} });
        }
      }
    }
}
function readHooksFile(c10, full) {
  let rel = relPosix(c10.root, full);
  if (!c10.readFiles.has(rel)) {
    if (c10.readFiles.add(rel), !isFile3(full)) {
      addUnknown(c10, rel, "missing_file");
      return;
    }
    parseHooksObject(c10, readJson3(full, MAX_CONFIG_BYTES), rel);
  }
}
function mergeMcpServers2(c10, obj2, origin) {
  if (!isObject5(obj2)) {
    addUnknown(c10, origin, "invalid_mcp_config");
    return;
  }
  let map3 = isObject5(obj2.mcpServers) ? obj2.mcpServers : obj2;
  for (let [name40, entry2] of Object.entries(map3)) {
    if (!isObject5(entry2)) {
      addUnknown(c10, `${origin}:${name40}`, "invalid_mcp_entry");
      continue;
    }
    if (Object.keys(c10.mcpServers).length >= MAX_MCP_SERVERS) {
      addUnknown(c10, `${origin}:${name40}`, "too_many_mcp_servers");
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(c10.mcpServers, name40)) {
      addUnknown(c10, `${origin}:${name40}`, "duplicate_mcp_server");
      continue;
    }
    c10.mcpServers[name40] = entry2;
    let type = typeof entry2.type == "string" ? entry2.type : "", transport = type === "sse" ? "sse" : typeof entry2.url == "string" || type === "http" || type === "streamable-http" ? "http" : "stdio";
    (c10.components.mcp ??= []).push({
      name: name40.slice(0, 64),
      transport,
      ...transport === "stdio" && typeof entry2.command == "string" ? { command: entry2.command.slice(0, 500), args: (Array.isArray(entry2.args) ? entry2.args : []).filter((a) => typeof a == "string").map((a) => a.slice(0, 500)).slice(0, 50) } : {},
      ...transport !== "stdio" && typeof entry2.url == "string" ? { url: entry2.url.slice(0, 500) } : {},
      env: shownPairs(transport === "stdio" ? entry2.env : entry2.headers),
      // What an update is compared by: arguments, variables and headers count, too.
      digest: crypto11.createHash("sha256").update(JSON.stringify(entry2)).digest("hex").slice(0, 16)
    });
  }
}
function readMcpFile(c10, full) {
  let rel = relPosix(c10.root, full);
  if (!c10.readFiles.has(rel)) {
    if (c10.readFiles.add(rel), !isFile3(full)) {
      addUnknown(c10, rel, "missing_file");
      return;
    }
    mergeMcpServers2(c10, readJson3(full, MAX_CONFIG_BYTES), rel);
  }
}
/** commands/**.md; a command in a subfolder is called folder:name, as in Claude Code. */
function collectCommands(c10, dir, at) {
  for (let f of fs63.readdirSync(dir).sort().slice(0, MAX_LISTED)) {
    let full = path80.join(dir, f), file = isFile3(full) && f.endsWith(".md"), parts = [...at, file ? f.slice(0, -3) : f];
    if (!file && !(isDir(full) && at.length < 4)) continue;
    if ((c10.components.commands ?? []).some((c11) => c11.path === relPosix(c10.root, full))) continue;
    if (!isValidComponentName(parts.at(-1))) addUnknown(c10, relPosix(c10.root, full), "invalid_name");
    else if (!file) collectCommands(c10, full, parts);
    else if ((c10.components.commands ?? []).some((c11) => c11.name === parts.join(":"))) addUnknown(c10, relPosix(c10.root, full), "duplicate_name");
    else if ((c10.components.commands ?? []).length < MAX_LISTED) {
      let md2 = markdownProblem(full);
      (c10.components.commands ??= []).push({ name: parts.join(":"), ...md2.description ? { description: md2.description } : {}, path: md2.problem ? null : relPosix(c10.root, full), ...md2.problem ? { problem: md2.problem } : {} });
    }
  }
}
function collectCommon(c10, defaults = !0) {
  defaults && isFile3(path80.join(c10.root, "hooks", "hooks.json")) && readHooksFile(c10, path80.join(c10.root, "hooks", "hooks.json")), defaults && isFile3(path80.join(c10.root, ".mcp.json")) && readMcpFile(c10, path80.join(c10.root, ".mcp.json"));
  let lspFile = path80.join(c10.root, ".lsp.json");
  if (defaults && isFile3(lspFile)) {
    let lsp = null;
    try {
      lsp = readJson3(lspFile, MAX_CONFIG_BYTES);
    } catch {
    }
    parseLspServers(c10, lsp, ".lsp.json");
  }
  let stylesDir = path80.join(c10.root, "output-styles");
  defaults && !c10.ownStyles && isDir(stylesDir) && collectCustomPaths(c10, "outputStyles", "output-styles", "output-styles");
  let commandsDir = path80.join(c10.root, "commands");
  defaults && !c10.ownCommands && isDir(commandsDir) && collectCommands(c10, commandsDir, []);
  for (let entry2 of defaults ? ["bin", "settings.json", "monitors"] : [])
    lstatOrNull2(path80.join(c10.root, entry2)) && addUnknown(c10, entry2, "not_supported");
}
function markdownComponent(c10, name40, rel, description) {
  let label = typeof name40 == "string" ? name40.slice(0, 200) : String(name40);
  if (!isValidComponentName(name40)) return { name: label, ...description ? { description } : {}, path: null, problem: "invalid_name" };
  let full = path80.join(c10.root, ...rel(name40).split("/"));
  if (!isInside2(full, c10.root) || !isFile3(full)) return { name: name40, ...description ? { description } : {}, path: null, problem: "missing_file" };
  let md2 = markdownProblem(full), desc2 = description ?? md2.description;
  return { name: name40, ...desc2 ? { description: desc2 } : {}, path: md2.problem ? null : rel(name40), ...md2.problem ? { problem: md2.problem } : {} };
}
function readHooksOrMcp(c10, key, value, origin) {
  if (Array.isArray(value)) return value.slice(0, 50).forEach((v10) => readHooksOrMcp(c10, key, v10, origin));
  if (key === "lspServers") {
    if (typeof value != "string") return parseLspServers(c10, value, `${origin}:lspServers`);
    let full = resolveInside(c10.root, value), rel = full && relPosix(c10.root, full);
    if (!full) return addUnknown(c10, `${origin}:lspServers`, "path_outside_plugin");
    if (c10.readFiles.has(rel)) return;
    return c10.readFiles.add(rel), isFile3(full) ? parseLspServers(c10, readJson3(full, MAX_CONFIG_BYTES), rel) : addUnknown(c10, rel, "missing_file");
  }
  let hooks2 = key === "hooks";
  if (typeof value == "string") {
    let full = resolveInside(c10.root, value);
    full ? hooks2 ? readHooksFile(c10, full) : readMcpFile(c10, full) : addUnknown(c10, `${origin}:${key}`, "path_outside_plugin");
  } else hooks2 ? parseHooksObject(c10, value, `${origin}:${key}`) : mergeMcpServers2(c10, value, `${origin}:${key}`);
}
/**
 * A plugin in the format of Claude Code. `entry` is its marketplace entry, if it came from one: it adds to plugin.json, or,
 * with `strict: false`, takes its place (then only the parts it names count, if it names any).
 */
function readOfficial(root2, entry) {
  let manifestPath = path80.join(root2, ".claude-plugin", "plugin.json"), own = isFile3(manifestPath) ? readJson3(manifestPath, MAX_MANIFEST_BYTES2) : null;
  if (own !== null && !isObject5(own)) throw invalid4("plugin.json must be an object");
  let parts = (o10) => COMPONENT_KEYS.filter((k2) => o10?.[k2] !== void 0), alone = entry?.strict === !1;
  if (alone && parts(own).length) throw invalid4("both plugin.json and the marketplace entry name the plugin's parts", "plugin_manifest_conflict");
  let raw2 = { ...entry ? { name: entry.name, version: entry.version, description: entry.description, author: entry.author, license: entry.license } : {}, ...own ?? {} };
  if (typeof raw2.name != "string" || !raw2.name.trim()) throw invalid4("plugin.json name required");
  let c10 = { root: root2, components: {}, mcpServers: {}, readFiles: /* @__PURE__ */ new Set() }, custom = [], defaults = !(alone && parts(entry).length), options = raw2.userConfig === void 0 ? [] : parseOptions(raw2.userConfig), needs = parseDependencies(own?.dependencies ?? entry?.dependencies ?? []);
  // Without its options or the plugins it needs it would only half work.
  if (!options) throw invalid4("userConfig is not valid", "plugin_options_invalid");
  if (!needs) throw invalid4("dependencies are not valid", "plugin_dependencies_invalid");
  c10.options = options;
  for (let [origin, from] of [["plugin.json", own ?? {}], ["marketplace.json", Object.fromEntries(parts(entry).map((k2) => [k2, entry[k2]]))]])
    for (let [key, value] of Object.entries(from))
      if (!OFFICIAL_META.has(key))
        if (key === "hooks" || key === "mcpServers" || key === "lspServers") readHooksOrMcp(c10, key, value, origin);
        else key === "commands" || key === "agents" || key === "skills" || key === "outputStyles" ? custom.push([key, value, `${origin}:${key}`]) : addUnknown(c10, `${origin}:${key}`, "unknown_manifest_field");
  c10.ownCommands = custom.some(([key]) => key === "commands"), c10.ownStyles = custom.some(([key]) => key === "outputStyles");
  let skillsDir = path80.join(root2, "skills");
  if (defaults && isDir(skillsDir))
    for (let d of fs63.readdirSync(skillsDir).sort().slice(0, MAX_LISTED))
      isDir(path80.join(skillsDir, d)) && (c10.components.skills ??= []).push(markdownComponent(c10, d, (n) => `skills/${n}/SKILL.md`));
  let agentsDir = path80.join(root2, "agents");
  if (defaults && !custom.some(([key]) => key === "agents") && isDir(agentsDir))
    for (let f of fs63.readdirSync(agentsDir).sort().slice(0, MAX_LISTED))
      !f.endsWith(".md") || !isFile3(path80.join(agentsDir, f)) || (c10.components.agents ??= []).push(markdownComponent(c10, f.slice(0, -3), (n) => `agents/${n}.md`));
  for (let [key, value, origin] of custom) collectCustomPaths(c10, key, value, origin);
  collectCommon(c10, defaults);
  let author = typeof raw2.author == "string" ? raw2.author : isObject5(raw2.author) ? str12(raw2.author.name) : void 0;
  return {
    name: raw2.name.trim().slice(0, 128),
    version: str12(raw2.version, 64) ?? "0.0.0",
    description: str12(raw2.description, 1e3),
    author: author?.slice(0, 200),
    license: str12(raw2.license, 100),
    format: "claude-code",
    permissions: [],
    components: c10.components,
    options,
    dependencies: needs,
    ...Object.keys(c10.mcpServers).length ? { mcpServers: c10.mcpServers } : {}
  };
}
function readWorkbench(root2, raw2) {
  if (!isObject5(raw2)) throw invalid4("manifest must be an object");
  if (typeof raw2.name != "string" || !raw2.name) throw invalid4("manifest.name required");
  if (typeof raw2.version != "string" || !raw2.version) throw invalid4("manifest.version required");
  let comps = isObject5(raw2.components) ? raw2.components : {}, c10 = { root: root2, components: {}, mcpServers: {}, readFiles: /* @__PURE__ */ new Set() }, listed = (v10) => Array.isArray(v10) ? v10.filter(isObject5).slice(0, MAX_LISTED) : [];
  for (let s of listed(comps.skills))
    s.name !== void 0 && (c10.components.skills ??= []).push(markdownComponent(c10, s.name, (n) => `skills/${n}.md`, str12(s.description)));
  for (let a of listed(comps.agents))
    a.name !== void 0 && (c10.components.agents ??= []).push(markdownComponent(c10, a.name, (n) => `agents/${n}.md`, str12(a.description)));
  let mcpMap = {};
  for (let m of listed(comps.mcp))
    typeof m.name != "string" || !m.name || (mcpMap[m.name] = m.transport === "http" || m.transport === "sse" ? { type: m.transport, url: typeof m.url == "string" ? m.url : "" } : { command: typeof m.command == "string" ? m.command : "", ...Array.isArray(m.args) ? { args: m.args.filter((x2) => typeof x2 == "string") } : {} });
  Object.keys(mcpMap).length && mergeMcpServers2(c10, mcpMap, "claude-plugin.json:mcp");
  for (let l2 of listed(comps.lsp))
    typeof l2.name == "string" && l2.name && parseLspServers(c10, { [l2.name.slice(0, 64)]: l2 }, "claude-plugin.json:lsp");
  for (let h of listed(comps.hooks)) {
    if (typeof h.event != "string" || !h.event || typeof h.command != "string" || !h.command) continue;
    if (!/^[A-Za-z]{1,64}$/.test(h.event)) {
      addUnknown(c10, `hook:${h.event}`, "invalid_hook_event");
      continue;
    }
    if (h.command.length > MAX_COMMAND_CHARS) {
      addUnknown(c10, `hook:${h.event}`, "hook_command_too_long");
      continue;
    }
    let matcher2 = str12(h.matcher), timeout = typeof h.timeout == "number" && Number.isFinite(h.timeout) ? Math.min(600, Math.max(1, Math.round(h.timeout))) : void 0;
    pushHook(c10, { event: h.event, ...matcher2 ? { matcher: matcher2 } : {}, command: h.command, ...timeout ? { timeoutSec: timeout } : {} });
  }
  return collectCommon(c10), {
    name: raw2.name.slice(0, 128),
    version: raw2.version.slice(0, 64),
    description: str12(raw2.description, 1e3),
    author: str12(raw2.author, 200),
    license: str12(raw2.license, 100),
    format: "workbench",
    permissions: Array.isArray(raw2.permissions) ? raw2.permissions.filter((p) => typeof p == "string").slice(0, 100) : [],
    components: c10.components,
    ...Object.keys(c10.mcpServers).length ? { mcpServers: c10.mcpServers } : {}
  };
}
function readPluginManifest(dir, entry) {
  if (entry || isFile3(path80.join(dir, ".claude-plugin", "plugin.json"))) return readOfficial(dir, entry);
  let claudePlugin = path80.join(dir, "claude-plugin.json");
  if (isFile3(claudePlugin)) return readWorkbench(dir, readJson3(claudePlugin, MAX_MANIFEST_BYTES2));
  let pkgPath = path80.join(dir, "package.json");
  if (isFile3(pkgPath)) {
    let pkg2 = readJson3(pkgPath, MAX_MANIFEST_BYTES2);
    if (isObject5(pkg2) && isObject5(pkg2.claudePlugin)) {
      let author = typeof pkg2.author == "string" ? pkg2.author : isObject5(pkg2.author) ? pkg2.author.name : void 0;
      return readWorkbench(dir, { name: pkg2.name, version: pkg2.version, description: pkg2.description, author, license: pkg2.license, ...pkg2.claudePlugin });
    }
  }
  throw new WorkbenchError("INVALID_COMMAND", "no plugin manifest found (.claude-plugin/plugin.json, claude-plugin.json or package.json claudePlugin)", { hint: "plugin_manifest_missing" });
}
function buildComponents(manifest) {
  let out2 = [], c10 = manifest.components ?? {};
  for (let s of c10.skills ?? []) {
    let ok3 = !s.problem && typeof s.path == "string";
    out2.push({ kind: "skill", name: s.name, description: s.description, supported: ok3, ...ok3 ? {} : { reason: s.problem ?? "not_loadable" } });
  }
  for (let a of c10.agents ?? []) {
    let ok3 = !a.problem && typeof a.path == "string";
    out2.push({ kind: "agent", name: a.name, description: a.description, supported: ok3, ...ok3 ? {} : { reason: a.problem ?? "not_loadable" } });
  }
  for (let m of c10.mcp ?? [])
    out2.push({ kind: "mcp", name: m.name, transport: m.transport ?? "stdio", command: m.command, args: m.args ?? [], url: m.url, env: m.env ?? [], digest: m.digest, description: m.description, supported: !0 });
  for (let l2 of c10.lsp ?? [])
    // Records from before language servers were read name only one language and no command.
    out2.push({ kind: "lsp", id: l2.id, name: l2.name, language: l2.languages?.join(", ") ?? l2.language, command: l2.config?.command, args: l2.config?.args ?? [], env: shownPairs(l2.config?.env), supported: !!l2.config && !l2.problem, ...l2.config && !l2.problem ? {} : { reason: l2.problem ?? "lsp_not_supported" } });
  for (let s of c10.outputStyles ?? []) {
    let ok3 = !s.problem && typeof s.path == "string";
    out2.push({ kind: "style", name: s.name, description: s.description, supported: ok3, ...ok3 ? {} : { reason: s.problem ?? "not_loadable" } });
  }
  for (let h of c10.hooks ?? [])
    out2.push({
      kind: "hook",
      id: h.spec ? hookSpecId(h.event, h.matcher, h.spec) : pluginHookId(h.event, h.matcher, h.command),
      event: h.event,
      ...h.spec ? { type: h.spec.type, spec: h.spec, ...sentWith(h.spec.headers, h.spec.allowedEnvVars) } : {},
      ...h.matcher ? { matcher: h.matcher } : {},
      command: h.command,
      ...h.timeoutSec ? { timeoutSec: h.timeoutSec } : {},
      riskLevel: h.spec ? "medium" : assessHookRisk(h.command),
      supported: !h.problem,
      ...h.problem ? { reason: h.problem } : {}
    });
  for (let cmd of c10.commands ?? []) {
    let ok3 = !cmd.problem && typeof cmd.path == "string";
    out2.push({ kind: "command", name: cmd.name, description: cmd.description, supported: ok3, ...ok3 ? {} : { reason: cmd.problem ?? "not_loadable" } });
  }
  for (let u2 of c10.unknown ?? []) out2.push({ kind: "unknown", name: u2.name, supported: !1, reason: u2.reason });
  return out2;
}
function duplicateHookIds(components) {
  let seen = /* @__PURE__ */ new Set(), dup = /* @__PURE__ */ new Set();
  for (let c10 of components)
    c10.kind === "hook" && c10.supported && (seen.has(c10.id) && dup.add(c10.id), seen.add(c10.id));
  return [...dup];
}
function previewWarnings(manifest, components) {
  let w = [];
  return components.some((c10) => c10.kind === "lsp" && c10.supported) && w.push("lsp_requires_enablement"), components.some((c10) => c10.kind === "hook" && c10.supported) && w.push("hooks_require_enablement"), components.some((c10) => c10.kind === "mcp") && w.push("mcp_requires_approval"), components.some((c10) => c10.kind !== "mcp" && !c10.supported) && w.push("unsupported_components"), duplicateHookIds(components).length && w.push("duplicate_hook_ids"), w;
}
function previewFromSnapshot(snapshotDir, source, contentHash, entry) {
  let manifest = readPluginManifest(snapshotDir, entry), components = buildComponents(manifest);
  return {
    source,
    version: manifest.version,
    name: manifest.name,
    description: manifest.description,
    author: manifest.author,
    license: manifest.license,
    permissions: manifest.permissions ?? [],
    components,
    options: manifest.options ?? [],
    dependencies: manifest.dependencies ?? [],
    warnings: previewWarnings(manifest, components),
    contentHash
  };
}
let MAX_MANIFEST_BYTES2, MAX_CONFIG_BYTES, MAX_MARKDOWN_BYTES, MAX_HOOKS, MAX_MCP_SERVERS, MAX_LISTED, MAX_COMMAND_CHARS, WIN_RESERVED_RE2, CHAIN_RE, HIGH_RE, LOW_RE, OFFICIAL_META;
const COMPONENT_KEYS = ["commands", "agents", "skills", "hooks", "mcpServers", "outputStyles", "lspServers"];



    MAX_MANIFEST_BYTES2 = 64 * 1024, MAX_CONFIG_BYTES = 256 * 1024, MAX_MARKDOWN_BYTES = 1024 * 1024, MAX_HOOKS = 200, MAX_MCP_SERVERS = 50, MAX_LISTED = 500, MAX_COMMAND_CHARS = 4e3;
    WIN_RESERVED_RE2 = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
    CHAIN_RE = /[&|;<>`\r\n]|\$\(/, HIGH_RE = /\b(curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod|invoke-expression|iex|start-process|bitsadmin|certutil|rm|rmdir|rd|del|erase|remove-item|format|mkfs|dd|shutdown|reboot|sudo|runas|chmod|chown|reg|regedit|schtasks|setx)\b|https?:\/\/|-enc(odedcommand)?\b/i, LOW_RE = /^\s*(echo|printf|true|notify-send|osascript|logger)\b/i;
    OFFICIAL_META = /* @__PURE__ */ new Set(["$schema", "name", "version", "description", "author", "homepage", "repository", "license", "keywords", "userConfig", "dependencies"]);

export { CHAIN_RE, HIGH_RE, LOW_RE, MAX_COMMAND_CHARS, MAX_CONFIG_BYTES, MAX_HOOKS, MAX_LISTED, MAX_MANIFEST_BYTES2, MAX_MARKDOWN_BYTES, MAX_MCP_SERVERS, OFFICIAL_META, WIN_RESERVED_RE2, addUnknown, assessHookRisk, buildComponents, collectCommands, collectCommon, duplicateHookIds, invalid4, isDir, isFile3, isObject5, isValidComponentName, lstatOrNull2, markdownComponent, markdownProblem, mergeMcpServers2, parseHooksObject, pluginHookId, previewFromSnapshot, previewWarnings, pushHook, readHooksFile, readJson3, readMcpFile, readOfficial, readPluginManifest, readText, readWorkbench, relPosix, resolveInside, str12 };
