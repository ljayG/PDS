<script setup lang="ts">
import { computed } from "vue";
import { clamp, motion, progressAttrs } from "./progress";
import type { ProgressProps } from "./progress";

// @acme/ui의 ProgressCircle(progress-bar.tsx)을 옮겼다. 진행률을 원으로 보여 준다(Figma circular-determinate 11163:38363, 48px).
// 반지름 22·두께 4·끝 둥근 선. 채움(element-primary)은 12시에서 시계 방향, 트랙(element-primary-lighter)은 나머지이고
// 둘 사이에 양쪽으로 20°씩 틈을 둔다(Material 3, Figma SVG 측정). 채움 길이는 값에 비례하게 계산한다.
const { value, ariaLabel, ariaLabelledby } = defineProps<ProgressProps>();

// 원 둘레를 360(pathLength)으로 두고 각도로 계산한다. -90° 돌려 12시에서 시작한다.
const GAP = 20;

const percent = computed(() => clamp(value));
// 0, 100(읽히는 값 기준)에서는 틈 없이 원 하나만 보인다. 100에서도 트랙은 원 전체로 두고 채움이 덮는다
// (트랙을 바로 숨기면 채움이 늘어나는 0.3초 동안 빈 곳이 보인다).
const shape = computed(() => {
  const full = Math.round(percent.value) >= 100;
  const empty = Math.round(percent.value) <= 0;
  const indicator = full ? 360 : (percent.value / 100) * (360 - 2 * GAP);
  const whole = full || empty;
  const trackStart = GAP / 2 + indicator + GAP;
  const track = whole ? 360 : 360 - GAP / 2 - trackStart;
  return { full, empty, indicator, whole, trackStart, track };
});

const transition = `transition-[stroke-dasharray,stroke-dashoffset] ${motion}`;
</script>

<template>
  <svg
    v-bind="progressAttrs(percent, ariaLabel, ariaLabelledby)"
    class="size-12 shrink-0 -rotate-90"
    fill="none"
    viewBox="0 0 48 48"
  >
    <circle
      :class="['stroke-element-primary-lighter', transition]"
      cx="24"
      cy="24"
      pathLength="360"
      r="22"
      :stroke-dasharray="`${shape.track} 360`"
      :stroke-dashoffset="shape.whole ? 0 : -shape.trackStart"
      stroke-linecap="round"
      stroke-width="4"
    />
    <circle
      :class="['stroke-element-primary', transition]"
      cx="24"
      cy="24"
      pathLength="360"
      r="22"
      :stroke-dasharray="`${shape.indicator} 360`"
      :stroke-dashoffset="shape.full ? 0 : -GAP / 2"
      stroke-linecap="round"
      :stroke-opacity="shape.empty ? 0 : 1"
      stroke-width="4"
    />
  </svg>
</template>
