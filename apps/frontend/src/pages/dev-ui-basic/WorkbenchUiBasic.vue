<script setup lang="ts">
import { ChevronDownIcon, CodeXmlIcon, FolderOpenIcon, MoonIcon, PlusIcon, SearchIcon, SettingsIcon, SunIcon, TerminalIcon } from "lucide-vue-next";
import { ref, unref, watch } from "vue";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbProgress from "@/shared/WbProgress.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbTable from "@/shared/WbTable.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbMeter from "@/shared/WbMeter.vue";
import WbTabs from "@/shared/WbTabs.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import WbSeparator from "@/ui/separator/WbSeparator.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbCard from "@/ui/card/WbCard.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";
import WbPromptCard from "@/ui/groups/WbPromptCard.vue";
import WbRadioGroup from "@/ui/groups/WbRadioGroup.vue";
import WbToolbar from "@/ui/toolbar/WbToolbar.vue";
import WbKbdGroup from "@/ui/command-shell/WbKbdGroup.vue";
import WbCommandShell from "@/ui/command-shell/WbCommandShell.vue";
import WbTabPanel from "@/pages/dev-ui-basic/WbTabPanel.vue";

const modelValue = ref('light');
const modelValue2 = ref(false);
watch(modelValue, theme => {
  if (typeof document < 'u') {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.wbMode = 'code';
  }
}, {
  immediate: true
});
watch(modelValue2, arg => {
  if (typeof document < 'u') {
    document.documentElement.classList.toggle('lite', arg);
  }
}, {
  immediate: true
});
const loading = ref(false);
function handleClick() {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
  }, 900);
}
const modelValue3 = ref(true);
const modelValue4 = ref(true);
const modelValue5 = ref('balanced');
const modelValue6 = ref('manual');
const modelValue7 = ref('normal');
const modelValue8 = ref('code');
const tabs = ref([{
  id: 't1',
  label: 'WbButton.vue'
}, {
  id: 't2',
  label: 'WbTabs.vue'
}, {
  id: 't3',
  label: 'WbPromptCard.vue'
}]);
const modelValue9 = ref('t1');
const state = ref({
  t1: '主按钮已验证',
  t2: '',
  t3: ''
});
const modelValue10 = ref('overview');
function handleClose(arg) {
  if (tabs.value.length <= 1) return;
  const index = tabs.value.findIndex(tab => tab.id === arg);
  tabs.value = tabs.value.filter(tab => tab.id !== arg);
  if (modelValue9.value === arg) {
    modelValue9.value = tabs.value[Math.max(0, index - 1)].id;
  }
}
const modelValue11 = ref('Fluxgate 工作台');
const modelValue12 = ref('sk-demo-123456');
const modelValue13 = ref('支持自动调整高度的文本域');
const modelValue14 = ref(true);
const open = ref(true);
const current = ref(1);
const state2 = ref('暂无');
const query = ref('');
const label = ref('暂无');
const groups = [{
  id: 'actions',
  label: '动作',
  items: [{
    id: 'new-session',
    label: '新建普通会话',
    icon: PlusIcon,
    badge: '动作',
    shortcut: ['Ctrl', 'N'],
    keywords: ['new']
  }, {
    id: 'toggle-theme',
    label: '切换深色/浅色主题',
    icon: MoonIcon,
    badge: '动作',
    shortcut: ['Ctrl', 'T'],
    keywords: ['theme']
  }]
}, {
  id: 'sessions',
  label: '最近会话',
  items: [{
    id: 's1',
    label: 'UI-COSS 基础件重构',
    description: 'wb/ui-f2',
    icon: TerminalIcon
  }, {
    id: 's2',
    label: '排查 Diff 行评论焦点问题',
    description: 'wb/ui-f3',
    icon: CodeXmlIcon
  }]
}];
</script>

