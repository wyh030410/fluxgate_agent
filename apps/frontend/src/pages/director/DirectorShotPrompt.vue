<script setup lang="ts">
import { BookOpenIcon, InfoIcon, StarsIcon } from "lucide-vue-next";
import { isRef, unref } from "vue";
import Tip from "@/shared/Tip.vue";
import StreamingText from "@/ui/streaming-text/StreamingText.vue";
import LiveStatusLine from "@/ui/live-status/LiveStatusLine.vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  PROMPT_EXAMPLES,
  PROMPT_STYLES,
  cancelPolish,
  editPrompt,
  onPromptInput,
  pickExample,
  polishModelLabel,
  polishPrompt,
  polishing,
  polishingStep,
  polishingStreamText,
  promptSaved,
  promptStyle,
  savePrompt,
  setPromptStyle,
  showExamples,
  t,
  selectedIsImageShot
} = useDirectorCtx();
</script>

<template>
  <div class="dir-field">
    <label class="dir-field-label">{{ t('director.shot.prompt') }}</label>
    <div class="dir-textarea-wrap mat-well">
      <div v-if="polishing" class="dir-stream-box">
        <StreamingText
          :text="polishingStreamText"
          :streaming="true"
          :placeholder="t('streaming.waitingFirstChunk')"
          max-height="180px"
          compact=""
        />
      </div>
      <textarea
        v-else
        v-model="editPrompt"
        class="dir-textarea"
        :placeholder="t('director.shot.promptPlaceholder')"
        rows="4"
        @input="onPromptInput"
        @blur="savePrompt"
      ></textarea>
      <LiveStatusLine v-if="polishing" :step="polishingStep || 'starting'" cancellable="" @cancel="cancelPolish" />
      <div class="dir-textarea-actions">
        <div
          v-if="!selectedIsImageShot"
          class="dir-style"
          role="radiogroup"
          :aria-label="t('director.shot.promptStyle')"
        >
          <div class="dir-seg dir-seg-mini mat-seg">
            <button
              v-for="item in PROMPT_STYLES"
              :key="item"
              type="button"
              role="radio"
              :aria-checked="promptStyle === item"
              class="dir-seg-btn"
              :class="{ active: promptStyle === item }"
              @click="setPromptStyle(item)"
            >{{ t(`director.shot.promptStyle_${item}`) }}</button>
          </div>
          <Tip :text="t('director.shot.promptStyleTip')" placement="top">
            <span class="dir-style-info">
              <InfoIcon :size="12" />
            </span>
          </Tip>
        </div>
        <div class="dir-example-wrap">
          <button class="dir-polish-btn" @click="showExamples = !showExamples"><BookOpenIcon :size="11" />{{ t('director.shot.examples') }}</button>
          <div v-if="showExamples" class="dir-examples-dropdown">
            <div v-for="item in PROMPT_EXAMPLES" :key="item" class="dir-example-item" @click="pickExample(item)">{{ item }}</div>
          </div>
        </div>
        <button
          v-if="!selectedIsImageShot"
          class="dir-polish-btn"
          :disabled="polishing"
          :title="polishModelLabel ? t('director.shot.polishWith', { model: polishModelLabel }) : t('director.shot.polishNoModel')"
          @click="polishPrompt"
        ><span v-if="polishing" class="btn-spin" /><StarsIcon v-else :size="11" /> {{ polishing ? t('director.shot.polishing') : t('director.shot.polish') }}</button>
      </div>
      <span v-if="promptSaved" class="dir-save-status">{{ t('director.shot.saved') }}</span>
    </div>
  </div>
</template>

<style scoped>
.dir-field {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dir-field-label {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-textarea-wrap {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  position: relative;
}

.dir-textarea {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-1);
  font-family: var(--font-content);
  font-size: 13.5px;
  letter-spacing: 0;
  line-height: 1.65;
  min-height: 80px;
  padding: var(--sp-2) var(--sp-3);
  resize: vertical;
  transition: border-color .15s;
}

.dir-textarea::-moz-placeholder {
  font-family: var(--font-body);
  font-size: 12.5px;
}

.dir-textarea::placeholder {
  font-family: var(--font-body);
  font-size: 12.5px;
}

.dir-textarea:focus {
  border-color: var(--border-focus);
  outline: none;
}

.dir-stream-box {
  background: var(--bg-input);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  min-height: 80px;
  padding: var(--sp-2) var(--sp-3);
}

.dir-textarea-actions {
  align-items: center;
  display: flex;
  gap: var(--sp-2);
  justify-content: flex-end;
}

.dir-example-wrap {
  position: relative;
}

.dir-style {
  align-items: center;
  display: inline-flex;
  gap: 4px;
  margin-right: auto;
}

.dir-seg-mini .dir-seg-btn {
  flex: none;
  padding: 3px 9px;
}

.dir-style-info {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
}

.dir-style-info:hover {
  color: var(--text-0);
}

.dir-examples-dropdown {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  bottom: 100%;
  box-shadow: var(--shadow-xl);
  left: 0;
  margin-bottom: 4px;
  max-height: 200px;
  overflow-y: auto;
  position: absolute;
  width: 240px;
  z-index: 100;
}

.dir-example-item {
  border-bottom: 1px solid var(--border);
  color: var(--text-1);
  cursor: pointer;
  font-size: 12px;
  line-height: 1.5;
  padding: var(--sp-2) var(--sp-3);
  transition: background .1s;
}

.dir-example-item:last-child {
  border-bottom: none;
}

.dir-example-item:hover {
  background: var(--bg-hover);
}

.dir-save-status {
  align-self: flex-end;
  animation: fade-in .2s;
  color: var(--state-done);
  font-size: 10px;
}

.dir-polish-btn {
  align-items: center;
  background: none;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font-size: 11px;
  font-weight: 500;
  gap: 5px;
  padding: 3px 10px;
  transition: background .12s,border-color .12s;
}

.dir-polish-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.dir-polish-btn:disabled {
  cursor: default;
  opacity: .5;
}

.dir-seg {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  overflow: hidden;
}

.dir-seg-btn {
  background: none;
  border: none;
  color: var(--text-2);
  cursor: pointer;
  flex: 1;
  font-size: 11px;
  padding: 4px 8px;
  transition: background .12s,color .12s;
  white-space: nowrap;
}

.dir-seg-btn.active {
  background: var(--brand);
  color: #fff;
}

.btn-spin {
  animation: spin .7s linear infinite;
  border: 1.5px solid;
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  display: block;
  flex-shrink: 0;
  height: 12px;
  width: 12px;
}

@media (prefers-reduced-motion:reduce) {
  .btn-spin {
    animation: none;
  }
}

@keyframes fade-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
