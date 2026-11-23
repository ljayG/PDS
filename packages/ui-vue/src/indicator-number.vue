<script setup lang="ts">
import { positionText } from "./indicator-text";

// @acme/ui의 IndicatorNumber(indicator.tsx)를 옮겼다. "현재 / 전체"로 위치를 보여 준다(Figma indicator__number 1170:66159).
// 수가 많아 점으로 세기 어려울 때 쓴다. 높이 40, 좌우 여백 16, 글자 간격 4, 테두리 border-neutral-light,
// 배경 surface-elevated-01, 16px SemiBold. 현재 값은 text-secondary, "/"와 전체는 text-basic.
// Figma 위아래 여백 14는 높이 40과 맞지 않아(14+24+14) 높이 40을 따른다(사용자 확인).
const {
  count,
  current,
  label = "슬라이드",
} = defineProps<{
  /** 전체 개수. */
  count: number;
  /** 현재 위치(1부터). */
  current: number;
  /** 항목을 부르는 이름. 스크린리더 문구에 쓴다. 기본 "슬라이드". */
  label?: string;
}>();
</script>

<template>
  <span
    class="inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full border border-border-neutral-light bg-surface-elevated-01 px-4 text-body-medium font-semibold"
  >
    <span
      aria-hidden="true"
      class="text-text-secondary"
    >{{ current }}</span>
    <span
      aria-hidden="true"
      class="text-text-basic"
    >/</span>
    <span
      aria-hidden="true"
      class="text-text-basic"
    >{{ count }}</span>
    <span class="sr-only">{{ positionText(count, current, label) }}</span>
  </span>
</template>
