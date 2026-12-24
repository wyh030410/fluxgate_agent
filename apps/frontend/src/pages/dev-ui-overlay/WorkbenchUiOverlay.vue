<script setup lang="ts">
import { BellIcon, CopyIcon, FileCodeIcon, FolderOpenIcon, PanelRightIcon, PencilIcon, SearchIcon, SettingsIcon, StarsIcon, Trash2Icon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, unref } from "vue";
import { fn_W0, setThemeMode, useTheme } from "@/shared/lib/theme.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbPopover from "@/shared/WbPopover.vue";
import WbSheet from "@/ui/combobox/WbSheet.vue";
import WbCombobox from "@/ui/combobox/WbCombobox.vue";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";

const {
  resolvedTheme
} = useTheme();
const anchoredToast = useAnchoredToast();
const state = ref(false);
const state2 = ref('就绪');
const checked = ref(true);
const checked2 = ref(false);
const value = ref('manual');
const items = ref([{
  kind: 'group-label',
  id: 'g1',
  label: '会话操作'
}, {
  kind: 'item',
  id: 'rename',
  label: '重命名会话',
  icon: PencilIcon,
  shortcut: 'F2',
  testId: 'show-menu-rename'
}, {
  kind: 'item',
  id: 'open-folder',
  label: '打开工作目录',
  icon: FolderOpenIcon,
  shortcut: 'Ctrl+O',
  testId: 'show-menu-folder'
}, {
  kind: 'separator',
  id: 's1'
}, {
  kind: 'checkbox',
  id: 'fmt',
  label: '保存时自动格式化',
  checked: checked.value,
  variant: 'switch',
  testId: 'show-menu-switch-fmt',
  onToggle: value2 => {
    checked.value = value2;
    fn();
    state2.value = `\u81EA\u52A8\u683C\u5F0F\u5316: ${value2 ? '开' : '关'}`;
  }
}, {
  kind: 'checkbox',
  id: 'mcp',
  label: '启用扩展工具',
  checked: checked2.value,
  variant: 'switch',
  testId: 'show-menu-switch-mcp',
  onToggle: value2 => {
    checked2.value = value2;
    fn();
    state2.value = `\u6269\u5C55\u5DE5\u5177: ${value2 ? '开' : '关'}`;
  }
}, {
  kind: 'separator',
  id: 's2'
}, {
  kind: 'radio-group',
  id: 'perm',
  label: '权限模式',
  value: value.value,
  options: [{
    value: 'manual',
    label: '手动审批',
    testId: 'show-menu-radio-manual'
  }, {
    value: 'accept-edits',
    label: '自动接受编辑',
    testId: 'show-menu-radio-edits'
  }, {
    value: 'plan',
    label: '计划模式',
    testId: 'show-menu-radio-plan'
  }],
  onChange: value2 => {
    value.value = value2;
    fn();
    state2.value = `\u6743\u9650\u6A21\u5F0F: ${value2}`;
  }
}, {
  kind: 'sub',
  id: 'export',
  label: '更多操作',
  icon: StarsIcon,
  testId: 'show-menu-sub-trigger',
  contentTestId: 'show-menu-sub-content',
  items: [{
    kind: 'item',
    id: 'copy-id',
    label: '复制会话 ID',
    icon: CopyIcon,
    testId: 'show-menu-sub-copy'
  }, {
    kind: 'item',
    id: 'export-md',
    label: '导出为 Markdown',
    icon: FileCodeIcon,
    testId: 'show-menu-sub-md'
  }, {
    kind: 'separator',
    id: 'sub-sep'
  }, {
    kind: 'item',
    id: 'archive',
    label: '归档会话',
    variant: 'destructive',
    testId: 'show-menu-sub-archive'
  }]
}, {
  kind: 'separator',
  id: 's3'
}, {
  kind: 'item',
  id: 'delete',
  label: '删除会话',
  icon: Trash2Icon,
  variant: 'destructive',
  shortcut: 'Del',
  testId: 'show-menu-delete'
}]);
function fn() {
  for (const item of items.value) {
    if (item.kind === 'checkbox' && item.id === 'fmt') {
      item.checked = checked.value;
    }
    if (item.kind === 'checkbox' && item.id === 'mcp') {
      item.checked = checked2.value;
    }
    if (item.kind === 'radio-group' && item.id === 'perm') {
      item.value = value.value;
    }
  }
}
const items2 = [{
  kind: 'group-label',
  id: 'ug',
  label: '思考强度'
}, {
  kind: 'item',
  id: 'low',
  label: '低',
  testId: 'up-low'
}, {
  kind: 'item',
  id: 'med',
  label: '中',
  testId: 'up-med'
}, {
  kind: 'item',
  id: 'high',
  label: '高',
  testId: 'up-high'
}, {
  kind: 'item',
  id: 'max',
  label: '超高',
  testId: 'up-max'
}];
const items3 = [{
  kind: 'item',
  id: 'ctx-open',
  label: '在编辑器中打开',
  icon: FileCodeIcon,
  shortcut: 'Enter',
  testId: 'show-ctx-open'
}, {
  kind: 'item',
  id: 'ctx-copy',
  label: '复制相对路径',
  icon: CopyIcon,
  shortcut: 'Ctrl+C',
  testId: 'show-ctx-copy'
}, {
  kind: 'separator',
  id: 'ctx-sep'
}, {
  kind: 'sub',
  id: 'ctx-more',
  label: '附加到上下文',
  testId: 'show-ctx-sub',
  contentTestId: 'show-ctx-sub-content',
  items: [{
    kind: 'item',
    id: 'ctx-attach-file',
    label: '整文件引用',
    testId: 'show-ctx-attach-file'
  }, {
    kind: 'item',
    id: 'ctx-attach-range',
    label: '仅引用选中行',
    testId: 'show-ctx-attach-range'
  }]
}, {
  kind: 'separator',
  id: 'ctx-sep2'
}, {
  kind: 'item',
  id: 'ctx-delete',
  label: '移至回收站',
  icon: Trash2Icon,
  variant: 'destructive',
  testId: 'show-ctx-delete'
}];
const coordMenuRef = ref(null);
function handleClick(arg) {
  const currentTarget = arg.currentTarget,
    value2 = currentTarget?.getBoundingClientRect(),
    value3 = value2 ? value2.left + value2.width / 2 : 300,
    value4 = value2 ? value2.bottom + 4 : 260;
  coordMenuRef.value?.openAt(value3, value4, currentTarget);
}
const open = ref(false);
const open2 = ref(false);
const open3 = ref(false);
const open4 = ref(false);
const loading = ref(false);
const open5 = ref(false);
function handleConfirm() {
  loading.value = true;
  state2.value = '正在删除会话…';
  setTimeout(() => {
    loading.value = false;
    open4.value = false;
    state2.value = '已确认删除';
    toast2.success('会话已删除');
  }, 500);
}
const modelValue = ref('zh-CN');
const options = [{
  value: 'zh-CN',
  label: '简体中文',
  group: '常用语言',
  testId: 'sel-zh'
}, {
  value: 'en-US',
  label: 'English',
  group: '常用语言',
  testId: 'sel-en'
}, {
  value: 'ja-JP',
  label: '日本語',
  group: '其他语言',
  testId: 'sel-ja'
}, {
  value: 'de-DE',
  label: 'Deutsch',
  group: '其他语言',
  testId: 'sel-de',
  disabled: true
}];
const modelValue2 = ref('fluxgate-agent');
const searchTerm = ref('');
const options2 = [{
  value: 'fluxgate-agent',
  label: 'Fluxgate-Agent',
  description: '前端与桌面主仓',
  group: '本地仓库',
  testId: 'cmb-studio'
}, {
  value: 'fluxgate-toolchain',
  label: 'Fluxgate-Toolchain',
  description: '构建与走查脚本',
  group: '本地仓库',
  testId: 'cmb-toolchain'
}, {
  value: 'remote-ssh-prod',
  label: 'gpu-node-01',
  description: 'SSH 远端环境',
  group: '远端环境',
  testId: 'cmb-ssh'
}, {
  value: 'wsl-ubuntu',
  label: 'Ubuntu-24.04',
  description: 'WSL 本地容器',
  group: '远端环境',
  testId: 'cmb-wsl'
}];
const copyBtnRef = ref(null);
function handleClick2() {
  anchoredToast.show(copyBtnRef.value, '已复制', {
    duration: 1500,
    testId: 'show-anchored-copied'
  });
  state2.value = '就地提示：已复制';
}
let count = 0;
function handleClick3() {
  toast2.info('已检查更新', {
    description: '当前已是最新版本',
    id: 'demo-info'
  });
  toast2.success('工作区配置已保存', {
    description: '更改将在下一轮会话生效',
    action: {
      label: '撤销',
      onClick: () => {
        state2.value = '已点击 Toast 撤销';
      }
    }
  });
  toast2.warning('上下文使用率已达 82%', {
    description: '建议压缩历史消息以保留空间'
  });
}
function handleClick4() {
  count += 1;
  toast2.loading('正在同步远程索引…', {
    id: 'sync-job',
    description: `\u6279\u6B21 #${count}`
  });
  setTimeout(() => {
    toast2.success('远程索引同步完成', {
      id: 'sync-job',
      description: `\u5DF2\u5B8C\u6210\u6279\u6B21 #${count}`
    });
  }, 400);
}
function handleClick5() {
  setThemeMode(resolvedTheme.value === 'dark' ? 'light' : 'dark');
}
function handleClick6() {
  state.value = !state.value;
  document.documentElement.classList.toggle('lite', state.value);
}
onMounted(() => {
  fn_W0('code');
  state.value = document.documentElement.classList.contains('lite');
});
onBeforeUnmount(() => {
  anchoredToast.clear();
});
</script>

