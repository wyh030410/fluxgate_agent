<script setup lang="ts">
import { computed, reactive, ref, unref } from "vue";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import { fn_Dn } from "@/quick/media/lib/mediaActions.js";
import ContextMenu from "@/quick/media/ContextMenu.vue";
import { fn_On, fn_Tn } from "@/quick/media/lib/quickMessages.js";
import QuickMediaCard from "@/quick/media/QuickMediaCard.vue";
import QuickMediaGroup from "@/quick/media/QuickMediaGroup.vue";
import QuickGalleryPanel from "@/quick/media/QuickGalleryPanel.vue";
import QuickMediaViewer from "@/quick/media/QuickMediaViewer.vue";

function fn(arg, arg2, arg3, arg4, arg5) {
  const value3 = `<svg xmlns="http://www.w3.org/2000/svg" width="${arg}" height="${arg2}" viewBox="0 0 ${arg} ${arg2}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${arg3}"/><stop offset="1" stop-color="${arg4}"/></linearGradient></defs><rect width="${arg}" height="${arg2}" fill="url(#g)"/><circle cx="${arg * 0.72}" cy="${arg2 * 0.3}" r="${Math.min(arg, arg2) * 0.12}" fill="rgba(255,255,255,0.55)"/><path d="M0 ${arg2 * 0.78} Q ${arg * 0.3} ${arg2 * 0.55} ${arg * 0.55} ${arg2 * 0.74} T ${arg} ${arg2 * 0.66} V ${arg2} H 0 Z" fill="rgba(0,0,0,0.22)"/><text x="${arg * 0.05}" y="${arg2 * 0.14}" font-family="sans-serif" font-size="${Math.round(Math.min(arg, arg2) * 0.06)}" fill="rgba(255,255,255,0.78)">${arg5}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(value3)}`;
}
const list = [['#1f3a5f', '#f2a65a'], ['#264653', '#e9c46a'], ['#3d405b', '#f2cc8f'], ['#355070', '#eaac8b'], ['#2a9d8f', '#f4f1de'], ['#5f0f40', '#fb8b24'], ['#0b3954', '#bfd7ea'], ['#283618', '#fefae0']];
let count = 0;
function fn2(arg) {
  const id = ++count,
    ratio = arg.ratio || '16:9',
    [value3, value4] = ratio === '9:16' ? [540, 960] : ratio === '1:1' ? [800, 800] : [960, 540],
    [value5, value6] = list[id % list.length],
    kind = arg.kind || 'image',
    value7 = (arg.status || 'done') === 'done';
  return reactive({
    id,
    role: 'assistant',
    kind,
    status: 'done',
    content: null,
    media_url: value7 && kind === 'image' ? fn(value3, value4, value5, value6, `\u793A\u610F\u56FE ${id}`) : null,
    poster_url: null,
    error: null,
    favorite: false,
    created_at: 't',
    ...arg,
    params: {
      ratio,
      prompt: arg.prompt || '黄昏时分的海边灯塔，暖色逆光',
      ...(arg.params || {})
    }
  });
}
const list2 = [{
  label: '完成（悬停看操作）',
  msg: fn2({})
}, {
  label: '已收藏',
  msg: fn2({
    favorite: true
  })
}, {
  label: '排队中（多行批量）',
  msg: fn2({
    status: 'processing',
    params: {
      queued: true
    }
  })
}, {
  label: '润色中',
  msg: fn2({
    status: 'processing',
    params: {
      polishing: true
    }
  })
}, {
  label: '生成中',
  msg: fn2({
    status: 'processing'
  })
}, {
  label: '失败（可重试）',
  msg: fn2({
    status: 'failed',
    error: '当前账户可用余额不足，请充值后再试。'
  })
}];
const value = Array.from({
  length: 4
}, () => fn2({
  prompt: '江南雨巷，青石板路，水墨淡彩'
}));
const value2 = Array.from({
  length: 2
}, () => fn2({
  ratio: '9:16',
  prompt: '竹林深处的茶室，晨雾'
}));
const list3 = [fn2({
  prompt: '雨夜的江南石桥',
  params: {
    polished_prompt: '雨夜的江南石桥，青石栏杆被雨水打湿反着微光，远处一盏暖黄灯笼，低机位仰拍，电影感，细雨丝清晰可见。'
  }
})];
const list4 = [fn2({
  kind: 'video',
  prompt: '镜头缓慢推近，花瓣随风飘落',
  media_url: 'data:video/mp4;base64,',
  poster_url: fn(960, 540, '#3d405b', '#f2cc8f', '视频海报帧'),
  params: {
    duration: 8,
    resolution: '1080p'
  }
})];
function fn3(arg) {
  return fn_On(arg)[0];
}
const block = computed(() => fn3(value));
const block2 = computed(() => fn3(value2));
const block3 = computed(() => fn3(list3));
const block4 = computed(() => fn3(list4));
const computedValue = computed(() => [...value, ...value2, ...list3, ...list4, ...list2.map(item => item.msg)]);
const items = computed(() => fn_Tn(computedValue.value));
function fn4(arg) {
  arg.favorite = !arg.favorite;
}
function handleFavorite(arg) {
  const value3 = computedValue.value.find(item => item.id === arg);
  if (value3) {
    fn4(value3);
  }
}
const state = reactive({
  open: false,
  x: 0,
  y: 0,
  target: null
});
const items2 = computed(() => (state.target ? fn_Dn([state.target], {
  canShowInFolder: true,
  hasComposer: true
}) : []).map(item => ({
  key: item.action,
  label: item.action,
  separated: item.separated
})));
function handleMenu(target, arg) {
  state.target = target;
  state.x = arg.clientX;
  state.y = arg.clientY;
  state.open = true;
}
function handleSelect(arg) {
  if (state.target) {
    if (arg === 'open') {
      handleOpen(state.target);
    } else {
      if (arg === 'favorite' || arg === 'unfavorite') {
        fn4(state.target);
      }
    }
  }
}
const open = ref(false);
const state2 = reactive({
  open: false,
  items: [],
  index: 0
});
function handleOpenItem(index, arg) {
  state2.items = [...arg];
  state2.index = index;
  state2.open = true;
}
function handleOpen(arg) {
  const index = items.value.findIndex(item => item.id === arg.id);
  if (index >= 0) {
    handleOpenItem(index, items.value);
  }
}
const modelValue = ref('16:9');
const modelValue2 = ref('720p');
const checked = ref(false);
const options = ['16:9', '9:16', '1:1', '4:3'].map(label => ({
  value: label,
  label
}));
const options2 = ['480p', '720p', '1080p'].map(label => ({
  value: label,
  label
}));
const theme = ref(typeof document < 'u' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
function handleClick() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme.value;
}
</script>

