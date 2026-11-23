<script setup lang="ts">
import type { ChipActionSize } from "./chip-action";

// @acme/ui의 ChipAction(chip-action.tsx)을 옮겼다. 누르면 바로 동작하는 보조 버튼(예: 금액 입력 아래 "전액", "1만 원").
// 값은 Figma PDS_v2 chip__action(9039:146121) 기준. 폭은 글자에 맞춘다(hug).
// 여러 개를 균등하게 나누려면 class로 flex-1을 준다.
const { size = "medium" } = defineProps<{ size?: ChipActionSize }>();

defineSlots<{ default: () => unknown }>();

const base =
  "inline-flex items-center justify-center whitespace-nowrap cursor-pointer border " +
  "border-border-neutral-light bg-transparent text-text-basic transition-colors duration-200 " +
  "enabled:hover:bg-action-neutral-hover enabled:active:bg-action-neutral-pressed " +
  "disabled:cursor-not-allowed disabled:text-text-disabled";

const sizes: Record<ChipActionSize, string> = {
  medium: "h-10 rounded-medium px-3 text-label-medium",
  small: "h-8 rounded-small px-2.5 text-label-small",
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
