<script>
import { Suspense, createBlock, createElementBlock, onErrorCaptured, openBlock, provide, resolveDynamicComponent, unref, withCtx } from "vue";
import { const_Ka, fn_Hd, fn_La, fn_Ud, fn_bn, fn_c0, fn_un } from "@/vendor/nuxt.js";
import App from "@/shared/App.vue";
import NuxtErrorPage from "@/shared/NuxtErrorPage.vue";

const const_i2e = {
  key: 0
};

export default {
  __name: 'nuxt-root',
  setup(__props) {
    const Fn = () => null,
      value = fn_un(),
      value2 = value.deferHydration();
    if (value.isHydrating) {
      const value6 = value.hooks.hookOnce('app:error', value2);
      fn_bn().beforeEach(value6);
    }
    const value3 = false;
    provide(const_Ka, fn_Ud());
    value.hooks.callHookWith(arg => arg.map(item => item()), 'vue:setup');
    const error2 = fn_Hd(),
      value4 = false,
      value5 = /bot\b|chrome-lighthouse|facebookexternalhit|google\b/i;
    onErrorCaptured((arg, arg2, arg3) => {
      if (value.hooks.callHook('vue:error', arg, arg2, arg3).catch(error3 => console.error('[nuxt] Error in `vue:error` hook', error3)), value5.test(navigator.userAgent)) return value.hooks.callHook('app:error', arg), console.error(`[nuxt] Not rendering error page for bot with user agent \`${navigator.userAgent}\`:`, arg), false;
      if (fn_c0(arg) && (arg.fatal || arg.unhandled)) return value.runWithContext(() => fn_La(arg)), false;
    });
    const context = false;
    return (_ctx, _cache) => (openBlock(), createBlock(Suspense, {
      onResolve: unref(value2)
    }, {
      default: withCtx(() => [unref(value4) ? (openBlock(), createElementBlock('div', const_i2e)) : unref(error2) ? (openBlock(), createBlock(unref(NuxtErrorPage), {
        key: 1,
        error: unref(error2)
      }, null, 8, ['error'])) : unref(context) ? (openBlock(), createBlock(unref(Fn), {
        key: 2,
        context: unref(context)
      }, null, 8, ['context'])) : unref(value3) ? (openBlock(), createBlock(resolveDynamicComponent(unref(value3)), {
        key: 3
      })) : (openBlock(), createBlock(unref(App), {
        key: 4
      }))]),
      _: 1
    }, 8, ['onResolve']));
  }
};
</script>
