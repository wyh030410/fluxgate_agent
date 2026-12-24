import { defineAsyncComponent, markRaw, shallowReactive } from "vue";
import { ApiError, request } from "@/shared/lib/api.js";
import { fn_workbench } from "@/shared/lib/workbenchClient.js";

const const_Sr = shallowReactive(new Map());

export function fn_mme(arg, arg2) {
  const value = (const_Sr.get(arg) ?? []).filter(item => item.id !== arg2.id);
  return const_Sr.set(arg, [...value, arg2].sort((value2, value3) => (value2.order ?? 100) - (value3.order ?? 100))), () => {
    const value2 = const_Sr.get(arg) ?? [];
    const_Sr.set(arg, value2.filter(item => item !== arg2));
  };
}

export function fn_pC(arg) {
  return const_Sr.get(arg) ?? [];
}

export const const__i = shallowReactive([]);

function fn_fC(arg) {
  const index = const__i.findIndex(item => item.id === arg.id),
    value = {
      ...arg,
      component: markRaw(arg.component)
    };
  return index >= 0 ? const__i.splice(index, 1, value) : const__i.push(value), () => {
    const index2 = const__i.findIndex(item => item.id === arg.id);
    if (index2 >= 0) {
      const__i.splice(index2, 1);
    }
  };
}

fn_fC({
  id: 'skills',
  labelKey: 'workbench.ext.sections.skills',
  order: 20,
  component: defineAsyncComponent(() => import('@/settings/skills/SkillsSection.vue'))
}), fn_fC({
  id: 'agents',
  labelKey: 'wbLibrary.agent.title',
  order: 22,
  component: defineAsyncComponent(() => import('@/settings/library/AgentsSection.vue'))
}), fn_fC({
  id: 'hooks',
  labelKey: 'workbench.ext.sections.hooks',
  order: 25,
  component: defineAsyncComponent(() => import('@/settings/hooks/HooksSection.vue'))
}), fn_fC({
  id: 'plugins',
  labelKey: 'workbench.ext.sections.plugins',
  order: 30,
  component: defineAsyncComponent(() => import('@/settings/plugins/PluginsSection.vue'))
});

const const_rbe = fn_workbench();

export async function fn_lbe(type, arg) {
  const value = await const_rbe.command({
    ...arg,
    type
  });
  if (!value.ok) throw new ApiError(value.error.message, 400, {
    error: value.error
  });
  return value.data;
}

const const_fbe = /(KEY|TOKEN|SECRET|PASSWORD|PASSWD|PASS|AUTH|CREDENTIAL|PRIVATE|COOKIE|SESSION|SIGNATURE)/i;

export function fn_hC2(arg) {
  return const_fbe.test(arg);
}

export function fn_Ci(arg) {
  return `workbench.ext.mcp.field.${arg}`;
}

export function fn_lEe(arg) {
  if (!arg) return [];
  const tools = arg.tools ?? [];
  return (arg.mcpServers ?? []).map(mcpServer => ({
    name: mcpServer.name,
    status: mcpServer.status,
    toolCount: tools.filter(tool => tool.startsWith(`mcp__${mcpServer.name.replace(/[^A-Za-z0-9_-]/g, '_')}__`)).length
  }));
}

const workbenchMcpPath = '/workbench/mcp';

export function fn_Li2(arg) {
  if (arg instanceof ApiError) {
    const error2 = arg.data?.error ?? {};
    return {
      code: error2.code ?? 'INTERNAL',
      hint: error2.hint ?? null,
      fields: Array.isArray(arg.data?.error?.fields) ? arg.data.error.fields : []
    };
  }
  return {
    code: 'NETWORK_ERROR',
    hint: null,
    fields: []
  };
}

function fn_Hs2(arg, arg2) {
  return fn_lbe(arg, arg2);
}

export const const_mcpAdd = {
  list: arg => request('GET', `${workbenchMcpPath}/servers${arg ? `?projectId=${encodeURIComponent(arg)}` : ''}`),
  logs: arg => request('GET', `${workbenchMcpPath}/servers/${encodeURIComponent(arg)}/logs`),
  registries: () => request('GET', `${workbenchMcpPath}/registries`),
  previewDesktopDefault: () => request('GET', `${workbenchMcpPath}/import/desktop`),
  previewDesktopText: text => request('POST', `${workbenchMcpPath}/import/desktop/preview`, {
    text
  }),
  projectFile: arg => request('GET', `${workbenchMcpPath}/projects/${encodeURIComponent(arg)}/file`),
  resources: arg => request('GET', `${workbenchMcpPath}/resources${arg ? `?projectId=${encodeURIComponent(arg)}` : ''}`),
  oauthStart: (serverId2, options = {}) => fn_Hs2('mcp.oauth_start', {
    serverId: serverId2,
    ...options
  }),
  oauthCancel: serverId2 => fn_Hs2('mcp.oauth_cancel', {
    serverId: serverId2
  }),
  oauthSignOut: serverId2 => fn_Hs2('mcp.oauth_sign_out', {
    serverId: serverId2
  }),
  reconnect: (sessionId, name) => fn_Hs2('session.mcp_reconnect', {
    sessionId,
    name
  }),
  toggle: (sessionId, name, enabled) => fn_Hs2('session.mcp_toggle', {
    sessionId,
    name,
    enabled
  }),
  sessionStatus: arg => request('GET', `${workbenchMcpPath}/sessions/${encodeURIComponent(arg)}`),
  add: server => fn_Hs2('mcp.add', {
    server
  }),
  update: (serverId2, server) => fn_Hs2('mcp.update', {
    serverId: serverId2,
    server
  }),
  remove: serverId2 => fn_Hs2('mcp.remove', {
    serverId: serverId2
  }),
  setEnabled: (serverId2, enabled) => fn_Hs2('mcp.set_enabled', {
    serverId: serverId2,
    enabled
  }),
  test: serverId2 => fn_Hs2('mcp.test', {
    serverId: serverId2
  }),
  install: (serverId2, registry, allowScripts) => fn_Hs2('mcp.install', {
    serverId: serverId2,
    registry,
    allowScripts
  }),
  importDesktop: (source, text, servers) => fn_Hs2('mcp.import_desktop', {
    source,
    ...(text !== undefined ? {
      text
    } : {}),
    servers
  }),
  decideProject: (projectId2, name, fingerprint2, decision, allowVariables = []) => fn_Hs2('mcp.project_decide', {
    projectId: projectId2,
    name,
    fingerprint: fingerprint2,
    decision,
    allowVariables
  })
};
