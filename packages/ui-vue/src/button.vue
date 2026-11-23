<script setup lang="ts">
import type { ButtonSize, ButtonVariant } from "./button";

// @acme/ui의 Button(button.tsx)을 옮겼다. 클래스와 값은 React 쪽과 같다.
// - children은 기본 slot, leftIcon/rightIcon은 left-icon/right-icon slot이다.
// - class와 type 같은 속성은 Vue 속성 상속으로 button에 붙는다. class는 여백, 정렬 같은 레이아웃용이다.
//   클래스 충돌은 정리하지 않아 같은 속성(높이, radius, 색)은 덮어쓸 수 없다.
// - type 기본값은 "button"이다. 쓰는 쪽이 type을 주면 그 값이 이긴다.
const { variant = "primary", size = "large" } = defineProps<{
  variant?: ButtonVariant;
  size?: ButtonSize;
}>();

defineSlots<{
  default: () => unknown;
  "left-icon"?: () => unknown;
  "right-icon"?: () => unknown;
}>();

// Tailwind가 클래스를 스캔하므로 클래스 문자열은 조합하지 않고 완전한 형태로 적는다.
// 값은 Figma PDS_v2 Button 기준 (간격은 Tailwind 스케일: h-14=56px, px-5=20px, gap-1=4px).
const base =
  "inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed " +
  "disabled:bg-button-disabled-fill disabled:text-text-disabled-on";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-button-primary-fill text-text-inverse-static " +
    "enabled:hover:bg-button-primary-fill-hover enabled:active:bg-button-primary-fill-pressed",
  secondary:
    "border border-button-secondary-border bg-button-secondary-fill text-text-secondary " +
    "enabled:hover:bg-button-secondary-fill-hover enabled:active:bg-button-secondary-fill-pressed " +
    "disabled:border-button-disabled-border",
  tertiary:
    "border border-button-tertiary-border bg-button-tertiary-fill text-text-basic " +
    "enabled:hover:bg-button-tertiary-fill-hover enabled:active:bg-button-tertiary-fill-pressed " +
    "disabled:border-button-disabled-border",
};

const sizes: Record<ButtonSize, { button: string; left: string; right: string }> = {
  large: {
    button: "h-14 gap-1 px-5 rounded-xlarge text-label-large",
    left: "size-6",
    right: "size-5",
  },
  medium: {
    button: "h-12 gap-1 px-4 rounded-large text-label-medium",
    left: "size-5",
    right: "size-4.5",
  },
  small: {
    button: "h-10 gap-1 px-3 rounded-medium text-label-small",
    left: "size-4",
    right: "size-4",
  },
  xsmall: {
    button: "h-8 gap-0.5 px-2.5 rounded-small text-label-xsmall",
    left: "size-4",
    right: "size-3.5",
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
      :class="['inline-flex shrink-0 [&>svg]:size-full', sizes[size].left]"
    >
      <slot name="left-icon" />
    </span>
    <slot />
    <span
      v-if="$slots['right-icon']"
      :class="['inline-flex shrink-0 [&>svg]:size-full', sizes[size].right]"
    >
      <slot name="right-icon" />
    </span>
  </button>
</template>
