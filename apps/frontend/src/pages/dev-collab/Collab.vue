<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { const_YN } from "@/shared/lib/engineContracts.js";
import CollabRoleUsageView from "@/shared/CollabRoleUsageView.vue";
import CollabEntryBar from "@/collab/CollabEntryBar.vue";
import CollabConfigDialog from "@/collab/CollabConfigDialog.vue";
import CollabCallCard from "@/collab/CollabCallCard.vue";
import CollabDecisionTableCard from "@/collab/CollabDecisionTableCard.vue";
import WorkbenchTourOverlay from "@/collab/WorkbenchTourOverlay.vue";
import CollabDecisionsPane from "@/panels/collab-decisions/CollabDecisionsPane.vue";

const sessionId = '00000000-0000-4000-8001-000000000001';
const accountId = 'fluxgate:1001';

const {
  t
} = useI18n();
const route = useRoute();
const updatedAt = new Date().toISOString();
const models = [{
  id: 'claude-opus-5-5@wb-10',
  label: 'Opus 5.5',
  baseModel: 'claude-opus-5-5',
  channelId: '10',
  provider: 'claude',
  icon: 'anthropic',
  efforts: ['low', 'medium', 'high', 'xhigh'],
  defaultEffort: 'high',
  sort: 0,
  available: true,
  reason: null
}, {
  id: 'gpt-6.2-astra@wb-20',
  label: 'GPT 6.2 Astra',
  baseModel: 'gpt-6.2-astra',
  channelId: '20',
  provider: 'gpt',
  icon: 'openai',
  efforts: ['low', 'medium', 'high', 'xhigh'],
  defaultEffort: 'medium',
  sort: 1,
  available: true,
  reason: null
}, {
  id: 'gemini-4-neon@wb-30',
  label: 'Gemini 4 Neon',
  baseModel: 'gemini-4-neon',
  channelId: '30',
  provider: 'gemini',
  icon: 'google',
  efforts: ['low', 'medium', 'high'],
  defaultEffort: 'medium',
  sort: 2,
  available: true,
  reason: null
}, {
  id: 'gemini-4-neon@wb-31',
  label: 'Gemini 4 Neon',
  baseModel: 'gemini-4-neon',
  channelId: '31',
  provider: 'gemini',
  icon: 'google',
  efforts: ['low', 'medium', 'high'],
  defaultEffort: 'medium',
  sort: 3,
  available: true,
  reason: null
}, {
  id: 'gemini-4-neon@wb-32',
  label: 'Gemini 4 Neon',
  baseModel: 'gemini-4-neon',
  channelId: '32',
  provider: 'gemini',
  icon: 'google',
  efforts: ['low', 'medium', 'high'],
  defaultEffort: 'medium',
  sort: 4,
  available: true,
  reason: null
}];
const collabConfig = reactive({
  sessionId,
  enabled: true,
  leader: {
    model: 'claude-opus-5-5@wb-10',
    label: 'Opus 5.5',
    baseModel: 'claude-opus-5-5',
    provider: 'anthropic',
    channelId: '10',
    channelName: 'Claude 官方',
    priceLabel: '1.0×',
    icon: 'anthropic',
    effort: 'high',
    efforts: ['low', 'medium', 'high', 'xhigh'],
    available: true,
    unavailableReason: null,
    name: null,
    identity: null
  },
  members: [{
    id: 'collab-01',
    role: 'collaborator',
    model: 'gpt-6.2-astra@wb-20',
    channelId: '20',
    permission: 'read_only',
    name: null,
    identity: null,
    label: 'GPT 6.2 Astra',
    baseModel: 'gpt-6.2-astra',
    provider: 'openai',
    channelName: 'Key 分组',
    priceLabel: '0.76×',
    icon: 'openai',
    efforts: ['low', 'medium', 'high', 'xhigh'],
    available: true,
    unavailableReason: null,
    effectivePermission: 'read_only',
    elevatedFrom: null,
    activeGrantId: null
  }, {
    id: 'worker-01',
    role: 'worker',
    model: 'gemini-4-neon@wb-30',
    channelId: '30',
    permission: 'edit_worktree',
    name: null,
    identity: null,
    label: 'Gemini 4 Neon',
    baseModel: 'gemini-4-neon',
    provider: 'google',
    channelName: 'Google 直连',
    priceLabel: '0.9×',
    icon: 'google',
    efforts: ['low', 'medium', 'high'],
    available: true,
    unavailableReason: null,
    effectivePermission: 'edit_worktree',
    elevatedFrom: null,
    activeGrantId: null
  }, {
    id: 'worker-02',
    role: 'worker',
    model: 'gemini-4-neon@wb-31',
    channelId: '31',
    permission: 'edit_worktree',
    name: null,
    identity: null,
    label: 'Gemini 4 Neon',
    baseModel: 'gemini-4-neon',
    provider: 'google',
    channelName: 'Google 直连 B',
    priceLabel: '0.9×',
    icon: 'google',
    efforts: ['low', 'medium', 'high'],
    available: true,
    unavailableReason: null,
    effectivePermission: 'edit_worktree',
    elevatedFrom: null,
    activeGrantId: null
  }, {
    id: 'worker-03',
    role: 'worker',
    model: 'gemini-4-neon@wb-32',
    channelId: '32',
    permission: 'edit_worktree',
    name: null,
    identity: null,
    label: 'Gemini 4 Neon',
    baseModel: 'gemini-4-neon',
    provider: 'google',
    channelName: 'Google 直连 C',
    priceLabel: '0.9×',
    icon: 'google',
    efforts: ['low', 'medium', 'high'],
    available: true,
    unavailableReason: null,
    effectivePermission: 'edit_worktree',
    elevatedFrom: null,
    activeGrantId: null
  }],
  autoGrantCeiling: 'edit_worktree',
  discussionRounds: 2,
  hasUnavailableModels: false,
  recommendedCollaborator: null,
  billingFooterText: '协作模式调用协作者和工作者产生的费用按实际消耗计入账单',
  runtimeConfig: {
    ...const_YN
  }
});
const config = computed(() => ({
  ...collabConfig,
  enabled: false,
  members: []
}));
const open = ref(false);
const state = ref(false);
onMounted(() => {
  const value = new URLSearchParams(typeof window < 'u' ? window.location.search : '').get('dialog') ?? route.query.dialog;
  if (value === 'normal' || value === 'limit') {
    state.value = value === 'limit';
    open.value = true;
  }
});
const computedValue = computed(() => ({
  ...collabConfig,
  members: collabConfig.members.slice(0, 3),
  runtimeConfig: {
    ...const_YN,
    maxCollaborators: 1,
    maxWorkers: 3
  }
}));
function fn(id, kind, status) {
  return {
    id,
    accountId,
    sessionId,
    turnId: null,
    toolUseId: `tu-${id}`,
    kind,
    role: kind === 'consult' ? 'collaborator' : 'worker',
    memberId: kind === 'consult' ? 'collab-01' : 'worker-01',
    memberName: null,
    model: kind === 'consult' ? 'gpt-6.2-astra@wb-20' : 'gemini-4-neon@wb-30',
    modelLabel: kind === 'consult' ? 'GPT 6.2 Astra' : 'Gemini 4 Neon',
    provider: kind === 'consult' ? 'openai' : 'google',
    channelId: kind === 'consult' ? '20' : '30',
    channelName: kind === 'consult' ? 'Key 分组' : 'Google 直连',
    permission: 'read_only',
    effort: 'medium',
    effortAdjustedFrom: null,
    round: 1,
    topic: `${kind === 'consult' ? '架构方案评审' : '实现登录模块'}`,
    prompt: `\u8BF7${kind === 'consult' ? '评审以下架构方案并给出改进建议' : '实现用户登录功能，包括表单验证和错误处理'}`,
    userPrompt: '',
    background: '',
    acceptance: '',
    files: [],
    worktreeMode: 'auto',
    childSessionId: null,
    childHref: null,
    status,
    queuePosition: status === 'queued' ? 1 : null,
    retryCount: 0,
    maxRetries: 2,
    nextRetryAt: null,
    durationMs: status === 'completed' ? 12500 : null,
    usage: status === 'completed' ? {
      inputTokens: 2400,
      outputTokens: 850,
      cacheReadTokens: 0,
      cacheWriteTokens: 1200,
      totalTokens: 3250,
      costUsd: 0.012
    } : null,
    responseText: status === 'completed' ? '架构方案整体合理，建议拆分为三个子服务以提高可维护性。' : null,
    workerResult: null,
    error: status === 'failed' ? {
      code: 'TIMEOUT',
      message: '调用超时，请重试',
      detail: null,
      body: null
    } : null,
    canRetry: status === 'failed',
    needsUserDecision: false,
    userDecision: null,
    createdAt: updatedAt,
    updatedAt,
    startedAt: status === 'running' || status === 'completed' ? updatedAt : null,
    completedAt: status === 'completed' ? updatedAt : null
  };
}
const collabCalls = [fn('call-q1', 'dispatch', 'queued'), fn('call-r1', 'consult', 'running'), fn('call-c1', 'dispatch', 'completed'), fn('call-f1', 'consult', 'failed'), fn('call-ca1', 'dispatch', 'cancelled')];
const report = {
  id: 'rpt-01',
  accountId,
  sessionId,
  turnId: null,
  toolUseId: 'tu-dec-01',
  title: '第一轮决策清单',
  consultIds: ['call-r1'],
  status: 'reported',
  items: [{
    id: 'item-01',
    topic: '认证方案选型',
    leaderView: '倾向于使用 JWT + Refresh Token，实现简单，适合当前规模。',
    collaboratorView: '建议使用 OAuth 2.0 / OIDC，标准化程度高，易于接入第三方。',
    conclusion: '待定——需要根据接入需求决定。',
    reason: '若未来需要接入 SSO 建议选 OAuth；短期内纯内部系统选 JWT 更轻量。',
    status: 'pending_user',
    optionALabel: 'JWT + Refresh Token',
    optionBLabel: 'OAuth 2.0 / OIDC',
    userChoice: null
  }, {
    id: 'item-02',
    topic: '数据库迁移策略',
    leaderView: '在新版本发布前完成全量迁移。',
    collaboratorView: '建议双写迁移，逐步切流量，降低风险。',
    conclusion: '采纳协作者建议：双写迁移。',
    reason: '双写方式可在出现问题时快速回滚，风险更可控。',
    status: 'decided_by_leader',
    optionALabel: '全量一次性迁移',
    optionBLabel: '双写逐步迁移',
    userChoice: null
  }],
  markdown: `## \u51B3\u7B56\u6E05\u5355

| \u4E8B\u9879 | \u72B6\u6001 |
|------|------|
| \u8BA4\u8BC1\u65B9\u6848\u9009\u578B | \u5F85\u4F60\u62CD\u677F |
| \u6570\u636E\u5E93\u8FC1\u79FB\u7B56\u7565 | \u9886\u5BFC\u8005\u5DF2\u51B3\u5B9A |`,
  createdAt: updatedAt,
  updatedAt
};
const session = computed(() => ({
  id: sessionId,
  collabConfig,
  collabDecisions: [report],
  collabCalls
}));
const usage = computed(() => ({
  sessionId,
  byRole: [{
    role: 'leader',
    memberId: 'leader',
    memberName: null,
    model: 'claude-opus-5-5@wb-10',
    modelLabel: 'Opus 5.5',
    provider: 'anthropic',
    channelId: '10',
    channelName: 'Claude 官方',
    callCount: 3,
    inputTokens: 8500,
    outputTokens: 2100,
    cacheReadTokens: 4200,
    cacheWriteTokens: 1800,
    totalTokens: 10600,
    costUsd: 0.088,
    durationMs: 42000
  }, {
    role: 'collaborator',
    memberId: 'collab-01',
    memberName: null,
    model: 'gpt-6.2-astra@wb-20',
    modelLabel: 'GPT 6.2 Astra',
    provider: 'openai',
    channelId: '20',
    channelName: 'Key 分组',
    callCount: 2,
    inputTokens: 3200,
    outputTokens: 950,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    totalTokens: 4150,
    costUsd: 0.031,
    durationMs: 18000
  }, {
    role: 'worker',
    memberId: 'worker-01',
    memberName: null,
    model: 'gemini-4-neon@wb-30',
    modelLabel: 'Gemini 4 Neon',
    provider: 'google',
    channelId: '30',
    channelName: 'Google 直连',
    callCount: 1,
    inputTokens: 1800,
    outputTokens: 650,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    totalTokens: 2450,
    costUsd: 0.015,
    durationMs: 12500
  }],
  totals: {
    inputTokens: 13500,
    outputTokens: 3700,
    cacheReadTokens: 4200,
    cacheWriteTokens: 1800,
    totalTokens: 17200,
    costUsd: 0.134
  },
  updatedAt
}));
const open2 = ref(false);
const stepIndex = ref(0);
onMounted(() => {
  const uRLSearchParams = new URLSearchParams(typeof window < 'u' ? window.location.search : ''),
    value = uRLSearchParams.has('tour') ? uRLSearchParams.get('tour') : route.query.tour;
  if (value != null) {
    stepIndex.value = Math.max(0, Math.min(4, Number(value) || 0));
    open2.value = true;
  }
});
function handleClick() {
  stepIndex.value = 0;
  open2.value = true;
}
</script>

