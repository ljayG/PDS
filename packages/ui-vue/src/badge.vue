<script setup lang="ts">
import { computed } from "vue";
import type { BadgeColor, BadgeLabelType, BadgeSize, BadgeType } from "./badge";

// @acme/ui의 Badge(badge.tsx)를 옮겼다. 상태나 분류를 알리는 짧은 표시이고 누를 수 없다.
// - 라벨 배지(outline, solid, solid-pastel): 글자는 기본 slot이고 그대로 읽힌다. color, size를 쓴다.
// - 알림 배지(dot, count, status): 보이는 표시 대신 label을 읽는다. 색만으로 뜻을 전하지 않도록 label을 꼭 준다.
//   count는 count(숫자)와 max(기본 99)를 쓴다. 아이콘 위에 겹칠 때는 감싸는 쪽을 relative로 두고 class로 놓는다.
// React는 type별로 쓸 수 있는 props를 타입으로 나누지만, Vue defineProps는 하나의 props 목록이라 위 규칙은 주석으로 둔다.
const {
  type = "solid-pastel",
  color = "primary",
  size = "medium",
  count = 0,
  max = 99,
  label,
} = defineProps<{
  type?: BadgeType;
  color?: BadgeColor;
  size?: BadgeSize;
  count?: number;
  max?: number;
  label?: string;
}>();

defineSlots<{ default?: () => unknown }>();

// 값은 Figma PDS_v2 Badge(11389:86600) 기준.
// 라벨: large 높이 32, radius 8, 글자 16 / medium 높이 24, radius 6, 글자 15. 좌우 8px, Regular.
// 굵은 제목 안에 넣어도 Figma대로 Regular가 되게 굵기를 정한다.
const labelBase = "inline-flex shrink-0 items-center justify-center whitespace-nowrap px-2 font-normal";

const labelSizes: Record<BadgeSize, string> = {
  large: "h-8 rounded-small text-label-medium",
  medium: "h-6 rounded-xsmall text-label-small",
};

// Figma 정의와 다르게 정한 것: warning solid는 Figma가 흰 글자지만 노란 배경과 대비가 약 1.9:1이라
// 글자를 어둡게 했다(WCAG 1.4.3). 노란 배경은 다크모드에서도 그대로라 글자도 모드와 관계없는 text-static을 쓴다.
const labelColors: Record<BadgeLabelType, Record<BadgeColor, string>> = {
  outline: {
    primary: "border border-border-primary text-text-primary",
    secondary: "border border-element-secondary text-text-secondary",
    tertiary: "border border-element-neutral-border text-text-subtle",
    point: "border border-element-point text-text-point",
    danger: "border border-element-danger text-text-danger",
    warning: "border border-border-warning text-text-warning",
    success: "border border-element-success text-text-success",
    info: "border border-element-information text-text-information",
  },
  solid: {
    primary: "bg-element-primary text-text-inverse-static",
    secondary: "bg-element-secondary text-text-inverse-static",
    tertiary: "bg-element-neutral-dark text-text-inverse-static",
    point: "bg-element-point text-text-inverse-static",
    danger: "bg-element-danger text-text-inverse-static",
    warning: "bg-element-warning text-text-static",
    success: "bg-element-success text-text-inverse-static",
    info: "bg-element-information text-text-inverse-static",
  },
  "solid-pastel": {
    primary: "bg-element-primary-lighter text-text-primary",
    secondary: "bg-element-secondary-lighter text-text-secondary",
    tertiary: "bg-element-neutral-lighter text-text-subtle",
    point: "bg-element-point-lighter text-text-point",
    danger: "bg-element-danger-lighter text-text-danger",
    warning: "bg-element-warning-lighter text-text-warning",
    success: "bg-element-success-lighter text-text-success",
    info: "bg-element-information-lighter text-text-information",
  },
};

// 알림: point 배경, 흰 테두리 1px(아이콘·이미지 위에 겹칠 때 구분), 글자 13 SemiBold.
// count는 최소 폭 26, status는 24 고정. dot은 6px에 바깥 흰 링 1px(Figma 에셋의 8px 외곽).
const alertBase =
  "inline-flex h-6 shrink-0 items-center justify-center whitespace-nowrap rounded-full border " +
  "border-border-inverse bg-element-point text-label-xsmall font-semibold text-text-inverse-static";

const alertText = computed(() => {
  if (type !== "count") return "N";
  return count > max ? `+${max}` : String(count);
});
</script>

<template>
  <span
    v-if="type === 'dot'"
    class="inline-block size-1.5 shrink-0 rounded-full bg-element-point ring-1 ring-border-inverse"
  >
    <span class="sr-only">{{ label }}</span>
  </span>
  <span
    v-else-if="type === 'count' || type === 'status'"
    :class="[alertBase, type === 'count' ? 'min-w-6.5 px-2' : 'w-6']"
  >
    <span aria-hidden="true">{{ alertText }}</span>
    <span class="sr-only">{{ label }}</span>
  </span>
  <span
    v-else
    :class="[
      labelBase,
      labelSizes[size],
      labelColors[type][color],
    ]"
  >
    <slot />
  </span>
</template>
