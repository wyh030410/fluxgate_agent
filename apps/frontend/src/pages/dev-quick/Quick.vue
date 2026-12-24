<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import QuickComposer from "@/quick/composer/QuickComposer.vue";

const router = useRouter();
const streaming = ref(false);
const streaming2 = ref(false);
const state = ref([]);
const state2 = ref([]);
const message = ref('');
function handleSubmit(arg) {
  state.value.unshift(`[${new Date().toLocaleTimeString()}] submit: ${JSON.stringify(arg)}`);
  if (state.value.length > 5) {
    state.value.length = 5;
  }
  streaming.value = true;
  setTimeout(() => {
    streaming.value = false;
  }, 2000);
}
function handleSubmit2(arg) {
  state2.value.unshift(`[${new Date().toLocaleTimeString()}] submit: ${JSON.stringify(arg)}`);
  if (state2.value.length > 5) {
    state2.value.length = 5;
  }
  streaming2.value = true;
  setTimeout(() => {
    streaming2.value = false;
  }, 2000);
}
async function handleClick() {
  message.value = '';
  try {
    const session = await quickAPI.createSession('演示会话');
    router.push(`/quick/${session.id}`);
  } catch (error) {
    message.value = error?.message || '创建失败（后端未运行？）';
  }
}
</script>

<template>
  <div class="dq-wrap">
    <header class="dq-head">
      <h2 class="dq-title">QuickComposer 演示</h2>
      <p class="dq-sub">测试输入框的两种变体及所有模式</p>
    </header>
    <section class="dq-section">
      <h3 class="dq-sec-title">variant="home"</h3>
      <div class="dq-home-preview">
        <QuickComposer variant="home" :streaming="streaming" @submit="handleSubmit" @stop="streaming = false" />
      </div>
      <div v-if="state.length" class="dq-log">
        <div v-for="(item, index) in state" :key="index" class="dq-log-line">{{ item }}</div>
      </div>
    </section>
    <section class="dq-section">
      <h3 class="dq-sec-title">variant="session"</h3>
      <div class="dq-session-preview">
        <div class="dq-mock-messages">
          <div class="dq-mock-msg dq-mock-msg--user">这是一条用户消息的样子</div>
          <div class="dq-mock-msg dq-mock-msg--assistant"> 这是助手回复。<span v-if="streaming2" class="dq-cursor">▌</span></div>
        </div>
        <QuickComposer
          variant="session"
          :streaming="streaming2"
          @submit="handleSubmit2"
          @stop="streaming2 = false"
        />
      </div>
      <div v-if="state2.length" class="dq-log">
        <div v-for="(item, index) in state2" :key="index" class="dq-log-line">{{ item }}</div>
      </div>
    </section>
    <section class="dq-section">
      <h3 class="dq-sec-title">会话页预览</h3>
      <p class="dq-hint">需要后端运行后，点击「新建会话」再跳转至 /quick/:id</p>
      <button class="dq-btn" @click="handleClick">新建会话并跳转</button>
      <div v-if="message" class="dq-error">{{ message }}</div>
    </section>
  </div>
</template>

<style scoped>
.dq-wrap {
  margin: 0 auto;
  max-width: 760px;
  padding: 24px 16px 80px;
}

.dq-head {
  margin-bottom: 32px;
}

.dq-title {
  color: var(--text-0);
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.dq-sub {
  color: var(--text-3);
  font-size: 13px;
}

.dq-section {
  margin-bottom: 40px;
}

.dq-sec-title {
  color: var(--text-2);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: .04em;
  margin-bottom: 12px;
  text-transform: uppercase;
}

.dq-home-preview {
  display: flex;
  justify-content: center;
}

.dq-session-preview {
  border: 1px solid var(--border);
  border-radius: var(--radius-lg,14px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dq-mock-messages {
  background: var(--bg-0,#fafafa);
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 100px;
  padding: 16px;
}

.dq-mock-msg {
  border-radius: 10px;
  font-size: 13px;
  max-width: 70%;
  padding: 8px 12px;
}

.dq-mock-msg--user {
  align-self: flex-end;
  background: var(--action-primary,#171717);
  color: var(--action-primary-text,#fafafa);
}

.dq-mock-msg--assistant {
  align-self: flex-start;
  background: var(--bg-2,#f5f5f5);
  color: var(--text-0);
}

.dq-cursor {
  animation: blink 1s step-end infinite;
  opacity: .5;
}

@keyframes blink {
  0%,
  to {
    opacity: .5;
  }
  50% {
    opacity: 0;
  }
}

.dq-log {
  background: var(--bg-2,#f5f5f5);
  border-radius: var(--radius-sm,8px);
  margin-top: 8px;
  padding: 8px 12px;
}

.dq-log-line {
  color: var(--text-2);
  font-family: var(--font-mono,monospace);
  font-size: 11px;
  margin-bottom: 2px;
  word-break: break-all;
}

.dq-hint {
  color: var(--text-3);
  font-size: 12px;
  margin-bottom: 10px;
}

.dq-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--action-primary,#171717);
  border: none;
  border-radius: var(--radius-pill);
  color: var(--action-primary-text,#fafafa);
  cursor: pointer;
  font-size: 13px;
  padding: 8px 18px;
  transition: background .1s;
}

.dq-btn:hover {
  background: var(--action-primary-hover,#262626);
}

.dq-error {
  color: var(--error,#dc2626);
  font-size: 12px;
  margin-top: 8px;
}
</style>
