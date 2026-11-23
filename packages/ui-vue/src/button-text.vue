<script setup lang="ts">
import type { ButtonTextSize, ButtonTextVariant } from "./button-text";

// @acme/ui의 ButtonText(button-text.tsx)를 옮겼다. 아이콘은 left-icon/right-icon slot이다.
// class는 여백, 정렬 같은 레이아웃용이다(Vue 속성 상속). type 기본값은 "button"이고 쓰는 쪽 값이 이긴다.
const { variant = "primary", size = "large" } = defineProps<{
  variant?: ButtonTextVariant;
  size?: ButtonTextSize;
}>();

defineSlots<{
  default: () => unknown;
  "left-icon"?: () => unknown;
  "right-icon"?: () => unknown;
}>();

// 값은 Figma PDS_v2 Button__text 기준. Tailwind가 스캔하므로 클래스는 완전한 문자열로 적는다.
const base =
  "inline-flex items-center justify-center cursor-pointer border border-transparent px-0.5 " +
  "bg-button-text-fill enabled:hover:bg-button-text-fill-hover enabled:active:bg-button-text-fill-pressed " +
  "disabled:cursor-not-allowed disabled:text-text-disabled";

const variants: Record<ButtonTextVariant, string> = {
  primary: "text-text-secondary",
  secondary: "text-text-basic",
};

const sizes: Record<ButtonTextSize, { button: string; icon: string }> = {
  large: {
    button: "h-10 gap-1 rounded-medium text-label-large",
    icon: "inline-flex shrink-0 size-5 [&>svg]:size-full",
  },
  medium: {
    button: "h-8 gap-1 rounded-small text-label-medium",
    icon: "inline-flex shrink-0 size-4.5 [&>svg]:size-full",
  },
  small: {
    button: "h-6 gap-0.5 rounded-xsmall text-label-small",
    icon: "inline-flex shrink-0 size-4 [&>svg]:size-full",
  },
};
</script>

<template>
  <button
    :class="[base, variants[variant], sizes[size].button]"
    type="button"
  >
    <span
      v-if="$slots['left-icon']"
      :class="sizes[size].icon"
    >
      <slot name="left-icon" />
    </span>
    <slot />
    <span
      v-if="$slots['right-icon']"
      :class="sizes[size].icon"
    >
      <slot name="right-icon" />
    </span>
  </button>
</template>
