<script setup lang="ts">
import { ref, unref } from "vue";
import StructureTree from "@/pages/dev-tree/StructureTree.vue";

const selectedId = ref(null);
const rootNode = {
  id: 'root',
  label: '时光邮局',
  status: 'in_progress'
};
const branches = ['第一封信', '重逢', '误会', '真相', '告别', '重生', '转机', '决心', '试炼', '执念', '裂缝', '秘密', '代价', '遗忘', '重燃', '黑暗', '光芒', '交换', '告白', '背叛', '危机', '救赎', '离别', '归来', '错过', '边界', '守候', '绽放', '煎熬', '诺言', '伪装', '觉醒', '漩涡', '燃烧', '天涯', '遗书', '相认', '逃离', '追寻', '彼岸', '静默', '重塑', '尘埃', '涅槃', '惊变', '寻踪', '冰释', '呼唤', '惘然', '转圜', '风起', '雷动', '星落', '月升', '曙光', '余晖', '告终', '永恒', '新生', '尾声'].map((label, index) => ({
  id: `ep${index + 1}`,
  label,
  status: index < 2 ? 'completed' : index === 2 ? 'in_progress' : 'not_started',
  data: {
    number: index + 1
  }
}));
const summaryNodes = [{
  id: 'phase-setup',
  label: '开端',
  status: 'completed',
  summaryLinks: ['ep1', 'ep2', 'ep3', 'ep4', 'ep5', 'ep6', 'ep7', 'ep8', 'ep9', 'ep10', 'ep11', 'ep12']
}, {
  id: 'phase-rising',
  label: '发展',
  status: 'in_progress',
  summaryLinks: ['ep13', 'ep14', 'ep15', 'ep16', 'ep17', 'ep18', 'ep19', 'ep20', 'ep21', 'ep22', 'ep23', 'ep24', 'ep25', 'ep26', 'ep27', 'ep28', 'ep29', 'ep30']
}, {
  id: 'phase-climax',
  label: '高潮',
  status: 'not_started',
  summaryLinks: ['ep31', 'ep32', 'ep33', 'ep34', 'ep35', 'ep36', 'ep37', 'ep38', 'ep39', 'ep40', 'ep41', 'ep42'],
  emphasis: true
}, {
  id: 'phase-resolution',
  label: '结局',
  status: 'not_started',
  summaryLinks: ['ep43', 'ep44', 'ep45', 'ep46', 'ep47', 'ep48', 'ep49', 'ep50', 'ep51', 'ep52', 'ep53', 'ep54', 'ep55', 'ep56', 'ep57', 'ep58', 'ep59', 'ep60']
}];
function handleSelect(arg) {
  selectedId.value = arg.id;
}
const selectedId2 = ref(null);
const rootNode2 = {
  id: 'story-root',
  label: '时光邮局（全剧）',
  status: 'in_progress'
};
const branches2 = [{
  id: 'setup',
  label: '开端',
  status: 'completed',
  phase: 'setup',
  tone: 'setup',
  data: {
    pct: 20
  },
  children: [{
    id: 'ep1',
    label: 'EP01',
    status: 'completed'
  }, {
    id: 'ep2',
    label: 'EP02',
    status: 'completed'
  }]
}, {
  id: 'rising',
  label: '发展',
  status: 'in_progress',
  phase: 'rising',
  tone: 'rising',
  data: {
    pct: 30
  },
  children: [{
    id: 'ep3',
    label: 'EP03',
    status: 'in_progress'
  }, {
    id: 'ep4',
    label: 'EP04',
    status: 'not_started'
  }, {
    id: 'ep5',
    label: 'EP05',
    status: 'not_started'
  }]
}, {
  id: 'turn',
  label: '转折',
  status: 'not_started',
  phase: 'turn',
  tone: 'turn',
  data: {
    pct: 20
  },
  children: [{
    id: 'ep6',
    label: 'EP06',
    status: 'not_started'
  }, {
    id: 'ep7',
    label: 'EP07',
    status: 'not_started'
  }]
}, {
  id: 'climax',
  label: '高潮',
  status: 'not_started',
  phase: 'climax',
  tone: 'climax',
  data: {
    pct: 20
  },
  children: [{
    id: 'ep8',
    label: 'EP08',
    status: 'not_started'
  }, {
    id: 'ep9',
    label: 'EP09',
    status: 'not_started'
  }]
}, {
  id: 'resolution',
  label: '结局',
  status: 'not_started',
  phase: 'resolution',
  tone: 'resolution',
  data: {
    pct: 10
  },
  children: [{
    id: 'ep10',
    label: 'EP10',
    status: 'not_started'
  }]
}];
function handleSelect2(arg) {
  selectedId2.value = arg.id;
}
const selectedId3 = ref(null);
const rootNode3 = {
  id: 'var-root',
  label: '状态演示',
  status: 'in_progress'
};
const branches3 = [{
  id: 'var-setup',
  label: '开端（已完成）',
  status: 'completed',
  phase: 'setup',
  tone: 'setup',
  children: [{
    id: 'var-ep1',
    label: 'EP01 完成',
    status: 'completed'
  }, {
    id: 'var-ep2',
    label: 'EP02 完成',
    status: 'completed'
  }]
}, {
  id: 'var-rising',
  label: '发展（进行中）',
  status: 'in_progress',
  phase: 'rising',
  tone: 'rising',
  children: [{
    id: 'var-ep3',
    label: 'EP03 进行中',
    status: 'in_progress'
  }, {
    id: 'var-ep4',
    label: 'EP04 未开始',
    status: 'not_started'
  }]
}, {
  id: 'var-climax',
  label: '高潮（未开始）',
  status: 'not_started',
  phase: 'climax',
  tone: 'climax',
  children: [{
    id: 'var-ep5',
    label: 'EP05 未开始',
    status: 'not_started'
  }, {
    id: 'var-ep6',
    label: 'EP06 锁定',
    status: 'locked'
  }]
}, {
  id: 'var-locked',
  label: '锁定分支',
  status: 'locked'
}];
const selectedId4 = ref(null);
const rootNode4 = {
  id: 'kb-root',
  label: '剧名',
  status: 'not_started'
};
const branches4 = [{
  id: 'kb-b1',
  label: '分支 A',
  status: 'not_started'
}, {
  id: 'kb-b2',
  label: '分支 B',
  status: 'in_progress'
}, {
  id: 'kb-b3',
  label: '分支 C',
  status: 'completed'
}, {
  id: 'kb-b4',
  label: '分支 D（锁定）',
  status: 'locked'
}];
</script>

