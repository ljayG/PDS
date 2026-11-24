<script setup lang="ts">
import { computed } from "vue";

// Chip, ChipCard의 체크 표시. 내부 조각이다(exports에 넣지 않는다). @acme/ui chip.tsx의 CheckMark.
// 선택 안 됨은 연한 회색, 선택됨은 보라색(Checkbox의 check 형태와 같은 색).
// 경로는 Checkbox medium(check)의 선택 전/후 경로를 쓰고, 선 굵기는 크기별 실제 px로 둔다(non-scaling-stroke).
// 작은 크기에서 선이 같이 줄어 얇고 흐려지지 않게 하려는 것이다.
// Figma는 선택된 채로 비활성인 상태가 없어, 비활성은 선택 여부와 관계없이 연한 회색으로 둔다.
type CheckMarkSize = 14 | 16 | 18 | 20;

const { checked, disabled, size } = defineProps<{ checked: boolean; disabled: boolean; size: CheckMarkSize }>();

const sizes: Record<CheckMarkSize, { svg: string; off: number; on: number }> = {
  14: { svg: "size-3.5", off: 1.75, on: 2.1 },
  16: { svg: "size-4", off: 2, on: 2.4 },
  18: { svg: "size-4.5", off: 2.1, on: 2.5 },
  20: { svg: "size-5", off: 2.2, on: 2.6 },
};

// 연한 회색은 checkbox와 같은 토큰을 쓴다: 선택 안 됨은 input-border, 비활성은 element-disabled(둘 다 light gray-20).
const color = computed(() => {
  if (disabled) return "text-element-disabled";
  return checked ? "text-element-primary" : "text-input-border";
});
</script>

<template>
  <svg
    aria-hidden="true"
    :class="['shrink-0 transition-colors duration-200', color, sizes[size].svg]"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    :stroke-width="checked ? sizes[size].on : sizes[size].off"
    viewBox="0 0 16 16"
  >
    <path :d="checked ? 'M14 3.2L6.8 13.2L1.6 8.8' : 'M14.4 2.8L7.2 12.8L2 8.4'" vector-effect="non-scaling-stroke" />
  </svg>
</template>
