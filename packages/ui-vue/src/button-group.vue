<script setup lang="ts">
import type { ButtonGroupAlign, ButtonGroupType } from "./button-group";

// @acme/ui의 ButtonGroup(button-group.tsx)을 옮겼다. 레이아웃만 담당한다(좌우 padding 16px, 버튼 사이 gap 8px).
// 내용(Button, ButtonIcon, Checkbox, ButtonText 등), 크기, 순서는 쓰는 쪽이 정한다. 배치 규칙은 React 쪽 주석을 따른다.
// 화면 하단 고정 여백(위 40, 아래 24)은 컴포넌트 값이 아니라 배치 예시라 넣지 않았다(class로 준다).
const { align = "horizontal", type = "equal" } = defineProps<{
  align?: ButtonGroupAlign;
  type?: ButtonGroupType;
}>();

defineSlots<{ default: () => unknown }>();

const base = "flex w-full px-4";

const layouts: Record<ButtonGroupAlign, Record<ButtonGroupType, string>> = {
  horizontal: {
    equal: "flex-row gap-2 [&>*]:min-w-0 [&>*]:flex-1",
    split: "flex-row gap-2 [&>*:not(:first-child)]:flex-1",
    dismiss:
      "flex-row items-center gap-2 [&>*:first-child]:mr-2 [&>*:first-child]:min-w-0 " +
      "[&>*:not(:first-child)]:shrink-0 [&>*:nth-child(2)]:ml-auto",
  },
  vertical: {
    equal: "flex-col gap-2 [&>*]:w-full",
    split: "flex-col gap-2 [&>*]:w-full",
    dismiss: "flex-col items-center gap-4 [&>*:first-child]:w-full",
  },
};
</script>

<template>
  <div :class="[base, layouts[align][type]]">
    <slot />
  </div>
</template>