<template>
  <div class="ov-page" data-testid="overlay-showcase-page">
    <header class="ov-header">
      <div>
        <h1 class="ov-title">Fluxgate 工作台 · 浮层基础件展示页（F1）</h1>
        <p class="ov-sub"> 状态：<span data-testid="show-last-event">{{ state2 }}</span></p>
      </div>
      <div class="ov-toolbar">
        <WbTooltip text="切换明暗主题" :shortcut="['Ctrl', 'T']" data-testid="tip-theme">
          <button type="button" class="ov-btn" data-testid="btn-toggle-theme" @click="handleClick5">{{ resolvedTheme === 'dark' ? '暗色（深炭）' : '亮色' }}</button>
        </WbTooltip>
        <WbTooltip text="切换流畅模式" :shortcut="['Alt', 'L']" data-testid="tip-lite">
          <button type="button" class="ov-btn" data-testid="btn-toggle-lite" @click="handleClick6">{{ state ? '流畅模式：开' : '流畅模式：关' }}</button>
        </WbTooltip>
        <WbTooltip text="通知设置" :shortcut="['Ctrl', ',']" data-testid="tip-bell">
          <button type="button" class="ov-icon-btn" aria-label="通知" data-testid="btn-tip-bell">
            <BellIcon class="ov-ico" aria-hidden="true" />
          </button>
        </WbTooltip>
      </div>
    </header>
    <main class="ov-grid">
      <section class="ov-card">
        <h2 class="ov-card-title">WbMenu（下拉 / 向上 / 边界碰撞）</h2>
        <div class="ov-row">
          <WbMenu
            :items="items"
            data-testid="show-menu-popup"
            @select="state2 = `\u83DC\u5355\u9009\u62E9: ${$event}`;"
          >
            <template #trigger>
              <button type="button" class="ov-btn is-primary" data-testid="btn-open-menu"> 打开主菜单 </button>
            </template>
          </WbMenu>
          <WbMenu
            :items="items2"
            side="top"
            align="end"
            data-testid="show-upward-menu"
            @select="state2 = `\u601D\u8003\u5F3A\u5EA6: ${$event}`;"
          >
            <template #trigger>
              <button type="button" class="ov-btn" data-testid="btn-open-upward-menu"> 向上弹出菜单 </button>
            </template>
          </WbMenu>
        </div>
      </section>
      <section class="ov-card">
        <h2 class="ov-card-title">WbContextMenu（右键 / 坐标）</h2>
        <div class="ov-row">
          <WbContextMenu
            :items="items3"
            data-testid="show-ctx-popup"
            @select="state2 = `\u53F3\u952E\u9009\u62E9: ${$event}`;"
          >
            <template #trigger>
              <div class="ov-ctx-zone" tabindex="0" data-testid="ctx-right-click-zone"> 在此区域右键打开菜单 </div>
            </template>
          </WbContextMenu>
          <button type="button" class="ov-btn" data-testid="btn-open-coord-ctx" @click="handleClick"> 按坐标打开 </button>
          <WbContextMenu
            ref_key="coordMenuRef"
            ref="coordMenuRef"
            :items="items3"
            data-testid="show-coord-ctx-popup"
            @select="state2 = `\u5750\u6807\u83DC\u5355: ${$event}`;"
          />
        </div>
      </section>
      <section class="ov-card">
        <h2 class="ov-card-title">WbPopover &amp; WbTooltip</h2>
        <div class="ov-row">
          <WbPopover data-testid="show-popover-popup" align="start">
            <template #trigger>
              <button type="button" class="ov-btn" data-testid="btn-open-popover"> 打开可滚动弹层 </button>
            </template>
            <div class="ov-pop-list">
              <div class="ov-pop-head">环境变量列表（可滚）</div>
              <div v-for="item in 16" :key="item" class="ov-pop-item">
                <span>FLUXGATE_VAR_{{ item }}</span>
                <span class="ov-muted">已受保护</span>
              </div>
            </div>
          </WbPopover>
          <div class="ov-tip-group">
            <WbTooltip text="搜索会话" :shortcut="['Ctrl', 'K']" data-testid="tip-search">
              <button type="button" class="ov-icon-btn" aria-label="搜索" data-testid="btn-tip-search">
                <SearchIcon class="ov-ico" aria-hidden="true" />
              </button>
            </WbTooltip>
            <WbTooltip text="打开设置" :shortcut="['Ctrl', ',']" data-testid="tip-settings">
              <button type="button" class="ov-icon-btn" aria-label="设置" data-testid="btn-tip-settings">
                <SettingsIcon class="ov-ico" aria-hidden="true" />
              </button>
            </WbTooltip>
            <WbTooltip text="切换详情栏" :shortcut="['Ctrl', '\\']" data-testid="tip-rail">
              <button type="button" class="ov-icon-btn" aria-label="详情栏" data-testid="btn-tip-rail">
                <PanelRightIcon class="ov-ico" aria-hidden="true" />
              </button>
            </WbTooltip>
          </div>
        </div>
      </section>
      <section class="ov-card">
        <h2 class="ov-card-title">WbDialog / WbAlertDialog / WbSheet</h2>
        <div class="ov-row">
          <button type="button" class="ov-btn is-primary" data-testid="btn-open-dialog" @click="open = true"> 标准弹窗（含嵌套） </button>
          <button type="button" class="ov-btn" data-testid="btn-open-bare-dialog" @click="open3 = true"> 无底色页脚弹窗 </button>
          <button
            type="button"
            class="ov-btn is-danger-outline"
            data-testid="btn-open-alert"
            @click="open4 = true"
          > 危险确认框 </button>
          <button type="button" class="ov-btn" data-testid="btn-open-sheet" @click="open5 = true"> 右侧滑入 Sheet </button>
        </div>
        <WbDialog
          v-model:open="open"
          title="项目设置"
          description="配置默认工作目录、权限边界与运行环境。"
          close-label="关闭"
          data-testid="show-dialog-popup"
        >
          <template #footer="{ close }">
            <button type="button" class="ov-btn" data-testid="btn-open-nested-dialog" @click="open2 = true"> 打开嵌套二级弹窗 </button>
            <button type="button" class="ov-btn" data-testid="btn-close-dialog" @click="close">取消</button>
            <button type="button" class="ov-btn is-primary" @click="() => { state2 = '已保存弹窗'; close(); }">保存</button>
          </template>
          <div class="ov-dialog-content">
            <p v-for="item in 10" :key="item" class="ov-dialog-para"> 第 {{ item }} 条配置项：内容超出可视区域时自动内部滚动，上下边缘保持柔和渐隐，底部操作栏始终固定可见。 </p>
          </div>
          <WbDialog
            v-model:open="open2"
            title="确认高级选项"
            description="嵌套弹窗自动升至 --wb-z-dialog-nested，底层弹窗轻微缩放退后。"
            size="sm"
            close-label="关闭"
            data-testid="show-nested-dialog-popup"
          >
            <p class="ov-dialog-para">按 Esc 仅关闭当前嵌套层，底层弹窗保持打开。</p>
            <template #footer="{ close }">
              <button type="button" class="ov-btn is-primary" data-testid="btn-close-nested" @click="close">知道了</button>
            </template>
          </WbDialog>
        </WbDialog>
        <WbDialog
          v-model:open="open3"
          title="轻量信息弹窗"
          description="使用 bare 页脚变体，无顶部边框与灰底。"
          size="sm"
          footer-variant="bare"
          close-label="关闭"
          data-testid="show-bare-dialog-popup"
        >
          <p class="ov-dialog-para">适合单步提示或简洁表单场景。</p>
          <template #footer="{ close }">
            <button type="button" class="ov-btn is-primary" @click="close">完成</button>
          </template>
        </WbDialog>
        <WbAlertDialog
          v-model:open="open4"
          title="确定删除这个会话？"
          description="删除后本地消息记录与未保存草稿将被永久清除，无法撤销。"
          cancel-label="取消"
          confirm-label="删除会话"
          :loading="loading"
          cancel-test-id="show-alert-cancel"
          confirm-test-id="show-alert-confirm"
          data-testid="show-alert-popup"
          @confirm="handleConfirm"
          @cancel="() => { state2 = '已取消删除'; }"
        />
        <WbSheet
          v-model:open="open5"
          title="会话详情"
          description="窄窗模式下从右侧滑入的详情与面板容器。"
          close-label="关闭"
          data-testid="show-sheet-popup"
        >
          <div class="ov-sheet-body">
            <div class="ov-sheet-sec">
              <div class="ov-sheet-k">工作目录</div>
              <div class="ov-sheet-v">F:\Administrator\Documents\Fluxgate-Agent</div>
            </div>
            <div class="ov-sheet-sec">
              <div class="ov-sheet-k">上下文用量</div>
              <div class="ov-sheet-v">42% · 正常</div>
            </div>
            <div class="ov-sheet-sec">
              <div class="ov-sheet-k">后台任务</div>
              <div class="ov-sheet-v">暂无运行中的任务</div>
            </div>
          </div>
          <template #footer="{ close }">
            <button type="button" class="ov-btn" @click="close">收起</button>
          </template>
        </WbSheet>
      </section>
      <section class="ov-card">
        <h2 class="ov-card-title">WbSelect &amp; WbCombobox</h2>
        <div class="ov-form-grid">
          <label class="ov-field">
            <span class="ov-label">界面语言（分组选择）</span>
            <WbSelect
              v-model="modelValue"
              :options="options"
              placeholder="请选择语言"
              aria-label="界面语言"
              data-testid="show-select-trigger"
              content-test-id="show-select-popup"
            />
          </label>
          <label class="ov-field">
            <span class="ov-label">目标仓库（可搜索 + 状态行）</span>
            <WbCombobox
              v-model="modelValue2"
              :search-term="searchTerm"
              @update:searchTerm="searchTerm = $event"
              :options="options2"
              placeholder="搜索本地仓库或远端环境…"
              empty-text="没有匹配的环境"
              status-text="共 4 个可用环境"
              :clearable="true"
              aria-label="目标仓库"
              data-testid="show-combobox-input"
              content-test-id="show-combobox-popup"
            />
          </label>
        </div>
      </section>
      <section class="ov-card">
        <h2 class="ov-card-title">WbAnchoredToast &amp; 右下堆叠 Toast</h2>
        <div class="ov-row">
          <button
            ref_key="copyBtnRef"
            ref="copyBtnRef"
            type="button"
            class="ov-btn"
            data-testid="btn-anchored-toast"
            @click="handleClick2"
          >
            <CopyIcon class="ov-ico" aria-hidden="true" />
            <span>复制代码</span>
          </button>
          <button type="button" class="ov-btn" data-testid="btn-stack-toasts" @click="handleClick3"> 触发堆叠 Toast </button>
          <button type="button" class="ov-btn" data-testid="btn-update-toast" @click="handleClick4"> 原地更新 Toast </button>
          <div class="ov-edge-spacer">
            <WbMenu
              :items="items"
              align="end"
              data-testid="show-edge-menu-popup"
              @select="state2 = `\u53F3\u7F18\u83DC\u5355: ${$event}`;"
            >
              <template #trigger>
                <button type="button" class="ov-btn" data-testid="btn-edge-menu"> 右缘碰撞菜单 </button>
              </template>
            </WbMenu>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style>
