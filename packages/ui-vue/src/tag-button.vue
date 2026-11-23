<script setup lang="ts">
import type { TagSize } from "./tag";

// @acme/ui의 TagButton(tag.tsx)을 옮겼다. 추천 키워드 태그(Figma tag__button 9227:68629). 선택 상태가 없는 버튼이다.
// 기본은 연보라 배경, hover는 흰 배경(Figma primary-on-hover) + 밑줄, pressed는 진한 연보라 + 밑줄.
// Figma hover, pressed 글자는 body 스타일이지만 크기, 행간이 label과 같아 밑줄만 더한다.
const { size = "large" } = defineProps<{ size?: TagSize }>();

defineSlots<{ default: () => unknown }>();

const base =
  "inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full " +
  "bg-action-primary-on text-text-basic transition-colors duration-200 " +
  "hover:bg-action-primary-on-hover hover:underline " +
  "active:bg-action-primary-pressed active:underline";

const sizes: Record<TagSize, string> = {
  large: "h-10 px-3 text-label-medium",
  medium: "h-8 px-2.5 text-label-small",
  small: "h-6 px-2 text-label-xsmall",
};
</script>

<template>
  <button
    :class="[base, sizes[size]]"
    type="button"
  >
    <slot />
  </button>
</template>
