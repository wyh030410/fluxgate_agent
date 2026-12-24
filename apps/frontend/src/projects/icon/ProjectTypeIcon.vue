<script lang="ts">
import { computed } from "vue";

const const_p = {
  quick: 'quick',
  chat: 'quick',
  text: 'quick',
  imagegen: 'imagegen',
  image: 'imagegen',
  images: 'imagegen',
  video: 'video',
  videos: 'video',
  ecom: 'ecom',
  ecommerce: 'ecom',
  outfit: 'outfit',
  director: 'director',
  drama: 'drama',
  dramas: 'drama'
};
function fn_f(arg) {
  const lowerCase = (arg || '').trim().toLowerCase();
  return const_p[lowerCase] ?? 'default';
}
function fn_v(arg, arg2 = 22) {
  const boxSize = Number.isFinite(arg2) && arg2 > 0 ? Math.round(arg2) : 22,
    borderRadius = boxSize === 22 ? 7 : Math.max(4, Math.round(boxSize * 7 / 22)),
    glyphSize = boxSize === 22 ? 14 : Math.max(10, Math.round(boxSize * 14 / 22));
  return {
    kind: fn_f(arg),
    boxSize,
    glyphSize,
    borderRadius
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  type: {
    default: 'default'
  },
  size: {
    default: 22
  },
  active: {
    type: Boolean,
    default: false
  },
  hovered: {
    type: Boolean,
    default: false
  }
});
const computedValue = computed(() => fn_v(props.type, props.size));
const computedValue2 = computed(() => ({
  width: `${computedValue.value.boxSize}px`,
  height: `${computedValue.value.boxSize}px`,
  minWidth: `${computedValue.value.boxSize}px`,
  minHeight: `${computedValue.value.boxSize}px`,
  borderRadius: `${computedValue.value.borderRadius}px`
}));
</script>

<template>
  <span
    class="pti-tile sh-no-lite-anim"
    :class="[`pti-tile--${computedValue.kind}`, { 'is-active': active, 'is-hovered': hovered }]"
    :style="computedValue2"
    :data-icon-kind="computedValue.kind"
    aria-hidden="true"
  >
    <svg
      v-if="computedValue.kind === 'quick'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <path
        d="M3.4 2.5h9.2A1.9 1.9 0 0 1 14.5 4.4v5.1a1.9 1.9 0 0 1-1.9 1.9H6.9l-2.65 2.02a.45.45 0 0 1-.72-.36V11.4h-.13A1.9 1.9 0 0 1 1.5 9.5V4.4a1.9 1.9 0 0 1 1.9-1.9Z"
        fill="currentColor"
        fill-opacity="0.14"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M5.1 5.75h5.8M5.1 8.25h3.7" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" />
    </svg>
    <svg
      v-else-if="computedValue.kind === 'imagegen'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <rect
        x="1.9"
        y="2.1"
        width="12.2"
        height="11.8"
        rx="2.6"
        fill="currentColor"
        fill-opacity="0.08"
        stroke="currentColor"
        stroke-width="1.6"
      />
      <circle cx="10.65" cy="5.45" r="1.25" fill="currentColor" />
      <path
        d="M2.2 12.15 5.85 8.35a.75.75 0 0 1 1.08 0l2.12 2.2 1.32-1.28a.7.7 0 0 1 .98 0l2.45 2.48v.35a1.6 1.6 0 0 1-1.6 1.6H3.8a1.6 1.6 0 0 1-1.6-1.55Z"
        fill="currentColor"
        fill-opacity="0.16"
      />
      <path
        d="M2.45 12.1 5.9 8.45a.7.7 0 0 1 1.02 0l2.12 2.2 1.34-1.3a.65.65 0 0 1 .92 0l2.25 2.28"
        stroke="currentColor"
        stroke-width="1.55"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg
      v-else-if="computedValue.kind === 'director'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <rect
        x="1.75"
        y="2.55"
        width="12.5"
        height="10.9"
        rx="2.6"
        fill="currentColor"
        fill-opacity="0.13"
        stroke="currentColor"
        stroke-width="1.6"
      />
      <path
        d="M6.55 5.65v4.7c0 .39.43.62.76.42l3.82-2.35a.5.5 0 0 0 0-.84L7.31 5.23a.5.5 0 0 0-.76.42Z"
        fill="currentColor"
        fill-opacity="0.20"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg
      v-else-if="computedValue.kind === 'video'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <rect
        x="1.6"
        y="3.9"
        width="8.9"
        height="8.2"
        rx="2.3"
        fill="currentColor"
        fill-opacity="0.13"
        stroke="currentColor"
        stroke-width="1.6"
      />
      <path
        d="M10.6 7.1 13.55 5.3a.5.5 0 0 1 .76.43v4.54a.5.5 0 0 1-.76.43L10.6 8.9"
        fill="currentColor"
        fill-opacity="0.16"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="4.75" cy="6.9" r="0.95" fill="currentColor" />
    </svg>
    <svg
      v-else-if="computedValue.kind === 'ecom'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <path
        d="M3.55 5.5h8.9a.9.9 0 0 1 .9.8l.68 5.85a1.75 1.75 0 0 1-1.74 1.95H3.71a1.75 1.75 0 0 1-1.74-1.95l.68-5.85a.9.9 0 0 1 .9-.8Z"
        fill="currentColor"
        fill-opacity="0.13"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path
        d="M5.75 7.75V4.5a2.25 2.25 0 0 1 4.5 0v3.25"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </svg>
    <svg
      v-else-if="computedValue.kind === 'outfit'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <path
        d="M8 7.2 2.35 10.6a1.05 1.05 0 0 0 .54 1.95h10.22a1.05 1.05 0 0 0 .54-1.95L8 7.2Z"
        fill="currentColor"
        fill-opacity="0.13"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linejoin="round"
      />
      <path
        d="M8 7.2V6.1a1.7 1.7 0 1 0-1.7-1.7"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg
      v-else-if="computedValue.kind === 'drama'"
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <path
        d="M2 6.55h12v4.65a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 11.2V6.55Z"
        fill="currentColor"
        fill-opacity="0.15"
      />
      <rect x="2" y="2.4" width="12" height="11.2" rx="2.4" stroke="currentColor" stroke-width="1.6" />
      <path d="M2.2 6.55h11.6" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" />
      <path
        d="M5.7 2.65 4.25 6.45M10.45 2.65 9.0 6.45"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </svg>
    <svg
      v-else
      viewBox="0 0 16 16"
      :width="computedValue.glyphSize"
      :height="computedValue.glyphSize"
      fill="none"
      focusable="false"
    >
      <rect x="2.1" y="2.1" width="11.8" height="11.8" rx="2.6" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.6"></rect><circle cx="6.1" cy="6.1" r="1" fill="currentColor"></circle><circle cx="9.9" cy="6.1" r="1" fill="currentColor"></circle><circle cx="6.1" cy="9.9" r="1" fill="currentColor"></circle><circle cx="9.9" cy="9.9" r="1" fill="currentColor"></circle>
    </svg>
  </span>
</template>
