<script setup>
// The page of a new tab: an address field, the dev servers of the session and the pages that were open before.
import { ArrowRightIcon, GlobeIcon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import PixelArt from "@/shared/PixelArt.vue";
import WbButton from "@/shared/WbButton.vue";
import { PANE_ART } from "@/workbench/lib/paneArt.js";
import BrowserNightSky from "@/panels/browser/BrowserNightSky.vue";
import WorkbenchPreviewServerCard from "@/panels/browser/WorkbenchPreviewServerCard.vue";

defineProps({
  sessionId: {},
  servers: {},
  /** [{ url, title, favicon }], the last one first. */
  recent: {},
  invalid: {
    type: Boolean
  }
});
const address = defineModel('address');
const emit = defineEmits(['go', 'open', 'reset', 'editing']);
const { t } = useI18n();
const fieldEl = ref(null);
function focus() {
  fieldEl.value?.focus();
  fieldEl.value?.select();
}
function siteOf(url) {
  try {
    const { host, pathname, search } = new URL(url);
    return host + (pathname === '/' ? '' : pathname) + search;
  } catch {
    return url;
  }
}
/** Only when the user just opened the browser, whose tab then gets the focus, on a slow computer a while later. What the user does meanwhile goes on. */
let waiting = null;
function stopWaiting() {
  clearInterval(waiting);
  for (const type of ['pointerdown', 'keydown']) removeEventListener(type, stopWaiting, true);
}
onMounted(() => {
  const until = Date.now() + 1500;
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, stopWaiting, true);
  waiting = setInterval(() => {
    const there = document.activeElement?.matches('[data-pane-heading][data-panel-tab="browser"]');
    if (!there && Date.now() < until) return;
    stopWaiting();
    if (there) focus();
  }, 60);
});
onBeforeUnmount(stopWaiting);
defineExpose({
  focus
});
</script>

<template>
  <div class="wb-start" data-testid="browser-start">
    <BrowserNightSky />
    <div class="wb-start__scroll">
      <div class="wb-start__content">
        <PixelArt v-bind="PANE_ART.window" class="wb-start__art" />
        <h2 class="wb-start__title">{{ t('workbench.browser.start.title') }}</h2>
        <form class="wb-start__form" :class="{ 'is-invalid': invalid }" @submit.prevent="emit('go')">
          <GlobeIcon :size="16" :stroke-width="1.75" class="wb-start__globe" aria-hidden="true" />
          <input
            ref="fieldEl"
            v-model="address"
            class="wb-browser__address wb-start__field"
            type="text"
            inputmode="url"
            spellcheck="false"
            autocomplete="off"
            :aria-label="t('workbench.browser.address')"
            :placeholder="t('workbench.browser.addressPlaceholder')"
            :aria-invalid="invalid"
            @focus="emit('editing', true)"
            @blur="emit('editing', false)"
            @keydown.esc.prevent="emit('reset')"
          >
          <WbButton type="submit" size="sm" :disabled="!address?.trim()" data-testid="browser-start-go">
            {{ t('workbench.browser.start.go') }}
            <ArrowRightIcon :size="14" :stroke-width="2" aria-hidden="true" />
          </WbButton>
        </form>
        <section v-if="servers?.length" class="wb-start__part">
          <h3 class="wb-start__label">{{ t('workbench.browser.servers') }}</h3>
          <WorkbenchPreviewServerCard v-for="server in servers" :key="server.id" :session-id="sessionId" :server="server" />
        </section>
        <section v-if="recent?.length" class="wb-start__part">
          <h3 class="wb-start__label">{{ t('workbench.browser.start.recent') }}</h3>
          <div class="wb-start__recent">
            <button v-for="page in recent" :key="page.url" type="button" class="wb-start__page" :title="page.url" data-testid="browser-start-recent" @click="emit('open', page.url)">
              <img v-if="page.favicon" class="wb-start__icon" :src="page.favicon" alt="">
              <GlobeIcon v-else :size="16" :stroke-width="1.75" class="wb-start__icon" aria-hidden="true" />
              <span class="wb-start__names">
                <span class="wb-start__name">{{ page.title || siteOf(page.url) }}</span>
                <span class="wb-start__site">{{ siteOf(page.url) }}</span>
              </span>
            </button>
          </div>
        </section>
        <p v-if="!servers?.length" class="wb-start__hint">{{ t('workbench.browser.start.hint') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wb-start {
  container-type: size;
  flex: 1 1 auto;
  min-height: 0;
  position: relative;
}

.wb-start__scroll {
  display: flex;
  height: 100%;
  overflow: hidden auto;
  position: relative;
}

.wb-start__content {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: auto;
  max-width: 480px;
  padding: 20px 20px 96px;
  width: 100%;
}

.wb-start__art {
  animation: wb-start-float 4.8s steps(1) infinite;
  height: 65px;
  width: 105px;
}

.wb-start__title {
  color: var(--wb-fg-0);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
  margin: 2px 0 4px;
  text-align: center;
}

.wb-start__form {
  align-items: center;
  background: var(--wb-bg-popover);
  border-radius: 12px;
  box-shadow: 0 0 0 1px var(--wb-border-hover),var(--wb-shadow-sm);
  box-sizing: border-box;
  display: flex;
  gap: 8px;
  height: 44px;
  padding: 0 6px 0 14px;
  transition: box-shadow var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-start__form:focus-within {
  box-shadow: 0 0 0 1px var(--wb-primary),0 0 0 4px color-mix(in srgb,var(--wb-primary) 18%,transparent);
}

.wb-start__form.is-invalid {
  box-shadow: 0 0 0 1px var(--wb-danger);
}

.wb-start__globe {
  color: var(--wb-fg-3);
  flex: none;
}

.wb-start__field {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  flex: 1 1 auto;
  font: var(--wb-text-sm,13px) var(--font-body,system-ui,sans-serif);
  height: 100%;
  min-width: 0;
  outline: none;
  padding: 0;
}

.wb-start__field::placeholder {
  color: var(--wb-fg-placeholder);
}

.wb-start__part {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
  min-width: 0;
  width: 100%;
}

.wb-start__label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  margin: 0;
}

.wb-start__recent {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill,minmax(min(190px,100%),1fr));
}

.wb-start__page {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: 10px;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 10px;
  min-width: 0;
  outline: none;
  padding: 8px 12px;
  text-align: left;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-start__page:hover {
  background: var(--wb-bg-popover);
  border-color: var(--wb-border-hover);
}

.wb-start__page:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-start__icon {
  color: var(--wb-fg-3);
  flex: none;
  height: 16px;
  object-fit: contain;
  width: 16px;
}

.wb-start__names {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wb-start__name,
.wb-start__site {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-start__name {
  font-size: var(--wb-text-sm,13px);
}

.wb-start__hint,
.wb-start__site {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-start__hint {
  line-height: 1.5;
  margin: 0;
  text-align: center;
}

@container (max-height: 300px) {
  .wb-start__art {
    display: none;
  }
  .wb-start__content {
    padding-bottom: 20px;
  }
}

@keyframes wb-start-float {
  0%,to {
    transform: translateY(0);
  }
  25% {
    transform: translateY(-3px);
  }
  50% {
    transform: translateY(-6px);
  }
  75% {
    transform: translateY(-3px);
  }
}

:global(html.lite) .wb-start__art {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-start__art {
    animation: none;
  }
  .wb-start__form,
  .wb-start__page {
    transition: none;
  }
}
</style>
