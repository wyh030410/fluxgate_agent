// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { entryToInput, parseMcpConfigText, sanitizeName, shownPairs } from "../mcp/config-file";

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
function pluginMcpCandidates(plugin, servers, filesDir) {
  if (!servers || Object.keys(servers).length === 0) return [];
  let parsed = parse6(servers, filesDir);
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
function pluginMcpCandidateInput(plugin, servers, filesDir, serverName, name40) {
  if (!servers || !Object.prototype.hasOwnProperty.call(servers, serverName)) return null;
  let parsed = parse6({ [serverName]: servers[serverName] }, filesDir), entry2 = parsed.entries[0];
  if (parsed.error || !entry2 || !entry2.importable) return null;
  let scope = plugin.scope === "project" ? { scope: "project", projectId: plugin.projectId } : { scope: "user", projectId: null };
  return entryToInput(entry2, name40 ?? sanitizeName(`${plugin.name}-${serverName}`), { ...scope, enabled: !1 });
}
let PLUGIN_ROOT_RE;

    PLUGIN_ROOT_RE = /\$\{CLAUDE_PLUGIN_ROOT\}/g;

export { PLUGIN_ROOT_RE, fingerprintOf2, parse6, pluginMcpCandidateInput, pluginMcpCandidates, withPluginRoot };
