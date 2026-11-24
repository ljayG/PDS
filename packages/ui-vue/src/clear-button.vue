<script setup lang="ts">
import { fieldSizes, keepFocus } from "./field";
import type { FieldSize } from "./field";

// 값이 있고 박스 안에 포커스가 있을 때만 보이는 지우기 버튼. 내부 조각이다(exports에 넣지 않는다).
// @acme/ui field-input.tsx의 ClearButton. 박스(부모)에 group/box 클래스가 있어야 포커스일 때 보인다.
// 누르는 동안 입력 포커스를 유지한다(keepFocus). class는 레이아웃용(예: ml-auto)이다.
const { size } = defineProps<{ size: FieldSize }>();
</script>

<template>
  <button
    aria-label="입력 내용 지우기"
    class="hidden shrink-0 group-focus-within/box:flex"
    tabindex="-1"
    type="button"
    @mousedown="keepFocus"
  >
    <svg
      aria-hidden="true"
      :class="[fieldSizes[size].clearIcon, 'text-icon-gray-fill']"
      fill="none"
      viewBox="-1.6667 -1.6667 20 20"
    >
      <circle
        cx="8.3333"
        cy="8.3333"
        fill="currentColor"
        r="8.3333"
      />
      <path
        class="fill-icon-inverse"
        clip-rule="evenodd"
        d="M4.5286 4.5286C4.78895 4.26825 5.21106 4.26825 5.47141 4.5286L8.33334 7.39053L11.1953 4.5286C11.4556 4.26825 11.8777 4.26825 12.1381 4.5286C12.3984 4.78895 12.3984 5.21106 12.1381 5.47141L9.27615 8.33334L12.1381 11.1953C12.3984 11.4556 12.3984 11.8777 12.1381 12.1381C11.8777 12.3984 11.4556 12.3984 11.1953 12.1381L8.33334 9.27615L5.47141 12.1381C5.21106 12.3984 4.78895 12.3984 4.5286 12.1381C4.26825 11.8777 4.26825 11.4556 4.5286 11.1953L7.39053 8.33334L4.5286 5.47141C4.26825 5.21106 4.26825 4.78895 4.5286 4.5286Z"
        fill-rule="evenodd"
      />
    </svg>
  </button>
</template>
