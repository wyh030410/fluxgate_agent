<script setup lang="ts">
import { ref, unref } from "vue";
import { useTheme } from "@/shared/lib/theme.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import UsageMeter2 from "@/shared/UsageMeter.vue";

const {
  resolved,
  setPreference
} = useTheme();
function handleClick() {
  setPreference(resolved.value === 'dark' ? 'light' : 'dark');
}
const nowMs = Date.parse('2026-11-17T04:00:00Z');
function fn(arg) {
  return new Date(nowMs + arg * 60000).toISOString();
}
const used = ref(42);
const value = {
  plan_name: 'Fluxgate Agent 专业版',
  meters: [{
    key: 'session_42',
    label: '当前周期',
    used: 42,
    limit: 100,
    unit: 'cny',
    resets_at: fn(192)
  }, {
    key: 'daily_0',
    label: '今日视频时长',
    used: 0,
    limit: 180,
    unit: 'seconds',
    resets_at: fn(580)
  }, {
    key: 'weekly_85',
    label: '周度生图配额',
    used: 425,
    limit: 500,
    unit: 'count',
    resets_at: fn(2 * 1440 + 360)
  }, {
    key: 'monthly_100',
    label: '月度成片直出额度',
    used: 30,
    limit: 30,
    unit: 'count',
    resets_at: fn(14 * 1440)
  }, {
    key: 'chat_unlimited',
    label: '剧本与分镜对话',
    used: 360,
    limit: 0,
    unit: 'count',
    resets_at: null
  }]
};
</script>

<template>
  <div class="dm-page sh-scroll" data-testid="dev-usage-meter-page">
    <div class="dm-container">
      <header class="dm-head">
        <div>
          <h1 class="dm-title serif">订阅用量条样式预览（UsageMeter）</h1>
          <p class="dm-subtitle"> 展示 0%、42%、85%（≥80% 警示色）、100%（耗尽错误色）、不限（不画进度条）及多行多分组与无上限消费占比形态。 </p>
        </div>
        <div class="dm-actions">
          <button
            type="button"
            class="sh-btn sh-btn-secondary sh-btn-sm"
            data-testid="dev-toggle-theme"
            @click="handleClick"
          >{{ resolved === 'dark' ? '切换亮色' : '切换暗色' }}</button>
          <button type="button" class="sh-btn sh-btn-ghost sh-btn-sm" @click="openSettings('usage')">打开用量弹窗</button>
        </div>
      </header>
      <section class="sh-card dm-card" data-testid="dev-meter-states-card">
        <div class="dm-card-head">
          <h2 class="dm-card-title serif">订阅</h2>
          <span class="dm-plan-meta">{{ value.plan_name }} · 2026-12-18 到期</span>
        </div>
        <div class="dm-meter-stack">
          <UsageMeter2
            v-for="meter in value.meters"
            :key="meter.key"
            mode="quota"
            :label="meter.label"
            :sub-label="meter.key === 'chat_unlimited' ? '套餐有效期内不限次数' : ''"
            :used="meter.used"
            :limit="meter.limit"
            :unit="meter.unit"
            :resets-at="meter.resets_at"
            :now-ms="nowMs"
          />
        </div>
      </section>
      <section class="sh-card dm-card" data-testid="dev-meter-multigroup-card">
        <div class="dm-card-head">
          <h2 class="dm-card-title serif">多行多分组与 180ms 过渡预览</h2>
          <div class="dm-seg" data-testid="dev-live-presets">
            <button
              v-for="value2 in [0, 42, 85, 100]"
              :key="value2"
              type="button"
              class="dm-seg-btn"
              :class="{ 'is-on': used === value2 }"
              :data-testid="`dev-preset-${value2}`"
              @click="used = value2"
            >{{ value2 }}%</button>
          </div>
        </div>
        <div class="dm-group">
          <div class="dm-group-title">基础创作额度 · 工作室版</div>
          <div class="dm-meter-stack">
            <UsageMeter2
              mode="quota"
              label="当前周期（点击右上角切换动画）"
              :used="used"
              :limit="100"
              unit="cny"
              :resets-at="fn(192)"
              :now-ms="nowMs"
            />
            <UsageMeter2
              mode="quota"
              label="周限额"
              :used="320"
              :limit="500"
              unit="cny"
              :resets-at="fn(4 * 1440 + 180)"
              :now-ms="nowMs"
            />
          </div>
        </div>
        <div class="dm-group">
          <div class="dm-group-title">专项媒体加购包 · 视频与生图</div>
          <div class="dm-meter-stack">
            <UsageMeter2
              mode="quota"
              label="Seedance 视频生成时长包"
              :used="264"
              :limit="300"
              unit="seconds"
              :resets-at="fn(11 * 1440)"
              :now-ms="nowMs"
            />
            <UsageMeter2
              mode="quota"
              label="Seedream 高清生图包"
              :used="50"
              :limit="200"
              unit="count"
              :resets-at="fn(11 * 1440)"
              :now-ms="nowMs"
            />
            <UsageMeter2
              mode="quota"
              label="角色与场景资产库容量"
              sub-label="订阅期内不限存储数量"
              :used="128"
              :limit="0"
              unit="count"
            />
          </div>
        </div>
      </section>
      <section class="sh-card dm-card" data-testid="dev-meter-share-card">
        <div class="dm-card-head">
          <h2 class="dm-card-title serif">消费按类型拆分（无上限占比形态）</h2>
          <span class="dm-plan-meta">近 7 天合计 ¥47.80</span>
        </div>
        <div class="dm-meter-stack">
          <UsageMeter2
            mode="share"
            label="文本"
            sub-label="186 次请求 · 输入 42.6万 / 输出 11.8万"
            :share-pct="25.9"
            amount-label="¥12.40"
          />
          <UsageMeter2 mode="share" label="图片" sub-label="32 张图片" :share-pct="20.1" amount-label="¥9.60" />
          <UsageMeter2 mode="share" label="视频" sub-label="9 条视频 · 45 秒" :share-pct="54" amount-label="¥25.80" />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dm-page {
  background: var(--sh-bg-page);
  flex: 1;
  height: 100%;
  overflow-y: auto;
}

.dm-container {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin: 0 auto;
  max-width: 760px;
  padding: 12px 28px 56px;
  width: 100%;
}

.dm-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.dm-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 22px;
  font-weight: 500;
  margin: 0;
}

.dm-subtitle {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  margin: 4px 0 0;
}

.dm-actions {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 8px;
}

.dm-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 22px;
}

.dm-card-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
}

.dm-card-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 16px;
  font-weight: 500;
  margin: 0;
}

.dm-plan-meta {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
}

.dm-meter-stack {
  gap: 14px;
}

.dm-group,
.dm-meter-stack {
  display: flex;
  flex-direction: column;
}

.dm-group {
  gap: 12px;
}

.dm-group+.dm-group {
  border-top: 1px solid var(--border);
  padding-top: 16px;
}

.dm-group-title {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  font-weight: 600;
}

.dm-seg {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  display: inline-flex;
  gap: 2px;
  padding: 2px;
}

.dm-seg-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  font-variant-numeric: tabular-nums;
  height: 24px;
  padding: 0 9px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.dm-seg-btn.is-on {
  background: var(--sh-bg-page);
  box-shadow: 0 0 0 1px var(--border);
  color: var(--text-0);
}
</style>
