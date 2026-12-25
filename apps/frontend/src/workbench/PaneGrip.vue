<script setup lang="ts">
// What can be taken hold of in a strip between two panels: five blocks that are always there. The strip itself is the parent.
defineProps({
  /** Between two panels below each other. */
  lying: { type: Boolean }
});
</script>

<template>
  <span class="wb-grip" :class="{ 'is-lying': lying }" aria-hidden="true" />
</template>

<style>
.wb-grip,
.wb-grip:after,
.wb-grip:before {
  pointer-events: none;
  position: absolute;
}

.wb-grip {
  --wb-grip-dots: repeating-linear-gradient(180deg,currentColor 0 4px,transparent 4px 8px);
  color: var(--wb-fg-3);
  inset: 0;
}

.wb-grip.is-lying {
  --wb-grip-dots: repeating-linear-gradient(90deg,currentColor 0 4px,transparent 4px 8px);
}

.wb-grip:after,
.wb-grip:before {
  background: var(--wb-grip-dots);
  content: "";
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out);
}

/* The blocks to hold on to. */
.wb-grip:after {
  height: 36px;
  left: calc(50% - 2px);
  opacity: .7;
  top: calc(50% - 18px);
  width: 4px;
}

/* The whole line, only while it is of use. */
.wb-grip:before {
  bottom: 12px;
  left: calc(50% - 2px);
  opacity: 0;
  top: 12px;
  width: 4px;
}

.wb-grip.is-lying:after {
  height: 4px;
  left: calc(50% - 18px);
  top: calc(50% - 2px);
  width: 36px;
}

.wb-grip.is-lying:before {
  bottom: auto;
  height: 4px;
  left: 12px;
  right: 12px;
  top: calc(50% - 2px);
  width: auto;
}

[role=separator]:hover > .wb-grip {
  color: var(--wb-fg-1);
}

[role=separator]:focus-visible > .wb-grip,
[role=separator].is-resizing > .wb-grip {
  color: var(--wb-primary);
}

[role=separator]:focus-visible > .wb-grip:after,
[role=separator]:hover > .wb-grip:after,
[role=separator].is-resizing > .wb-grip:after {
  opacity: 1;
}

[role=separator]:focus-visible > .wb-grip:before,
[role=separator]:hover > .wb-grip:before,
[role=separator].is-resizing > .wb-grip:before {
  opacity: .3;
}

html.lite .wb-grip:after,
html.lite .wb-grip:before {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-grip:after,
  .wb-grip:before {
    transition: none !important;
  }
}
</style>