<template>
  <div class="dev-collab-page">
    <header class="dev-collab-header">
      <h1>协作模式 UI 走查页</h1>
      <p>Dev-only — 0.6.0 COLLAB-UI 组件展示（B1/B2/B3/C1/C3/C7/G/M5）</p>
    </header>
    <section class="dev-section" data-testid="section-entry-bar">
      <h2>B1 入口细栏</h2>
      <div class="dev-row dev-row-gap">
        <div class="dev-label">关闭状态</div>
        <div class="dev-entry-wrapper" data-testid="entry-bar-off">
          <CollabEntryBar :config="config" :models="models" @open="open = true" />
        </div>
      </div>
      <div class="dev-row dev-row-gap">
        <div class="dev-label">开启状态（领导者 + 1 协作者 + 3 工作者）</div>
        <div class="dev-entry-wrapper" data-testid="entry-bar-on">
          <CollabEntryBar :config="collabConfig" :models="models" @open="open = true" />
        </div>
      </div>
    </section>
    <section class="dev-section" data-testid="section-config-dialog">
      <h2>B2 配置弹窗</h2>
      <div class="dev-row">
        <button class="dev-btn" data-testid="open-config-normal" @click="state = false, open = true;"> 打开配置（1 协作者 + 3 工作者） </button>
        <button class="dev-btn" data-testid="open-config-at-limit" @click="state = true, open = true;"> 打开配置（到上限） </button>
      </div>
    </section>
    <section class="dev-section" data-testid="section-call-cards">
      <h2>C1 派活卡片各状态</h2>
      <div class="dev-cards-grid">
        <div v-for="call in collabCalls" :key="call.id" :data-testid="`call-card-${call.status}`">
          <CollabCallCard :call="call" />
        </div>
      </div>
    </section>
    <section class="dev-section" data-testid="section-decision-table">
      <h2>C3 决定清单卡片</h2>
      <CollabDecisionTableCard :report="report" :show-open-panel="true" data-testid="decision-table-card" />
    </section>
    <section class="dev-section" data-testid="section-decisions-pane">
      <h2>C3「决定」右侧页签</h2>
      <div class="dev-panel-wrapper" data-testid="decisions-pane-wrapper">
        <CollabDecisionsPane :session-id="sessionId" :session="session" :active="true" />
      </div>
    </section>
    <section class="dev-section" data-testid="section-usage">
      <h2>C7 按角色用量</h2>
      <CollabRoleUsageView :usage="usage" data-testid="role-usage-view" />
    </section>
    <section class="dev-section" data-testid="section-tour">
      <h2>G 新手引导</h2>
      <button class="dev-btn" data-testid="start-tour-btn" @click="handleClick"> 开始引导（步骤 {{ stepIndex + 1 }}） </button>
    </section>
    <CollabConfigDialog
      v-if="open"
      :open="open"
      :config="state ? computedValue : collabConfig"
      :models="models"
      @update:open="open = $event"
      @update-config="() => {}"
      @set-leader-model="() => {}"
      @set-leader-effort="() => {}"
    />
    <WorkbenchTourOverlay
      :open="open2"
      :step-index="stepIndex"
      @next="stepIndex = Math.min(stepIndex + 1, 4)"
      @prev="stepIndex = Math.max(stepIndex - 1, 0)"
      @skip="open2 = false"
      @finish="open2 = false"
    />
  </div>
