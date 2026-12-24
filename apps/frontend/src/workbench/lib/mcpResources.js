import { const_mcpAdd } from "@/shared/lib/mcpApi.js";

/** What the MCP servers offer to mention as `@server:uri`. `projectId` undefined: this place has no servers of ours. */
export async function loadResources(projectId) {
  if (projectId === undefined) return [];
  try {
    const { resources } = await const_mcpAdd.resources(projectId);
    return resources.map(item => ({
      path: `${item.server}:${item.uri}`,
      note: item.name || item.description || '',
      type: 'resource'
    }));
  } catch {
    return [];
  }
}

export function matchingResources(resources, query) {
  // An address has no spaces: after one the mention is finished, and Enter sends the message.
  if (/\s/.test(query)) return [];
  const wanted = query.toLowerCase();
  return resources.filter(item => `${item.path} ${item.note}`.toLowerCase().includes(wanted)).slice(0, 12);
}