<template>
  <div class="wb-showcase" data-testid="wb-showcase">
    <header class="wb-showcase__header">
      <div class="wb-showcase__title-wrap">
        <h1 class="wb-showcase__title">Fluxgate 工作台基础组件展示</h1>
        <p class="wb-showcase__subtitle">UI-COSS F2 · 全部手写基础组件变体、状态与键盘交互验证</p>
      </div>
      <div class="wb-showcase__controls">
        <WbSegmentedControl
          v-model="modelValue"
          aria-label="主题切换"
          size="sm"
          :options="[{ value: 'light', label: '浅色', icon: SunIcon }, { value: 'dark', label: '深炭', icon: MoonIcon }]"
          data-testid="showcase-theme"
        />
        <label class="wb-showcase__lite-toggle">
          <WbSwitch v-model="modelValue2" aria-label="流畅模式" data-testid="showcase-lite" />
          <span>流畅模式 (html.lite)</span>
        </label>
      </div>
    </header>
    <main class="wb-showcase__grid">
      <WbCard title="1. WbButton" description="7 种变体、桌面档尺寸、加载锁宽、内嵌键帽与链接渲染" class="wb-showcase__card">
        <div class="wb-showcase__row">
          <WbButton variant="default" data-testid="demo-btn-default"> 确认提交 <WbKbd>Ctrl</WbKbd><WbKbd>↵</WbKbd></WbButton>
          <WbButton variant="secondary" data-testid="demo-btn-secondary">次要操作</WbButton>
          <WbButton variant="outline" data-testid="demo-btn-outline">描边按钮</WbButton>
          <WbButton variant="ghost" data-testid="demo-btn-ghost">幽灵按钮</WbButton>
          <WbButton variant="destructive" data-testid="demo-btn-destructive">删除会话</WbButton>
          <WbButton variant="destructive-outline" data-testid="demo-btn-destructive-outline">危险描边</WbButton>
          <WbButton variant="link" href="#wb-prompt-demo" data-testid="demo-btn-link">跳转示例</WbButton>
        </div>
        <div class="wb-showcase__row">
          <WbButton size="xs" variant="outline">尺寸 xs (24)</WbButton>
          <WbButton size="sm" variant="outline">尺寸 sm (28)</WbButton>
          <WbButton size="md" variant="outline">尺寸 md (32)</WbButton>
          <WbButton size="lg" variant="outline">尺寸 lg (36)</WbButton>
          <WbButton size="icon-xs" variant="outline" aria-label="新建 xs">
            <PlusIcon />
          </WbButton>
          <WbButton size="icon-sm" variant="outline" aria-label="搜索 sm">
            <SearchIcon />
          </WbButton>
          <WbButton size="icon" variant="outline" aria-label="设置">
            <SettingsIcon />
          </WbButton>
          <WbButton :loading="loading" data-testid="demo-btn-loading" @click="handleClick">{{ loading ? '保存中' : '点我加载态' }}</WbButton>
          <WbButton disabled="" variant="outline">禁用态</WbButton>
        </div>
      </WbCard>
      <WbCard
        title="2. WbKbd / WbBadge / WbSpinner / WbSkeleton / WbSeparator"
        description="最小字号 12px、多块同步扫光骨架屏"
        class="wb-showcase__card"
      >
        <div class="wb-showcase__row">
          <WbKbdGroup>
            <WbKbd>Ctrl</WbKbd>
            <WbKbd>Shift</WbKbd>
            <WbKbd>P</WbKbd>
          </WbKbdGroup>
          <WbBadge variant="default">Default</WbBadge>
          <WbBadge variant="secondary">Secondary</WbBadge>
          <WbBadge variant="outline">Outline</WbBadge>
          <WbBadge variant="info">Info</WbBadge>
          <WbBadge variant="success">Success</WbBadge>
          <WbBadge variant="warning">Warning</WbBadge>
          <WbBadge variant="danger">Danger</WbBadge>
          <WbSpinner label="同步中" />
        </div>
        <WbSeparator />
        <div class="wb-showcase__stack">
          <WbSkeleton width="42%" height="18px" />
          <WbSkeleton width="88%" height="16px" />
          <WbSkeleton width="68%" height="16px" />
        </div>
      </WbCard>
      <WbCard
        title="3. WbSwitch / WbCheckbox / WbRadioGroup"
        description="18×32 开关、16×16 三态复选框、普通与整行卡片单选"
        class="wb-showcase__card"
      >
        <div class="wb-showcase__row">
          <label class="wb-showcase__inline-ctl">
            <WbSwitch v-model="modelValue3" aria-label="开启自动保存" data-testid="demo-switch" />
            <span>自动保存：{{ modelValue3 ? '开' : '关' }}</span>
          </label>
          <label class="wb-showcase__inline-ctl">
            <WbSwitch :model-value="true" disabled="" aria-label="禁用开关" />
            <span>禁用开</span>
          </label>
          <label class="wb-showcase__inline-ctl">
            <WbCheckbox v-model="modelValue4" aria-label="启用规则" data-testid="demo-checkbox" />
            <span>已勾选</span>
          </label>
          <label class="wb-showcase__inline-ctl">
            <WbCheckbox
              :model-value="false"
              indeterminate=""
              aria-label="部分选择"
              data-testid="demo-checkbox-indet"
            />
            <span>不确定态</span>
          </label>
          <label class="wb-showcase__inline-ctl">
            <WbCheckbox :model-value="false" invalid="" aria-label="错误复选框" />
            <span>校验失败</span>
          </label>
        </div>
        <WbSeparator />
        <div class="wb-showcase__two-col">
          <WbRadioGroup
            v-model="modelValue5"
            aria-label="简单选项"
            :options="[{ value: 'fast', label: '快速模式' }, { value: 'balanced', label: '均衡模式' }, { value: 'locked', label: '禁用选项', disabled: true }]"
            data-testid="demo-radio-simple"
          />
          <WbRadioGroup
            v-model="modelValue6"
            variant="card"
            aria-label="权限模式"
            :options="[{ value: 'manual', label: '手动审批', description: '每次修改文件或运行命令前确认', keyHint: 1 }, { value: 'acceptEdits', label: '自动接受编辑', description: '允许修改工作区内文件', keyHint: 2 }]"
            data-testid="demo-radio-card"
          />
        </div>
      </WbCard>
      <WbCard
        title="4. WbSegmentedControl / WbTabs"
        description="滑动滑块与指示线、可关闭标签、溢出渐隐与保活面板"
        class="wb-showcase__card"
      >
        <div class="wb-showcase__row">
          <WbSegmentedControl
            v-model="modelValue7"
            size="md"
            aria-label="视图模式"
            :options="[{ value: 'normal', label: '普通' }, { value: 'thinking', label: '思考' }, { value: 'verbose', label: '详细' }]"
            data-testid="demo-seg"
          />
          <WbSegmentedControl
            v-model="modelValue8"
            icon-only=""
            size="sm"
            aria-label="布局方向"
            :options="[{ value: 'code', icon: CodeXmlIcon, ariaLabel: '代码视图' }, { value: 'term', icon: TerminalIcon, ariaLabel: '终端视图' }, { value: 'files', icon: FolderOpenIcon, ariaLabel: '文件视图' }]"
          />
        </div>
        <WbTabs
          v-model="modelValue9"
          variant="underline"
          closable=""
          :tabs="tabs"
          aria-label="文件标签"
          data-testid="demo-tabs-underline"
          @close="handleClose"
        >
          <WbTabPanel v-for="tab in tabs" :id="tab.id" :key="tab.id">
            <div class="wb-showcase__tab-box">
              <span>当前面板：{{ tab.label }}（切换标签保持输入框内容不丢失）</span>
              <WbInput v-model="state[tab.id]" size="sm" placeholder="输入备注测试保活状态" />
            </div>
          </WbTabPanel>
        </WbTabs>
        <WbTabs
          v-model="modelValue10"
          variant="pill"
          :tabs="[{ id: 'overview', label: '概览' }, { id: 'events', label: '事件流' }, { id: 'diag', label: '诊断' }]"
          aria-label="详情分段"
        />
      </WbCard>
      <WbCard
        title="5. WbInput / WbTextarea / WbInputGroup / WbField"
        description="表面配方输入框、前后缀动作、自动 id 与设置行横排"
        class="wb-showcase__card"
      >
        <div class="wb-showcase__stack">
          <WbField label="工作区名称" description="仅用于本地展示，不会上传" required="">
            <WbInputGroup clearable="" copyable="">
              <WbInput v-model="modelValue11" placeholder="输入项目名称…" data-testid="demo-input" />
              <template #prefix>
                <SearchIcon :size="15" />
              </template>
              <template #suffix>
                <WbKbd>⌘K</WbKbd>
              </template>
            </WbInputGroup>
          </WbField>
          <WbField label="访问令牌" error="密钥格式不正确，请检查前缀">
            <WbInputGroup password-toggle="" invalid="">
              <WbInput v-model="modelValue12" type="password" placeholder="输入令牌" data-testid="demo-input-secret" />
            </WbInputGroup>
          </WbField>
          <WbField label="补充说明">
            <WbTextarea v-model="modelValue13" placeholder="描述任务背景…" data-testid="demo-textarea" />
          </WbField>
          <WbField layout="row" label="自动折叠长回复" description="仅保留手工折叠控制" data-testid="demo-field-row">
            <WbSwitch v-model="modelValue14" />
          </WbField>
        </div>
      </WbCard>
      <WbCard
        title="6. WbFrame / WbAlert / WbEmpty"
        description="浅灰外托盘、三列提示条、紧凑与完整空状态"
        class="wb-showcase__card"
      >
        <WbFrame title="会话存储设置" description="只用于设置分组卡、表格外框与命令面板">
          <div class="wb-showcase__stack">
            <WbAlert variant="info" title="本地模式已就绪" description="所有对话记录仅保存在本机 SQLite 数据库中。">
              <template #action>
                <WbButton size="xs" variant="outline">查看路径</WbButton>
              </template>
            </WbAlert>
            <WbAlert variant="warning" title="待确认变更" description="工作区存在未提交改动，归档前建议检查。">
              <template #action>
                <WbButton size="xs" variant="secondary">检查改动</WbButton>
              </template>
            </WbAlert>
            <WbAlert variant="danger" title="连接失败" description="无法访问远端主机，请核对 SSH 指纹。" />
          </div>
          <template #footer>上次检查：刚刚</template>
        </WbFrame>
        <div class="wb-showcase__two-col">
          <WbEmpty variant="compact" title="暂无改动" description="工作区当前干净" />
          <WbEmpty variant="full" title="还没有会话" description="输入首条消息即可开始编程协作">
            <template #action>
              <WbButton size="sm">新建会话</WbButton>
            </template>
          </WbEmpty>
        </div>
      </WbCard>
      <WbCard
        title="7. WbCollapsible / WbScrollArea"
        description="grid-template-rows 动画与 inert、边缘渐隐与悬浮滚动条"
        class="wb-showcase__card"
      >
        <WbCollapsible v-model:open="open" title="已运行 3 个命令 · 点击展开详情" data-testid="demo-collapsible">
          <div class="wb-showcase__collapse-body">
            <div>1. git status — 0 modified</div>
            <div>2. node --test tests/wb-ui-basic-1.test.mjs — pass</div>
            <div>3. npx nuxt generate — ready</div>
          </div>
        </WbCollapsible>
        <WbScrollArea max-height="128px" class="wb-showcase__scroll-box" data-testid="demo-scroll-area">
          <div class="wb-showcase__scroll-list">
            <div v-for="item in 12" :key="item" class="wb-showcase__scroll-row">
              <span>转录事件条目 #{{ item }}</span>
              <WbBadge variant="outline">ok</WbBadge>
            </div>
          </div>
        </WbScrollArea>
      </WbCard>
      <WbCard
        title="8. WbProgress / WbMeter / WbTable / WbToolbar / WbGroup"
        description="细进度条、阈值计量条、等宽数字表、单 Tab 工具栏与分裂组"
        class="wb-showcase__card"
      >
        <div class="wb-showcase__stack">
          <WbProgress :value="64" label="上传进度" show-value="" size="sm" />
          <WbProgress :value="null" size="xs" aria-label="页面加载中" />
          <WbMeter :value="48" label="上下文用量（正常）" show-value="" />
          <WbMeter :value="86" label="上下文用量（预警 >80%）" show-value="" />
          <WbMeter :value="97" label="上下文用量（危险 >95%）" show-value="" />
        </div>
        <div class="wb-showcase__row">
          <WbToolbar aria-label="快捷操作" data-testid="demo-toolbar">
            <WbButton size="sm" variant="ghost">复制</WbButton>
            <WbButton size="sm" variant="ghost">分叉</WbButton>
            <WbButton size="sm" variant="ghost">重跑</WbButton>
          </WbToolbar>
          <WbGroup aria-label="总是允许分裂组">
            <WbButton size="sm" variant="secondary">总是允许</WbButton>
            <WbButton size="icon-sm" variant="secondary" aria-label="选择范围">
              <ChevronDownIcon />
            </WbButton>
          </WbGroup>
        </div>
        <WbFrame panel-padding="none">
          <WbTable
            compact=""
            :columns="[{ key: 'name', label: '任务' }, { key: 'status', label: '状态' }, { key: 'duration', label: '耗时', align: 'right' }]"
            :rows="[{ id: '1', name: '构建静态资源', status: '已完成', duration: '4.2s' }, { id: '2', name: '前端单元测试', status: '通过', duration: '1.8s' }]"
          />
        </WbFrame>
      </WbCard>
      <WbCard
        id="wb-prompt-demo"
        title="9. WbPromptCard"
        description="干净白底平卡（不套灰托盘）、审批停靠态与高危隐藏键帽"
        class="wb-showcase__card wb-showcase__card--wide"
      >
        <div class="wb-showcase__two-col">
          <WbPromptCard
            recap="前两轮尝试修改构建脚本均失败；今日配额剩余充足，桌面上的现有改动保持不变。"
            question="要继续尝试修复构建脚本，还是先回退到上一稳定提交？"
            dismissible=""
            primary-label="继续修复"
            secondary-label="回退提交"
            platform="windows"
            data-testid="demo-prompt-decision"
            @primary="state2 = '决定框: 继续修复'"
            @secondary="state2 = '决定框: 回退提交'"
            @dismiss="state2 = '决定框: 已关闭'"
          />
          <WbPromptCard
            tone="warning"
            :pager="{ current: current, total: 3 }"
            question="允许工具 Bash 在工作区执行测试命令？"
            primary-label="允许一次"
            secondary-label="总是允许"
            platform="windows"
            data-testid="demo-prompt-approval"
            @prev="current = current > 1 ? current - 1 : 3"
            @next="current = current < 3 ? current + 1 : 1"
            @primary="state2 = '审批卡: 允许一次'"
            @secondary="state2 = '审批卡: 总是允许'"
          >
            <template #body>
              <pre class="wb-showcase__code">node --test tests/wb-ui-basic-*.test.mjs</pre>
            </template>
            <template #secondary-addon>
              <WbButton size="icon" variant="secondary" aria-label="选择允许范围">
                <ChevronDownIcon />
              </WbButton>
            </template>
            <template #tertiary>
              <WbButton size="md" variant="ghost">拒绝</WbButton>
            </template>
          </WbPromptCard>
        </div>
        <WbPromptCard
          tone="danger"
          risk="high"
          question="高危操作确认：强制重置当前分支并丢弃未保存变更？"
          primary-label="确认重置"
          secondary-label="取消"
          data-testid="demo-prompt-high-risk"
        />
        <div class="wb-showcase__status">最近交互：{{ state2 }}</div>
      </WbCard>
      <WbCard
        title="10. WbCommandShell"
        description="浅灰外托盘 + 无框搜索 + 内嵌结果白板 + 底部快捷键提示行"
        class="wb-showcase__card wb-showcase__card--wide"
      >
        <WbCommandShell
          v-model:query="query"
          :groups="groups"
          data-testid="demo-command-shell"
          @select="label = $event.label;"
        />
        <div class="wb-showcase__status">命令选择：{{ label }}</div>
      </WbCard>
    </main>
  </div>
