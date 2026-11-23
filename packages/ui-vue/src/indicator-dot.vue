<script setup lang="ts">
import { computed } from "vue";
import { positionText } from "./indicator-text";

// @acme/ui의 IndicatorDot(indicator.tsx)을 옮겼다. 현재 위치를 점으로 보여 준다(Figma indicator__dot 343:23518).
// 순서는 중요하지만 숫자가 필요 없는 짧은 목록에 쓴다. 점이 많으면 IndicatorNumber를 쓴다.
// 높이 40, 좌우 여백 16, 점 간격 4, 흰 알약(action-default). 점 8x8(element-neutral), 현재 점은 20x8 막대(element-primary).
// Figma 정의가 없어 정한 것(사용자 확인):
// - @select를 주면 점마다 버튼이다(가이드: "슬라이드 1로 이동", 현재 점에 aria-current). 보이는 모양은 그대로 두고
//   누르는 영역만 높이 40 전체와 점 사이 간격까지 넓힌다. hover·pressed 모양은 Figma에 없어 넣지 않는다.
//   리스너가 있는지 알아야 해서 onSelect를 props로 받는다(TagSorting과 같은 방식). 수식어 없이 @select로 준다.
// - 현재 점이 바뀌면 막대 폭이 0.3초 동안 바뀐다. OS 동작 줄이기면 바로 바뀐다.
const {
  count,
  current,
  label = "슬라이드",
  onSelect,
} = defineProps<{
  /** 전체 개수. */
  count: number;
  /** 현재 위치(1부터). */
  current: number;
  /** 항목을 부르는 이름. 스크린리더 문구에 쓴다. 기본 "슬라이드". */
  label?: string;
  /** 주면 점이 버튼이 되어 누른 위치(1부터)를 알린다. 없으면 위치 표시만 한다. */
  onSelect?: (_position: number) => void;
}>();

const positions = computed(() => Array.from({ length: count }, (_, i) => i + 1));

// 버튼형은 버튼마다 좌우 2px(px-0.5)를 붙여 점 간격 4와 바깥 여백 16(px-3.5의 14+2)을 맞춘다.
const box = "inline-flex h-10 items-center rounded-full bg-action-default";

const dotClass = (active: boolean): string =>
  [
    "block h-2 rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
    active ? "w-5 bg-element-primary" : "w-2 bg-element-neutral",
  ].join(" ");

// 숫자를 한국어로 읽을 때 끝소리에 맞는 조사. 끝자리 0(영·십·백…), 3(삼), 6(육)은 받침이 있어 "으로", 나머지는 "로".
function toParticle(n: number): string {
  const last = n % 10;
  return last === 0 || last === 3 || last === 6 ? "으로" : "로";
}
</script>

<template>
  <span
    v-if="!onSelect"
    :class="[box, 'gap-1 px-4']"
  >
    <span
      v-for="position in positions"
      :key="position"
      aria-hidden="true"
      :class="dotClass(position === current)"
    />
    <span class="sr-only">{{ positionText(count, current, label) }}</span>
  </span>
  <span
    v-else
    :aria-label="`${label} 선택`"
    :class="[box, 'px-3.5']"
    role="group"
  >
    <button
      v-for="position in positions"
      :key="position"
      :aria-current="position === current ? 'true' : undefined"
      :aria-label="`${label} ${position}${toParticle(position)} 이동`"
      class="flex h-10 cursor-pointer items-center px-0.5"
      type="button"
      @click="onSelect(position)"
    >
      <span :class="dotClass(position === current)" />
    </button>
  </span>
</template>