.ov-page {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
  font-family: var(--font-body,system-ui,sans-serif);
  min-height: 100vh;
  padding: 24px 32px 48px;
}

.ov-header {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin: 0 auto 24px;
  max-width: 1280px;
  padding-bottom: 16px;
}

.ov-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,Georgia,serif);
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 4px;
}

.ov-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  margin: 0;
}

.ov-toolbar {
  align-items: center;
  display: flex;
  gap: 8px;
}

.ov-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(2,minmax(0,1fr));
  margin: 0 auto;
  max-width: 1280px;
}

@media (max-width:960px) {
  .ov-grid {
    grid-template-columns: 1fr;
  }
}

.ov-card {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px;
}

.ov-card-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ov-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ov-btn,
.ov-row {
  align-items: center;
}

.ov-btn {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-sm);
  font-weight: 500;
  gap: 6px;
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  padding: 0 12px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),border-color var(--wb-dur-fast) var(--wb-ease-out);
}

.ov-btn:hover {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
  color: var(--wb-fg-0);
}

.ov-btn:focus-visible,
.ov-ctx-zone:focus-visible,
.ov-icon-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.ov-btn.is-primary {
  background: var(--wb-primary);
  border-color: transparent;
  box-shadow: var(--wb-rim-primary),var(--wb-shadow-xs);
  color: var(--wb-primary-fg);
}

