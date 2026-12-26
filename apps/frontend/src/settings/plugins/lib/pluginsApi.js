import { request } from "@/shared/lib/api.js";
import { fn_lbe } from "@/shared/lib/mcpApi.js";

const workbenchPluginsPath = '/workbench/plugins';

export const const_pluginAdoptMcp = {
  preview: arg => request('POST', `${workbenchPluginsPath}/preview`, arg),
  candidates: arg => request('GET', `${workbenchPluginsPath}/${encodeURIComponent(arg)}/mcp-candidates`),
  adopt: (pluginId, serverName) => fn_lbe('plugin.adopt_mcp', {
    pluginId,
    serverName
  }),
  list: arg => request('GET', `${workbenchPluginsPath}${arg ? `?projectId=${encodeURIComponent(arg)}` : ''}`),
  get: arg => request('GET', `${workbenchPluginsPath}/${encodeURIComponent(arg)}`),
  install: (arg, version, scope, projectId, expectedContentHash) => fn_lbe('plugin.install', {
    ...arg,
    version,
    scope,
    projectId,
    expectedContentHash
  }),
  marketplaces: () => request('GET', `${workbenchPluginsPath}/marketplaces`),
  addMarketplace: arg => fn_lbe('plugin.marketplace_add', arg),
  refreshMarketplace: marketplaceId => fn_lbe('plugin.marketplace_refresh', {
    marketplaceId
  }),
  removeMarketplace: marketplaceId => fn_lbe('plugin.marketplace_remove', {
    marketplaceId
  }),
  setAutoUpdate: (marketplaceId, enabled) => fn_lbe('plugin.marketplace_set_auto', {
    marketplaceId,
    enabled
  }),
  options: pluginId => request('GET', `${workbenchPluginsPath}/${encodeURIComponent(pluginId)}/options`),
  setOptions: (pluginId, values) => fn_lbe('plugin.set_options', {
    pluginId,
    values
  }),
  setLspEnabled: (pluginId, lspId, enabled) => fn_lbe('plugin.set_lsp_enabled', {
    pluginId,
    lspId,
    enabled
  }),
  previewFrom: (marketplaceId, plugin, projectId) => request('POST', `${workbenchPluginsPath}/marketplaces/${encodeURIComponent(marketplaceId)}/preview`, {
    plugin,
    projectId
  }),
  installFrom: (marketplaceId, pluginName, scope, projectId, expectedContentHash, along) => fn_lbe('plugin.install', {
    marketplaceId,
    along,
    pluginName,
    scope,
    projectId: scope === 'project' ? projectId : null,
    expectedContentHash
  }),
  checkUpdate: pluginId => request('POST', `${workbenchPluginsPath}/${encodeURIComponent(pluginId)}/check-update`, {}),
  update: (pluginId, expectedContentHash) => fn_lbe('plugin.update', {
    pluginId,
    expectedContentHash
  }),
  setEnabled: (pluginId, enabled) => fn_lbe('plugin.set_enabled', {
    pluginId,
    enabled
  }),
  uninstall: pluginId => fn_lbe('plugin.uninstall', {
    pluginId
  }),
  setHookEnabled: (pluginId, hookId, enabled) => fn_lbe('plugin.set_hook_enabled', {
    pluginId,
    hookId,
    enabled
  })
};
