<script setup lang="ts">
import type { ButtonIconSize, ButtonIconVariant } from "./button-icon";

// @acme/ui의 ButtonIcon(button-icon.tsx)을 옮겼다. 아이콘(svg)은 기본 slot으로 넘긴다.
// aria-label은 텍스트가 없는 버튼이라 필수다. 그래서 속성 상속에 맡기지 않고 props로 받는다.
const {
  ariaLabel,
  variant = "ghost",
  size = "large",
} = defineProps<{
  ariaLabel: string;
  variant?: ButtonIconVariant;
  size?: ButtonIconSize;
}>();

defineSlots<{ default: () => unknown }>();

// 값은 Figma PDS_v2 Button__icon 기준 (default / hovered / pressed). Figma에 disabled는 없다.
const base =
  "inline-flex items-center justify-center cursor-pointer bg-transparent " +
  "enabled:hover:bg-action-neutral-hover enabled:active:bg-action-neutral-pressed " +
  "disabled:cursor-not-allowed";

// ghost는 모서리가 둥근 사각형, outlined는 테두리가 있는 원형.
// ghost medium/small의 radius는 Figma 코드 값(1px)이 화면과 달라 크기에 맞춘 추정값이다.
const variants: Record<ButtonIconVariant, Record<ButtonIconSize, string>> = {
  ghost: {
    large: "size-12 rounded-medium [&>svg]:size-6",
    medium: "size-10 rounded-small [&>svg]:size-5",
    small: "size-8 rounded-xsmall [&>svg]:size-5",
  },
  outlined: {
    large: "size-12 rounded-full border border-border-neutral-light [&>svg]:size-6",
    medium: "size-10 rounded-full border border-border-neutral-light [&>svg]:size-4",
    small: "size-8 rounded-full border border-border-neutral-light [&>svg]:size-4",
  },
};
</script>

<template>
  <button
    :aria-label="ariaLabel"
    :class="[base, variants[variant][size]]"
    type="button"
  >
    <slot />
  </button>
</template>
