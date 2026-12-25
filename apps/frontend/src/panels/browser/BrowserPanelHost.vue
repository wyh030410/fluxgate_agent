<script lang="ts">
import { computed, unref } from "vue";
import { openSettings, revealSetting } from "@/shared/lib/settingsDialogState.js";
import WorkbenchBrowserPane from "@/panels/browser/WorkbenchBrowserPane.vue";

const set = new Set(['Bash', 'BashOutput', 'TaskOutput', 'PowerShell']);
const const_es = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007]*\u0007/g;
const const_ts = /\bhttps?:\/\/(?:localhost|[a-z0-9-]+\.localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1?\]):\d{2,5}(?:\/[^\s'"`<>)\]}]*)?/gi;
function fn_ss(arg) {
  return arg.replace(const_es, '');
}
function fn_Be(arg) {
  const value = arg.replace(/[.,;:!?]+$/, '');
  let uRL;
  try {
    uRL = new URL(value);
  } catch {
    return null;
  }
  if (uRL.protocol !== 'http:' && uRL.protocol !== 'https:' || uRL.username || uRL.password) return null;
  if (uRL.hostname === '0.0.0.0' || uRL.hostname === '[::]') {
    uRL.hostname = 'localhost';
  }
  const value2 = Number(uRL.port);
  return !Number.isInteger(value2) || value2 < 1 || value2 > 65535 ? null : uRL.href;
}
function fn_rs(arg) {
  const set2 = new Set(),
    list = [];
  for (const item of fn_ss(arg).matchAll(const_ts)) {
    const value = fn_Be(item[0]);
    if (!value) continue;
    const origin = new URL(value).origin;
    if (!set2.has(origin)) {
      set2.add(origin);
      list.push(value);
    }
  }
  return list;
}
function fn_Pe(arg) {
  try {
    return new URL(arg).host;
  } catch {
    return arg;
  }
}
function fn_ns(arg) {
  const map = new Map();
  for (const item of arg) if (!(item?.type !== 'tool' || !set.has(item.name) || !item.result || item.result.isError)) for (const url of fn_rs(String(item.result.content ?? ''))) {
    const origin = new URL(url).origin;
    map.delete(origin);
    map.set(origin, {
      id: `tool:${origin}`,
      url,
      origin,
      label: fn_Pe(url),
      state: 'detected',
      source: 'tool',
      toolUseId: item.id,
      error: null
    });
  }
  return [...map.values()];
}
function fn_os(arg, arg2) {
  const value = arg.filter(item => item.id !== arg2.serverId),
    url = arg2.url ? fn_Be(arg2.url) ?? arg2.url : '';
  let origin = '';
  try {
    origin = url ? new URL(url).origin : '';
  } catch {
    origin = '';
  }
  return value.push({
    id: arg2.serverId,
    url,
    origin,
    label: arg2.name?.trim() || (url ? fn_Pe(url) : arg2.serverId),
    state: arg2.status ?? arg2.state ?? 'starting',
    source: 'event',
    toolUseId: null,
    error: arg2.error ?? null
  }), value;
}
function fn_as(arg, arg2) {
  const set2 = new Set(arg.map(item => item.origin).filter(Boolean));
  return [...arg, ...arg2.filter(item => !set2.has(item.origin))];
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  session: {},
  active: {
    type: Boolean,
    default: true
  },
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const emit = defineEmits(['close']);
function openSites() {
  openSettings('workbench');
  revealSetting('workbench-allowed-sites');
}
const servers = computed(() => {
  const value = (props.session?.previewServers ?? []).reduce((total, item) => fn_os(total, item), []);
  return fn_as(value, fn_ns(props.session?.transcript ?? []));
});
</script>

<template>
  <WorkbenchBrowserPane
    :session-id="sessionId"
    :active="active"
    :servers="servers"
    :server-events="session?.previewServers ?? []"
    :remote="!!session?.sshEnvironmentId"
    :embedded="embedded"
    :tools-target="toolsTarget"
    data-panel-host="browser"
    data-wb-area="browser"
    :data-wb-session="sessionId"
    @close="emit('close')"
    @open-settings="openSettings('workbench')"
    @open-sites="openSites"
  />
</template>