.ov-btn.is-primary:hover {
  background: var(--wb-primary-hover);
  color: var(--wb-primary-fg);
}

.ov-btn.is-danger-outline {
  border-color: var(--wb-danger);
  color: var(--wb-danger-fg);
}

.ov-btn.is-danger-outline:hover {
  background: var(--wb-danger-bg);
}

.ov-icon-btn {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-md);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-md);
}

.ov-icon-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.ov-ico {
  height: var(--wb-icon);
  width: var(--wb-icon);
}

.ov-tip-group {
  gap: 6px;
}

.ov-ctx-zone,
.ov-tip-group {
  align-items: center;
  display: inline-flex;
}

.ov-ctx-zone {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border-hover);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  height: 52px;
  justify-content: center;
  min-width: 220px;
  outline: none;
  padding: 0 16px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.ov-pop-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 240px;
}

.ov-pop-head {
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 600;
  padding-bottom: 4px;
}

.ov-pop-item {
  align-items: center;
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 12px;
  justify-content: space-between;
  padding: 4px 0;
}

.ov-muted {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ov-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ov-dialog-para {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.ov-sheet-body {
  gap: 14px;
}

.ov-sheet-body,
.ov-sheet-sec {
  display: flex;
  flex-direction: column;
}

.ov-sheet-sec {
  border-bottom: 1px solid var(--wb-border);
  gap: 4px;
  padding-bottom: 12px;
}

.ov-sheet-k {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ov-sheet-v {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  word-break: break-all;
}

.ov-form-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.ov-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ov-label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  font-weight: 500;
}

.ov-edge-spacer {
  margin-inline-start: auto;
}
</style>
