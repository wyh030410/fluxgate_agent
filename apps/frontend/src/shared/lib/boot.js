import { createApp, createSSRApp, nextTick } from "vue";
import { fn_Ua, fn_hE, fn_uE, nuxtText } from "@/vendor/nuxt.js";
import { const_g7 } from "@/shared/lib/workbenchHost.js";
import { fn_mme } from "@/shared/lib/mcpApi.js";
import BrowserExtensionBlock from "@/shared/BrowserExtensionBlock.vue";
import NuxtRoot from "@/shared/NuxtRoot.vue";

fn_mme('wb-code', {
  id: 'browser-extension',
  component: BrowserExtensionBlock
});

let const_a_;

{
  let value;
  const_a_ = async function () {
    if (value) return value;
    const vueApp = window.__NUXT__?.serverRendered ?? document.getElementById('__NUXT_DATA__')?.dataset.ssr === 'true' ? createSSRApp(NuxtRoot) : createApp(NuxtRoot),
      value2 = fn_uE({
        vueApp
      });
    async function errorHandler(arg) {
      await value2.callHook('app:error', arg);
      value2.payload.error ||= fn_Ua(arg);
    }
    vueApp.config.errorHandler = errorHandler;
    value2.hook('app:suspense:resolve', () => {
      if (vueApp.config.errorHandler === errorHandler) {
        vueApp.config.errorHandler = undefined;
      }
    });
    try {
      await fn_hE(value2, const_g7);
    } catch (error2) {
      errorHandler(error2);
    }
    try {
      await value2.hooks.callHook('app:created', vueApp);
      await value2.hooks.callHook('app:beforeMount', vueApp);
      vueApp.mount(nuxtText);
      await value2.hooks.callHook('app:mounted', vueApp);
      await nextTick();
    } catch (error2) {
      errorHandler(error2);
    }
    return vueApp;
  };
  value = const_a_().catch(error2 => {
    throw console.error('Error while mounting app:', error2), error2;
  });
}
