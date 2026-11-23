<script setup lang="ts">
// @acme/ui의 ButtonFloating(button-floating.tsx)을 옮겼다. 아이콘(svg)은 기본 slot으로 넘긴다.
// aria-label은 텍스트가 없는 버튼이라 필수다(props로 받는다).
const { ariaLabel } = defineProps<{ ariaLabel: string }>();

defineSlots<{ default: () => unknown }>();

// 값은 Figma PDS_v2 Button__floating 기준 (default / hovered / pressed).
const base =
  "inline-flex size-14 items-center justify-center cursor-pointer rounded-full " +
  "border border-border-neutral-light bg-action-default shadow-floating [&>svg]:size-6 " +
  "enabled:hover:bg-action-primary-hover enabled:active:bg-action-primary-pressed " +
  "disabled:cursor-not-allowed";
</script>

<template>
  <button
    :aria-label="ariaLabel"
    :class="base"
    type="button"
  >
    <slot />
  </button>
</template>
