// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isReservedMcpName(name40) {
  return typeof name40 == "string" && (MCP_RESERVED_NAME_RE.test(name40) || MCP_HOST_SERVER_NAMES.includes(name40.toLowerCase()));
}
let MCP_TRANSPORTS, MCP_SCOPES, MCP_NAME_RE, MCP_HOST_SERVER_NAMES, MCP_RESERVED_NAME_RE, MCP_COMMAND_TYPES;

    MCP_TRANSPORTS = ["stdio", "http", "sse"], MCP_SCOPES = ["user", "project"], MCP_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/, MCP_HOST_SERVER_NAMES = ["fluxgate_sessions", "fluxgate_preview", "fluxgate_schedules", "fluxgate-computer", "fluxgate-browser"], MCP_RESERVED_NAME_RE = /^fluxgate[_-]/i;
    MCP_COMMAND_TYPES = ["mcp.add", "mcp.update", "mcp.remove", "mcp.set_enabled", "mcp.test", "mcp.install", "mcp.import_desktop", "mcp.project_decide", "mcp.oauth_start", "mcp.oauth_cancel", "mcp.oauth_sign_out"];

export { MCP_COMMAND_TYPES, MCP_HOST_SERVER_NAMES, MCP_NAME_RE, MCP_RESERVED_NAME_RE, MCP_SCOPES, MCP_TRANSPORTS, isReservedMcpName };