<template>
  <div class="mc-page sh-scroll" data-testid="dev-media-chat-page">
    <div class="mc-container">
      <header class="mc-head">
        <div>
          <h1 class="mc-title serif">会话里的图片 / 视频卡片与图库</h1>
          <p class="mc-subtitle"> 平面卡片：12px 圆角、1px 细边、无阴影；操作只在悬停或键盘聚焦时出现在卡片右上角，收藏后左上角留一个小角标。 一次请求生成的多张图合成一个网格卡；图库是从右侧滑出的面板。 </p>
        </div>
        <button
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm"
          data-testid="dev-mc-toggle-theme"
          @click="handleClick"
        >{{ theme === 'dark' ? '切换为亮色' : '切换为暗色' }}</button>
      </header>
      <section class="mc-section">
        <h2 class="mc-section-title">参数条里的下拉（与模型选择器同款面板）</h2>
        <div class="mc-param-row" data-testid="dev-mc-param-row">
          <QuickParamSelect v-model="modelValue" :options="options" aria-label="画幅" testid="dev-mc-param-ratio" />
          <QuickParamSelect
            v-model="modelValue2"
            :options="options2"
            aria-label="分辨率"
            testid="dev-mc-param-resolution"
          />
          <QuickParamSelect
            mode="toggles"
            label="更多"
            :options="[{ value: 'audio', label: '配音', checked: checked }]"
            aria-label="更多"
            testid="dev-mc-param-more"
            @toggle="checked = !checked"
          />
        </div>
      </section>
      <section class="mc-section">
        <h2 class="mc-section-title">单张图片的各种状态</h2>
        <div class="mc-state-grid" data-testid="dev-mc-states">
          <figure v-for="item in list2" :key="item.label" class="mc-state">
            <QuickMediaCard
              :msg="item.msg"
              :prompt="item.msg.params?.prompt"
              @open="handleOpen(item.msg)"
              @menu="handleMenu(item.msg, $event)"
            />
            <figcaption>{{ item.label }}</figcaption>
          </figure>
        </div>
      </section>
      <section class="mc-section">
        <h2 class="mc-section-title">一次生成多张：两列网格（横图 / 竖图）</h2>
        <div class="mc-groups">
          <QuickMediaGroup :block="block" @menu="handleMenu" @open="handleOpen" />
          <QuickMediaGroup :block="block2" @menu="handleMenu" @open="handleOpen" />
        </div>
      </section>
      <section class="mc-section">
        <h2 class="mc-section-title">视频卡（海报帧 + 播放）与润色后的提示词</h2>
        <div class="mc-groups">
          <QuickMediaGroup :block="block4" @menu="handleMenu" />
          <QuickMediaGroup :block="block3" @menu="handleMenu" @open="handleOpen" />
        </div>
      </section>
      <section class="mc-section">
        <h2 class="mc-section-title">图库与大图查看</h2>
        <div class="mc-actions">
          <button
            type="button"
            class="sh-btn sh-btn-secondary"
            data-testid="dev-mc-open-gallery"
            @click="open = true"
          > 打开图库面板 </button>
          <button
            type="button"
            class="sh-btn sh-btn-secondary"
            data-testid="dev-mc-open-viewer"
            @click="handleOpenItem(0, items)"
          > 打开大图查看 </button>
        </div>
      </section>
    </div>
    <QuickGalleryPanel
      :open="open"
      :session-id="0"
      :items="items"
      @close="open = false"
      @open-item="handleOpenItem"
      @favorite="handleFavorite"
    />
    <ContextMenu
      :open="state.open"
      :x="state.x"
      :y="state.y"
      :items="items2"
      @select="handleSelect"
      @close="state.open = false"
    />
    <QuickMediaViewer
      :open="state2.open"
      :items="state2.items"
      :index="state2.index"
      @update:index="state2.index = $event;"
      @favorite="handleFavorite"
      @close="state2.open = false"
    />
  </div>
