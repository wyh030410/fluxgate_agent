<script setup lang="ts">
import { unref } from "vue";
import { useTheme } from "@/shared/lib/theme.js";
import ProjectTypeIcon from "@/projects/icon/ProjectTypeIcon.vue";

const {
  resolvedTheme,
  setThemeMode
} = useTheme();
function handleClick() {
  setThemeMode(resolvedTheme.value === 'dark' ? 'light' : 'dark');
}
const list = [{
  theme: 'light',
  title: '亮色模式（暖灰纸纹侧栏）',
  bgHex: '#F6F5F2'
}, {
  theme: 'dark',
  title: '暗色模式（深炭侧栏）',
  bgHex: '#111112'
}];
const list2 = [{
  type: 'quick',
  name: '对话',
  toneDesc: '暖沙色系 · 圆润气泡'
}, {
  type: 'imagegen',
  name: '图片',
  toneDesc: '青绿色系 · 山景画框'
}, {
  type: 'director',
  name: '视频',
  toneDesc: '靛紫配色 · 取景播放'
}, {
  type: 'drama',
  name: '短剧',
  toneDesc: '玫瑰砖红 · 斜纹场记板'
}, {
  type: 'custom-module',
  name: '默认兜底',
  toneDesc: '中性灰调 · 新增模块'
}];
const list3 = [{
  type: 'drama',
  title: '雾港迷踪 · 第三季（当前选中）',
  stateTag: '选中'
}, {
  type: 'quick',
  title: '敦煌飞天壁画矿物设色推演（悬停）',
  stateTag: '悬停'
}, {
  type: 'imagegen',
  title: '青瓷器物概念氛围图集',
  stateTag: '普通'
}, {
  type: 'director',
  title: '山野春茶品牌开场短片',
  stateTag: '普通'
}];
</script>

<template>
  <div class="pi-page sh-scroll" data-testid="dev-project-icons-page">
    <div class="pi-container">
      <header class="pi-head">
        <div>
          <h1 class="pi-title serif">创作类型小色块图标（ProjectTypeIcon）</h1>
          <p class="pi-subtitle"> 22×22 圆角 7px 色块 + 14px 双色调手绘 SVG（圆润 1.6 线宽、12–16% 同色层次填充），覆盖「对话 / 图片 / 视频 / 短剧」与中性默认兜底 × 普通 / 悬停 / 选中 × 亮色 / 暗色。 </p>
        </div>
        <button
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm"
          data-testid="dev-pi-toggle-theme"
          @click="handleClick"
        >{{ resolvedTheme === 'dark' ? '切换页面为亮色' : '切换页面为暗色' }}</button>
      </header>
      <div class="pi-dual-grid" data-testid="dev-pi-dual-grid">
        <section
          v-for="item in list"
          :key="item.theme"
          class="pi-surface-card"
          :class="`is-${item.theme}`"
          :data-theme="item.theme"
          :data-testid="`dev-pi-matrix-${item.theme}`"
        >
          <div class="pi-surface-head">
            <span class="pi-surface-title serif">{{ item.title }}</span>
            <span class="pi-surface-meta mono">{{ item.bgHex }}</span>
          </div>
          <div class="pi-matrix-head"><span class="pi-col-type">类型与色系</span><span class="pi-col-state">普通态</span><span class="pi-col-state">悬停态</span><span class="pi-col-state">选中态</span></div>
          <div
            v-for="item2 in list2"
            :key="`${item.theme}-${item2.type}`"
            class="pi-matrix-row"
            :data-testid="`dev-pi-row-${item.theme}-${item2.type}`"
          >
            <div class="pi-type-meta">
              <span class="pi-type-name">{{ item2.name }}</span>
              <span class="pi-type-tone">{{ item2.toneDesc }}</span>
            </div>
            <div class="pi-cell">
              <ProjectTypeIcon :type="item2.type" :size="22" />
            </div>
            <div class="pi-cell is-row-hover-sim">
              <ProjectTypeIcon :type="item2.type" :size="22" hovered="" />
            </div>
            <div class="pi-cell is-row-active-sim">
              <ProjectTypeIcon :type="item2.type" :size="22" active="" />
            </div>
          </div>
          <div class="pi-mock-list-head">侧栏真实行高（34px）排版预览</div>
          <div class="pi-mock-list">
            <div
              v-for="(item2, index) in list3"
              :key="`${item.theme}-sample-${item2.type}`"
              class="pi-mock-row"
              :class="{ 'is-active': index === 0, 'is-hovered': index === 1 }"
            >
              <ProjectTypeIcon :type="item2.type" :size="22" :active="index === 0" :hovered="index === 1" />
              <span class="pi-mock-row-title serif">{{ item2.title }}</span>
              <span class="pi-mock-row-tag">{{ item2.stateTag }}</span>
            </div>
          </div>
        </section>
      </div>
      <section class="sh-card pi-scale-card" data-testid="dev-pi-scale-card">
        <div class="pi-scale-head">
          <h2 class="pi-scale-title serif">多尺寸缩放与图形细节检视（18px / 22px / 32px）</h2>
          <span class="pi-scale-sub">验证矢量圆头线条与双色调半透明层次在不同尺寸下均清晰饱满</span>
        </div>
        <div class="pi-scale-row">
          <div v-for="item in list2" :key="`scale-${item.type}`" class="pi-scale-group">
            <div class="pi-scale-icons">
              <ProjectTypeIcon :type="item.type" :size="18" />
              <ProjectTypeIcon :type="item.type" :size="22" />
              <ProjectTypeIcon :type="item.type" :size="32" active="" />
            </div>
            <span class="pi-scale-label">{{ item.name }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.pi-page {
  background: var(--sh-bg-page);
  flex: 1;
  height: 100%;
  overflow-y: auto;
  padding: 28px 28px 40px;
}

.pi-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 0 auto;
  max-width: 1040px;
}

