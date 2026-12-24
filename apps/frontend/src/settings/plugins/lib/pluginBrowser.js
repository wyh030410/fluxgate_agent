import { ref } from "vue";
import { fn_Li2 } from "@/shared/lib/mcpApi.js";

/** What the "+" menu asked the settings to show: `{ browse }`; taken once by the plugin page. */
export const pluginsRequest = ref(null);

export function requestPlugins(browse) {
  pluginsRequest.value = { browse };
}

/** Offered, never added by itself. */
export const OFFICIAL_MARKETPLACE = 'anthropics/claude-plugins-official';

/** The reason an action on a plugin or marketplace failed, in the user's words. */
export function pluginError(err, t, te) {
  const { hint } = fn_Li2(err),
    key = `workbenchPlugins.error.${hint}`;
  return t(hint && te(key) ? key : 'workbenchPlugins.error.generic');
}

/** A plugin that names no version is known by its commit, if it has one. */
export function versionOf(version, commit) {
  return version && version !== '0.0.0' ? `v${version}` : commit ? commit.slice(0, 7) : '';
}

export function matchesPlugin(plugin, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean),
    text = [plugin.name, plugin.description, plugin.author, plugin.category, plugin.marketplace, ...plugin.keywords].join('\n').toLowerCase();
  return words.every(word => text.includes(word));
}
