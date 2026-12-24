import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, resolveComponent, shallowRef, unref } from "vue";
import { fn_Qw, fn_SE, fn_a0, fn_bn, fn_kE, fn_or, fn_qc, fn_un, fn_wE, fn_xx, fn_zw } from "@/vendor/nuxt.js";
import { cancelIdleCallback, fn_pP, requestIdleCallback } from "@/shared/lib/router.js";
import { fn_vP2 } from "@/shared/lib/theme.js";

const fn_ie = (...arg) => arg.find(item => item !== undefined);

export function fn_oe(arg) {
  const componentName = arg.componentName || 'NuxtLink';
  function fn(arg2) {
    return typeof arg2 == 'string' && arg2.startsWith('#');
  }
  function fn2(arg2, arg3, arg4) {
    const value = arg4 ?? arg.trailingSlash;
    if (!arg2 || value !== 'append' && value !== 'remove') return arg2;
    if (typeof arg2 == 'string') return fn_R(arg2, value);
    const value2 = 'path' in arg2 && arg2.path !== undefined ? arg2.path : arg3(arg2).path;
    return {
      ...arg2,
      name: undefined,
      path: fn_R(value2, value)
    };
  }
  function useLink(arg2) {
    const value = fn_bn(),
      value2 = fn_a0(),
      hasTarget = computed(() => !!unref(arg2.target) && unref(arg2.target) !== '_self'),
      isAbsoluteUrl = computed(() => {
        const value6 = unref(arg2.to) || unref(arg2.href) || '';
        return typeof value6 == 'string' && fn_or(value6, {
          acceptRelative: true
        });
      }),
      value3 = resolveComponent('RouterLink'),
      value4 = value3 && typeof value3 != 'string' ? value3.useLink : undefined,
      isExternal = computed(() => {
        if (unref(arg2.external)) return true;
        const value6 = unref(arg2.to) || unref(arg2.href) || '';
        return typeof value6 == 'object' ? false : value6 === '' || isAbsoluteUrl.value;
      }),
      to = computed(() => {
        const value6 = unref(arg2.to) || unref(arg2.href) || '';
        return isExternal.value ? value6 : fn2(value6, value.resolve, unref(arg2.trailingSlash));
      }),
      value5 = isExternal.value ? undefined : value4?.({
        ...arg2,
        to,
        viewTransition: unref(arg2.viewTransition)
      }),
      href = computed(() => {
        const value6 = unref(arg2.trailingSlash) ?? arg.trailingSlash;
        if (!to.value || isAbsoluteUrl.value || fn(to.value)) return to.value;
        if (isExternal.value) {
          const value7 = typeof to.value == 'object' && 'path' in to.value ? fn_kE(to.value) : to.value,
            value8 = typeof value7 == 'object' ? value.resolve(value7).href : value7;
          return fn_R(value8, value6);
        }
        return typeof to.value == 'object' ? value.resolve(to.value)?.href ?? null : fn_R(fn_Qw(value2.app.baseURL, to.value), value6);
      });
    return {
      to,
      hasTarget,
      isAbsoluteUrl,
      isExternal,
      href,
      isActive: value5?.isActive ?? computed(() => to.value === value.currentRoute.value.path),
      isExactActive: value5?.isExactActive ?? computed(() => to.value === value.currentRoute.value.path),
      route: value5?.route ?? computed(() => value.resolve(to.value)),
      async navigate(arg3) {
        await fn_wE(href.value, {
          replace: unref(arg2.replace),
          external: isExternal.value || hasTarget.value
        });
      }
    };
  }
  return defineComponent({
    name: componentName,
    props: {
      to: {
        type: [String, Object],
        default: undefined,
        required: false
      },
      href: {
        type: [String, Object],
        default: undefined,
        required: false
      },
      target: {
        type: String,
        default: undefined,
        required: false
      },
      rel: {
        type: String,
        default: undefined,
        required: false
      },
      noRel: {
        type: Boolean,
        default: undefined,
        required: false
      },
      prefetch: {
        type: Boolean,
        default: undefined,
        required: false
      },
      prefetchOn: {
        type: [String, Object],
        default: undefined,
        required: false
      },
      noPrefetch: {
        type: Boolean,
        default: undefined,
        required: false
      },
      activeClass: {
        type: String,
        default: undefined,
        required: false
      },
      exactActiveClass: {
        type: String,
        default: undefined,
        required: false
      },
      prefetchedClass: {
        type: String,
        default: undefined,
        required: false
      },
      replace: {
        type: Boolean,
        default: undefined,
        required: false
      },
      ariaCurrentValue: {
        type: String,
        default: undefined,
        required: false
      },
      external: {
        type: Boolean,
        default: undefined,
        required: false
      },
      custom: {
        type: Boolean,
        default: undefined,
        required: false
      },
      trailingSlash: {
        type: String,
        default: undefined,
        required: false
      }
    },
    useLink,
    setup(arg2, {
      slots
    }) {
      const value = fn_bn(),
        {
          to,
          href,
          navigate,
          isExternal,
          hasTarget,
          isAbsoluteUrl
        } = useLink(arg2),
        state = shallowRef(false),
        state2 = ref(null),
        fn3 = arg3 => {
          state2.value = arg2.custom ? arg3?.$el?.nextElementSibling : arg3?.$el;
        };
      function fn4(arg3) {
        return !state.value && (typeof arg2.prefetchOn == 'string' ? arg2.prefetchOn === arg3 : arg2.prefetchOn?.[arg3] ?? arg.prefetchOn?.[arg3]) && (arg2.prefetch ?? arg.prefetch) !== false && arg2.noPrefetch !== true && arg2.target !== '_blank' && !fn_ce();
      }
      async function prefetch(arg3 = fn_un()) {
        if (state.value) return;
        state.value = true;
        const value2 = typeof to.value == 'string' ? to.value : isExternal.value ? fn_kE(to.value) : value.resolve(to.value).fullPath,
          value3 = isExternal.value ? new URL(value2, window.location.href).href : value2;
        await Promise.all([arg3.hooks.callHook('link:prefetch', value3).catch(() => {}), !isExternal.value && !hasTarget.value && fn_vP2(to.value, value).catch(() => {})]);
      }
      if (fn4('visibility')) {
        const value2 = fn_un();
        let value3,
          value4 = null;
        onMounted(() => {
          const value5 = fn_se();
          fn_pP(() => {
            value3 = requestIdleCallback(() => {
              if (state2?.value?.tagName) {
                value4 = value5.observe(state2.value, async () => {
                  value4?.();
                  value4 = null;
                  await prefetch(value2);
                });
              }
            });
          });
        });
        onBeforeUnmount(() => {
          if (value3) {
            cancelIdleCallback(value3);
          }
          value4?.();
          value4 = null;
        });
      }
      return () => {
        if (!isExternal.value && !hasTarget.value && !fn(to.value)) {
          const value2 = {
            ref: fn3,
            to: to.value,
            activeClass: arg2.activeClass || arg.activeClass,
            exactActiveClass: arg2.exactActiveClass || arg.exactActiveClass,
            replace: arg2.replace,
            ariaCurrentValue: arg2.ariaCurrentValue,
            custom: arg2.custom
          };
          return arg2.custom || (fn4('interaction') && (value2.onPointerenter = prefetch.bind(null, undefined), value2.onFocus = prefetch.bind(null, undefined)), state.value && (value2.class = arg2.prefetchedClass || arg.prefetchedClass), value2.rel = arg2.rel || undefined), h(resolveComponent('RouterLink'), value2, slots.default);
        }
        const target = arg2.target || null,
          rel = fn_ie(arg2.noRel ? '' : arg2.rel, arg.externalRelAttribute, isAbsoluteUrl.value || hasTarget.value ? 'noopener noreferrer' : '') || null;
        return arg2.custom ? slots.default ? slots.default({
          href: href.value,
          navigate,
          prefetch,
          get route() {
            if (!href.value) return;
            const uRL = new URL(href.value, window.location.href);
            return {
              path: uRL.pathname,
              fullPath: uRL.pathname,
              get query() {
                return fn_zw(uRL.search);
              },
              hash: uRL.hash,
              params: {},
              name: undefined,
              matched: [],
              redirectedFrom: undefined,
              meta: {},
              href: href.value
            };
          },
          rel,
          target,
          isExternal: isExternal.value || hasTarget.value,
          isActive: false,
          isExactActive: false
        }) : null : h('a', {
          ref: state2,
          href: href.value || null,
          rel,
          target,
          onClick: async arg3 => {
            if (!(isExternal.value || hasTarget.value)) {
              arg3.preventDefault();
              try {
                const value2 = fn_SE(href.value);
                return await (arg2.replace ? value.replace(value2) : value.push(value2));
              } finally {
                if (fn(to.value)) {
                  const value2 = to.value.slice(1);
                  let value3 = value2;
                  try {
                    value3 = decodeURIComponent(value2);
                  } catch {}
                  document.getElementById(value3)?.focus();
                }
              }
            }
          }
        }, slots.default?.());
      };
    }
  });
}

function fn_R(arg, arg2) {
  const value = arg2 === 'append' ? fn_xx : fn_qc;
  return fn_or(arg) && !arg.startsWith('http') ? arg : value(arg, true);
}

function fn_se() {
  const value = fn_un();
  if (value._observer) return value._observer;
  let intersectionObserver = null;
  const map = new Map(),
    observe = (arg, arg2) => (intersectionObserver ||= new IntersectionObserver(arg3 => {
      for (const item of arg3) {
        const value2 = map.get(item.target);
        if ((item.isIntersecting || item.intersectionRatio > 0) && value2) {
          value2();
        }
      }
    }), map.set(arg, arg2), intersectionObserver.observe(arg), () => {
      map.delete(arg);
      intersectionObserver?.unobserve(arg);
      if (map.size === 0) {
        intersectionObserver?.disconnect();
        intersectionObserver = null;
      }
    });
  return value._observer = {
    observe
  };
}

const const_ue = /2g/;

function fn_ce() {
  const connection = navigator.connection;
  return !!(connection && (connection.saveData || const_ue.test(connection.effectiveType)));
}