.pi-head {
  align-items: flex-start;
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.pi-title {
  color: var(--text-0);
  font-size: 22px;
  font-weight: 500;
  margin: 0 0 6px;
}

.pi-subtitle {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.55;
  margin: 0;
}

.pi-dual-grid {
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

@media (max-width:860px) {
  .pi-dual-grid {
    grid-template-columns: 1fr;
  }
}

.pi-surface-card {
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 18px 16px;
}

.pi-surface-card.is-light {
  background: #f6f5f2;
  border: 1px solid rgba(0,0,0,.09);
  color: #171717;
}

.pi-surface-card.is-dark {
  background: #111112;
  border: 1px solid hsla(0,0%,100%,.11);
  color: #f5f5f5;
}

.pi-surface-head {
  align-items: center;
  border-bottom: 1px solid hsla(0,0%,50%,.16);
  display: flex;
  justify-content: space-between;
  padding-bottom: 6px;
}

.pi-surface-title {
  font-size: 15px;
  font-weight: 500;
}

.pi-surface-meta {
  font-size: 11.5px;
  opacity: .58;
}

.pi-matrix-head {
  align-items: center;
  display: grid;
  font-size: 11.5px;
  font-weight: 500;
  grid-template-columns: minmax(0,1.4fr) repeat(3,68px);
  opacity: .62;
  padding: 2px 4px;
}

.pi-col-state {
  text-align: center;
}

.pi-matrix-row {
  align-items: center;
  border-radius: 8px;
  display: grid;
  grid-template-columns: minmax(0,1.4fr) repeat(3,68px);
  padding: 6px 4px;
}

.pi-type-meta {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.pi-type-name {
  font-size: 13.5px;
  font-weight: 600;
}

.pi-type-tone {
  font-size: 11.5px;
  opacity: .62;
}

.pi-cell {
  align-items: center;
  border-radius: 8px;
  display: flex;
  height: 34px;
  justify-content: center;
}

.pi-surface-card.is-light .pi-cell.is-row-hover-sim {
  background: #1716130c;
}

.pi-surface-card.is-light .pi-cell.is-row-active-sim {
  background: #17161316;
}

.pi-surface-card.is-dark .pi-cell.is-row-hover-sim {
  background: #ffffff0e;
}

.pi-surface-card.is-dark .pi-cell.is-row-active-sim {
  background: #ffffff19;
}

.pi-mock-list-head {
  border-top: 1px solid hsla(0,0%,50%,.16);
  font-size: 11.5px;
  font-weight: 500;
  margin-top: 4px;
  opacity: .62;
  padding-top: 10px;
}

.pi-mock-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pi-mock-row {
  align-items: center;
  border-radius: 8px;
  display: flex;
  font-size: 14px;
  gap: 9px;
  height: 34px;
  padding: 0 10px 0 8px;
  position: relative;
}

.pi-surface-card.is-light .pi-mock-row.is-hovered {
  background: #1716130c;
}

.pi-surface-card.is-light .pi-mock-row.is-active {
  background: #17161316;
}

.pi-surface-card.is-dark .pi-mock-row.is-hovered {
  background: #ffffff0e;
}

.pi-surface-card.is-dark .pi-mock-row.is-active {
  background: #ffffff19;
}

.pi-mock-row.is-active:before {
  background: currentColor;
  border-radius: 2px;
  content: "";
  height: 16px;
  left: 2px;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 2px;
}

.pi-mock-row-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pi-mock-row.is-active .pi-mock-row-title {
  font-weight: 500;
}

.pi-mock-row-tag {
  flex-shrink: 0;
  font-size: 11px;
  opacity: .55;
}

.pi-scale-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pi-scale-head {
  align-items: baseline;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.pi-scale-title {
  font-size: 15px;
  font-weight: 500;
  margin: 0;
}

.pi-scale-sub {
  color: var(--text-3);
  font-size: 12px;
}

.pi-scale-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.pi-scale-group {
  align-items: center;
  background: var(--sh-bg-sidebar);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 16px;
}

.pi-scale-icons {
  align-items: center;
  display: flex;
  gap: 10px;
}

.pi-scale-label {
  color: var(--text-2);
  font-size: 12px;
}
</style>
