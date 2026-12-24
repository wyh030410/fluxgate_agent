<script setup>
import { CheckIcon, CopyIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { apiHeaders } from "@/shared/lib/api.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import WbTabs from "@/shared/WbTabs.vue";
import WbSeparator from "@/ui/separator/WbSeparator.vue";

const props = defineProps({
  baseUrl: {
    type: String,
    default: '/api/v1/workbench'
  }
});
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const list = [{
  id: 'proxy',
  labelKey: 'workbench.sshNetwork.tabs.proxy'
}, {
  id: 'remote-diag',
  labelKey: 'workbench.sshNetwork.tabs.remoteDiag'
}, {
  id: 'container',
  labelKey: 'workbench.sshNetwork.tabs.container'
}, {
  id: 'match-host',
  labelKey: 'workbench.sshNetwork.tabs.matchHost'
}, {
  id: 'port-forward',
  labelKey: 'workbench.sshNetwork.tabs.portForward'
}, {
  id: 'windows',
  labelKey: 'workbench.sshNetwork.tabs.windows'
}, {
  id: 'probe',
  labelKey: 'workbench.sshNetwork.tabs.probe'
}];
const tabs = computed(() => list.map(item => ({
  id: item.id,
  label: t(item.labelKey)
})));
const modelValue = ref('proxy');
const state = ref(false);
const modelValue2 = ref('');
const modelValue3 = ref('');
const loading = ref(false);
const data = ref(null);
async function fn() {
  loading.value = true;
  data.value = null;
  try {
    if (modelValue2.value) {
      const value = await fn7('/ssh-network/proxy/validate-url', {
        url: modelValue2.value
      });
      if (!value.ok || !value.data?.ok) {
        data.value = value.data;
        return;
      }
    }
    if (modelValue3.value) {
      const value = await fn7('/ssh-network/proxy/validate-ca', {
        filePath: modelValue3.value
      });
      data.value = value.data;
    } else {
      data.value = {
        ok: true
      };
    }
  } finally {
    loading.value = false;
  }
}
const modelValue4 = ref('');
const loading2 = ref(false);
const data2 = ref(null);
const computedValue = computed(() => data2.value?.vars ?? []);
async function fn2(arg) {
  const currentTarget = arg?.currentTarget ?? null,
    value = await fn7('/ssh-network/proxy/remote-diag-script', {});
  if (value.data?.script) {
    await navigator.clipboard.writeText(value.data.script).catch(() => {});
    anchoredToast.show(currentTarget, t('workbench.ssh.command.copied'), {
      duration: 1500
    });
  }
}
async function handleClick() {
  loading2.value = true;
  try {
    const value = await fn7('/ssh-network/proxy/parse-remote-diag', {
      rawOutput: modelValue4.value
    });
    data2.value = value.data;
  } finally {
    loading2.value = false;
  }
}
const proxyCommand = ref('');
const data3 = ref(undefined);
const data4 = ref([]);
function handleClick2() {
  fn7('/ssh-network/container/parse-proxy-command', {
    proxyCommand: proxyCommand.value
  }).then(result => {
    data3.value = result.data;
  });
}
onMounted(async () => {
  const value = await fn6('/ssh-network/container/templates');
  if (value.ok) {
    data4.value = value.data ?? [];
  }
});
const modelValue5 = ref('');
const modelValue6 = ref('');
const modelValue7 = ref('');
const loading3 = ref(false);
const data5 = ref(null);
async function fn3() {
  loading3.value = true;
  try {
    const value = await fn7('/ssh-network/match-host', {
      host: modelValue5.value,
      user: modelValue6.value || null,
      resolvedHost: modelValue7.value || null
    });
    data5.value = value.data;
  } finally {
    loading3.value = false;
  }
}
const list2 = ['local', 'remote', 'dynamic'];
const options = computed(() => list2.map(value => ({
  value,
  label: t(`workbench.sshNetwork.portForward.kind.${value}`)
})));
const modelValue8 = ref('local');
const modelValue9 = ref('');
const localPort = ref(8080);
const remoteHost = ref('localhost');
const remotePort = ref(5432);
const modelValue10 = computed({
  get: () => String(localPort.value ?? ''),
  set: arg => {
    localPort.value = Number(arg) || 0;
  }
});
const modelValue11 = computed({
  get: () => String(remotePort.value ?? ''),
  set: arg => {
    remotePort.value = Number(arg) || 0;
  }
});
const command = ref('');
const state2 = ref(false);
async function fn4() {
  const value = await fn7('/ssh-network/port-forward/command', {
    kind: modelValue8.value,
    sshHost: modelValue9.value,
    localPort: localPort.value,
    remoteHost: remoteHost.value,
    remotePort: remotePort.value
  });
  command.value = value.data?.command ?? '';
}
async function fn5(arg) {
  const currentTarget = arg?.currentTarget ?? null;
  await navigator.clipboard.writeText(command.value).catch(() => {});
  state2.value = true;
  anchoredToast.show(currentTarget, t('workbench.ssh.command.copied'), {
    duration: 1500
  });
  setTimeout(() => {
    state2.value = false;
  }, 2000);
}
const data6 = ref([]);
const state3 = ref(false);
onMounted(async () => {
  state3.value = true;
  try {
    const value = await fn6('/ssh-network/windows-matrix');
    if (value.ok) {
      data6.value = value.data ?? [];
    }
  } finally {
    state3.value = false;
  }
});
const modelValue12 = ref('');
const loading4 = ref(false);
const data7 = ref(null);
async function handleClick3() {
  loading4.value = true;
  try {
    const lines = modelValue12.value.split(`
`).filter(Boolean),
      value = await fn7('/ssh-network/probe/detect', {
        lines
      });
    data7.value = value.data;
  } finally {
    loading4.value = false;
  }
}
const modelValue13 = ref('');
const data8 = ref(null);
async function handleClick4() {
  const value = await fn7('/ssh-network/probe/fail2ban-guidance', {
    sshVersion: modelValue13.value || null,
    platform: 'linux'
  });
  data8.value = value.data;
}
async function fn6(arg, arg2) {
  try {
    const value = await fetch(props.baseUrl + arg, {
        method: arg2 ? 'POST' : 'GET',
        headers: apiHeaders(!!arg2),
        ...(arg2 ? {
          body: JSON.stringify(arg2)
        } : {})
      }),
      value2 = await value.json();
    if (!value.ok || !value2.ok) throw new Error();
    return value2;
  } catch {
    return state.value = true, {
      ok: false,
      data: null
    };
  }
}
function fn7(arg, arg2) {
  return state.value = false, fn6(arg, arg2);
}
</script>

<template>
  <section class="ssh-nd" :aria-label="t('workbench.sshNetwork.title')">
    <WbAlert v-if="state" variant="danger" :description="t('workbench.sshNetwork.requestFailed')" />
    <WbTabs
      v-model="modelValue"
      variant="underline"
      size="sm"
      :tabs="tabs"
      :aria-label="t('workbench.sshNetwork.tabs.label')"
    />
    <div v-if="modelValue === 'proxy'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.proxy.heading') }}</h3>
      <form class="ssh-nd-form" @submit.prevent="fn">
        <WbField :label="t('workbench.sshNetwork.proxy.urlLabel')">
          <WbInput
            v-model="modelValue2"
            type="url"
            :placeholder="t('workbench.sshNetwork.proxy.urlPlaceholder')"
          />
        </WbField>
        <WbField :label="t('workbench.sshNetwork.proxy.caLabel')">
          <WbInput
            v-model="modelValue3"
            type="text"
            :placeholder="t('workbench.sshNetwork.proxy.caPlaceholder')"
          />
        </WbField>
        <div class="ssh-nd-actions-row">
          <WbButton type="submit" size="sm" variant="default" :loading="loading">{{ t('workbench.sshNetwork.proxy.validate') }}</WbButton>
          <WbBadge v-if="data" :variant="data.ok ? 'success' : 'danger'">{{ data.ok ? t('workbench.sshNetwork.proxy.ok') : t('workbench.sshNetwork.proxy.err', { reason: data.reason }) }}</WbBadge>
        </div>
      </form>
    </div>
    <div v-if="modelValue === 'remote-diag'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.remoteDiag.heading') }}</h3>
      <p class="ssh-nd-hint">{{ t('workbench.sshNetwork.remoteDiag.hint') }}</p>
      <div class="ssh-nd-actions-row">
        <WbButton size="sm" variant="secondary" @click="fn2($event)">{{ t('workbench.sshNetwork.remoteDiag.copyScript') }}</WbButton>
      </div>
      <WbField :label="t('workbench.sshNetwork.remoteDiag.outputLabel')">
        <WbTextarea
          v-model="modelValue4"
          class="ssh-nd-mono-area"
          :rows="6"
          :placeholder="t('workbench.sshNetwork.remoteDiag.outputPlaceholder')"
        />
      </WbField>
      <div class="ssh-nd-actions-row">
        <WbButton size="sm" variant="default" :loading="loading2" @click="handleClick">{{ t('workbench.sshNetwork.remoteDiag.parse') }}</WbButton>
      </div>
      <WbFrame v-if="computedValue.length" panel-padding="sm">
        <ul class="ssh-nd-var-list">
          <li
            v-for="item in computedValue"
            :key="item.name"
            class="ssh-nd-var"
            :class="{ 'ssh-nd-var--overridden': item.overridden }"
          >
            <code class="ssh-mono">{{ item.name }}</code>
            <span class="ssh-nd-var-source">{{ t(`workbench.sshNetwork.remoteDiag.source.${item.source}`) }}</span>
            <WbBadge v-if="item.hasSecret" size="sm" variant="warning">{{ t('workbench.sshNetwork.remoteDiag.hasSecret') }}</WbBadge>
            <WbBadge v-if="item.overridden" size="sm" variant="secondary">{{ t('workbench.sshNetwork.remoteDiag.overridden') }}</WbBadge>
          </li>
        </ul>
      </WbFrame>
      <WbAlert
        v-if="data2?.requiresRestart"
        variant="warning"
        :description="t('workbench.sshNetwork.remoteDiag.requiresRestart')"
      />
    </div>
    <div v-if="modelValue === 'container'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.container.heading') }}</h3>
      <WbField :label="t('workbench.sshNetwork.container.proxyCommandLabel')">
        <WbInput
          v-model="proxyCommand"
          type="text"
          :placeholder="t('workbench.sshNetwork.container.proxyCommandPlaceholder')"
        />
      </WbField>
      <div class="ssh-nd-actions-row">
        <WbButton size="sm" variant="default" @click="handleClick2">{{ t('workbench.sshNetwork.container.parse') }}</WbButton>
      </div>
      <WbAlert v-if="data3" variant="success">{{ t('workbench.sshNetwork.container.kind') }}: <code class="ssh-mono">{{ data3.kind }}</code><span v-if="data3.containerRef"> – {{ data3.containerRef }}</span></WbAlert>
      <p v-if="data3 === null &amp;&amp; proxyCommand" class="ssh-nd-hint">{{ t('workbench.sshNetwork.container.noMatch') }}</p>
      <WbCollapsible :title="t('workbench.sshNetwork.container.templates')">
        <WbFrame panel-padding="sm">
          <ul class="ssh-nd-template-list">
            <li v-for="item in data4" :key="item.template" class="ssh-nd-template">
              <span class="ssh-nd-template-label">{{ item.label }}</span>
              <code class="ssh-mono ssh-nd-template-cmd">{{ item.template }}</code>
              <WbButton size="xs" variant="ghost" @click="proxyCommand = item.template">{{ t('workbench.sshNetwork.container.use') }}</WbButton>
            </li>
          </ul>
        </WbFrame>
      </WbCollapsible>
    </div>
    <div v-if="modelValue === 'match-host'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.matchHost.heading') }}</h3>
      <form class="ssh-nd-form" @submit.prevent="fn3">
        <WbField :label="t('workbench.sshNetwork.matchHost.hostLabel')">
          <WbInput
            v-model="modelValue5"
            type="text"
            :placeholder="t('workbench.sshNetwork.matchHost.hostPlaceholder')"
          />
        </WbField>
        <WbField :label="t('workbench.sshNetwork.matchHost.userLabel')">
          <WbInput
            v-model="modelValue6"
            type="text"
            :placeholder="t('workbench.sshNetwork.matchHost.userPlaceholder')"
          />
        </WbField>
        <WbField :label="t('workbench.sshNetwork.matchHost.resolvedLabel')">
          <WbInput
            v-model="modelValue7"
            type="text"
            :placeholder="t('workbench.sshNetwork.matchHost.resolvedPlaceholder')"
          />
        </WbField>
        <div class="ssh-nd-actions-row">
          <WbButton type="submit" size="sm" variant="default" :loading="loading3">{{ t('workbench.sshNetwork.matchHost.run') }}</WbButton>
        </div>
      </form>
      <div v-if="data5" class="ssh-nd-match-result">
        <p v-if="!data5.hasDiff" class="ssh-nd-hint">{{ t('workbench.sshNetwork.matchHost.noDiff') }}</p>
        <WbFrame v-else panel-padding="sm">
          <ul class="ssh-nd-diff-list">
            <li v-for="diff in data5.diffs" :key="diff.key" class="ssh-nd-diff"><code class="ssh-mono">{{ diff.key }}</code>: <span class="ssh-nd-diff-plain">{{ diff.plainValue ?? '—' }}</span><span class="ssh-nd-diff-arrow">→</span><span class="ssh-nd-diff-ctx">{{ diff.contextValue ?? '—' }}</span></li>
          </ul>
        </WbFrame>
        <p v-for="(item, index) in data5.explanation" :key="index" class="ssh-nd-explain">{{ item }}</p>
      </div>
    </div>
    <div v-if="modelValue === 'port-forward'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.portForward.heading') }}</h3>
      <WbSegmentedControl
        v-model="modelValue8"
        size="sm"
        :options="options"
        :aria-label="t('workbench.sshNetwork.portForward.heading')"
      />
      <form class="ssh-nd-form" @submit.prevent="fn4">
        <WbField :label="t('workbench.sshNetwork.portForward.sshHost')">
          <WbInput v-model="modelValue9" type="text" placeholder="bastion.example.com" />
        </WbField>
        <WbField :label="t('workbench.sshNetwork.portForward.localPort')">
          <WbInput v-model="modelValue10" type="number" min="1" max="65535" placeholder="8080" />
        </WbField>
        <template v-if="modelValue8 !== 'dynamic'">
          <WbField :label="t('workbench.sshNetwork.portForward.remoteHost')">
            <WbInput v-model="remoteHost" type="text" placeholder="db.internal" />
          </WbField>
          <WbField :label="t('workbench.sshNetwork.portForward.remotePort')">
            <WbInput v-model="modelValue11" type="number" min="1" max="65535" placeholder="5432" />
          </WbField>
        </template>
        <div class="ssh-nd-actions-row">
          <WbButton type="submit" size="sm" variant="default">{{ t('workbench.sshNetwork.portForward.build') }}</WbButton>
        </div>
      </form>
      <div v-if="command" class="ssh-nd-cmd-block">
        <code class="ssh-mono">{{ command }}</code>
        <WbTooltip :text="state2 ? t('workbench.ssh.command.copied') : t('workbench.ssh.command.copy')">
          <WbButton
            size="icon-xs"
            variant="ghost"
            :aria-label="t('workbench.ssh.command.copy')"
            @click="fn5($event)"
          >
            <CheckIcon v-if="state2" :size="14" :stroke-width="1.75" />
            <CopyIcon v-else :size="14" :stroke-width="1.75" />
          </WbButton>
        </WbTooltip>
      </div>
    </div>
    <div v-if="modelValue === 'windows'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.windows.heading') }}</h3>
      <p class="ssh-nd-hint">{{ t('workbench.sshNetwork.windows.hint') }}</p>
      <div v-if="state3" class="ssh-nd-skeleton-stack">
        <WbSkeleton width="60%" height="18px" />
        <WbSkeleton width="90%" height="16px" />
        <WbSkeleton width="75%" height="16px" />
      </div>
      <WbFrame v-else panel-padding="sm">
        <ul class="ssh-nd-win-list">
          <li v-for="item in data6" :key="item.arch + item.shell" class="ssh-nd-win-entry">
            <div class="ssh-nd-win-head">
              <strong>{{ item.arch }}</strong>
              <code class="ssh-mono ssh-nd-win-shell">{{ item.shell }}</code>
              <WbBadge
                size="sm"
                :variant="item.status === 'supported' ? 'success' : item.status === 'limited' ? 'warning' : 'danger'"
              >{{ t(`workbench.sshNetwork.windows.status.${item.status}`) }}</WbBadge>
              <WbBadge v-if="!item.tested" size="sm" variant="outline">{{ t('workbench.sshNetwork.windows.untested') }}</WbBadge>
            </div>
            <ul class="ssh-nd-win-limits">
              <li v-for="(limitation, index) in item.limitations" :key="index">{{ limitation }}</li>
            </ul>
          </li>
        </ul>
      </WbFrame>
    </div>
    <div v-if="modelValue === 'probe'" class="ssh-nd-panel">
      <h3 class="ssh-nd-h3">{{ t('workbench.sshNetwork.probe.heading') }}</h3>
      <WbField :label="t('workbench.sshNetwork.probe.linesLabel')">
        <WbTextarea
          v-model="modelValue12"
          class="ssh-nd-mono-area"
          :rows="8"
          :placeholder="t('workbench.sshNetwork.probe.linesPlaceholder')"
        />
      </WbField>
      <div class="ssh-nd-actions-row">
        <WbButton size="sm" variant="default" :loading="loading4" @click="handleClick3">{{ t('workbench.sshNetwork.probe.detect') }}</WbButton>
      </div>
      <div v-if="data7" class="ssh-nd-probe-result">
        <p v-for="(item, index) in data7.explanation" :key="index" class="ssh-nd-explain">{{ item }}</p>
        <p v-if="data7.otherSourcesNote" class="ssh-nd-hint">{{ data7.otherSourcesNote }}</p>
      </div>
      <WbSeparator />
      <h4 class="ssh-nd-h4">{{ t('workbench.sshNetwork.fail2ban.heading') }}</h4>
      <WbField :label="t('workbench.sshNetwork.fail2ban.versionLabel')">
        <WbInput v-model="modelValue13" type="text" placeholder="OpenSSH_9.9p1" />
      </WbField>
      <div class="ssh-nd-actions-row">
        <WbButton size="sm" variant="secondary" @click="handleClick4">{{ t('workbench.sshNetwork.fail2ban.guide') }}</WbButton>
      </div>
      <div v-if="data8" class="ssh-nd-fail2ban">
        <p v-for="(item, index) in data8.guidance" :key="index" class="ssh-nd-explain">{{ item }}</p>
        <WbCollapsible :title="t('workbench.sshNetwork.fail2ban.perSourceSnippet')">
          <pre class="ssh-nd-snippet ssh-mono">{{ data8.perSourceConfigSnippet }}</pre>
        </WbCollapsible>
        <WbCollapsible :title="t('workbench.sshNetwork.fail2ban.jailSnippet')">
          <pre class="ssh-nd-snippet ssh-mono">{{ data8.fail2banJailSnippet }}</pre>
        </WbCollapsible>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ssh-nd {
  color: var(--wb-fg-1);
  gap: 14px;
}

.ssh-nd,
.ssh-nd-panel {
  display: flex;
  flex-direction: column;
}

.ssh-nd-panel {
  gap: 12px;
}

.ssh-nd-h3 {
  font-size: var(--wb-text-base);
}

.ssh-nd-h3,
.ssh-nd-h4 {
  color: var(--wb-fg-0);
  font-weight: 600;
  margin: 0;
}

.ssh-nd-h4 {
  font-size: var(--wb-text-sm);
}

.ssh-nd-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ssh-nd-actions-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ssh-nd-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.ssh-nd-mono-area :deep(.wb-textarea) {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}

.ssh-nd-var-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-nd-var {
  align-items: center;
  color: var(--wb-fg-1);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.ssh-nd-var--overridden {
  opacity: .6;
}

.ssh-nd-var-source {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ssh-nd-template-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-nd-template {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ssh-nd-template-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  min-width: 12rem;
}

.ssh-nd-template-cmd {
  color: var(--wb-fg-1);
  flex: 1;
  font-size: var(--wb-text-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ssh-nd-match-result {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ssh-nd-diff-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-nd-diff {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-sm);
  gap: 6px;
}

.ssh-nd-diff-plain {
  color: var(--wb-fg-3);
  text-decoration: line-through;
}

.ssh-nd-diff-arrow {
  color: var(--wb-info-fg);
}

.ssh-nd-diff-ctx {
  color: var(--wb-success-fg);
}

.ssh-nd-explain {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
  white-space: pre-wrap;
}

.ssh-nd-cmd-block {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 8px;
  justify-content: space-between;
  overflow-x: auto;
  padding: 8px 10px;
}

.ssh-nd-cmd-block code {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs);
}

.ssh-nd-skeleton-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ssh-nd-win-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-nd-win-head {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-sm);
  gap: 8px;
  margin-bottom: 4px;
}

.ssh-nd-win-shell {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ssh-nd-win-limits {
  color: var(--wb-fg-2);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  gap: 3px;
  margin: 0;
  padding-left: 18px;
}

.ssh-nd-fail2ban,
.ssh-nd-probe-result {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ssh-nd-snippet {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  margin: 6px 0 0;
  overflow-x: auto;
  padding: 10px 12px;
  white-space: pre;
}
</style>
