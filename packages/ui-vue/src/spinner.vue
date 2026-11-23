<script setup lang="ts">
import type { SpinnerSize } from "./spinner";

// @acme/ui의 Spinner(spinner.tsx)를 옮겼다. 끝나는 시간을 알 수 없는 작업이 진행 중임을 알리는 회전 표시.
// 10초 넘게 걸리면 오류·다시 시도 안내를 함께 둔다(Figma 가이드). 그림, 애니메이션, 접근성 규칙은 React 쪽 주석을 따른다.
// - role="status"와 숨긴 글자(label)로 스크린리더에 알린다. 안내 문구는 쓰는 쪽이 옆에 둔다.
// - 상태 영역이 내용과 함께 처음 나타나면 일부 스크린리더(NVDA, JAWS)는 읽지 않는다. 알림이 꼭 필요하면
//   미리 있는 상태 영역 안에서 Spinner를 바꿔 넣는다.
const { size = 48, label = "로딩 중" } = defineProps<{
  /** 크기(px). Figma 크기 6단계. 기본 48. Button 아이콘 자리에서는 그 자리 크기(large 20, 그보다 작은 버튼 16)에 맞춘다. */
  size?: SpinnerSize;
  /** 스크린리더가 읽는 이름. 기본 "로딩 중". */
  label?: string;
}>();

const sizes: Record<SpinnerSize, string> = {
  16: "size-4",
  20: "size-5",
  24: "size-6",
  32: "size-8",
  40: "size-10",
  48: "size-12",
};

const trackPath =
  "M42.0001 24C42.0001 14.0589 33.9412 6 24.0001 6C14.059 6 6.00008 14.0589 6.00008 24C6.00008 33.9411 14.059 42 24.0001 42V48C10.7452 48 7.76588e-05 37.2548 7.76588e-05 24C7.76588e-05 10.7452 10.7452 0 24.0001 0C37.2549 0 48.0001 10.7452 48.0001 24C48.0001 37.2548 37.2549 48 24.0001 48V42C33.9412 42 42.0001 33.9411 42.0001 24Z";
</script>

<template>
  <span
    :class="['inline-flex shrink-0', sizes[size]]"
    role="status"
  >
    <svg
      aria-hidden="true"
      class="size-full animate-spinner-rotate motion-reduce:[animation-duration:3s]"
      fill="none"
      viewBox="0 0 48 48"
    >
      <path
        class="fill-element-primary-light"
        :d="trackPath"
      />
      <!-- 동작 줄이기면 둘레(132)의 1/4 길이로 고정한다. -->
      <circle
        class="animate-spinner-stretch stroke-element-primary motion-reduce:animate-none motion-reduce:[stroke-dasharray:33_210]"
        cx="24"
        cy="24"
        r="21"
        stroke-linecap="round"
        stroke-width="6"
      />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
