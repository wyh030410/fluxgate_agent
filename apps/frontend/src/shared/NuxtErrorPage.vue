<script>
import { createBlock, defineAsyncComponent, guardReactiveProps, normalizeProps, openBlock, unref } from "vue";

export default {
  __name: 'nuxt-error-page',
  props: {
    error: Object
  },
  setup(__props) {
    const error2 = __props.error,
      statusCode = Number(error2.statusCode || 500),
      value = statusCode === 404,
      statusMessage = error2.statusMessage ?? (value ? 'Page Not Found' : 'Internal Server Error'),
      message = error2.message || error2.toString(),
      stack = undefined,
      Value = defineAsyncComponent(value ? () => import('@/pages/error-404/Error404.vue') : () => import('@/pages/error-500/Error500.vue'));
    return (_ctx, _cache) => (openBlock(), createBlock(unref(Value), normalizeProps(guardReactiveProps({
      status: unref(statusCode),
      statusText: unref(statusMessage),
      statusCode: unref(statusCode),
      statusMessage: unref(statusMessage),
      description: unref(message),
      stack: unref(stack)
    })), null, 16));
  }
};
</script>