</template>

<style>
.wb-showcase,
body,
html {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
}

.wb-showcase {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 24px 32px 48px;
}

.wb-showcase__header {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
  margin: 0 auto 24px;
  max-width: 1360px;
  padding-bottom: 16px;
}

.wb-showcase__title {
  color: var(--wb-fg-0);
  font-family: "Noto Serif SC","Source Han Serif SC",Songti SC,serif;
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 4px;
}

.wb-showcase__subtitle {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  margin: 0;
}

.wb-showcase__controls {
  align-items: center;
  display: flex;
  gap: 16px;
}

.wb-showcase__lite-toggle {
  align-items: center;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.wb-showcase__grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(2,minmax(0,1fr));
  margin: 0 auto;
  max-width: 1360px;
}

.wb-showcase__card--wide {
  grid-column: 1/-1;
}

@media (max-width:960px) {
  .wb-showcase__grid {
    grid-template-columns: minmax(0,1fr);
  }
}

.wb-showcase__row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.wb-showcase__stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-showcase__two-col {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

@media (max-width:760px) {
  .wb-showcase__two-col {
    grid-template-columns: minmax(0,1fr);
  }
}

.wb-showcase__inline-ctl {
  align-items: center;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.wb-showcase__tab-box {
  font-size: var(--wb-text-sm);
  gap: 8px;
  padding: 12px;
}

.wb-showcase__collapse-body,
.wb-showcase__tab-box {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  flex-direction: column;
}

.wb-showcase__collapse-body {
  font-family: ui-monospace,Consolas,monospace;
  font-size: var(--wb-text-xs);
  gap: 4px;
  margin-top: 6px;
  padding: 10px 12px;
}

.wb-showcase__scroll-box {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
}

.wb-showcase__scroll-list {
  display: flex;
  flex-direction: column;
}

.wb-showcase__scroll-row {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  font-size: var(--wb-text-sm);
  justify-content: space-between;
  padding: 8px 12px;
}

.wb-showcase__scroll-row:last-child {
  border-bottom: 0;
}

.wb-showcase__code {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-1);
  font-family: ui-monospace,Consolas,monospace;
  font-size: var(--wb-text-xs);
  margin: 0;
  overflow-x: auto;
  padding: 10px 12px;
}

.wb-showcase__status {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin-top: 8px;
}
</style>
