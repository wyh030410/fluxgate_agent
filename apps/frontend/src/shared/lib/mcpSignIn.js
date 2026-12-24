import { const_mcpAdd, fn_Li2 } from "@/shared/lib/mcpApi.js";

/** Opens a web page in the system browser. */
export async function openInBrowser(url) {
  if (!/^https?:\/\//i.test(url)) return;
  const result = await window.studioDesktop?.openExternal?.(url)?.catch(() => null);
  if (!result?.ok) window.open(url, '_blank', 'noopener,noreferrer');
}

/** Starts the sign-in at an MCP server and opens its page. Gives the server as it is now. */
export async function signInMcp(serverId, options = {}) {
  const value = await const_mcpAdd.oauthStart(serverId, options);
  await openInBrowser(value.authorizeUrl);
  return value.server;
}

/** The code behind a refused MCP command ("client_id_required", "network", ...). */
export function mcpErrorCode(error) {
  const { hint, code } = fn_Li2(error);
  return hint?.replace(/^mcp_oauth_/, '') ?? code;
}
const clean = name => name.replace(/[^A-Za-z0-9_-]/g, '_');
export const mcpToolRule = (server, tool) => `mcp__${clean(server)}__${clean(tool)}`;
