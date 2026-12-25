// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { entryToInput, parseMcpConfigText, sanitizeName, shownPairs } from "../mcp/config-file";

import { fillOptions, usedOptions } from "./extras";
import crypto12 from "node:crypto";
function fingerprintOf2(raw2) {
  return crypto12.createHash("sha256").update(JSON.stringify(raw2 ?? null)).digest("hex").slice(0, 16);
}
function withPluginRoot(value, filesDir) {
  return typeof value == "string" ? value.replace(PLUGIN_ROOT_RE, () => filesDir) : Array.isArray(value) ? value.map((v10) => withPluginRoot(v10, filesDir)) : value && typeof value == "object" ? Object.fromEntries(Object.entries(value).map(([k2, v10]) => [k2, withPluginRoot(v10, filesDir)])) : value;
}
function parse6(servers, filesDir) {
  return parseMcpConfigText(JSON.stringify({ mcpServers: withPluginRoot(servers, filesDir) }), { expandEnv: {}, allowVariables: [] });
}
/**
 * One server with the plugin's options filled in. A secret one may only be a variable or a header: there it is stored
 * encrypted, anywhere else it would be readable. `problem`: why the server cannot be added as it is.
 */
function withOptions(server, plugin, values) {
  let used = usedOptions(server);
  if (!used.length) return { server, secretKeys: [], problem: null };
  let secret = (v10) => usedOptions(v10).some((k2) => plugin.options.find((o) => o.key === k2)?.sensitive), all = { ...values.plain, ...values.secret };
  if (used.some((k2) => all[k2] === void 0)) return { server, secretKeys: [], problem: "option_missing" };
  let { env, headers, ...rest2 } = server;
  if (secret(rest2)) return { server, secretKeys: [], problem: "option_secret_place" };
  let fill2 = (v10) => typeof v10 == "string" ? fillOptions(v10, all) : Array.isArray(v10) ? v10.map(fill2) : v10 && typeof v10 == "object" ? Object.fromEntries(Object.entries(v10).map(([k2, x2]) => [k2, fill2(x2)])) : v10;
  return { server: fill2(server), secretKeys: Object.entries({ ...env, ...headers }).filter(([, v10]) => secret(v10)).map(([k2]) => k2), problem: null };
}
function parseWithOptions(servers, plugin, filesDir, values) {
  let filled = Object.fromEntries(Object.entries(servers).map(([k2, v10]) => [k2, withOptions(v10, plugin, values)])), parsed = parse6(Object.fromEntries(Object.entries(filled).map(([k2, f]) => [k2, f.server])), filesDir);
  for (let e10 of parsed.entries ?? []) {
    let f = filled[e10.name];
    f?.problem && (e10.importable = !1, e10.skipReason = f.problem), e10.raw = servers[e10.name] ?? e10.raw;
    for (let key of f?.secretKeys ?? []) e10.expanded.add(key);
  }
  return parsed;
}
const NO_VALUES = { plain: {}, secret: {} };
function pluginMcpCandidates(plugin, servers, filesDir, values = NO_VALUES) {
  if (!servers || Object.keys(servers).length === 0) return [];
  let parsed = parseWithOptions(servers, plugin, filesDir, values);
  return parsed.error ? [] : parsed.entries.map((e10) => ({
    pluginId: plugin.id,
    pluginName: plugin.name,
    serverName: e10.name,
    suggestedName: sanitizeName(`${plugin.name}-${e10.name}`),
    transport: e10.transport,
    command: e10.command,
    args: e10.args,
    url: e10.url,
    env: shownPairs(e10.transport === "stdio" ? e10.env : e10.headers, e10.expanded, !1),
    importable: e10.importable,
    skipReason: e10.skipReason,
    warnings: e10.warnings,
    fingerprint: fingerprintOf2(e10.raw)
  }));
}
function pluginMcpCandidateInput(plugin, servers, filesDir, serverName, name40, values = NO_VALUES) {
  if (!servers || !Object.prototype.hasOwnProperty.call(servers, serverName)) return null;
  let parsed = parseWithOptions({ [serverName]: servers[serverName] }, plugin, filesDir, values), entry2 = parsed.entries[0];
  if (parsed.error || !entry2 || !entry2.importable) return null;
  let scope = plugin.scope === "project" ? { scope: "project", projectId: plugin.projectId } : { scope: "user", projectId: null };
  return entryToInput(entry2, name40 ?? sanitizeName(`${plugin.name}-${serverName}`), { ...scope, enabled: !1 });
}
let PLUGIN_ROOT_RE;

    PLUGIN_ROOT_RE = /\$\{CLAUDE_PLUGIN_ROOT\}/g;

export { PLUGIN_ROOT_RE, fingerprintOf2, parse6, pluginMcpCandidateInput, pluginMcpCandidates, withPluginRoot };