</template>

<style scoped>
.mc-page {
  background: var(--sh-bg-page);
  height: 100%;
  overflow-y: auto;
}

.mc-container {
  margin: 0 auto;
  max-width: 1040px;
  padding: 32px 32px 80px;
}

.mc-head {
  align-items: flex-start;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 28px;
}

.mc-title {
  color: var(--text-0);
  font-size: 22px;
  font-weight: 500;
  margin: 0 0 6px;
}

.mc-subtitle {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.7;
  margin: 0;
  max-width: 720px;
}

.mc-section {
  margin-top: 32px;
}

.mc-section-title {
  color: var(--text-1);
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 14px;
}

.mc-param-row {
  align-items: center;
  display: flex;
  gap: 2px;
}

.mc-state-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3,minmax(0,1fr));
}

.mc-state {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
}

.mc-state figcaption {
  color: var(--text-3);
  font-size: 12.5px;
}

.mc-groups {
  align-items: start;
  display: grid;
  gap: 24px;
  grid-template-columns: minmax(0,3fr) minmax(0,2fr);
}

.mc-actions {
  display: flex;
  gap: 8px;
}

@media (max-width:860px) {
  .mc-state-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
  .mc-groups {
    grid-template-columns: minmax(0,1fr);
  }
}
</style>