</template>

<style scoped>
.dev-collab-page {
  color: var(--sh-fg-0,#111);
  font-family: var(--sh-font-body,sans-serif);
  margin: 0 auto;
  max-width: 900px;
  padding: 24px 16px 80px;
}

.dev-collab-header {
  border-bottom: 1px solid var(--sh-border,#e0e0e0);
  margin-bottom: 32px;
  padding-bottom: 16px;
}

.dev-collab-header h1 {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 6px;
}

.dev-collab-header p {
  color: var(--sh-fg-2,#666);
  font-size: 13px;
  margin: 0;
}

.dev-section {
  margin-bottom: 40px;
}

.dev-section h2 {
  border-bottom: 1px dashed var(--sh-border,#e0e0e0);
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 14px;
  padding-bottom: 6px;
}

.dev-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.dev-row-gap {
  background: var(--sh-bg-subtle,#f8f8f8);
  border-radius: 8px;
  margin-bottom: 10px;
  padding: 10px 12px;
}

.dev-label {
  color: var(--sh-fg-2,#888);
  font-size: 12px;
  min-width: 200px;
}

.dev-entry-wrapper {
  flex: 1;
  min-width: 0;
}

.dev-btn {
  align-items: center;
  background: var(--sh-bg-surface,#fff);
  border: 1px solid var(--sh-border,#ccc);
  border-radius: 6px;
  color: var(--sh-fg-0,#111);
  cursor: pointer;
  display: inline-flex;
  font-size: 13px;
  padding: 7px 14px;
}

.dev-btn:hover {
  background: var(--sh-bg-hover,#f0f0f0);
}

.dev-cards-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill,minmax(380px,1fr));
}

.dev-panel-wrapper {
  border: 1px solid var(--sh-border,#e0e0e0);
  border-radius: 10px;
  min-height: 300px;
  overflow: hidden;
}

@media (prefers-color-scheme:dark) {
  .dev-collab-page {
    color: var(--sh-fg-0,#eee);
  }
  .dev-row-gap {
    background: var(--sh-bg-subtle,#1e1e1e);
  }
}
</style>