<template>
  <div class="dev-page">
    <div class="dev-header">
      <h1 class="serif">StructureTree 组件演示</h1>
      <p class="dev-desc">Dev-only — 展示制作结构树（§8）与剧情结构树（§4.5）的渲染效果。</p>
    </div>
    <section class="demo-section">
      <h2>制作结构树（视频制作阶段）</h2>
      <p class="demo-desc">根 = 剧名；中间 = 各集节点；底部 = 剧情阶段汇总，「高潮」阶段加强调。点击节点选中。</p>
      <div class="demo-box">
        <StructureTree
          :root-node="rootNode"
          :branches="branches"
          :summary-nodes="summaryNodes"
          :selected-id="selectedId"
          @select="handleSelect"
        >
          <template #branch="{ node }">
            <span class="node-ep-num">EP{{ String(node.data?.number ?? '').padStart(2, '0') }}</span>
            <span class="node-label truncate">{{ node.label }}</span>
          </template>
          <template #summary="{ node }">
            <span class="node-label">{{ node.label }}</span>
          </template>
        </StructureTree>
        <p class="demo-info">已选中：{{ selectedId ?? '无' }}</p>
      </div>
    </section>
    <section class="demo-section">
      <h2>剧情结构树（篇幅占比调整）</h2>
      <p class="demo-desc">根 = 全剧；分支 = 5 个剧情阶段（开端 / 发展 / 转折 / 高潮 / 结局）；叶 = 各集。</p>
      <div class="demo-box">
        <StructureTree
          :root-node="rootNode2"
          :branches="branches2"
          :selected-id="selectedId2"
          @select="handleSelect2"
        >
          <template #branch="{ node }">
            <span class="node-label">{{ node.label }}</span>
            <span class="node-pct dim">{{ node.data?.pct }}%</span>
          </template>
        </StructureTree>
        <p class="demo-info">已选中：{{ selectedId2 ?? '无' }}</p>
      </div>
    </section>
    <section class="demo-section">
      <h2>状态变体 &amp; 阶段色</h2>
      <p class="demo-desc">所有节点状态样式：未开始（中性）/ 制作中（品牌金）/ 已完成（绿色）/ 锁定；分支带 tone 色条。</p>
      <div class="demo-box">
        <StructureTree
          :root-node="rootNode3"
          :branches="branches3"
          :selected-id="selectedId3"
          @select="selectedId3 = $event.id"
        >
          <template #branch="{ node }">
            <span class="node-label">{{ node.label }}</span>
          </template>
        </StructureTree>
        <p class="demo-info">已选中：{{ selectedId3 ?? '无' }}</p>
      </div>
    </section>
    <section class="demo-section">
      <h2>键盘可达性演示</h2>
      <p class="demo-desc">点击树后用方向键在节点间移动，Enter/空格选中。</p>
      <div class="demo-box">
        <StructureTree
          :root-node="rootNode4"
          :branches="branches4"
          :selected-id="selectedId4"
          @select="selectedId4 = $event.id"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.dev-page {
  height: 100%;
  margin: 0 auto;
  max-width: 1200px;
  overflow-y: auto;
  padding: 32px 40px 80px;
}

.dev-header {
  border-bottom: 1px solid var(--border);
  margin-bottom: 40px;
  padding-bottom: 24px;
}

.dev-header h1 {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
}

.dev-desc {
  color: var(--text-2);
  font-size: 13px;
}

.demo-section {
  margin-bottom: 48px;
}

.demo-section h2 {
  color: var(--text-0);
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 6px;
}

.demo-desc {
  color: var(--text-2);
  font-size: 12.5px;
  margin-bottom: 16px;
}

.demo-box {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.demo-info {
  background: var(--surface-raised);
  border-top: 1px solid var(--border);
  color: var(--text-3);
  font-size: 12px;
  padding: 8px 16px;
}

.node-ep-num {
  color: var(--text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .04em;
}

.node-pct {
  font-family: var(--font-mono);
  font-size: 10px;
}
</style>
